import type { Meta, StoryObj } from '@storybook/angular';
import { FilterBarComponent } from './filter-bar.component';

/**
 * Filter Bar combines search, select, and toggle filters in a horizontal layout.
 * Use it above tables or lists to let users narrow down results.
 * Emits filter values as they change.
 */
const meta: Meta<FilterBarComponent> = {
  title: 'Data Display/Filter Bar',
  component: FilterBarComponent,
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md'],
      description: 'Height of the filter controls: `sm` 32 px, `md` 36 px with a mouse; at least 44 px on a phone or a touch device',
      table: { defaultValue: { summary: "'md'" } },
    },
    selectClearAriaLabel: {
      control: 'text',
      description: 'Name of the button that empties a select filter (since 4.0).',
      table: { defaultValue: { summary: "'Clear selection'" } },
    },
    searchClearAriaLabel: {
      control: 'text',
      description: 'Name of the button that empties a search filter (since 4.0).',
      table: { defaultValue: { summary: "'Clear search'" } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Filter bar component for composable data filtering.

Use for a row of filters above a table, from a list of filter definitions with two-way values; a row of plain controls is \`lc-toolbar\`.

**Key Features:**
- Select dropdowns, toggle groups (since 4.0 an \`lc-toggle-group\`: one choice, moved with the arrow keys), and search inputs
- Declarative filter configuration via FilterConfig array
- Two-way filter values binding
- Responsive horizontal flex layout
- Two heights: \`sm\` 32 px and \`md\` 36 px with a mouse
- Dark mode support
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<FilterBarComponent>;

export const Default: Story = {
  args: {
    size: 'md',
    filters: [
      { key: 'search', label: 'Search', type: 'search', placeholder: 'Search...' },
      { key: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }] },
      { key: 'featured', label: 'Featured', type: 'toggle', options: [{ value: '', label: 'All' }, { value: 'true', label: 'Featured only' }] },
    ],
    values: {},
  },
};

export const WithPresetValues: Story = {
  name: 'With Preset Values',
  args: {
    size: 'md',
    filters: [
      { key: 'search', label: 'Search', type: 'search', placeholder: 'Filter by name...' },
      { key: 'role', label: 'Role', type: 'select', options: [{ value: 'admin', label: 'Admin' }, { value: 'editor', label: 'Editor' }, { value: 'viewer', label: 'Viewer' }] },
      { key: 'active', label: 'Active', type: 'toggle', options: [{ value: '', label: 'All' }, { value: 'true', label: 'Active only' }] },
    ],
    values: { role: 'editor', active: 'true' },
  },
};

export const SmallSize: Story = {
  name: 'Small Size',
  args: {
    size: 'sm',
    filters: [
      { key: 'search', label: 'Search', type: 'search', placeholder: 'Quick search...' },
      { key: 'category', label: 'Category', type: 'select', options: [{ value: 'bug', label: 'Bug' }, { value: 'feature', label: 'Feature' }, { value: 'docs', label: 'Documentation' }] },
    ],
    values: {},
  },
};

export const ProjectFilters: Story = {
  name: 'Project Management Filters',
  args: {
    size: 'md',
    filters: [
      { key: 'search', label: 'Search', type: 'search', placeholder: 'Search tasks...' },
      { key: 'priority', label: 'Priority', type: 'select', options: [{ value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }] },
      { key: 'assignee', label: 'Assignee', type: 'select', options: [{ value: 'me', label: 'Assigned to me' }, { value: 'unassigned', label: 'Unassigned' }] },
      { key: 'overdue', label: 'Due', type: 'toggle', options: [{ value: '', label: 'All' }, { value: 'true', label: 'Overdue only' }] },
    ],
    values: {},
  },
};

export const AboveTable: Story = {
  name: 'Above a Table (Composition)',
  render: () => ({
    props: {
      filters: [
        { key: 'search', label: 'Search', type: 'search', placeholder: 'Search members...' },
        { key: 'role', label: 'Role', type: 'select', options: [{ value: 'admin', label: 'Admin' }, { value: 'member', label: 'Member' }] },
        { key: 'active', label: 'Active', type: 'toggle', options: [{ value: '', label: 'All' }, { value: 'true', label: 'Active only' }] },
      ],
    },
    template: `
      <div style="max-width: 700px;">
        <lc-filter-bar [filters]="filters" size="sm"></lc-filter-bar>
        <table style="width: 100%; border-collapse: collapse; margin-top: 12px;">
          <thead>
            <tr style="border-bottom: 2px solid var(--lc-hairline);">
              <th style="padding: 8px 12px; text-align: left; font-size: 13px;">Name</th>
              <th style="padding: 8px 12px; text-align: left; font-size: 13px;">Email</th>
              <th style="padding: 8px 12px; text-align: left; font-size: 13px;">Role</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px solid var(--lc-hairline);"><td style="padding: 8px 12px; font-size: 13px;">Marlene</td><td style="padding: 8px 12px; font-size: 13px;">marlene&#64;<wbr>example.com</td><td style="padding: 8px 12px; font-size: 13px;">Admin</td></tr>
            <tr style="border-bottom: 1px solid var(--lc-hairline);"><td style="padding: 8px 12px; font-size: 13px;">Ben</td><td style="padding: 8px 12px; font-size: 13px;">ben&#64;<wbr>example.com</td><td style="padding: 8px 12px; font-size: 13px;">Member</td></tr>
            <tr><td style="padding: 8px 12px; font-size: 13px;">Aylin</td><td style="padding: 8px 12px; font-size: 13px;">aylin&#64;<wbr>example.com</td><td style="padding: 8px 12px; font-size: 13px;">Member</td></tr>
          </tbody>
        </table>
      </div>`,
  }),
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27: the active toggle is focused as Tab would focus it (in the story view). The options show the ring of `lc-toggle-group` inside their edge (2 px, 6.30:1 light and 6.87:1 dark on the active one); `Highlight` in forced colours. A mouse click shows none (`:focus-visible`).',
      },
    },
  },
  args: {
    size: 'md',
    filters: [
      { key: 'search', label: 'Search', type: 'search', placeholder: 'Filter by name...' },
      { key: 'role', label: 'Role', type: 'select', options: [{ value: 'admin', label: 'Admin' }, { value: 'editor', label: 'Editor' }, { value: 'viewer', label: 'Viewer' }] },
      { key: 'active', label: 'Active', type: 'toggle', options: [{ value: '', label: 'All' }, { value: 'true', label: 'Active only' }] },
    ],
    values: { role: 'editor', active: 'true' },
  },
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.lc-filter-bar__toggle-group [aria-checked="true"]')?.focus({ preventScroll: true });
  },
};
