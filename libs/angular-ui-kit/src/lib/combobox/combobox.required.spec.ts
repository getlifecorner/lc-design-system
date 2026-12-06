import { resolve } from 'path';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { compile } from 'sass';
import { ComboboxComponent } from './combobox.component';

/** Request 074 (073-n3, finance-intelligence massnahmen-2026-12-04 row 1): `required` and `requiredIndicator`. */
describe('ComboboxComponent required (3.53, AC-11)', () => {
  let fixture: ComponentFixture<ComboboxComponent>;

  const setInput = (name: string, value: unknown) => {
    fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  const host = () => fixture.nativeElement as HTMLElement;
  const label = () => host().querySelector('label.lc-combobox__label') as HTMLLabelElement | null;
  const input = () => host().querySelector('input.lc-combobox__input') as HTMLInputElement;
  const mark = () => host().querySelector('.lc-combobox__required');

  beforeEach(() => {
    fixture = TestBed.createComponent(ComboboxComponent);
    setInput('options', [{ value: '4711', label: '4711 Verwaltung' }]);
  });

  afterEach(() => fixture.destroy());

  it('defaults to not required, with the indicator on', () => {
    expect(fixture.componentInstance.required()).toBe(false);
    expect(fixture.componentInstance.requiredIndicator()).toBe(true);
  });

  it('keeps the default label byte-equal and sets no aria-required (DOM as 3.52)', () => {
    setInput('label', 'Konto');
    const id = input().id;
    expect(label()?.outerHTML).toBe(`<label class="lc-combobox__label" for="${id}">Konto</label>`);
    expect(input().hasAttribute('aria-required')).toBe(false);
    expect(input().hasAttribute('required')).toBe(false);
  });

  it('with label and required: a hidden * glued to the label and aria-required on the input', () => {
    setInput('label', 'Kostenstelle');
    setInput('required', true);
    const id = input().id;
    expect(label()?.outerHTML).toBe(
      `<label class="lc-combobox__label" for="${id}">Kostenstelle<span aria-hidden="true" class="lc-combobox__required">*</span></label>`,
    );
    expect(input().getAttribute('aria-required')).toBe('true');
    expect(input().hasAttribute('required')).toBe(false);
  });

  it('requiredIndicator false: aria-required only', () => {
    setInput('label', 'Kostenstelle');
    setInput('required', true);
    setInput('requiredIndicator', false);
    expect(mark()).toBeNull();
    expect(label()?.textContent).toBe('Kostenstelle');
    expect(input().getAttribute('aria-required')).toBe('true');
  });

  it('without label: no *, still aria-required', () => {
    setInput('required', true);
    expect(label()).toBeNull();
    expect(mark()).toBeNull();
    expect(input().getAttribute('aria-required')).toBe('true');
  });

  it('switching required off removes the mark and the attribute', () => {
    setInput('label', 'Kostenstelle');
    setInput('required', true);
    setInput('required', false);
    expect(mark()).toBeNull();
    expect(input().hasAttribute('aria-required')).toBe(false);
  });

  it('styles the * with the token and spacing of .lc-select__required', () => {
    const css = (file: string) => compile(resolve(__dirname, file)).css;
    const body = (source: string, selector: string) =>
      source.match(new RegExp(`(?:^|\\n)${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`))?.[1].trim();
    expect(body(css('combobox.component.scss'), '.lc-combobox__required')).toBe(
      body(css('../select/select.component.scss'), '.lc-select__required'),
    );
  });
});
