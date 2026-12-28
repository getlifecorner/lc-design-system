import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, validate } from '@angular/forms/signals';
import { moduleMetadata } from '@storybook/angular';
import type { Meta, StoryObj } from '@storybook/angular';
import { FormsModule } from '@angular/forms';
import { TagInputComponent } from './tag-input.component';
import { ChipComponent } from '@lifecorner/angular-ui-kit/chip';

const meta: Meta<TagInputComponent> = {
  title: 'Form/Tag Input',
  component: TagInputComponent,
  tags: ['autodocs'],
  argTypes: {
    separator: {
      control: 'radio',
      options: ['enter', 'comma', 'both'],
      description: 'Key(s) used to confirm a new tag',
      table: { defaultValue: { summary: 'both' } },
    },
    maxTags: { control: 'number', description: 'Maximum number of tags allowed (unlimited by default)', table: { defaultValue: { summary: 'Infinity' } } },
    allowDuplicates: { control: 'boolean', description: 'Allow duplicate tag values', table: { defaultValue: { summary: 'false' } } },
    removable: { control: 'boolean', description: 'Show remove button on each tag', table: { defaultValue: { summary: 'true' } } },
    disabled: { control: 'boolean', description: 'Disable the entire input', table: { defaultValue: { summary: 'false' } } },
    placeholder: { control: 'text', description: 'Placeholder text for the input field', table: { defaultValue: { summary: 'Add tag…' } } },
    label: { control: 'text', description: 'Label shown above the input', table: { defaultValue: { summary: "''" } } },
    helperText: { control: 'text', description: 'Helper text below the field (since 4.1); an error replaces it', table: { defaultValue: { summary: 'undefined' } } },
    error: { control: 'text', description: 'Error message below the field (since 4.1): it replaces the helper text, marks the field invalid and wins over the errors of the form', table: { defaultValue: { summary: 'undefined' } } },
    ariaLabel: { control: 'text', description: 'Accessible name when no visible `label` names the field (since 4.0); a `label` wins, and without either the placeholder names it', table: { defaultValue: { summary: 'undefined' } } },
  },
  parameters: {
    docs: {
      description: {
        component: `
Tag input component for entering and managing multiple tags.

Use for free words typed with Enter or a comma. Tags from a list of known values are \`lc-combobox\` with \`multiple\`; shown tags are \`lc-chip\`.

**Key Features:**
- Configurable separators (Enter, comma, or both)
- Duplicate tag prevention (toggleable)
- Maximum tag limit — the input turns read-only once it is reached
- Autocomplete suggestions dropdown (listbox: ArrowUp/ArrowDown to highlight, Enter to pick, Escape to close)
- Remove tags via × button or Backspace
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too
- Disabled state support
- Accessible keyboard navigation
- Helper text below the field, and an error in its place (\`helperText\`, \`error\`, since 4.1)
- CSS hook \`--lc-chip-radius\` (default half the height of one line, a pill): the corners of the tags, on the field or any ancestor, as for \`lc-chip\` (since 4.2)
        `,
      },
    },
  },
};
/** A Signal Form (since 4.0): `[formField]` binds the tags, the state and the errors. */
@Component({
  selector: 'lc-story-tag-form',
  imports: [TagInputComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 12px; max-width: 360px">
      <lc-tag-input label="Keywords" placeholder="Add a keyword" [formField]="f.tags" />
      <p style="margin: 0">Saved: {{ model().tags.length }} keywords</p>
    </div>`,
})
class TagFormStoryComponent {
  protected readonly model = signal<{ tags: string[] }>({ tags: [] });
  protected readonly f = form(this.model, (p) => {
    validate(p.tags, ({ value }) => (value().length > 0 ? undefined : { kind: 'tags', message: 'Add at least one keyword.' }));
  });
}

export const SignalForm: Story = {
  name: 'Signal Form (required)',
  decorators: [moduleMetadata({ imports: [TagFormStoryComponent] })],
  parameters: { controls: { disable: true } },
  render: () => ({ template: '<lc-story-tag-form />' }),
};


export default meta;
type Story = StoryObj<TagInputComponent>;

/**
 * Since 3.36: the behaviour args of the stories with their own `render`, with
 * the component defaults when a control is untouched, so every control shown
 * takes effect and the default rendering stays the same.
 */
const behaviour = (args: Story['args'] = {}) => ({
  separator: args.separator ?? 'both',
  maxTags: args.maxTags ?? Infinity,
  allowDuplicates: args.allowDuplicates ?? false,
  removable: args.removable ?? true,
  disabled: args.disabled ?? false,
});

/** The bindings of `behaviour()` on an `lc-tag-input`. */
const BEHAVIOUR_BINDINGS =
  '[separator]="separator" [maxTags]="maxTags" [allowDuplicates]="allowDuplicates" [removable]="removable" [disabled]="disabled"';

export const Default: Story = {
  parameters: {
    docs: { description: { story: 'Basic tag input with default settings. Press Enter to add tags.' } },
  },
  args: {
    placeholder: 'Add a tag…',
    label: 'Tags',
  },
};

export const WithMaxTags: Story = {
  parameters: {
    docs: { description: { story: 'The input turns read-only after reaching the maximum tag limit and says so in its placeholder.' } },
  },
  args: {
    placeholder: 'Max 3 tags…',
    maxTags: 3,
    label: 'Limited Tags',
  },
};

export const WithSuggestions: Story = {
  parameters: {
    docs: { description: { story: 'Autocomplete dropdown filtered by the current input value. Use ArrowUp/ArrowDown and Enter to pick a suggestion.' } },
  },
  args: {
    placeholder: 'Start typing…',
    suggestions: ['Red', 'Green', 'Blue', 'Yellow', 'Orange', 'Purple', 'Teal', 'Grey'],
    label: 'Colour',
  },
};

export const AllowDuplicates: Story = {
  parameters: {
    docs: { description: { story: 'Duplicates are permitted — the same tag value can be added multiple times.' } },
  },
  args: {
    placeholder: 'Duplicates allowed…',
    allowDuplicates: true,
  },
};

export const NotRemovable: Story = {
  parameters: {
    docs: { description: { story: 'Tags cannot be removed once added.' } },
  },
  args: {
    value: ['Roof garden', 'Irrigation'],
    removable: false,
  },
};

export const Disabled: Story = {
  parameters: {
    docs: { description: { story: 'Fully disabled state — no interaction possible.' } },
  },
  args: {
    disabled: true,
    label: 'Disabled',
  },
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27: the story adds the tag "Kostenstellenverantwortung" as typing and Enter would, then focuses its × as Tab would (in the story view). The remove button shows the kit ring at full opacity: 2 px `--lc-focus`, 2 px outside (5.4:1 light, 5.6:1 dark on the chip), `Highlight` in forced colours. A mouse click shows none (`:focus-visible`). The field keeps its focus border under the pointer too. The host sets `lang="de"` (since 3.35), so at 360 px the tag hyphenates: „Kostenstellenverant-/wortung“, a 186 × 45.2 px chip.',
      },
    },
  },
  args: {
    placeholder: 'Schlagwort hinzufügen…',
    label: 'Schlagwörter',
    removeAriaLabel: 'Entfernen',
  },
  render: (args) => ({
    moduleMetadata: { imports: [TagInputComponent] },
    props: { ...args, ...behaviour(args) },
    template: `<lc-tag-input lang="de" [label]="label" [placeholder]="placeholder" [removeAriaLabel]="removeAriaLabel" ${BEHAVIOUR_BINDINGS}></lc-tag-input>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const input = canvasElement.querySelector<HTMLInputElement>('.lc-tag-input__input');
    if (!input) return;
    input.focus({ preventScroll: true });
    input.value = 'Kostenstellenverantwortung';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    // Let change detection see the typed value first (as between real key presses):
    // otherwise the OnPush `[value]` reset to '' after Enter writes nothing.
    await new Promise((resolve) => setTimeout(resolve));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    input.blur();
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLElement>('.lc-tag-input__tag-remove')?.focus({ preventScroll: true });
  },
};

/** Since 3.27.1: the × hit areas with six German tags. */
export const TouchTargets: Story = {
  name: 'Touch Targets (DE)',
  parameters: {
    // Since 3.36: the German texts are fixed; the behaviour controls are bound.
    controls: { exclude: ['label', 'placeholder', 'removeAriaLabel'] },
    docs: {
      description: {
        story:
          'Since 3.27.1: six German tags, three chip rows at 360 px, one row from 1024 px. Each × (16 px) has a 24 × 24 px hit area inside its chip (5 px from its end), without paint: WCAG 2.5.8 is met by size. A 44 px area would cover the next chip row and the text input 13 px after the last ×. The chip text uses `--lc-on-selected`: at least 4.5:1 in both themes on its tint; the × at rest keeps 3:1. Since 3.33 a tag longer than 150 px wraps instead of ending in "…": „Kostenstellenverantwortung“ is two lines („Kostenstellenverant-/wortung“, 45.2 px), so the field is 118.4 px high at 360 px; the host sets `lang="de"` for the hyphen.',
      },
    },
  },
  render: (args) => ({
    moduleMetadata: { imports: [TagInputComponent, FormsModule] },
    // Not `tags`: Storybook copies every story prop that is not an input onto the
    // story component, so `tags` replaced the component's `tags` signal.
    props: { ...behaviour(args), seedTags: ['Kostenstellenverantwortung', 'Budget', 'Freigabe', 'Reisekosten', 'Personal', 'Quartal'] },
    template: `<lc-tag-input lang="de" label="Schlagwörter" placeholder="Schlagwort hinzufügen…" removeAriaLabel="Entfernen" [ngModel]="seedTags" ${BEHAVIOUR_BINDINGS}></lc-tag-input>`,
  }),
};

/** Since 3.33: long tags wrap and stay readable in full. */
export const LongTags: Story = {
  name: 'Long Tags (DE)',
  parameters: {
    // Since 3.36: the German texts are fixed; the behaviour controls are bound.
    controls: { exclude: ['label', 'placeholder', 'removeAriaLabel'] },
    docs: {
      description: {
        story:
          'Since 3.33: a tag longer than the chip\'s 150 px text width wraps over as many lines as it needs (it ended in "…" with no way to read it). „Leistungsverrechnungsschlüssel Gartenpflege 2026“ is three lines at 360 px, „Kostenstellenverantwortung“ two with a hyphen (the host sets `lang="de"`), „Q3“ stays one line. The × keeps its 24 × 24 px area inside the chip, centred on the chip\'s height; the chip text and the × keep their colours.',
      },
    },
  },
  render: (args) => ({
    moduleMetadata: { imports: [TagInputComponent, FormsModule] },
    props: { ...behaviour(args), seedTags: ['Leistungsverrechnungsschlüssel Gartenpflege 2026', 'Kostenstellenverantwortung', 'Q3'] },
    template: `<lc-tag-input lang="de" label="Schlagwörter" placeholder="Schlagwort hinzufügen…" removeAriaLabel="Entfernen" [ngModel]="seedTags" ${BEHAVIOUR_BINDINGS}></lc-tag-input>`,
  }),
};

/** Since 4.2: `--lc-chip-radius` sets the corners of the tags, as those of `lc-chip`. */
export const Corners: Story = {
  name: 'Corners of the Tags (CSS Hook)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: the tags read `--lc-chip-radius`, the hook that sets the corners of `lc-chip`, on the field or on any ancestor. Here `--lc-chip-radius: 4px` stands on the block around both, so the tags in the field and the chips below it have the same corners. Without the hook a tag is a pill as before.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [ChipComponent] },
    props: { seedTags: ['Roof garden', 'Irrigation', 'Maintenance contract'] },
    template: `
      <div style="--lc-chip-radius: 4px; display: grid; gap: var(--lc-space-4); max-width: 24rem;">
        <lc-tag-input label="Keywords" placeholder="Add a keyword" [value]="seedTags" />
        <div style="display: flex; flex-wrap: wrap; gap: var(--lc-space-2);">
          <lc-chip>Hotel Morgenbucht</lc-chip>
          <lc-chip tone="success">In progress</lc-chip>
        </div>
      </div>`,
  }),
};

/** Since 4.1: a helper text below the field, and an error in its place. */
export const WithHelpAndError: Story = {
  name: 'Help Text and Error',
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'Since 4.1: `helperText` stands 4 px below the field. An `error` takes its place, marks the field invalid and is read with it (`aria-describedby`). A page that checks the value itself sets `error`; under `[formField]` the message of the form shows there.' } },
  },
  render: () => ({
    // Not `tags`, as in `TouchTargets`.
    props: { seedTags: ['Roof garden', 'Irrigation'] },
    template: `
      <div style="display: grid; gap: var(--lc-space-5); max-width: 24rem;">
        <lc-tag-input label="Keywords" placeholder="Add a keyword" helperText="Press Enter after each keyword." [value]="seedTags" />
        <lc-tag-input label="Keywords" placeholder="Add a keyword" helperText="Press Enter after each keyword."
          error="Add at least one keyword, so that others find the project." />
      </div>`,
  }),
};

export const WithHelpAndErrorDe: Story = {
  name: 'Help Text and Error (DE)',
  parameters: { lang: 'de', controls: { disable: true } },
  render: () => ({
    props: { seedTags: ['Dachgarten', 'Bewässerung'] },
    template: `
      <div style="display: grid; gap: var(--lc-space-5); max-width: 24rem;">
        <lc-tag-input label="Schlagwörter" placeholder="Schlagwort hinzufügen…" removeAriaLabel="Entfernen"
          helperText="Nach jedem Schlagwort die Eingabetaste drücken." [value]="seedTags" />
        <lc-tag-input label="Schlagwörter" placeholder="Schlagwort hinzufügen…" removeAriaLabel="Entfernen"
          helperText="Nach jedem Schlagwort die Eingabetaste drücken."
          error="Fügen Sie mindestens ein Schlagwort hinzu, damit andere das Projekt finden." />
      </div>`,
  }),
};
