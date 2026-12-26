import { Component, signal, Type, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, NgModel, ReactiveFormsModule } from '@angular/forms';
import { disabled, form, FormField, validate } from '@angular/forms/signals';
import { CheckboxComponent, CheckboxGroupComponent } from '@lifecorner/angular-ui-kit/checkbox';
import { ColorPickerComponent } from '@lifecorner/angular-ui-kit/color-picker';
import { ComboboxComponent } from '@lifecorner/angular-ui-kit/combobox';
import { DateRangePickerComponent } from '@lifecorner/angular-ui-kit/date-range-picker';
import { DatepickerComponent } from '@lifecorner/angular-ui-kit/datepicker';
import { EmailInputComponent } from '@lifecorner/angular-ui-kit/email-input';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { NumberInputComponent } from '@lifecorner/angular-ui-kit/number-input';
import { PasswordInputComponent } from '@lifecorner/angular-ui-kit/password-input';
import { RadioComponent, RadioGroupComponent } from '@lifecorner/angular-ui-kit/radio';
import { RatingComponent } from '@lifecorner/angular-ui-kit/rating';
import { RichTextEditorComponent } from '@lifecorner/angular-ui-kit/rich-text-editor';
import { SearchInputComponent } from '@lifecorner/angular-ui-kit/search-input';
import { SelectComponent } from '@lifecorner/angular-ui-kit/select';
import { SliderComponent } from '@lifecorner/angular-ui-kit/slider';
import { SwitchComponent } from '@lifecorner/angular-ui-kit/switch';
import { TagInputComponent } from '@lifecorner/angular-ui-kit/tag-input';
import { TextareaComponent } from '@lifecorner/angular-ui-kit/textarea';
import { VerificationCodeInputComponent } from '@lifecorner/angular-ui-kit/verification-code-input';
import { computeAccessibleName } from 'dom-accessibility-api';

/**
 * The contract every form field of the kit keeps (since 4.0): the same field works
 * with `[formField]`, `[formControl]` and `[(ngModel)]`, without a value accessor.
 * One row per field; what only one field does is in its own `<name>.forms.spec.ts`.
 */
interface Field {
  /** Element name, then the static attributes. */
  readonly tag: string;
  readonly attrs?: string;
  readonly content?: string;
  /** A value of the form and what the field shows for it. */
  readonly value: unknown;
  readonly shown: unknown;
  /** What the field shows for `null`. */
  readonly empty: unknown;
  /** What the user does, and the value the form then has. */
  readonly act: (host: HTMLElement) => void;
  readonly next: unknown;
  readonly show: (host: HTMLElement) => unknown;
  /** The element the user leaves; the controls that are disabled with the field. */
  readonly native: string;
  /** The field shows no errors of the form (a search has none). */
  readonly quiet?: boolean;
  /** The help text describes the setting, not how to fill the field: it stays beside an error. */
  readonly keepsHelp?: boolean;
}

const one = <T extends HTMLElement = HTMLInputElement>(host: ParentNode, selector: string) => host.querySelector(selector) as T;
const all = (host: ParentNode, selector: string) => Array.from(host.querySelectorAll<HTMLElement>(selector));
const type = (selector: string, value: string) => (host: HTMLElement) => {
  one(host, selector).value = value;
  one(host, selector).dispatchEvent(new Event('input', { bubbles: true }));
};
const valueOf = (selector: string) => (host: HTMLElement) => one(host, selector).value;
const checked = (selector: string) => (host: HTMLElement) => all(host, selector).map((e) => (e as HTMLInputElement).checked);
const option = (label: string) => all(document, '[role=option]').find((e) => e.textContent?.trim() === label);
const day = (d: number) => new Date(2027, 2, d);

const FIELDS: Record<string, Field> = {
  input: { tag: 'lc-input', value: 'Printer', shown: 'Printer', empty: '', act: type('input', 'Scanner'), next: 'Scanner', show: valueOf('input'), native: 'input' },
  textarea: { tag: 'lc-textarea', value: 'Offline', shown: 'Offline', empty: '', act: type('textarea', 'Jammed'), next: 'Jammed', show: valueOf('textarea'), native: 'textarea' },
  select: {
    tag: 'lc-select', attrs: '[options]="options"', value: 'net', shown: 'Network', empty: 'Select an option', next: 'app', native: '[role=combobox]',
    act: (host) => (one(host, '[role=combobox]').click(), TestBed.tick(), option('Applications')?.click()),
    show: (host) => one(host, '.lc-select-value, [role=combobox]').textContent?.trim(),
  },
  checkbox: { tag: 'lc-checkbox', value: true, shown: [true], empty: [false], act: (host) => one(host, 'input').click(), next: false, show: checked('input'), native: 'input' },
  'checkbox-group': {
    tag: 'lc-checkbox-group', content: '<lc-checkbox value="a" label="A" /><lc-checkbox value="b" label="B" />',
    value: ['a'], shown: [true, false], empty: [false, false], act: (host) => all(host, 'input')[1].click(), next: ['a', 'b'], show: checked('input'), native: 'input',
  },
  'radio-group': {
    tag: 'lc-radio-group', content: '<lc-radio value="a" label="A" /><lc-radio value="b" label="B" />',
    value: 'a', shown: [true, false], empty: [false, false], act: (host) => all(host, 'input')[1].click(), next: 'b', show: checked('input'), native: 'input',
  },
  switch: {
    tag: 'lc-switch', value: true, shown: 'true', empty: 'false', act: (host) => one(host, 'button').click(), next: false,
    show: (host) => one(host, 'button').getAttribute('aria-checked'), native: 'button', keepsHelp: true,
  },
  rating: {
    tag: 'lc-rating', value: 2, shown: 2, empty: 0, act: (host) => all(host, '[role=radio]')[3].click(), next: 4,
    show: (host) => all(host, '.rating__star--filled').length, native: '[role=radio]',
  },
  slider: { tag: 'lc-slider', value: 30, shown: '30', empty: '0', act: type('input', '70'), next: 70, show: valueOf('input'), native: 'input' },
  'color-picker': { tag: 'lc-color-picker', value: '#112233', shown: '#112233', empty: '', act: type('.color-picker__hex-input', '#445566'), next: '#445566', show: valueOf('.color-picker__hex-input'), native: '.color-picker__hex-input' },
  'tag-input': {
    tag: 'lc-tag-input', value: ['red'], shown: ['red'], empty: [], next: ['red', 'blue'], native: '.lc-tag-input__input',
    act: (host) => (type('input', 'blue')(host), one(host, 'input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))),
    show: (host) => all(host, '.lc-tag-input__tag-text').map((e) => e.textContent),
  },
  'number-input': { tag: 'lc-number-input', value: 7, shown: '7', empty: '', act: type('input', '42'), next: 42, show: valueOf('input'), native: 'input' },
  'password-input': { tag: 'lc-password-input', value: 'Ab1!', shown: 'Ab1!', empty: '', act: type('input', 'Cd2?'), next: 'Cd2?', show: valueOf('input'), native: 'input' },
  'email-input': { tag: 'lc-email-input', value: 'a@example.com', shown: 'a@example.com', empty: '', act: type('input', 'b@example.com'), next: 'b@example.com', show: valueOf('input'), native: 'input' },
  'verification-code-input': {
    tag: 'lc-verification-code-input', value: '123', shown: '123', empty: '', next: '1234', native: 'input',
    act: (host) => { const box = all(host, 'input')[3] as HTMLInputElement; box.value = '4'; box.dispatchEvent(new Event('input', { bubbles: true })); },
    show: (host) => all(host, 'input').map((e) => (e as HTMLInputElement).value).join(''),
  },
  combobox: {
    tag: 'lc-combobox', attrs: '[options]="options"', value: 'net', shown: 'Network', empty: '', next: 'app', native: 'input', show: valueOf('input'),
    act: (host) => (type('input', 'Appl')(host), TestBed.tick(), option('Applications')?.click()),
  },
  'rich-text-editor': { tag: 'lc-rich-text-editor', attrs: 'mode="markdown"', value: '**a**', shown: '**a**', empty: '', act: type('textarea', '_b_'), next: '_b_', show: valueOf('textarea'), native: 'textarea' },
  // The way a date is written follows the language (datepicker.format.spec.ts); a `format` keeps it out of this.
  datepicker: { tag: 'lc-datepicker', attrs: 'format="YYYY-MM-DD"', value: day(8), shown: '2027-03-08', empty: '', act: type('input', '2027-03-09'), next: day(9), show: valueOf('input'), native: 'input' },
  'datepicker with text': { tag: 'lc-datepicker', attrs: 'format="YYYY-MM-DD" valueType="string"', value: '2027-03-08', shown: '2027-03-08', empty: '', act: type('input', '2027-03-09'), next: '2027-03-09', show: valueOf('input'), native: 'input' },
  'date-range-picker': {
    tag: 'lc-date-range-picker', attrs: 'locale="de-DE" placeholder="Period"', value: { start: day(8), end: day(10) }, shown: '08.03.2027 – 10.03.2027', empty: 'Period',
    next: { start: day(15), end: day(19) }, native: '.lc-drp__trigger',
    act: (host) => {
      one(host, '.lc-drp__trigger').click();
      for (const label of ['15', '19']) {
        TestBed.tick();
        all(document, '.lc-drp__day:not(.lc-drp__day--outside)').find((e) => e.textContent?.trim() === label)?.click();
      }
    },
    show: (host) => one(host, '.lc-drp__value').textContent?.trim(),
  },
  'search-input': { tag: 'lc-search-input', value: 'red', shown: 'red', empty: '', act: type('input', 'blue'), next: 'blue', show: valueOf('input'), native: 'input', quiet: true },
};
const NAMES = Object.keys(FIELDS);

const KIT: Type<unknown>[] = [
  CheckboxComponent, CheckboxGroupComponent, ColorPickerComponent, ComboboxComponent, DateRangePickerComponent, DatepickerComponent, EmailInputComponent,
  InputComponent, NumberInputComponent, PasswordInputComponent, RadioComponent, RadioGroupComponent, RatingComponent, RichTextEditorComponent,
  SearchInputComponent, SelectComponent, SliderComponent, SwitchComponent, TagInputComponent, TextareaComponent, VerificationCodeInputComponent,
];
const OPTIONS = [
  { value: 'net', label: 'Network' },
  { value: 'app', label: 'Applications' },
];
const MESSAGE = 'Not in this period';

@Component({ imports: [KIT, FormField], template: '' })
class SignalHost {
  readonly options = OPTIONS;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- one host for fields of every value type
  readonly model = signal<{ v: any }>({ v: null });
  readonly locked = signal(false);
  readonly rejected = signal(false);
  readonly f = form(this.model, (p) => {
    disabled(p.v, () => this.locked());
    validate(p.v, () => (this.rejected() ? { kind: 'rejected', message: MESSAGE } : undefined));
  });
}

@Component({ imports: [KIT, ReactiveFormsModule], template: '' })
class ReactiveHost {
  readonly options = OPTIONS;
  rejected = false;
  readonly c = new FormControl<unknown>(null, () => (this.rejected ? { rejected: true } : null));
}

@Component({ imports: [KIT, FormsModule], template: '' })
class ModelHost {
  readonly options = OPTIONS;
  readonly v = signal<unknown>(null);
  readonly changes: unknown[] = [];
  readonly control = viewChild.required(NgModel);
}

function create<T>(host: Type<T>, name: string, binding: string, label = labelOf(FIELDS[name].tag)): ComponentFixture<T> {
  const { tag, attrs = '', content = '' } = FIELDS[name];
  TestBed.overrideComponent(host, { set: { template: `<${tag} ${label} ${attrs} ${binding}>${content}</${tag}>` } });
  return TestBed.createComponent(host);
}
/** What names the field: a group has a legend, a search and an editor name themselves. */
const labelOf = (tag: string) => (/group$/.test(tag) ? 'legend="Field"' : /search|rich-text/.test(tag) ? '' : 'label="Field"');

async function settle(fixture: ComponentFixture<unknown>): Promise<HTMLElement> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}
/** The user leaves the field for something outside it. */
function leave(host: HTMLElement, name: string): void {
  const native = one(host, FIELDS[name].native);
  native.dispatchEvent(new FocusEvent('blur'));
  native.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
}
const invalid = (host: HTMLElement) => host.querySelector('[aria-invalid=true]');
/** The texts the field's controls are described by. */
const described = (host: HTMLElement) =>
  all(host, '[aria-describedby]').flatMap((e) => (e.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent?.trim()));
const locked = (host: HTMLElement, name: string) => {
  const native = one(host, FIELDS[name].native);
  return native.matches(':disabled') || native.getAttribute('aria-disabled') === 'true';
};

describe.each(NAMES)('%s in Signal Forms', (name) => {
  const field = FIELDS[name];
  const open = async (v: unknown) => {
    const fixture = create(SignalHost, name, '[formField]="f.v"');
    fixture.componentInstance.model.set({ v });
    return { fixture, host: await settle(fixture), it: fixture.componentInstance };
  };

  it('shows the value of the model and writes back what the user enters', async () => {
    const { fixture, host, it } = await open(field.value);
    expect(field.show(host)).toEqual(field.shown);
    field.act(host);
    await settle(fixture);
    expect(it.model().v).toEqual(field.next);
    it.model.set({ v: field.value });
    await settle(fixture);
    expect(field.show(host)).toEqual(field.shown);
  });

  it('is empty for null and leaves the null in the model', async () => {
    const { host, it } = await open(null);
    expect(field.show(host)).toEqual(field.empty);
    expect(it.model().v).toBeNull();
    expect(it.f.v().dirty()).toBe(false);
  });

  it('shows the message of the schema once the field was left', async () => {
    const { fixture, host, it } = await open(field.value);
    it.rejected.set(true);
    await settle(fixture);
    expect(it.f.v().invalid()).toBe(true);
    expect([invalid(host), host.textContent?.includes(MESSAGE)]).toEqual([null, false]);
    leave(host, name);
    await settle(fixture);
    expect(it.f.v().touched()).toBe(true);
    if (field.quiet) return;
    expect(invalid(host)).not.toBeNull();
    expect(described(host)).toContain(MESSAGE);
    it.rejected.set(false);
    await settle(fixture);
    expect([invalid(host), host.textContent?.includes(MESSAGE)]).toEqual([null, false]);
  });

  it('follows disabled of the schema', async () => {
    const { fixture, host, it } = await open(field.value);
    expect(locked(host, name)).toBe(false);
    it.locked.set(true);
    await settle(fixture);
    expect(locked(host, name)).toBe(true);
  });

  it('takes the focus from the form', async () => {
    const { fixture, host, it } = await open(field.value);
    document.body.appendChild(host);
    it.f.v().focusBoundControl();
    expect(host.contains(document.activeElement)).toBe(true);
    fixture.destroy();
  });
});

describe.each(NAMES)('%s in reactive forms', (name) => {
  const field = FIELDS[name];
  const open = async () => {
    const fixture = create(ReactiveHost, name, '[formControl]="c"');
    fixture.componentInstance.c.setValue(field.value);
    return { fixture, host: await settle(fixture), it: fixture.componentInstance };
  };

  it('exchanges values and is empty after reset(null)', async () => {
    const { fixture, host, it } = await open();
    expect(field.show(host)).toEqual(field.shown);
    expect(it.c.dirty).toBe(false);
    field.act(host);
    await settle(fixture);
    expect(it.c.value).toEqual(field.next);
    expect(it.c.dirty).toBe(true);
    it.c.reset(null);
    await settle(fixture);
    expect(field.show(host)).toEqual(field.empty);
    expect([it.c.value, it.c.dirty, it.c.touched]).toEqual([null, false, false]);
  });

  it('is touched and shows the error state once it was left', async () => {
    const { fixture, host, it } = await open();
    it.rejected = true;
    it.c.updateValueAndValidity();
    await settle(fixture);
    expect([it.c.touched, it.c.invalid, invalid(host)]).toEqual([false, true, null]);
    leave(host, name);
    await settle(fixture);
    expect(it.c.touched).toBe(true);
    if (!field.quiet) expect(invalid(host)).not.toBeNull();
  });

  it('follows disable() and enable()', async () => {
    const { fixture, host, it } = await open();
    it.c.disable();
    await settle(fixture);
    expect(locked(host, name)).toBe(true);
    it.c.enable();
    await settle(fixture);
    expect(locked(host, name)).toBe(false);
  });
});

describe.each(NAMES)('%s in template-driven forms', (name) => {
  const field = FIELDS[name];

  it('exchanges values and reports only what the user enters', async () => {
    const fixture = create(ModelHost, name, '[ngModel]="v()" (ngModelChange)="v.set($event); changes.push($event)"');
    fixture.componentInstance.v.set(field.value);
    const host = await settle(fixture);
    expect(field.show(host)).toEqual(field.shown);
    expect(fixture.componentInstance.changes).toEqual([]);
    field.act(host);
    await settle(fixture);
    expect(fixture.componentInstance.v()).toEqual(field.next);
    expect(fixture.componentInstance.changes).toEqual([field.next]);
  });

  it('keeps the validator directives on its element, such as required', async () => {
    const fixture = create(ModelHost, name, 'required [(ngModel)]="v"');
    const host = await settle(fixture);
    expect(fixture.componentInstance.control().errors).toEqual({ required: true });
    fixture.componentInstance.v.set(field.value);
    await settle(fixture);
    expect(fixture.componentInstance.control().errors).toBeNull();
    expect(host.firstElementChild?.classList).toContain('ng-valid');
  });
});

/**
 * The error contract (since 4.0; every field but the search since 4.1): `error` is the
 * text and shows it, `invalid` marks the field without a text, and the helper text gives
 * way to an error text but stays in the bare state. Not covered: `radio`, which needs a
 * group (see radio.component.spec.ts).
 */
describe.each(NAMES.filter((name) => !FIELDS[name].quiet))(
  '%s error and helper text',
  (name) => {
    const open = async (binding: string) => settle(create(SignalHost, name, binding));

    it('shows an error text and marks the field invalid, the text linked', async () => {
      const host = await open(`error="${MESSAGE}"`);
      expect(invalid(host)).not.toBeNull();
      expect(described(host)).toContain(MESSAGE);
    });

    it('marks invalid without a text, and shows no alert', async () => {
      const host = await open('[invalid]="true"');
      expect(invalid(host)).not.toBeNull();
      expect(host.querySelector('[role=alert]')).toBeNull();
    });

    it('keeps the helper text in the bare state', async () => {
      const host = await open('[invalid]="true" helperText="Helpful"');
      expect(described(host)).toContain('Helpful');
    });

    it(FIELDS[name].keepsHelp ? 'keeps the help text, read before the error text' : 'gives the helper text way to an error text', async () => {
      const host = await open(`helperText="Helpful" error="${MESSAGE}"`);
      expect(described(host)).toContain(MESSAGE);
      if (FIELDS[name].keepsHelp) expect(described(host)).toEqual(['Helpful', MESSAGE]);
      else expect(described(host)).not.toContain('Helpful');
    });

    it('shows `error` at once, and before the errors of the form', async () => {
      const fixture = create(SignalHost, name, '[formField]="f.v" error="Set by the page"');
      fixture.componentInstance.rejected.set(true);
      const host = await settle(fixture);
      expect(described(host)).toContain('Set by the page');
      leave(host, name);
      await settle(fixture);
      expect(described(host)).toContain('Set by the page');
      expect(host.textContent).not.toContain(MESSAGE);
    });
  },
);

/**
 * `lc-field-error` and `lc-field-help` bring the 4 px to the field themselves
 * (field-spacing.spec.ts): in a column with a gap they stood 10 or 12 px below it.
 */
describe.each(['date-range-picker', 'tag-input', 'slider', 'rating', 'color-picker', 'switch'])('%s: its line stands after the field, outside its column', (name) => {
  it('the error', async () => {
    const host = await settle(create(SignalHost, name, `error="${MESSAGE}"`));
    expect(one(host, 'lc-field-error').parentElement).toBe(host.firstElementChild);
  });

  if (FIELDS[name].keepsHelp) return;

  it('the helper text', async () => {
    const host = await settle(create(SignalHost, name, 'helperText="Helpful"'));
    expect(one(host, 'lc-field-help').parentElement).toBe(host.firstElementChild);
  });
});

it.each(['date-range-picker', 'tag-input', 'slider', 'rating', 'color-picker', 'switch', 'rich-text-editor'])('%s: without a text there is no line and nothing to describe', async (name) => {
  const host = await settle(create(SignalHost, name, ''));
  expect(host.querySelector('lc-field-error, lc-field-help, [aria-describedby], [aria-invalid]')).toBeNull();
});

/**
 * The name (since 4.0): where no visible label shows, `ariaLabel` names the field. Not
 * covered: the two groups, whose name is their `legend`, and `radio` (it needs a group).
 */
describe.each(NAMES.filter((name) => !name.endsWith('group')))('%s without a visible label', (name) => {
  const names = (host: HTMLElement) => all(host, 'input, textarea, button, [role]').map((e) => computeAccessibleName(e));

  it('takes its name from ariaLabel', async () => {
    const host = await settle(create(SignalHost, name, 'ariaLabel="Shown nowhere"', 'label=""'));
    document.body.appendChild(host);
    expect(names(host).filter((text) => text.startsWith('Shown nowhere'))).toHaveLength(1);
    host.remove();
  });
});

it('a date range is named by ariaLabel and the range it shows', async () => {
  const host = await settle(create(SignalHost, 'date-range-picker', 'ariaLabel="Period of the report"', 'label=""'));
  document.body.appendChild(host);
  expect(computeAccessibleName(one(host, '.lc-drp__trigger'))).toBe('Period of the report Period');
  host.remove();
});

it.each(['combobox', 'slider', 'tag-input', 'password-input', 'verification-code-input', 'date-range-picker'])('%s keeps its visible label as its name', async (name) => {
  const host = await settle(create(SignalHost, name, 'ariaLabel="Another name"'));
  expect(host.querySelector('[aria-label="Another name"]')).toBeNull();
});
