import { ComponentFixture, TestBed } from '@angular/core/testing';
import { audit, violations } from '../../testing/axe-jsdom';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { TableComponent, type TableColumn } from './table.component';

const TABLE = 'table/table.component.scss';
const columns: TableColumn[] = [
  { key: 'name', label: 'Cost centre' },
  { key: 'spent', label: 'Spent', align: 'end' },
];
const data = [
  { name: 'Garden care', spent: '18,240 €' },
  { name: 'Lighting', spent: '6,310 €' },
];

/**
 * Since 4.1: a table that is wider than its place takes the keys (WCAG 2.1.1). jsdom has no
 * layout: the widths are set here, the keys and the ring are measured in the story
 * `scroll-region-de`.
 */
describe('TableComponent scroll area (4.1)', () => {
  const original = globalThis.ResizeObserver;
  let fixture: ComponentFixture<TableComponent>;
  let notify: (() => void)[];
  let observed: Element[];
  let gone: number;

  beforeEach(() => {
    notify = [];
    observed = [];
    gone = 0;
    globalThis.ResizeObserver = class {
      constructor(callback: () => void) {
        notify.push(callback);
      }
      observe = (element: Element) => void observed.push(element);
      unobserve = jest.fn();
      disconnect = () => void gone++;
    } as unknown as typeof ResizeObserver;
  });
  afterEach(() => {
    globalThis.ResizeObserver = original;
  });

  function render(inputs: Record<string, unknown> = {}): HTMLElement {
    fixture = TestBed.createComponent(TableComponent);
    Object.entries({ columns, data, ...inputs }).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('.lc-table-wrapper') as HTMLElement;
  }
  function widths(wrapper: HTMLElement, place: number, table: number): void {
    Object.defineProperty(wrapper, 'clientWidth', { value: place, configurable: true });
    Object.defineProperty(wrapper, 'scrollWidth', { value: table, configurable: true });
    notify.forEach((callback) => callback());
    fixture.detectChanges();
  }
  const area = (wrapper: HTMLElement) => ['tabindex', 'role', 'aria-label'].map((name) => wrapper.getAttribute(name));
  const NONE = [null, null, null];

  it('is a tab stop with a name while the table is wider than its place, and only then', () => {
    const wrapper = render();
    expect(area(wrapper)).toEqual(NONE);
    widths(wrapper, 328, 560);
    expect(area(wrapper)).toEqual(['0', 'region', 'Table']);
    widths(wrapper, 640, 640);
    expect(area(wrapper)).toEqual(NONE);
    // A browser rounds both widths on its own.
    widths(wrapper, 640, 641);
    expect(area(wrapper)).toEqual(NONE);
  });

  it('takes its name from regionLabel, else from the caption', () => {
    const wrapper = render({ caption: 'Cost centres 2026' });
    widths(wrapper, 328, 560);
    expect(wrapper.getAttribute('aria-label')).toBe('Cost centres 2026');
    fixture.componentRef.setInput('regionLabel', 'Kostenstellen, seitlich verschiebbar');
    fixture.detectChanges();
    expect(wrapper.getAttribute('aria-label')).toBe('Kostenstellen, seitlich verschiebbar');
  });

  describe('caption (4.2)', () => {
    const view = (wrapper: HTMLElement) => wrapper.style.getPropertyValue('--_lc-table-view');

    it('is told the visible width while the table scrolls, and only then', () => {
      const wrapper = render({ caption: 'Cost centres 2026' });
      expect(wrapper.hasAttribute('style')).toBe(false);
      widths(wrapper, 328, 560);
      expect(view(wrapper)).toBe('328px');
      widths(wrapper, 412, 560);
      expect(view(wrapper)).toBe('412px');
      widths(wrapper, 640, 640);
      expect(view(wrapper)).toBe('');
      // Its focus stop is the area's: the caption takes none.
      expect(wrapper.querySelector('caption')?.hasAttribute('tabindex')).toBe(false);
    });

    it('is as wide as the visible part and stays there, from both edges, on a screen only', () => {
      // jsdom has no layout: 0 px from the edge at the start, at 150 px and at the end, in three
      // engines and both directions, is measured in `scroll-region-de`. With the start edge alone
      // WebKit left it 327 px out of view right to left.
      const rules = rulesOf(TABLE).filter((rule) => rule.body['position'] === 'sticky' && rule.selectors.some((selector) => selector.includes('caption')));
      expect(rules.map((rule) => [rule.at, rule.selectors, rule.body])).toEqual([
        [
          '@media screen',
          [".lc-table-wrapper[role=region] .lc-table__caption:not(.lc-table__caption--hidden)"],
          { position: 'sticky', 'inset-inline': '0', 'box-sizing': 'border-box', width: 'var(--_lc-table-view)' },
        ],
      ]);
    });

    it('breaks a word wider than the visible part, whether the table scrolls or not, with a hyphen at enlarged text', () => {
      // The caption stays in view, so a part that stood out of it could not be scrolled to. Measured
      // with "Rechnungseingangsprüfung" at 320 px and 200 % text (254 px visible): 24 of 24 letters
      // come into view, 13 without the rule.
      const caption = rulesOf(TABLE).filter((rule) => rule.selectors.includes('.lc-table__caption'));
      const always = caption.filter((rule) => rule.at === '').map((rule) => rule.body['overflow-wrap']);
      // Not `break-word`: the word would stay in the table's least width, and a table that is too wide
      // for its caption alone would become an area and stop being one without end.
      expect(always).toEqual(['anywhere']);
      const enlarged = caption.filter((rule) => rule.at.includes('--_lc-text-enlarged'));
      expect(enlarged.map((rule) => rule.body)).toEqual([{ hyphens: 'auto', 'hyphenate-limit-chars': 'var(--_lc-hyphenate-limit, 12 4 3)' }]);
      // No rule for a table that scrolls takes the break back.
      expect(rulesOf(TABLE).filter((rule) => rule.selectors.some((selector) => selector.includes('caption')) && 'overflow-wrap' in rule.body)).toHaveLength(1);
    });
  });

  it('watches the wrapper and the table, which grows with its rows, until the table goes', () => {
    const wrapper = render();
    expect(observed).toEqual([wrapper, wrapper.querySelector('table')]);
    fixture.destroy();
    expect(gone).toBe(1);
  });

  it('is none with [responsive]="false", which never scrolls', () => {
    const wrapper = render({ responsive: false });
    expect(observed).toEqual([]);
    widths(wrapper, 328, 560);
    expect(area(wrapper)).toEqual(NONE);
    fixture.componentRef.setInput('responsive', true);
    fixture.detectChanges();
    widths(wrapper, 328, 560);
    expect(area(wrapper)).toEqual(['0', 'region', 'Table']);
    fixture.componentRef.setInput('responsive', false);
    fixture.detectChanges();
    expect(area(wrapper)).toEqual(NONE);
  });

  it('is none where nothing can be measured, as in prerendered HTML', () => {
    globalThis.ResizeObserver = undefined as unknown as typeof ResizeObserver;
    expect(area(render({ caption: 'Cost centres' }))).toEqual(NONE);
  });

  it('asks its place for 6rem at most, so the table scrolls and not the page, also in a grid or a flex row', () => {
    // The widths are measured in the story `scroll-region-de`, whose tables stand in a plain grid.
    expect(valuesOf(TABLE, '.lc-table-wrapper--responsive')).toMatchObject({
      display: 'grid',
      // Not from 0: a text without a width beside the table would push it away. `30vw` counts on
      // a phone with 200 % text, where 6rem are 192 px.
      'grid-template-columns': 'minmax(min(6rem, 30vw), 1fr)',
      // Without them the rows stretch in a wrapper that an app gives a height, and on paper.
      'align-content': 'start',
      'align-items': 'start',
      'overflow-x': 'auto',
    });
  });

  it('asks for the same 6rem with phone or hideBelow, where a size container has no width of its own (4.2)', () => {
    // Measured in three engines in boxes that shrink to their content: 96 px, 108 px at 360 px with 200 % text.
    const floor = valuesOf(TABLE, '.lc-table-wrapper--responsive')['grid-template-columns'].match(/^minmax\((min\(.+?\)), 1fr\)$/)?.[1];
    expect(valuesOf(TABLE, '.lc-table-wrapper--adaptive')).toEqual({
      container: 'lc-table/inline-size',
      // No `min-width`: in a place that is narrower still, the table is as narrow as the place.
      'contain-intrinsic-inline-size': floor,
    });
    expect(floor).toBe('min(6rem, 30vw)');
  });

  it('is as wide as its content in WebKit too, so a sticky column stays and a table right to left scrolls', () => {
    // WebKit makes a table in a grid as wide as its column. jsdom has no layout: this is measured
    // in WebKit, in the stories `sticky-first-column-de` and `-rtl`, scrolled by 500 px.
    const rules = rulesOf(TABLE).filter(({ selectors }) => selectors.some((selector) => selector.includes('.lc-table-wrapper--responsive >')));
    expect(rules.map(({ at, selectors, body }) => [at, selectors, body])).toEqual([
      // `:where()`: a `min-width` that a page gives the table wins.
      ['', [':where(.lc-table-wrapper--responsive > .lc-table)'], { 'min-width': 'min-content' }],
      // The list on phones wraps instead. Both rules weigh nothing, so it stands after the first.
      ['@container lc-table (width < 560px)', [':where(.lc-table-wrapper--responsive > .lc-table--phone-list)'], { 'min-width': '0' }],
    ]);
  });

  it('holds nothing but the table, which is the one row of its grid', () => {
    const wrapper = render({
      caption: 'Cost centres 2026',
      selectable: true,
      filterable: true,
      paginate: true,
      footerRow: { name: 'Total', spent: '24,550 €' },
    });
    expect([...wrapper.children].map((child) => child.tagName)).toEqual(['TABLE']);
    // The pages stand below the area and don't scroll with it.
    expect(wrapper.nextElementSibling?.classList).toContain('lc-table-pagination');
    fixture.componentRef.setInput('paginate', false);
    fixture.componentRef.setInput('loadOnScroll', true);
    fixture.detectChanges();
    expect([...wrapper.children].map((child) => child.tagName)).toEqual(['TABLE']);
  });

  it('axe passes while it scrolls', async () => {
    const wrapper = render({ caption: 'Cost centres 2026' });
    widths(wrapper, 328, 560);
    expect(violations(await audit(fixture.nativeElement))).toEqual([]);
  });

  it('gets its ring from the host, above the sticky cells, and in a system colour in forced colours', () => {
    const host = ':host(:has(> .lc-table-wrapper:focus-visible))';
    expect(valuesOf(TABLE, host)).toEqual({ display: 'block', position: 'relative' });
    const ring = valuesOf(TABLE, `${host}::after`);
    expect(ring).toMatchObject({
      position: 'absolute',
      inset: '0',
      'pointer-events': 'none',
      outline: '2px solid var(--lc-focus)',
      'outline-offset': '-2px',
    });
    expect(valuesOf(TABLE, `${host}::after`, /forced-colors/)).toEqual({ 'outline-color': 'Highlight' });
    const layers = rulesOf(TABLE)
      .filter(({ selectors }) => selectors.some((selector) => selector.includes('lc-table__cell--sticky')))
      .map(({ body }) => Number(body['z-index'] ?? 0));
    expect(Math.max(...layers)).toBeGreaterThan(0);
    expect(Number(ring['z-index'])).toBeGreaterThan(Math.max(...layers));
  });
});
