import type { Meta, StoryObj } from '@storybook/angular';
import { TypographyComponent } from './typography.component';

const meta: Meta<TypographyComponent> = {
  title: 'Components/Typography',
  component: TypographyComponent,
  argTypes: {
    variant: { control: 'select', options: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'body1', 'body2', 'subtitle1', 'subtitle2', 'caption', 'overline'] },
    align: {
      control: 'select',
      options: ['start', 'center', 'end', 'justify'],
      description: 'Text alignment: `start` and `end` follow the reading direction (`start` is the left edge in LTR)',
      table: { defaultValue: { summary: "'start'" } },
    },
    color: { control: 'select', options: ['primary', 'secondary', 'disabled', 'danger', 'success', 'warning', 'info'] },
    weight: { control: 'select', options: ['regular', 'medium', 'semibold', 'bold'] },
    transform: { control: 'select', options: ['none', 'uppercase', 'lowercase', 'capitalize'] },
  },

  parameters: {
    docs: {
      description: {
        component: `
Typography component for consistent text styling.

**Key Features:**
- Semantic variants (h1–h6, body1, body2, caption, overline)
- Automatic HTML element mapping per variant
- Text alignment options (start, center, end, justify), following the reading direction
- Color variants (primary, secondary, disabled, success, warning, danger, info)
- Font weight overrides (regular, medium, semibold, bold)
- Text transform (uppercase, lowercase, capitalize)
- Line clamping for text truncation
- Gutter bottom margin option
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<TypographyComponent>;

export const Heading1: Story = {
  args: { variant: 'h1' },
  render: (args) => ({
    props: args,
    template: `<lc-typography [variant]="variant">Heading 1</lc-typography>`,
  }),
};

export const Body1: Story = {
  args: { variant: 'body1' },
  render: (args) => ({
    props: args,
    template: `<lc-typography [variant]="variant">This is body text that demonstrates the default paragraph styling of the design system.</lc-typography>`,
  }),
};

export const AllVariants: Story = {
  name: 'Scale (with tokens)',
  render: () => ({
    template: `
      <div style="background: var(--lc-surface); border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card); padding: var(--lc-card-padding); width: min(760px, 100%); box-sizing: border-box; overflow-wrap: anywhere;">
        <div style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 8px 0; min-width: 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 0 0 180px; max-width: 100%; font-size: var(--lc-text-sm); color: var(--lc-ink-2);">h1 · --lc-font-size-7xl</span>
          <lc-typography variant="h1">Heading 1</lc-typography>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 8px 0; min-width: 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 0 0 180px; max-width: 100%; font-size: var(--lc-text-sm); color: var(--lc-ink-2);">h2 · --lc-font-size-5xl</span>
          <lc-typography variant="h2">Heading 2</lc-typography>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 8px 0; min-width: 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 0 0 180px; max-width: 100%; font-size: var(--lc-text-sm); color: var(--lc-ink-2);">h3 · --lc-font-size-4xl</span>
          <lc-typography variant="h3">Heading 3</lc-typography>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 8px 0; min-width: 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 0 0 180px; max-width: 100%; font-size: var(--lc-text-sm); color: var(--lc-ink-2);">h4 · --lc-font-size-3xl</span>
          <lc-typography variant="h4">Heading 4</lc-typography>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 8px 0; min-width: 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 0 0 180px; max-width: 100%; font-size: var(--lc-text-sm); color: var(--lc-ink-2);">h5 · --lc-font-size-2xl</span>
          <lc-typography variant="h5">Heading 5</lc-typography>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 8px 0; min-width: 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 0 0 180px; max-width: 100%; font-size: var(--lc-text-sm); color: var(--lc-ink-2);">h6 · --lc-font-size-base</span>
          <lc-typography variant="h6">Heading 6</lc-typography>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 8px 0; min-width: 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 0 0 180px; max-width: 100%; font-size: var(--lc-text-sm); color: var(--lc-ink-2);">subtitle1 · --lc-font-size-lg</span>
          <lc-typography variant="subtitle1">Subtitle 1</lc-typography>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 8px 0; min-width: 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 0 0 180px; max-width: 100%; font-size: var(--lc-text-sm); color: var(--lc-ink-2);">subtitle2 · --lc-font-size-sm</span>
          <lc-typography variant="subtitle2">Subtitle 2</lc-typography>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 8px 0; min-width: 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 0 0 180px; max-width: 100%; font-size: var(--lc-text-sm); color: var(--lc-ink-2);">body1 · --lc-font-size-base</span>
          <lc-typography variant="body1">Body 1</lc-typography>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 8px 0; min-width: 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 0 0 180px; max-width: 100%; font-size: var(--lc-text-sm); color: var(--lc-ink-2);">body2 · --lc-font-size-sm</span>
          <lc-typography variant="body2">Body 2</lc-typography>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 8px 0; min-width: 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 0 0 180px; max-width: 100%; font-size: var(--lc-text-sm); color: var(--lc-ink-2);">caption · --lc-font-size-xs</span>
          <lc-typography variant="caption">Caption</lc-typography>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 8px 0; min-width: 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 0 0 180px; max-width: 100%; font-size: var(--lc-text-sm); color: var(--lc-ink-2);">overline · --lc-overline</span>
          <lc-typography variant="overline">Overline</lc-typography>
        </div>
      </div>`,
  }),
};

export const LineClamp: Story = {
  args: { variant: 'body1', lineClamp: 2 },
  render: (args) => ({
    props: args,
    template: `<lc-typography [variant]="variant" [lineClamp]="lineClamp" style="max-width: 300px;">
      This is a very long text that should be clamped to only two lines. The rest of the content will be hidden with an ellipsis indicator.
    </lc-typography>`,
  }),
};
