import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormField, form, min, required } from '@angular/forms/signals';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { RatingComponent } from './rating.component';

const meta: Meta<RatingComponent> = {
  title: 'Form/Rating',
  component: RatingComponent,
  argTypes: {
    max: { control: 'number', description: 'Maximum number of stars. Below 1024 px a star is 44 px wide; more stars than fit at 44 px share the row, at least 24 px each (since 3.64).', table: { defaultValue: { summary: '5' } } },
    size: { control: 'select', options: ['sm', 'md', 'lg'], description: 'Star size: `sm`, `md` or `lg`; `lg` also enlarges the value text', table: { defaultValue: { summary: 'md' } } },
    readonly: { control: 'boolean', description: 'Whether the rating is read-only', table: { defaultValue: { summary: 'false' } } },
    disabled: { control: 'boolean', description: 'Whether the rating is disabled', table: { defaultValue: { summary: 'false' } } },
    required: { control: 'boolean', description: 'Marks the rating as required: `aria-required` and a `*` after the label (since 4.0)', table: { defaultValue: { summary: 'false' } } },
    helperText: { control: 'text', description: 'Helper text below the field (since 4.1); an error replaces it', table: { defaultValue: { summary: 'undefined' } } },
    error: { control: 'text', description: 'Error message below the field (since 4.1): it replaces the helper text, marks the field invalid and wins over the errors of the form', table: { defaultValue: { summary: 'undefined' } } },
    errors: {
      control: false,
      description: 'Since 4.0: the errors of the bound form field, set by `[formField]`. The first message renders below the stars once the user has left the rating',
      table: { type: { summary: 'readonly ValidationError[]' }, defaultValue: { summary: '[]' } },
    },
    touched: {
      control: 'boolean',
      description: 'Since 4.0: whether the user has been in the rating, set by the form. While `false`, `errors` and `invalid` stay silent',
      table: { defaultValue: { summary: 'true' } },
    },
    invalid: {
      control: 'boolean',
      description: 'Since 4.0: marks the rating invalid without a message (danger stars, `aria-invalid="true"`)',
      table: { defaultValue: { summary: 'false' } },
    },
    showValue: { control: 'boolean', description: 'Whether to show the numeric value', table: { defaultValue: { summary: 'false' } } },
    allowHalf: { control: 'boolean', description: 'Whether to allow half-star ratings', table: { defaultValue: { summary: 'false' } } },
    starAriaLabel: {
      control: 'text',
      description: 'Accessible name of each star; `{value}` and `{max}` are replaced (since 3.64)',
      table: { defaultValue: { summary: '{value} of {max} stars' } },
    },
    locale: {
      control: 'text',
      description: 'BCP 47 locale of the number in `showValue` and in the star names (since 3.64): `de-DE` shows `4,5/5`. Empty: the language of the page, else English',
      table: { defaultValue: { summary: "''" } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Rating component for star-based value selection.

Use for a score of stars (a judgement, half steps with \`allowHalf\`); a quantity is \`lc-slider\` or \`lc-number-input\`.

**Key Features:**
- Configurable maximum star count
- Half-star rating support (click the left half of a star; arrow keys step by 0.5)
- Multiple size variants (sm, md, lg)
- Read-only (still focusable, \`aria-readonly\`) and disabled states
- Hover preview with visual feedback
- Keyboard: stars form a radiogroup — Arrow keys step, Home/End jump to the ends
- Helper text below the stars, and an error in its place (\`helperText\`, \`error\`, since 4.1)
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<RatingComponent>;

export const Default: Story = {
  args: { value: 4, max: 5, size: 'md', label: 'Rating', showValue: true },
};

export const Large: Story = {
  args: { value: 3, max: 5, size: 'lg', label: 'Quality', showValue: true },
};

export const Small: Story = {
  args: { value: 5, max: 5, size: 'sm' },
};

export const HalfStars: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Half steps in German: with `locale="de-DE"` (since 3.64) a value of 4.5 reads „4,5/5“, and its star „4,5 von 5 Sternen“.',
      },
    },
  },
  args: { max: 5, size: 'lg', allowHalf: true, label: 'Bewertung', showValue: true, starAriaLabel: '{value} von {max} Sternen', locale: 'de-DE', countLabel: '{count} Bewertungen', count: 128 },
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
        [count]="count"
        [countLabel]="countLabel"
        [starAriaLabel]="starAriaLabel"
        [locale]="locale"
        [readonly]="readonly"
        [disabled]="disabled"
        [ngModel]="average"
      ></lc-rating>`,
  }),
};

/** The average with its count (4.0): the stars read the value, the text the number behind it. */
export const WithCount: Story = {
  args: { max: 5, allowHalf: true, readonly: true, label: 'Average rating', showValue: true, count: 128 },
  render: (args) => ({
    moduleMetadata: { imports: [RatingComponent] },
    props: { ...args, average: 4.5 },
    template: `
      <lc-rating [max]="max" [allowHalf]="allowHalf" [readonly]="readonly" [label]="label"
        [showValue]="showValue" [count]="count" [value]="average" />`,
  }),
};

export const Readonly: Story = {
  args: { value: 4, max: 5, size: 'md', readonly: true, showValue: true },
};

export const Disabled: Story = {
  args: { value: 2, max: 5, size: 'md', disabled: true },
};

export const TenStars: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Below 1024 px a star is a 44 px target. Ten don\'t fit a phone at that width, so they share the row: 32.8 × 44 px each on a 360 px page and 28.8 px on one of 320 px, never less than 24 px. The value goes below them there (since 4.1).',
      },
    },
  },
  args: { value: 7, max: 10, size: 'sm', showValue: true },
};

/** Since 4.1: what doesn't fit the row goes below it, so the value never stands on a star. */
export const InANarrowColumn: Story = {
  name: 'In a Narrow Column (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: where the column is narrower than label, stars and value, the stars go below the label and the value below the stars. Below 1024 px five stars keep their 44 px and ten share the row, at least 24 px each. The column is 288 px wide, the room of a 320 px phone, and a plain `grid-template-columns: 1fr`.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: grid; grid-template-columns: 1fr; gap: var(--lc-space-5); max-inline-size: 288px;">
        <lc-rating label="Kundenbewertung" size="lg" [allowHalf]="true" [value]="4.5" [showValue]="true"
          [count]="38" countLabel="{count} Bewertungen" starAriaLabel="{value} von {max} Sternen" />
        <lc-rating label="Weiterempfehlung" [max]="10" [value]="9" [showValue]="true"
          [count]="38" countLabel="{count} Bewertungen" starAriaLabel="{value} von {max} Sternen" />
      </div>`,
  }),
};

export const Required: Story = {
  args: { max: 5, size: 'md', label: 'Quality', required: true, showValue: true },
};

/** Signal Forms: `[formField]` binds the value; the schema's rules set `required`, and the message shows after the user has left the rating. */
@Component({
  selector: 'lc-story-rating-signal-form',
  imports: [RatingComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 12px; max-width: 420px">
      <lc-rating label="Quality" [formField]="f.stars" />
      <p style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2)">Stars: {{ model().stars }}</p>
    </div>
  `,
})
class RatingSignalFormStoryComponent {
  readonly model = signal({ stars: 0 });
  readonly f = form(this.model, (p) => {
    required(p.stars, { message: 'Rate the quality' });
    // \`required\` does not count the number 0 as empty; \`min\` does.
    min(p.stars, 1, { message: 'Rate the quality' });
  });
}

export const SignalForm: Story = {
  name: 'Signal Form',
  decorators: [moduleMetadata({ imports: [RatingSignalFormStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: `lc-rating` takes part in Signal Forms with `[formField]`. The schema sets `required`; 0 stars is “no value” for the form, so a `min` rule makes it an error. The message shows after the user has left the rating.',
      },
    },
  },
  render: () => ({ template: '<lc-story-rating-signal-form />' }),
};

/** Since 4.1: a helper text below the stars, and an error in its place. */
export const WithHelpAndError: Story = {
  name: 'Help Text and Error',
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'Since 4.1: `helperText` stands 4 px below the field. An `error` takes its place, marks the field invalid and is read with it (`aria-describedby`). A page that checks the value itself sets `error`; under `[formField]` the message of the form shows there.' } },
  },
  render: () => ({
    template: `
      <div style="display: grid; gap: var(--lc-space-5); max-width: 24rem;">
        <lc-rating label="Handover" [value]="4" helperText="Only the team sees the stars of a single project." />
        <lc-rating label="Handover" [required]="true" helperText="Only the team sees the stars of a single project."
          error="Rate the handover before you close the project." />
      </div>`,
  }),
};
