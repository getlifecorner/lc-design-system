import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { StackComponent } from './stack.component';

/**
 * Stack is a layout utility that arranges children in a row or column with
 * consistent spacing. It simplifies flexbox patterns by providing props for
 * direction, gap, alignment, justification, and wrapping.
 */
const meta: Meta<StackComponent> = {
  title: 'Layout/Stack',
  component: StackComponent,
  argTypes: {
    orientation: {
      control: 'select',
      options: ['vertical', 'horizontal'],
      description: 'Layout direction (column or row)',
      table: { defaultValue: { summary: 'vertical' } },
    },
    gap: {
      control: 'select',
      options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Spacing between items: `none` 0, `xs` 4, `sm` 7, `md` 14, `lg` 24 or `xl` 32 px (in the roomy density 0, 6, 10, 20, 28 and 40 px from 768 px)',
      table: { defaultValue: { summary: 'md' } },
    },
    align: {
      control: 'select',
      options: ['start', 'center', 'end', 'stretch', 'baseline'],
      description: 'Cross-axis alignment (align-items)',
      table: { defaultValue: { summary: 'stretch' } },
    },
    justify: {
      control: 'select',
      options: ['start', 'center', 'end', 'between', 'around', 'evenly'],
      description: 'Main-axis distribution (justify-content)',
      table: { defaultValue: { summary: 'start' } },
    },
    wrap: { description: 'Whether items wrap to the next line', table: { defaultValue: { summary: 'false' } } },
    fullWidth: { description: 'Whether the stack takes full width of its parent', table: { defaultValue: { summary: 'false' } } },
  },

  parameters: {
    docs: {
      description: {
        component: `
Stack component for flexbox-based layout composition.

Use for a row or column of items without toolbar keys. A row of controls above content with toolbar keys is \`lc-toolbar\`.

**Key Features:**
- Vertical and horizontal direction
- Configurable gap spacing (none, xs, sm, md, lg, xl)
- Alignment and justification options
- Optional wrapping and full-width modes
- Content projection via ng-content
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<StackComponent>;

const childStyle = 'padding: 12px 16px; background: var(--lc-surface); border: 1px solid var(--lc-hairline); color: var(--lc-ink); border-radius: var(--lc-radius-control); font-size: 13px;';

export const Vertical: Story = {
  name: 'Vertical (Default)',
  args: { orientation: 'vertical', gap: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-stack [orientation]="orientation" [gap]="gap">
      <div style="${childStyle}">First item</div>
      <div style="${childStyle}">Second item</div>
      <div style="${childStyle}">Third item</div>
    </lc-stack>`,
  }),
};

export const Horizontal: Story = {
  args: { orientation: 'horizontal', gap: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-stack [orientation]="orientation" [gap]="gap">
      <div style="${childStyle}">One</div>
      <div style="${childStyle}">Two</div>
      <div style="${childStyle}">Three</div>
    </lc-stack>`,
  }),
};

export const SpaceBetween: Story = {
  name: 'Justify: Space Between',
  args: { orientation: 'horizontal', gap: 'md', justify: 'between', fullWidth: true },
  render: (args) => ({
    props: args,
    template: `<lc-stack [orientation]="orientation" [gap]="gap" [justify]="justify" [fullWidth]="fullWidth">
      <div style="${childStyle}">Left</div>
      <div style="${childStyle}">Center</div>
      <div style="${childStyle}">Right</div>
    </lc-stack>`,
  }),
};

export const CenterAligned: Story = {
  name: 'Center Aligned',
  args: { orientation: 'horizontal', gap: 'md', align: 'center' },
  render: (args) => ({
    props: args,
    template: `<lc-stack [orientation]="orientation" [gap]="gap" [align]="align">
      <div style="${childStyle} height: 60px; display: flex; align-items: center;">Tall</div>
      <div style="${childStyle}">Short</div>
      <div style="${childStyle} height: 80px; display: flex; align-items: center;">Taller</div>
    </lc-stack>`,
  }),
};

export const GapSizes: Story = {
  name: 'Gap Comparison',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-bottom: 4px;">gap: xs</div>
          <lc-stack orientation="horizontal" gap="xs">
            <div style="${childStyle}">A</div><div style="${childStyle}">B</div><div style="${childStyle}">C</div>
          </lc-stack>
        </div>
        <div>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-bottom: 4px;">gap: sm</div>
          <lc-stack orientation="horizontal" gap="sm">
            <div style="${childStyle}">A</div><div style="${childStyle}">B</div><div style="${childStyle}">C</div>
          </lc-stack>
        </div>
        <div>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-bottom: 4px;">gap: md</div>
          <lc-stack orientation="horizontal" gap="md">
            <div style="${childStyle}">A</div><div style="${childStyle}">B</div><div style="${childStyle}">C</div>
          </lc-stack>
        </div>
        <div>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-bottom: 4px;">gap: lg</div>
          <lc-stack orientation="horizontal" gap="lg">
            <div style="${childStyle}">A</div><div style="${childStyle}">B</div><div style="${childStyle}">C</div>
          </lc-stack>
        </div>
        <div>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-bottom: 4px;">gap: xl</div>
          <lc-stack orientation="horizontal" gap="xl">
            <div style="${childStyle}">A</div><div style="${childStyle}">B</div><div style="${childStyle}">C</div>
          </lc-stack>
        </div>
      </div>`,
  }),
};

export const Wrapping: Story = {
  name: 'With Wrapping',
  args: { orientation: 'horizontal', gap: 'sm', wrap: true },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 300px; border: 1px dashed var(--lc-hairline); padding: 12px; border-radius: 6px;">
        <lc-stack [orientation]="orientation" [gap]="gap" [wrap]="wrap">
          <div style="${childStyle}">Tag One</div>
          <div style="${childStyle}">Tag Two</div>
          <div style="${childStyle}">Tag Three</div>
          <div style="${childStyle}">Tag Four</div>
          <div style="${childStyle}">Tag Five</div>
          <div style="${childStyle}">Tag Six</div>
        </lc-stack>
      </div>`,
  }),
};

export const FormLayout: Story = {
  name: 'Form Layout (Composition)',
  decorators: [moduleMetadata({ imports: [InputComponent, ButtonComponent] })],
  render: () => ({
    template: `
      <div style="max-width: 420px; background: var(--lc-surface); border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card); padding: var(--lc-card-padding);">
        <lc-stack orientation="vertical" gap="lg">
          <lc-input label="Full name" placeholder="Clara Bennett" />
          <lc-stack orientation="horizontal" gap="md" [fullWidth]="true">
            <div style="flex: 2; min-width: 0;"><lc-input label="City" placeholder="Farnholm" /></div>
            <div style="flex: 1; min-width: 0;"><lc-input label="ZIP" placeholder="12345" /></div>
          </lc-stack>
          <lc-stack orientation="horizontal" gap="sm" justify="end">
            <lc-button variant="outline">Cancel</lc-button>
            <lc-button variant="primary">Save</lc-button>
          </lc-stack>
        </lc-stack>
      </div>`,
  }),
};
