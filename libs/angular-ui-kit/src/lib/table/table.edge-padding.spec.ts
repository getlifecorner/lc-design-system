import { rulesOf, valuesOf } from '../../testing/css-rules';

/**
 * Since 4.1: `--lc-table-edge-padding`, for a table at the edge of a card that has no
 * padding of its own, and the documented heights of `size="sm"`. jsdom has no layout, so the
 * rules are read from the compiled sheet; the positions and the heights are measured in the
 * stories `edge-padding-de` and `compact-at-the-edge`.
 */
const TABLE = 'table/table.component.scss';
const HOOK = '--lc-table-edge-padding';

describe('lc-table: the padding at the edge', () => {
  it('reads the hook first and keeps the values of 4.0 behind it, in all three places of a table', () => {
    const hosts = rulesOf(TABLE).filter((rule) => '--_lc-table-edge' in rule.body && rule.selectors.some((selector) => selector.includes(':host(')));
    expect(hosts.map(({ body }) => [body['--_lc-table-in'], body['--_lc-table-edge']])).toEqual([
      // the table is a card · it stands in an element of a card · it stands directly in the card
      [`var(${HOOK}, var(--lc-card-padding))`, `var(${HOOK}, var(--lc-card-padding))`],
      [`var(${HOOK}, var(--lc-cell-padding))`, `var(${HOOK}, var(--lc-cell-padding))`],
      [
        `var(${HOOK}, var(--_lc-surface-in, var(--lc-card-padding)))`,
        `var(${HOOK}, var(--_lc-surface-in, var(--lc-card-padding)))`,
      ],
    ]);
    // Only a table with an edge reads it: `[framed]="false"` on the page has none.
    expect(hosts[0].selectors).toEqual([':host(.lc-table-host--framed)']);
    expect(hosts[1].selectors).toEqual([':host(.lc-table-host--bare)']);
    expect(hosts[2].selectors.every((selector) => selector.endsWith(' > :host(.lc-table-host--bare)'))).toBe(true);
    const readers = rulesOf(TABLE).filter(({ body }) => Object.values(body).some((value) => value.includes(HOOK)));
    expect(readers).toEqual(hosts);
  });

  it('ends the hook at the table, so a table in a cell starts anew', () => {
    expect(rulesOf(TABLE).filter(({ body }) => HOOK in body).map(({ selectors, body }) => [selectors, body[HOOK]])).toEqual([
      [['.lc-table'], 'initial'],
    ]);
  });

  it('the caption, the pagination and the rows of the phone list stand on the same line', () => {
    const host = ':host(.lc-table-host--bare)';
    expect(valuesOf(TABLE, `${host} .lc-table__caption`)['padding']).toBe('var(--lc-card-padding) var(--_lc-table-in) var(--lc-space-1)');
    expect(valuesOf(TABLE, `${host} .lc-table-pagination`)['padding']).toBe('0.625rem var(--_lc-table-in)');
    const phone = /^@container lc-table \(width < 560px\)$/;
    expect(valuesOf(TABLE, '.lc-table--phone-list', phone)['--_lc-table-edge']).toBe('0px');
    expect(valuesOf(TABLE, '.lc-table--phone-list tbody tr', phone)['padding']).toBe('0.875rem var(--_lc-table-in, var(--lc-card-padding))');
  });
});

describe('lc-table: the rows of size="sm"', () => {
  // Sass writes the `calc()` inside `max()` without its name.
  const HEIGHT = 'max(var(--lc-control-height-sm), var(--lc-row-height) - 0.5rem)';
  const PARTS = ['.lc-table--sm > thead > tr', '.lc-table--sm > thead > tr > th', '.lc-table--sm > tbody > tr'];

  it('the row is as low as its cells, in the head and the body, and the head has the size of the cells', () => {
    expect(PARTS.map((selector) => valuesOf(TABLE, selector)['height'])).toEqual(PARTS.map(() => HEIGHT));
    expect(valuesOf(TABLE, '.lc-table--sm > thead > tr > th')['font-size']).toBe('var(--lc-font-size-xs)');
    expect(valuesOf(TABLE, ':where(.lc-table--sm tbody tr :is(td, th))')['font-size']).toBe('var(--lc-font-size-xs)');
  });

  it('is 34 px compact, 48 px roomy and 44 px to touch', () => {
    const measures = (selector: string, at: RegExp) => valuesOf('styles/_foundation.scss', selector, at);
    const height = (values: Record<string, string>): number =>
      Math.max(parseFloat(values['--lc-control-height-sm']), parseFloat(values['--lc-row-height']) - 8);
    const layer = /^@layer lc\.foundation$/;
    expect(height(measures(':root', layer))).toBe(34);
    expect(height(measures('[data-lc-density=roomy]', layer))).toBe(48);
    expect(height(measures(':root', /@media \(max-width: 1023\.98px\), \(pointer: coarse\)$/))).toBe(44);
  });

  it('the phone list keeps rows as tall as their lines: its rule has the same weight and comes later', () => {
    const rules = rulesOf(TABLE);
    const at = (selector: string, height: string) => rules.findIndex((rule) => rule.selectors.includes(selector) && rule.body['height'] === height);
    expect(at('.lc-table--sm > tbody > tr', HEIGHT)).toBeGreaterThan(at('.lc-table tbody tr', 'var(--lc-row-height)'));
    expect(at('.lc-table--phone-list tbody tr', 'auto')).toBeGreaterThan(at('.lc-table--sm > tbody > tr', HEIGHT));
  });
});
