import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, min, required } from '@angular/forms/signals';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { FormsModule } from '@angular/forms';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { NumberInputComponent } from './number-input.component';

const meta: Meta<NumberInputComponent> = {
  title: 'Form/Number Input',
  component: NumberInputComponent,
  argTypes: {
    min: { control: 'number', description: 'Minimum value, as a number or (since 4.0) as decimal text: a signal form passes the bound of a text field as text, see `valueType="string"`.', table: { defaultValue: { summary: 'undefined' } } },
    max: { control: 'number', description: 'Maximum value, as a number or (since 4.0) as decimal text, like `min`.', table: { defaultValue: { summary: 'undefined' } } },
    step: { control: 'number', description: 'Step of the buttons and the arrow keys. Its decimals are the least the field shows at rest (since 4.0), so amounts line up: `0.01` shows 24.5 as „24,50“, `1` as „24,5“.', table: { defaultValue: { summary: '1' } } },
    disabled: { control: 'boolean', description: 'Disabled state', table: { defaultValue: { summary: 'false' } } },
    helperText: { control: 'text', description: 'Helper text shown below the control (linked via `aria-describedby`).', table: { defaultValue: { summary: 'undefined' } } },
    error: { control: 'text', description: 'Error message shown below the control; marks the field `aria-invalid`.', table: { defaultValue: { summary: 'undefined' } } },
    invalid: {
      control: 'boolean',
      description:
        'Since 3.42: marks the field invalid without a message (error border, `aria-invalid="true"`, `aria-describedby` unchanged), for a form that lists its errors once in a summary that names the field. A set `error` implies it',
      table: { defaultValue: { summary: 'false' } },
    },
    touched: {
      control: 'boolean',
      description:
        'Since 4.0: whether the user has already been in the field. While `false`, `invalid` stays silent; a set `error` always shows. A signal form sets it',
      table: { defaultValue: { summary: 'true' } },
    },
    required: {
      control: 'boolean',
      description: 'Since 4.0: a value is needed: `aria-required="true"` and a `*` after the label. A signal form sets it',
      table: { defaultValue: { summary: 'false' } },
    },
    ariaLabel: { control: 'text', description: 'Accessible name for the field when no visible `label` is rendered.', table: { defaultValue: { summary: 'undefined' } } },
    locale: {
      control: 'text',
      description:
        "Since 3.29: BCP 47 locale of the shown number; only the decimal separator follows it (`de-DE` „7,5“), no grouping. `''`: a point, as before. Typing accepts `,` and `.` in every locale; the model stays a `number`; blur clamps to `min`/`max`.",
      table: { defaultValue: { summary: "''" } },
    },
    suffix: {
      control: 'text',
      description: 'Since 3.29: unit shown after the value inside the field („7,5 %“); not typed, not in the model. With a suffix the value aligns to the end.',
      table: { defaultValue: { summary: "''" } },
    },
    suffixAriaLabel: {
      control: 'text',
      description: "Since 3.29: spoken unit („Prozent“), read once after the value as the field's description. `''` = `suffix`.",
      table: { defaultValue: { summary: "''" } },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description:
        'Since 3.29: height of the field and the steppers: `xs` 24, `sm` 32, `md` 36, `lg` 44 px (touch targets). The value box is 3 / 3.5 / 4 / 4.5 rem wide; since 3.43: the CSS hook `--lc-number-input-value-width` widens it for a longer value.',
      table: { defaultValue: { summary: 'md' } },
    },
    valueType: {
      control: 'inline-radio',
      options: ['number', 'string'],
      description:
        "Since 3.43: `'string'` keeps the typed decimal as text: the value is a string with `.` as the separator (`\"1.50\"`, a 20-digit id), `null` without a digit; nothing passes through a double. The steppers add `step` in decimal at the larger scale (`\"1.50\"` + 0.5 → `\"2.00\"`); blur clamps only a value out of range, at its scale; `locale` changes only the shown separator",
      table: { defaultValue: { summary: "'number'" } },
    },
    showSteppers: {
      control: 'boolean',
      description:
        'Since 3.47: draws the − and + buttons. `false`: only the value box (and the `suffix`) in the field, as high as with steppers (xs 24, sm 32, md 36, lg 44 px, the border included), for a typed amount where a step of 1 means nothing. ArrowUp/ArrowDown still step by `step`. Size the box with `--lc-number-input-value-width`',
      table: { defaultValue: { summary: 'true' } },
    },
    fullWidth: {
      control: 'boolean',
      description:
        'Since 4.2: the field takes the width of its column, so in a form it stands as wide as an `lc-input` above it: the value takes what the two steppers leave. With `[showSteppers]="false"` and no unit the value starts where the text of an `lc-input` does. Without it the field is as wide as its value box, with the value in the middle',
      table: { defaultValue: { summary: 'false' } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Number input component with increment/decrement controls.

Use for an exact number the reader types, with steppers and locale; an approximate value inside a range is \`lc-slider\`.

**Key Features:**
- Increment and decrement buttons (ArrowUp / ArrowDown on the field do the same)
- Configurable min, max, and step values; stepping is rounded to the step's precision
- Non-numeric characters are rejected while typing; the value is clamped on blur
- Helper text and error message linked via \`aria-describedby\`
- Disabled state support
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too
- Since 3.47: \`[showSteppers]="false"\` draws only the value box (a typed amount), same height
- Since 4.2: \`fullWidth\` makes it as wide as its column, as \`lc-input\` in a form

**CSS hook (since 3.43):** \`--lc-number-input-value-width\`, on the element or any ancestor, sets the width of the value box between the steppers. Default: the size's width (\`xs\` 3rem, \`sm\` 3.5rem, \`md\` 4rem, \`lg\` 4.5rem). Size it for the longest value, e.g. \`calc(7ch + 0.5rem)\` for „1250,00“ or \`calc(20ch + 0.5rem)\` for a 20-digit id (the digits are tabular, so 1ch is one digit).
`,
      },
    },
  },
};

/** A Signal Form (since 4.0): `[formField]` binds the number, the state and the errors. */
@Component({
  selector: 'lc-story-number-form',
  imports: [NumberInputComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 12px; max-width: 320px">
      <lc-number-input label="Quantity" [step]="1" [formField]="f.quantity" />
      <p style="margin: 0">Saved quantity: {{ model().quantity ?? 'none' }}</p>
    </div>`,
})
class NumberFormStoryComponent {
  protected readonly model = signal<{ quantity: number | null }>({ quantity: null });
  protected readonly f = form(this.model, (p) => {
    required(p.quantity, { message: 'Enter a quantity.' });
    min(p.quantity, 1, { message: 'At least one.' });
  });
}

export const SignalForm: Story = {
  name: 'Signal Form (required, at least 1)',
  decorators: [moduleMetadata({ imports: [NumberFormStoryComponent] })],
  parameters: { controls: { disable: true } },
  render: () => ({ template: '<lc-story-number-form />' }),
};


export default meta;
type Story = StoryObj<NumberInputComponent>;

export const Default: Story = {
  args: { label: 'Quantity', min: 0, max: 99, step: 1 },
};

export const WithStep: Story = {
  args: { label: 'Guests', min: 0, max: 50, step: 5 },
};

export const InvalidWithoutMessage: Story = {
  name: 'Invalid Without Message',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.42: `invalid` gives the error border and `aria-invalid="true"` without a message; a summary elsewhere on the form names the field (see Form/Input *Invalid Without Message (DE)*). The minus is inline since 3.42: no request for `minus.svg`.',
      },
    },
  },
  args: { label: 'Quantity', min: 0, max: 99, step: 1, invalid: true },
};

export const RequiredInAForm: Story = {
  name: 'Required In A Form',
  parameters: {
    controls: { include: ['required', 'invalid', 'touched'] },
    docs: {
      description: {
        story:
          'Since 4.0: `required` puts a `*` after the label and sets `aria-required="true"`. With `invalid` and `touched="false"` the empty field stays calm until the user has been in it (left); afterwards it shows the error border (right). `[formField]` and `[error]` set all of this from a signal form.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 24px">
        <lc-number-input label="Quantity" [required]="true" [invalid]="true" [touched]="false" />
        <lc-number-input label="Quantity" [required]="true" [invalid]="true" [touched]="true" error="Enter a quantity." />
      </div>`,
  }),
};

export const Disabled: Story = {
  args: { label: 'Locked', min: 0, max: 10, step: 1, disabled: true },
};

export const NoLimits: Story = {
  args: { label: 'Value', step: 1 },
};

export const DecimalStep: Story = {
  args: { label: 'Weight', min: 0, max: 5, step: 0.1 },
};

export const WithHelperText: Story = {
  args: { label: 'Seats', min: 1, max: 8, step: 1, helperText: 'Between 1 and 8' },
};

export const WithError: Story = {
  args: { label: 'Seats', min: 1, max: 8, step: 1, error: 'Please enter a value' },
};

export const NoLabel: Story = {
  args: { min: 1, max: 10, step: 1, ariaLabel: 'Amount' },
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  args: { label: 'Quantity', min: 0, max: 99, step: 1 },
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27: the increment button is focused as Tab would focus it (in the story view). The steppers show the kit ring inside their edge, because the field clips: 2 px `--lc-mark`, 2 px inset (6.3:1 light, 8.4:1 dark on the field), so it is clear which control has focus; the field keeps its own focus border. `Highlight` in forced colours. A mouse click shows none (`:focus-visible`).',
      },
    },
  },
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.number-input__button--increment')?.focus({ preventScroll: true });
  },
};

/** Since 3.29: German decimal comma, a unit, 44 px targets. */
export const LocaleDeWithSuffix: Story = {
  name: 'Locale DE with suffix %',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.29: `locale="de-DE" suffix="%" suffixAriaLabel="Prozent" size="lg" [step]="0.5"`. The field shows „7,5 %“: the value in the German format, the unit after it (not typed, not in the model, which stays the number 7.5). Typing „7,5“ or „7.5“ both give 7.5 and show „7,5“; stepping and blur keep the comma; blur clamps to `min`/`max`. A screen reader reads the value and the unit once („7,5, Anteil, Prozent“: the unit is the field\'s description). `size="lg"`: the field and both steppers are 44 px high (WCAG 2.5.8, the app\'s 44 px rule). The second field shows that a long label wraps above the control, which stays as wide as its content.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [NumberInputComponent, FormsModule] },
    props: { share: 7.5, shareOfTotal: 12.5 },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-number-input label="Anteil" locale="de-DE" suffix="%" suffixAriaLabel="Prozent" size="lg"
          [step]="0.5" [min]="0" [max]="100" decrementAriaLabel="Wert verringern" incrementAriaLabel="Wert erhöhen"
          [(ngModel)]="share" />
        <lc-number-input label="Anteil an den Gesamtkosten in Prozent" locale="de-DE" suffix="%" suffixAriaLabel="Prozent" size="lg"
          [step]="0.5" [min]="0" [max]="100" decrementAriaLabel="Wert verringern" incrementAriaLabel="Wert erhöhen"
          [(ngModel)]="shareOfTotal" />
      </div>`,
  }),
};

/** Since 3.29: the four sizes, in English and German. */
export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.29: `size` sets the height of the field and the steppers as in `lc-input`: `xs` 24, `sm` 32, `md` 36 (the default), `lg` 44 px, the touch size (field and both steppers at least 44 × 44 px). First row English with a point, second row German (`locale="de-DE"`) with a comma.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [NumberInputComponent, FormsModule] },
    props: { sizes: ['xs', 'sm', 'md', 'lg'] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div lang="en" style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 16px;">
          @for (s of sizes; track s) {
            <lc-number-input [size]="s" [label]="'Share (' + s + ')'" [step]="0.5" [ngModel]="7.5" />
          }
        </div>
        <div lang="de" style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 16px;">
          @for (s of sizes; track s) {
            <lc-number-input [size]="s" [label]="'Anteil (' + s + ')'" locale="de-DE" [step]="0.5" [ngModel]="7.5"
              decrementAriaLabel="Wert verringern" incrementAriaLabel="Wert erhöhen" />
          }
        </div>
      </div>`,
  }),
};

/** The model as the page would send it: a quoted string or `null`. */
const showModel = (value: unknown) => JSON.stringify(value ?? null);
const MODEL_STYLE = 'font-size: var(--lc-font-size-sm); color: var(--lc-ink-2); margin: 4px 0 0; overflow-wrap: anywhere;';

/** Since 3.43: the typed decimal as a string. */
export const StringMode: Story = {
  name: 'String Mode',
  parameters: {
    controls: { include: ['valueType'] },
    docs: {
      description: {
        story:
          'Since 3.43: `valueType="string"` keeps what was typed, for a backend that validates the text itself. The value (forms, `[(ngModel)]`, `valueChange`) is a string with `.` as the separator: "Amount" stays `"1.50"` (not 1.5), and "Case number" holds a 20-digit id that a double would round (`12345678901234567890` is `12345678901234567000` as a number). Nothing passes through a double: the steppers add `step` in decimal and keep the larger scale (`"1.50"` + 0.5 → `"2.00"`, the id + 1 → `…891`), and blur only rewrites a value outside `min`/`max` (to the bound, at the value\'s scale). Below each field, the model. The case number sets `--lc-number-input-value-width: calc(20ch + 0.5rem)`, so all 20 digits show (the default box is 4 rem).',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [NumberInputComponent, FormsModule] },
    props: { amount: '1.50', caseNumber: '12345678901234567890', showModel },
    template: `
      <div lang="en" style="display: flex; flex-direction: column; gap: 16px; max-width: 360px;">
        <div>
          <lc-number-input label="Amount" valueType="string" [step]="0.5" [min]="0" [max]="1000" [(ngModel)]="amount" />
          <p style="${MODEL_STYLE}">Model: <output>{{ showModel(amount) }}</output></p>
        </div>
        <div>
          <lc-number-input label="Case number" valueType="string" [step]="1" [(ngModel)]="caseNumber"
            style="--lc-number-input-value-width: calc(20ch + 0.5rem)" />
          <p style="${MODEL_STYLE}">Model: <output>{{ showModel(caseNumber) }}</output></p>
        </div>
      </div>`,
  }),
};

/** Since 3.43: German decimals in string mode, invalid and disabled. */
export const StringModeDe: Story = {
  name: 'String Mode (DE)',
  parameters: {
    controls: { include: ['valueType'] },
    docs: {
      description: {
        story:
          'Since 3.43: `valueType="string" locale="de-DE"`. The field shows „1,50“ and the model stays `"1.50"`: `locale` only changes the shown separator; typing „1,5“ gives `"1.5"`. The second field is invalid with its message, the third disabled. The wrapper sets `--lc-number-input-value-width: calc(7ch + 0.5rem)` for all three, so „1250,00“ fits.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [NumberInputComponent, FormsModule] },
    props: { amount: '1.50', wrong: '1250.00', locked: '19.90', showModel },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px; max-width: 360px; --lc-number-input-value-width: calc(7ch + 0.5rem);">
        <div>
          <lc-number-input label="Betrag" valueType="string" locale="de-DE" [step]="0.5" [min]="0" [max]="1000"
            decrementAriaLabel="Wert verringern" incrementAriaLabel="Wert erhöhen" [(ngModel)]="amount" />
          <p style="${MODEL_STYLE}">Modell: <output>{{ showModel(amount) }}</output></p>
        </div>
        <lc-number-input label="Betrag (ungültig)" valueType="string" locale="de-DE" [step]="0.5"
          error="Bitte einen Betrag von 0 bis 1.000 eingeben." decrementAriaLabel="Wert verringern" incrementAriaLabel="Wert erhöhen"
          [(ngModel)]="wrong" />
        <lc-number-input label="Betrag (gesperrt)" valueType="string" locale="de-DE" [step]="0.5" [disabled]="true"
          decrementAriaLabel="Wert verringern" incrementAriaLabel="Wert erhöhen" [(ngModel)]="locked" />
      </div>`,
  }),
};

/** Since 3.47: a typed euro amount without steppers. */
export const AmountWithoutSteppers: Story = {
  name: 'Betrag ohne Schrittknöpfe',
  parameters: {
    controls: { include: ['showSteppers'] },
    docs: {
      description: {
        story:
          'Since 3.47: an amount the user types, up to the remaining amount, in a bottom sheet at 360 px. `[showSteppers]="false"`: no − and + (a step of 1 means nothing for euros), the field is the value box and the unit, 48 px high with its border (`size="lg"`, touch size below 1024 px). `locale="de-DE"`, `suffix="€"` (read „Euro“), `valueType="string"` (`"2960.00"` stays exact), `min` 0, `max` 2960 (blur clamps), `step` 0.01 (decimal keyboard; ArrowUp/ArrowDown still step by it). The wrapper sets `--lc-number-input-value-width: calc(7ch + 0.5rem)`, so „2960,00“ fits. The field shows no digit grouping (since 3.29): „2960,00“, not „2.960,00“.',
      },
    },
  },
  args: { showSteppers: false },
  render: (args) => ({
    moduleMetadata: { imports: [NumberInputComponent, FormsModule] },
    props: { ...args, amount: '2960.00' },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px; max-width: 360px; --lc-number-input-value-width: calc(7ch + 0.5rem);">
        <lc-number-input label="Erklärter Betrag" locale="de-DE" suffix="€" suffixAriaLabel="Euro" size="lg"
          [showSteppers]="showSteppers" valueType="string" [min]="0" [max]="2960" [step]="0.01"
          helperText="Höchstens 2960,00 € (Restbetrag)" decrementAriaLabel="Wert verringern" incrementAriaLabel="Wert erhöhen"
          [(ngModel)]="amount" />
      </div>`,
  }),
};

/** The same three fields in English and German. */
const orderForm = (t: { material: string; name: string; amount: string; pallets: string; price: string; hint: string; missing: string; less: string; more: string; locale: string }) => `
  <div style="display: grid; gap: var(--lc-space-4); max-width: 24rem;">
    <lc-input label="${t.material}" value="${t.name}" helperText="${t.hint}" />
    <lc-number-input fullWidth label="${t.amount}" [value]="24" [min]="0" [step]="6" helperText="${t.pallets}" decrementAriaLabel="${t.less}" incrementAriaLabel="${t.more}" />
    <lc-number-input fullWidth label="${t.price}" locale="${t.locale}" suffix="€" suffixAriaLabel="Euro" [min]="0" [step]="0.5" error="${t.missing}" decrementAriaLabel="${t.less}" incrementAriaLabel="${t.more}" />
  </div>`;

/** Since 4.2: in a form in one column the field is as wide as the text field above it. */
export const FullWidth: Story = {
  name: 'Full Width (Form in One Column)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: with `fullWidth` the field is as wide as its column, so it stands under an `lc-input` with the same edges, and its label and message lines are those of `lc-input`. The two steppers keep their square and the value takes the rest. Without `fullWidth` the field is as wide as its value box.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [InputComponent] },
    template: orderForm({
      material: 'Material', name: 'Raised bed, larch', hint: 'As it stands in the quote', amount: 'Quantity', pallets: 'Delivered on pallets of six',
      price: 'Price per piece', missing: 'Enter the price from the quote.', less: 'Decrease value', more: 'Increase value', locale: 'en-US',
    }),
  }),
};

/** The same form in German, in a narrow column. */
export const FullWidthDe: Story = {
  name: 'Full Width (DE)',
  parameters: { lang: 'de', controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [InputComponent] },
    template: orderForm({
      material: 'Material', name: 'Hochbeet, Lärche', hint: 'Wie im Angebot bezeichnet', amount: 'Bestellmenge für den ersten Bauabschnitt', pallets: 'Lieferung auf Paletten zu sechs Stück',
      price: 'Einzelpreis', missing: 'Bitte den Preis aus dem Angebot eintragen.', less: 'Wert verringern', more: 'Wert erhöhen', locale: 'de-DE',
    }),
  }),
};

/** Since 4.2: typed amounts in a form, their text under the text of the other fields. */
export const FullWidthWithoutSteppersDe: Story = {
  name: 'Full Width Without Steppers (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: with `fullWidth` and `[showSteppers]="false"` the value starts where the text of the `lc-input` above it does, in every size. With a unit it stands at the end, beside the unit. Without `fullWidth` the value stays in the middle of its box.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [InputComponent] },
    props: { sizes: ['sm', 'md', 'lg'] },
    template: `
      <div lang="de" style="display: grid; gap: var(--lc-space-4); max-width: 24rem;">
        <lc-input label="Material" value="Hochbeet, Lärche" />
        <lc-number-input fullWidth label="Bestellmenge" locale="de-DE" [showSteppers]="false" [value]="24" [min]="0" helperText="Lieferung auf Paletten zu sechs Stück" />
        <lc-number-input fullWidth label="Einzelpreis" locale="de-DE" suffix="€" suffixAriaLabel="Euro" valueType="string" [showSteppers]="false" value="1250.00" [min]="0" [step]="0.01" />
        @for (size of sizes; track size) {
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr)); gap: var(--lc-space-4);">
            <lc-input label="Artikelnummer" value="4100" [size]="size" />
            <lc-number-input fullWidth label="Lieferzeit in Tagen" locale="de-DE" placeholder="Tage" [showSteppers]="false" [value]="14" [min]="0" [size]="size" />
          </div>
        }
      </div>`,
  }),
};

/** Since 3.47: the four sizes without steppers. */
export const SizesWithoutSteppers: Story = {
  name: 'Sizes Without Steppers',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.47: `[showSteppers]="false"` in every size. The field keeps the height it has with steppers: `xs` 24, `sm` 32, `md` 36, `lg` 44 px, the border included; the value box keeps its width (3, 3.5, 4, 4.5 rem, or the hook).',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [NumberInputComponent, FormsModule] },
    props: { sizes: ['xs', 'sm', 'md', 'lg'] },
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 16px;">
        @for (s of sizes; track s) {
          <lc-number-input [size]="s" [label]="'Menge (' + s + ')'" locale="de-DE" [showSteppers]="false" [ngModel]="12" />
        }
      </div>`,
  }),
};

/** Since 3.48: the grouping separator of `de-DE` and `en-US` is read, not lost. */
export const GermanGrouping: Story = {
  name: 'German Grouping',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.48: in a locale whose group separator is `.` or `,` the typed separators stay as typed until blur and are read as a whole. `de-DE`: „2.960,00“ is 2960 (both present: the last is the decimal), „1.234“ is 1234 (whole groups: grouping), „7.5“ and „0.500“ stay decimals. `en-US`: „1,234“ is 1234, „7,5“ is 7.5. Blur shows the canonical text („2960“, „2960,00“ in string mode). The first field has „2.960,00“ typed for the shot; the model is printed under each field. Other locales and `\'\'` keep the 3.29 rule. Forced colours: a focused field shows a 2 px Highlight outline.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [NumberInputComponent, FormsModule] },
    props: { de: null, en: null, deString: null },
    template: `
      <div lang="de" style="display: grid; gap: 16px; max-width: 360px; --lc-number-input-value-width: calc(9ch + 0.5rem);">
        <div style="display: grid; gap: 4px;">
          <lc-number-input label="Betrag (de-DE)" locale="de-DE" suffix="€" suffixAriaLabel="Euro" [showSteppers]="false" [step]="0.01" [(ngModel)]="de" />
          <code style="font-size: 12px; color: var(--lc-ink-2);">Modell: {{ de === null ? 'null' : de }}</code>
        </div>
        <div lang="en" style="display: grid; gap: 4px;">
          <lc-number-input label="Amount (en-US)" locale="en-US" suffix="$" suffixAriaLabel="dollars" [showSteppers]="false" [step]="0.01" [ngModel]="1234.5" (ngModelChange)="en = $event" />
          <code style="font-size: 12px; color: var(--lc-ink-2);">Model: {{ en === null ? '1234.5' : en }}</code>
        </div>
        <div style="display: grid; gap: 4px;">
          <lc-number-input label="Betrag als Text (de-DE)" locale="de-DE" valueType="string" suffix="€" suffixAriaLabel="Euro" [showSteppers]="false" [step]="0.01" [ngModel]="'2960.00'" (ngModelChange)="deString = $event" />
          <code style="font-size: 12px; color: var(--lc-ink-2);">Modell: {{ deString === null ? '"2960.00"' : '"' + deString + '"' }}</code>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const field = canvasElement.querySelector<HTMLInputElement>('lc-number-input input');
    if (!field) return;
    field.focus();
    field.value = '2.960,00';
    field.dispatchEvent(new Event('input', { bubbles: true }));
  },
};
