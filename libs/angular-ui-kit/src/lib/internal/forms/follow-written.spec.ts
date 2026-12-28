import { ChangeDetectionStrategy, Component, effect, input, model, OnChanges, output, signal, SimpleChanges, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { debounce, form, FormField } from '@angular/forms/signals';
import { CheckboxComponent, CheckboxGroupComponent } from '@lifecorner/angular-ui-kit/checkbox';
import { ColorPickerComponent } from '@lifecorner/angular-ui-kit/color-picker';
import { ComboboxComponent } from '@lifecorner/angular-ui-kit/combobox';
import { DateRangePickerComponent } from '@lifecorner/angular-ui-kit/date-range-picker';
import { DatepickerComponent } from '@lifecorner/angular-ui-kit/datepicker';
import { EmailInputComponent } from '@lifecorner/angular-ui-kit/email-input';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { NumberInputComponent } from '@lifecorner/angular-ui-kit/number-input';
import { PasswordInputComponent } from '@lifecorner/angular-ui-kit/password-input';
import { RatingComponent } from '@lifecorner/angular-ui-kit/rating';
import { RichTextEditorComponent } from '@lifecorner/angular-ui-kit/rich-text-editor';
import { SelectComponent } from '@lifecorner/angular-ui-kit/select';
import { SliderComponent } from '@lifecorner/angular-ui-kit/slider';
import { SwitchComponent } from '@lifecorner/angular-ui-kit/switch';
import { TagInputComponent } from '@lifecorner/angular-ui-kit/tag-input';
import { TextareaComponent } from '@lifecorner/angular-ui-kit/textarea';
import { ToggleGroupComponent } from '@lifecorner/angular-ui-kit/toggle-group';
import { VerificationCodeInputComponent } from '@lifecorner/angular-ui-kit/verification-code-input';

/**
 * Who decides what a field shows (4.2): the form in a form, the page through `value` with
 * `controlled`, and the person in a field that has neither. `lc-radio-group` uses the same
 * helper; its cases are in `radio/radio-group.controlled.spec.ts`.
 */

/* eslint-disable @typescript-eslint/no-explicit-any -- one host for the value types of all fields */

const KIT = [
  CheckboxComponent, CheckboxGroupComponent, ColorPickerComponent, ComboboxComponent, DateRangePickerComponent,
  DatepickerComponent, EmailInputComponent, InputComponent, NumberInputComponent, PasswordInputComponent, RatingComponent,
  RichTextEditorComponent, SelectComponent, SliderComponent, SwitchComponent, TagInputComponent, TextareaComponent,
  ToggleGroupComponent, VerificationCodeInputComponent,
];

/** One field: how it stands in a template, what a person enters, and where it shows its value. */
interface Field {
  readonly attributes?: string;
  readonly content?: string;
  readonly model?: 'checked';
  readonly old: unknown;
  readonly entered: unknown;
  enter(field: HTMLElement): void | Promise<void>;
  /** The native value first, then the kit's look where it differs from it. */
  shown(field: HTMLElement): unknown[];
}

const box = <T extends HTMLElement = HTMLInputElement>(field: HTMLElement, selector = 'input', at = 0) => field.querySelectorAll<T>(selector)[at];
const has = (field: HTMLElement, selector: string) => !!field.querySelector(selector);
const text = (field: HTMLElement, selector: string) => field.querySelector(selector)?.textContent?.trim();
const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

function type(field: HTMLElement, value: string, selector = 'input', at = 0): void {
  const native = box(field, selector, at);
  native.focus();
  native.value = value;
  native.dispatchEvent(new Event('input', { bubbles: true }));
}
async function pick(open: () => void, label: string): Promise<void> {
  open();
  TestBed.tick();
  await wait();
  Array.from(document.querySelectorAll<HTMLElement>('[role=option]')).find((option) => option.textContent?.includes(label))?.click();
}
const typed = (selector = 'input'): Pick<Field, 'old' | 'entered' | 'enter' | 'shown'> => ({
  old: 'a',
  entered: 'ab',
  enter: (field) => type(field, 'ab', selector),
  shown: (field) => [box(field, selector).value],
});
const DAYS = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 4) };

const FIELDS: Record<string, Field> = {
  'lc-checkbox': {
    attributes: 'label="Release the order"',
    model: 'checked',
    old: false,
    entered: true,
    enter: (field) => box(field).click(),
    shown: (field) => [box(field).checked, has(field, '.checkbox-checked')],
  },
  'lc-checkbox-group': {
    attributes: 'legend="Cost centres"',
    content: '<lc-checkbox value="a" label="Construction" /><lc-checkbox value="b" label="Lighting" />',
    old: ['a'],
    entered: ['a', 'b'],
    enter: (field) => box(field, 'input', 1).click(),
    shown: (field) => [box(field).checked, box(field, 'input', 1).checked, field.querySelectorAll('.checkbox-checked').length],
  },
  'lc-switch': {
    attributes: 'label="Release the order"',
    model: 'checked',
    old: false,
    entered: true,
    enter: (field) => box(field, 'button').click(),
    shown: (field) => [box(field, 'button').getAttribute('aria-checked'), has(field, '.lc-switch--checked')],
  },
  'lc-slider': {
    attributes: 'label="Share" [showValue]="true"',
    old: 10,
    entered: 40,
    enter: (field) => type(field, '40'),
    shown: (field) => [box(field).value, field.textContent?.includes('10'), field.textContent?.includes('40')],
  },
  'lc-rating': {
    attributes: 'label="Delivery"',
    old: 2,
    entered: 4,
    enter: (field) => box(field, '[role=radio]', 3).click(),
    shown: (field) => Array.from(field.querySelectorAll('[role=radio]')).map((star) => star.getAttribute('aria-checked')),
  },
  'lc-select': {
    attributes: 'label="Cost centre" [options]="options"',
    old: 'a',
    entered: 'b',
    enter: (field) => pick(() => box(field, '[role=combobox]').click(), 'Lighting'),
    shown: (field) => [text(field, '.lc-select__value')],
  },
  'lc-combobox': {
    attributes: 'label="Cost centre" [options]="options"',
    old: 'a',
    entered: 'b',
    enter: (field) => pick(() => type(field, 'Li'), 'Lighting'),
    shown: (field) => [box(field).value],
  },
  'lc-input': typed(),
  'lc-textarea': typed('textarea'),
  'lc-password-input': typed(),
  'lc-email-input': typed(),
  'lc-verification-code-input': {
    old: '12',
    entered: '123',
    enter: (field) => type(field, '3', 'input', 2),
    shown: (field) => Array.from(field.querySelectorAll('input')).map((digit) => digit.value),
  },
  'lc-number-input': { ...typed(), old: 1, entered: 12, enter: (field) => type(field, '12') },
  'lc-tag-input': {
    attributes: 'label="Topics"',
    old: ['Pumps'],
    entered: ['Pumps', 'Valves'],
    enter: (field) => {
      type(field, 'Valves');
      TestBed.tick();
      box(field).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    },
    shown: (field) => [field.textContent?.includes('Pumps'), field.textContent?.includes('Valves'), box(field).value],
  },
  'lc-color-picker': {
    attributes: 'label="Colour"',
    old: '#112233',
    entered: '#445566',
    enter: (field) => type(field, '#445566', 'input[type=color]'),
    shown: (field) => Array.from(field.querySelectorAll('input')).map((part) => part.value),
  },
  'lc-datepicker': {
    attributes: 'label="Delivery" valueType="string"',
    old: '2026-12-01',
    entered: '2026-12-24',
    enter: (field) => {
      type(field, '12/24/2026');
      box(field).dispatchEvent(new Event('change', { bubbles: true }));
    },
    shown: (field) => [box(field).value],
  },
  'lc-rich-text-editor': { ...typed('textarea'), attributes: 'label="Note" mode="markdown"' },
  'lc-date-range-picker': {
    attributes: 'label="Period"',
    old: DAYS,
    entered: { start: new Date(2026, 11, 8), end: new Date(2026, 11, 15) },
    enter: async (field) => {
      box(field, '[aria-haspopup]').click();
      for (const day of ['8', '15']) {
        TestBed.tick();
        await wait();
        Array.from(document.querySelectorAll<HTMLElement>('.lc-drp__day:not(.lc-drp__day--outside)'))
          .find((cell) => cell.textContent?.trim() === day)
          ?.click();
      }
    },
    shown: (field) => [text(field, '[aria-haspopup]')],
  },
};

/** The fields where one tap is one decision; `lc-toggle-group` is no form field. */
const ONE_TAP: Record<string, Field> = {
  ...Object.fromEntries(['lc-checkbox', 'lc-checkbox-group', 'lc-switch', 'lc-select', 'lc-combobox'].map((tag) => [tag, FIELDS[tag]])),
  'lc-toggle-group': {
    attributes: 'ariaLabel="Cost centre" [options]="options"',
    old: 'a',
    entered: 'b',
    enter: (field) => box(field, '[role=radio]', 1).click(),
    shown: (field) => Array.from(field.querySelectorAll('[role=radio]')).map((option) => option.getAttribute('aria-checked')),
  },
};

/** What the page or its form does with the value a person entered. */
type Answer = 'accepts' | 'keeps its value' | 'sets the old value back';

const BINDINGS = {
  '[formControl]': '[formControl]="control"',
  '[formField]': '[formField]="f.field"',
  '[(ngModel)]': '[(ngModel)]="held"',
  '[ngModel]': '[ngModel]="held()"',
  '[model]': '[model]="held()" (modelChange)="on($event)"',
  '[(model)]': '[(model)]="held" (modelChange)="on($event)"',
};
type Binding = keyof typeof BINDINGS;

interface Page {
  answer: Answer;
  control: FormControl<any>;
  readonly held: ReturnType<typeof signal<any>>;
  readonly f: any;
  readonly pause: ReturnType<typeof signal<number>>;
  readonly controlled: ReturnType<typeof signal<boolean>>;
  readonly shows: ReturnType<typeof signal<boolean>>;
  readonly events: unknown[];
}

function pageWith(tag: string, field: Field, binding: Binding): Type<Page> {
  const name = field.model ?? 'value';
  const bound = BINDINGS[binding].replace(/model(?=[\])C])/g, name);
  const controlled = tag in ONE_TAP ? '[controlled]="controlled()"' : '';
  const report = binding.includes('model') ? '' : `(${name}Change)="on($event)"`;
  const template = `@if (shows()) { <${tag} ${field.attributes ?? ''} ${bound} ${controlled} ${report}>${field.content ?? ''}</${tag}> }`;

  @Component({
    imports: [...KIT, FormsModule, ReactiveFormsModule, FormField],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template,
  })
  class PageComponent implements Page {
    answer: Answer = 'accepts';
    readonly options = [{ value: 'a', label: 'Construction' }, { value: 'b', label: 'Lighting' }];
    readonly held = signal<any>(field.old);
    readonly model = signal<any>({ field: field.old });
    readonly pause = signal(0);
    readonly f = form(this.model, (path: any) => debounce(path.field, () => (this.pause() ? wait(this.pause()) as Promise<void> : undefined)));
    readonly control = new FormControl<any>(field.old);
    readonly controlled = signal(false);
    readonly shows = signal(true);
    readonly events: unknown[] = [];

    constructor() {
      this.control.valueChanges.subscribe(() => {
        if (this.answer === 'sets the old value back') this.control.setValue(field.old, { emitEvent: false });
      });
      effect(() => {
        if (this.model().field !== field.old && this.answer === 'sets the old value back') this.model.set({ field: field.old });
      });
    }

    on(next: unknown): void {
      this.events.push(next);
      if (this.answer !== 'keeps its value' && binding.includes('model')) this.held.set(next);
      if (this.answer === 'sets the old value back' && binding.includes('model')) this.held.set(field.old);
    }
  }
  return PageComponent;
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  for (let i = 0; i < 2; i++) {
    fixture.detectChanges();
    await fixture.whenStable();
  }
  fixture.detectChanges();
}

async function open(tag: string, field: Field, binding: Binding, prepare: (page: Page) => void = () => undefined) {
  const fixture = TestBed.createComponent(pageWith(tag, field, binding));
  const page = fixture.componentInstance;
  prepare(page);
  document.body.append(fixture.nativeElement);
  await settle(fixture);
  const element = (fixture.nativeElement as HTMLElement).firstElementChild as HTMLElement;
  const instance = fixture.debugElement.children[0].componentInstance;
  return {
    fixture,
    page,
    instance,
    element,
    shown: () => field.shown(element),
    value: () => instance[field.model ?? 'value'](),
    enter: async () => {
      await field.enter(element);
      await settle(fixture);
    },
  };
}

afterEach(() => document.body.replaceChildren());

describe.each(Object.entries(FIELDS))('%s in a form follows the form (since 4.2)', (tag, field) => {
  it.each<Binding>(['[formControl]', '[formField]'])('%s: a value that is set back shows again, also the second time', async (binding) => {
    const { page, enter, shown, value } = await open(tag, field, binding, (it) => (it.answer = 'sets the old value back'));
    const before = shown();
    for (const events of [[field.entered], [field.entered, field.entered]]) {
      await enter();
      expect(shown()).toEqual(before);
      expect(value()).toBe(field.old);
      expect(page.events).toEqual(events);
      if (binding === '[formControl]') expect(page.control.value).toBe(field.old);
      else expect([page.f.field().value(), page.f.field().controlValue()]).toEqual([field.old, field.old]);
    }
  });

  it.each<Binding>(['[formControl]', '[formField]', '[(ngModel)]', '[ngModel]'])('%s: a value the form takes stays', async (binding) => {
    const { page, enter, shown, value } = await open(tag, field, binding);
    const before = shown();
    await enter();
    expect(shown()).not.toEqual(before);
    expect(value()).toEqual(field.entered);
    expect(page.events).toEqual([field.entered]);
  });

  it('stays at the value while the form still waits: a debounced field, a control that updates on blur', async () => {
    const paused = await open(tag, field, '[formField]', (it) => it.pause.set(60));
    const before = paused.shown();
    await field.enter(paused.element);
    paused.fixture.detectChanges();
    TestBed.tick();
    expect(paused.shown()).not.toEqual(before);
    expect(paused.value()).toEqual(field.entered);

    const onBlur = await open(tag, field, '[formControl]', (it) => (it.control = new FormControl<unknown>(field.old, { updateOn: 'blur' })));
    await onBlur.enter();
    expect(onBlur.value()).toEqual(field.entered);
  });

  it('[value] without a form: what a person entered stays until the value changes, as in 4.1', async () => {
    const { page, enter, shown, value } = await open(tag, field, '[model]', (it) => (it.answer = 'keeps its value'));
    const before = shown();
    await enter();
    expect(shown()).not.toEqual(before);
    expect(value()).toEqual(field.entered);
    expect(page.events).toEqual([field.entered]);
  });
});

describe.each(Object.entries(ONE_TAP))('%s controlled (since 4.2)', (tag, field) => {
  it.each<[Binding, Answer]>([
    ['[model]', 'keeps its value'],
    ['[model]', 'sets the old value back'],
    ['[(model)]', 'sets the old value back'],
  ])('%s: the page %s, so the old choice shows again, with one event each time', async (binding, answer) => {
    const { page, enter, shown, value } = await open(tag, field, binding, (it) => {
      it.answer = answer;
      it.controlled.set(true);
    });
    const before = shown();
    await enter();
    expect(shown()).toEqual(before);
    expect(value()).toBe(field.old);
    await enter();
    expect(shown()).toEqual(before);
    expect(page.events).toEqual([field.entered, field.entered]);
  });

  it('shows the choice when the page accepts it, at once or later', async () => {
    for (const binding of ['[model]', '[(model)]'] as const) {
      const atOnce = await open(tag, field, binding, (it) => it.controlled.set(true));
      await atOnce.enter();
      expect(atOnce.value()).toEqual(field.entered);
      expect(atOnce.page.held()).toEqual(field.entered);
      expect(atOnce.page.events).toEqual([field.entered]);
    }

    const later = await open(tag, field, '[model]', (it) => {
      it.answer = 'keeps its value';
      it.controlled.set(true);
    });
    const before = later.shown();
    await later.enter();
    expect(later.shown()).toEqual(before);
    later.page.held.set(field.entered);
    await settle(later.fixture);
    expect(later.shown()).not.toEqual(before);
  });

  it('is off by default: the choice stays until the value changes, as in 4.1', async () => {
    const { page, enter, shown, value, fixture } = await open(tag, field, '[(model)]', (it) => (it.answer = 'sets the old value back'));
    const before = shown();
    await enter();
    expect(shown()).not.toEqual(before);
    expect(value()).toEqual(field.entered);
    page.held.set(Array.isArray(field.old) ? [...field.old] : null);
    await settle(fixture);
    expect(value()).not.toEqual(field.entered);
  });

  it('may leave the page in the handler of its event', async () => {
    const { page, fixture, element } = await open(tag, field, '[model]', (it) => it.controlled.set(true));
    page.events.push = () => {
      page.shows.set(false);
      fixture.detectChanges();
      return 0;
    };
    await field.enter(element);
    await settle(fixture);
    expect((fixture.nativeElement as HTMLElement).childElementCount).toBe(0);
  });
});

describe('lc-number-input in a form with a limit', () => {
  it('shows the amount the form made of the entry, not the entry', async () => {
    const field: Field = { ...FIELDS['lc-number-input'], enter: (element) => type(element, '1000') };
    const { page, enter, shown } = await open('lc-number-input', field, '[formControl]');
    page.control.valueChanges.subscribe((amount) => amount > 100 && page.control.setValue(100, { emitEvent: false }));
    await enter();
    expect(shown()).toEqual(['100']);
    await enter();
    expect(shown()).toEqual(['100']);
    expect(page.events).toEqual([1000, 1000]);
  });
});

describe('lc-checkbox controlled', () => {
  @Component({
    imports: [CheckboxComponent, CheckboxGroupComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
      <lc-checkbox label="All orders" [controlled]="true" [checked]="false" [indeterminate]="true" />
      <lc-checkbox-group legend="Cost centres" [(value)]="centres">
        <lc-checkbox value="a" label="Construction" [controlled]="true" [checked]="false" />
      </lc-checkbox-group>
    `,
  })
  class Orders {
    readonly centres = signal<string[]>([]);
  }

  it('goes back to the mixed state, too, and leaves the choice in a group to the group', async () => {
    const fixture = TestBed.createComponent(Orders);
    await settle(fixture);
    const [all, construction] = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('input'));
    all.click();
    construction.click();
    await settle(fixture);
    expect([all.checked, all.indeterminate, all.closest('label')?.classList.contains('checkbox-indeterminate')]).toEqual([false, true, true]);
    expect([construction.checked, fixture.componentInstance.centres()]).toEqual([true, ['a']]);
  });
});

describe('how a field knows that it is in a form', () => {
  const passes: string[][] = [];

  @Component({ selector: 'lc-probe', template: '' })
  class Probe implements OnChanges {
    readonly value = model('');
    readonly errors = input<readonly unknown[]>([]);
    readonly touched = input(true);
    readonly invalid = input(false);
    readonly touch = output<void>();
    ngOnChanges(changes: SimpleChanges): void {
      passes.push(Object.keys(changes));
    }
  }

  @Component({ imports: [Probe, FormField], template: `<lc-probe [formField]="f.field" />` })
  class InSignalForm {
    readonly f = form(signal({ field: '' }));
  }
  @Component({ imports: [Probe, ReactiveFormsModule], template: `<lc-probe [formControl]="control" />` })
  class InReactiveForm {
    readonly control = new FormControl('');
  }
  @Component({ imports: [Probe, FormsModule], template: `<lc-probe [(ngModel)]="held" />` })
  class InTemplateForm {
    held = '';
  }

  it.each<Type<unknown>>([InSignalForm, InReactiveForm, InTemplateForm])('Angular writes touched, errors and invalid together, first', async (host) => {
    passes.length = 0;
    await settle(TestBed.createComponent(host));
    expect(passes[0]).toEqual(expect.arrayContaining(['touched', 'errors', 'invalid']));
  });
});
