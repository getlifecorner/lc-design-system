import type { Meta, StoryObj } from '@storybook/angular';
import { SectionComponent } from './section.component';

/**
 * Section provides consistent vertical spacing and optional background presets
 * (roles) for page content blocks. Use it to visually separate different content areas
 * within a page layout.
 */
const meta: Meta<SectionComponent> = {
  title: 'Layout/Section',
  component: SectionComponent,
  argTypes: {
    spacing: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg', 'xl'],
      description: 'Vertical padding amount (`--lc-card-padding-*`)',
      table: { defaultValue: { summary: "'md'" } },
    },
    background: {
      control: 'select',
      options: ['none', 'sunken', 'selected'],
      description: 'Background preset: transparent, `--lc-sunken` or `--lc-selected`',
      table: { defaultValue: { summary: "'none'" } },
    },
    noPaddingX: { description: 'Removes horizontal padding', table: { defaultValue: { summary: 'false' } } },
  },

  parameters: {
    docs: {
      description: {
        component: `
Section component for page content grouping with spacing and background.

Use for vertical rhythm and a tint of a page block; a width wrapper is lc-container.

**Key Features:**
- Configurable vertical spacing (none, sm, md, lg, xl)
- Background presets (none, sunken, selected)
- Horizontal padding control (\`noPaddingX\`); vertical padding is \`spacing\`
- Content projection via ng-content
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<SectionComponent>;

export const Default: Story = {
  args: { spacing: 'md', background: 'none' },
  render: (args) => ({
    props: args,
    template: `<lc-section [spacing]="spacing" [background]="background">
      <h3 style="margin: 0 0 8px; font-weight: 600;">Section Title</h3>
      <p style="margin: 0; color: var(--lc-ink-2);">This section has medium spacing and no background color. It provides consistent vertical rhythm between content blocks.</p>
    </lc-section>`,
  }),
};

export const SunkenBackground: Story = {
  name: 'Sunken Background',
  args: { spacing: 'lg', background: 'sunken' },
  render: (args) => ({
    props: args,
    template: `<lc-section [spacing]="spacing" [background]="background">
      <h3 style="margin: 0 0 8px; font-weight: 600;">Featured Content</h3>
      <p style="margin: 0; color: var(--lc-ink-2);">A sunken section separates its content from the page, in both themes.</p>
    </lc-section>`,
  }),
};

export const SelectedBackground: Story = {
  name: 'Selected Background',
  args: { spacing: 'lg', background: 'selected' },
  render: (args) => ({
    props: args,
    template: `<lc-section [spacing]="spacing" [background]="background">
      <h3 style="margin: 0 0 8px; font-weight: 600;">Call to Action</h3>
      <p style="margin: 0;">The selected tint draws attention to important content or a call to action.</p>
    </lc-section>`,
  }),
};

export const SpacingComparison: Story = {
  name: 'Spacing Sizes',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 4px;">
        <lc-section spacing="none" background="sunken">
          <span style="font-size: 13px;">spacing: none</span>
        </lc-section>
        <lc-section spacing="sm" background="sunken">
          <span style="font-size: 13px;">spacing: sm</span>
        </lc-section>
        <lc-section spacing="md" background="sunken">
          <span style="font-size: 13px;">spacing: md (default)</span>
        </lc-section>
        <lc-section spacing="lg" background="sunken">
          <span style="font-size: 13px;">spacing: lg</span>
        </lc-section>
        <lc-section spacing="xl" background="sunken">
          <span style="font-size: 13px;">spacing: xl</span>
        </lc-section>
      </div>`,
  }),
};

export const PageLayout: Story = {
  name: 'Page Sections (Composition)',
  render: () => ({
    template: `
      <div>
        <lc-section spacing="lg" background="none">
          <h2 style="margin: 0 0 8px; font-size: 22px; font-weight: 700;">Welcome to Farnholm</h2>
          <p style="margin: 0; color: var(--lc-ink-2); max-width: 600px;">The workspace for planning tasks, tracking costs, and keeping the documents of your projects together.</p>
        </lc-section>
        <lc-section spacing="lg" background="sunken">
          <h3 style="margin: 0 0 12px; font-weight: 600;">Quick Stats</h3>
          <div style="display: flex; gap: 24px;">
            <div><div style="font-size: 24px; font-weight: 700;">12</div><div style="font-size: 12px; color: var(--lc-ink-2);">Active Tasks</div></div>
            <div><div style="font-size: 24px; font-weight: 700;">3</div><div style="font-size: 12px; color: var(--lc-ink-2);">Projects</div></div>
            <div><div style="font-size: 24px; font-weight: 700;">87%</div><div style="font-size: 12px; color: var(--lc-ink-2);">Completion</div></div>
          </div>
        </lc-section>
        <lc-section spacing="md" background="none">
          <h3 style="margin: 0 0 8px; font-weight: 600;">Recent Activity</h3>
          <p style="margin: 0; color: var(--lc-ink-2);">Your latest updates will appear here once you start working.</p>
        </lc-section>
      </div>`,
  }),
};
