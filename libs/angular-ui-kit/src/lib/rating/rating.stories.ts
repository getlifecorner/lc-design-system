import { FormsModule } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular';
import { RatingComponent } from './rating.component';

const meta: Meta<RatingComponent> = {
  title: 'Form/Rating',
  component: RatingComponent,
  argTypes: {
    max: { control: 'number' },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    readonly: { control: 'boolean' },
    disabled: { control: 'boolean' },
    showValue: { control: 'boolean' },
    allowHalf: { control: 'boolean' },
    starAriaLabel: {
      control: 'text',
      description: 'Accessible name of each star; `{value}` and `{max}` are replaced (since 3.64)',
      table: { defaultValue: { summary: '{value} of {max} stars' } },
    },
    locale: {
      control: 'text',
      description: 'BCP 47 locale of the number in `showValue` and in the star names (since 3.64): `de-DE` shows `4,5/5`. Empty: the number as it is (`4.5/5`)',
      table: { defaultValue: { summary: "''" } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Rating component for star-based value selection.

**Key Features:**
- Configurable maximum star count
- Half-star rating support (click the left half of a star; arrow keys step by 0.5)
- Multiple size variants (sm, md, lg)
- Read-only (still focusable, \`aria-readonly\`) and disabled states
- Hover preview with visual feedback
- Keyboard: stars form a radiogroup — Arrow keys step, Home/End jump to the ends
- ControlValueAccessor integration for reactive forms
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<RatingComponent>;

export const Default: Story = {
  args: { max: 5, size: 'md', label: 'Bewertung', showValue: true, starAriaLabel: '{value} von {max} Sternen' },
};

export const Large: Story = {
  args: { max: 5, size: 'lg', label: 'Qualität', showValue: true },
};

export const Small: Story = {
  args: { max: 5, size: 'sm' },
};

export const HalfStars: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Half steps in German: with `locale="de-DE"` (since 3.64) a value of 4.5 reads „4,5/5“, and its star „4,5 von 5 Sternen“.',
      },
    },
  },
  args: { max: 5, size: 'lg', allowHalf: true, label: 'Bewertung', showValue: true, starAriaLabel: '{value} von {max} Sternen', locale: 'de-DE' },
  render: (args) => ({
    moduleMetadata: { imports: [RatingComponent, FormsModule] },
    props: { ...args, readonly: args.readonly ?? false, disabled: args.disabled ?? false, average: 4.5 },
    template: `
      <lc-rating
        [max]="max"
        [size]="size"
        [allowHalf]="allowHalf"
        [label]="label"
        [showValue]="showValue"
        [starAriaLabel]="starAriaLabel"
        [locale]="locale"
        [readonly]="readonly"
        [disabled]="disabled"
        [ngModel]="average"
      ></lc-rating>`,
  }),
};

export const Readonly: Story = {
  args: { max: 5, size: 'md', readonly: true, showValue: true },
};

export const Disabled: Story = {
  args: { max: 5, size: 'md', disabled: true },
};

export const TenStars: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Below 1024 px a star is a 44 px target. Ten don\'t fit a phone at that width, so they share the row: 29 × 44 px each on a 360 px page (since 3.64), never less than 24 px.',
      },
    },
  },
  args: { max: 10, size: 'sm', showValue: true },
};
