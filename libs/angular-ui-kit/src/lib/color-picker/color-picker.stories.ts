import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ColorPickerComponent } from './color-picker.component';

const meta: Meta<ColorPickerComponent> = {
  title: 'Form/Color Picker',
  component: ColorPickerComponent,
  argTypes: {
    showInput: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },

  parameters: {
    docs: {
      description: {
        component: `
Color picker component for selecting colors from swatches or custom input.

**Key Features:**
- Predefined color swatch palette (a radiogroup — Arrow keys / Home / End move the selection)
- Native browser color picker integration, labelled by \`label\`
- Hex color text input with validation
- Disabled state support
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too
`,
      },
    },
  },
};

/** A Signal Form (since 4.0): `[formField]` binds the value, the state and the errors. */
@Component({
  selector: 'lc-story-color-form',
  imports: [ColorPickerComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 12px; max-width: 360px">
      <lc-color-picker label="Brand colour" [formField]="f.colour" />
      <p style="margin: 0">Saved colour: {{ model().colour || 'none' }}</p>
    </div>`,
})
class ColorPickerFormStoryComponent {
  protected readonly model = signal({ colour: '' });
  protected readonly f = form(this.model, (p) => {
    required(p.colour, { message: 'Pick a colour for the brand.' });
  });
}

export const SignalForm: Story = {
  name: 'Signal Form (required)',
  decorators: [moduleMetadata({ imports: [ColorPickerFormStoryComponent] })],
  parameters: { controls: { disable: true } },
  render: () => ({ template: '<lc-story-color-form />' }),
};


export default meta;
type Story = StoryObj<ColorPickerComponent>;

export const Default: Story = {
  args: { label: 'Farbe wählen', showInput: true },
};

export const CustomSwatches: Story = {
  args: {
    label: 'Markenfarben',
    swatches: ['#1e40af', '#1d4ed8', '#3b82f6', '#60a5fa', '#93c5fd', '#dbeafe'],
    showInput: true,
  },
};

export const NoInput: Story = {
  args: { label: 'Farbe', showInput: false },
};

export const Disabled: Story = {
  args: { label: 'Gesperrt', disabled: true },
};

export const NoSwatches: Story = {
  args: { label: 'Freie Auswahl', swatches: [], showInput: true },
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  args: { label: 'Farbe wählen', showInput: true },
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27: the native colour input is focused as Tab would focus it (in the story view). It shows the kit ring instead of the browser default (2.29:1 in dark): 2 px `--lc-mark`, 2 px outside (5.95:1 light, 8.74:1 dark on the page), `Highlight` in forced colours. A mouse click shows none (`:focus-visible`).',
      },
    },
  },
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.color-picker__native')?.focus({ preventScroll: true });
  },
};
