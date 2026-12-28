import type { Meta, StoryObj } from '@storybook/angular';
import { FormControl as NgFormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { moduleMetadata } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { CheckboxComponent } from './checkbox.component';
import { CheckboxGroupComponent } from './checkbox-group.component';

const CHILDREN = `
        <lc-checkbox value="administration" label="Administration" />
        <lc-checkbox value="controlling" label="Controlling" />
        <lc-checkbox value="cfo" label="CFO" />`;

const meta: Meta<CheckboxGroupComponent> = {
  title: 'Form/Checkbox Group',
  component: CheckboxGroupComponent,
  parameters: {
    docs: {
      description: {
        component: `
\`lc-checkbox-group\`: a multiple choice, a group of \`lc-checkbox\`es named by its \`<legend>\`.
It has one help text below the legend and one error below the checkboxes, both linked by
\`aria-describedby\`; the error is announced once. The group passes its \`size\`,
\`disabled\` and invalid state to every checkbox inside and holds the \`value\`s of the checked
ones: \`[(value)]\` or a form control on the group (\`[formControl]\`, \`formControlName\`, \`ngModel\`).

Use when all options fit on screen and should be seen at once. A long list searched in a panel is \`lc-select\` with \`multiple\`.

\`\`\`html
<lc-checkbox-group legend="Roles" helperText="More than one role is possible." [required]="true"
                   requiredAriaLabel="required" [error]="rolesError" [(value)]="roles">
  <lc-checkbox value="administration" label="Administration" />
  <lc-checkbox value="controlling" label="Controlling" />
  <lc-checkbox value="cfo" label="CFO" />
</lc-checkbox-group>
\`\`\`

**Always set \`legend\`:** it is the group's name; hide it with \`legendHidden\`.

**Required stays on the group:** \`required\` puts \`*\` after the legend and adds
\`requiredAriaLabel\` to the group's name. The checkboxes stay optional, because a required
checkbox means "this box must be checked". Validate the value (e.g. \`Validators.required\`)
and set \`error\`. A checkbox's own \`required\` (e.g. "accept the terms") keeps its own \`*\`.

**Touch targets:** in a group, \`size="lg"\` rows are 44 px high, and below 1024 px every size is at least
44 px high. The whole row is the target. Rows sit 7 px apart (\`--lc-gap-sm\`, in the roomy density 10 px from 768 px).
A \`size\` bound on a checkbox wins over the group's.
        `,
      },
    },
  },
  argTypes: {
    legend: {
      control: 'text',
      description: 'The group’s question, rendered as the `<legend>` (its accessible name)',
      table: { defaultValue: { summary: "''" } },
    },
    legendHidden: {
      control: 'boolean',
      description: 'Hides the legend visually; screen readers still read it',
      table: { defaultValue: { summary: 'false' } },
    },
    legendMuted: {
      control: 'boolean',
      description:
        'Shows the legend in quiet ink and regular weight (since 4.1), for a group whose question already stands above it. It stays the group’s `<legend>`. Shown in *Muted Legend*',
      table: { defaultValue: { summary: 'false' } },
    },
    helperText: {
      control: 'text',
      description: 'Help for the whole group, below the legend; describes the group. Since 4.0 an error text replaces it',
      table: { defaultValue: { summary: 'undefined' } },
    },
    error: {
      control: 'text',
      description:
        'One error for the whole group, below the checkboxes: shown and announced once, describes the group and marks every checkbox invalid. Since 4.0 it replaces the helper text',
      table: { defaultValue: { summary: 'undefined' } },
    },
    required: {
      control: 'boolean',
      description: 'The group needs an answer: `*` after the legend and `requiredAriaLabel` in its name; the checkboxes stay optional',
      table: { defaultValue: { summary: 'false' } },
    },
    showRequiredIndicator: {
      control: 'boolean',
      description: 'Shows the `*` marker (and its spoken label) after the legend of a required group',
      table: { defaultValue: { summary: 'true' } },
    },
    requiredAriaLabel: {
      control: 'text',
      description: 'Spoken label of the `*` marker',
      table: { defaultValue: { summary: 'required' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the fieldset and every checkbox in it',
      table: { defaultValue: { summary: 'false' } },
    },
    readonly: {
      control: 'boolean',
      description:
        'Every checkbox in the group is read-only (since 3.42): full contrast, focusable, `aria-readonly="true"`; the value can’t change',
      table: { defaultValue: { summary: 'false' } },
    },
    orientation: {
      control: 'select',
      options: ['vertical', 'horizontal'],
      description: '`vertical` stacks the checkboxes; `horizontal` puts them in a row that wraps',
      table: { defaultValue: { summary: 'vertical' } },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Size of every checkbox in the group: `xs` 16 px, `sm` 18 px, `md` 20 px or `lg` 24 px box. A `size` bound on a checkbox wins. `lg` rows are 44 px touch targets',
      table: { defaultValue: { summary: 'md' } },
    },
    value: {
      control: 'object',
      description:
        'The `value`s of the checked checkboxes, in the order of the checkboxes (two-way bindable via [(value)], or a form control on the group)',
      table: { defaultValue: { summary: '[]' } },
    },
    controlled: {
      control: 'boolean',
      description:
        'The group shows `value` alone (since 4.2): when the page keeps or writes back the old value after `valueChange`, the old choice shows again. In a form it always follows the form. Shown in *Controlled*',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  args: {
    legend: 'Roles',
    legendHidden: false,
    helperText: 'More than one role is possible.',
    error: '',
    required: false,
    showRequiredIndicator: true,
    requiredAriaLabel: 'required',
    disabled: false,
    readonly: false,
    orientation: 'vertical',
    size: 'md',
    value: ['controlling'],
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [CheckboxGroupComponent, CheckboxComponent] },
    template: `
      <lc-checkbox-group [legend]="legend" [legendHidden]="legendHidden" [helperText]="helperText" [error]="error"
                         [required]="required" [showRequiredIndicator]="showRequiredIndicator"
                         [requiredAriaLabel]="requiredAriaLabel" [disabled]="disabled" [readonly]="readonly"
                         [orientation]="orientation" [size]="size" [(value)]="value">${CHILDREN}
      </lc-checkbox-group>
    `,
  }),
};

export default meta;
type Story = StoryObj<CheckboxGroupComponent>;

export const Default: Story = {
  parameters: {
    docs: { description: { story: 'The role choice of "Benutzer anlegen": three roles that combine, `md` at desktop width.' } },
  },
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole('group', { name: 'Roles' });
    await expect(within(group).getAllByRole('checkbox')).toHaveLength(3);
  },
};

export const WithError: Story = {
  parameters: {
    docs: {
      description: {
        story: 'One message below the checkboxes, announced once; it describes the group and every checkbox is invalid.',
      },
    },
  },
  args: { required: true, error: 'Choose at least one role.', value: [] },
};

export const Required: Story = {
  parameters: {
    docs: { description: { story: '`*` after the legend; the group is named "Roles required". The checkboxes stay optional.' } },
  },
  args: { required: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('group', { name: 'Roles required' })).toBeTruthy();
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: ['administration'] },
};

export const Readonly: Story = {
  name: 'Read-only (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A read-only group (since 3.42): `readonly` on the group makes every checkbox read-only, at full contrast and focusable; the value can’t change. Below, an editable group with one read-only item (`readonly` on the checkbox).',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [CheckboxGroupComponent, CheckboxComponent] },
    props: { roles: ['lesen', 'bearbeiten'], projectRoles: ['lesen'] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px;">
        <lc-checkbox-group legend="Roles" [readonly]="true" [(value)]="roles">
          <lc-checkbox value="lesen" label="Lesen"></lc-checkbox>
          <lc-checkbox value="bearbeiten" label="Bearbeiten"></lc-checkbox>
          <lc-checkbox value="verwalten" label="Verwalten"></lc-checkbox>
        </lc-checkbox-group>
        <lc-checkbox-group legend="Project roles" [(value)]="projectRoles">
          <lc-checkbox value="lesen" label="Lesen" [readonly]="true"></lc-checkbox>
          <lc-checkbox value="bearbeiten" label="Bearbeiten"></lc-checkbox>
          <lc-checkbox value="verwalten" label="Verwalten"></lc-checkbox>
        </lc-checkbox-group>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getAllByRole('checkbox', { name: 'Lesen' })[0] as HTMLInputElement;
    await userEvent.click(box);
    await expect(box.checked).toBe(true);
    box.blur();
  },
};

export const Horizontal: Story = {
  parameters: {
    docs: { description: { story: 'One row from tablet width; at 360 px "CFO" wraps onto a second row.' } },
  },
  args: { orientation: 'horizontal' },
};

export const PhoneLarge: Story = {
  name: 'Phone (lg)',
  parameters: {
    docs: { description: { story: '`size="lg"` at 360 px: every row is a 44 px touch target, 7 px apart.' } },
  },
  args: { size: 'lg', required: true },
};

export const HiddenLegend: Story = {
  parameters: {
    docs: { description: { story: 'The legend is hidden visually (the help text moves to the top); the group keeps its name.' } },
  },
  args: { legendHidden: true },
};

/** Since 4.1: the question stands above as a heading, the legend only says how to answer. */
export const MutedLegend: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `[legendMuted]="true"`, as in `lc-radio-group`: the legend in `--lc-ink-3` and regular weight, because the question already stands above the group. It stays the `<legend>` and the name of the group; the `*` of a required group keeps its colour.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [CheckboxGroupComponent, CheckboxComponent] },
    template: `
      <div style="max-width: 480px;">
        <h2 style="margin: 0 0 4px; font-size: 1.125rem;">What should we look after on the roof?</h2>
        <lc-checkbox-group legend="Choose one or more" [legendMuted]="true" [required]="true" size="lg" [value]="['beds']">
          <lc-checkbox value="beds" label="Beds and hedges" />
          <lc-checkbox value="irrigation" label="Irrigation" />
          <lc-checkbox value="paths" label="Paths and edges" />
        </lc-checkbox-group>
      </div>`,
  }),
};

export const FormControl: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A `FormControl<string[]>` with `Validators.required` on the group; the error shows once the control is touched and empty. The value lists the checked roles in the order of the checkboxes.',
      },
    },
  },
  render: () => ({
    props: {
      control: new NgFormControl<string[]>(['controlling'], { nonNullable: true, validators: Validators.required }),
    },
    moduleMetadata: { imports: [CheckboxGroupComponent, CheckboxComponent, ReactiveFormsModule] },
    template: `
      <div lang="de">
        <lc-checkbox-group legend="Rollen" helperText="Mehrere Rollen sind möglich." [required]="true"
                           requiredAriaLabel="Pflichtfeld" [formControl]="control"
                           [error]="control.touched && control.invalid ? 'Wählen Sie mindestens eine Rolle.' : ''">${CHILDREN}
        </lc-checkbox-group>
        <p data-testid="value" style="margin: 16px 0 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">Wert: {{ control.value.join(', ') }}</p>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Administration' }));
    await expect(canvas.getByTestId('value')).toHaveTextContent('Wert: administration, controlling');
  },
};

/** Signal Forms: `[formField]` on the group binds the array value; `required` on the schema. */
@Component({
  selector: 'lc-story-checkbox-group-signal-form',
  imports: [CheckboxComponent, CheckboxGroupComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-checkbox-group legend="Roles" helperText="More than one role is possible." [formField]="f.roles">
      <lc-checkbox value="administration" label="Administration" />
      <lc-checkbox value="controlling" label="Controlling" />
      <lc-checkbox value="cfo" label="CFO" />
    </lc-checkbox-group>
    <p data-testid="value" style="margin: 16px 0 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2)">Value: {{ model().roles.join(', ') || 'none' }}</p>
  `,
})
class CheckboxGroupSignalFormStoryComponent {
  readonly model = signal({ roles: [] as string[] });
  readonly f = form(this.model, (p) => {
    required(p.roles, { message: 'Choose at least one role' });
  });
}

export const SignalForm: Story = {
  name: 'Signal Form',
  decorators: [moduleMetadata({ imports: [CheckboxGroupSignalFormStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: the group takes part in Signal Forms with `[formField]`. The value is the array of the checked `value`s; the schema sets `required`, and the error shows once the user has left the group without a choice.',
      },
    },
  },
  render: () => ({ template: '<lc-story-checkbox-group-signal-form />' }),
};

/** One cost centre has no budget left: the page refuses it and says so. */
const COST_CENTRES = [
  { value: '4711', label: '4711 Garden care' },
  { value: '4713', label: '4713 Construction' },
  { value: '4718', label: '4718 Lighting' },
];

@Component({
  selector: 'lc-story-checkbox-group-controlled',
  imports: [CheckboxComponent, CheckboxGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-checkbox-group legend="Cost centres of the invoice" [controlled]="true" [value]="costCentres()" [error]="error()" (valueChange)="choose($event)">
      @for (option of options; track option.value) {
        <lc-checkbox [value]="option.value" [label]="option.label" />
      }
    </lc-checkbox-group>
    <p style="margin: 16px 0 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2)">Booked on: {{ costCentres().join(', ') || 'none' }}</p>
  `,
})
class CheckboxGroupControlledStoryComponent {
  readonly options = COST_CENTRES;
  readonly costCentres = signal(['4713']);
  readonly error = signal('');

  choose(next: string[]): void {
    const refused = next.includes('4718');
    this.error.set(refused ? '4718 Lighting has no budget left for 2026. The invoice stays as it is.' : '');
    if (!refused) this.costCentres.set(next);
  }
}

export const Controlled: Story = {
  decorators: [moduleMetadata({ imports: [CheckboxGroupControlledStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: a page that can refuse a choice sets `[controlled]="true"`. *4718 Lighting* has no budget left, so the page answers `valueChange` with an `error` and keeps its value, and the box is empty again. Every tap emits one `valueChange`.',
      },
      source: {
        code: `<lc-checkbox-group legend="Cost centres of the invoice" [controlled]="true"
                   [value]="costCentres()" [error]="error()" (valueChange)="choose($event)">
  <lc-checkbox value="4711" label="4711 Garden care" />
  <lc-checkbox value="4713" label="4713 Construction" />
  <lc-checkbox value="4718" label="4718 Lighting" />
</lc-checkbox-group>

// choose(next): set the error and keep costCentres, or take the new value.`,
      },
    },
  },
  render: () => ({ template: '<lc-story-checkbox-group-controlled />' }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = (name: string) => canvas.getByRole('checkbox', { name });
    await userEvent.click(box('4711 Garden care'));
    await waitFor(() => expect(box('4711 Garden care')).toBeChecked());
    await userEvent.click(box('4718 Lighting'));
    await waitFor(() => expect(canvas.getByRole('alert')).toHaveTextContent('4718 Lighting has no budget left for 2026.'));
    await expect(box('4718 Lighting')).not.toBeChecked();
    await expect(box('4711 Garden care')).toBeChecked();
  },
};
