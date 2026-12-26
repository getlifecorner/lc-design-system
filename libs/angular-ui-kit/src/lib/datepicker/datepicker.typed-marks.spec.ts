import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DatepickerComponent, type DatepickerGranularity } from './datepicker.component';

/**
 * Since 4.1: `.`, `/` and `-` are one and the same in a typed date, and the order
 * of day and month is the field's own. One field with a `Date` value, one with text.
 */
@Component({
  standalone: true,
  imports: [DatepickerComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [attr.lang]="lang()">
      <lc-datepicker label="Day" [format]="format()" [granularity]="granularity()" [maxDate]="last()" [(value)]="day" (valueChange)="days.push($event)" />
      <lc-datepicker label="Text" [format]="format()" valueType="string" [formControl]="text" />
    </div>`,
})
class HostComponent {
  readonly lang = signal('en');
  readonly format = signal('');
  readonly granularity = signal<DatepickerGranularity>('day');
  readonly last = signal<Date | undefined>(undefined);
  readonly day = signal<Date | null>(null);
  readonly days: (Date | null)[] = [];
  readonly text = new FormControl<string | null>(null);
}

const FORMS = ['10.11.2026', '10/11/2026', '10-11-2026'];

describe('lc-datepicker: typed marks (4.1)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  const inputs = (): HTMLInputElement[] => [...fixture.nativeElement.querySelectorAll('input')];
  const shown = () => inputs().map((input) => input.value);
  const iso = (date: Date | null) =>
    date && [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
  const values = () => [iso(host.day()), host.text.value];

  /** Opens the page in a language, with a date in the first field if one is given. */
  const show = (lang: string, set: { day?: Date; format?: string; granularity?: DatepickerGranularity; last?: Date } = {}) => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    host.lang.set(lang);
    if (set.day) host.day.set(set.day);
    if (set.format) host.format.set(set.format);
    if (set.granularity) host.granularity.set(set.granularity);
    if (set.last) host.last.set(set.last);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  };
  const each = (act: (input: HTMLInputElement) => void) => {
    for (const input of inputs()) {
      act(input);
      fixture.detectChanges();
    }
  };
  const type = (text: string) =>
    each((input) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
    });
  const leave = () => each((input) => input.dispatchEvent(new FocusEvent('blur')));
  const press = (key: string) => each((input) => input.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true })));
  /** The marked day of every open calendar. */
  const marked = () =>
    [...document.querySelectorAll('.lc-datepicker-calendar')].map((panel) => panel.querySelector('.lc-datepicker-day--selected')?.textContent?.trim());

  afterEach(() => fixture.nativeElement.remove());

  describe.each([
    ['en', '10/11/2026', '2026-10-11', '11'],
    ['de', '10.11.2026', '2026-11-10', '10'],
  ])('in %s', (lang, own, date, dayOfMonth) => {
    it.each(FORMS)('%s counts while it is typed and is rewritten when the field is left', (text) => {
      show(lang);
      type(text.slice(0, -1));
      expect(values()).toEqual([null, null]);
      type(text);
      expect([values(), shown()]).toEqual([[date, date], [text, text]]);
      leave();
      expect([values(), shown()]).toEqual([[date, date], [own, own]]);
      expect(host.days.map(iso)).toEqual([date]);
    });

    it.each(FORMS)('Enter in the closed field opens the calendar on %s, and in the open one it takes the date', (text) => {
      show(lang);
      type(text);
      press('Enter');
      expect([values(), shown(), marked()]).toEqual([[date, date], [own, own], [dayOfMonth, dayOfMonth]]);
      expect(inputs().map((input) => input.getAttribute('aria-expanded'))).toEqual(['true', 'true']);
      press('Escape');
      type('');
      expect(values()).toEqual([null, null]);
      press('ArrowDown');
      type(text);
      press('Enter');
      expect([values(), shown(), marked()]).toEqual([[date, date], [own, own], []]);
    });

    it.each(['Enter', ' ', 'ArrowDown'])('%p in the closed field takes a date with a short year along', (key) => {
      show(lang);
      type('10-11-26');
      expect(values()).toEqual([null, null]);
      press(key);
      expect([values(), shown(), marked()]).toEqual([[date, date], [own, own], [dayOfMonth, dayOfMonth]]);
      expect(host.days.map(iso)).toEqual([date]);
    });
  });

  it.each([
    ['en', '02.31.2026'],
    ['en', '02-31-2026'],
    ['de', '31/02/2026'],
    ['de', '31-02-2026'],
  ])('in %s, %s is no date', (lang, text) => {
    show(lang, { day: new Date(2026, 10, 17) });
    const before = shown()[0];
    type(text);
    expect(values()).toEqual(['2026-11-17', null]);
    press('Enter');
    expect([values(), shown()]).toEqual([['2026-11-17', null], [text, text]]);
    press('Escape');
    leave();
    // A `Date` field goes back to the last date, a text field keeps the text and reports it.
    expect([values(), shown()]).toEqual([['2026-11-17', null], [before, text]]);
    expect(host.text.errors).toEqual({ lcDatepickerParse: { text } });
  });

  it('writes ISO text at once, as before', () => {
    show('de');
    type('2026-11-18');
    expect([values(), shown()]).toEqual([['2026-11-18', '2026-11-18'], ['18.11.2026', '18.11.2026']]);
  });

  it('reads marks only where the format has them', () => {
    show('de');
    // As long as the format, but with the marks of another one.
    type('1.11..2026');
    expect(values()).toEqual([null, null]);
    host.format.set('YYYY-MM-DD');
    fixture.detectChanges();
    type('2026/11.18');
    expect([values(), shown()]).toEqual([['2026-11-18', '2026-11-18'], ['2026/11.18', '2026/11.18']]);
  });

  it('does not take a day after the last one', () => {
    show('de', { day: new Date(2026, 10, 9), last: new Date(2026, 10, 16) });
    type('17/11/2026');
    press('Enter');
    leave();
    expect([iso(host.day()), shown()[0], host.days]).toEqual(['2026-11-09', '09.11.2026', []]);
  });

  it('reads a month the same way', () => {
    show('de', { granularity: 'month' });
    const field = inputs()[0];
    field.value = '07.2026';
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect([iso(host.day()), field.value]).toEqual(['2026-07-01', '07.2026']);
    field.dispatchEvent(new FocusEvent('blur'));
    fixture.detectChanges();
    expect(field.value).toBe('07/2026');
  });
});
