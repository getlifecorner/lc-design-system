import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PasswordInputComponent, PasswordStrength } from '@lifecorner/angular-ui-kit/password-input';

@Component({
  imports: [PasswordInputComponent, ReactiveFormsModule],
  template: `<lc-password-input label="Password" [formControl]="password" (strengthChange)="levels.push($event.level)" />`,
})
class Host {
  readonly password = new FormControl<string | null>('');
  readonly levels: PasswordStrength['level'][] = [];
}

describe('lc-password-input in forms (4.0)', () => {
  it('reports the strength of what the user types and of a value of the form, once each', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const { levels, password } = fixture.componentInstance;
    levels.length = 0;
    password.setValue('Correct-Horse-7-Battery');
    fixture.detectChanges();
    expect(levels).toEqual(['Strong']);
    const field = (fixture.nativeElement as HTMLElement).querySelector('input') as HTMLInputElement;
    field.value = 'abc';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(levels).toEqual(['Strong', 'Weak']);
  });

  it('is touched when the focus leaves the field and its eye button, not between them', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const eye = host.querySelector('.lc-toggle-btn') as HTMLButtonElement;
    host.querySelector('input')?.dispatchEvent(new FocusEvent('blur', { relatedTarget: eye }));
    expect(fixture.componentInstance.password.touched).toBe(false);
    eye.dispatchEvent(new FocusEvent('blur'));
    expect(fixture.componentInstance.password.touched).toBe(true);
  });
});
