import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DescriptionListComponent, type DescriptionListItem } from './description-list.component';
import { computedName } from '../../testing/axe-jsdom';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { Foundation } from '../../testing/foundation-tokens';

/**
 * 4.1: the `total` has the look of the `footerRow` of `lc-table`, and on a card its ground
 * runs to the side edges. jsdom has no layout: here the values of both sheets, the classes
 * of the host and the texts; the pixels are measured with story-shots on the stories
 * "Total Beside A Table", "Total In Your Own Component" and "Clickable Total".
 */
describe('DescriptionListComponent — the look of a total (4.1)', () => {
  const FILE = 'description-list/description-list.component.scss';
  const TABLE = 'table/table.component.scss';
  const TOTAL = '.lc-dl .lc-dl__row--total';

  describe('beside the sum row of a table (SCSS)', () => {
    it('has its line, its ground and no line below', () => {
      const footer = valuesOf(TABLE, '.lc-table > tfoot > tr');
      const total = valuesOf(FILE, TOTAL);
      expect(footer).toMatchObject({ 'border-top': '2px solid var(--lc-mark)', 'border-bottom': '0', 'background-color': 'var(--lc-selected)' });
      // Borders, not grounds or shadows, so forced colours draw the line.
      expect([total['border-top'], total['background-color']]).toEqual([footer['border-top'], footer['background-color']]);
      const lines = '.lc-dl:is(.lc-dl--sep-line, .lc-dl--sep-divider) > .lc-dl__row.lc-dl__row--total';
      expect(valuesOf(FILE, lines)).toEqual({ 'border-bottom': footer['border-bottom'] });
      // As the first row it keeps both pixels of its line.
      expect(valuesOf(FILE, `${lines}:not(:first-child)`)).toEqual({ 'margin-block-start': '-1px' });
      expect(rulesOf(FILE).filter(({ selectors }) => selectors.some((s) => s.includes('--total'))).flatMap(({ body }) => Object.values(body)).filter((v) => /field-line|double/.test(v))).toEqual([]);
    });

    it('has its weight and its figures in the term and in the value', () => {
      const cell = valuesOf(TABLE, '.lc-table tfoot tr td');
      const text = { 'font-weight': cell['font-weight'], 'font-variant-numeric': cell['font-variant-numeric'] };
      expect(text).toEqual({ 'font-weight': 'var(--lc-font-weight-semibold)', 'font-variant-numeric': 'tabular-nums' });
      expect(valuesOf(FILE, '.lc-dl__row--total .lc-dl__term')).toMatchObject(text);
      // The value of a total is `strong`, whatever its `emphasis`.
      expect({ ...valuesOf(FILE, '.lc-dl__value'), ...valuesOf(FILE, '.lc-dl__value--strong') }).toMatchObject(text);
    });

    it('has 8 px above and below in both sizes', () => {
      expect(valuesOf(FILE, '.lc-dl--rows .lc-dl__row')['padding-block']).toBe('var(--lc-space-2)');
      expect(valuesOf(FILE, '.lc-dl--stacked .lc-dl__row')['padding-block']).toBe('var(--lc-space-2)');
      expect(valuesOf(FILE, '.lc-dl--sm > .lc-dl__row.lc-dl__row--total')).toEqual({ 'padding-block': 'var(--lc-space-2)' });
    });

    it('its texts reach 4.5:1 on the ground, its line and the ring 3:1, in both themes', () => {
      for (const theme of ['light', 'dark'] as const) {
        const page = new Foundation({ theme });
        const onGround = (role: string) => page.contrast(`var(${role})`, 'var(--lc-selected)');
        // Term and value, the terms of `values`, `termLines` and `valueSuffix`, a link.
        for (const ink of ['--lc-ink', '--lc-ink-2', '--lc-ink-3', '--lc-mark', '--lc-mark-hover']) expect([ink, onGround(ink) >= 4.5]).toEqual([ink, true]);
        for (const mark of ['--lc-mark', '--lc-focus']) expect([mark, onGround(mark) >= 3]).toEqual([mark, true]);
      }
    });
  });

  describe('on a card, a drawer, a modal or a popover (SCSS)', () => {
    const edge = { '--_lc-dl-edge': 'var(--_lc-surface-in, 0px)' };

    it('the ground stands out as far as the padding brings the texts back: 0 px on the page, 8 px deeper in a card', () => {
      expect(valuesOf(FILE, TOTAL)).toMatchObject({
        '--_in': 'var(--_lc-dl-edge, var(--_lc-surface-rows, 0px))',
        'margin-inline': 'calc(-1 * var(--_in))',
        'padding-inline': 'var(--_in)',
      });
    });

    it('the chevron and the room for it move with the texts', () => {
      expect(valuesOf(FILE, '.lc-dl__row--total > .lc-dl__chevron')).toEqual({ 'inset-inline-end': 'var(--_in)' });
      const room = { 'padding-inline-end': 'calc(var(--_in) + 20px + var(--lc-space-2))' };
      expect(valuesOf(FILE, '.lc-dl--chevrons.lc-dl--rows > .lc-dl__row.lc-dl__row--total')).toEqual(room);
      expect(valuesOf(FILE, '.lc-dl--chevrons.lc-dl--stacked > .lc-dl__row.lc-dl__row--total:has(> .lc-dl__chevron)')).toEqual(room);
    });

    it('directly in the body it reaches the edges by itself, in the same bodies as a table, and with `flush` at any depth', () => {
      const bodies = rulesOf(TABLE).find(({ selectors }) => selectors.includes('.card__body > :host(.lc-table-host--bare)'))?.selectors;
      expect(bodies).toHaveLength(5);
      expect(rulesOf(FILE).find(({ selectors }) => selectors.includes('.card__body > :host'))).toMatchObject({
        selectors: bodies?.map((body) => body.replace(':host(.lc-table-host--bare)', ':host')),
        body: edge,
      });
      expect(valuesOf(FILE, ':host(.lc-dl-host--flush)')).toEqual(edge);
    });

    it('as the last row of the last part it closes the corners, as the sum row of a table', () => {
      for (const body of ['.card__body:last-child', '.popover__panel']) {
        const list = valuesOf(FILE, `${body} > :host(.lc-dl-host--sum:last-child)`);
        const table = valuesOf(TABLE, `${body} > :host(.lc-table-host--bare:last-child)`);
        expect(table).toMatchObject({ overflow: 'clip', 'border-end-start-radius': 'inherit', 'border-end-end-radius': 'inherit' });
        expect(list).toMatchObject(table);
        expect(list).toMatchObject({ 'margin-inline': 'calc(-1 * var(--_lc-surface-in, 0px))', 'padding-inline': 'var(--_lc-surface-in, 0px)' });
      }
      // The clip would cut the ring of a first row that can be pressed: 4 px of room, and no row moves.
      const pressed = '.card__body:last-child > :host(.lc-dl-host--sum:last-child:has(> .lc-dl > :is(.lc-dl__row--clickable, .lc-dl__row--with-action):first-child))';
      expect(valuesOf(FILE, pressed)).toEqual({
        position: 'relative',
        'inset-block-start': '-4px',
        'margin-block-end': 'calc(-1 * var(--_lc-surface-in, 0px) - 4px)',
        'padding-block-start': '4px',
      });
    });
  });

  describe('the host and the texts', () => {
    let fixture: ComponentFixture<DescriptionListComponent>;
    let root: HTMLElement;

    beforeEach(() => TestBed.configureTestingModule({ imports: [DescriptionListComponent] }));
    afterEach(() => fixture?.destroy());

    const set = (inputs: Record<string, unknown>) => {
      for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
      fixture.detectChanges();
      return [...root.classList].sort();
    };
    const render = (items: DescriptionListItem[], inputs: Record<string, unknown> = {}) => {
      fixture = TestBed.createComponent(DescriptionListComponent);
      root = fixture.nativeElement as HTMLElement;
      return set({ items, ...inputs });
    };

    const budgets: DescriptionListItem[] = [
      { term: 'Morgenbucht roof garden', value: '€84,000.00' },
      { term: 'Ostkai courtyard', value: '€46,500.00' },
    ];
    const total: DescriptionListItem = { term: 'Budget total', value: '€130,500.00', total: true };

    it('says whether the list ends with a total, also after the items change', () => {
      expect(render([...budgets, total])).toEqual(['lc-dl-host--sum']);
      expect(set({ items: [total, ...budgets] })).toEqual([]);
      expect(set({ items: [total] })).toEqual(['lc-dl-host--sum']);
      expect(set({ items: [] })).toEqual([]);
    });

    it('`flush` is off by default and only sets a class', () => {
      expect(render(budgets)).toEqual([]);
      expect(fixture.componentInstance.flush()).toBe(false);
      const markup = root.innerHTML;
      expect(set({ flush: true })).toEqual(['lc-dl-host--flush']);
      expect(root.innerHTML).toBe(markup);
      expect(set({ items: [...budgets, total] })).toEqual(['lc-dl-host--flush', 'lc-dl-host--sum']);
      expect(set({ flush: false })).toEqual(['lc-dl-host--sum']);
    });

    it('a total is read as in 4.0.0: its texts, its names and its elements', () => {
      const strip = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/\s_ngcontent-[\w-]+=""/g, '');
      render([budgets[0], { ...total, values: [{ term: 'Plan', value: '€130,500.00' }, { term: 'Actual', value: '€98,200.00' }] }], { totalAriaLabel: 'Sum', flush: true });
      const row = root.querySelector('.lc-dl__row--total') as HTMLElement;
      expect(strip(row.outerHTML)).toBe(
        '<div class="lc-dl__row lc-dl__row--total"><dt class="lc-dl__term"><span class="lc-dl__sr-only">Sum,</span> Budget total</dt> ' +
          '<span aria-hidden="true" class="lc-dl__leader"></span><dd class="lc-dl__value lc-dl__value--lines lc-dl__value--strong">' +
          '<span class="lc-dl__line"><span class="lc-dl__line-term">Plan</span> <span class="lc-dl__line-value">€130,500.00</span></span> ' +
          '<span class="lc-dl__line"><span class="lc-dl__line-term">Actual</span> <span class="lc-dl__line-value">€98,200.00</span></span></dd></div>',
      );
      set({ clickable: true, items: [...budgets, total] });
      const buttons = [...root.querySelectorAll<HTMLElement>('.lc-dl__action')];
      expect(buttons.map((button) => computedName(root, button))).toEqual([
        'Morgenbucht roof garden €84,000.00',
        'Ostkai courtyard €46,500.00',
        'Sum, Budget total €130,500.00',
      ]);
    });
  });
});
