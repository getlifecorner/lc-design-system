import type { Meta, StoryObj } from '@storybook/angular';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { EmailInputComponent } from './email-input.component';

/**
 * A specialized input for email addresses with built-in validation.
 * Validates email format on input or blur and provides clear error feedback.
 * Supports all standard input states (disabled, readonly, required, error).
 */
const meta: Meta<EmailInputComponent> = {
  title: 'Form/Email Input',
  component: EmailInputComponent,
  argTypes: {
    label: { description: 'Label text above the input', table: { defaultValue: { summary: 'Email' } } },
    placeholder: { description: 'Placeholder text (default: "you@example.com")', table: { defaultValue: { summary: 'you@example.com' } } },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Controls input height and font size',
      table: { defaultValue: { summary: 'md' } },
    },
    validateOnInput: { description: 'Validates as the user types (vs on blur)', table: { defaultValue: { summary: 'false' } } },
    error: { description: 'Custom error message to display', table: { defaultValue: { summary: 'undefined' } } },
    invalid: {
      control: 'boolean',
      description:
        'Since 3.42: marks the field invalid without a message (error border, `aria-invalid="true"`, `aria-describedby` unchanged), for a form that lists its errors once in a summary that names the field. A set `error` implies it',
      table: { defaultValue: { summary: 'false' } },
    },
    helperText: { description: 'Help text shown below the input', table: { defaultValue: { summary: 'undefined' } } },
    disabled: { description: 'Prevents interaction', table: { defaultValue: { summary: 'false' } } },
    readonly: { description: 'Allows copying but not editing', table: { defaultValue: { summary: 'false' } } },
    required: { description: 'Marks the field as required', table: { defaultValue: { summary: 'false' } } },
    showRequiredIndicator: {
      control: 'boolean',
      description: 'Shows the `*` of a required field; `false` keeps the required semantics without it',
      table: { defaultValue: { summary: 'true' } },
    },
    showIcon: {
      control: 'boolean',
      description: 'Shows the leading mail icon; `false` gives long addresses about 40 px more room',
      table: { defaultValue: { summary: 'true' } },
    },
    readonlyWrap: {
      control: 'boolean',
      description: 'While `readonly`: the address wraps instead of being clipped (a hidden native input keeps value, name and autocomplete)',
      table: { defaultValue: { summary: 'false' } },
    },
    autocomplete: {
      control: 'text',
      description:
        'Native `autocomplete`: `email` (registration), `username` (sign-in name), `username webauthn` (sign-in, passkeys offered in the field). Unset = no attribute',
      table: { defaultValue: { summary: 'undefined' } },
    },
    name: { control: 'text', description: 'Native `name` of the inner input. Unset = no attribute', table: { defaultValue: { summary: 'undefined' } } },
    autocapitalize: {
      control: 'select',
      options: [undefined, 'off', 'none', 'on', 'sentences', 'words', 'characters'],
      description: 'Native `autocapitalize`. Unset = no attribute',
      table: { defaultValue: { summary: 'undefined' } },
    },
    spellcheck: { control: 'select', options: [undefined, true, false], description: 'Native `spellcheck`. Unset = no attribute', table: { defaultValue: { summary: 'undefined' } } },
    enterkeyhint: {
      control: 'select',
      options: [undefined, 'enter', 'done', 'go', 'next', 'previous', 'search', 'send'],
      description: 'Native `enterkeyhint` (label of the on-screen Enter key). Unset = no attribute',
      table: { defaultValue: { summary: 'undefined' } },
    },
    ariaLabel: { control: 'text', description: 'Accessible name if different from the label', table: { defaultValue: { summary: 'undefined' } } },
    requiredMessage: {
      control: 'text',
      description: 'Error for an empty required field',
      table: { defaultValue: { summary: 'Email address is required' } },
    },
    invalidMessage: {
      control: 'text',
      description: 'Error for a malformed address',
      table: { defaultValue: { summary: 'Please enter a valid email address' } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
An address field that checks itself and brings its messages. Use \`lc-input type="email"\` when your form validates.

**Key Features:**
- The address rules of Angular's \`Validators.email\` (since 4.0): length limits and dot rules, so \`a..b@example.com\` is refused
- Validation on blur, or as the user types with \`validateOnInput\`
- Valid/invalid visual indicators
- Size presets (xs, sm, md, lg)
- Helper text and error message display
- Disabled and readonly states; read-only addresses can wrap (\`readonlyWrap\`)
- Optional leading mail icon (\`showIcon\`)
- Autofill: \`autocomplete\` — \`username webauthn\` on a sign-in form lets the browser offer
  passkeys right in this field; \`email\` for registration; \`username\` on a password page
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<EmailInputComponent>;

export const Default: Story = {
  args: { label: 'Email Address', placeholder: 'you@example.com', size: 'md' },
};

export const InvalidWithoutMessage: Story = {
  name: 'Invalid Without Message',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.42: `invalid` gives the error border and `aria-invalid="true"` without a message; a summary elsewhere on the form names the field (see Form/Input *Invalid Without Message (DE)*).',
      },
    },
  },
  args: { label: 'Email Address', placeholder: 'you@example.com', size: 'md', required: true, invalid: true },
};

export const WithHelperText: Story = {
  name: 'With Helper Text',
  args: { label: 'Email', placeholder: 'you@example.com', size: 'md', helperText: 'We\'ll never share your email with third parties.' },
};

export const WithValidation: Story = {
  name: 'Live Validation',
  args: { label: 'Email', placeholder: 'you@example.com', size: 'md', validateOnInput: true, helperText: 'Validation runs as you type' },
};

export const WithError: Story = {
  name: 'Error State',
  args: { label: 'Email', placeholder: 'you@example.com', size: 'md', error: 'Please enter a valid email address' },
};

export const Required: Story = {
  args: { label: 'Work Email', placeholder: 'name@company.com', size: 'md', required: true },
};

export const Disabled: Story = {
  args: { label: 'Email', placeholder: 'you@example.com', size: 'md', disabled: true },
};

export const Readonly: Story = {
  args: { label: 'Account Email', size: 'md', readonly: true },
};

export const Sizes: Story = {
  name: 'Size Comparison',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 360px;">
        <lc-email-input label="XS" placeholder="xs size" size="xs"></lc-email-input>
        <lc-email-input label="SM" placeholder="sm size" size="sm"></lc-email-input>
        <lc-email-input label="MD (default)" placeholder="md size" size="md"></lc-email-input>
        <lc-email-input label="LG" placeholder="lg size" size="lg"></lc-email-input>
      </div>`,
  }),
};

export const InviteForm: Story = {
  name: 'Team Invite (Composition)',
  render: () => ({
    template: `
      <div style="max-width: 400px;">
        <h4 style="margin: 0 0 4px; font-weight: 600;">Invite Team Members</h4>
        <p style="margin: 0 0 16px; font-size: 13px; color: var(--lc-ink-2);">Send invitations to join your workspace.</p>
        <div style="display: flex; flex-direction: column; gap: 12px;">
          <lc-email-input label="Email 1" placeholder="colleague@company.com" [required]="true" [validateOnInput]="true"></lc-email-input>
          <lc-email-input label="Email 2" placeholder="colleague@company.com" [validateOnInput]="true"></lc-email-input>
          <lc-email-input label="Email 3" placeholder="colleague@company.com" [validateOnInput]="true"></lc-email-input>
        </div>
        <div style="margin-top: 16px;">
          <lc-button variant="primary">Send Invitations</lc-button>
        </div>
      </div>`,
  }),
};

/** Sign-in: password managers fill the address, the browser offers passkeys in the field (conditional UI). */
export const SignInWithPasskeyAutofill: Story = {
  name: 'Sign-in with Passkey Autofill',
  args: {
    label: 'Email address',
    placeholder: '',
    size: 'lg',
    showIcon: false,
    autocomplete: 'username webauthn',
    name: 'email',
    autocapitalize: 'off',
    spellcheck: false,
    enterkeyhint: 'next',
  },
};

/** Password page: the address typed earlier, read-only, wrapping, and named `username` for password managers. */
export const ReadonlyAddressThatWraps: Story = {
  name: 'Read-only Address that Wraps',
  render: () => ({
    moduleMetadata: { imports: [EmailInputComponent, ReactiveFormsModule] },
    // Not `address`: a story prop of that name would replace the component's own signal.
    props: { control: new FormControl('marlene-wilhelmine.lindqvist-abendroth@example.com') },
    template: `
      <div style="max-width: 312px">
        <lc-email-input label="Email address" size="lg" [readonly]="true" [readonlyWrap]="true" [showIcon]="false"
                        autocomplete="username" name="username" [formControl]="control"></lc-email-input>
      </div>`,
  }),
};
