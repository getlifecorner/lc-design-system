import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { TimelineComponent, TimelineHeadingLevel, TimelineItem } from './timeline.component';
import { TimelineContentDirective } from './timeline-templates.directive';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * 3.60 (request 083, finance-intelligence regeln row 1, AC-7, AC-8, AC-13):
 * `focusItem(idOrIndex)` focuses an item's title (or its button in a
 * selectable timeline) after the next render, and does nothing for an
 * unknown item, an index out of range or an untitled plain item.
 */
const ITEMS: TimelineItem[] = [
  { id: 'a', title: 'Regel angelegt', timestamp: '09:12' },
  { id: 'b', title: 'Regel geändert', timestamp: '10:40' },
  { id: 'c', title: '', ariaLabel: 'Kommentar ohne Titel', description: 'Bitte Beleg nachreichen' },
  { title: 'Ohne Kennung', description: 'Kein id: per Index' },
];

@Component({
  standalone: true,
  imports: [TimelineComponent, TimelineContentDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-timeline [items]="items()" [selectable]="selectable()" [headingLevel]="headingLevel()">
      <ng-template lcTimelineContent let-item>
        @if (item.id === 'b') {
          <lc-timeline [items]="nested" [headingLevel]="4" />
        }
      </ng-template>
    </lc-timeline>
  `,
})
class Host {
  readonly items = signal<TimelineItem[]>(ITEMS);
  readonly selectable = signal(false);
  readonly headingLevel = signal<TimelineHeadingLevel | undefined>(3);
  readonly nested: TimelineItem[] = [{ id: 'a', title: 'Verschachtelt' }];
  readonly timeline = viewChild.required(TimelineComponent);
}

describe('lc-timeline focusItem() (3.60, request 083)', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let outside: HTMLButtonElement;
  const root = (): HTMLElement => fixture.nativeElement.querySelector('lc-timeline');
  const rows = (): HTMLLIElement[] => Array.from(root().querySelector('ol')?.children ?? []) as HTMLLIElement[];
  const titleOf = (i: number): HTMLElement | null =>
    rows()[i].querySelector(':scope > .timeline__content > .timeline__header > .timeline__title');

  async function render(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function focusItem(idOrIndex: string | number): Promise<void> {
    host.timeline().focusItem(idOrIndex);
    await render();
  }

  beforeEach(async () => {
    outside = document.createElement('button');
    outside.textContent = 'Mehr anzeigen';
    document.body.appendChild(outside);
    TestBed.configureTestingModule({ imports: [Host] });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    await render();
    outside.focus();
  });

  afterEach(() => {
    fixture.destroy();
    outside.remove();
  });

  it('renders no tabindex on any title before a call (default DOM unchanged)', () => {
    expect(root().querySelectorAll('[tabindex]').length).toBe(0);
  });

  it('focuses the title heading of an item by id after the next render, with tabindex="-1"', async () => {
    host.timeline().focusItem('b');
    expect(document.activeElement).toBe(outside); // not before the render
    await render();
    const title = titleOf(1) as HTMLElement;
    expect(title.tagName).toBe('H3');
    expect(title.textContent?.trim()).toBe('Regel geändert');
    expect(title.getAttribute('tabindex')).toBe('-1');
    expect(document.activeElement).toBe(title);
  });

  it('finds an item by index, also one without id', async () => {
    await focusItem(3);
    expect(document.activeElement).toBe(titleOf(3));
    await focusItem(0);
    expect(document.activeElement).toBe(titleOf(0));
  });

  it('keeps the heading level and name (levels 2 and 4)', async () => {
    for (const level of [2, 4] as const) {
      host.headingLevel.set(level);
      await render();
      await focusItem('a');
      const title = document.activeElement as HTMLElement;
      expect(title.tagName).toBe(`H${level}`);
      expect(title.textContent?.trim()).toBe('Regel angelegt');
    }
  });

  it('focuses the <p> title without headingLevel', async () => {
    host.headingLevel.set(undefined);
    await render();
    await focusItem('a');
    expect((document.activeElement as HTMLElement).tagName).toBe('P');
  });

  it.each([['zz'], [7], [-1], [1.5], [Number.NaN]])('does nothing and throws nothing for %p', async (idOrIndex) => {
    await expect(focusItem(idOrIndex as string | number)).resolves.toBeUndefined();
    expect(document.activeElement).toBe(outside);
    expect(root().querySelectorAll('[tabindex]').length).toBe(0);
  });

  it('does nothing for an untitled item of a non-selectable timeline', async () => {
    await focusItem('c');
    expect(document.activeElement).toBe(outside);
  });

  it('focuses an item added in the same tick (the „Mehr anzeigen“ case)', async () => {
    host.items.set([...ITEMS, { id: 'e', title: 'Regel gelöscht' }, { id: 'f', title: 'Regel wiederhergestellt' }]);
    host.timeline().focusItem('e');
    await render();
    expect(document.activeElement).toBe(titleOf(4));
  });

  it('a second call before the render replaces the first', async () => {
    host.timeline().focusItem('a');
    host.timeline().focusItem('b');
    await render();
    expect(document.activeElement).toBe(titleOf(1));
  });

  it("stays in the item's own header: a nested timeline's item is not focused", async () => {
    await focusItem('b');
    expect(document.activeElement?.textContent?.trim()).toBe('Regel geändert');
    const nested = root().querySelector('lc-timeline') as HTMLElement;
    expect(nested.textContent).toContain('Verschachtelt');
    expect(nested.querySelectorAll('[tabindex]').length).toBe(0);
  });

  it('does nothing when the timeline is destroyed before the render', async () => {
    host.timeline().focusItem('a');
    fixture.destroy();
    await fixture.whenStable();
    expect(document.activeElement).toBe(outside);
  });

  describe('selectable', () => {
    const buttons = (): HTMLButtonElement[] =>
      rows().map((row) => row.querySelector(':scope > .timeline__content > .timeline__header .timeline__button') as HTMLButtonElement);

    beforeEach(async () => {
      host.selectable.set(true);
      await render();
      outside.focus();
    });

    it("focuses the item's button and moves the Tab stop with it", async () => {
      expect(buttons()[0].getAttribute('tabindex')).toBe('0');
      await focusItem('b');
      expect(document.activeElement).toBe(buttons()[1]);
      expect(buttons().map((b) => b.getAttribute('tabindex'))).toEqual(['-1', '0', '-1', '-1']);
      expect(titleOf(1)?.hasAttribute('tabindex')).toBe(false);
    });

    it("focuses an untitled item's button", async () => {
      await focusItem('c');
      expect(document.activeElement).toBe(buttons()[2]);
      expect(buttons()[2].getAttribute('aria-label')).toBe('Kommentar ohne Titel');
    });

    it('does not select or emit', async () => {
      const clicks: unknown[] = [];
      host.timeline().itemClick.subscribe((e) => clicks.push(e));
      await focusItem(1);
      expect(clicks).toEqual([]);
      expect(host.timeline().selectedId()).toBeNull();
    });
  });

  it('passes axe with a focused title (AC-8)', async () => {
    await focusItem('b');
    expect(violations(await audit(root()))).toEqual([]);
  });
});

describe('lc-timeline focused title ring (3.60, request 083, D-13)', () => {
  const css = compile(resolve(__dirname, 'timeline.component.scss')).css.replace(/\s+/g, ' ');

  it('draws the card title ring on a focused title, Highlight in forced colours', () => {
    expect(css).toContain(
      '.timeline__title:focus-visible { outline: 2px solid var(--color-primary-500); outline-offset: 2px; border-radius: var(--border-radius-sm); }',
    );
    expect(css).toMatch(/@media \(forced-colors: active\) \{ \.timeline__title:focus-visible \{ outline-color: Highlight; \} \}/);
  });
});
