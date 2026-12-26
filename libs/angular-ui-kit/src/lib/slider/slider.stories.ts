import type { Meta, StoryObj } from '@storybook/angular';
import { SliderComponent } from './slider.component';

const meta: Meta<SliderComponent> = {
  title: 'Form/Slider',
  component: SliderComponent,
  argTypes: {
    label: { control: 'text', description: 'Label above the track; it also names the slider', table: { defaultValue: { summary: 'undefined' } } },
    ariaLabel: { control: 'text', description: 'Accessible name when no visible `label` names the slider (since 4.0); a `label` wins', table: { defaultValue: { summary: 'undefined' } } },
    min: { control: 'number', description: 'Minimum value', table: { defaultValue: { summary: '0' } } },
    max: { control: 'number', description: 'Maximum value', table: { defaultValue: { summary: '100' } } },
    step: { control: 'number', description: 'Step increment', table: { defaultValue: { summary: '1' } } },
    showValue: { control: 'boolean', description: 'Whether to show the current value', table: { defaultValue: { summary: 'true' } } },
    disabled: { control: 'boolean', description: 'Disabled state', table: { defaultValue: { summary: 'false' } } },
    showTicks: { control: 'boolean', description: 'A dot per step when there are at most 10 steps (since 4.0).', table: { defaultValue: { summary: 'false' } } },
    showRange: { control: 'boolean', description: 'The two ends of the range under the track (since 4.0).', table: { defaultValue: { summary: 'false' } } },
  },

  parameters: {
    docs: {
      description: {
        component: `
Slider component for selecting a numeric value within a range.

Use for an approximate value in a bounded range where the position matters; an exact number the reader types is \`lc-number-input\`.

**Key Features:**
- Configurable min, max, and step values
- Visual fill track indicating current position
- Optional value label display
- A 4 px track with a 20 px thumb; optional dots per step (\`showTicks\`) and range ends (\`showRange\`), since 4.0
- Disabled state support
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<SliderComponent>;

export const Default: Story = {
  args: { value: 40, min: 0, max: 100, step: 1, label: 'Volume', showValue: true, disabled: false },
};

export const WithStep: Story = {
  args: { value: 70, min: 0, max: 100, step: 10, label: 'Brightness', showValue: true, showRange: true },
};

/** Few steps read as dots on the track (since 4.0): the filled dots are the steps reached. */
export const WithTicks: Story = {
  args: { value: 4, min: 1, max: 8, step: 1, label: 'Guests', showValue: true, showTicks: true, showRange: true },
};

export const Disabled: Story = {
  args: { value: 55, min: 0, max: 100, step: 1, label: 'Locked', showValue: true, disabled: true },
};

export const NoLabel: Story = {
  parameters: {
    docs: { description: { story: 'Without a visible label the value stands on its own, and `ariaLabel` names the slider for a screen reader (since 4.0).' } },
  },
  args: { value: 20, min: 0, max: 50, step: 1, ariaLabel: 'Seats', showValue: true },
};

export const NoValue: Story = {
  args: { value: 30, min: 0, max: 100, step: 1, label: 'Contrast', showValue: false },
};

export const OffsetRange: Story = {
  args: { value: 14.5, min: 10, max: 20, step: 0.5, label: 'Level', showValue: true },
};
