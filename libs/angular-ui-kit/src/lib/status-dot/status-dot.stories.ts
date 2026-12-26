import type { Meta, StoryObj } from '@storybook/angular';
import { StatusDotComponent } from './status-dot.component';

const meta: Meta<StatusDotComponent> = {
  title: 'Data Display/Status Dot',
  component: StatusDotComponent,
  parameters: {
    docs: {
      description: {
        component: `
The Status Dot is the traffic-light atom for item states in list rows, rails
and boards.

Use for a state with no words, where the row name carries the meaning; a state with a word is lc-badge with dot.

**Key Features:**
- The seven tones of the kit: \`neutral\`, \`primary\`, \`success\`, \`warning\`, \`danger\`, \`info\`, \`pending\`
- A priority in four steps (since 4.0): \`danger\`, \`high\`, \`medium\`, \`neutral\`
- Optional pulse animation for in-progress states (static under \`prefers-reduced-motion\`)
- Decorative by default; pass \`label\` to expose the state to assistive technology
        `,
      },
    },
  },
  argTypes: {
    tone: {
      control: 'select',
      options: ['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'pending', 'high', 'medium'],
      description: 'What the dot says: one of the seven tones, or a priority step `high` or `medium` (between `danger` and `neutral`, since 4.0)',
      table: { defaultValue: { summary: 'neutral' } },
    },
    size: {
      control: 'select',
      options: ['sm', 'md'],
      description: 'Dot size: `sm` (6 px, for dense rows) or `md` (8 px, default)',
      table: { defaultValue: { summary: 'md' } },
    },
    pulse: {
      control: 'boolean',
      description: 'Pulse animation for in-progress states (static under prefers-reduced-motion)',
      table: { defaultValue: { summary: 'false' } },
    },
    label: {
      control: 'text',
      description: 'Accessible label for the state; without it the dot is decorative and hidden from assistive technology',
      table: { defaultValue: { summary: "''" } },
    },
  },
};

export default meta;
type Story = StoryObj<StatusDotComponent>;

export const Default: Story = {
  args: { tone: 'primary', pulse: true, label: 'In progress' },
};

export const AllTones: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; font-size: 14px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <lc-status-dot tone="success" label="Done" /> Done
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <lc-status-dot tone="primary" [pulse]="true" label="In progress" /> In progress (pulse)
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <lc-status-dot tone="warning" label="Waiting" /> Waiting
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <lc-status-dot tone="danger" label="Blocked" /> Blocked
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <lc-status-dot tone="neutral" label="Open" /> Open
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <lc-status-dot tone="pending" label="Queued" /> Queued
        </div>
      </div>`,
  }),
};

export const InListRows: Story = {
  parameters: {
    docs: { description: { story: 'The `sm` size in a dense list, one row per item.' } },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; max-width: 360px; font-size: 13px;">
        <div style="display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--lc-divider);">
          <lc-status-dot tone="primary" size="sm" [pulse]="true" label="In progress" />
          <span style="flex: 1;">Plan the courtyard beds</span>
          <span style="color: var(--lc-ink-3);">Phase 2</span>
        </div>
        <div style="display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--lc-divider);">
          <lc-status-dot tone="danger" size="sm" label="Blocked" />
          <span style="flex: 1;">Irrigation sign-off</span>
          <span style="color: var(--lc-ink-3);">Phase 2</span>
        </div>
        <div style="display: flex; align-items: center; gap: 8px; padding: 6px 0;">
          <lc-status-dot tone="success" size="sm" label="Done" />
          <span style="flex: 1;">Site visit</span>
          <span style="color: var(--lc-ink-3);">Phase 1</span>
        </div>
      </div>`,
  }),
};

/** Since 4.0: a priority in four steps, always with its word beside the dot. */
export const Priorities: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: `danger`, `high`, `medium` and `neutral`. Every tone has at least 3:1 on the page and on a card in both themes. The colours alone do not tell the steps apart for everyone, so the word stays beside the dot.',
      },
    },
  },
  render: () => ({
    template: `
      <ul style="display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; font-size: 14px;">
        <li style="display: flex; align-items: center; gap: 8px;"><lc-status-dot tone="danger" /> Critical</li>
        <li style="display: flex; align-items: center; gap: 8px;"><lc-status-dot tone="high" /> High</li>
        <li style="display: flex; align-items: center; gap: 8px;"><lc-status-dot tone="medium" /> Medium</li>
        <li style="display: flex; align-items: center; gap: 8px;"><lc-status-dot tone="neutral" /> Low</li>
      </ul>`,
  }),
};
