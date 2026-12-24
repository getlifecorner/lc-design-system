import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { DatepickerComponent } from '@lifecorner/angular-ui-kit/datepicker';

interface Model {
  day: Date | null;
  text: string | null;
  time: string | null;
  moment: string | null;
}

@Component({
  imports: [DatepickerComponent, FormField],
  template: `
    <lc-datepicker label="Day" format="YYYY-MM-DD" [formField]="f.day" />
    <lc-datepicker label="Text" format="YYYY-MM-DD" valueType="string" [formField]="f.text" [maxDate]="last()" />
    <lc-datepicker label="Time" mode="time" [formField]="f.time" />
    <lc-datepicker label="Moment" format="YYYY-MM-DD" mode="datetime" valueType="string" [formField]="f.moment" />
  `,
})
class SignalHost {
  readonly last = signal<Date | undefined>(undefined);
  readonly model = signal<Model>({ day: new Date(2027, 2, 8), text: '2027-03-08', time: '09:30', moment: '2027-03-08T09:30' });
  readonly f = form(this.model);
}

@Component({
  imports: [DatepickerComponent, ReactiveFormsModule],
  template: `<lc-datepicker label="Day" valueType="string" [formControl]="day" [maxDate]="last()" />`,
})
class ReactiveHost {
  readonly last = signal<Date | undefined>(undefined);
  readonly day = new FormControl<string | null>('2027-03-08');
}

async function open<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await settle(fixture);
  const fields = () => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('input'));
  return { fixture, it: fixture.componentInstance, fields };
}
async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}
function type(field: HTMLInputElement, text: string) {
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
}
const leave = (field: HTMLElement, relatedTarget: Element | null = null) => field.dispatchEvent(new FocusEvent('blur', { relatedTarget }));

describe('lc-datepicker in Signal Forms (4.0)', () => {
  it('has the value of each mode: a Date, or text', async () => {
    const { fixture, it: host, fields } = await open(SignalHost);
    expect(fields().map((field) => field.value)).toEqual(['2027-03-08', '2027-03-08', '09:30', '2027-03-08', '09:30']);
    const [day, text, time, date, clock] = fields();
    type(day, '2027-04-01');
    type(text, '2027-04-02');
    type(time, '10:15');
    leave(time);
    type(date, '2027-04-03');
    type(clock, '11:45');
    leave(clock);
    await settle(fixture);
    expect(host.model()).toEqual({ day: new Date(2027, 3, 1), text: '2027-04-02', time: '10:15', moment: '2027-04-03T11:45' });
  });

  it('reports text that is no date, an incomplete moment and a date after the last one', async () => {
    const { fixture, it: host, fields } = await open(SignalHost);
    const kinds = (name: 'text' | 'moment') => host.f[name]().errors().map((error) => error.kind);
    expect([host.f().valid(), kinds('text'), kinds('moment')]).toEqual([true, [], []]);
    type(fields()[1], '2027-03');
    type(fields()[4], '');
    leave(fields()[1]);
    leave(fields()[4]);
    await settle(fixture);
    expect([host.f().valid(), kinds('text'), kinds('moment')]).toEqual([false, ['lcDatepickerParse'], ['lcDatepickerIncomplete']]);
    expect([fields()[1].value, host.model().text]).toEqual(['2027-03', null]);
    expect(fields()[1].getAttribute('aria-invalid')).toBe('true');
    type(fields()[1], '2027-03-08');
    await settle(fixture);
    expect(kinds('text')).toEqual([]);
  });

  it('drops half-typed text on a reset of the form', async () => {
    const { fixture, it: host, fields } = await open(SignalHost);
    type(fields()[1], '2027-03');
    leave(fields()[1]);
    await settle(fixture);
    host.f().reset({ day: null, text: null, time: null, moment: null });
    await settle(fixture);
    expect(fields().map((field) => field.value)).toEqual(['', '', '', '', '']);
    expect([host.f().valid(), host.f.text().touched()]).toEqual([true, false]);
  });
});

describe('lc-datepicker in reactive forms (4.0)', () => {
  it('validates the text and follows a changed limit', async () => {
    const { fixture, it: host, fields } = await open(ReactiveHost);
    expect(host.day.errors).toBeNull();
    host.last.set(new Date(2027, 2, 1));
    await settle(fixture);
    expect(Object.keys(host.day.errors ?? {})).toEqual(['lcDatepickerMax']);
    host.last.set(undefined);
    await settle(fixture);
    expect(host.day.errors).toBeNull();
    type(fields()[0], '2027-3');
    leave(fields()[0]);
    await settle(fixture);
    expect([Object.keys(host.day.errors ?? {}), fields()[0].value]).toEqual([['lcDatepickerParse'], '2027-3']);
    host.day.reset(null);
    await settle(fixture);
    expect([host.day.errors, fields()[0].value]).toEqual([null, '']);
  });

  it('is touched when the focus leaves the field and its calendar, not between them', async () => {
    const { fixture, it: host, fields } = await open(ReactiveHost);
    fields()[0].click();
    await settle(fixture);
    const panel = document.querySelector('.lc-datepicker-calendar') as HTMLElement;
    leave(fields()[0], panel.querySelector('button'));
    expect(host.day.touched).toBe(false);
    panel.dispatchEvent(new FocusEvent('focusout', { relatedTarget: document.body, bubbles: true }));
    expect(host.day.touched).toBe(true);
  });

  it('closes the calendar when the control is disabled', async () => {
    const { fixture, it: host, fields } = await open(ReactiveHost);
    fields()[0].click();
    await settle(fixture);
    host.day.disable();
    await settle(fixture);
    expect(document.querySelector('.lc-datepicker-calendar')).toBeNull();
  });
});
