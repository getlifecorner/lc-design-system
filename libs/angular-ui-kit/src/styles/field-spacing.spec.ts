import { valuesOf } from '../testing/css-rules';

/**
 * Fields side by side stand on one line in every density (4.0): 6 px from the label to
 * the field and 4 px from the field to its message, whichever component it is. With
 * `--lc-gap-xs`, which the roomy profile widens, an input stood 2 px below a combobox.
 */
const FIELDS: readonly [sheet: string, column: string, label: string, ...messages: string[]][] = [
  ['input', '.input-wrapper', '.input-label', '.input-footer'],
  ['select', '.lc-select-wrapper', '.lc-select__label', '.lc-select__helper', '.lc-select__error'],
  ['combobox', '.lc-combobox', '.lc-combobox__label', '.lc-combobox__helper', '.lc-combobox__error'],
  ['datepicker', '.lc-datepicker-wrapper', '.lc-datepicker__label', '.lc-datepicker__helper', '.lc-datepicker__error'],
  ['number-input', '.number-input', '.number-input__label', '.number-input__helper', '.number-input__error'],
  ['password-input', '.lc-password-input', '.lc-label', '.lc-helper', '.lc-error'],
  ['copy-field', '.lc-copy-field', '.lc-copy-field__label', '.lc-copy-field__helper'],
  ['textarea', '.lc-textarea-wrapper', '.lc-textarea-label', '.lc-textarea-footer'],
  ['color-picker', '.color-picker', '.color-picker__label'],
  ['tag-input', ':host', '.lc-tag-input__label'],
  ['date-range-picker', ':host', '.lc-drp__label'],
];

/** A length of the sheets in px: rem, or a step of the spacing scale, which no density changes. */
function px(value: string | undefined): number {
  if (!value) return 0;
  const step = value.match(/^var\(--lc-space-(\d+)\)$/);
  if (step) return Number(step[1]) * 4;
  if (/^-?[\d.]+rem$/.test(value)) return parseFloat(value) * 16;
  if (Number(value) === 0) return 0;
  throw new Error(`${value} changes with the density`);
}

describe('the spacing of a field', () => {
  it.each(FIELDS)('%s: 6 px below the label, 4 px above the message', (sheet, column, label, ...messages) => {
    const file = `${sheet}/${sheet}.component.scss`;
    const gap = px(valuesOf(file, column)['gap']);
    const { 'margin-bottom': bottom, 'margin-block-end': end } = valuesOf(file, label);
    expect(gap + px(bottom ?? end)).toBe(6);
    for (const message of messages) {
      const { 'margin-top': top, 'margin-block-start': start } = valuesOf(file, message);
      expect([message, gap + px(top ?? start)]).toEqual([message, 4]);
    }
  });
});
