import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { ComboboxComponent, ComboboxOption } from '@lifecorner/angular-ui-kit/combobox';

const OPTIONS: ComboboxOption[] = [
  { value: 'net', label: 'Network' },
  { value: 'app', label: 'Applications' },
  { value: 'dev', label: 'Devices' },
];

@Component({
  imports: [ComboboxComponent, FormField],
  template: `
    <lc-combobox label="Group" [options]="options()" [formField]="f.group" (optionSelected)="picked.push($event)" />
    <lc-combobox label="Groups" [options]="options()" [multiple]="true" [formField]="f.groups" />
  `,
})
class SignalHost {
  readonly options = signal(OPTIONS);
  readonly picked: ComboboxOption[] = [];
  readonly model = signal<{ group: string | null; groups: string[] | null }>({ group: 'net', groups: ['net', 'dev'] });
  readonly f = form(this.model);
}

@Component({
  imports: [ComboboxComponent, ReactiveFormsModule],
  template: `<lc-combobox label="Group" [options]="options" [formControl]="group" (valueChange)="values.push($event)" />`,
})
class ReactiveHost {
  readonly options = OPTIONS;
  readonly group = new FormControl<unknown>(null);
  readonly values: unknown[] = [];
}

async function open<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await settle(fixture);
  const host = fixture.nativeElement as HTMLElement;
  return { fixture, it: fixture.componentInstance, field: (i = 0) => host.querySelectorAll('input')[i], chips: () => Array.from(host.querySelectorAll('lc-chip')).map((c) => c.textContent?.replace('×', '').trim()) };
}
async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}
async function pick(fixture: ComponentFixture<unknown>, field: HTMLInputElement, label: string) {
  field.value = label.slice(0, 4);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  await settle(fixture);
  Array.from(document.querySelectorAll<HTMLElement>('[role=option]')).find((o) => o.textContent?.trim() === label)?.click();
  await settle(fixture);
}

describe('lc-combobox in forms (4.0)', () => {
  it('has the value of the option as its value, the option object comes from optionSelected', async () => {
    const { fixture, it: host, field } = await open(SignalHost);
    await pick(fixture, field(), 'Applications');
    expect([host.model().group, host.picked]).toEqual(['app', [OPTIONS[1]]]);
  });

  it('has an array of values with multiple', async () => {
    const { fixture, it: host, field, chips } = await open(SignalHost);
    expect(chips()).toEqual(['Network', 'Devices']);
    await pick(fixture, field(1), 'Applications');
    expect(host.model().groups).toEqual(['net', 'dev', 'app']);
    host.model.update((model) => ({ ...model, groups: null }));
    await settle(fixture);
    expect([chips(), host.model().groups]).toEqual([[], null]);
  });

  it('keeps a value whose option comes later', async () => {
    const { fixture, it: host, field } = await open(SignalHost);
    host.options.set([]);
    host.model.set({ group: 'app', groups: [] });
    await settle(fixture);
    expect(host.model().group).toBe('app');
    host.options.set(OPTIONS);
    await settle(fixture);
    expect(field().value).toBe('Applications');
  });

  it('drops typed text that is no choice on a reset of the signal form', async () => {
    const { fixture, it: host, field } = await open(SignalHost);
    field().value = 'Appl';
    field().dispatchEvent(new Event('input', { bubbles: true }));
    await settle(fixture);
    host.f().reset();
    await settle(fixture);
    expect(field().value).toBe('Network');
  });

  it('warns about option objects as the value, the form of 3.x', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { fixture, it: host } = await open(ReactiveHost);
    expect(warn).not.toHaveBeenCalled();
    host.group.setValue(OPTIONS[0]);
    await settle(fixture);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('[lc-combobox] `value` holds option objects'));
    warn.mockRestore();
  });

  it('reports a choice once and a value of the form not at all', async () => {
    const { fixture, it: host, field } = await open(ReactiveHost);
    host.group.setValue('net');
    await settle(fixture);
    expect(host.values).toEqual([]);
    await pick(fixture, field(), 'Devices');
    expect([host.values, host.group.value]).toEqual([['dev'], 'dev']);
  });
});
