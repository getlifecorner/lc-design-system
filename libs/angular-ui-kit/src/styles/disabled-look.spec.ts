import { readFileSync } from 'fs';
import { join } from 'path';
import { Foundation } from '../testing/foundation-tokens';
import { componentSheets, rulesOf, valuesOf } from '../testing/css-rules';

/**
 * One look for everything that is locked (`disabled`): a control steps back to
 * `--lc-disabled-opacity`, a field also takes the quiet ground and the thin line of a
 * card. A plain entry that can't be chosen (an option, a day, a tab) has the quiet ink
 * instead. Never both, that would dim twice.
 */
const DIM = 'var(--lc-disabled-opacity)';
const QUIET_INK = 'var(--lc-ink-off)';
const LOCKED = {
  'background-color': 'var(--lc-sunken)',
  'border-color': 'var(--lc-hairline)',
  cursor: 'not-allowed',
  opacity: DIM,
};

/** [sheet, the frame of the locked field] */
const FIELDS: [string, string][] = [
  ['choice-prompt', '.lc-choice-prompt__input:disabled'],
  ['color-picker', '.color-picker--disabled .color-picker__field'],
  ['combobox', '.lc-combobox--disabled .lc-combobox__input-wrapper'],
  ['date-range-picker', '.lc-drp__field--disabled'],
  ['datepicker', '.lc-datepicker:disabled'],
  ['file-upload', '.file-upload--disabled'],
  ['input', '.input-container.input-disabled'],
  ['number-input', '.number-input--disabled .number-input__control'],
  ['password-input', '.lc-input:disabled'],
  ['search-input', '.search-input--disabled'],
  ['select', '.lc-select.lc-select--disabled'],
  ['tag-input', '.lc-tag-input__container--disabled'],
  ['textarea', '.lc-textarea--disabled'],
  ['verification-code-input', '.lc-digit-input:disabled'],
];

/** Another opacity than the shared one, and why. */
const OTHER: Readonly<Record<string, string>> = {
  '.checkbox-label.checkbox-disabled.checkbox-checked .checkbox-box': 'the tick still reads as "on"',
  '.checkbox-label.checkbox-disabled.checkbox-indeterminate .checkbox-box': 'the tick still reads as "on"',
  '.radio-label.radio-disabled.radio-checked .radio-circle': 'the dot still reads as "on"',
  ...Object.fromEntries(
    ['.lc-table__checkbox', '.lc-select__checkbox'].flatMap((box) => ['checked', 'indeterminate'].map((state) => [`${box}:disabled:${state}`, 'the tick still reads as "on"'])),
  ),
};

const isLocked = (selector: string): boolean => /disabled/.test(selector.replace(/:not\([^)]*\)/g, ''));
const locked = componentSheets.flatMap((file) =>
  rulesOf(file).flatMap((rule) => rule.selectors.filter(isLocked).map((selector) => ({ sheet: rule.sheet, selector, body: rule.body }))),
);

describe('a locked control', () => {
  it('steps back by the shared opacity, everywhere', () => {
    const dimmed = locked.filter(({ body }) => body['opacity'] !== undefined && body['opacity'] !== '1');
    expect(new Set(dimmed.map(({ sheet }) => sheet)).size).toBeGreaterThan(25);
    expect(dimmed.filter(({ selector, body }) => body['opacity'] !== DIM && !(selector in OTHER)).map(({ sheet, selector }) => `${sheet} ${selector}`)).toEqual([]);
    expect(Object.keys(OTHER).filter((selector) => !dimmed.some((rule) => rule.selector === selector && rule.body['opacity'] !== DIM))).toEqual([]);
  });

  it('is never dimmed and in the quiet ink at once', () => {
    const quiet = componentSheets.flatMap((file) =>
      rulesOf(file).filter((rule) => rule.body['color'] === QUIET_INK).flatMap((rule) => rule.selectors.map((selector) => ({ file, selector }))),
    );
    expect(quiet.length).toBeGreaterThan(8);
    expect(quiet.filter(({ file, selector }) => valuesOf(file, selector)['opacity'] !== undefined)).toEqual([]);
  });

  it.each(FIELDS)('%s: the frame takes the quiet ground and the thin line', (sheet, selector) => {
    expect(valuesOf(`${sheet}/${sheet}.component.scss`, selector)).toMatchObject(LOCKED);
  });

  // WCAG 1.4.3 leaves a locked control out; the kit keeps it readable all the same.
  it.each(['light', 'dark'] as const)('stays readable in the %s theme, on a card and on the page', (theme) => {
    const share = Number(/--lc-disabled-opacity: ([\d.]+);/.exec(readFileSync(join(__dirname, '_scales.scss'), 'utf8'))?.[1]) * 100;
    const colours = new Foundation({ theme });
    for (const under of ['--lc-surface', '--lc-sheet']) {
      const dimmed = (token: string): string => `color-mix(in srgb, var(${token}) ${share}%, var(${under}))`;
      expect(colours.contrast(dimmed('--lc-ink'), dimmed('--lc-sunken'))).toBeGreaterThan(4);
      expect(colours.contrast(QUIET_INK, `var(${under})`)).toBeGreaterThan(3);
    }
  });
});
