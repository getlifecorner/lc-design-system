import { readFileSync } from 'fs';
import { join, resolve } from 'path';
import { componentSheets, rulesOf, valuesOf } from '../testing/css-rules';

/**
 * 4.3.1: a label ends inside its own field. With enlarged text in two columns on a phone
 * "Schlagworte" of a tag input ran 17 px out of its column, up to the next label. A word
 * wider than the field breaks, with a hyphen in the page's language. At 100 % text nothing
 * but such a word changes: the mixin writes its hyphens for enlarged text only.
 */
const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;

/** Every label of a field and legend of a group, by its sheet. */
const LABELS: readonly [sheet: string, label: string][] = [
  ['checkbox/checkbox-group', '.lc-checkbox-group__legend'],
  ['color-picker/color-picker', '.color-picker__label'],
  ['combobox/combobox', '.lc-combobox__label'],
  ['copy-field/copy-field', '.lc-copy-field__label'],
  ['date-range-picker/date-range-picker', '.lc-drp__label'],
  ['datepicker/datepicker', '.lc-datepicker__label'],
  ['input/input', '.input-label'],
  ['number-input/number-input', '.number-input__label'],
  ['password-input/password-input', '.lc-label'],
  ['radio/radio-group', '.lc-radio-group__legend'],
  ['rating/rating', '.rating__label'],
  ['rich-text-editor/rich-text-editor', '.lc-rich-text-editor__label'],
  ['select/select', '.lc-select__label'],
  ['slider/slider', '.slider__label'],
  ['tag-input/tag-input', '.lc-tag-input__label'],
  ['textarea/textarea', '.lc-textarea-label'],
  ['verification-code-input/verification-code-input', '.lc-label'],
];
/** The text of a slider's label stands beside its value, in a box of its own. */
const textOf = (label: string): string => (label === '.slider__label' ? '.slider__text' : label);
/** These hyphenate at every text size since 4.0 to 4.2, and stay as they are. */
const HYPHENS_AT_100 = ['combobox/combobox', 'datepicker/datepicker', 'select/select'];

const HYPHENS = { hyphens: 'auto', 'hyphenate-limit-chars': 'var(--_lc-hyphenate-limit, 12 4 3)' };
const file = (sheet: string): string => `${sheet}.component.scss`;

describe('the labels of the fields (since 4.3.1)', () => {
  it('the list holds every sheet with the shared label', () => {
    const users = componentSheets.filter((sheet) => /@include mix\.field-label;/.test(readFileSync(join(resolve(__dirname, '../lib'), sheet), 'utf8')));
    expect(users.length).toBeGreaterThanOrEqual(14);
    expect(users.filter((sheet) => !LABELS.some(([name]) => file(name) === sheet))).toEqual([]);
  });

  it.each(LABELS)('%s: a word wider than the field breaks in its label, at every text size', (sheet, label) => {
    expect(valuesOf(file(sheet), label)).toMatchObject({
      'font-size': 'var(--lc-text-sm)',
      'font-weight': 'var(--lc-font-weight-medium)',
      'line-height': 'var(--lc-line-height-normal)',
      color: 'var(--lc-ink-2)',
      // Not `anywhere`: one letter is the least width of a label then, and a row squeezes the field.
      'overflow-wrap': 'break-word',
    });
  });

  it.each(LABELS)('%s: with a hyphen where the text is enlarged, in English after a capital letter too', (sheet, label) => {
    const own = HYPHENS_AT_100.includes(sheet);
    expect(valuesOf(file(sheet), label)['hyphens']).toBe(own ? 'auto' : undefined);
    expect(own ? valuesOf(file(sheet), label) : valuesOf(file(sheet), textOf(label), ENLARGED)).toMatchObject(HYPHENS);

    const letters = rulesOf(file(sheet)).filter((rule) => rule.selectors.includes(`${textOf(label)}:lang(en)::first-letter`));
    expect(letters.map((rule) => [ENLARGED.test(rule.at), rule.body])).toEqual([[true, { color: 'inherit' }]]);
  });

  it('the label of a rating stands in a row and may be narrower than its longest word', () => {
    expect(valuesOf(file('rating/rating'), '.rating__label')).toMatchObject({ 'min-inline-size': '0' });
  });

  it('the text beside the value of a slider may be narrower than its longest word, with enlarged text only', () => {
    expect(valuesOf(file('slider/slider'), '.slider__text', ENLARGED)).toEqual({ 'min-inline-size': '0', ...HYPHENS });
    expect(valuesOf(file('slider/slider'), '.slider__text')).toEqual({});
  });
});
