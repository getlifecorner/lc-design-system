import type { Meta, StoryObj } from '@storybook/angular';
import { StepperComponent } from './stepper.component';

const meta: Meta<StepperComponent> = {
  title: 'Navigation/Stepper',
  component: StepperComponent,
  parameters: {
    docs: {
      description: {
        component: `
The Stepper component guides users through multi-step processes.
Use it for onboarding flows, checkout, wizards, and form sequences.

Use for steps the reader moves between with an active step; nodes that each carry a status and are only read are \`lc-pipeline\`.

**Key Features:**
- Horizontal and vertical orientation
- Step labels with optional descriptions
- Active step highlighting
- Optional steps indicator
- Complete/current/pending states
        `,
      },
    },
  },
  argTypes: {
    steps: {
      control: 'object',
      description: 'The steps: `{ label, description?, optional? }`',
      table: { defaultValue: { summary: '[]' } },
    },
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      description: 'Layout: `horizontal` (circles in a row; below 36rem a compact line with thin segments) or `vertical` (a list)',
      table: { defaultValue: { summary: 'horizontal' } },
    },
    activeStep: {
      control: 'number',
      description: 'Zero-based index of the current step',
      table: { defaultValue: { summary: '0' } },
    },
    linear: {
      control: 'boolean',
      description:
        'Whether the user can reach only the complete steps and the current one. With `false`, every step can be clicked, including later ones.',
      table: { defaultValue: { summary: 'true' } },
    },
    progressLabel: {
      control: 'text',
      description: 'The compact line on phones, below 36rem of the stepper\'s width: `{n}` (current step), `{m}` (step count); the current label follows it, its description stands below. Since 4.0',
      table: { defaultValue: { summary: 'Step {n} of {m}' } },
    },
    stepAriaLabel: {
      control: 'text',
      description:
        "Accessible name template of a step button (`{n}`, `{m}`, `{label}`); the step's description and `optionalLabel` follow it. Keep `{label}` last, so the name contains the visible text.",
      table: { defaultValue: { summary: 'Step {n} of {m}: {label}' } },
    },
    optionalLabel: {
      control: 'text',
      description: "Text shown under optional steps; it also ends the step's accessible name.",
      table: { defaultValue: { summary: 'Optional' } },
    },
  },
};

export default meta;
type Story = StoryObj<StepperComponent>;

export const Default: Story = {
  args: {
    steps: [
      { label: 'Account', description: 'Create your account' },
      { label: 'Profile', description: 'Set up your profile' },
      { label: 'Review', description: 'Review and confirm' },
    ],
    activeStep: 1,
    orientation: 'horizontal',
  },
};

export const AtFirstStep: Story = {
  args: {
    steps: [
      { label: 'Select Plan', description: 'Choose your subscription' },
      { label: 'Payment', description: 'Add payment method' },
      { label: 'Confirmation', description: 'Review your order' },
    ],
    activeStep: 0,
  },
};

export const AtLastStep: Story = {
  args: {
    steps: [
      { label: 'Details', description: 'Enter your info' },
      { label: 'Address', description: 'Shipping address' },
      { label: 'Payment', description: 'Payment method' },
      { label: 'Confirm', description: 'Place order' },
    ],
    activeStep: 3,
  },
};

export const Vertical: Story = {
  parameters: {
    docs: { description: { story: 'Vertical orientation for sidebar step indicators or mobile layouts.' } },
  },
  args: {
    steps: [
      { label: 'Personal Info', description: 'Name and contact details' },
      { label: 'Work Experience', description: 'Employment history' },
      { label: 'Education', description: 'Academic background' },
      { label: 'Skills', description: 'Technical skills and certifications' },
      { label: 'Submit', description: 'Review and submit application' },
    ],
    activeStep: 2,
    orientation: 'vertical',
  },
};

export const WithOptionalStep: Story = {
  parameters: {
    docs: { description: { story: 'Optional steps can be skipped by the user.' } },
  },
  args: {
    steps: [
      { label: 'Basic Info' },
      { label: 'Photo Upload', optional: true },
      { label: 'Preferences' },
      { label: 'Done' },
    ],
    activeStep: 1,
  },
};

export const Localized: Story = {
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'German step names with a long description: the name is the filled `stepAriaLabel`, then the description and `optionalLabel`, so it contains the visible text once.',
      },
    },
  },
  args: {
    steps: [
      { label: 'Konto' },
      { label: 'Persönliche Angaben', description: 'Bitte geben Sie Ihre vollständige Anschrift ein' },
      { label: 'Zahlungsmethode', optional: true },
      { label: 'Bestätigung' },
    ],
    activeStep: 1,
    orientation: 'vertical',
    stepAriaLabel: 'Schritt {n} von {m}: {label}',
  },
};

export const NarrowContainer: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65 a horizontal stepper follows its own width. In this 320 px box (below 36rem) it is compact since 4.0: the line "Step 2 of 3 · Team", its description and one thin segment per step; the steps stay buttons with their names. From 36rem the circles and labels stand in a row.',
      },
    },
  },
  render: () => ({
    props: {
      steps: [
        { label: 'Scope', description: 'What the project covers' },
        { label: 'Team', description: 'Who works on it' },
        { label: 'Review', description: 'Check and create' },
      ],
    },
    template: `
      <div style="inline-size: 320px; max-inline-size: 100%;">
        <lc-stepper [steps]="steps" [activeStep]="1"></lc-stepper>
      </div>
    `,
  }),
};

export const HorizontalDe: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'German steps, horizontal: from 36rem the circles stand in a row with their titles beside them; below 36rem the compact form shows the German progress line and thin segments. Since 4.3 a long word gets a hyphen while the row is crowded (up to 808 px of its own width), and the lines between the steps give way first; before, „Projektbeteiligte“ and „Zusammenfassung“ broke inside a syllable. Wider rows are as before.',
      },
    },
  },
  render: () => ({
    props: {
      steps: [
        { label: 'Umfang', description: 'Was das Projekt umfasst' },
        { label: 'Projektbeteiligte', description: 'Wer mitarbeitet', optional: true },
        { label: 'Kostenstelle' },
        { label: 'Zusammenfassung', description: 'Prüfen und anlegen' },
      ],
    },
    template: `
      <div lang="de">
        <lc-stepper
          [steps]="steps"
          [activeStep]="1"
          stepAriaLabel="Schritt {n} von {m}: {label}"
          progressLabel="Schritt {n} von {m}"
          optionalLabel="Optional"
        ></lc-stepper>
      </div>
    `,
  }),
};

/** Since 4.2: the compact form shows the description of the current step. */
export const CompactLineDe: Story = {
  name: 'Compact Line (German)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.2 the compact form (below 36rem of the stepper\'s width, here a box of 328 px) shows the description of the current step under its label, so the text is there on a phone and at 400 % zoom too. A step without a description has the one line. The other steps keep theirs in the names of their buttons.',
      },
    },
  },
  render: () => ({
    props: {
      steps: [
        { label: 'Umfang', description: 'Was das Projekt umfasst' },
        { label: 'Freigabe', description: 'Wartet auf die Kostenstellenverantwortlichen' },
        { label: 'Kostenstelle' },
        { label: 'Zusammenfassung', description: 'Prüfen und anlegen' },
      ],
    },
    template: `
      <div lang="de" style="inline-size: 328px; max-inline-size: 100%;">
        <lc-stepper
          [steps]="steps"
          [activeStep]="1"
          stepAriaLabel="Schritt {n} von {m}: {label}"
          progressLabel="Schritt {n} von {m}"
        ></lc-stepper>
      </div>
    `,
  }),
};

/** Since 4.2: two steppers in equal columns, and one in a place without a width of its own. */
export const InColumnsDe: Story = {
  name: 'In Columns (German)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.2 a horizontal stepper gets as narrow as its column, so two beside each other keep their columns equal; before, each pushed the page aside until it had 576 px. The third stands in a place without a width of its own and still takes 576 px (on a phone the width of the window without 80 px). Beside a long text a stepper keeps at least 96 px.',
      },
    },
  },
  render: () => ({
    props: {
      roof: [
        { label: 'Umfang', description: 'Was das Projekt umfasst' },
        { label: 'Beteiligte', description: 'Wer am Projekt mitwirkt' },
        { label: 'Freigabe', description: 'Prüfen und anlegen' },
      ],
      care: [
        { label: 'Ortstermin' },
        { label: 'Bepflanzung', description: 'Pflanzliste und Bewässerung' },
        { label: 'Pflege', description: 'Nach festem Plan' },
      ],
    },
    template: `
      <div lang="de" style="display: grid; gap: 16px;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div style="padding: 16px; background: var(--lc-surface); border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card);">
            <lc-stepper [steps]="roof" [activeStep]="1" stepAriaLabel="Schritt {n} von {m}: {label}" progressLabel="Schritt {n} von {m}"></lc-stepper>
          </div>
          <div style="padding: 16px; background: var(--lc-surface); border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card);">
            <lc-stepper [steps]="care" [activeStep]="1" stepAriaLabel="Schritt {n} von {m}: {label}" progressLabel="Schritt {n} von {m}"></lc-stepper>
          </div>
        </div>
        <div style="justify-self: center;">
          <lc-stepper [steps]="roof" [activeStep]="2" stepAriaLabel="Schritt {n} von {m}: {label}" progressLabel="Schritt {n} von {m}"></lc-stepper>
        </div>
      </div>
    `,
  }),
};

/** Since 4.3: a crowded row with long words that begin with a capital. */
export const LongWordsInTheRow: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'English words with a capital, in a row of 608 to 820 px: since 4.3 „Responsibilities“ and „Collaborators“ get a hyphen instead of breaking anywhere. The first word of a label is hyphenated in Chromium too.',
      },
    },
  },
  render: () => ({
    props: {
      steps: [
        { label: 'Scope', description: 'What the project includes' },
        { label: 'Collaborators', description: 'Who takes part', optional: true },
        { label: 'Responsibilities', description: 'Who signs off' },
        { label: 'Documentation', description: 'Check and create' },
      ],
    },
    template: `<div lang="en"><lc-stepper [steps]="steps" [activeStep]="1"></lc-stepper></div>`,
  }),
};

/** Since 4.3: two vertical steppers beside each other keep to the page at 200 % text. */
export const VerticalInColumnsDe: Story = {
  name: 'Vertical in Columns (German)',
  parameters: {
    docs: {
      description: {
        story:
          'Two vertical steppers in equal columns. With text at 200 % they pushed a page of 360 px 156 px aside; since 4.3 each gets as narrow as its column, down to 96 px. A label with less than 4rem beside its circle stands below it. Words break at a hyphen, or inside where none fits, and only with enlarged text. At normal text nothing changes.',
      },
    },
  },
  render: () => ({
    props: {
      roof: [
        { label: 'Umfang', description: 'Was das Projekt umfasst' },
        { label: 'Beteiligte', description: 'Wer am Projekt mitwirkt' },
        { label: 'Freigabe', description: 'Prüfen und anlegen' },
      ],
      care: [
        { label: 'Ortstermin' },
        { label: 'Bepflanzung', description: 'Pflanzliste und Bewässerung' },
        { label: 'Pflege', description: 'Nach festem Plan' },
      ],
    },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; max-inline-size: 640px;">
        <div style="padding: 16px; background: var(--lc-surface); border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card);">
          <lc-stepper orientation="vertical" [steps]="roof" [activeStep]="1" stepAriaLabel="Schritt {n} von {m}: {label}"></lc-stepper>
        </div>
        <div style="padding: 16px; background: var(--lc-surface); border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card);">
          <lc-stepper orientation="vertical" [steps]="care" [activeStep]="1" stepAriaLabel="Schritt {n} von {m}: {label}"></lc-stepper>
        </div>
      </div>
    `,
  }),
};

export const CheckoutFlow: Story = {
  parameters: {
    docs: { description: { story: 'Real-world example: stepper combined with form content for a checkout flow.' } },
  },
  render: () => ({
    template: `
      <div style="max-width: 600px;">
        <lc-stepper
          [steps]="[
            { label: 'Cart', description: '3 items' },
            { label: 'Shipping', description: 'Delivery address' },
            { label: 'Payment', description: 'Card details' },
            { label: 'Confirm', description: 'Place order' }
          ]"
          [activeStep]="1"
        ></lc-stepper>
        <div style="margin-top: 24px; padding: 20px; background: var(--lc-surface); border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card);">
          <h3 style="margin: 0 0 16px; font-size: 16px; font-weight: 600;">Shipping Address</h3>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
              <lc-input label="First Name" value="Clara"></lc-input>
              <lc-input label="Last Name" value="Bennett"></lc-input>
            </div>
            <lc-input label="Street Address"></lc-input>
            <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 12px;">
              <lc-input label="ZIP"></lc-input>
              <lc-input label="City"></lc-input>
            </div>
          </div>
          <div style="display: flex; gap: 8px; justify-content: flex-end; margin-top: 20px;">
            <lc-button variant="outline">Back to Cart</lc-button>
            <lc-button variant="primary">Continue to Payment</lc-button>
          </div>
        </div>
      </div>`,
  }),
};
