import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, effect, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { RadioComponent } from './radio.component';
import { RadioGroupComponent } from './radio-group.component';

const meta: Meta<RadioGroupComponent> = {
  title: 'Form/Radio Group',
  component: RadioGroupComponent,
  parameters: {
    docs: {
      description: {
        component: `
\`lc-radio-group\`: a group of \`lc-radio\`s, named by its \`<legend>\`. It is a native \`<fieldset>\`
with one help text and one error for the whole group, both linked by \`aria-describedby\`. The group gives every radio inside the same \`name\`, \`required\`,
\`disabled\` and invalid state and holds the selected value: \`[(value)]\` or a form control
on the group (\`[formControl]\`, \`formControlName\`, \`ngModel\`).

Use for a form question with a legend, help text and an error. A row of segments that switches a view is \`lc-toggle-group\`, an inline decision \`lc-choice-prompt\`.

\`\`\`html
<lc-radio-group legend="Sprache" [legendHidden]="true" [(value)]="locale">
  <lc-radio value="device" label="Wie dieses Gerät" size="lg" />
  <lc-radio value="en" label="English" size="lg" lang="en" />
  <lc-radio value="de" label="Deutsch" size="lg" lang="de" />
</lc-radio-group>
\`\`\`

**A choice the page can refuse (since 4.1):** with \`[controlled]="true"\` the marked option follows \`value\` alone. When the page
keeps its value after \`valueChange\`, or writes the old one back, the old option is marked again (*Controlled*). Without it the tapped option stays
marked until \`value\` changes. In a form the group always follows the form, so a control or a model that is set back needs no \`controlled\` (*Signal Form Taken Back*).

**Touch targets:** \`lc-radio size="lg"\` rows are 44 px high, and below 1024 px every size is at least 44 px high. The whole row is the target.
Rows sit 7 px apart (\`--lc-gap-sm\`, in the roomy density 10 px from 768 px).
        `,
      },
    },
  },
  argTypes: {
    legend: { control: 'text', description: 'The group’s question, rendered as the `<legend>` (its accessible name)', table: { defaultValue: { summary: "''" } } },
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
    name: { control: 'text', description: 'The `name` of every radio in the group. Unset = a generated one', table: { defaultValue: { summary: "''" } } },
    helperText: {
      control: 'text',
      description: 'Help for the whole group, below the legend. Since 4.0 an error text replaces it',
      table: { defaultValue: { summary: 'undefined' } },
    },
    error: {
      control: 'text',
      description: 'One error for the whole group; marks every radio invalid. Since 4.0 it replaces the helper text',
      table: { defaultValue: { summary: 'undefined' } },
    },
    required: { control: 'boolean', description: 'Every radio is required', table: { defaultValue: { summary: 'false' } } },
    showRequiredIndicator: {
      control: 'boolean',
      description: 'Shows `*` after the legend of a required group',
      table: { defaultValue: { summary: 'true' } },
    },
    requiredAriaLabel: {
      control: 'text',
      description: 'Accessible name of the `*` marker',
      table: { defaultValue: { summary: 'required' } },
    },
    disabled: { control: 'boolean', description: 'Disables every radio', table: { defaultValue: { summary: 'false' } } },
    orientation: {
      control: 'select',
      options: ['vertical', 'horizontal'],
      description: 'Stacked rows (default) or a wrapping row',
      table: { defaultValue: { summary: 'vertical' } },
    },
    value: { control: 'text', description: 'Selected value (two-way bindable via [(value)]); empty = none', table: { defaultValue: { summary: "''" } } },
    controlled: {
      control: 'boolean',
      description:
        'The marked option follows `value` alone (since 4.1): when the page keeps or writes back the old value after `valueChange`, the old option is marked again. In a form the group always follows the form. Shown in *Controlled*',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  args: {
    legend: 'Language',
    legendHidden: false,
    helperText: '',
    error: '',
    required: false,
    showRequiredIndicator: true,
    disabled: false,
    orientation: 'vertical',
    value: 'device',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [RadioGroupComponent, RadioComponent] },
    template: `
      <lc-radio-group [legend]="legend" [legendHidden]="legendHidden" [helperText]="helperText" [error]="error"
                      [required]="required" [showRequiredIndicator]="showRequiredIndicator" [disabled]="disabled"
                      [orientation]="orientation" [(value)]="value">
        <lc-radio value="device" label="Like this device" size="lg" />
        <lc-radio value="en" label="English" size="lg" lang="en" />
        <lc-radio value="de" label="Deutsch" size="lg" lang="de" />
      </lc-radio-group>
    `,
  }),
};

export default meta;
type Story = StoryObj<RadioGroupComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole('group', { name: 'Language' });
    await expect(within(group).getAllByRole('radio')).toHaveLength(3);
  },
};

export const WithHelpAndError: Story = {
  name: 'With Help Text and Error',
  args: { value: '', required: true, helperText: 'Applies to this device only.', error: 'Choose a language.' },
};

export const HiddenLegend: Story = {
  name: 'Legend for Screen Readers Only',
  args: { legendHidden: true },
};

/** Since 4.1: the question stands above as a heading, the legend only says how to answer. */
const mutedLegend = (lang: 'en' | 'de', texts: { heading: string; legend: string; options: string[] }): Story => ({
  parameters: {
    lang,
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `[legendMuted]="true"` shows the legend in `--lc-ink-3` and regular weight, because the question already stands above the group as a heading. It stays the `<legend>`, so a screen reader reads it as the name of the group.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [RadioGroupComponent, RadioComponent] },
    template: `
      <div style="max-width: 480px;">
        <h2 style="margin: 0 0 4px; font-size: 1.125rem;">${texts.heading}</h2>
        <lc-radio-group legend="${texts.legend}" [legendMuted]="true" value="0">
          ${texts.options.map((option, i) => `<lc-radio value="${i}" label="${option}" size="lg" />`).join('')}
        </lc-radio-group>
      </div>`,
  }),
});

export const MutedLegend: Story = mutedLegend('en', {
  heading: 'How often should we look after the roof garden?',
  legend: 'Choose one',
  options: ['Every month', 'In spring and autumn', 'Only when you call'],
});

export const MutedLegendDe: Story = {
  name: 'Muted Legend (DE)',
  ...mutedLegend('de', {
    heading: 'Wie oft sollen wir den Dachgarten pflegen?',
    legend: 'Eine Antwort wählen, Änderungen sind bis zum Beginn der Pflegesaison möglich',
    options: ['Jeden Monat', 'Im Frühjahr und im Herbst', 'Nur nach Anruf'],
  }),
};

export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

/** Signal Forms: `[formField]` on the group binds the value; the schema's `required` rule sets `aria-required` and the error after a visit. */
@Component({
  selector: 'lc-story-radio-group-signal-form',
  imports: [RadioComponent, RadioGroupComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-radio-group legend="Delivery" helperText="Choose one option." [formField]="f.delivery">
      <lc-radio value="standard" label="Standard (5–7 days)" size="lg" />
      <lc-radio value="express" label="Express (2–3 days)" size="lg" />
    </lc-radio-group>
    <p style="margin: 16px 0 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2)">Value: {{ model().delivery || 'none' }}</p>
  `,
})
class RadioGroupSignalFormStoryComponent {
  readonly model = signal({ delivery: '' });
  readonly f = form(this.model, (p) => {
    required(p.delivery, { message: 'Choose a delivery option' });
  });
}

export const SignalForm: Story = {
  name: 'Signal Form',
  decorators: [moduleMetadata({ imports: [RadioGroupSignalFormStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: the group takes part in Signal Forms with `[formField]`. The value is the chosen `value` (`\'\'` = nothing chosen); the schema sets `required`, and the error shows once the user has left the group without a choice.',
      },
    },
  },
  render: () => ({ template: '<lc-story-radio-group-signal-form />' }),
};

/** The refusal of the page: one cost centre has no budget left, so the delivery stays where it was. */
const COST_CENTRES = [
  { value: '4711', label: '4711 Garden care' },
  { value: '4713', label: '4713 Construction' },
  { value: '4718', label: '4718 Lighting' },
];
const refusal = (kept: string) =>
  `4718 Lighting has no budget left for 2026. It stays with ${COST_CENTRES.find((option) => option.value === kept)?.label}.`;

/** The page refuses one option and keeps its value: `controlled` marks the old option again. */
@Component({
  selector: 'lc-story-radio-group-controlled',
  imports: [RadioComponent, RadioGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-radio-group legend="Cost centre of the delivery" [controlled]="true" [value]="costCentre()" [error]="error()" (valueChange)="choose($event)">
      @for (option of options; track option.value) {
        <lc-radio [value]="option.value" [label]="option.label" size="lg" />
      }
    </lc-radio-group>
    <p style="margin: 16px 0 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2)">Booked on: {{ costCentre() }}</p>
  `,
})
class RadioGroupControlledStoryComponent {
  readonly options = COST_CENTRES;
  readonly costCentre = signal('4713');
  readonly error = signal('');

  choose(next: string): void {
    const refused = next === '4718';
    this.error.set(refused ? refusal(this.costCentre()) : '');
    if (!refused) this.costCentre.set(next);
  }
}

/** The same rule in a Signal Form: the model writes the old value back, and the group follows it without `controlled`. */
@Component({
  selector: 'lc-story-radio-group-taken-back',
  imports: [RadioComponent, RadioGroupComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-radio-group legend="Cost centre of the delivery" [formField]="f.costCentre" [error]="error()">
      @for (option of options; track option.value) {
        <lc-radio [value]="option.value" [label]="option.label" size="lg" />
      }
    </lc-radio-group>
    <p style="margin: 16px 0 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2)">In the form: {{ model().costCentre }}</p>
  `,
})
class RadioGroupTakenBackStoryComponent {
  readonly options = COST_CENTRES;
  readonly model = signal({ costCentre: '4713' });
  readonly f = form(this.model);
  readonly error = signal('');

  /** The last cost centre the model took. */
  private taken = '4713';

  constructor() {
    effect(() => {
      const { costCentre } = this.model();
      if (costCentre === this.taken) return;
      if (costCentre === '4718') {
        this.error.set(refusal(this.taken));
        this.model.set({ costCentre: this.taken });
      } else {
        this.taken = costCentre;
        this.error.set('');
      }
    });
  }
}

/** A tap on the refused option, then the arrow keys: the old option is marked each time, and the browser agrees. */
const refusedByTapAndKeys: Story['play'] = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  const radio = (name: string) => canvas.getByRole('radio', { name });
  const stays = async (name: string) => {
    await waitFor(() => expect(radio(name)).toBeChecked());
    await expect(radio('4718 Lighting')).not.toBeChecked();
    await expect(canvas.getByRole('alert')).toHaveTextContent(`It stays with ${name}.`);
  };
  await userEvent.click(radio('4718 Lighting'));
  await stays('4713 Construction');
  // From the refused option: up to the chosen one, up to an accepted one, down twice to the refused one.
  await userEvent.keyboard('{ArrowUp}{ArrowUp}');
  await waitFor(() => expect(radio('4711 Garden care')).toBeChecked());
  await expect(canvas.queryByRole('alert')).toBeNull();
  await userEvent.keyboard('{ArrowDown}');
  await waitFor(() => expect(radio('4713 Construction')).toBeChecked());
  await userEvent.keyboard('{ArrowDown}');
  await stays('4713 Construction');
};

export const Controlled: Story = {
  decorators: [moduleMetadata({ imports: [RadioGroupControlledStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: a page that can refuse a choice sets `[controlled]="true"`. *4718 Lighting* has no budget left, so the page answers `valueChange` with an `error` and keeps its value, and the group marks the old option again. Every tap emits one `valueChange`, a second tap on the refused option too.',
      },
      source: {
        code: `<lc-radio-group legend="Cost centre of the delivery" [controlled]="true"
                [value]="costCentre()" [error]="error()" (valueChange)="choose($event)">
  <lc-radio value="4711" label="4711 Garden care" size="lg" />
  <lc-radio value="4713" label="4713 Construction" size="lg" />
  <lc-radio value="4718" label="4718 Lighting" size="lg" />
</lc-radio-group>

// choose(next): set the error and keep costCentre, or take the new value.`,
      },
    },
  },
  render: () => ({ template: '<lc-story-radio-group-controlled />' }),
  play: refusedByTapAndKeys,
};

export const SignalFormTakenBack: Story = {
  name: 'Signal Form Taken Back',
  decorators: [moduleMetadata({ imports: [RadioGroupTakenBackStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The same rule in a Signal Form (since 4.1): an `effect` on the model writes the old cost centre back, and the group marks it again without `controlled`. A rule of the schema (`validate`) is something else: it never changes a value, so the rejected option stays marked, with its message.',
      },
      source: {
        code: `<lc-radio-group legend="Cost centre of the delivery" [formField]="f.costCentre" [error]="error()">…</lc-radio-group>

readonly model = signal({ costCentre: '4713' });
readonly f = form(this.model);
// effect(() => …): when the model holds a refused cost centre, set the error and write the old one back.`,
      },
    },
  },
  render: () => ({ template: '<lc-story-radio-group-taken-back />' }),
  play: refusedByTapAndKeys,
};
