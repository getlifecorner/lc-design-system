import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { ButtonComponent } from './button.component';

/** The `form` input (4.0): the native `form` attribute of the inner `<button>`. */
@Component({
  imports: [ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form id="rename-form" (submit)="submits = submits + 1; $event.preventDefault()"></form>
    <lc-button type="submit" [form]="form()">Save</lc-button>
  `,
})
class FormHostComponent {
  readonly form = signal('rename-form');
  submits = 0;
}

describe('lc-button form (4.0)', () => {
  it('is an optional string input, empty by default, documented with @default', () => {
    const plain = TestBed.createComponent(ButtonComponent);
    expect(plain.componentInstance.form()).toBe('');
    const source = readFileSync(resolve(__dirname, 'button.component.ts'), 'utf8');
    const jsdoc = /\/\*\*((?:(?!\*\/)[^])*)\*\/\s*readonly form = input\(''\);/.exec(source)?.[1] ?? '';
    expect(jsdoc).toContain('The `form` attribute of the inner `<button>`');
    expect(jsdoc).toMatch(/@default ''\s*$/);
  });

  it('renders the attribute only when set', () => {
    const fixture = TestBed.createComponent(FormHostComponent);
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('form')).toBe('rename-form');
    fixture.componentInstance.form.set('');
    fixture.detectChanges();
    expect(button.hasAttribute('form')).toBe(false);
    fixture.destroy();
  });

  it('submits the form it names, although the button sits outside it', () => {
    const fixture = TestBed.createComponent(FormHostComponent);
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button') as HTMLButtonElement;
    expect(button.form?.id).toBe('rename-form');
    button.click();
    expect(fixture.componentInstance.submits).toBe(1);
    fixture.destroy();
  });
});
