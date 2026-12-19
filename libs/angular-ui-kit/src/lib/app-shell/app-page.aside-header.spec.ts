import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppPageComponent } from './app-page.component';

/**
 * 3.63 (request 087 AC-37…AC-39, finance-intelligence fragen-2026-12-15 row
 * 19): with `asideFill` the column follows the shell header's visible bottom.
 * The page writes `max(0, header bottom)` on its host as
 * `--_lc-app-shell-header` (the pinned `--_aside-top` rule reads it), once per
 * frame on scroll and resize, from 1280 px, only inside a shell with a header
 * and while `--lc-app-page-aside-top` is unset. jsdom has no layout and no
 * matchMedia: both are stubbed here; the column is measured at scroll offsets
 * in the stories (build.md).
 */
@Component({
  imports: [AppPageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="lc-app-shell">
      <div class="lc-app-shell__header"><header class="t-header">Kopf</header></div>
      @if (page()) {
        <lc-app-page [asideLabelledby]="labelledby()" [asideFill]="fill()" [style.--lc-app-page-aside-top]="hook()">
          <h1>Fragen</h1>
          <h2 page-aside id="agent">Agent</h2>
          <div page-aside>Chat</div>
        </lc-app-page>
      }
    </div>
  `,
})
class ShellHostComponent {
  readonly labelledby = signal('agent');
  readonly fill = signal(true);
  readonly page = signal(true);
  readonly hook = signal<string | null>(null);
}

describe('AppPageComponent asideFill under a scrolling header (3.63, request 087)', () => {
  let bottom: number;
  let height: number;
  let wide: boolean;
  let frames: FrameRequestCallback[];
  /** Layout reads of the header slot (one per update). Angular's own scheduler also uses frames. */
  let reads: number;
  const original = {
    matchMedia: window.matchMedia,
    raf: window.requestAnimationFrame,
    caf: window.cancelAnimationFrame,
  };

  beforeEach(() => {
    bottom = 64;
    height = 64;
    wide = true;
    frames = [];
    reads = 0;
    window.matchMedia = ((query: string) => ({ get matches() { return wide; }, media: query })) as unknown as typeof window.matchMedia;
    window.requestAnimationFrame = (cb: FrameRequestCallback) => frames.push(cb);
    window.cancelAnimationFrame = () => undefined;
    TestBed.configureTestingModule({ imports: [ShellHostComponent] });
  });

  afterEach(() => {
    window.matchMedia = original.matchMedia;
    window.requestAnimationFrame = original.raf;
    window.cancelAnimationFrame = original.caf;
  });

  function render(setup?: (host: ShellHostComponent) => void) {
    const fixture = TestBed.createComponent(ShellHostComponent);
    setup?.(fixture.componentInstance);
    document.body.appendChild(fixture.nativeElement);
    const slot = (fixture.nativeElement as HTMLElement).querySelector('.lc-app-shell__header') as HTMLElement;
    slot.getBoundingClientRect = () => {
      reads++;
      return { bottom, height, top: bottom - height } as DOMRect;
    };
    fixture.detectChanges();
    TestBed.tick();
    const page = () => (fixture.nativeElement as HTMLElement).querySelector('lc-app-page') as HTMLElement;
    return { fixture, page, value: () => page()?.style.getPropertyValue('--_lc-app-shell-header') ?? '' };
  }
  const scrollTo = (headerBottom: number) => {
    bottom = headerBottom;
    window.dispatchEvent(new Event('scroll'));
    const before = reads;
    frames.splice(0).forEach((cb) => cb(0));
    return reads - before;
  };

  it('writes the header bottom at once, then its visible bottom while the page scrolls (AC-37)', () => {
    const { value, fixture } = render();
    expect(value()).toBe('64px');
    scrollTo(34);
    expect(value()).toBe('34px');
    scrollTo(32);
    expect(value()).toBe('32px');
    scrollTo(-536);
    expect(value()).toBe('0px');
    scrollTo(64);
    expect(value()).toBe('64px');
    fixture.destroy();
  });

  it('runs once per frame and skips moves under 0.5 px', () => {
    const { value, page, fixture } = render();
    const setProperty = jest.spyOn(page().style, 'setProperty');
    bottom = 40;
    window.dispatchEvent(new Event('scroll'));
    const before = reads;
    window.dispatchEvent(new Event('scroll'));
    frames.splice(0).forEach((cb) => cb(0));
    expect(reads - before).toBe(1);
    expect(value()).toBe('40px');
    scrollTo(40.3);
    expect(value()).toBe('40px');
    expect(setProperty).toHaveBeenCalledTimes(1);
    fixture.destroy();
  });

  it('a header that stays (bottom = height) keeps its height, as 3.62 (AC-38)', () => {
    const { value, fixture } = render();
    scrollTo(64);
    expect(value()).toBe('64px');
    fixture.destroy();
  });

  it('below 1280 px and for an empty header slot the host var is removed (AC-38)', () => {
    const { value, fixture } = render();
    wide = false;
    scrollTo(30);
    expect(value()).toBe('');
    wide = true;
    height = 0;
    scrollTo(0);
    expect(value()).toBe('');
    fixture.destroy();
  });

  it('--lc-app-page-aside-top set: no listener, nothing written (AC-38)', () => {
    const add = jest.spyOn(window, 'addEventListener');
    const { value, fixture } = render((h) => h.hook.set('72px'));
    expect(value()).toBe('');
    expect(add.mock.calls.filter(([type]) => type === 'scroll')).toHaveLength(0);
    add.mockRestore();
    fixture.destroy();
  });

  it('no scroll work without a named aside or without asideFill (AC-39)', () => {
    const add = jest.spyOn(window, 'addEventListener');
    const a = render((h) => h.labelledby.set(''));
    const b = render((h) => h.fill.set(false));
    expect(add.mock.calls.filter(([type]) => type === 'scroll')).toHaveLength(0);
    expect(a.value()).toBe('');
    expect(b.value()).toBe('');
    add.mockRestore();
    a.fixture.destroy();
    b.fixture.destroy();
  });

  it('no shell, or no matchMedia (server-like): nothing written, no error (AC-39)', () => {
    window.matchMedia = undefined as unknown as typeof window.matchMedia;
    const { value, fixture } = render();
    expect(value()).toBe('');
    fixture.destroy();
  });

  it('turning asideFill off and destroying the page remove the listener and the var', () => {
    const remove = jest.spyOn(window, 'removeEventListener');
    const { value, fixture, page } = render();
    const el = page();
    expect(value()).toBe('64px');
    fixture.componentInstance.fill.set(false);
    fixture.detectChanges();
    TestBed.tick();
    expect(el.style.getPropertyValue('--_lc-app-shell-header')).toBe('');
    expect(remove.mock.calls.filter(([type]) => type === 'scroll')).toHaveLength(1);
    fixture.componentInstance.fill.set(true);
    fixture.detectChanges();
    TestBed.tick();
    expect(value()).toBe('64px');
    fixture.destroy();
    expect(remove.mock.calls.filter(([type]) => type === 'scroll')).toHaveLength(2);
    expect(scrollTo(10)).toBe(0);
    remove.mockRestore();
  });
});
