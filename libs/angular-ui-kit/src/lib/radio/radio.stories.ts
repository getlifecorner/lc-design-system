import type { Meta, StoryObj } from '@storybook/angular';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { RadioComponent } from './radio.component';

/**
 * Radio buttons allow users to select exactly one option from a group.
 * Always use at least 2 radios together with the same `name` attribute.
 * Supports labels, help text, error states, and multiple sizes.
 */
const meta: Meta<RadioComponent> = {
  title: 'Form/Radio',
  component: RadioComponent,
  argTypes: {
    label: { description: 'Display text next to the radio button', table: { defaultValue: { summary: "''" } } },
    name: { description: 'Groups radios together — only one in a group can be selected', table: { defaultValue: { summary: "''" } } },
    value: { description: 'The value submitted when this radio is selected', table: { defaultValue: { summary: "''" } } },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Size of the circle and label: `xs` 16 px, `sm` 18 px, `md` 20 px or `lg` 24 px. `lg` rows are 44 px high',
      table: { defaultValue: { summary: 'md' } },
    },
    helperText: {
      description: 'Additional context displayed below the label. Since 4.0 an error text replaces it',
      table: { defaultValue: { summary: 'undefined' } },
    },
    error: {
      description:
        'Since 4.0: error text below the radio, in place of the helper text. It marks the radio invalid (`aria-invalid="true"`); for the state without a text use `invalid`. Inside a group the group\'s error marks it too',
      table: { defaultValue: { summary: 'undefined' } },
    },
    invalid: {
      control: 'boolean',
      description:
        'Since 4.0: marks the radio invalid without a text (`aria-invalid="true"`), the helper text stays. Inside a group the group\'s `invalid` marks it too',
      table: { defaultValue: { summary: 'false' } },
    },
    required: { description: 'Marks the field as required', table: { defaultValue: { summary: 'false' } } },
    disabled: { control: 'boolean', description: 'Prevents interaction', table: { defaultValue: { summary: 'false' } } },
    checked: { control: 'boolean', description: 'Checked state (two-way bindable via [(checked)])', table: { defaultValue: { summary: 'false' } } },
  },

  parameters: {
    docs: {
      description: {
        component: `
Radio button component for single-option selection within a group.

**Key Features:**
- Single selection within a named radio group
- Four sizes (xs, sm, md, lg)
- Validation error display with error message
- Help text support
- Full accessibility with ARIA attributes
- Forms: put \`[formField]\`, \`[formControl]\` or \`[(ngModel)]\` on the \`lc-radio-group\`, not on a radio (since 4.0)
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<RadioComponent>;

export const Default: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <lc-radio name="fruit" value="apple" label="Apple"></lc-radio>
        <lc-radio name="fruit" value="banana" label="Banana"></lc-radio>
        <lc-radio name="fruit" value="cherry" label="Cherry"></lc-radio>
      </div>`,
  }),
};

export const WithHelpText: Story = {
  name: 'With Help Text',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <lc-radio name="plan" value="starter" label="Starter" helperText="Free forever, up to 3 projects"></lc-radio>
        <lc-radio name="plan" value="pro" label="Professional" helperText="$12/month, unlimited projects and team members"></lc-radio>
        <lc-radio name="plan" value="enterprise" label="Enterprise" helperText="Custom pricing, dedicated support and SLA"></lc-radio>
      </div>`,
  }),
};

export const WithError: Story = {
  name: 'Error State',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <lc-radio name="terms" value="agree" label="I agree to the terms" error="You must accept the terms to continue"></lc-radio>
      </div>`,
  }),
};

export const InvalidWithoutText: Story = {
  name: 'Invalid State',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <lc-radio name="terms-bare" value="agree" label="I agree to the terms" helperText="Required to create an account." [invalid]="true"></lc-radio>
      </div>`,
  }),
};

export const Disabled: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <lc-radio name="locked" value="a" label="Available option"></lc-radio>
        <lc-radio name="locked" value="b" label="Disabled option" [disabled]="true"></lc-radio>
        <lc-radio name="locked" value="c" label="Another available option"></lc-radio>
      </div>`,
  }),
};

export const Sizes: Story = {
  name: 'Size Comparison',
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px 32px; align-items: flex-start;">
        <div style="display: flex; flex-direction: column; gap: 6px;">
          <span style="font-size: 11px; color: var(--lc-ink-2); font-weight: 500;">XS</span>
          <lc-radio name="size-xs" value="a" label="Extra small" size="xs"></lc-radio>
        </div>
        <div style="display: flex; flex-direction: column; gap: 6px;">
          <span style="font-size: 11px; color: var(--lc-ink-2); font-weight: 500;">SM</span>
          <lc-radio name="size-sm" value="a" label="Small" size="sm"></lc-radio>
        </div>
        <div style="display: flex; flex-direction: column; gap: 6px;">
          <span style="font-size: 11px; color: var(--lc-ink-2); font-weight: 500;">MD</span>
          <lc-radio name="size-md" value="a" label="Medium" size="md"></lc-radio>
        </div>
        <div style="display: flex; flex-direction: column; gap: 6px;">
          <span style="font-size: 11px; color: var(--lc-ink-2); font-weight: 500;">LG</span>
          <lc-radio name="size-lg" value="a" label="Large" size="lg"></lc-radio>
        </div>
      </div>`,
  }),
};

export const LongLabelDe: Story = {
  name: 'Long Label (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'As in `lc-checkbox`: since 4.1 a single word that is wider than its place at enlarged text (from 125 %) gets a hyphen in the page’s `lang`, in the label, the helper text and the error text.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 12px; max-width: 20rem">
        <lc-radio name="report" value="week" label="Wöchentliche Zusammenfassung der Baustellenberichte" helperText="Freitags, mit den Dachbegrünungsterminen der nächsten Woche." [checked]="true" />
        <lc-radio name="report" value="each" label="Einzelbenachrichtigungen" />
      </div>`,
  }),
};

export const ShippingMethod: Story = {
  name: 'Shipping Method (Composition)',
  render: () => ({
    moduleMetadata: { imports: [CardComponent] },
    template: `
      <fieldset style="border: none; padding: 0; margin: 0; max-width: 400px;">
        <legend style="font-size: var(--lc-text-sm); font-weight: var(--lc-font-weight-semibold); margin-bottom: var(--lc-space-2);">Shipping method</legend>
        <lc-card>
          <div style="display: flex; flex-direction: column; gap: var(--lc-space-3);">
            <lc-radio name="shipping" value="standard" label="Standard shipping" helperText="5–7 business days · Free"></lc-radio>
            <lc-radio name="shipping" value="express" label="Express shipping" helperText="2–3 business days · 9.99"></lc-radio>
            <lc-radio name="shipping" value="overnight" label="Overnight shipping" helperText="Next business day · 24.99"></lc-radio>
          </div>
        </lc-card>
      </fieldset>`,
  }),
};

export const PaymentMethod: Story = {
  name: 'Payment Method (Composition)',
  render: () => ({
    moduleMetadata: { imports: [CardComponent] },
    template: `
      <fieldset style="border: none; padding: 0; margin: 0; max-width: 400px;">
        <legend style="font-size: var(--lc-text-sm); font-weight: var(--lc-font-weight-semibold); margin-bottom: var(--lc-space-2);">Payment method</legend>
        <lc-card>
          <div style="display: flex; flex-direction: column; gap: var(--lc-space-3);">
            <lc-radio name="payment" value="card" label="Credit or debit card" helperText="All major card networks" [checked]="true"></lc-radio>
            <lc-radio name="payment" value="wallet" label="Digital wallet" helperText="Pay with your wallet balance"></lc-radio>
            <lc-radio name="payment" value="bank" label="Bank transfer" helperText="Direct bank transfer, 1–2 days"></lc-radio>
            <lc-radio name="payment" value="voucher" label="Voucher" [disabled]="true" helperText="Coming soon"></lc-radio>
          </div>
        </lc-card>
      </fieldset>`,
  }),
};
