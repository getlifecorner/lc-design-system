import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { MarkdownComponent } from './markdown.component';

/**
 * 3.61 (request 085, F-1 follow-up, WCAG 2.1.1): a table that no longer fits
 * its wrapper scrolls (also in a chat bubble), and while it scrolls the
 * wrapper is a tab stop, so a keyboard can scroll it (axe
 * `scrollable-region-focusable`). A table that fits keeps the DOM as before.
 */
describe('lc-markdown table wrapper tab stop (3.61)', () => {
  class FakeResizeObserver {
    static instances: FakeResizeObserver[] = [];
    readonly targets = new Set<Element>();
    constructor(private readonly callback: (entries: { target: Element }[]) => void) {
      FakeResizeObserver.instances.push(this);
    }
    observe(target: Element) {
      this.targets.add(target);
    }
    unobserve(target: Element) {
      this.targets.delete(target);
    }
    disconnect() {
      this.targets.clear();
    }
    fire() {
      this.callback([...this.targets].map((target) => ({ target })));
    }
  }

  const original = (globalThis as { ResizeObserver?: unknown }).ResizeObserver;
  let widths: { scroll: number; client: number };

  beforeEach(() => {
    FakeResizeObserver.instances = [];
    (globalThis as { ResizeObserver?: unknown }).ResizeObserver = FakeResizeObserver;
    widths = { scroll: 276, client: 276 };
    jest.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(() => widths.scroll);
    jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => widths.client);
    TestBed.configureTestingModule({ imports: [MarkdownComponent], providers: [provideHttpClient(withXhr())] });
  });

  afterEach(() => {
    (globalThis as { ResizeObserver?: unknown }).ResizeObserver = original;
    jest.restoreAllMocks();
  });

  const render = (content: string) => {
    const fixture = TestBed.createComponent(MarkdownComponent);
    fixture.componentRef.setInput('content', content);
    fixture.detectChanges();
    TestBed.tick();
    return fixture;
  };
  const TABLE = '| Bereich | Kosten |\n|---|---:|\n| Arbeitsplatzservice | 1,2 Mio. € |';
  const wrap = (fixture: ReturnType<typeof render>) => (fixture.nativeElement as HTMLElement).querySelector('.lc-markdown__table-wrap') as HTMLElement;

  it('a table that fits: no tabindex (DOM as before)', () => {
    const fixture = render(TABLE);
    expect(wrap(fixture).hasAttribute('tabindex')).toBe(false);
    // N-6: the table is observed too (it can widen while the wrapper keeps its size)
    expect([...FakeResizeObserver.instances[0].targets]).toEqual([wrap(fixture), wrap(fixture).querySelector('table')]);
  });

  it('N-6: a table that widens while its wrapper keeps its size makes the wrapper a tab stop', () => {
    const fixture = render(TABLE);
    expect(wrap(fixture).hasAttribute('tabindex')).toBe(false);
    widths = { scroll: 454, client: 276 };
    const table = wrap(fixture).querySelector('table') as Element;
    (FakeResizeObserver.instances[0] as unknown as { callback: (e: { target: Element }[]) => void }).callback([{ target: table }]);
    expect(wrap(fixture).getAttribute('tabindex')).toBe('0');
  });

  it('a table wider than its wrapper: tabindex="0"; it goes again when the table fits', () => {
    widths = { scroll: 367, client: 276 };
    const fixture = render(TABLE);
    expect(wrap(fixture).getAttribute('tabindex')).toBe('0');
    widths = { scroll: 1196, client: 1196 };
    FakeResizeObserver.instances[0].fire();
    expect(wrap(fixture).hasAttribute('tabindex')).toBe(false);
    widths = { scroll: 705, client: 194 };
    FakeResizeObserver.instances[0].fire();
    expect(wrap(fixture).getAttribute('tabindex')).toBe('0');
  });

  it('follows new content and stops observing on destroy', () => {
    const fixture = render(TABLE);
    const observer = FakeResizeObserver.instances[0];
    fixture.componentRef.setInput('content', `${TABLE}\n\nText\n\n${TABLE}`);
    fixture.detectChanges();
    TestBed.tick();
    expect(observer.targets.size).toBe(4); // 2 wrappers + their 2 tables (N-6)
    fixture.destroy();
    expect(observer.targets.size).toBe(0);
  });

  it('content without a table observes nothing', () => {
    render('## Nur Text');
    expect(FakeResizeObserver.instances[0]?.targets.size ?? 0).toBe(0);
  });
});
