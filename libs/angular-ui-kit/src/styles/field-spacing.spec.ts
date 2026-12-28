import { readFileSync } from 'fs';
import { resolve } from 'path';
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

/** The text fields that share their frame with other things (4.1). */
const TEXT_FIELDS: readonly [sheet: string, input: string][] = [
  ['combobox', '.lc-combobox__input'],
  ['search-input', '.search-input__field'],
  ['tag-input', '.lc-tag-input__input'],
  ['color-picker', '.color-picker__hex-input'],
];

/** The boxes of the text fields, with the line that keeps their least width (4.1; input and datepicker 4.2). */
const LEAST_WIDTH: readonly [sheet: string, box: string, line: string][] = [
  ['input', '.input-wrapper', '.input-wrapper:not(:has(> .input-readonly-wrap))::after'],
  ['datepicker', ':host', ':host::after'],
  ['combobox', '.lc-combobox', '.lc-combobox::after'],
  ['search-input', ':host', ':host::after'],
  ['tag-input', ':host', ':host::after'],
  ['color-picker', '.color-picker', '.color-picker:has(> .color-picker__field)::after'],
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

/** The host rule of a line that several fields share; its styles stand in the class. */
function line(name: string): Record<string, string> {
  const file = resolve(__dirname, `../lib/internal/forms/${name}.component.ts`);
  const [, body] = readFileSync(file, 'utf8').match(/:host \{([^}]*)\}/) ?? ['', ''];
  return Object.fromEntries([...body.matchAll(/([\w-]+): ([^;]+);/g)].map(([, property, value]) => [property, value]));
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

  // 4.1: date range picker, tag input, slider, rating, colour picker and switch.
  it('the shared error and help line: 4 px above, one line of 12/18 px, two inks', () => {
    const { color: error, ...errorLine } = line('field-error');
    const { color: help, ...helpLine } = line('field-help');
    expect(px(errorLine['margin-top'])).toBe(4);
    expect([errorLine['font-size'], errorLine['line-height']]).toEqual(['var(--lc-font-size-xs)', 'var(--lc-line-height-normal)']);
    expect(helpLine).toEqual(errorLine);
    expect([error, help]).toEqual(['var(--lc-tone-danger)', 'var(--lc-ink-2)']);
  });

  // 4.1: a thumb of 20 px on a track of 4 px reaches 8 px below it, and it covered the top of the line.
  it('slider: where the track is its last line, the message stands 4 px below the thumb', () => {
    const file = 'slider/slider.component.scss';
    const { height: track } = valuesOf(file, '.slider__input');
    const { height: thumb } = valuesOf(file, '.slider__input::-webkit-slider-thumb');
    const message = '.slider:has(> .slider__track-wrapper:last-child) + :is(lc-field-help, lc-field-error)';
    expect([track, thumb]).toEqual(['4px', '1.25rem']);
    expect(valuesOf(file, message)).toEqual({ 'margin-top': `calc((${thumb} - ${track}) / 2 + var(--lc-space-1))` });
  });

  // jsdom has no layout: the widths are measured in the story "In a narrow column" of the combobox.
  it.each(TEXT_FIELDS)('%s: the text field has no width of its own that could widen a narrow column', (sheet, input) => {
    expect(valuesOf(`${sheet}/${sheet}.component.scss`, input)['inline-size']).toBe('100%');
  });

  // Beside a text without a width the browser gives a field the least it can take: a search
  // field had 4 px for its text there and a colour picker 0.
  it.each(LEAST_WIDTH)('%s: a line without height keeps 8rem, or 37vw on a phone, and moves nothing', (sheet, box, after) => {
    const file = `${sheet}/${sheet}.component.scss`;
    const { 'margin-block-start': margin, ...rest } = valuesOf(file, after);
    expect(rest).toEqual({
      content: '""',
      display: 'block',
      flex: '0 0 0',
      'block-size': '0',
      'inline-size': 'min(8rem, 37vw)',
      'max-inline-size': '100%',
    });
    // In a column the line would add a gap: its margin takes exactly that one back.
    const { gap } = valuesOf(file, box);
    expect(margin).toBe(gap && (gap.startsWith('var(') ? `calc(-1 * ${gap})` : `-${gap}`));
  });

  // The value of a read-only field that wraps breaks anywhere, so its least width was one letter.
  it('input: a read-only value that wraps keeps a short value whole and as much of a long one', () => {
    const value = valuesOf('input/input.component.scss', '.input-readonly-value');
    expect(value).toMatchObject({ display: 'flex', 'flex-direction': 'column', 'justify-content': 'center' });
    expect(valuesOf('input/input.component.scss', '.input-readonly-value::after')).toEqual({
      content: 'attr(data-text)',
      visibility: 'hidden',
      overflow: 'hidden',
      'block-size': '0',
      'max-inline-size': 'calc(min(8rem, 37vw) - 2rem)',
      'white-space': 'nowrap',
    });
  });

  // lc-table has a filter in the head of every column: with the line a column was 160 px wide at
  // least, and a table with five of them 800 px on a phone, where it was 398.
  it('input: in the head of a table it is as wide as its column', () => {
    expect(valuesOf('input/input.component.scss', ':host-context(th) .input-wrapper::after')).toEqual({ content: 'none' });
  });

  // 4.2: the bar had no width at all there, and its search stood 200 px outside it.
  it('filter-bar: as much as a field, and a filter that is wider than the bar gets as narrow as the bar', () => {
    const file = 'filter-bar/filter-bar.component.scss';
    const item = '.lc-filter-bar__item';
    expect(valuesOf(file, ':host')['min-width']).toBe('min(8rem, 37vw)');
    expect(valuesOf(file, item)['min-width']).toBe('0');
    expect(valuesOf(file, '.lc-filter-bar__select')).toEqual({ display: 'block' });
    expect(valuesOf(file, '.lc-filter-bar__search')).toEqual({ display: 'block' });
    // The width that a select and a search ask for stands in a line without height.
    const { 'margin-block-start': margin, ...line } = valuesOf(file, `${item}::after`);
    expect(line).toEqual({ content: '""', 'inline-size': '140px', 'max-inline-size': '100%' });
    expect(margin).toBe(`-${valuesOf(file, item)['gap']}`);
    expect(valuesOf(file, `${item}--search::after`)).toEqual({ 'inline-size': '200px' });
    expect(valuesOf(file, `${item}--toggle::after`)).toEqual({ content: 'none' });
    expect(valuesOf(file, `${item}::after`, /^@media \(max-width: 639\.98px\)$/)).toEqual({ content: 'none' });
  });

  // 4.2: the frame grew with the text. With text at 200 % it left 4 px of a field of 128 px.
  it('search-input: the spaces, the icon and the × are as wide at every text size', () => {
    const file = 'search-input/search-input.component.scss';
    /** The px of a length that stops growing at 100 % text, or the length itself. */
    const fixed = (length: string) => {
      const [, rem, max] = length.match(/^min\(([\d.]+)rem, ([\d.]+)px\)$/) ?? [];
      return max && Number(rem) * 16 === Number(max) ? Number(max) : length;
    };
    const paddings = ['sm', 'md', 'lg'].map((size) => valuesOf(file, `.search-input--${size}`)['padding'].replace(/^0 /, ''));
    expect(paddings.map(fixed)).toEqual([10, 12, 16]);
    expect(fixed(valuesOf(file, '.search-input')['gap'])).toBe(8);
    expect(valuesOf(file, '.search-input__icon')['--lc-icon-size']).toBe('16px');
    const clear = valuesOf(file, '.search-input__clear');
    expect([fixed(clear['width']), fixed(clear['height'])]).toEqual([20, 20]);
    expect(fixed(valuesOf(file, '.search-input--lg .search-input__clear', /^@media \(max-width: 1023\.98px\)$/)['margin-inline-start'])).toBe(4);
  });

  it('select: neither has a long choice, which ends in an ellipsis', () => {
    const file = 'select/select.component.scss';
    expect(valuesOf(file, '.lc-select__value')).toEqual({ display: 'grid', 'grid-template-columns': 'minmax(0, 1fr)' });
    expect(valuesOf(file, '.lc-select__value > span')).toEqual({ overflow: 'hidden', 'text-overflow': 'ellipsis', 'white-space': 'nowrap' });
  });

  // Without this line a text without a width beside the field would push it away, to 0 px.
  it('select: a line without height keeps the first 3.5rem of the choice in sight', () => {
    const file = 'select/select.component.scss';
    expect(valuesOf(file, '.lc-select::after')).toEqual({
      content: 'attr(data-text)',
      visibility: 'hidden',
      overflow: 'hidden',
      'block-size': '0',
      'max-inline-size': 'min(3.5rem, 22vw)',
      'white-space': 'nowrap',
    });
    // Below each other: the wider of the two counts. In one row their widths would add up.
    expect(valuesOf(file, '.lc-select')).toMatchObject({ display: 'flex', 'flex-direction': 'column', 'justify-content': 'center' });
  });

  it('select: in lc-assignment, whose face shows the choice, the line is gone and the field fills its place', () => {
    const file = 'assignment/assignment.component.scss';
    const place = ':host ::ng-deep .lc-assignment__drop .lc-assignment__select';
    expect(valuesOf(file, `${place} .lc-select::after`)).toEqual({ content: 'none' });
    expect(valuesOf(file, `${place} .lc-select-wrapper`)).toEqual({ 'block-size': '100%' });
  });

  it('rich-text-editor: the row below the field brings the 4 px, for the error as for the helper text', () => {
    const file = 'rich-text-editor/rich-text-editor.component.scss';
    expect(px(valuesOf(file, '.lc-rich-text-editor__footer')['padding-block-start'])).toBe(4);
    const { 'margin-top': top, ...error } = valuesOf(file, '.lc-rich-text-editor__error');
    expect(px(top)).toBe(0);
    expect(error).toEqual(valuesOf(file, '.lc-rich-text-editor__helper'));
  });
});
