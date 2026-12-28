import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { resolve } from 'path';
import { compile } from 'sass';
import { NumberInputComponent, type NumberInputSize } from './number-input.component';
import { computedName } from '../../testing/axe-jsdom';
import { valuesOf } from '../../testing/css-rules';

/**
 * 3.29: `lc-number-input` `locale`,
 * `suffix`, `suffixAriaLabel` and `size` (design 046 D-3 … D-5, AC-13 … AC-18).
 */
@Component({
  standalone: true,
  imports: [NumberInputComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-number-input
      label="Anteil"
      [locale]="locale()"
      [suffix]="suffix()"
      [suffixAriaLabel]="suffixAriaLabel()"
      [size]="size()"
      [step]="step()"
      [min]="0"
      [max]="100"
      [helperText]="helperText()"
      [formControl]="control"
    />
  `,
})
class HostComponent {
  readonly locale = signal('de-DE');
  readonly suffix = signal('');
  readonly suffixAriaLabel = signal('');
  readonly size = signal<NumberInputSize>('md');
  readonly step = signal(0.5);
  readonly helperText = signal<string | undefined>(undefined);
  readonly control = new FormControl<number | null>(null);
}

describe('lc-number-input locale, suffix and size (3.29)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  const el = () => fixture.nativeElement as HTMLElement;
  const field = () => el().querySelector('input') as HTMLInputElement;
  const type = (text: string) => {
    field().value = text;
    field().dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };
  const blur = () => {
    field().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
  };
  const click = (which: 'increment' | 'decrement') => {
    (el().querySelector(`.number-input__button--${which}`) as HTMLButtonElement).click();
    fixture.detectChanges();
  };

  const create = (patch: Partial<{ locale: string; suffix: string; suffixAriaLabel: string; size: NumberInputSize; step: number; helperText: string }> = {}) => {
    TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideHttpClient(withXhr())] });
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    for (const [key, value] of Object.entries(patch)) {
      (host[key as keyof typeof patch] as unknown as { set(v: unknown): void }).set(value);
    }
    fixture.detectChanges();
  };

  afterEach(() => fixture?.destroy());

  describe('locale (AC-13, AC-14, AC-17)', () => {
    it('de-DE: typing "7,5" gives 7.5 and shows "7,5" while typing, after blur and after stepping', () => {
      create();
      type('7,5');
      expect(field().value).toBe('7,5');
      expect(host.control.value).toBe(7.5);
      blur();
      expect(field().value).toBe('7,5');
      click('increment');
      expect(host.control.value).toBe(8);
      expect(field().value).toBe('8,0');
      click('decrement');
      expect(field().value).toBe('7,5');
    });

    it('de-DE: a typed point is taken as the decimal separator and shown as a comma', () => {
      create();
      type('7.5');
      // The typed point shows as typed until blur
      // (the live rewrite is what turned „2.960“ into 2,96); canonical after it.
      expect(field().value).toBe('7.5');
      expect(host.control.value).toBe(7.5);
      blur();
      expect(field().value).toBe('7,5');
    });

    it('en-US: "7,5" and "7.5" both give 7.5 and show "7.5"', () => {
      create({ locale: 'en-US' });
      type('7,5');
      // 3.48 (request 068, 067-s2): as typed until blur, canonical after it.
      expect(field().value).toBe('7,5');
      expect(host.control.value).toBe(7.5);
      blur();
      expect(field().value).toBe('7.5');
    });

    it("'' (the default) and a locale with another separator show a point, as before", () => {
      create({ locale: '' });
      type('1,5');
      expect(field().value).toBe('1.5');
      fixture.destroy();
      TestBed.resetTestingModule();
      create({ locale: 'ar-EG' });
      type('1,5');
      expect(field().value).toBe('1.5');
      fixture.destroy();
      TestBed.resetTestingModule();
      create({ locale: 'not a locale!' });
      type('1,5');
      expect(field().value).toBe('1.5');
    });

    it('writeValue(7.5) shows "7,5"; the model stays a number; no grouping (AC-14)', () => {
      create();
      host.control.setValue(7.5);
      fixture.detectChanges();
      expect(field().value).toBe('7,5');
      host.control.setValue(1234.5);
      fixture.detectChanges();
      expect(field().value).toBe('1234,5');
      expect(typeof host.control.value).toBe('number');
    });

    it('keeps negative values and the step precision (AC-14)', () => {
      create({ step: 0.1 });
      type('-0,5');
      expect(field().value).toBe('-0,5');
      // Clamped to min 0 only on blur, as before.
      expect(host.control.value).toBe(-0.5);
      host.control.setValue(0.2);
      fixture.detectChanges();
      click('increment');
      expect(host.control.value).toBe(0.3);
      expect(field().value).toBe('0,3');
    });

    it('keeps an in-progress "7," until blur and clamps to max on blur', () => {
      create();
      type('7,');
      expect(field().value).toBe('7,');
      expect(host.control.value).toBe(7);
      blur();
      expect(field().value).toBe('7,0');
      type('250,5');
      blur();
      expect(host.control.value).toBe(100);
      expect(field().value).toBe('100,0');
    });
  });

  describe('suffix (AC-15)', () => {
    it('shows the unit after the value, aria-hidden, outside the model', () => {
      create({ suffix: '%', suffixAriaLabel: 'Prozent' });
      host.control.setValue(7.5);
      fixture.detectChanges();
      const control = el().querySelector('.number-input__control') as HTMLElement;
      expect([...control.children].map((c) => c.className.split(' ')[0])).toEqual([
        'number-input__button',
        'number-input__input',
        'number-input__suffix',
        'number-input__button',
      ]);
      const suffix = el().querySelector('.number-input__suffix') as HTMLElement;
      expect(suffix.textContent).toBe('%');
      expect(suffix.getAttribute('aria-hidden')).toBe('true');
      expect(`${field().value} ${suffix.textContent}`).toBe('7,5 %');
      expect(host.control.value).toBe(7.5);
    });

    it('reads the value, the name and the unit once: the unit is the first description (before the helper)', () => {
      create({ suffix: '%', suffixAriaLabel: 'Prozent', helperText: 'Zwischen 0 und 100' });
      const id = field().id;
      expect(field().getAttribute('aria-describedby')).toBe(`${id}-suffix ${id}-helper`);
      const spoken = el().querySelector(`#${id}-suffix`) as HTMLElement;
      expect(spoken.hidden).toBe(true);
      expect(spoken.textContent).toBe('Prozent');
      expect(computedName(el(), field())).toBe('Anteil');
      expect(el().querySelectorAll('[id$="-suffix"]')).toHaveLength(1);
    });

    it('speaks the suffix itself when suffixAriaLabel is empty', () => {
      create({ suffix: 'kg' });
      expect(el().querySelector(`#${field().id}-suffix`)?.textContent).toBe('kg');
    });

    it('focuses the field on a press on the unit', () => {
      create({ suffix: '%' });
      const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
      el().querySelector('.number-input__suffix')?.dispatchEvent(press);
      expect(press.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(field());
    });

    it('renders no unit and no description without a suffix', () => {
      create();
      expect(el().querySelector('.number-input__suffix')).toBeNull();
      expect(el().querySelector('[hidden]')).toBeNull();
      expect(field().getAttribute('aria-describedby')).toBeNull();
    });
  });

  describe('size (AC-16)', () => {
    it.each([
      ['xs', 'number-input number-input--xs', 'icon-xs'],
      ['sm', 'number-input number-input--sm', 'icon-xs'],
      ['md', 'number-input', 'icon-sm'],
      ['lg', 'number-input number-input--lg', 'icon-sm'],
    ] as const)('%s: container class "%s", stepper icons %s', (size, classes, icon) => {
      create({ size });
      expect(el().querySelector('.number-input')?.className).toBe(classes);
      const icons = [...el().querySelectorAll('.number-input__button .icon-container')];
      expect(icons).toHaveLength(2);
      expect(icons.every((i) => i.classList.contains(icon))).toBe(true);
    });
  });
});

describe('lc-number-input size and suffix styles (3.29, AC-16)', () => {
  const css = compile(resolve(__dirname, 'number-input.component.scss')).css;
  const rule = (selector: string) => {
    const at = css.indexOf(`\n${selector} {`);
    expect(at).toBeGreaterThan(-1);
    return css.slice(at, css.indexOf('}', at));
  };

  // 4.0: the frame has the height of lc-input, border included; the parts fill it.
  it.each([
    ['xs', '3rem'],
    ['sm', '3.5rem'],
    ['lg', '4.5rem'],
  ])('%s: the height of the size, a %s value box', (size, width) => {
    expect(rule(`.number-input--${size}`)).toContain(`--_height: var(--lc-control-height-${size});`);
    // The same width, now the fallback of the value-width hook.
    expect(rule(`.number-input--${size} .number-input__input`)).toContain(`width: var(--lc-number-input-value-width, ${width})`);
  });

  it('md: the height of the md control, a 4rem field, no size class rule', () => {
    expect(css).toMatch(/(^|\n)\.number-input \{\n\s*--_height: var\(--lc-control-height\);/);
    expect(rule('.number-input__control')).toMatch(/box-sizing: border-box;\n\s*height: var\(--_height\);/);
    expect(rule('.number-input__input')).toMatch(/width: var\(--lc-number-input-value-width, 4rem\);\n\s*text-align: center;/);
    expect(css).not.toContain('.number-input--md');
  });

  it('steppers, value and unit fill the frame', () => {
    for (const part of ['button', 'input', 'suffix']) expect(rule(`.number-input__${part}`)).toContain('align-self: stretch;');
    expect(rule('.number-input__button')).toContain('width: var(--_height);');
    expect(rule('.number-input__input')).toContain('padding: 0 0.25rem;');
  });

  // 4.2: until 4.1 the frame was 46 px high to touch, 2 px more than the fields beside it.
  it('to touch the frame is as high as every other field, and a stepper keeps 44 px', () => {
    const sheet = 'number-input/number-input.component.scss';
    const touch = /pointer: coarse/;
    expect(css).not.toContain('calc(var(--_height) + 2px)');
    expect(valuesOf(sheet, '.number-input__control', touch)).toEqual({ overflow: 'visible' });
    // The line of the frame, 1 px above and below, belongs to the tap.
    expect(valuesOf(sheet, '.number-input__button', touch)).toEqual({ position: 'relative' });
    expect(valuesOf(sheet, '.number-input__button::before', touch)).toEqual({
      content: '""',
      position: 'absolute',
      'inset-block': '-1px',
      'inset-inline': '0',
    });
    // Nothing clips the ground of a stepper there any more: it has the inner corner of the frame.
    const inner = 'calc(var(--lc-radius-control) - 1px)';
    expect(valuesOf(sheet, '.number-input__button--decrement', touch)).toEqual({
      'border-start-start-radius': inner,
      'border-end-start-radius': inner,
    });
    expect(valuesOf(sheet, '.number-input__button--increment', touch)).toEqual({
      'border-start-end-radius': inner,
      'border-end-end-radius': inner,
    });
  });

  it('is never wider than its place: the value gives way, the steppers and the unit stay (4.2)', () => {
    const sheet = 'number-input/number-input.component.scss';
    expect(valuesOf(sheet, '.number-input')['max-inline-size']).toBe('100%');
    expect(valuesOf(sheet, '.number-input__control')['max-inline-size']).toBe('100%');
    expect(valuesOf(sheet, '.number-input__input')['min-width']).toBe('0');
    expect(valuesOf(sheet, '.number-input__button')['flex-shrink']).toBe('0');
    expect(valuesOf(sheet, '.number-input__suffix')['flex-shrink']).toBe('0');
  });

  it('is as wide as its column only with `fullWidth` (4.2)', () => {
    const sheet = 'number-input/number-input.component.scss';
    const full = (part: string) => valuesOf(sheet, `:host(.lc-number-input--full-width) ${part}`);
    expect(valuesOf(sheet, ':host(.lc-number-input--full-width)')).toEqual({ display: 'block' });
    expect(full('.number-input')).toEqual({ display: 'flex' });
    expect(full('.number-input__control')).toEqual({ 'align-self': 'stretch' });
    // The value takes what the steppers leave; they keep their square. In a narrow window with
    // enlarged text it asks for less, or the field would widen its column.
    expect(full('.number-input__input')).toEqual({ flex: '1 1 auto', width: 'min(4rem, 37vw)' });
    expect(full('.number-input__button')).toEqual({});
    // The message line of lc-input.
    expect(full('.number-input__helper')).toEqual({ 'min-height': '1.25rem', 'line-height': 'inherit', color: 'var(--lc-ink-2)' });
    expect(full('.number-input__error')).toEqual({ 'min-height': '1.25rem', 'line-height': 'inherit' });

    const fixture = TestBed.createComponent(NumberInputComponent);
    const host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    expect(host.className).toBe('');
    fixture.componentRef.setInput('fullWidth', '');
    fixture.detectChanges();
    expect(host.className).toBe('lc-number-input--full-width');
  });

  it('without steppers and a unit the value of the wide field starts where the text of lc-input does (4.2)', () => {
    const sheet = 'number-input/number-input.component.scss';
    const bare = '.number-input__control:not(:has(.number-input__button, .number-input__suffix)) .number-input__input';
    expect(valuesOf(sheet, `:host(.lc-number-input--full-width) ${bare}`)).toEqual({ padding: 'var(--_padding)', 'text-align': 'start' });
    // The field as wide as its value box, and the one with steppers, keep the value in the middle.
    expect(valuesOf(sheet, '.number-input__input')).toMatchObject({ 'text-align': 'center', padding: '0 0.25rem' });
    for (const [number, input] of [['.number-input', 'md'], ['.number-input--xs', 'xs'], ['.number-input--sm', 'sm'], ['.number-input--lg', 'lg']]) {
      expect([input, valuesOf(sheet, number)['--_padding']]).toEqual([input, valuesOf('input/input.component.scss', `.input-${input} .input-field`)['padding']]);
    }
  });

  it('puts the value at the end next to a unit in the secondary text colour', () => {
    expect(rule('.number-input__suffix')).toMatch(/padding-inline: 0\.25em var\(--lc-space-2\);/);
    expect(rule('.number-input__suffix')).toContain('color: var(--lc-ink-2)');
    expect(rule('.number-input__control:has(.number-input__suffix) .number-input__input')).toMatch(
      /text-align: end;\n\s*padding-inline-end: 0;/,
    );
  });

  it('keeps the control content-wide under a long label (D-5)', () => {
    expect(rule('.number-input__control')).toContain('align-self: flex-start');
  });
});
