import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { ToggleGroupComponent } from './toggle-group.component';

/**
 * Toggle Group presents a set of mutually exclusive options as segmented buttons.
 * Only one option can be selected at a time. Use it for view switching, time ranges,
 * and tab-like selections that don't navigate.
 */
const meta: Meta<ToggleGroupComponent> = {
  title: 'Form/Toggle Group',
  component: ToggleGroupComponent,
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Height of the group: `sm` 32 px, `md` 36 px or `lg` 44 px with a mouse (compact density). The text grows with it',
      table: { defaultValue: { summary: 'md' } },
    },
    fullWidth: {
      control: 'boolean',
      description: 'The group fills its box and its options share the width. Options whose labels don’t fit side by side take rows, and a label wider than a row wraps (since 4.1)',
      table: { defaultValue: { summary: 'false' } },
    },
    ariaLabel: { control: 'text', description: 'Accessible name of the radiogroup', table: { defaultValue: { summary: 'undefined' } } },
    controlled: {
      control: 'boolean',
      description:
        'The group shows `value` alone (since 4.2): when the page keeps or writes back the old value after `valueChange`, the old choice shows again. Set it in a form too. Shown in *Controlled*',
      table: { defaultValue: { summary: 'false' } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Toggle group component for single-option selection from a set.

Use for a row of segments that switches a view without a form. Options with a panel each are \`lc-tabs\`; a form question is \`lc-radio-group\`.

**Key Features:**
- Multiple segmented toggle buttons
- Active state highlighting
- Size variants (sm, md, lg), or as wide as its box (\`fullWidth\`)
- Two-way selected value binding
- Per-option disabled state
- Exposed as a radiogroup: Arrow/Home/End keys move the selection
- Dark mode support via CSS custom properties
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<ToggleGroupComponent>;

export const Default: Story = {
  args: {
    options: [
      { value: 'list', label: 'List' },
      { value: 'grid', label: 'Grid' },
      { value: 'board', label: 'Board' },
    ],
    value: 'list',
    size: 'md',
    ariaLabel: 'View',
  },
};

export const TwoOptions: Story = {
  name: 'Two Options',
  args: {
    options: [
      { value: 'monthly', label: 'Monthly' },
      { value: 'yearly', label: 'Yearly' },
    ],
    value: 'monthly',
    size: 'md',
  },
};

export const WithDisabled: Story = {
  name: 'With Disabled Option',
  args: {
    options: [
      { value: 'free', label: 'Free' },
      { value: 'pro', label: 'Pro' },
      { value: 'enterprise', label: 'Enterprise', disabled: true },
    ],
    value: 'pro',
    size: 'md',
  },
};

export const Sizes: Story = {
  name: 'Size Comparison',
  render: () => ({
    props: {
      options: [
        { value: '1d', label: '1D' },
        { value: '1w', label: '1W' },
        { value: '1m', label: '1M' },
        { value: '1y', label: '1Y' },
        { value: 'all', label: 'All' },
      ],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-bottom: 6px;">Small</div>
          <lc-toggle-group [options]="options" value="1m" size="sm"></lc-toggle-group>
        </div>
        <div>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-bottom: 6px;">Medium (default)</div>
          <lc-toggle-group [options]="options" value="1m" size="md"></lc-toggle-group>
        </div>
        <div>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-bottom: 6px;">Large</div>
          <lc-toggle-group [options]="options" value="1m" size="lg"></lc-toggle-group>
        </div>
      </div>`,
  }),
};

/** `fullWidth`: the options share the width, so a switch above a list ends where the list ends. */
export const FullWidth: Story = {
  name: 'Full Width',
  args: {
    options: [
      { value: 'month', label: 'Month' },
      { value: 'quarter', label: 'Quarter' },
      { value: 'year', label: 'Year' },
    ],
    value: 'quarter',
    ariaLabel: 'Period',
    fullWidth: true,
  },
  decorators: [(story) => ({ ...story(), styles: [':host { display: block; max-width: 328px; }'] })],
};

/** Labels that don't fit side by side take rows; short ones keep equal parts in one row. */
export const FullWidthLongLabelsDe: Story = {
  name: 'Full Width, Long Labels (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1 the options of a `fullWidth` group take rows where their labels don’t fit side by side, and a label wider than a row wraps, with a hyphen in the page’s `lang` where the word has 12 letters or more. Before, a label ran into its neighbour on a phone and out of the group. Options that fit stay in one row and share it equally, but a word that needs more than its part keeps its width. On a touch screen each option is at least 44 px wide, and from seven options on it keeps 4 px beside its label instead of 8, so that a week stays in one row on a phone.',
      },
    },
  },
  render: () => ({
    props: {
      areas: [
        { value: 'budgets', label: 'Kostenstellen und Budgets' },
        { value: 'invoices', label: 'Rechnungen' },
      ],
      periods: [
        { value: 'month', label: 'Monat' },
        { value: 'quarter', label: 'Quartal' },
        { value: 'year', label: 'Jahr' },
      ],
      views: ['Tag', 'Woche', 'Monat', 'Quartal', 'Jahr'].map((label) => ({ value: label, label })),
      days: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((label) => ({
        value: label,
        label,
        dot: ['Mo', 'Do'].includes(label) ? 'warning' : undefined,
      })),
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; max-inline-size: 328px;">
        <lc-toggle-group [options]="areas" value="budgets" fullWidth ariaLabel="Bereich" />
        <lc-toggle-group [options]="periods" value="quarter" fullWidth ariaLabel="Zeitraum" />
        <lc-toggle-group [options]="views" value="Woche" fullWidth ariaLabel="Ansicht" />
        <lc-toggle-group [options]="days" value="Mi" fullWidth ariaLabel="Wochentag" />
      </div>`,
  }),
};

export const TimeRange: Story = {
  name: 'Time Range Selector',
  args: {
    options: [
      { value: '1h', label: '1H' },
      { value: '1d', label: '1D' },
      { value: '1w', label: '1W' },
      { value: '1m', label: '1M' },
      { value: '3m', label: '3M' },
      { value: '1y', label: '1Y' },
    ],
    value: '1w',
    size: 'sm',
  },
};

export const ViewSwitcher: Story = {
  name: 'View Switcher (Composition)',
  render: () => ({
    moduleMetadata: { imports: [CardComponent] },
    props: {
      viewOptions: [
        { value: 'list', label: 'List' },
        { value: 'grid', label: 'Grid' },
        { value: 'kanban', label: 'Kanban' },
      ],
    },
    template: `
      <div style="max-width: 500px;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 12px;">
          <span style="font-size: var(--lc-text-sm); font-weight: var(--lc-font-weight-semibold); color: var(--lc-ink-2);">Projects</span>
          <lc-toggle-group [options]="viewOptions" value="grid" size="sm"></lc-toggle-group>
        </div>
        <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;">
          <lc-card title="Project Alpha" subtitle="3 tasks remaining"></lc-card>
          <lc-card title="Project Beta" subtitle="7 tasks remaining"></lc-card>
        </div>
      </div>`,
  }),
};

/**
 * Options can carry a small status dot (`dot`) — for example an unread
 * indicator on a tab-like option. `dot: true` uses the warning tone; pass
 * `'warning' | 'danger' | 'success'` explicitly to pick another semantic color.
 */
export const WithDotIndicator: Story = {
  name: 'With Dot Indicator',
  render: () => ({
    props: {
      options: [
        { value: 'first', label: 'First view', dot: true },
        { value: 'second', label: 'Second view' },
      ],
      tones: [
        { value: 'a', label: 'Warning', dot: 'warning' },
        { value: 'b', label: 'Danger', dot: 'danger' },
        { value: 'c', label: 'Success', dot: 'success' },
      ],
      selected: 'second',
      selectedTone: 'a',
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; align-items: flex-start;">
        <lc-toggle-group [options]="options" [value]="selected" />
        <lc-toggle-group [options]="tones" [value]="selectedTone" size="sm" />
      </div>`,
  }),
};

/**
 * On a coarse pointer every option is a hit area of at least 44 × 44 px, without
 * changing the look of `sm`, `md` or `lg`.
 */
export const TouchTarget: Story = {
  name: 'Touch Target',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'On a coarse pointer (a phone, a tablet) every option is a hit area of at least 44 px: `sm` and `md` are 44 px high there and `lg` 48, the area of an option covers the 3 px of the group above and below it, and an option narrower than 44 px grows to 44 with its label centred. Options that take rows stand 6 px apart (since 4.1), so a tap on the edge of one never selects the option above or below it.',
      },
    },
  },
  render: () => ({
    props: {
      options: [
        { value: 'all', label: 'Alle' },
        { value: 'active', label: 'Aktiv' },
        { value: 'ended', label: 'Gekündigt' },
      ],
      short: [
        { value: 'd', label: 'T' },
        { value: 'w', label: 'W' },
        { value: 'm', label: 'M' },
      ],
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; align-items: flex-start;">
        <lc-toggle-group [options]="options" value="active" size="lg" ariaLabel="Verträge (lg)" />
        <lc-toggle-group [options]="options" value="all" size="md" ariaLabel="Verträge (md)" />
        <lc-toggle-group [options]="short" value="w" size="sm" ariaLabel="Zeitraum (sm)" />
      </div>`,
  }),
};

/** One cost centre has no budget left: the page refuses it and says so. */
const COST_CENTRES = [
  { value: '4711', label: '4711 Garden care' },
  { value: '4713', label: '4713 Construction' },
  { value: '4718', label: '4718 Lighting' },
];

@Component({
  selector: 'lc-story-toggle-group-controlled',
  imports: [ToggleGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p id="toggle-group-controlled-label" style="margin: 0 0 8px; font-weight: var(--lc-font-weight-medium)">Cost centre of the delivery</p>
    <lc-toggle-group ariaLabelledBy="toggle-group-controlled-label" [fullWidth]="true" [options]="options" [controlled]="true" [value]="costCentre()" (valueChange)="choose($event)" />
    <p role="status" style="margin: 8px 0 0; font-size: var(--lc-font-size-sm); color: var(--lc-tone-danger)">{{ error() }}</p>
    <p style="margin: 16px 0 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2)">Booked on: {{ costCentre() }}</p>
  `,
})
class ToggleGroupControlledStoryComponent {
  readonly options = COST_CENTRES;
  readonly costCentre = signal('4713');
  readonly error = signal('');

  choose(next: string): void {
    const refused = next === '4718';
    const kept = COST_CENTRES.find((option) => option.value === this.costCentre())?.label;
    this.error.set(refused ? `4718 Lighting has no budget left for 2026. It stays with ${kept}.` : '');
    if (!refused) this.costCentre.set(next);
  }
}

export const Controlled: Story = {
  decorators: [moduleMetadata({ imports: [ToggleGroupControlledStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: a page that can refuse a choice sets `[controlled]="true"`. *4718 Lighting* has no budget left, so the page keeps its value after `valueChange` and the old option is marked again. The group has no `error` of its own: the page gives the reason in a line with `role="status"` below it.',
      },
      source: {
        code: `<lc-toggle-group ariaLabel="Cost centre of the delivery" [options]="options" [controlled]="true"
                 [value]="costCentre()" (valueChange)="choose($event)" />
<p role="status">{{ error() }}</p>

// choose(next): set the error and keep costCentre, or take the new value.`,
      },
    },
  },
  render: () => ({ template: '<lc-story-toggle-group-controlled />' }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: '4718 Lighting' }));
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('It stays with 4713 Construction.'));
    await expect(canvas.getByRole('radio', { name: '4713 Construction' })).toBeChecked();
    await expect(canvas.getByRole('radio', { name: '4718 Lighting' })).not.toBeChecked();
  },
};
