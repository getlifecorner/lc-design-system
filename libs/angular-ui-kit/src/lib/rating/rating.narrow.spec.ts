import { TestBed } from '@angular/core/testing';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { RatingComponent } from './rating.component';

/**
 * Since 4.1 stars and value stand together after the label (`rating__field`), and what
 * doesn't fit goes to the next line. Until then the value stood on the stars of a narrow
 * column, or the page got wider than the window.
 */
const FILE = 'rating/rating.component.scss';
const BELOW_1024 = /^@media \(max-width: 1023\.98px\)$/;
const INTERACTIVE = ':not(.rating--readonly):not(.rating--disabled)';

const render = (inputs: Record<string, unknown> = {}): HTMLElement => {
  const fixture = TestBed.createComponent(RatingComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return fixture.nativeElement;
};
const classes = (parent: Element | null | undefined): string[] => [...(parent?.children ?? [])].map((child) => child.classList[0]);

describe('rating in a narrow column (since 4.1)', () => {
  it('stars and value stand together after the label', () => {
    const host = render({ label: 'Handover', value: 4, showValue: true, count: 38 });
    const root = host.querySelector('.rating');
    expect(classes(root)).toEqual(['rating__label', 'rating__field']);
    expect(classes(root?.lastElementChild)).toEqual(['rating__stars', 'rating__value']);
  });

  it('without a label and a value the stars stand alone in it', () => {
    const root = render().querySelector('.rating');
    expect(classes(root)).toEqual(['rating__field']);
    expect(classes(root?.firstElementChild)).toEqual(['rating__stars']);
  });

  it('marks more than five stars', () => {
    const many = (max: number): boolean => render({ max }).querySelector('.rating')?.classList.contains('rating--many') ?? false;
    expect([3, 5, 6, 10].map(many)).toEqual([false, false, true, true]);
  });

  it('marks the short line: read-only or disabled, `sm` or `md`, up to five stars, no count', () => {
    const short = (inputs: Record<string, unknown>): boolean => render({ showValue: true, ...inputs }).querySelector('.rating')?.classList.contains('rating--short') ?? false;
    expect([{ readonly: true }, { disabled: true }, { readonly: true, size: 'sm' }, { readonly: true, label: 'Handover' }].map(short)).toEqual([true, true, true, true]);
    expect([{}, { readonly: true, size: 'lg' }, { readonly: true, max: 6 }, { readonly: true, count: 38 }].map(short)).toEqual([false, false, false, false]);
  });

  it('counts stars and value as one line beside other content, as up to 4.0', () => {
    // Without it a row or a table counts only the stars, and a neighbour's long text sends the
    // value below them. Below 768 px a longer line would make the page wider than the window,
    // and enlarged text needs its second line at every width: that rule weighs as much as the
    // one of the short line, so it stands last.
    const lines = rulesOf(FILE).filter((rule) => rule.body['inline-size'] && rule.selectors.some((selector) => selector.endsWith('.rating__field')));
    expect(lines.map((rule) => [rule.at, rule.selectors, rule.body])).toEqual([
      ['', ['.rating--short .rating__field'], { 'inline-size': 'max-content' }],
      ['@media (min-width: 768px)', ['.rating__field'], { 'inline-size': 'max-content' }],
      ['@container style(--_lc-text-enlarged: 1px)', ['.rating .rating__field'], { 'inline-size': 'auto' }],
    ]);
  });

  it('wraps at every width and text size, the value too', () => {
    for (const part of ['.rating', '.rating__field']) {
      expect(valuesOf(FILE, part)).toMatchObject({ display: 'inline-flex', 'flex-wrap': 'wrap', 'max-inline-size': '100%' });
    }
    // Without these a flex item keeps the width of its content.
    expect(['.rating__field', '.rating__stars'].map((part) => valuesOf(FILE, part)['min-inline-size'])).toEqual(['0', '0']);
    expect(valuesOf(FILE, '.rating__value')['white-space']).toBe('normal');
    expect(rulesOf(FILE).filter((rule) => rule.at !== '' && /wrap|white-space/.test(JSON.stringify(rule.body)))).toEqual([]);
  });

  it('more than five stars share the row, 24 px from one to the next at least', () => {
    // 22 px and the gap of 2 px …
    expect(valuesOf(FILE, '.rating__stars')['gap']).toBe('0.125rem');
    expect(valuesOf(FILE, '.rating--many .rating__stars')).toEqual({ display: 'inline-grid', 'grid-auto-flow': 'column', 'grid-auto-columns': 'minmax(22px, auto)' });
    expect(valuesOf(FILE, '.rating--many .rating__star')).toEqual({ 'min-inline-size': '0' });
    // … or, where a star is a target of 44 px, 24 px without a gap.
    expect(valuesOf(FILE, `.rating${INTERACTIVE} .rating__stars`, BELOW_1024)).toEqual({ gap: '0' });
    expect(valuesOf(FILE, `.rating${INTERACTIVE} .rating__star`, BELOW_1024)).toMatchObject({ 'inline-size': '44px', 'min-inline-size': '24px', 'min-block-size': '44px' });
    expect(valuesOf(FILE, `.rating--many${INTERACTIVE} .rating__stars`, BELOW_1024)).toEqual({ 'grid-auto-columns': 'minmax(24px, 44px)' });
    expect(valuesOf(FILE, `.rating--many${INTERACTIVE} .rating__star`, BELOW_1024)).toEqual({ 'inline-size': 'auto' });
  });

  it('stands the first star on the edge of its label, value and help text (since 4.2)', () => {
    // The box of 44 px hangs out by half of what the glyph leaves of it: 10, 12 and 6 px.
    expect(['.rating', '.rating--sm', '.rating--lg'].map((size) => valuesOf(FILE, size)['--_glyph'])).toEqual(['24px', '20px', '32px']);
    const outdented = rulesOf(FILE).filter((rule) => rule.body['margin-inline-start']?.includes('--_glyph'));
    expect(outdented.map((rule) => [rule.at, rule.selectors, rule.body])).toEqual([
      [
        '@media (max-width: 1023.98px)',
        // Only what can be rated, under a label, and with up to five stars.
        [`.rating${INTERACTIVE}:not(.rating--many) > .rating__label + .rating__field > .rating__stars`],
        { 'margin-inline-start': 'calc((var(--_glyph) - 44px) / 2)' },
      ],
    ]);
  });
});
