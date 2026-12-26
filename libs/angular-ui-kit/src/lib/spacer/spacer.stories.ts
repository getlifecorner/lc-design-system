import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { SpacerComponent } from './spacer.component';

/**
 * Spacer is a utility component that creates space between elements.
 * Use `auto` to push elements apart (flex grow), or fixed sizes for
 * consistent spacing without relying on margins.
 */
const meta: Meta<SpacerComponent> = {
  title: 'Layout/Spacer',
  component: SpacerComponent,
  argTypes: {
    size: {
      control: 'select',
      options: ['auto', 'xs', 'sm', 'md', 'lg', 'xl'],
      description: 'auto = flex-grow (fills available space), fixed sizes add specific gaps',
      table: { defaultValue: { summary: 'auto' } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Spacer component for adding vertical or flexible spacing.

Use for one fixed gap in a flow; gaps between the items of a row or column are \`lc-stack\` with \`gap\`.

**Key Features:**
- Fixed, density-aware spacing sizes (xs, sm, md, lg, xl)
- Auto (flex-grow) mode for filling available space
- Host class binding for layout integration
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<SpacerComponent>;

const card = 'background: var(--lc-surface); border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card); padding: var(--lc-card-padding); display: flex; flex-direction: column;';
const row = 'padding: var(--lc-space-2) var(--lc-space-3); background: var(--lc-sunken); border-radius: var(--lc-radius-badge); font-size: var(--lc-text-sm); color: var(--lc-ink-2);';

export const Auto: Story = {
  name: 'Auto (Push Apart)',
  render: () => ({
    template: `
      <div style="${card} height: 220px; max-width: 360px; gap: 8px;">
        <div style="${row}">Header area</div>
        <lc-spacer size="auto"></lc-spacer>
        <div style="${row}">Footer pushed to the bottom</div>
      </div>`,
  }),
};

export const FixedSizes: Story = {
  name: 'Fixed Size Comparison',
  render: () => ({
    template: `
      <div style="max-width: 360px; background: var(--lc-sheet); padding: var(--lc-gap, 12px);">
        <div style="${card} gap: 0;">
          <div style="${row}">Content above xs</div>
          <lc-spacer size="xs"></lc-spacer>
          <div style="${row}">Content above sm</div>
          <lc-spacer size="sm"></lc-spacer>
          <div style="${row}">Content above md</div>
          <lc-spacer size="md"></lc-spacer>
          <div style="${row}">Content above lg</div>
          <lc-spacer size="lg"></lc-spacer>
          <div style="${row}">Content above xl</div>
          <lc-spacer size="xl"></lc-spacer>
          <div style="${row}">Last content</div>
        </div>
      </div>`,
  }),
};

export const HorizontalAuto: Story = {
  name: 'Horizontal Auto (Push Apart)',
  render: () => ({
    template: `
      <div style="max-width: 560px; background: var(--lc-sheet); padding: var(--lc-gap, 12px);">
        <div style="display: flex; align-items: center; background: var(--lc-surface); border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card); padding: var(--lc-space-3) var(--lc-card-padding);">
          <span style="font-weight: 600; color: var(--lc-ink);">Farnholm</span>
          <lc-spacer size="auto"></lc-spacer>
          <span style="font-size: var(--lc-text-sm); color: var(--lc-ink-2);">Dana Ortiz</span>
        </div>
      </div>`,
  }),
};

export const CardLayout: Story = {
  name: 'In Card Layout (Composition)',
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  render: () => ({
    template: `
      <div style="${card} height: 240px; max-width: 300px; gap: 4px;">
        <div style="font-weight: 600; color: var(--lc-ink);">Team plan</div>
        <div style="font-size: var(--lc-text-sm); color: var(--lc-ink-2);">Unlimited projects and members.</div>
        <lc-spacer size="auto"></lc-spacer>
        <div style="font-size: var(--lc-title, 24px); font-weight: 700; color: var(--lc-ink); font-variant-numeric: tabular-nums;">€29<span style="font-size: var(--lc-text-sm); font-weight: 400; color: var(--lc-ink-2);"> / month</span></div>
        <lc-spacer size="sm"></lc-spacer>
        <lc-button variant="primary" [fullWidth]="true">Upgrade</lc-button>
      </div>`,
  }),
};
