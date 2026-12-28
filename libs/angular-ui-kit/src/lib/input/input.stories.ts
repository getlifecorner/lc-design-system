import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, maxLength, required, submit } from '@angular/forms/signals';
import { ButtonComponent } from '../button/button.component';
import { CheckboxComponent } from '../checkbox/checkbox.component';
import { ColorPickerComponent } from '../color-picker/color-picker.component';
import { ComboboxComponent } from '../combobox/combobox.component';
import { DatepickerComponent } from '../datepicker/datepicker.component';
import { FilterBarComponent } from '../filter-bar/filter-bar.component';
import { SearchInputComponent } from '../search-input/search-input.component';
import { SelectComponent } from '../select/select.component';
import { TagInputComponent } from '../tag-input/tag-input.component';
import { TextareaComponent } from '../textarea/textarea.component';
import { InputComponent } from './input.component';

/** The four fields that take part in Angular's Signal Forms without a value accessor (since 4.0). */
@Component({
  selector: 'lc-story-signal-form',
  imports: [ButtonComponent, CheckboxComponent, FormField, InputComponent, SelectComponent, TextareaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate style="display: grid; gap: 16px; max-width: 420px" (submit)="send($event)">
      <lc-input label="Subject" [formField]="f.subject" />
      <lc-select label="Team" placeholder="Choose a team" [options]="teams" [clearable]="false" [formField]="f.team" />
      <lc-textarea label="Description" [rows]="3" [formField]="f.description" />
      <lc-checkbox label="I have checked the shared stock" [formField]="f.checked" />
      <div><lc-button type="submit">Send request</lc-button></div>
      <p role="status" style="margin: 0">{{ sent() }}</p>
    </form>
  `,
})
class SignalFormStoryComponent {
  protected readonly teams = [
    { value: 'office', label: 'Office services' },
    { value: 'it', label: 'IT support' },
  ];
  protected readonly sent = signal('');
  protected readonly f = form(signal({ subject: '', team: '', description: '', checked: false }), (p) => {
    required(p.subject, { message: 'Enter a subject.' });
    required(p.team, { message: 'Choose a team.' });
    maxLength(p.description, 200, { message: 'Use at most 200 characters.' });
    required(p.checked, { message: 'Check the shared stock first.' });
  });

  protected send(event: Event) {
    event.preventDefault();
    this.sent.set('');
    void submit(this.f, {
      action: async () => this.sent.set('Request sent.'),
      onInvalid: () => this.f().errorSummary()[0]?.fieldTree().focusBoundControl(),
    });
  }
}

const meta: Meta<InputComponent> = {
  title: 'Form/Input',
  component: InputComponent,
  parameters: {
    docs: {
      description: {
        component: `
The Input component handles text-based form data entry with comprehensive
validation, accessibility, and customization features.

Use for a value stored in a form; a search that filters while typing is \`lc-search-input\`, a password \`lc-password-input\`, a number \`lc-number-input\`.

**Key Features:**
- Input types (text, email, tel, url); passwords and numbers: \`lc-password-input\` and \`lc-number-input\`
- 4 sizes (xs, sm, md, lg)
- Validation with error messages
- Helper text for guidance
- Leading/trailing icons
- Character count display (spoken by screen readers only near the limit)
- Input purpose and keyboard hints for autofill and on-screen keyboards:
  \`autocomplete\`, \`name\`, \`autocapitalize\`, \`spellcheck\`, \`enterkeyhint\`
- Read-only values that wrap instead of being clipped (\`readonlyWrap\`)
- \`required\` without the asterisk (\`showRequiredIndicator\`); the \`*\` is decorative, the native required state is announced
- Since 3.12: a stable id (\`controlId\`) for error-summary links and identical prerendered builds, and errors without
  \`role="alert"\` under an \`lc-alert\` summary (\`announceError\`)
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too

**Autofill (WCAG 1.3.5 Identify Input Purpose):** set \`autocomplete\` on every field that
collects data about the person — \`name\`, \`email\`, \`username\`, \`tel\` … On a sign-in
form \`username webauthn\` lets the browser offer passkeys in the email field.
        `,
      },
    },
  },
  argTypes: {
    errors: {
      control: false,
      description: 'Since 4.0: the errors of the bound form field, set by `[formField]`. The first message renders below the field; `error` wins over it',
      table: { type: { summary: 'readonly ValidationError[]' }, defaultValue: { summary: '[]' } },
    },
    touched: {
      control: 'boolean',
      description: 'Since 4.0: whether the user has already been in the field, set by the form. While `false`, `errors` and `invalid` stay silent',
      table: { defaultValue: { summary: 'true' } },
    },
    type: {
      control: 'select',
      options: ['text', 'email', 'tel', 'url'],
      description: 'Input type (native `type`). For a password use `lc-password-input`, for a number `lc-number-input`',
      table: { defaultValue: { summary: 'text' } },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Height of the field: `xs` 24, `sm` 32, `md` 36 or `lg` 44 px; on a phone or a touch screen at least 44 px',
      table: { defaultValue: { summary: 'md' } },
    },
    label: { control: 'text', description: 'Label displayed above the input', table: { defaultValue: { summary: 'undefined' } } },
    value: { control: 'text', description: 'Current value (two-way bindable via [(value)])', table: { defaultValue: { summary: "''" } } },
    placeholder: { control: 'text', description: 'Placeholder text', table: { defaultValue: { summary: "''" } } },
    helperText: { control: 'text', description: 'Helper text below the input', table: { defaultValue: { summary: 'undefined' } } },
    error: { control: 'text', description: 'Error message (activates error state)', table: { defaultValue: { summary: 'undefined' } } },
    invalid: {
      control: 'boolean',
      description:
        'Since 3.42: marks the field invalid without a message: error border and `aria-invalid="true"`, `aria-describedby` unchanged. For a form that lists its errors once (a summary that names and links the field). A set `error` implies it; with both, the message shows once',
      table: { defaultValue: { summary: 'false' } },
    },
    disabled: { control: 'boolean', description: 'Disables the input', table: { defaultValue: { summary: 'false' } } },
    readonly: { control: 'boolean', description: 'Makes the input read-only', table: { defaultValue: { summary: 'false' } } },
    required: { control: 'boolean', description: 'Marks as required', table: { defaultValue: { summary: 'false' } } },
    showRequiredIndicator: {
      control: 'boolean',
      description: 'Shows the `*` after the label of a required field; `false` keeps `required` / `aria-required` without it',
      table: { defaultValue: { summary: 'true' } },
    },
    readonlyWrap: {
      control: 'boolean',
      description:
        'While `readonly`: the value wraps onto more lines instead of being clipped (a read-only textbox named by the label; a hidden native input keeps value, name and autocomplete)',
      table: { defaultValue: { summary: 'false' } },
    },
    autocomplete: {
      control: 'text',
      description:
        'Native `autocomplete` (input purpose, WCAG 1.3.5): `name`, `email`, `username`, `username webauthn`, `current-password`, `new-password`, `one-time-code`, `tel`, `off` … Unset = no attribute',
      table: { defaultValue: { summary: 'undefined' } },
    },
    name: { control: 'text', description: 'Native `name` of the inner input. Unset = no attribute', table: { defaultValue: { summary: 'undefined' } } },
    autocapitalize: {
      control: 'select',
      options: [undefined, 'off', 'none', 'on', 'sentences', 'words', 'characters'],
      description: 'Native `autocapitalize` for on-screen keyboards (`off` for addresses and codes, `words` for names). Unset = no attribute',
      table: { defaultValue: { summary: 'undefined' } },
    },
    spellcheck: {
      control: 'select',
      options: [undefined, true, false],
      description: 'Native `spellcheck` (`false` for names, addresses and codes). Unset = no attribute',
      table: { defaultValue: { summary: 'undefined' } },
    },
    enterkeyhint: {
      control: 'select',
      options: [undefined, 'enter', 'done', 'go', 'next', 'previous', 'search', 'send'],
      description: 'Native `enterkeyhint`: the label of the on-screen keyboard’s Enter key. Unset = no attribute',
      table: { defaultValue: { summary: 'undefined' } },
    },
    maxLength: { control: 'number', description: 'Maximum number of characters (native `maxlength`)', table: { defaultValue: { summary: 'undefined' } } },
    showCharacterCount: { control: 'boolean', description: 'Shows the visible count `n / max` (needs `maxLength`)', table: { defaultValue: { summary: 'false' } } },
    characterCountRemainingLabel: {
      control: 'text',
      description: 'Screen-reader announcement near the limit; `{remaining}` is replaced',
      table: { defaultValue: { summary: 'Characters remaining: {remaining}' } },
    },
    characterCountAnnounceThreshold: {
      control: 'number',
      description: 'Remaining characters from which the count is announced. Unset = the last 10 % of `maxLength` (at least 1)',
      table: { defaultValue: { summary: 'undefined' } },
    },
    controlId: {
      control: 'text',
      description:
        'Since 3.12: id of the native input; the label `for`, `<id>-error`, `<id>-helper`, `<id>-label` and `aria-describedby` derive from it, so an error summary can link to the field and prerendered HTML is the same in every build. Unset = a generated `lc-input-<n>` in creation order',
      table: { defaultValue: { summary: 'generated (lc-input-<n>)' } },
    },
    announceError: {
      control: 'boolean',
      description:
        'Since 3.12: announce the error the moment it appears (`role="alert"`). `false` under an `lc-alert` error summary, so errors aren’t read twice; the message stays visible and in `aria-describedby`, the control keeps `aria-invalid`',
      table: { defaultValue: { summary: 'true' } },
    },
  },
};

export default meta;
type Story = StoryObj<InputComponent>;

export const Default: Story = {
  args: { label: 'Full Name', placeholder: 'Enter your full name', size: 'md' },
};

export const WithHelper: Story = {
  parameters: {
    docs: { description: { story: 'Helper text provides additional guidance below the input.' } },
  },
  args: { label: 'Username', placeholder: 'your-username', helperText: 'Must be 3–20 characters. Only letters, numbers, and hyphens.' },
};

export const WithError: Story = {
  parameters: {
    docs: { description: { story: 'Error messages appear when validation fails. The input border turns red.' } },
  },
  args: { label: 'Email Address', placeholder: 'you@example.com', type: 'email', error: 'Please enter a valid email address' },
};

export const WithIcon: Story = {
  parameters: {
    docs: { description: { story: 'Icons provide visual context about the input purpose.' } },
  },
  args: { label: 'Search', placeholder: 'Search users, projects...', iconStart: 'magnifying-glass' },
};

export const WithCharCount: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Character count helps users stay within limits. Shows current/max. Screen readers hear the remaining characters only near the limit (by default the last 10 %), not on every keystroke.',
      },
    },
  },
  args: { label: 'Bio', placeholder: 'Tell us about yourself...', maxLength: 150, showCharacterCount: true, helperText: 'A short description for your profile.' },
};

export const Required: Story = {
  args: { label: 'Company Name', placeholder: 'Halmgrund Housing', required: true },
};

export const SignalForm: Story = {
  name: 'Signal Form',
  decorators: [moduleMetadata({ imports: [SignalFormStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: `lc-input`, `lc-textarea`, `lc-select` and `lc-checkbox` take part in Signal Forms with `[formField]` alone. The form sets the value, `required`, `disabled`, `errors` and `touched`, and the field shows the message once the user has been in it. Send the empty form: every message appears and the focus goes to the first field. `[formControl]` and `[(ngModel)]` work on the same fields.',
      },
    },
  },
  render: () => ({ template: '<lc-story-signal-form />' }),
};

export const Disabled: Story = {
  args: { label: 'Account ID', placeholder: 'Auto-generated', disabled: true },
};

export const Readonly: Story = {
  args: { label: 'Customer number', value: 'FH-2026-0412', readonly: true },
};

export const Sizes: Story = {
  parameters: {
    docs: { description: { story: 'All available input sizes. Use `sm` for compact forms, `lg` for hero inputs.' } },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 400px;">
        <lc-input size="xs" label="Extra Small" placeholder="xs size"></lc-input>
        <lc-input size="sm" label="Small" placeholder="sm size"></lc-input>
        <lc-input size="md" label="Medium (default)" placeholder="md size"></lc-input>
        <lc-input size="lg" label="Large" placeholder="lg size"></lc-input>
      </div>`,
  }),
};

export const LoginForm: Story = {
  parameters: {
    docs: { description: { story: 'Real-world example: a login form using multiple input features.' } },
  },
  render: () => ({
    template: `
      <div style="max-width: 360px; padding: 24px; border: 1px solid var(--lc-hairline); border-radius: 12px;">
        <h2 style="margin: 0 0 4px; font-size: 20px; font-weight: 600;">Welcome back</h2>
        <p style="margin: 0 0 20px; font-size: 14px; color: var(--lc-ink-2);">Sign in to your account</p>
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <lc-input label="Email" type="email" placeholder="you@company.com" iconStart="envelope" [required]="true"></lc-input>
          <lc-password-input label="Password" placeholder="••••••••" [required]="true"></lc-password-input>
          <lc-button variant="primary" [fullWidth]="true">Sign In</lc-button>
          <lc-button variant="link" size="sm">Forgot your password?</lc-button>
        </div>
      </div>`,
  }),
};

export const ContactForm: Story = {
  parameters: {
    docs: { description: { story: 'Example showing inputs with various validation states.' } },
  },
  render: () => ({
    template: `
      <div style="max-width: 480px; display: flex; flex-direction: column; gap: 16px;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <lc-input label="First Name" [required]="true"></lc-input>
          <lc-input label="Last Name" [required]="true"></lc-input>
        </div>
        <lc-input label="Email" type="email" placeholder="name@example.com" [required]="true" iconStart="envelope"></lc-input>
        <lc-input label="Phone" type="tel" iconStart="phone" helperText="Optional. For urgent inquiries only."></lc-input>
      </div>`,
  }),
};

/** A person's name: autofill, capital letters for words, no spell check, the keyboard's Enter says "next". */
export const NameWithAutofill: Story = {
  name: 'Name with Autofill',
  args: {
    label: 'Name',
    size: 'lg',
    maxLength: 80,
    autocomplete: 'name',
    name: 'name',
    autocapitalize: 'words',
    spellcheck: false,
    enterkeyhint: 'next',
    value: 'Aylin Demir',
  },
};

/** Read-only values wrap instead of being clipped; the hidden native input still tells password managers the user name. */
export const ReadonlyWrap: Story = {
  name: 'Read-only Value that Wraps',
  render: () => ({
    template: `
      <div style="max-width: 312px">
        <lc-input label="Email address" size="lg" type="email" [readonly]="true" [readonlyWrap]="true"
                  autocomplete="username" name="username"
                  value="marlene-wilhelmine.lindqvist-abendroth@example.com"></lc-input>
      </div>`,
  }),
};

/** Every field is required, so none shows the asterisk; an empty submit shows the field's error. */
export const RequiredWithoutIndicator: Story = {
  name: 'Required without Asterisk',
  args: { label: 'Name', required: true, showRequiredIndicator: false },
};

/**
 * Since 3.42: a form that lists its missing mandatory fields once, below the
 * form; the fields are marked invalid without a message each.
 */
export const InvalidWithoutMessage: Story = {
  name: 'Invalid Without Message (DE)',
  parameters: {
    controls: { include: ['invalid'] },
    docs: {
      description: {
        story:
          'Since 3.42: `invalid` marks a field invalid without printing a message: the error border (`--lc-tone-danger`) and `aria-invalid="true"`, with `aria-describedby` unchanged. Here two empty mandatory fields and one summary below the form that names and links them, so the error is not shown by colour alone (WCAG 1.4.1, 3.3.1). A set `error` still implies `invalid`; with both, the message shows once. The same input is on `lc-email-input`, `lc-password-input`, `lc-number-input`, `lc-combobox` and `lc-verification-code-input`.',
      },
    },
  },
  args: { invalid: true },
  render: (args) => ({
    props: { invalid: args.invalid ?? true },
    template: `
      <div lang="de" style="max-width: 560px; display: flex; flex-direction: column; gap: 16px;">
        <lc-input label="Kostenstelle" controlId="invalid-cost-centre" [required]="true" [invalid]="invalid"></lc-input>
        <lc-input label="Projektnummer" controlId="invalid-project" [required]="true" [invalid]="invalid"></lc-input>
        <lc-alert tone="danger" title="Bitte füllen Sie zwei Pflichtfelder aus">
          <ul style="list-style: none; margin: 4px 0 0; padding: 0">
            <li><a lcButton variant="link" size="sm" [flush]="true" href="#invalid-cost-centre">Kostenstelle</a></li>
            <li><a lcButton variant="link" size="sm" [flush]="true" href="#invalid-project">Projektnummer</a></li>
          </ul>
        </lc-alert>
      </div>`,
  }),
};

/**
 * Since 3.12: a 422 page. The `lc-alert` summary is the only alert; the field
 * errors are quiet (`announceError=false`) but stay visible and in
 * `aria-describedby`. The summary's links go to the fields by their `controlId`
 * (`#contact-email`, `#contact-message`) and focus them.
 */
export const ErrorSummary: Story = {
  parameters: { lang: 'de' },
  name: 'Error Summary',
  render: () => ({
    template: `
      <div style="max-width: 560px; display: flex; flex-direction: column; gap: 16px;">
        <lc-alert tone="danger" title="Bitte prüfen Sie zwei Angaben">
          <ul style="list-style: none; margin: 4px 0 0; padding: 0">
            <li><a lcButton variant="link" size="sm" [flush]="true" href="#contact-email">E-Mail-Adresse</a></li>
            <li><a lcButton variant="link" size="sm" [flush]="true" href="#contact-message">Nachricht</a></li>
          </ul>
        </lc-alert>
        <lc-input label="Name" controlId="contact-name" name="name" autocomplete="name" [required]="true" value="Clara Bennett"></lc-input>
        <lc-input label="E-Mail-Adresse" controlId="contact-email" type="email" name="email" autocomplete="email" [required]="true"
                  value="jonas.weber@" error="Geben Sie eine E-Mail-Adresse wie name@beispiel.de ein" [announceError]="false"></lc-input>
        <lc-textarea label="Nachricht" controlId="contact-message" name="message" [required]="true" value="Hallo!"
                     error="Schreiben Sie uns mindestens 20 Zeichen" [announceError]="false"></lc-textarea>
      </div>`,
  }),
};

/**
 * Since 3.13: a field keeps its height when it shows an error. The container's
 * error state is the class `input-invalid`; the message keeps `p.input-error`.
 * Until 3.12 both had `input-error`, so the field grew (lg 44 → 49 px).
 */
export const ErrorKeepsHeight: Story = {
  name: 'Error Keeps the Height',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Since 3.13: idle on the left, with an error on the right, in every size. The fields line up because the error state no longer changes the box: xs 24, sm 32, md 36 and lg 44 px in both columns, also when focused. The field container carries `input-invalid` in the error state; the message is `<p class="input-error">` as before. Until 3.12 the container also had `input-error` and took the message\'s `flex: 1`, which grew it to 28, 35, 42 and 49 px.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="max-width: 560px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start;">
        <lc-input data-cell="xs-idle" size="xs" label="E-Mail (xs)" type="email" value="jonas.weber@beispiel.de"></lc-input>
        <lc-input data-cell="xs-error" size="xs" label="E-Mail (xs)" type="email" value="jonas.weber@" error="Bitte gib eine gültige E-Mail-Adresse ein"></lc-input>
        <lc-input data-cell="sm-idle" size="sm" label="E-Mail (sm)" type="email" value="jonas.weber@beispiel.de"></lc-input>
        <lc-input data-cell="sm-error" size="sm" label="E-Mail (sm)" type="email" value="jonas.weber@" error="Bitte gib eine gültige E-Mail-Adresse ein"></lc-input>
        <lc-input data-cell="md-idle" size="md" label="E-Mail (md)" type="email" value="jonas.weber@beispiel.de"></lc-input>
        <lc-input data-cell="md-error" size="md" label="E-Mail (md)" type="email" value="jonas.weber@" error="Bitte gib eine gültige E-Mail-Adresse ein"></lc-input>
        <lc-input data-cell="lg-idle" size="lg" label="E-Mail (lg)" type="email" value="jonas.weber@beispiel.de"></lc-input>
        <lc-input data-cell="lg-error" size="lg" label="E-Mail (lg)" type="email" value="jonas.weber@" error="Bitte gib eine gültige E-Mail-Adresse ein"></lc-input>
      </div>`,
  }),
};

/**
 * Since 3.27.1: the four fields in their error state. Under the pointer they
 * keep the error border and message colour.
 */
export const ErrorStateOnHover: Story = {
  name: 'Error State on Hover',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27.1: lc-input, lc-select, lc-textarea and lc-datepicker with an error. Hover one: the border and the message keep the error colour (at least 4.5:1 on the page in both themes); the hover rule used to replace the border with the hover colour. Without an error, the hover border of every field is `--lc-ink-2` (7.29:1 light, 8.77:1 dark): before, textarea and datepicker fell below the 3:1 a field boundary needs. Focus still wins over hover.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="max-width: 400px; display: flex; flex-direction: column; gap: 16px;">
        <lc-input label="Email" type="email" value="jonas.weber@" error="Enter a valid email address"></lc-input>
        <lc-select ariaLabel="Country" placeholder="Select a country" [options]="options" error="Select a country to continue"></lc-select>
        <lc-textarea label="Message" [rows]="3" error="Enter a message"></lc-textarea>
        <lc-datepicker ariaLabel="Start date" placeholder="Select a date" error="Select a start date"></lc-datepicker>
      </div>`,
    props: {
      options: [
        { value: 'de', label: 'Germany' },
        { value: 'fr', label: 'France' },
      ],
    },
  }),
};

/**
 * Since 3.12: the `*` sits 4 px after the label in every size of both fields,
 * is hidden from assistive technology (the native required state says it once)
 * and never wraps onto a line by itself.
 */
export const RequiredAsterisk: Story = {
  name: 'Required Asterisk',
  render: () => ({
    template: `
      <div lang="de" style="max-width: 400px; display: flex; flex-direction: column; gap: 16px;">
        <lc-input size="xs" label="Name" [required]="true"></lc-input>
        <lc-input size="sm" label="E-Mail-Adresse" type="email" [required]="true"></lc-input>
        <lc-input size="md" label="Telefonnummer" type="tel" [required]="true"></lc-input>
        <lc-input size="lg" label="Ihre vollständige Postanschrift für die Rücksendung" [required]="true"></lc-input>
        <lc-textarea size="xs" label="Nachricht (xs)" [required]="true" [rows]="2"></lc-textarea>
        <lc-textarea size="sm" label="Nachricht (sm)" [required]="true" [rows]="2"></lc-textarea>
        <lc-textarea size="md" label="Nachricht (md)" [required]="true" [rows]="2"></lc-textarea>
        <lc-textarea size="lg" label="Nachricht (lg)" [required]="true" [rows]="2"></lc-textarea>
      </div>`,
  }),
};

/** Since 4.2: the fields beside a text that takes all the room it gets, in a grid, a row and a table. */
export const BesideALongText: Story = {
  name: 'Beside a Long Text',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2 `lc-input`, `lc-datepicker` and `lc-filter-bar` keep at least `min(8rem, 37vw)` beside a text without a width: 128 px, and 133 px on a phone of 360 px with text at 200 %. `lc-combobox`, `lc-tag-input`, `lc-search-input` and `lc-color-picker` do so since 4.1, and `lc-select` keeps the start of its choice in sight. Before, such a text left 35 px to an input and 73 px to a date field, and the filter bar had no width at all, with its search standing 200 px outside it. Now the text wraps, and the filters get as narrow as their bar. A width the app sets still wins, and in columns of plain `1fr` no field is wider than its column. A date beside a text needs 160 px to be read whole, so the page sets `min-inline-size: 160px` on the first date field. The first eight rows are a grid `auto 1fr`, the next two a flex row, the last two a table.',
      },
    },
  },
  render: () => ({
    moduleMetadata: {
      imports: [
        ColorPickerComponent,
        ComboboxComponent,
        DatepickerComponent,
        FilterBarComponent,
        SearchInputComponent,
        SelectComponent,
        TagInputComponent,
      ],
    },
    props: {
      start: '2027-03-01',
      languages: [
        { value: 'de', label: 'German' },
        { value: 'en', label: 'English' },
      ],
      projects: [
        { value: 'morgenbucht', label: 'Morgenbucht roof garden' },
        { value: 'ostkai', label: 'Ostkai courtyard' },
        { value: 'talbrueck', label: 'Talbrück reading garden' },
      ],
      labels: ['Garden care'],
      filters: [
        { key: 'search', label: 'Search', type: 'search', placeholder: 'Find a task' },
        { key: 'project', label: 'Project', type: 'select', options: [{ value: 'morgenbucht', label: 'Morgenbucht roof garden' }, { value: 'ostkai', label: 'Ostkai courtyard' }] },
        { key: 'due', label: 'Show', type: 'toggle', options: [{ value: '', label: 'All' }, { value: 'due', label: 'Due' }] },
      ],
    },
    styles: [
      `.settings { display: grid; gap: 24px; max-inline-size: 600px; }
       .date { min-inline-size: 160px; }
       .setting { display: grid; grid-template-columns: auto 1fr; gap: 16px; align-items: center; }
       .setting--row { display: flex; }
       p { margin: 0; color: var(--lc-ink-2); font-size: var(--lc-text); }
       strong { display: block; color: var(--lc-ink); font-weight: var(--lc-font-weight-medium); }
       table { inline-size: 100%; border-collapse: collapse; font-size: var(--lc-text); }
       th, td { padding: 8px; border-block-end: 1px solid var(--lc-hairline); text-align: start; }
       p, th, td { overflow-wrap: anywhere; hyphens: auto; hyphenate-limit-chars: 12 4 3; }`,
    ],
    template: `
      <div class="settings">
        <div class="setting">
          <p><strong>Name on reports</strong>Printed on every report and invoice, and shown in the header of the workspace until somebody changes it here.</p>
          <lc-input ariaLabel="Name on reports" value="Farnholm" />
        </div>
        <div class="setting">
          <p><strong>Start of garden care</strong>Visits are planned from this day on. A visit with an earlier date keeps it, so nothing moves in the calendar.</p>
          <lc-datepicker class="date" ariaLabel="Start of garden care" valueType="string" locale="en-GB" [value]="start" />
        </div>
        <div class="setting">
          <p><strong>Language</strong>Applies to menus, messages and reports in this workspace, and to new members until they choose one themselves.</p>
          <lc-select ariaLabel="Language" [options]="languages" value="en" [clearable]="false" />
        </div>
        <div class="setting">
          <p><strong>Project for new tasks</strong>A task is filed here when nobody chooses another project. Its lead gets a message about every new task.</p>
          <lc-combobox ariaLabel="Project for new tasks" placeholder="Find a project" [options]="projects" />
        </div>
        <div class="setting">
          <p><strong>Labels for new tasks</strong>Every new task starts with these labels. Everybody who works on the task can add to them or remove them.</p>
          <lc-tag-input ariaLabel="Labels for new tasks" placeholder="Add a label" [value]="labels" />
        </div>
        <div class="setting">
          <p><strong>Members</strong>Finds people by their name, their role and the projects they work on, also those who have left the team.</p>
          <lc-search-input ariaLabel="Members" placeholder="Find people" />
        </div>
        <div class="setting">
          <p><strong>Colour of the project</strong>Marks the project in the calendar, on its cards and in every chart, for all members of the workspace.</p>
          <lc-color-picker ariaLabel="Colour of the project" value="#4a7c59" [swatches]="[]" />
        </div>
        <div class="setting">
          <p><strong>Open tasks</strong>The list shows the tasks of every project and every member until somebody narrows it down with a filter.</p>
          <lc-filter-bar [filters]="filters" />
        </div>
        <div class="setting setting--row">
          <p><strong>Reply address</strong>Customers who answer a message write to this address. Leave it empty and the answers go to the project lead.</p>
          <lc-input ariaLabel="Reply address" type="email" placeholder="Email" />
        </div>
        <div class="setting setting--row">
          <p><strong>End of garden care</strong>The last visit of the season is planned before this day. Leave it empty and the visits go on all year.</p>
          <lc-datepicker ariaLabel="End of garden care" valueType="string" locale="en-GB" placeholder="Date" />
        </div>
        <table>
          <thead><tr><th scope="col">Task</th><th scope="col">Note</th></tr></thead>
          <tbody>
            <tr>
              <td>Order the raised beds: four of larch wood with a liner, on site before the crane arrives on Monday.</td>
              <td><lc-input ariaLabel="Note on the raised beds" placeholder="Add a note" /></td>
            </tr>
          </tbody>
        </table>
        <table>
          <thead><tr><th scope="col">Task</th><th scope="col">Due</th></tr></thead>
          <tbody>
            <tr>
              <td>Choose the lighting: path and accent lights on timers, low voltage, with a sample of each on site.</td>
              <td><lc-datepicker ariaLabel="Lighting due" valueType="string" locale="en-GB" placeholder="Date" /></td>
            </tr>
          </tbody>
        </table>
      </div>`,
  }),
};
