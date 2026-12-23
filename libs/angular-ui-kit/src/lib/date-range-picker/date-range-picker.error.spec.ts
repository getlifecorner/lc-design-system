import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, FormField, validate } from '@angular/forms/signals';
import { DateRangePickerComponent } from './date-range-picker.component';

@Component({
  imports: [DateRangePickerComponent, FormField],
  template: `<lc-date-range-picker label="Period" [formField]="f.period" />`,
})
class Host {
  readonly model = signal<{ period: { start: Date | null; end: Date | null } }>({ period: { start: null, end: null } });
  readonly f = form(this.model, (p) => {
    validate(p.period, ({ value }) => (value().start && value().end ? undefined : { kind: 'range', message: 'Pick the first and the last day.' }));
  });
}

async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('lc-date-range-picker errors (4.0)', () => {
  it('shows no error before the user has been in the field', async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('lc-field-error')).toBeNull();
    expect(host.querySelector('.lc-drp__field--error')).toBeNull();
  });

  it('shows the message and the danger frame after the focus has left the field', async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const host = fixture.nativeElement as HTMLElement;
    const trigger = host.querySelector('.lc-drp__trigger') as HTMLElement;
    trigger.dispatchEvent(new FocusEvent('blur', { relatedTarget: null }));
    await settle(fixture);
    expect(host.querySelector('lc-field-error')?.textContent).toContain('Pick the first and the last day.');
    expect(host.querySelector('.lc-drp__field--error')).toBeTruthy();
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(trigger.getAttribute('aria-describedby')).toBeTruthy();
  });
});
