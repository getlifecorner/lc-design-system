import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { CheckboxComponent } from './checkbox.component';
import { CheckboxGroupComponent } from './checkbox-group.component';

const meta: Meta<CheckboxComponent> = {
  title: 'Form/Checkbox',
  component: CheckboxComponent,
  parameters: {
    docs: {
      description: {
        component: `
The Checkbox component handles boolean toggle inputs with labels.
Supports validation, help text, and indeterminate state.

Use for a choice in a form that is applied on submit (consent, terms). A setting that takes effect at once is \`lc-switch\`.

**Key Features:**
- Label with optional help text
- Error state with message
- Required field marker
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too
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
    invalid: {
      control: 'boolean',
      description: 'Since 4.0: marks the field invalid without a message (error border, `aria-invalid="true"`), set by the form',
      table: { defaultValue: { summary: 'false' } },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Size of the box and label: `xs` 16 px, `sm` 18 px, `md` 20 px or `lg` 24 px. `lg` rows are 44 px high',
      table: { defaultValue: { summary: 'md' } },
    },
    label: { control: 'text', description: 'Checkbox label', table: { defaultValue: { summary: "''" } } },
    helperText: {
      control: 'text',
      description: 'Helper text shown below the label. Since 4.0 an error text replaces it',
      table: { defaultValue: { summary: 'undefined' } },
    },
    error: {
      control: 'text',
      description:
        'Since 4.0: error text below the checkbox, in place of the helper text. It marks the box invalid (error border, `aria-invalid="true"`); for the state without a text use `invalid`. A set `error` wins over the message of a bound form',
      table: { defaultValue: { summary: 'undefined' } },
    },
    checked: { control: 'boolean', description: 'Checked state (two-way bindable via [(checked)])', table: { defaultValue: { summary: 'false' } } },
    indeterminate: { control: 'boolean', description: 'Partially-checked state, cleared on the next toggle', table: { defaultValue: { summary: 'false' } } },
    disabled: { control: 'boolean', description: 'Disables the checkbox', table: { defaultValue: { summary: 'false' } } },
    readonly: {
      control: 'boolean',
      description:
        'Read-only (since 3.42): the value at full contrast, focusable, `aria-readonly="true"`; click and Space change nothing. `disabled` wins',
      table: { defaultValue: { summary: 'false' } },
    },
    required: { control: 'boolean', description: 'Marks as required', table: { defaultValue: { summary: 'false' } } },
    value: {
      control: 'text',
      description: 'The value this checkbox adds to its `lc-checkbox-group`’s value while checked; no effect without a group',
      table: { defaultValue: { summary: "''" } },
    },
    controlled: {
      control: 'boolean',
      description:
        'The checkbox shows `checked` (and `indeterminate`) alone (since 4.2): when the page keeps or writes back the old value after `checkedChange`, the old choice shows again. In a form it always follows the form. No effect inside an `lc-checkbox-group`, where the group decides. Shown in *Controlled*',
      table: { defaultValue: { summary: 'false' } },
    },
  },
};

export default meta;
type Story = StoryObj<CheckboxComponent>;

export const Default: Story = {
  args: { label: 'I agree to the terms and conditions' },
};

export const WithHelpText: Story = {
  args: { label: 'Subscribe to newsletter', helperText: 'Get weekly updates about new features and design tips.' },
};

export const WithError: Story = {
  parameters: {
    docs: { description: { story: 'Error state when the checkbox is required but not checked.' } },
  },
  args: { label: 'I agree to the privacy policy', error: 'You must accept the privacy policy to continue.' },
};

export const Required: Story = {
  args: { label: 'Terms of Service', required: true, helperText: 'Required to create an account.' },
};

export const Disabled: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <lc-checkbox label="This option is currently unavailable" [disabled]="true"></lc-checkbox>
        <lc-checkbox label="Locked in the on state" [disabled]="true" [checked]="true"></lc-checkbox>
      </div>`,
  }),
};

export const Readonly: Story = {
  name: 'Read-only',
  parameters: {
    docs: {
      description: {
        story:
          'A value the person may see but not change (since 3.42): the box keeps full contrast (muted box, field border 3.94:1 or more, check in the text colour), stays in the tab order and has `aria-readonly="true"`; click and Space change nothing.',
      },
    },
  },
  args: { label: 'Approval required', readonly: true, checked: true },
};

export const ReadonlyAndDisabled: Story = {
  name: 'Read-only and Disabled (DE)',
  parameters: {
    controls: { include: ['size'] },
    docs: {
      description: {
        story:
          'Editable, read-only and disabled side by side, each off, on and partially checked (since 3.42). A disabled checked box keeps its fill (the check is 3.63:1 in light, was 1.02:1); read-only is not dimmed.',
      },
    },
  },
  args: { size: 'md' },
  render: (args) => ({
    moduleMetadata: { imports: [CheckboxGroupComponent, CheckboxComponent] },
    props: { size: args.size ?? 'md' },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-checkbox-group legend="Editable" orientation="horizontal" [size]="size">
          <lc-checkbox label="aus"></lc-checkbox>
          <lc-checkbox label="an" [checked]="true"></lc-checkbox>
          <lc-checkbox label="teilweise" [indeterminate]="true"></lc-checkbox>
        </lc-checkbox-group>
        <lc-checkbox-group legend="Read-only" orientation="horizontal" [size]="size">
          <lc-checkbox label="aus" [readonly]="true"></lc-checkbox>
          <lc-checkbox label="an" [readonly]="true" [checked]="true"></lc-checkbox>
          <lc-checkbox label="teilweise" [readonly]="true" [indeterminate]="true"></lc-checkbox>
        </lc-checkbox-group>
        <lc-checkbox-group legend="Disabled" orientation="horizontal" [size]="size">
          <lc-checkbox label="aus" [disabled]="true"></lc-checkbox>
          <lc-checkbox label="an" [disabled]="true" [checked]="true"></lc-checkbox>
          <lc-checkbox label="teilweise" [disabled]="true" [indeterminate]="true"></lc-checkbox>
        </lc-checkbox-group>
      </div>`,
  }),
};

export const SizesWithHelpText: Story = {
  name: 'Sizes with Help Text',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Help and error text start under the label text in every size (since 3.42, x = box + gap, 24 / 26 / 28 / 32 px). An `lg` row is a 44 px touch target, alone as in a group; xs, sm and md are dense rows.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <lc-checkbox size="xs" label="Extra small" helperText="Help text under the label"></lc-checkbox>
        <lc-checkbox size="sm" label="Small" helperText="Help text under the label"></lc-checkbox>
        <lc-checkbox size="md" label="Medium" helperText="Help text under the label"></lc-checkbox>
        <lc-checkbox size="lg" label="Large" helperText="Help text under the label"></lc-checkbox>
        <lc-checkbox size="md" label="Medium with error" error="This box must be checked."></lc-checkbox>
      </div>`,
  }),
};

export const LongLabelDe: Story = {
  name: 'Long Label (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'A long label takes as many lines as it needs. Since 4.1 a single word that is wider than its place at enlarged text (from 125 %) gets a hyphen in the page’s `lang`, in the label, the helper text and the error text; before, it ran out of the page.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 12px; max-width: 20rem">
        <lc-checkbox label="Wöchentliche Zusammenfassung der Baustellenberichte" helperText="Freitags, mit den Dachbegrünungsterminen der nächsten Woche." [checked]="true" />
        <lc-checkbox label="Benachrichtigungen" />
        <lc-checkbox label="Ich akzeptiere die Nutzungsbedingungen" error="Bitte bestätige die Nutzungsbedingungen." />
      </div>`,
  }),
};

export const Indeterminate: Story = {
  parameters: {
    docs: { description: { story: 'Partially selected parent checkbox; the state clears on the next user toggle.' } },
  },
  args: { label: 'Select all', indeterminate: true },
};

export const CheckboxGroup: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Multiple checkboxes for a multi-select, in an `lc-checkbox-group` (since 3.41): a `<fieldset>` named by its legend. Each checkbox keeps its own help text. See Form/Checkbox Group for errors, `required`, sizes and the array value.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [CheckboxGroupComponent, CheckboxComponent] },
    template: `
      <lc-checkbox-group legend="Notification preferences">
        <lc-checkbox label="Email notifications" helperText="Receive updates via email"></lc-checkbox>
        <lc-checkbox label="Push notifications" helperText="Browser push notifications"></lc-checkbox>
        <lc-checkbox label="SMS alerts" helperText="Text messages for urgent items"></lc-checkbox>
        <lc-checkbox label="Weekly digest" helperText="Summary of activity every Monday"></lc-checkbox>
      </lc-checkbox-group>`,
  }),
};

export const ConsentForm: Story = {
  parameters: {
    docs: { description: { story: 'Real-world pattern: consent checkboxes in a signup flow.' } },
  },
  render: () => ({
    moduleMetadata: { imports: [CardComponent] },
    template: `
      <lc-card title="Create your account" style="max-width: 400px;">
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <lc-input label="Email" type="email" placeholder="you@example.com" [required]="true"></lc-input>
          <lc-password-input label="Password" placeholder="••••••••" [required]="true"></lc-password-input>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <lc-checkbox label="I agree to the terms of service" [required]="true"></lc-checkbox>
            <lc-checkbox label="I want to receive product updates" helperText="Optional. You can unsubscribe anytime."></lc-checkbox>
          </div>
          <lc-button variant="primary" [fullWidth]="true">Create account</lc-button>
        </div>
      </lc-card>`,
  }),
};

/** Signal Forms: `[formField]` binds the value and `required`; the message shows once the user has left the field. */
@Component({
  selector: 'lc-story-checkbox-signal-form',
  imports: [CheckboxComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 12px; max-width: 420px">
      <lc-checkbox label="I accept the terms of service" [formField]="f.accepted" />
      <lc-checkbox label="I want product updates" helperText="Optional. You can unsubscribe anytime." [formField]="f.updates" />
      <p style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2)">Accepted: {{ model().accepted ? 'yes' : 'no' }}</p>
    </div>
  `,
})
class CheckboxSignalFormStoryComponent {
  readonly model = signal({ accepted: false, updates: false });
  readonly f = form(this.model, (p) => {
    required(p.accepted, { message: 'Accept the terms to continue' });
  });
}

export const SignalForm: Story = {
  name: 'Signal Form',
  decorators: [moduleMetadata({ imports: [CheckboxSignalFormStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: `lc-checkbox` implements the Signal Forms checkbox control. The schema sets `required`, the field shows the message after the user has left it, and `[formControl]` and `[(ngModel)]` work on the same component.',
      },
    },
  },
  render: () => ({ template: '<lc-story-checkbox-signal-form />' }),
};

/** The page refuses the release as long as the delivery is missing. */
@Component({
  selector: 'lc-story-checkbox-controlled',
  imports: [CheckboxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-checkbox label="Release the order" [controlled]="true" [checked]="released()" [error]="error()" (checkedChange)="release()" />
    <p style="margin: 16px 0 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2)">Order: {{ released() ? 'released' : 'on hold' }}</p>
  `,
})
class CheckboxControlledStoryComponent {
  readonly released = signal(false);
  readonly error = signal('');

  /** The answer of the page: it says why, and `released` stays as it is. */
  release(): void {
    this.error.set('The delivery is missing. The order is released once it has arrived.');
  }
}

export const Controlled: Story = {
  decorators: [moduleMetadata({ imports: [CheckboxControlledStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: a page that can refuse a choice sets `[controlled]="true"`. The delivery is missing, so the page answers `checkedChange` with an `error` and keeps its value, and the box is empty again. Every click emits one `checkedChange`.',
      },
      source: {
        code: `<lc-checkbox label="Release the order" [controlled]="true"
             [checked]="released()" [error]="error()" (checkedChange)="release()" />

// release(): the delivery is missing, so set the error and keep the value.`,
      },
    },
  },
  render: () => ({ template: '<lc-story-checkbox-controlled />' }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole('checkbox', { name: 'Release the order' });
    await userEvent.click(box);
    await waitFor(() => expect(canvas.getByRole('alert')).toHaveTextContent('The delivery is missing.'));
    await expect(box).not.toBeChecked();
  },
};
