import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { EmailInputComponent } from '@lifecorner/angular-ui-kit/email-input';

@Component({
  imports: [EmailInputComponent, FormField],
  template: `<lc-email-input label="Email" [formField]="f.email" />`,
})
class Host {
  readonly model = signal({ email: '' });
  readonly f = form(this.model, (p) => required(p.email, { message: 'Enter your email address' }));
}

async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('lc-email-input in forms (4.0)', () => {
  it('shows the message of the form, else its own one, after a submit and until a reset', async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const { f, model } = fixture.componentInstance;
    const host = fixture.nativeElement as HTMLElement;
    const message = () => host.querySelector('[role=alert]')?.textContent?.trim();
    expect(message()).toBeUndefined();
    await submit(f, async () => undefined);
    await settle(fixture);
    expect(message()).toBe('Enter your email address');
    // The schema has no rule for the form of an address: the field's own check answers.
    model.set({ email: 'info@' });
    await settle(fixture);
    expect(message()).toBeTruthy();
    expect(message()).not.toBe('Enter your email address');
    f().reset();
    await settle(fixture);
    expect(message()).toBeUndefined();
  });
});
