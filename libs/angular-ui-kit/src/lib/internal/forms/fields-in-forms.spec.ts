import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { disabled, form, FormField, readonly, required } from '@angular/forms/signals';
import { CheckboxComponent } from '@lifecorner/angular-ui-kit/checkbox';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { SelectComponent } from '@lifecorner/angular-ui-kit/select';
import { TextareaComponent } from '@lifecorner/angular-ui-kit/textarea';

/** The four fields in each of Angular's three forms APIs (since 4.0 without a value accessor). */
const FIELDS = [InputComponent, TextareaComponent, SelectComponent, CheckboxComponent];
const GROUPS = [
  { value: 'net', label: 'Network' },
  { value: 'app', label: 'Applications' },
];
const NATIVE = { subject: 'lc-input input', note: 'textarea', group: '[role=combobox]', major: '[type=checkbox]' };
type Name = keyof typeof NATIVE;
const NAMES = Object.keys(NATIVE) as Name[];

@Component({
  imports: [...FIELDS, FormField],
  template: `
    <lc-input label="Subject" [formField]="f.subject" />
    <lc-textarea label="Note" [formField]="f.note" />
    <lc-select label="Group" [options]="groups" [formField]="f.group" />
    <lc-checkbox label="Major" [formField]="f.major" />
  `,
})
class SignalHost {
  readonly groups = GROUPS;
  readonly model = signal<{ subject: string; note: string; group: string | null; major: boolean }>({ subject: '', note: '', group: null, major: false });
  readonly locked = signal(false);
  readonly fixed = signal(false);
  readonly f = form(this.model, (p) => {
    required(p.subject, { message: 'Enter a subject' });
    required(p.note, { message: 'Enter a note' });
    required(p.group, { message: 'Choose a group' });
    required(p.major, { message: 'Tick the box' });
    disabled(p, () => this.locked());
    readonly(p.subject, () => this.fixed());
  });
}

@Component({
  imports: [...FIELDS, ReactiveFormsModule],
  template: `
    <lc-input label="Subject" [formControl]="c.subject" />
    <lc-textarea label="Note" [formControl]="c.note" />
    <lc-select label="Group" [options]="groups" [formControl]="c.group" />
    <lc-checkbox label="Major" [formControl]="c.major" />
  `,
})
class ReactiveHost {
  readonly groups = GROUPS;
  readonly c = {
    subject: new FormControl('', Validators.required),
    note: new FormControl('', Validators.required),
    group: new FormControl<string | null>(null, Validators.required),
    major: new FormControl(false, Validators.requiredTrue),
  };
}

@Component({
  imports: [...FIELDS, FormsModule],
  template: `
    <lc-input label="Subject" [(ngModel)]="v.subject" />
    <lc-textarea label="Note" [(ngModel)]="v.note" />
    <lc-select label="Group" [options]="groups" [(ngModel)]="group" />
    <lc-checkbox label="Major" [(ngModel)]="v.major" />
  `,
})
class ModelHost {
  readonly groups = GROUPS;
  readonly select = viewChild.required(SelectComponent);
  readonly group = signal<string | null>('net');
  v = { subject: 'Printer', note: 'Offline', major: true };
}

async function show<T>(type: new () => T): Promise<ComponentFixture<T>> {
  const fixture = TestBed.createComponent(type);
  await settle(fixture);
  return fixture;
}
async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}
const el = (fixture: ComponentFixture<unknown>, name: Name) =>
  (fixture.nativeElement as HTMLElement).querySelector(NATIVE[name]) as HTMLInputElement;
const text = (fixture: ComponentFixture<unknown>) => (fixture.nativeElement as HTMLElement).textContent ?? '';

async function fill(fixture: ComponentFixture<unknown>) {
  for (const [name, value] of [['subject', 'Printer'], ['note', 'Offline']] as const) {
    el(fixture, name).value = value;
    el(fixture, name).dispatchEvent(new Event('input', { bubbles: true }));
  }
  el(fixture, 'major').click();
  el(fixture, 'group').click();
  await settle(fixture);
  document.querySelector<HTMLElement>('[role=option]')?.click();
  await settle(fixture);
}

describe('fields in Signal Forms ([formField])', () => {
  it('writes the values of the user into the model', async () => {
    const fixture = await show(SignalHost);
    await fill(fixture);
    expect(fixture.componentInstance.model()).toEqual({ subject: 'Printer', note: 'Offline', group: 'net', major: true });
  });

  it('shows the values of the model, also a later one', async () => {
    const fixture = await show(SignalHost);
    fixture.componentInstance.model.set({ subject: 'A', note: 'B', group: 'app', major: true });
    await settle(fixture);
    expect([el(fixture, 'subject').value, el(fixture, 'note').value, el(fixture, 'major').checked]).toEqual(['A', 'B', true]);
    expect(el(fixture, 'group').textContent).toContain('Applications');
  });

  it('opens without errors and shows each message after the field was left', async () => {
    const fixture = await show(SignalHost);
    for (const name of NAMES) expect(el(fixture, name).getAttribute('aria-invalid')).toBeNull();
    for (const name of NAMES) el(fixture, name).dispatchEvent(new Event('blur'));
    await settle(fixture);
    for (const name of NAMES) {
      expect(el(fixture, name).getAttribute('aria-invalid')).toBe('true');
      expect(document.getElementById(el(fixture, name).getAttribute('aria-describedby') ?? '')?.textContent?.trim()).toBeTruthy();
    }
    for (const message of ['Enter a subject', 'Enter a note', 'Choose a group', 'Tick the box']) expect(text(fixture)).toContain(message);
  });

  it('marks required fields and follows disabled and readonly of the schema', async () => {
    const fixture = await show(SignalHost);
    for (const name of NAMES) expect(el(fixture, name).getAttribute('aria-required')).toBe('true');
    fixture.componentInstance.fixed.set(true);
    await settle(fixture);
    expect(el(fixture, 'subject').readOnly).toBe(true);
    fixture.componentInstance.locked.set(true);
    await settle(fixture);
    expect([el(fixture, 'subject').disabled, el(fixture, 'note').disabled, el(fixture, 'major').disabled]).toEqual([true, true, true]);
    expect(el(fixture, 'group').getAttribute('aria-disabled')).toBe('true');
  });

  it('focusBoundControl() moves the focus into each field', async () => {
    const fixture = await show(SignalHost);
    document.body.appendChild(fixture.nativeElement);
    for (const name of NAMES) {
      fixture.componentInstance.f[name]().focusBoundControl();
      expect(document.activeElement).toBe(el(fixture, name));
    }
    fixture.nativeElement.remove();
  });
});

describe('fields in reactive forms ([formControl])', () => {
  it('exchanges values, marks touched on blur and shows the error state', async () => {
    const fixture = await show(ReactiveHost);
    const { c } = fixture.componentInstance;
    for (const name of NAMES) {
      expect(c[name].touched).toBe(false);
      el(fixture, name).dispatchEvent(new Event('blur'));
      expect(c[name].touched).toBe(true);
    }
    await settle(fixture);
    for (const name of NAMES) expect(el(fixture, name).getAttribute('aria-invalid')).toBe('true');
    await fill(fixture);
    expect(NAMES.map((name) => c[name].value)).toEqual(['Printer', 'Offline', 'net', true]);
    for (const name of NAMES) expect(el(fixture, name).getAttribute('aria-invalid')).toBeNull();
  });

  it('shows no value for null and follows disable()', async () => {
    const fixture = await show(ReactiveHost);
    const { c } = fixture.componentInstance;
    c.subject.reset(null);
    c.note.reset(null);
    c.group.disable();
    c.major.disable();
    await settle(fixture);
    expect([el(fixture, 'subject').value, el(fixture, 'note').value, el(fixture, 'major').disabled]).toEqual(['', '', true]);
    expect(el(fixture, 'group').getAttribute('aria-disabled')).toBe('true');
  });
});

describe('fields in template-driven forms ([(ngModel)])', () => {
  it('exchanges values in both directions', async () => {
    const fixture = await show(ModelHost);
    expect([el(fixture, 'subject').value, el(fixture, 'note').value, el(fixture, 'major').checked]).toEqual(['Printer', 'Offline', true]);
    el(fixture, 'subject').value = 'Scanner';
    el(fixture, 'subject').dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.v.subject).toBe('Scanner');
  });

  it('opens a select at the chosen option (since 4.0)', async () => {
    const fixture = await show(ModelHost);
    fixture.componentInstance.group.set('app');
    await settle(fixture);
    el(fixture, 'group').click();
    await settle(fixture);
    expect(fixture.componentInstance.select().highlightedIndex()).toBe(1);
  });
});
