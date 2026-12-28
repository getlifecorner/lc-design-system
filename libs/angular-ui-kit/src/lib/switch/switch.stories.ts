import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { fn, expect, userEvent, waitFor, within } from 'storybook/test';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DividerComponent } from '@lifecorner/angular-ui-kit/divider';
import { SwitchComponent } from './switch.component';

/**
 * Switches toggle a single setting on or off. They provide immediate feedback
 * and are ideal for preferences, feature flags, and settings panels.
 * Supports multiple color variants, sizes, loading state, and label positioning.
 */
const meta: Meta<SwitchComponent> = {
  title: 'Form/Switch',
  component: SwitchComponent,
  args: {
    checkedChange: fn(),
  },
  argTypes: {
    checkedChange: { action: 'checkedChange', description: 'Emitted when the switch is toggled (new value)' },
    label: { description: 'Text label displayed beside the switch', table: { defaultValue: { summary: "''" } } },
    tone: {
      control: 'select',
      options: ['primary', 'neutral', 'success', 'warning', 'danger', 'info'],
      description: 'Tone of the track while the switch is on',
      table: { defaultValue: { summary: "'primary'" } },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Size of the track: `sm` 40 × 20 px, `md` 40 × 24 px or `lg` 56 × 28 px (the thumb is 16, 20 or 24 px)',
      table: { defaultValue: { summary: "'md'" } },
    },
    labelPosition: {
      control: 'select',
      options: ['start', 'end'],
      description:
        "Side of the label: `'start'` before the track (inline start), `'end'` after it (inline end); RTL mirrors both",
      table: { defaultValue: { summary: "'end'" } },
    },
    fullWidth: {
      control: 'boolean',
      description:
        "The row takes the width of its box and the text what the switch leaves (since 4.0). With `labelPosition=\"start\"` the switches of a settings list stand below each other at the end of their rows",
      table: { defaultValue: { summary: 'false' } },
    },
    labelWeight: {
      control: 'inline-radio',
      options: ['medium', 'semibold'],
      description:
        "Weight of the label (since 4.2): `'semibold'` lets the labels of a settings list stand out as the titles of their rows, above their help texts",
      table: { defaultValue: { summary: "'medium'" } },
    },
    checked: { description: 'Whether the switch is currently on', table: { defaultValue: { summary: 'false' } } },
    disabled: { description: 'Prevents interaction', table: { defaultValue: { summary: 'false' } } },
    loading: { description: 'Shows a loading indicator (e.g. while saving)', table: { defaultValue: { summary: 'false' } } },
    required: { description: 'Marks the field as required in forms', table: { defaultValue: { summary: 'false' } } },
    helperText: {
      control: 'text',
      description:
        'Description below the label, linked to the switch by `aria-describedby` (read after name and state). Wraps; 13 px secondary text (14 px roomy); a tap on it toggles too. Empty renders no element.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    error: {
      control: 'text',
      description:
        'Error message below the switch (since 4.1): it marks the switch invalid and is read after its help text, which stays. It wins over the errors of the form.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    ariaDescribedBy: {
      control: 'text',
      description:
        'Ids of elements outside the switch that describe it (space-separated), e.g. the reason a switch is locked, below a list. `aria-describedby` lists the help id first, then these. Empty adds nothing (since 3.61).',
      table: { defaultValue: { summary: "''" } },
    },
    controlled: {
      control: 'boolean',
      description:
        'The switch shows `checked` alone (since 4.2): when the page keeps or writes back the old value after `checkedChange`, the old choice shows again. In a form it always follows the form. Shown in *Controlled*',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `
Switch component for boolean toggle functionality.

Use for a setting that takes effect at once. A choice applied on submit (consent, terms) is \`lc-checkbox\`.

**Key Features:**
- Tones (primary, neutral, success, warning, danger, info)
- Size options (sm, md, lg)
- Loading state with spinner
- Configurable label side (start/end, mirrored in RTL)
- Rows of a settings list: text at the start, switch at the end (\`fullWidth\`, since 4.0), their labels as titles with \`labelWeight="semibold"\` (since 4.2)
- Help text below the label (\`helperText\`), linked by \`aria-describedby\`; an \`error\` of the page stands below the row (since 4.1)
- Rows with a label or help text are at least 42 px high with a mouse and 44 px on a touch screen. The CSS hook
  \`--lc-switch-min-height\` (default \`var(--lc-row-height)\`, or \`var(--lc-touch)\` on a touch screen) is read
  where it is used, so an ancestor can set it; \`0\` restores the 3.15 rows (21/24/28 px).
- Keyboard toggle support
- Disabled and required states
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<SwitchComponent>;

export const Default: Story = {
  args: { label: 'Enable notifications', tone: 'primary', size: 'md', checked: false },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const switchEl = canvas.getByRole('switch');
    await userEvent.click(switchEl);
    await expect(args['checkedChange']).toHaveBeenCalled();
  },
};

export const Checked: Story = {
  args: { label: 'Dark mode', tone: 'primary', size: 'md', checked: true },
};

export const Loading: Story = {
  name: 'Loading (Saving)',
  args: { label: 'Auto-sync enabled', tone: 'primary', size: 'md', checked: true, loading: true },
};

export const Disabled: Story = {
  args: { label: 'Admin-only feature', tone: 'primary', size: 'md', disabled: true, checked: false },
};

export const LabelStart: Story = {
  name: 'Label at the Start',
  args: { label: 'Weekly report by e-mail', tone: 'primary', size: 'md', labelPosition: 'start' },
};

export const AllVariants: Story = {
  name: 'Tones',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: var(--lc-space-2);">
        <lc-switch label="Primary (default)" tone="primary" [checked]="true" />
        <lc-switch label="Neutral" tone="neutral" [checked]="true" />
        <lc-switch label="Success" tone="success" [checked]="true" />
        <lc-switch label="Warning" tone="warning" [checked]="true" />
        <lc-switch label="Danger" tone="danger" [checked]="true" />
        <lc-switch label="Info" tone="info" [checked]="true" />
      </div>`,
  }),
};

export const Sizes: Story = {
  name: 'Size Comparison',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: var(--lc-space-2);">
        <lc-switch label="Small" size="sm" [checked]="true" />
        <lc-switch label="Medium (default)" size="md" [checked]="true" />
        <lc-switch label="Large" size="lg" [checked]="true" />
      </div>`,
  }),
};

/**
 * `fullWidth` with the label at the start: the texts start on one edge, the switches
 * end on the other. A tap anywhere on a row toggles it.
 */
export const NotificationSettings: Story = {
  name: 'Full Width (Settings Rows)',
  render: () => ({
    moduleMetadata: { imports: [CardComponent, DividerComponent] },
    template: `
      <lc-card title="Notifications" subtitle="By e-mail and in the workspace" style="display: block; max-width: 34rem;">
        <lc-switch fullWidth labelPosition="start" label="New tasks" helperText="When someone assigns you a task" [checked]="true" />
        <lc-divider spacing="sm" />
        <lc-switch fullWidth labelPosition="start" label="Overdue invoices" helperText="On the first day after the due date" [checked]="true" />
        <lc-divider spacing="sm" />
        <lc-switch fullWidth labelPosition="start" label="Tickets from customers" helperText="Every new ticket and every answer, also from customers of projects that are finished" />
      </lc-card>`,
  }),
};

/** Since 4.2: semibold labels are the titles of the rows, the help texts stand below them. */
export const SemiboldLabels: Story = {
  name: 'Semibold Labels (Settings List)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: `labelWeight="semibold"` sets the labels in the semibold weight of the kit. In a list whose rows each have a help text, the labels read as the titles of the rows. The size, the colour, the wrapping and the tap area stay the same; the default is `medium`.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [CardComponent, DividerComponent] },
    template: `
      <lc-card title="Project settings" subtitle="Morgenbucht roof garden" style="display: block; max-width: 34rem;">
        <lc-switch fullWidth labelPosition="start" labelWeight="semibold" label="Show the plan to the customer" helperText="Hotel Morgenbucht sees the visits and how far the tasks are" [checked]="true" />
        <lc-divider spacing="sm" />
        <lc-switch fullWidth labelPosition="start" labelWeight="semibold" label="Remind the team before a visit" helperText="By e-mail, on the working day before" [checked]="true" />
        <lc-divider spacing="sm" />
        <lc-switch fullWidth labelPosition="start" labelWeight="semibold" label="Include finished tasks in the weekly report" helperText="Otherwise it lists only what is open" />
      </lc-card>`,
  }),
};

/** Rows without a help text, in the small size: the days a team is on site. */
export const WorkingDays: Story = {
  name: 'Full Width, Small Rows',
  render: () => ({
    moduleMetadata: { imports: [CardComponent] },
    template: `
      <lc-card title="Days on site" subtitle="Morgenbucht roof garden" style="display: block; max-width: 20rem;">
        <lc-switch fullWidth labelPosition="start" size="sm" label="Monday" [checked]="true" />
        <lc-switch fullWidth labelPosition="start" size="sm" label="Tuesday" [checked]="true" />
        <lc-switch fullWidth labelPosition="start" size="sm" label="Wednesday" [checked]="true" />
        <lc-switch fullWidth labelPosition="start" size="sm" label="Thursday" [checked]="true" />
        <lc-switch fullWidth labelPosition="start" size="sm" label="Friday" />
      </lc-card>`,
  }),
};

const PLAN_LABEL = 'Show the plan to the customer';
const PLAN_HELP = 'Hotel Morgenbucht sees the visits and how far the tasks are';
const PLAN_LABEL_DE = 'Projektplan für die Kundschaft freigeben';
const PLAN_HELP_DE = 'Hotel Morgenbucht sieht die Ortstermine und den Stand der Aufgaben';

/**
 * Since 3.16: a description under the label, linked to the switch by
 * `aria-describedby`, so a screen reader reads name, state, then the help.
 */
export const WithHelpText: Story = {
  name: 'With Help Text',
  args: { label: PLAN_LABEL, helperText: PLAN_HELP, tone: 'primary', size: 'md', checked: false },
};

/** Since 4.1: a setting that can't take effect says why. The help text stays: it describes the setting. */
export const WithError: Story = {
  name: 'With an Error',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `error` stands 4 px below the row, marks the switch invalid (`aria-invalid`) and is read after the help text (`aria-describedby`). The help text stays, because it describes the setting and not how to fill a field.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [CardComponent, DividerComponent] },
    template: `
      <div style="display: grid; gap: var(--lc-space-5); max-width: 34rem;">
        <lc-switch label="${PLAN_LABEL}" helperText="${PLAN_HELP}" error="The plan has no dates yet. Add them first." />
        <lc-card title="Notifications" subtitle="By e-mail and in the workspace">
          <lc-switch fullWidth labelPosition="start" label="Weekly report" error="No e-mail address is set for the report. Add one in the settings." />
          <lc-divider spacing="sm" />
          <lc-switch fullWidth labelPosition="start" label="New tasks" helperText="When someone assigns you a task" [checked]="true" />
        </lc-card>
      </div>`,
  }),
};

/** One switch per size and label position, with and without help text. */
const sizeRow = (size: string, position: string, label: string, help: string) => `
  <lc-switch size="${size}" labelPosition="${position}" label="${label}"${help ? ` helperText="${help}"` : ''} />`;

/**
 * Since 3.16: every row with a label is at least 42 px high with a pointer (44 px on
 * touch), with or without help text, in `sm`, `md` and `lg` and both label positions. The track sits on
 * the label's first line.
 */
export const HelpTextSizesAndPositions: Story = {
  name: 'Help Text Sizes and Positions',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div lang="de" style="display: flex; flex-direction: column; gap: 8px;">
          ${['sm', 'md', 'lg'].map((s) => sizeRow(s, 'start', `${PLAN_LABEL_DE} (${s}, links)`, PLAN_HELP_DE)).join('')}
          ${['sm', 'md', 'lg'].map((s) => sizeRow(s, 'end', `${PLAN_LABEL_DE} (${s}, rechts)`, PLAN_HELP_DE)).join('')}
        </div>
        <div lang="en" style="display: flex; flex-direction: column; gap: 8px;">
          ${['sm', 'md', 'lg'].map((s) => sizeRow(s, 'end', `${PLAN_LABEL} (${s})`, PLAN_HELP)).join('')}
          ${sizeRow('sm', 'end', 'Without help text (sm)', '')}
        </div>
      </div>`,
  }),
};

type LargeTextStory = StoryObj<SwitchComponent & { textSize: '200%' | '100%' }>;

/**
 * Since 3.16: at 200 % text (a phone's large-text setting) the label and the
 * help text wrap beside the switch, with no truncation and no horizontal
 * scroll. The root text size is raised in the canvas only.
 */
export const HelpTextAt200Text: LargeTextStory = {
  name: 'Help Text at 200 % Text',
  args: { textSize: '200%' },
  argTypes: {
    textSize: {
      control: 'inline-radio',
      options: ['200%', '100%'],
      description:
        "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
      table: { defaultValue: { summary: "'200%'" } },
    },
  },
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 16px; display: flex; flex-direction: column; gap: 16px;">
        <div lang="de"><lc-switch label="${PLAN_LABEL_DE}" helperText="${PLAN_HELP_DE}" /></div>
        <div lang="en"><lc-switch size="lg" label="${PLAN_LABEL}" helperText="${PLAN_HELP}" [checked]="true" /></div>
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

const SIDE_LABEL = 'Benachrichtigungen per E-Mail';
const SIDE_HELP = 'Höchstens eine E-Mail pro Tag.';
const sideRows = (prefix: string) => (['end', 'start'] as const)
  .map((position) => `
    <lc-switch labelPosition="${position}" label="${SIDE_LABEL} (${prefix}${position === 'end' ? 'rechts' : 'links'})" />
    <lc-switch labelPosition="${position}" label="${SIDE_LABEL} (${prefix}${position === 'end' ? 'rechts' : 'links'}, an)" [checked]="true" />
    <lc-switch labelPosition="${position}" label="${SIDE_LABEL} (${prefix}${position === 'end' ? 'rechts' : 'links'}, Hilfe)" helperText="${SIDE_HELP}" [checked]="true" />`)
  .join('');

/**
 * Since 3.60: `labelPosition` puts the label on its side in LTR and RTL; the
 * checked thumb sits at the track's inline end in RTL too.
 */
export const LabelSide: Story = {
  name: 'Label Side',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Since 3.60: `labelPosition=\"end\"` (the default) draws the label after the track, at its inline end; `\"start\"` before it. The DOM order is the side (end: button, then label; start: label, then button), so a screen reader reads them in the order shown. Before 3.60, `right` drew the label on the left (`row-reverse`); to keep that look set `labelPosition=\"start\"`. The label still toggles, rows with a label keep their minimum height (42 px with a mouse, 44 px on touch), and help text follows its label. In `dir=\"rtl\"` (lower block) everything mirrors and the checked thumb sits at the track's inline end (since 3.59: 22 px outside the track). In forced colours the track has a `CanvasText` border and a `CanvasText` thumb, checked `Highlight` / `HighlightText` (since 3.59: invisible).",
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; max-width: 480px;">
        <div style="display: flex; flex-direction: column; gap: 8px;">${sideRows('')}</div>
        <div dir="rtl" style="display: flex; flex-direction: column; gap: 8px;">${sideRows('RTL, ')}</div>
      </div>`,
  }),
};

/**
 * Since 3.61: the last switch that is on is locked; the sentence below the list says
 * why, and `describedBy` ties it to the switch.
 */
export const DescribedByReasonDe: Story = {
  name: 'Described By Reason DE',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.61: the last source that is on can’t be turned off, so its switch is disabled. The reason stands once below the list, not in every row; `describedBy="quellen-grund"` ties it to the locked switch, so a screen reader reads „Lieferscheine, Schalter, ein, gedimmt, Mindestens eine Quelle muss eingeschaltet bleiben.“ With `helperText` as well, the help text is read first, then the reason.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 8px; max-width: 480px;">
        <h3 id="quellen-titel" style="margin: 0; font-size: var(--lc-font-size-base); font-weight: var(--lc-font-weight-semibold);">Quellen</h3>
        <ul aria-labelledby="quellen-titel" style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px;">
          <li><lc-switch label="Lieferscheine" [checked]="true" [disabled]="true" ariaDescribedBy="quellen-grund" /></li>
          <li><lc-switch label="Belege aus dem Postfach" /></li>
          <li><lc-switch label="Verträge" helperText="Nur Verträge mit Laufzeit." /></li>
        </ul>
        <p id="quellen-grund" style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">Mindestens eine Quelle muss eingeschaltet bleiben.</p>
      </div>`,
  }),
};

/** The page refuses the release as long as the delivery is missing. */
@Component({
  selector: 'lc-story-switch-controlled',
  imports: [SwitchComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-switch label="Release the order" [controlled]="true" [checked]="released()" [error]="error()" (checkedChange)="release()" />
    <p style="margin: 16px 0 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2)">Order: {{ released() ? 'released' : 'on hold' }}</p>
  `,
})
class SwitchControlledStoryComponent {
  readonly released = signal(false);
  readonly error = signal('');

  /** The answer of the page: it says why, and `released` stays as it is. */
  release(): void {
    this.error.set('The delivery is missing. The order is released once it has arrived.');
  }
}

export const Controlled: Story = {
  decorators: [moduleMetadata({ imports: [SwitchControlledStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: a page that can refuse a choice sets `[controlled]="true"`. The delivery is missing, so the page answers `checkedChange` with an `error` and keeps its value, and the switch goes back. Every tap emits one `checkedChange`.',
      },
      source: {
        code: `<lc-switch label="Release the order" [controlled]="true"
           [checked]="released()" [error]="error()" (checkedChange)="release()" />

// release(): the delivery is missing, so set the error and keep the value.`,
      },
    },
  },
  render: () => ({ template: '<lc-story-switch-controlled />' }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole('switch', { name: 'Release the order' });
    await userEvent.click(control);
    await waitFor(() => expect(canvas.getByRole('alert')).toHaveTextContent('The delivery is missing.'));
    await expect(control).not.toBeChecked();
  },
};
