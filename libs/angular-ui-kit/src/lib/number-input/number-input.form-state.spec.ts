import { provideHttpClient, withXhr } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormField, form, required } from '@angular/forms/signals';
import { NumberInputComponent } from './number-input.component';

/** 4.0: a bound form shows its state in the field: required from the start, invalid once touched. */
@Component({
  imports: [FormField, NumberInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-number-input label="Amount" valueType="string" [formField]="f.amount" />`,
})
class SignalFormHost {
  readonly model = signal<{ amount: string | null }>({ amount: null });
  readonly f = form(this.model, (p) => required(p.amount));
}

describe('NumberInputComponent in a form (4.0)', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideHttpClient(withXhr())] }));

  const field = (f: ComponentFixture<unknown>) => f.nativeElement.querySelector('input') as HTMLInputElement;
  const settle = async (f: ComponentFixture<unknown>) => {
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
  };

  it('is required from the start and invalid only after the user has been in the field', async () => {
    const f = TestBed.createComponent(SignalFormHost);
    await settle(f);
    expect(field(f).getAttribute('aria-required')).toBe('true');
    expect(f.nativeElement.querySelector('label').textContent).toBe('Amount*');
    expect(field(f).getAttribute('aria-invalid')).toBeNull();

    field(f).dispatchEvent(new Event('blur'));
    await settle(f);
    expect(field(f).getAttribute('aria-invalid')).toBe('true');

    f.componentInstance.model.set({ amount: '24.50' });
    await settle(f);
    expect(field(f).getAttribute('aria-invalid')).toBeNull();
  });

  it('without a form: invalid shows at once and nothing is required', () => {
    const f = TestBed.createComponent(NumberInputComponent);
    f.componentRef.setInput('label', 'Amount');
    f.componentRef.setInput('invalid', true);
    f.detectChanges();
    expect(field(f).getAttribute('aria-invalid')).toBe('true');
    expect(field(f).getAttribute('aria-required')).toBeNull();
    expect(f.nativeElement.querySelector('label').textContent).toBe('Amount');

    f.componentRef.setInput('touched', false);
    f.detectChanges();
    expect(field(f).getAttribute('aria-invalid')).toBeNull();
  });

  it('takes a bound as text, as a signal form passes it for a text field; empty text sets none', () => {
    const f = TestBed.createComponent(NumberInputComponent);
    f.componentRef.setInput('min', '0.50');
    f.componentRef.setInput('max', '');
    expect(f.componentInstance.min()).toBe(0.5);
    expect(f.componentInstance.max()).toBeUndefined();
    f.componentRef.setInput('max', 10);
    expect(f.componentInstance.max()).toBe(10);
  });
});
