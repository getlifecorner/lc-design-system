import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { FormsModule } from '@angular/forms';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { SelectComponent, SelectValue } from './select.component';
import { ComboboxComponent } from '../combobox/combobox.component';
import { NumberInputComponent } from '../number-input/number-input.component';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { DateRangePickerComponent } from '@lifecorner/angular-ui-kit/date-range-picker';
import { PopoverComponent } from '@lifecorner/angular-ui-kit/popover';

/**
 * The Select component provides dropdown selection with single or multiple options.
 * Supports search, groups, validation, and Angular forms integration.
 */
const meta: Meta<SelectComponent> = {
  title: 'Form/Select',
  component: SelectComponent,
  args: {
    valueChange: fn(),
    opened: fn(),
  },
  argTypes: {
    errors: {
      control: false,
      description: 'Since 4.0: the errors of the bound form field, set by `[formField]`. The first message renders below the field; `error` wins over it',
      table: { type: { summary: 'readonly ValidationError[]' }, defaultValue: { summary: '[]' } },
    },
    touched: {
      control: 'boolean',
      description: 'Since 4.0: whether the user has already been in the field, set by the form. While `false`, `errors` and `invalid` stay silent',
      table: { defaultValue: { summary: 'true' } },
    },
    invalid: {
      control: 'boolean',
      description: 'Since 4.0: marks the field invalid without a message (error border, `aria-invalid="true"`), set by the form',
      table: { defaultValue: { summary: 'false' } },
    },
    options: {
      description:
        'The choices: `SelectOption` objects `{ value, label, description?, disabled? }`, or groups. Since 4.0 `description` is a second line in the list, smaller and in the secondary ink (as `lc-combobox` shows it); the search finds an option by it too.',
      table: { defaultValue: { summary: '[]' } },
    },
    valueChange: {
      action: 'valueChange',
      description: 'Since 4.0: emitted with the new value(s) when the choice changes, also on a clear; picking the chosen single option again emits nothing',
    },
    error: {
      control: 'text',
      description: 'Since 4.0: error text below the field, in place of the helper text. It marks the field invalid (error border, `aria-invalid="true"`); for the state without a text use `invalid`. A set `error` wins over the message of a bound form',
      table: { defaultValue: { summary: 'undefined' } },
    },
    helperText: {
      control: 'text',
      description: 'Helper text below the field; an error text replaces it',
      table: { defaultValue: { summary: 'undefined' } },
    },
    opened: { action: 'opened', description: 'Emitted when the dropdown is opened' },
    variant: {
      control: 'select',
      options: ['outline', 'filled'],
      description: 'Look of the trigger: `outline` (a bordered field) or `filled` (a sunken fill with the same border)',
      table: { defaultValue: { summary: 'outline' } },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Height of the trigger: `xs` 24 px, `sm` 32 px, `md` 36 px or `lg` 44 px with a mouse. Below 1024 px and on a touch screen: 44 px for xs, sm and md, 48 px for lg',
      table: { defaultValue: { summary: 'md' } },
    },
    clearable: {
      control: 'boolean',
      description:
        'Whether a selected value shows the clear (×) button (since 3.39). `false` for selects that always have a value (sort, level, page size): no button is rendered, the value text gets its room and the tab order loses that stop',
      table: { defaultValue: { summary: 'true' } },
    },
    label: {
      control: 'text',
      description:
        'Since 3.52: visible label above the trigger, styled like the `lc-combobox` label (14 px, weight 500, 6 px above the field). It names the trigger (`aria-labelledby`) and the list, and a click on it focuses the trigger (not when disabled). If `ariaLabel` is set too, `ariaLabel` names the trigger; keep it equal to or starting with the label (WCAG 2.5.3).',
      table: { defaultValue: { summary: "''" } },
    },
    showRequiredIndicator: {
      control: 'boolean',
      description:
        'Since 3.52: whether `required` adds a `*` after the `label` (hidden from screen readers; `aria-required` already says it), as in lc-input. No effect without `label`.',
      table: { defaultValue: { summary: 'true' } },
    },
    ariaDescribedBy: {
      control: 'text',
      description:
        'Since 3.65: IDs of elements that describe the field, in addition to its helper and error text. Several IDs are separated by a space; they are read before the field\'s own text',
      table: { defaultValue: { summary: 'undefined' } },
    },
    selectedCountLabel: {
      control: 'text',
      description:
        'Since 3.53: text of a `multiple` trigger with 2 or more values, with `{n}` replaced by their number. German: „{n} ausgewählt“. One value shows its label and none the placeholder, as before.',
      table: { defaultValue: { summary: "'{n} selected'" } },
    },
    controlled: {
      control: 'boolean',
      description:
        'The field shows `value` alone (since 4.2): when the page keeps or writes back the old value after `valueChange`, the old choice shows again. In a form it always follows the form. Shown in *Controlled*',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `
Select component for dropdown option selection.

Use for one or several values from a list the reader sees. A value the reader types, or options from a server, goes in \`lc-combobox\`.

**Key Features:**
- Single and multiple selection modes
- Searchable/filterable option list
- Option groups with headers
- Loading state indicator
- Variant styles (outline, filled)
- Size presets (xs, sm, md, lg)
- Keyboard navigation support
- CDK overlay positioning
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too
- Since 3.39: \`clearable="false"\` leaves out the clear button for selects that always have a value; xs, sm and md
  reserve the button's room only while it is shown (see *Without Clear Button*)
- Since 3.52: \`label\` shows a visible label above the trigger, as \`lc-combobox\` and \`lc-input\` do, and names the field;
  \`required\` adds a \`*\` (\`showRequiredIndicator\`). \`ariaLabel\` wins over \`label\` when both are set (see *With Label*)
- Since 3.53: \`selectedCountLabel\` translates the "2 selected" text of a \`multiple\` trigger (\`{n}\` = the count, see *Multiple (DE)*)
- Since 3.65: \`ariaDescribedBy\` adds the IDs of elements outside the field to its description (see *Described By*)
`,
      },
    },
  },
};

/** A Signal Form (since 4.0): `[formField]` binds the value, the state and the errors. */
@Component({
  selector: 'lc-story-select-form',
  imports: [SelectComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 12px; max-width: 320px">
      <lc-select label="Team" placeholder="Choose a team" [options]="teams" [formField]="f.team" />
      <p style="margin: 0">Saved team: {{ model().team ?? 'none' }}</p>
    </div>`,
})
class SelectFormStoryComponent {
  protected readonly teams = [
    { value: 'office', label: 'Office services' },
    { value: 'it', label: 'IT support' },
  ];
  protected readonly model = signal<{ team: string | null }>({ team: null });
  protected readonly f = form(this.model, (p) => {
    required(p.team, { message: 'Choose a team.' });
  });
}

export const SignalForm: Story = {
  name: 'Signal Form (required)',
  decorators: [moduleMetadata({ imports: [SelectFormStoryComponent] })],
  parameters: { controls: { disable: true } },
  render: () => ({ template: '<lc-story-select-form />' }),
};


export default meta;
type Story = StoryObj<SelectComponent>;

const countryOptions = [
  { value: 'us', label: 'United States' },
  { value: 'uk', label: 'United Kingdom' },
  { value: 'de', label: 'Germany' },
  { value: 'fr', label: 'France' },
  { value: 'es', label: 'Spain' },
  { value: 'it', label: 'Italy' },
  { value: 'jp', label: 'Japan' },
  { value: 'au', label: 'Australia' },
];

export const Default: Story = {
  render: () => ({
    props: { options: countryOptions },
    template: `<lc-select label="Country" placeholder="Select a country" [options]="options"></lc-select>`,
  }),
};

export const Filled: Story = {
  render: () => ({
    props: { options: countryOptions },
    template: `<lc-select label="Country" variant="filled" placeholder="Select a country" [options]="options"></lc-select>`,
  }),
};

export const Searchable: Story = {
  render: () => ({
    props: { options: countryOptions },
    template: `<lc-select label="Country" placeholder="Search countries..." [options]="options" [searchable]="true"></lc-select>`,
  }),
};

/** Since 4.0: an option's `description` is its second line in the list, and the search finds it too. */
export const WithDescriptions: Story = {
  name: 'With Descriptions',
  render: () => ({
    props: {
      shippingOptions: [
        { value: 'standard', label: 'Standard shipping', description: '5–7 business days · Free' },
        { value: 'express', label: 'Express shipping', description: '2–3 business days · 9.99' },
        { value: 'pickup', label: 'Pick-up point', description: 'Collect at the Farnholm depot' },
        { value: 'overnight', label: 'Overnight shipping', description: 'Next business day · 24.99', disabled: true },
      ],
    },
    template: `<lc-select label="Shipping" placeholder="Choose a method" [options]="shippingOptions" [searchable]="true"></lc-select>`,
  }),
};

export const WithError: Story = {
  name: 'Error State',
  render: () => ({
    props: { options: countryOptions },
    template: `<lc-select label="Project" placeholder="Select a project" [options]="options" error="Please select a project to continue"></lc-select>`,
  }),
};

export const WithGroups: Story = {
  name: 'Grouped Options',
  parameters: {
    docs: {
      description: {
        story:
          '`SelectOptionGroup[]`: since 3.42 the open panel shows a header per group (not selectable, `role="group"` named by its header) with a divider between groups. Arrow keys move over the options only and scroll the highlighted one into view. With `searchable`, groups without hits are hidden. See *Grouped Options (DE)*.',
      },
    },
  },
  render: () => ({
    props: {
      groupedOptions: [
        { label: 'Fruits', options: [
          { value: 'apple', label: 'Apple' },
          { value: 'banana', label: 'Banana' },
          { value: 'mango', label: 'Mango' },
        ]},
        { label: 'Vegetables', options: [
          { value: 'carrot', label: 'Carrot' },
          { value: 'broccoli', label: 'Broccoli' },
          { value: 'spinach', label: 'Spinach' },
        ]},
        { label: 'Grains', options: [
          { value: 'rice', label: 'Rice' },
          { value: 'quinoa', label: 'Quinoa' },
        ]},
      ],
    },
    template: `<lc-select label="Food" placeholder="Select a food..." [options]="groupedOptions"></lc-select>`,
  }),
};

const customerGroups = [
  {
    label: 'Kundenart',
    options: [
      { value: 'intern', label: 'Intern' },
      { value: 'extern', label: 'Extern' },
    ],
  },
  {
    label: 'Kunden',
    options: [
      { value: 'ostkai', label: 'Kontorhaus Ostkai' },
      { value: 'rotkessel', label: 'Rösterei Rotkessel' },
      { value: 'lindenthal', label: 'Kanzlei Lindenthal-Sonnenberger-Abendroth und Partner' },
      { value: 'talbrueck', label: 'Stadtbücherei Talbrück' },
    ],
  },
  {
    label: 'Kunden mit Leistungsverrechnungsvereinbarung',
    options: [
      { value: 'halmgrund', label: 'Wohnbau Halmgrund' },
      { value: 'morgenbucht', label: 'Hotel Morgenbucht' },
    ],
  },
];

const customerSelect = `
  <div lang="de">
    <lc-select
      [size]="size"
      ariaLabel="Kunde"
      placeholder="Kunde wählen"
      searchPlaceholder="Kunde suchen …"
      searchAriaLabel="Kunde suchen"
      emptyMessage="Keine Treffer"
      clearAriaLabel="Auswahl löschen"
      [searchable]="true"
      [options]="groups"
    ></lc-select>
  </div>`;

/** Since 3.42: the customer filter of the Services page. */
export const GroupedOptionsDe: Story = {
  name: 'Grouped Options (DE)',
  parameters: {
    controls: { include: ['size'] },
    docs: {
      description: {
        story:
          'The customer filter of the Services page (since 3.42): three groups, each with a header (13 px, semibold, `--lc-ink-2`) and a divider between groups. A long German header wraps hyphenated in the panel’s `lang` instead of overflowing at 360 px. The listbox holds one `role="group"` per group, named by its header; arrow keys skip the headers and scroll the highlighted option into view. A header takes at most two lines, then „…“, and shows every line from 125 % text on (since 4.2). The story opens the panel (in the story view).',
      },
    },
  },
  args: { size: 'lg' },
  render: (args) => ({
    props: { size: args.size ?? 'lg', groups: customerGroups },
    template: customerSelect,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLElement>('[role="combobox"]')?.click();
  },
};

export const GroupedOptionsSearchDe: Story = {
  name: 'Grouped Options, Search (DE)',
  parameters: {
    controls: { include: ['size'] },
    docs: {
      description: {
        story:
          'The same filter searched for „stadt“ (since 3.42): groups without hits are hidden, and only the group with a hit keeps its header. The story opens the panel and types (in the story view).',
      },
    },
  },
  args: { size: 'md' },
  render: (args) => ({
    props: { size: args.size ?? 'md', groups: customerGroups },
    template: customerSelect,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLElement>('[role="combobox"]')?.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    const search = document.querySelector<HTMLInputElement>('.lc-select__search-input');
    if (search) {
      await userEvent.type(search, 'stadt');
      // Only „Stadtbücherei Talbrück“ matches: its group is the one left.
      await expect(document.querySelectorAll('.lc-select__group')).toHaveLength(1);
    }
  },
};

export const WithDisabledOptions: Story = {
  name: 'Disabled Options',
  render: () => ({
    props: {
      planOptions: [
        { value: 'free', label: 'Free' },
        { value: 'starter', label: 'Starter - $9/mo' },
        { value: 'pro', label: 'Pro - $29/mo' },
        { value: 'enterprise', label: 'Enterprise (Contact us)', disabled: true },
      ],
    },
    template: `<lc-select label="Plan" placeholder="Choose a plan" [options]="planOptions"></lc-select>`,
  }),
};

export const SelectInForm: Story = {
  name: 'Registration Form (Composition)',
  render: () => ({
    template: `
      <div style="max-width: 400px; display: flex; flex-direction: column; gap: 16px;">
        <lc-input label="Company Name" placeholder="Halmgrund Housing" [required]="true"></lc-input>
        <lc-select
          label="Industry"
          placeholder="Select your industry"
          [options]="[
            { value: 'tech', label: 'Technology' },
            { value: 'finance', label: 'Finance' },
            { value: 'health', label: 'Healthcare' },
            { value: 'education', label: 'Education' },
            { value: 'retail', label: 'Retail' }
          ]"
        ></lc-select>
        <lc-select
          label="Company size"
          placeholder="Select company size"
          [options]="[
            { value: '1-10', label: '1\u201310 employees' },
            { value: '11-50', label: '11\u201350 employees' },
            { value: '51-200', label: '51\u2013200 employees' },
            { value: '200+', label: '200+ employees' }
          ]"
        ></lc-select>
        <lc-button variant="primary" [fullWidth]="true">Continue</lc-button>
      </div>`,
  }),
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27: a select with a value shows its clear button; the story focuses it as Tab would (in the story view). It shows the kit ring: a 2 px `--lc-focus` outline on the button’s edge (outline offset 0; 6.30:1 light, 8.39:1 dark on the field). A mouse click shows none (`:focus-visible`). The field itself keeps its focus border under the pointer too.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SelectComponent, FormsModule] },
    props: { options: countryOptions },
    template: `<div style="max-width: 320px"><lc-select placeholder="Select a country" ariaLabel="Country" [options]="options" [ngModel]="'de'"></lc-select></div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    // ngModel writes the value after a tick; the clear button follows it.
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLElement>('.lc-select__clear')?.focus({ preventScroll: true });
  },
};

/** Since 3.27.1: the clear button is 24 × 24 px in every size. */
export const TouchTargets: Story = {
  name: 'Touch Targets',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27.1: every size with a value, so the clear button shows. The button is 24 × 24 px: a 2 px padding that its −2 px margin takes back, so the layout, the 20 px hover fill and the focus ring are as before, and WCAG 2.5.8 (and axe `target-size`) is met by size. A 44 px target would be taller than the md field (36 px), leave the xs and sm fields by 10 and 6 px and cover 8 px of the chevron, which opens the list; at 24 px it stays 2 px clear of the chevron and inside every field. Since 3.37: at `lg` (a 44 px field) the button takes taps on a 44 × 44 px area; the 24 px button sits 8 px further from the chevron, so the area ends at the chevron\'s left edge, and the text ends where the area starts (see *Clear Tap Area*). xs, sm and md are unchanged.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SelectComponent, FormsModule] },
    props: { options: countryOptions, sizes: ['xs', 'sm', 'md', 'lg'] },
    template: `
      <div style="max-width: 320px; display: flex; flex-direction: column; gap: 16px;">
        @for (size of sizes; track size) {
          <lc-select [size]="size" placeholder="Select a country" [ariaLabel]="'Country (' + size + ')'" [options]="options" [ngModel]="'de'"></lc-select>
        }
      </div>
    `,
  }),
};

const sourceOptions = [
  { value: 'ist', label: 'Ist-Werte' },
  { value: 'ist-lang', label: 'Ist-Werte (Kostenstellen-Einzelposten, Buchungskreis 1000)' },
  { value: 'plan', label: 'Planwerte' },
  { value: 'services', label: 'FH-Leistungsverrechnung' },
];

/** Since 3.37: the lg clear button takes taps on 44 × 44 px. */
export const ClearTapArea: Story = {
  name: 'Clear Tap Area',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.37 (WCAG 2.5.8 and the 44 px phone rule): `size="lg"` with a value. The clear button takes taps on a 44 × 44 px area centred on its 24 px box (an unpainted `::before`, the field\'s full height). The box sits 8 px further from the chevron (right margin 6 px instead of −2 px), so the area ends exactly at the chevron\'s left edge: a tap on the chevron still opens the list. The value text ends where the area starts (76 px before the field\'s right edge), also a long German value, with an ellipsis. The box, its 20 px hover fill and its focus ring are unchanged, and axe `target-size` reads the 24 px box. xs, sm, md and a select without a value are as before.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SelectComponent, FormsModule] },
    props: { options: sourceOptions },
    template: `
      <div lang="de" style="max-width: 320px; display: flex; flex-direction: column; gap: 16px;">
        <lc-select size="lg" placeholder="Quelle wählen" ariaLabel="Quelle" clearAriaLabel="Auswahl löschen" [options]="options" [ngModel]="'ist'"></lc-select>
        <lc-select size="lg" placeholder="Quelle wählen" ariaLabel="Quelle (lang)" clearAriaLabel="Auswahl löschen" [options]="options" [ngModel]="'ist-lang'"></lc-select>
      </div>
    `,
  }),
};

/** Since 3.37: a tap on an option hands the focus back to the trigger. */
export const FocusAfterTap: Story = {
  name: 'Focus After Tap',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.37: options have no `tabindex`, so a tap or click on one moves the focus to `<body>` before the choice. A single select now hands the focus back to the trigger after a choice, and `Escape` does so too when the focus is on `<body>`; keyboard choice and the search field behave as before. A click on the backdrop outside closes without moving the focus, and a multi-select keeps its panel open and the focus where it is. The play test (in the story view) opens the list, clicks an option without focusing it (as a WebKit tap does), and expects the trigger to have the focus; then it reopens, moves the focus to `<body>` and presses `Escape`.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SelectComponent, FormsModule] },
    props: {
      options: [
        { value: 'name', label: 'Name' },
        { value: 'level', label: 'Stufe' },
        { value: 'cost', label: 'Kosten' },
      ],
    },
    template: `
      <div lang="de" style="max-width: 320px;">
        <lc-select size="lg" placeholder="Sortieren nach" ariaLabel="Sortieren nach" clearAriaLabel="Auswahl löschen" [options]="options" [ngModel]="'name'"></lc-select>
      </div>
    `,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    const trigger = canvasElement.querySelector<HTMLElement>('[role="combobox"]') as HTMLElement;
    const pause = () => new Promise((resolve) => setTimeout(resolve, 300));
    trigger.click();
    await pause();
    const option = document.querySelectorAll<HTMLElement>('.cdk-overlay-container [role="option"]')[1];
    (document.activeElement as HTMLElement | null)?.blur();
    option.click();
    await pause();
    await expect(document.activeElement).toBe(trigger);
    await expect(trigger.textContent?.trim()).toBe('Stufe');

    trigger.click();
    await pause();
    trigger.blur();
    await expect(document.activeElement).toBe(document.body);
    await userEvent.keyboard('{Escape}');
    await pause();
    await expect(document.querySelector('.cdk-overlay-container [role="listbox"]')).toBeNull();
    await expect(document.activeElement).toBe(trigger);
  },
};

/** Since 3.27.2: the filled field's boundary in every size and state, in German. */
export const FilledStates: Story = {
  name: 'Filled States (DE)',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Since 3.27.2: `variant="filled"` in every size, with an error and disabled. The filled field now draws the field boundary of the outline variant (its border was transparent at rest and `--lc-hairline` under the pointer, below 3:1): `--lc-field-line` at rest, at least 3:1 in both themes on the page; `--lc-ink-2` on hover, at least 4.5:1 in both themes (WCAG 1.4.11). The border was already 1 px, so the heights (xs to lg 24/32/36/44 with a mouse) do not change. Error keeps `--lc-tone-danger` (also under the pointer), disabled keeps its muted look, and forced colours draw the border in the system colour.',
      },
    },
  },
  render: () => ({
    props: {
      options: [
        { value: 'de', label: 'Deutschland' },
        { value: 'at', label: 'Österreich' },
        { value: 'ch', label: 'Schweiz' },
        { value: 'fr', label: 'Frankreich' },
        { value: 'it', label: 'Italien' },
        { value: 'es', label: 'Spanien' },
      ],
      sizes: ['xs', 'sm', 'md', 'lg'],
    },
    template: `
      <div style="max-width: 320px; display: flex; flex-direction: column; gap: 16px;">
        @for (size of sizes; track size) {
          <lc-select variant="filled" [size]="size" placeholder="Land wählen" [ariaLabel]="'Land (' + size + ')'" [options]="options"></lc-select>
        }
        <lc-select variant="filled" placeholder="Land wählen" ariaLabel="Land (Fehler)" [options]="options" error="Bitte ein Land wählen"></lc-select>
        <lc-select variant="filled" placeholder="Land wählen" ariaLabel="Land (deaktiviert)" [options]="options" [disabled]="true"></lc-select>
      </div>
    `,
  }),
};

/** Since 3.31: the dropdown takes the host's language. */
export const PanelLanguage: Story = {
  name: 'Panel Language',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.31 (WCAG 3.1.2): the dropdown opens in an overlay under `<body>`, outside the field\'s `lang`, so it takes the `lang` of the field\'s closest `[lang]` at every opening: the German field inside `<div lang="de">` opens a panel with `lang="de"`, so screen readers read „Österreich“, the search field and „Keine Treffer“ as German. The English field opens with the page\'s `lang`. Without any `lang` above the field, the panel gets none. The story opens the German field (in the story view).',
      },
    },
  },
  render: () => ({
    props: {
      options: countryOptions,
      germanOptions: [
        { value: 'de', label: 'Deutschland' },
        { value: 'at', label: 'Österreich' },
        { value: 'ch', label: 'Schweiz' },
        { value: 'fr', label: 'Frankreich' },
        { value: 'it', label: 'Italien' },
        { value: 'es', label: 'Spanien' },
      ],
    },
    template: `
      <div style="max-width: 400px; display: flex; flex-direction: column; gap: 16px;">
        <lc-select placeholder="Select a country" ariaLabel="Country" [options]="options"></lc-select>
        <div lang="de">
          <lc-select
            placeholder="Land wählen"
            ariaLabel="Land"
            searchPlaceholder="Land suchen …"
            searchAriaLabel="Land suchen"
            emptyMessage="Keine Treffer"
            clearAriaLabel="Auswahl löschen"
            [searchable]="true"
            [options]="germanOptions"
          ></lc-select>
        </div>
      </div>
    `,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLElement>('[lang="de"] lc-select [role="combobox"]')?.click();
  },
};

/** Since 3.39: selects that always have a value. */
export const WithoutClearButton: Story = {
  name: 'Without Clear Button',
  args: { clearable: false },
  parameters: {
    controls: { include: ['clearable'] },
    docs: {
      description: {
        story:
          'Since 3.39: `clearable` (default `true`). In each pair the first select keeps the default, the second takes the control (`false`): no clear button is rendered, so the value text runs to the chevron and the tab order loses that stop. In the 280 px `lg` field „Mit enthaltenen Services“ is whole instead of „Mit enthaltenen Se…“; in the 192 px `sm` field „Sortierung: Kosten“ no longer runs under the ×. The last three (xs, sm, md, 320 px, default) show the text\'s end: with the × shown the text ends 4 px before it, with an ellipsis; without a value the field keeps its 3.36 padding. Escape and the name are unchanged.',
      },
    },
  },
  render: (args) => ({
    moduleMetadata: { imports: [SelectComponent, FormsModule] },
    props: {
      clearable: args.clearable,
      levels: [
        { value: 'own', label: 'Nur eigene Kosten' },
        { value: 'services', label: 'Mit enthaltenen Services' },
      ],
      sorts: [
        { value: 'cost', label: 'Sortierung: Kosten' },
        { value: 'name', label: 'Sortierung: Name' },
      ],
      centres: [
        { value: '4711', label: 'Kostenstelle Nr. 4711 Gartenpflege' },
        { value: '4712', label: 'Kostenstelle Nr. 4712 Planung' },
      ],
      sizes: ['xs', 'sm', 'md'],
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <div style="max-width: 280px; display: flex; flex-direction: column; gap: 8px;">
          <lc-select size="lg" ariaLabel="Ebene" clearAriaLabel="Auswahl löschen" [options]="levels" [ngModel]="'services'"></lc-select>
          <lc-select size="lg" ariaLabel="Ebene" clearAriaLabel="Auswahl löschen" [clearable]="clearable" [options]="levels" [ngModel]="'services'"></lc-select>
        </div>
        <div style="max-width: 192px; display: flex; flex-direction: column; gap: 8px;">
          <lc-select size="sm" ariaLabel="Sortierung" clearAriaLabel="Auswahl löschen" [options]="sorts" [ngModel]="'cost'"></lc-select>
          <lc-select size="sm" ariaLabel="Sortierung" clearAriaLabel="Auswahl löschen" [clearable]="clearable" [options]="sorts" [ngModel]="'cost'"></lc-select>
        </div>
        <div style="max-width: 320px; display: flex; flex-direction: column; gap: 8px;">
          @for (size of sizes; track size) {
            <lc-select [size]="size" [ariaLabel]="'Kostenstelle (' + size + ')'" clearAriaLabel="Auswahl löschen" [options]="centres" [ngModel]="'4711'"></lc-select>
          }
        </div>
      </div>
    `,
  }),
};

/** Since 3.52: a visible label (all controls live). */
export const WithLabel: Story = {
  name: 'With Label',
  args: {
    label: 'Country',
    required: true,
    helperText: 'Where the company is registered',
    placeholder: 'Select a country',
    options: countryOptions,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.52: `label` shows a visible label above the trigger, with the tokens, size and spacing of the `lc-combobox` label (14 px, weight 500, 6 px above the field). It names the trigger through `aria-labelledby` and the list through its `aria-label`, and a click on it focuses the trigger. `required` adds a `*` (hidden from screen readers, `aria-required` says it); `showRequiredIndicator: false` leaves it out. Set `ariaLabel` as well and it names the trigger instead.',
      },
    },
  },
};

/** Scenarios of the simulation page. */
const scenarioOptions = [
  { value: 'base', label: 'Basisszenario 2027' },
  { value: 'optimistic', label: 'Optimistisch' },
  { value: 'pessimistic', label: 'Pessimistisch' },
  { value: 'infra', label: 'Kostensenkung IT-Infrastruktur' },
];

/** Kinds of change in a cost simulation. */
const changeKindOptions = [
  { value: 'price', label: 'Preisänderung' },
  { value: 'volume', label: 'Mengenänderung' },
  { value: 'new', label: 'Neuer Vertrag' },
  { value: 'cancel', label: 'Kündigung' },
];

/** Start months of a cost simulation. */
const monthOptions = ['Januar', 'Februar', 'März', 'April'].map((name, i) => ({ value: `2027-0${i + 1}`, label: `${name} 2027` }));

/** Since 3.52: the label in every size and state, in German. */
export const LabelStatesDe: Story = {
  name: 'Label States (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.52: the visible `label` at xs, sm, md and lg, with `required` (`*`), an error and its message, a helper text, disabled, searchable (the search field keeps its `searchAriaLabel` „Szenario suchen“) and multiple. The label keeps its 14 px and its 6 px to the trigger in every size, stays `--lc-ink` with an error and when disabled, and a long label such as „Simulationsszenario auswählen“ wraps at spaces (a single compound hyphenates under `lang="de"`) without clipping.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SelectComponent, FormsModule] },
    props: { scenarioOptions, changeKindOptions, monthOptions, sizes: ['xs', 'sm', 'md', 'lg'] },
    template: `
      <div lang="de" style="max-width: 320px; display: flex; flex-direction: column; gap: 16px;">
        @for (size of sizes; track size) {
          <lc-select [size]="size" [label]="'Szenario (' + size + ')'" placeholder="Bitte wählen" clearAriaLabel="Auswahl löschen" [options]="scenarioOptions"></lc-select>
        }
        <lc-select label="Art der Änderung" [required]="true" placeholder="Bitte wählen" clearAriaLabel="Auswahl löschen" [options]="changeKindOptions"></lc-select>
        <lc-select label="Simulationsszenario auswählen" [required]="true" placeholder="Bitte wählen" clearAriaLabel="Auswahl löschen" [options]="scenarioOptions" error="Bitte ein Szenario wählen"></lc-select>
        <lc-select label="Ab (Monat)" placeholder="Bitte wählen" clearAriaLabel="Auswahl löschen" helperText="Gilt für alle Verträge" [options]="monthOptions"></lc-select>
        <lc-select label="Simulationsszenario auswählen" placeholder="Bitte wählen" [options]="scenarioOptions" [ngModel]="'base'" [disabled]="true"></lc-select>
        <lc-select
          label="Simulationsszenario auswählen"
          placeholder="Bitte wählen"
          clearAriaLabel="Auswahl löschen"
          searchPlaceholder="Suchen …"
          searchAriaLabel="Szenario suchen"
          emptyMessage="Keine Treffer"
          [searchable]="true"
          [options]="scenarioOptions"
        ></lc-select>
        <lc-select label="Art der Änderung (mehrere)" placeholder="Bitte wählen" [multiple]="true" [options]="changeKindOptions" [ngModel]="['price', 'volume']"></lc-select>
      </div>
    `,
  }),
};

/** Since 3.52: select, combobox and number input labels side by side. */
export const LabelsInAFormDe: Story = {
  name: 'Labels in a Form (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.52: a select with `label` next to an `lc-combobox` and an `lc-number-input`, one column at 360 px and two from 1024 px. The labels share their tokens and the 6 px to the field, so label tops and field tops line up in each row (the md select and the combobox frame are both 36 px high in one row). Since 3.53: the number-input label takes the same ink and top as the others, and the combobox is `required` with the same `*` as the select.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SelectComponent, ComboboxComponent, NumberInputComponent, FormsModule] },
    props: {
      changeKindOptions,
      monthOptions,
      contracts: [
        { value: 'v-100', label: 'Dachbegrünungsbetrieb (V-100)' },
        { value: 'v-200', label: 'Gartenpflegeservice (V-200)' },
        { value: 'l-310', label: 'Lizenzen Bürosoftware (L-310)' },
      ],
    },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); max-width: 45rem; gap: 1rem;">
        <lc-select label="Art der Änderung" [required]="true" placeholder="Bitte wählen" clearAriaLabel="Auswahl löschen" [options]="changeKindOptions"></lc-select>
        <lc-combobox label="Vertrag oder Leistung" [required]="true" placeholder="Suchen …" emptyMessage="Keine Treffer" clearAriaLabel="Auswahl löschen" [options]="contracts" />
        <lc-select label="Ab (Monat)" placeholder="Bitte wählen" clearAriaLabel="Auswahl löschen" [options]="monthOptions"></lc-select>
        <lc-number-input label="Änderung in Prozent" suffix="%"></lc-number-input>
      </div>
    `,
  }),
};

/** Contract kinds: 12 options for the count text. */
const contractKindOptions = [
  'Dachbegrünung',
  'Gartenpflege',
  'Lizenzen',
  'Wartung',
  'Beratung',
  'Bewässerung',
  'Beleuchtung',
  'Cloud-Dienste',
  'Sicherheit',
  'Schulungen',
  'Hardwareleasing',
  'Sonstiges',
].map((label, i) => ({ value: `k-${i + 1}`, label }));

/** Since 3.53: the count text of a multiple select, in German. */
export const MultipleDe: Story = {
  name: 'Multiple (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.53: `selectedCountLabel="{n} ausgewählt"` translates the count text of a `multiple` trigger with 2 or more values (`{n}` = the count). Full width with 2 of 12 selected, and a 160 px select with all 12: the text stays on one line and ends in an ellipsis where it does not fit. The last select keeps the English default „2 selected“. One value still shows its label and none the placeholder.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SelectComponent, FormsModule] },
    props: {
      contractKindOptions,
      two: ['k-1', 'k-2'],
      all: contractKindOptions.map((option) => option.value),
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
          <lc-select label="Vertragsarten" placeholder="Bitte wählen" clearAriaLabel="Auswahl löschen" selectedCountLabel="{n} ausgewählt" [multiple]="true" [options]="contractKindOptions" [ngModel]="two"></lc-select>
          <lc-select style="width: 160px;" label="Alle Arten" placeholder="Bitte wählen" clearAriaLabel="Auswahl löschen" selectedCountLabel="{n} ausgewählt" [multiple]="true" [options]="contractKindOptions" [ngModel]="all"></lc-select>
        </div>
        <lc-select label="Contract kinds" placeholder="Choose" [multiple]="true" [options]="contractKindOptions" [ngModel]="two"></lc-select>
      </div>
    `,
  }),
};

/** Since 3.65: a description outside the field. */
export const DescribedBy: Story = {
  name: 'Described By',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.65: `ariaDescribedBy` names elements outside the field that describe it, here the text beside the row label. A screen reader reads them before the field\'s own error or helper text, which stays linked.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SelectComponent] },
    props: { projectOptions: ['Community garden', 'Roof renovation', 'Playground'].map((label, i) => ({ value: `p${i}`, label })) },
    template: `
      <div style="max-width: 420px; display: grid; gap: 16px;">
        <div style="display: grid; grid-template-columns: 1fr 1.5fr; gap: 12px;">
          <span>
            <strong id="described-label" style="display: block;">Project</strong>
            <span id="described-text" style="font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">Decides who sees the task.</span>
          </span>
          <lc-select ariaLabel="Project" ariaDescribedBy="described-text" placeholder="Choose a project" [options]="projectOptions" error="Choose a project"></lc-select>
        </div>
      </div>
    `,
  }),
};

/** One cost centre has no budget left: the page refuses it and says so. */
const COST_CENTRES = [
  { value: '4711', label: '4711 Garden care' },
  { value: '4713', label: '4713 Construction' },
  { value: '4718', label: '4718 Lighting' },
];

@Component({
  selector: 'lc-story-select-controlled',
  imports: [SelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="max-width: 420px">
      <lc-select label="Cost centre of the delivery" [clearable]="false" [options]="options" [controlled]="true" [value]="costCentre()" [error]="error()" (valueChange)="choose($event)" />
      <p style="margin: 16px 0 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2)">Booked on: {{ costCentre() }}</p>
    </div>
  `,
})
class SelectControlledStoryComponent {
  readonly options = COST_CENTRES;
  readonly costCentre = signal('4713');
  readonly error = signal('');

  choose(next: SelectValue): void {
    const refused = next === '4718';
    const kept = COST_CENTRES.find((option) => option.value === this.costCentre())?.label;
    this.error.set(refused ? `4718 Lighting has no budget left for 2026. It stays with ${kept}.` : '');
    if (!refused && typeof next === 'string') this.costCentre.set(next);
  }
}

export const Controlled: Story = {
  decorators: [moduleMetadata({ imports: [SelectControlledStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: a page that can refuse a choice sets `[controlled]="true"`. *4718 Lighting* has no budget left, so the page answers `valueChange` with an `error` and keeps its value, and the field shows the old cost centre again. Every choice emits one `valueChange`.',
      },
      source: {
        code: `<lc-select label="Cost centre of the delivery" [clearable]="false" [options]="options" [controlled]="true"
           [value]="costCentre()" [error]="error()" (valueChange)="choose($event)" />

// choose(next): set the error and keep costCentre, or take the new value.`,
      },
    },
  },
  render: () => ({ template: '<lc-story-select-controlled />' }),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('combobox', { name: /Cost centre of the delivery/ });
    await userEvent.click(trigger);
    await userEvent.click(await within(document.body).findByRole('option', { name: '4718 Lighting' }));
    await waitFor(() => expect(within(canvasElement).getByText(/It stays with 4713 Construction/)).toBeVisible());
    await expect(trigger).toHaveTextContent('4713 Construction');
  },
};

/** Clicks what a pointer meets beside the panels of an open list: its backdrop, there from the next frame on. */
const clickBeside = async () => {
  const beside = () => document.elementFromPoint(8, window.innerHeight - 8) ?? document.body;
  await waitFor(() => expect(beside()).toHaveClass('cdk-overlay-backdrop'));
  await userEvent.click(beside());
};

export const InAPopover: Story = {
  decorators: [moduleMetadata({ imports: [ButtonComponent, ComboboxComponent, DateRangePickerComponent, PopoverComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.3 the open list of a field is a layer of its own: a click beside it closes the list and leaves the filter open, the next click closes the filter. Escape has always gone in these two steps. It holds for `lc-select`, `lc-combobox`, `lc-datepicker` and `lc-date-range-picker`, in `lc-popover`, `lc-modal` and `lc-drawer`.',
      },
    },
  },
  render: () => ({
    props: {
      projects: [
        { value: 'ostkai', label: 'Ostkai courtyard' },
        { value: 'halmgrund', label: 'Halmgrund green roof' },
      ],
      people: [
        { value: 'demir', label: 'Aylin Demir' },
        { value: 'ito', label: 'Ben Ito' },
      ],
    },
    template: `
      <div style="min-height: 420px">
        <lc-popover position="bottom" [showArrow]="false">
          <lc-button popover-trigger variant="outline">Filter</lc-button>
          <div popover-content style="display: grid; gap: 16px; width: 264px; padding: 16px">
            <lc-select label="Project" [options]="projects" />
            <lc-combobox label="Responsible" [options]="people" />
            <lc-date-range-picker label="Due on" />
          </div>
        </lc-popover>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const body = within(document.body);
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Filter' }));
    const project = await body.findByRole('combobox', { name: /Project/ });
    await userEvent.click(project);
    await body.findByRole('option', { name: 'Ostkai courtyard' });
    await clickBeside();
    await waitFor(() => expect(body.queryByRole('option')).toBeNull());
    await expect(project).toBeVisible();
  },
};
