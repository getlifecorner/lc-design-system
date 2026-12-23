import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, max, min } from '@angular/forms/signals';
import { NumberInputComponent } from '@lifecorner/angular-ui-kit/number-input';

@Component({
  imports: [NumberInputComponent, FormField],
  template: `
    <lc-number-input label="Price" locale="de-DE" [step]="0.01" [formField]="f.price" />
    <lc-number-input label="Amount" valueType="string" [formField]="f.amount" (valueChange)="texts.push($event)" />
  `,
})
class SignalHost {
  readonly model = signal<{ price: number | null; amount: string | null }>({ price: 24.5, amount: '1.50' });
  readonly texts: (string | null)[] = [];
  readonly f = form(this.model, (p) => {
    min(p.price, 1);
    max(p.price, 99);
  });
}

@Component({
  imports: [NumberInputComponent, ReactiveFormsModule],
  template: `<lc-number-input label="Count" [formControl]="count" (valueChange)="values.push($event)" />`,
})
class ReactiveHost {
  readonly count = new FormControl<number | null>(3);
  readonly values: (number | null)[] = [];
}

async function open<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await settle(fixture);
  return { fixture, it: fixture.componentInstance, field: (i = 0) => (fixture.nativeElement as HTMLElement).querySelectorAll('input')[i] };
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

describe('lc-number-input in forms (4.0)', () => {
  it('shows the decimals of the step at rest and leaves the text alone while it is typed', async () => {
    const { fixture, it: host, field } = await open(SignalHost);
    expect(field().value).toBe('24,50');
    type(field(), '7,5');
    await settle(fixture);
    expect([field().value, host.model().price]).toEqual(['7,5', 7.5]);
    field().dispatchEvent(new FocusEvent('blur'));
    await settle(fixture);
    expect([field().value, host.model().price]).toEqual(['7,50', 7.5]);
  });

  it('holds the value to min() and max() of the schema when it is left', async () => {
    const { fixture, it: host, field } = await open(SignalHost);
    type(field(), '120');
    field().dispatchEvent(new FocusEvent('blur'));
    await settle(fixture);
    expect([field().value, host.model().price]).toEqual(['99,00', 99]);
  });

  it('gives a form of texts the text as typed', async () => {
    const { fixture, it: host, field } = await open(SignalHost);
    expect(field(1).value).toBe('1.50');
    type(field(1), '2.500');
    await settle(fixture);
    expect(host.model().amount).toBe('2.500');
    expect(host.texts).toEqual(['2.500']);
  });

  it('is null when it is emptied, and reports that too', async () => {
    const { fixture, it: host, field } = await open(ReactiveHost);
    type(field(), '');
    await settle(fixture);
    expect([host.count.value, host.values]).toEqual([null, [null]]);
  });

  it('is touched when the focus leaves the field and its steppers, not between them', async () => {
    const { it: host, field, fixture } = await open(ReactiveHost);
    const plus = (fixture.nativeElement as HTMLElement).querySelector('.number-input__button--increment') as HTMLButtonElement;
    field().dispatchEvent(new FocusEvent('blur', { relatedTarget: plus }));
    expect(host.count.touched).toBe(false);
    plus.click();
    expect([host.count.value, host.count.touched]).toEqual([4, false]);
    plus.dispatchEvent(new FocusEvent('blur'));
    expect(host.count.touched).toBe(true);
  });
});
