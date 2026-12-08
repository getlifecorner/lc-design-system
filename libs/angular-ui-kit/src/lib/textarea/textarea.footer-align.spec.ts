import { resolve } from 'path';
import { compile } from 'sass';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TextareaComponent } from './textarea.component';

/**
 * 3.59 (request 082 N-3, obs. 9): the helper or error text starts on the
 * footer's top in every lc-textarea, as in lc-input. The message column takes
 * the counter's font size in every footer, so the strut of the inherited
 * (larger) size no longer pushes the text down: beside the counter the text
 * tops were 5 px apart on a 16 px page (2 / 6 px inside an lc-hero at
 * 360 / 1280 px); without a counter the text sat 6 px below the footer top
 * (lc-input: 1). The footer has no modifier class: the rule is unconditional.
 *
 * 3.59 (request 082 N-4): the footer sits `--lc-density-gap-xs` (4 px) below the
 * field, as in lc-input; it was the wrapper's shared 8 px gap. The label keeps
 * its 8 px (`--lc-density-gap-sm`) to the field.
 */
describe('TextareaComponent footer alignment (3.59, request 082 N-3, obs. 9, N-4)', () => {
  let fixture: ComponentFixture<TextareaComponent>;
  let style: HTMLStyleElement;
  const css = compile(resolve(__dirname, 'textarea.component.scss')).css;
  const flat = css.replace(/\s+/g, ' ');
  const footer = () => (fixture.nativeElement as HTMLElement).querySelector('.lc-textarea-footer') as HTMLElement;
  const messages = () => footer().querySelector('.lc-textarea-messages') as HTMLElement;

  const render = (inputs: Record<string, unknown>) => {
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    // jsdom applies no component CSS: append the compiled SCSS for the computed values.
    style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    await TestBed.configureTestingModule({ imports: [TextareaComponent] }).compileComponents();
    fixture = TestBed.createComponent(TextareaComponent);
  });

  afterEach(() => style.remove());

  it.each([
    ['a helper text beside the counter', { helperText: 'Höchstens 200 Zeichen.', showCharacterCount: true, maxLength: 200 }, '.lc-textarea-helper-text'],
    ['an error beside the counter', { error: true, errorMessage: 'Bitte eine Nachricht eingeben.', showCharacterCount: true, maxLength: 200 }, '.lc-textarea-error-message'],
    ['a helper text without a counter', { helperText: 'Höchstens 200 Zeichen.' }, '.lc-textarea-helper-text'],
    ['an error without a counter', { error: true, errorMessage: 'Bitte eine Nachricht eingeben.' }, '.lc-textarea-error-message'],
  ])('the message column of %s takes the counter font size; the footer has no modifier class', (_name, inputs, text) => {
    render(inputs);
    expect(footer().className).toBe('lc-textarea-footer');
    expect(messages().querySelector(text)).not.toBeNull();
    expect(getComputedStyle(messages()).fontSize).toBe('var(--font-size-xs)');
  });

  it('the counter alone: its empty message column has no height and the same font size', () => {
    render({ showCharacterCount: true, maxLength: 200 });
    expect(footer().className).toBe('lc-textarea-footer');
    expect(messages().childElementCount).toBe(0);
    expect(getComputedStyle(messages()).fontSize).toBe('var(--font-size-xs)');
  });

  it('SCSS: one unconditional rule gives the message column the counter font size', () => {
    expect(flat).toContain('.lc-textarea-messages { flex: 1; font-size: var(--font-size-xs); }');
    expect(flat.match(/[^}]*lc-textarea-messages[^{]*\{/g)?.map((s) => s.trim())).toEqual(['.lc-textarea-messages {']);
    expect(flat).not.toContain('--with-count');
    // The counter keeps the size the message column takes.
    expect(flat).toMatch(/\.lc-textarea-char-count, \.lc-textarea-character-count \{ font-size: var\(--font-size-xs\);/);
    expect(flat).toContain('.lc-textarea-footer { display: flex; justify-content: space-between; align-items: flex-start;');
  });

  describe('N-4: field → footer 4 px as lc-input, label → field 8 px unchanged', () => {
    const wrapper = () => (fixture.nativeElement as HTMLElement).querySelector('.lc-textarea-wrapper') as HTMLElement;
    const label = () => (fixture.nativeElement as HTMLElement).querySelector('.lc-textarea-label') as HTMLElement;

    it.each([
      ['a helper text', { helperText: 'Höchstens 200 Zeichen.' }],
      ['an error', { error: true, errorMessage: 'Bitte eine Nachricht eingeben.' }],
      ['the counter', { showCharacterCount: true, maxLength: 200 }],
      ['a helper text beside the counter', { helperText: 'Höchstens 200 Zeichen.', showCharacterCount: true, maxLength: 200 }],
    ])('with %s the footer starts --lc-density-gap-xs below the field; the wrapper has no gap', (_name, inputs) => {
      render({ label: 'Nachricht', ...inputs });
      expect(getComputedStyle(footer()).marginBlockStart).toBe('var(--lc-density-gap-xs, var(--spacing-1))');
      expect(getComputedStyle(label()).marginBlockEnd).toBe('var(--lc-density-gap-sm, var(--spacing-2))');
      expect(getComputedStyle(wrapper()).gap).toBe('');
      // Field, footer: nothing else in the column takes a gap.
      expect([...wrapper().children].map((c) => c.className)).toEqual(['lc-textarea-label', 'lc-textarea-input-wrapper', 'lc-textarea-footer']);
    });

    it('SCSS: the gaps are the density tokens of lc-input (footer) and of the label row before (label)', () => {
      expect(flat).toContain('.lc-textarea-wrapper { display: flex; flex-direction: column; width: 100%; }');
      expect(flat).toContain('.lc-textarea-label { margin-block-end: var(--lc-density-gap-sm, var(--spacing-2));');
      expect(flat).toMatch(/\.lc-textarea-footer \{[^}]*margin-block-start: var\(--lc-density-gap-xs, var\(--spacing-1\)\);[^}]*\}/);
      // lc-input: the same 4 px from its wrapper gap.
      const input = compile(resolve(__dirname, '../input/input.component.scss')).css.replace(/\s+/g, ' ');
      expect(input).toMatch(/\.input-wrapper \{[^}]*gap: var\(--lc-density-gap-xs, var\(--spacing-1\)\);/);
    });
  });
});
