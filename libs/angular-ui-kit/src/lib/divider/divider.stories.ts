import type { Meta, StoryObj } from '@storybook/angular';
import { DividerComponent } from './divider.component';

const meta: Meta<DividerComponent> = {
  title: 'Layout/Divider',
  component: DividerComponent,
  parameters: {
    docs: {
      description: {
        component: `
A simple divider for visually separating content sections.

**Key Features:**
- Horizontal and vertical orientations
- Solid, dashed, and dotted line styles
- Configurable spacing (none to xl)
- Optional inline label (e.g. "OR")
- Semantic \`role="separator"\`
        `,
      },
    },
  },
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'], description: 'Orientation of the divider line.', table: { defaultValue: { summary: 'horizontal' } } },
    variant: { control: 'select', options: ['solid', 'dashed', 'dotted'], description: 'Line style: `solid` (default), `dashed` or `dotted`.', table: { defaultValue: { summary: 'solid' } } },
    spacing: { control: 'select', options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'], description: 'Space above and below a horizontal line (left and right of a vertical one): `none`, `xs` 4 px, `sm` 8 px, `md` 16 px (default), `lg` 24 px, `xl` 32 px.', table: { defaultValue: { summary: 'md' } } },
    label: { control: 'text', description: 'Optional text label in the middle of a horizontal line (e.g. "OR", "Section"); not drawn on a vertical divider.', table: { defaultValue: { summary: 'undefined' } } },
  },
};

export default meta;
type Story = StoryObj<DividerComponent>;

export const Default: Story = {
  render: () => ({
    template: `
      <p>Content above the divider.</p>
      <lc-divider></lc-divider>
      <p>Content below the divider.</p>`,
  }),
};

export const WithLabel: Story = {
  render: () => ({
    template: `
      <p>Sign in with your account</p>
      <lc-divider label="OR" spacing="lg"></lc-divider>
      <p>Continue with Google</p>`,
  }),
};

export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 4px;">
        <span style="font-size: 12px; color: var(--lc-ink-3);">Solid</span>
        <lc-divider variant="solid" spacing="sm"></lc-divider>
        <span style="font-size: 12px; color: var(--lc-ink-3);">Dashed</span>
        <lc-divider variant="dashed" spacing="sm"></lc-divider>
        <span style="font-size: 12px; color: var(--lc-ink-3);">Dotted</span>
        <lc-divider variant="dotted" spacing="sm"></lc-divider>
      </div>`,
  }),
};

export const Vertical: Story = {
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; height: 40px;">
        <span>Home</span>
        <lc-divider orientation="vertical" spacing="md"></lc-divider>
        <span>About</span>
        <lc-divider orientation="vertical" spacing="md"></lc-divider>
        <span>Contact</span>
      </div>`,
  }),
};

export const Spacing: Story = {
  render: () => ({
    template: `
      <div>
        <p>None</p><lc-divider spacing="none"></lc-divider>
        <p>XS</p><lc-divider spacing="xs"></lc-divider>
        <p>SM</p><lc-divider spacing="sm"></lc-divider>
        <p>MD (default)</p><lc-divider spacing="md"></lc-divider>
        <p>LG</p><lc-divider spacing="lg"></lc-divider>
        <p>XL</p><lc-divider spacing="xl"></lc-divider>
        <p>End</p>
      </div>`,
  }),
};
