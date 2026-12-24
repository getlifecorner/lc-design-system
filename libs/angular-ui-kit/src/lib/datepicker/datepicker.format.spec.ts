import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DatepickerComponent, type DatepickerGranularity } from './datepicker.component';

@Component({
  standalone: true,
  imports: [DatepickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [attr.lang]="lang()"><lc-datepicker label="Day" [locale]="locale()" [format]="format()" [granularity]="granularity()" [(value)]="value" /></div>`,
})
class HostComponent {
  readonly lang = signal<string | null>(null);
  readonly locale = signal('');
  readonly format = signal('');
  readonly granularity = signal<DatepickerGranularity>('day');
  readonly value = signal<Date | null>(new Date(2026, 1, 9));
}

/** Since 4.0: without a `format` the field writes and reads a date as its language does. */
describe('lc-datepicker: how a date is written', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  const field = (): HTMLInputElement => fixture.nativeElement.querySelector('input');

  const show = (set: Partial<Record<'lang' | 'locale' | 'format', string> & { granularity: DatepickerGranularity; value: Date | null }> = {}) => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    if (set.lang) host.lang.set(set.lang);
    if (set.locale) host.locale.set(set.locale);
    if (set.format) host.format.set(set.format);
    if (set.granularity) host.granularity.set(set.granularity);
    if (set.value !== undefined) host.value.set(set.value);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  };
  const type = (text: string) => {
    field().value = text;
    field().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const leave = () => {
    field().dispatchEvent(new FocusEvent('blur'));
    fixture.detectChanges();
  };
  /** Type a text and leave the field: what it shows then, and the value. */
  const typed = (text: string) => {
    type(text);
    leave();
    const value = host.value();
    return [field().value, value && [value.getFullYear(), value.getMonth() + 1, value.getDate()].join('-')];
  };

  afterEach(() => fixture.nativeElement.remove());

  it.each([
    ['de', '09.02.2026'],
    ['en-GB', '09/02/2026'],
    ['en-US', '02/09/2026'],
    ['sv', '2026-02-09'],
    ['cs', '09. 02. 2026'],
    // Without the marks for the direction of the text, in figures that every keyboard has.
    ['ar-EG', '09/02/2026'],
  ])('%s: %s', (locale, text) => {
    show({ locale });
    expect(field().value.replace(/\u00a0/g, ' ')).toBe(text);
  });

  it('follows the closest `lang`, a `locale` wins over it, and a `format` over both', () => {
    show({ lang: 'de' });
    expect(field().value).toBe('09.02.2026');
    host.locale.set('en-GB');
    fixture.detectChanges();
    expect(field().value).toBe('09/02/2026');
    host.format.set('YYYY-MM-DD');
    fixture.detectChanges();
    expect(field().value).toBe('2026-02-09');
  });

  it('is English without a language', () => {
    show();
    expect(field().value).toBe('02/09/2026');
  });

  it('a month has no day', () => {
    show({ locale: 'de', granularity: 'month' });
    expect(field().value).toBe('02/2026');
    expect(typed('7.2026')).toEqual(['07/2026', '2026-7-1']);
  });

  it('takes over a complete date while typing, also in the ISO form', () => {
    show({ locale: 'de' });
    type('17.11.2026');
    expect(host.value()).toEqual(new Date(2026, 10, 17));
    type('2026-11-18');
    expect(host.value()).toEqual(new Date(2026, 10, 18));
    expect(field().value).toBe('18.11.2026');
  });

  it('reads a date without zeros, with other separators or a short year when the field is left', () => {
    show({ locale: 'de' });
    type('1.3.2026');
    // Not while typing: it could go on.
    expect(host.value()).toEqual(new Date(2026, 1, 9));
    leave();
    expect([field().value, host.value()]).toEqual(['01.03.2026', new Date(2026, 2, 1)]);
    expect(typed('2/3/2026')).toEqual(['02.03.2026', '2026-3-2']);
    expect(typed('3 3 26')).toEqual(['03.03.2026', '2026-3-3']);
    expect(typed('4.3.85')).toEqual(['04.03.1985', '1985-3-4']);
    expect(typed('2026-3-05')).toEqual(['05.03.2026', '2026-3-5']);
  });

  it('keeps the date for text that is none, is half-typed or names a day that does not exist', () => {
    show({ locale: 'de' });
    for (const text of ['1.3', '31.2.2026', '1.13.2026', '1. März 2026', '2026-1-1']) expect([text, ...typed(text)]).toEqual([text, '09.02.2026', '2026-2-9']);
  });

  it('Enter takes the typed date over and closes the panel', () => {
    show({ locale: 'de' });
    field().click();
    fixture.detectChanges();
    type('5.3.2026');
    field().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    fixture.detectChanges();
    expect([field().value, host.value()]).toEqual(['05.03.2026', new Date(2026, 2, 5)]);
    expect(field().getAttribute('aria-expanded')).toBe('false');
  });
});
