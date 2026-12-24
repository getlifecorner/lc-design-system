import type { Meta, StoryObj } from '@storybook/angular';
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
      description: 'Controls button height and font size',
      table: { defaultValue: { summary: 'md' } },
    },
    fullWidth: {
      control: 'boolean',
      description: 'The group fills its box and its options share the width',
      table: { defaultValue: { summary: 'false' } },
    },
    ariaLabel: { control: 'text', description: 'Accessible name of the radiogroup' },
  },

  parameters: {
    docs: {
      description: {
        component: `
Toggle group component for single-option selection from a set.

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
    selected: 'list',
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
    selected: 'monthly',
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
    selected: 'pro',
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
          <lc-toggle-group [options]="options" selected="1m" size="sm"></lc-toggle-group>
        </div>
        <div>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-bottom: 6px;">Medium (default)</div>
          <lc-toggle-group [options]="options" selected="1m" size="md"></lc-toggle-group>
        </div>
        <div>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-bottom: 6px;">Large</div>
          <lc-toggle-group [options]="options" selected="1m" size="lg"></lc-toggle-group>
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
    selected: 'quarter',
    ariaLabel: 'Period',
    fullWidth: true,
  },
  decorators: [(story) => ({ ...story(), styles: [':host { display: block; max-width: 328px; }'] })],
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
    selected: '1w',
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
          <lc-toggle-group [options]="viewOptions" selected="grid" size="sm"></lc-toggle-group>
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
        <lc-toggle-group [options]="options" [selected]="selected" />
        <lc-toggle-group [options]="tones" [selected]="selectedTone" size="sm" />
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
          'On a coarse pointer (a phone, a tablet) every option is a hit area of at least 44 px: a transparent extension above and below it (lg 2 px, md 5.5 px, sm 9 px each side), and an option narrower than 44 px grows to 44 with its label centred. With a fine pointer the look is the same, without the extension. Height, padding, type and colours of `sm`, `md` and `lg` are unchanged.',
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
        <lc-toggle-group [options]="options" selected="active" size="lg" ariaLabel="Verträge (lg)" />
        <lc-toggle-group [options]="options" selected="all" size="md" ariaLabel="Verträge (md)" />
        <lc-toggle-group [options]="short" selected="w" size="sm" ariaLabel="Zeitraum (sm)" />
      </div>`,
  }),
};
