import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import type { Meta, StoryObj } from '@storybook/angular';
import { componentWrapperDecorator, moduleMetadata } from '@storybook/angular';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { ColorPickerComponent } from './color-picker.component';

const meta: Meta<ColorPickerComponent> = {
  title: 'Form/Color Picker',
  component: ColorPickerComponent,
  decorators: [
    moduleMetadata({ imports: [CardComponent] }),
    componentWrapperDecorator((story) => `<lc-card style="display: block; max-width: 28rem">${story}</lc-card>`),
  ],
  argTypes: {
    label: {
      control: 'text',
      description: 'The visible label. It names the colour field, the hex field and the palette',
      table: { defaultValue: { summary: 'undefined' } },
    },
    value: {
      control: 'text',
      description: 'The colour as `#rrggbb`, two-way: `[(value)]="colour"`. An empty string is no colour yet',
      table: { defaultValue: { summary: "'#1a6a79'" } },
    },
    swatches: {
      control: 'object',
      description: 'The colours of the palette as `#rrggbb`; `[]` shows none',
      table: { defaultValue: { summary: 'twelve colours (since 4.0)' } },
    },
    swatchNames: {
      control: 'object',
      description:
        'The names of the swatches in the same order (since 4.0): the accessible name and the tooltip. A swatch without a name is named by its value',
      table: { defaultValue: { summary: "'Red', 'Orange', … 'Grey' for the default palette" } },
    },
    showInput: {
      control: 'boolean',
      description:
        'Shows the field with the hex value above the palette. Without it the last dot of the palette, a colour wheel, opens the colour dialog of the browser',
      table: { defaultValue: { summary: 'true' } },
    },
    disabled: { control: 'boolean', description: 'Prevents interaction', table: { defaultValue: { summary: 'false' } } },
    helperText: { control: 'text', description: 'Helper text below the field (since 4.1); an error replaces it', table: { defaultValue: { summary: 'undefined' } } },
    error: { control: 'text', description: 'Error message below the field (since 4.1): it replaces the helper text, marks the field invalid and wins over the errors of the form', table: { defaultValue: { summary: 'undefined' } } },
    ariaLabel: {
      control: 'text',
      description: 'Accessible name of the picker when no visible `label` is set',
      table: { defaultValue: { summary: "'Color picker'" } },
    },
    hexAriaLabel: {
      control: 'text',
      description: 'Accessible name of the hex field (after `label` and a dash when set)',
      table: { defaultValue: { summary: "'Hex color value'" } },
    },
    swatchesAriaLabel: {
      control: 'text',
      description: 'Accessible name of the palette (after `label` and a dash when set)',
      table: { defaultValue: { summary: "'Color swatches'" } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Color picker component for selecting colors from swatches or custom input.

Use it for a colour value with swatches and a hex input. Files from the disk are \`lc-file-upload\`.

**Key Features:**
- A palette of round swatches (a radiogroup: Arrow keys / Home / End move the selection); each swatch has a name (since 4.0)
- Any other colour through the colour dialog of the browser, labelled by \`label\`
- A field for the hex value: \`#1a6a79\`, \`1a6a79\` or \`#abc\`; an unfinished value goes back to the colour in use
- \`[showInput]="false"\` shows the palette alone; its last dot, a colour wheel, opens the dialog
- The picker fills its column as every field does. A swatch takes the pointer on 30 px; below 1024 px and on a touch screen it is 44 px
- Disabled state support
- Helper text below the picker, and an error in its place (\`helperText\`, \`error\`, since 4.1)
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<ColorPickerComponent>;

const PROJECT_COLOURS = ['#0a8a9f', '#dd551b', '#6a4fd0', '#b07700', '#2a72d8', '#d94f8a'];

export const Default: Story = {
  args: { label: 'Project colour', showInput: true },
};

/** The six area colours of the kit, with names of their own. */
export const CustomSwatches: Story = {
  args: {
    label: 'Project colour',
    value: '#0a8a9f',
    swatches: PROJECT_COLOURS,
    swatchNames: ['Teal', 'Orange', 'Purple', 'Amber', 'Blue', 'Pink'],
    showInput: true,
  },
};

/** `[showInput]="false"`: a few colours to choose from, and the wheel for any other one. */
export const NoInput: Story = {
  name: 'Palette Only',
  args: { ...CustomSwatches.args, showInput: false },
};

/** A colour that isn't in the palette stands in the middle of the wheel. */
export const OwnColour: Story = {
  name: 'Palette Only, Own Colour',
  args: { ...NoInput.args, value: '#8a5a2b' },
};

/** Near white and near black keep a thin edge on both grounds, and the check takes the ink that stands out. */
export const LightAndDark: Story = {
  name: 'Light and Dark Colours',
  args: {
    label: 'Colour of the sign',
    value: '#f4efe0',
    swatches: ['#ffffff', '#f4efe0', '#ffcc00', '#9fd3c0', '#23303a', '#000000'],
    swatchNames: ['White', 'Sand', 'Yellow', 'Mint', 'Slate', 'Black'],
  },
};

/** A Signal Form (since 4.0): `[formField]` binds the value, the state and the errors. */
@Component({
  selector: 'lc-story-color-form',
  imports: [ColorPickerComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: var(--lc-space-3)">
      <lc-color-picker label="Brand colour" [formField]="f.colour" />
      <p style="margin: 0; color: var(--lc-ink-2); font-size: var(--lc-text-sm)">Saved colour: {{ model().colour || 'none' }}</p>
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

export const Disabled: Story = {
  args: { label: 'Brand colour', disabled: true },
};

export const NoSwatches: Story = {
  name: 'Field Only',
  args: { label: 'Brand colour', swatches: [], showInput: true },
};

export const GermanDe: Story = {
  name: 'German Texts DE',
  args: {
    label: 'Projektfarbe',
    value: '#dd551b',
    swatches: PROJECT_COLOURS,
    swatchNames: ['Türkis', 'Orange', 'Violett', 'Bernstein', 'Blau', 'Rosa'],
    hexAriaLabel: 'Farbwert als Hexzahl',
    swatchesAriaLabel: 'Farbauswahl',
  },
  decorators: [componentWrapperDecorator((story) => `<div lang="de">${story}</div>`)],
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  args: { label: 'Project colour', showInput: true },
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27: the native colour input is focused as Tab would focus it (in the story view). It shows the ring of the kit instead of the browser default, and `Highlight` in forced colours. A mouse click shows none (`:focus-visible`).',
      },
    },
  },
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.color-picker__native')?.focus({ preventScroll: true });
  },
};

/** Since 4.1: a helper text below the picker, and an error in its place. */
export const WithHelpAndError: Story = {
  name: 'Help Text and Error',
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'Since 4.1: `helperText` stands 4 px below the field. An `error` takes its place, marks the field invalid and is read with it (`aria-describedby`). A page that checks the value itself sets `error`; under `[formField]` the message of the form shows there. The palette is described by the same line as the field, so it is read there too where the palette stands alone.' } },
  },
  render: () => ({
    props: { colours: PROJECT_COLOURS, names: ['Teal', 'Orange', 'Purple', 'Amber', 'Blue', 'Pink'] },
    template: `
      <div style="display: grid; gap: var(--lc-space-5);">
        <lc-color-picker label="Project colour" [swatches]="colours" [swatchNames]="names" value="#0a8a9f"
          helperText="Marks the project in the calendar and on the board." />
        <lc-color-picker label="Project colour" [swatches]="colours" [swatchNames]="names" value="#2a72d8"
          helperText="Marks the project in the calendar and on the board."
          error="Ostkai courtyard already has this blue. Choose another colour." />
        <lc-color-picker label="Project colour" [showInput]="false" [swatches]="colours" [swatchNames]="names" value="#2a72d8"
          error="Ostkai courtyard already has this blue. Choose another colour." />
      </div>`,
  }),
};
