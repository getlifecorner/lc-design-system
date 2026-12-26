import { readFileSync } from 'fs';
import { join } from 'path';
import { componentSheets, rulesOf, valuesOf } from '../testing/css-rules';

/**
 * What is chosen looks the same everywhere (4.0): the fill under white text or a white
 * tick, with an edge in the mark (`chosen` and `chosen-ring` in `styles/_parts.scss`). A
 * fill dark enough for white is below 3:1 to the grounds of the dark theme, so the edge
 * shows the shape there (WCAG 1.4.11). `role-contrast.spec.ts` rates both colours.
 */
const CHOSEN = { color: 'var(--lc-on-fill)', 'background-color': 'var(--lc-fill)', 'border-color': 'var(--lc-mark)' };
const TICK = 'polygon(11.2% 54.4%, 20% 45.6%, 37.5% 63%, 80% 20.6%, 88.8% 29.4%, 37.5% 80.7%)';

/** The fill without an edge of its own, and why. */
const FILL_ALONE: Readonly<Record<string, string>> = {
  '.lc-assignment__target:hover': 'the line of the button is the mark already',
  '.lc-assignment__target--over': 'the line of the button is the mark already',
  '.doc-viewer__download-btn:hover': 'the line of the button is the mark already',
  '.lc-chat__send-btn': 'a button: its icon names it, 4.5:1 on the fill',
  '.lc-sidenav__brand-tile': 'a logo',
};

const sheetOf = (name: string): string => `${name}/${name}.component.scss`;

/** [sheet, the box, the box when ticked, the element of the tick; the checkbox has an icon instead] */
const BOXES: [string, string, string, string][] = [
  ['checkbox', '.checkbox-box', '.checkbox-checked .checkbox-box', ''],
  ['table', '.lc-table__checkbox', '.lc-table__checkbox:checked', '.lc-table__checkbox:checked::before'],
  ['select', '.lc-select__checkbox', '.lc-select__checkbox:checked', '.lc-select__checkbox:checked::before'],
  ['markdown', '.lc-markdown__checkbox', '.lc-markdown__checkbox--checked', '.lc-markdown__checkbox--checked::before'],
];

describe('a chosen state', () => {
  it('has an edge in the mark wherever the ground is the fill', () => {
    const filled = componentSheets.flatMap((file) =>
      rulesOf(file)
        .filter(({ body }) => /var\(--lc-fill\)/.test(`${body['background']} ${body['background-color']}`))
        .flatMap(({ sheet, selectors, body }) =>
          selectors.map((selector) => ({ sheet, selector, edge: /var\(--lc-mark\)/.test(`${body['border-color']} ${body['border']} ${body['box-shadow']}`) })),
        ),
    );
    expect(new Set(filled.map(({ sheet }) => sheet)).size).toBeGreaterThan(8);
    expect(filled.filter(({ selector, edge }) => !edge && !(selector in FILL_ALONE)).map(({ sheet, selector }) => `${sheet} ${selector}`)).toEqual([]);
    expect(Object.keys(FILL_ALONE).filter((selector) => !filled.some((rule) => rule.selector === selector && !rule.edge))).toEqual([]);
  });

  it('… and the buttons that fill on hover have that line at rest', () => {
    for (const [sheet, selector] of [['assignment', '.lc-assignment__target'], ['document-viewer', '.doc-viewer__download-btn']]) {
      expect([selector, valuesOf(sheetOf(sheet), selector)['border']]).toEqual([selector, expect.stringContaining('var(--lc-mark)')]);
    }
  });

  it('shows on a switch by the mark of its tone in the dark theme', () => {
    expect(valuesOf(sheetOf('switch'), '.lc-switch--checked .lc-switch-track')['box-shadow']).toBe('inset 0 0 0 1px light-dark(transparent, var(--_tone-mark))');
  });

  // The finished part lies on the quiet ground of the same tone: the fill is 1.4:1 to it in the dark theme.
  it('the finished part of a bar in the Gantt chart is the mark of its tone', () => {
    expect(valuesOf(sheetOf('gantt-chart'), '.lc-gantt__bar-progress')['background']).toBe('var(--_tone-mark)');
  });
});

describe('a box to tick', () => {
  it.each(BOXES)('%s: the same line, corner, ground and tick', (sheet, box, ticked, tick) => {
    const file = sheetOf(sheet);
    expect(valuesOf(file, box)).toMatchObject({
      'box-sizing': 'border-box',
      border: '1.5px solid var(--lc-field-line)',
      'border-radius': 'var(--lc-radius-mark)',
      'background-color': 'var(--lc-field)',
    });
    expect(valuesOf(file, ticked)).toMatchObject(CHOSEN);
    if (tick) {
      expect(valuesOf(file, tick)).toMatchObject({ 'background-color': 'var(--lc-on-fill)', 'clip-path': TICK });
      expect(valuesOf(file, tick, /forced-colors/)).toMatchObject({ 'background-color': 'CanvasText' });
    }
  });

  it('draws the path of the icon in lc-checkbox', () => {
    // M13.5 4L6 11.5L2.5 8, two of 16 thick: the corner at the bottom is √2 below its point.
    expect(readFileSync(join(__dirname, '../lib/checkbox/checkbox.component.html'), 'utf8')).toContain('d="M13.5 4L6 11.5L2.5 8"');
    expect(TICK).toContain(`37.5% ${(((11.5 + Math.SQRT2) / 16) * 100).toFixed(1)}%`);
  });

  it('is a circle in lc-radio', () => {
    const file = sheetOf('radio');
    expect(valuesOf(file, '.radio-circle')).toMatchObject({ border: '1.5px solid var(--lc-field-line)', 'border-radius': '50%', 'background-color': 'var(--lc-field)' });
    expect(valuesOf(file, '.radio-checked .radio-circle')).toMatchObject(CHOSEN);
  });

  // A grey track under a white thumb was 2.5:1 in the dark theme and read as a second colour of "on".
  it('is an empty field with its line in lc-switch, and the thumb has the colour of the line', () => {
    const file = sheetOf('switch');
    expect(valuesOf(file, '.lc-switch-track')).toMatchObject({ 'background-color': 'var(--lc-field)', 'box-shadow': 'inset 0 0 0 1.5px var(--_line, var(--lc-field-line))' });
    expect(valuesOf(file, '.lc-switch-thumb')['background-color']).toBe('var(--_thumb, var(--_line, var(--lc-field-line)))');
    expect(valuesOf(file, '.lc-switch.lc-switch--error:not(.lc-switch--checked)')).toEqual({ '--_line': 'var(--lc-tone-danger)' });

    const hovered = rulesOf(file).filter(({ selectors }) => selectors.some((selector) => selector.includes(':hover')));
    expect(hovered.map(({ body }) => body)).toEqual([{ '--_line': 'var(--lc-ink-2)' }]);
    for (const state of ['checked', 'disabled', 'loading', 'error']) expect(hovered[0].selectors[0]).toContain(`.lc-switch--${state}`);
  });

  it('shows the work of a switch in the colour behind its thumb', () => {
    const file = sheetOf('switch');
    expect(valuesOf(file, '.lc-switch-loading-spinner')).toMatchObject({ '--_ring': 'var(--lc-surface)', 'border-top-color': 'var(--_ring)' });
    expect(valuesOf(file, '.lc-switch--checked .lc-switch-loading-spinner')).toEqual({ '--_ring': 'var(--_track, var(--_tone-fill))' });
    const forced = (selector: string): Record<string, string> => valuesOf(file, `.lc-switch-wrapper .lc-switch${selector} .lc-switch-loading-spinner`, /forced-colors/);
    expect([forced(''), forced('.lc-switch--checked')]).toEqual([{ '--_ring': 'Canvas' }, { '--_ring': 'Highlight' }]);
  });

  // A filled box under the pointer reads as chosen, and after a tap the hover stays.
  it.each([
    ['checkbox', '.checkbox-box'],
    ['radio', '.radio-circle'],
  ])('%s: the pointer only darkens the line of an empty one', (sheet, box) => {
    const hovered = rulesOf(sheetOf(sheet)).filter(({ at, selectors }) => at === '' && selectors.some((selector) => selector.includes(':hover') && selector.endsWith(box)));
    expect(hovered.map(({ body }) => body)).toEqual([{ 'border-color': 'var(--lc-ink-2)' }]);
    for (const state of ['disabled', 'checked', 'error']) expect(hovered[0].selectors[0]).toContain(`:not(.${sheet}-${state})`);
  });

  it.each([
    ['checkbox', '.checkbox-label.checkbox-disabled.checkbox-checked .checkbox-box'],
    ['checkbox', '.checkbox-label.checkbox-disabled.checkbox-indeterminate .checkbox-box'],
    ['radio', '.radio-label.radio-disabled.radio-checked .radio-circle'],
  ])('%s: a locked one still shows what is chosen (%s)', (sheet, selector) => {
    expect(valuesOf(sheetOf(sheet), selector)).toEqual({ ...CHOSEN, opacity: '0.75' });
  });

  it('gives a locked native box the same look', () => {
    for (const [sheet, box] of [['table', '.lc-table__checkbox'], ['select', '.lc-select__checkbox']]) {
      const file = sheetOf(sheet);
      expect(valuesOf(file, `${box}:disabled`)).toEqual({ 'border-color': 'var(--lc-hairline)', 'background-color': 'var(--lc-sunken)', opacity: 'var(--lc-disabled-opacity)' });
      for (const state of ['checked', 'indeterminate']) expect(valuesOf(file, `${box}:disabled:${state}`)).toEqual({ opacity: '0.75' });
      // The chosen colours come after the locked ones, with the same weight.
      const order = rulesOf(file).flatMap(({ at, selectors }) => (at === '' ? selectors : []));
      expect(order.indexOf(`${box}:checked`)).toBeGreaterThan(order.indexOf(`${box}:disabled`));
    }
  });
});
