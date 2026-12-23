import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, FormField, required, validate } from '@angular/forms/signals';
import { TagInputComponent } from './tag-input.component';

@Component({
  imports: [TagInputComponent, FormField],
  template: `<lc-tag-input label="Keywords" [formField]="f.tags" (valueChange)="values.push($event)" />`,
})
class Host {
  readonly values: string[][] = [];
  readonly model = signal<{ tags: string[] }>({ tags: [] });
  readonly f = form(this.model, (p) => {
    required(p.tags, { message: 'Add at least one keyword.' });
    validate(p.tags, ({ value }) => (value().length > 0 ? undefined : { kind: 'tags', message: 'Add at least one keyword.' }));
  });
}

async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('lc-tag-input required and errors (4.0)', () => {
  it('marks a required field with aria-required and a decorative asterisk after the label', async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('input')?.getAttribute('aria-required')).toBe('true');
    expect(host.querySelector('.lc-tag-input__required')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('shows the error of the bound form only after the user has been in the field', async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('lc-field-error')).toBeNull();

    const input = host.querySelector('input') as HTMLInputElement;
    input.dispatchEvent(new FocusEvent('blur'));
    await settle(fixture);
    expect(host.querySelector('lc-field-error')?.textContent).toContain('Add at least one keyword.');
    expect(host.querySelector('.lc-tag-input__container--error')).toBeTruthy();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBeTruthy();
  });

  it('clears the error when a tag is added, and reports the new value', async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const host = fixture.nativeElement as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;
    input.value = 'budget';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await settle(fixture);
    expect(fixture.componentInstance.model().tags).toEqual(['budget']);
    expect(fixture.componentInstance.values.at(-1)).toEqual(['budget']);
    expect(host.querySelector('.lc-tag-input__container--error')).toBeNull();
  });
});

@Component({
  imports: [TagInputComponent],
  template: `<lc-tag-input label="Keywords" [required]="true" />`,
})
class PlainHost {}

describe('lc-tag-input required without forms', () => {
  it('sets aria-required and the asterisk from the required input', () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('input')?.getAttribute('aria-required')).toBe('true');
    expect(host.querySelector('.lc-tag-input__required')).toBeTruthy();
  });
});
