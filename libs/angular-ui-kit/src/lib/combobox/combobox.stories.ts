import { FormField, form, required } from '@angular/forms/signals';
import { ChangeDetectionStrategy, Component, Injector, afterNextRender, inject, input, signal, viewChild } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ComboboxComponent, ComboboxOption } from './combobox.component';
import { ModalComponent } from '../modal/modal.component';
import { ButtonComponent } from '../button/button.component';
import { AlertComponent } from '../alert/alert.component';
import { ColorPickerComponent } from '../color-picker/color-picker.component';
import { SearchInputComponent } from '../search-input/search-input.component';
import { SelectComponent } from '../select/select.component';
import { TagInputComponent } from '../tag-input/tag-input.component';

/** The months of the *Focus on Open* stories. */
const MONTH_OPTIONS: ComboboxOption[] = [
  { value: '2026-10', label: 'Oktober 2026', description: 'Noch nicht eingefroren' },
  { value: '2026-09', label: 'September 2026', description: 'Entwurf vorhanden' },
  { value: '2026-08', label: 'August 2026', description: 'Fassung 1 freigegeben' },
  { value: '2026-07', label: 'Juli 2026', description: 'Fassung 2 freigegeben' },
];

/**
 * Since 3.35: "Monat einfrieren" opens a form with the focus in its month
 * field.
 */
@Component({
  selector: 'lc-combobox-focus-on-open-demo',
  standalone: true,
  imports: [ComboboxComponent, ModalComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de">
      <lc-button variant="primary" (click)="openForm($any($event.currentTarget))">Monat einfrieren</lc-button>
      <lc-modal
        [open]="open()"
        (openChange)="open.set($event)"
        placement="auto"
        size="md"
        [returnFocusTo]="trigger()"
        [closeOnBackdropClick]="false"
        ariaLabelledBy="freeze-title"
        closeAriaLabel="Schließen"
      >
        <div slot="header"><h2 id="freeze-title">Monat einfrieren</h2></div>
        <div slot="body">
          <lc-combobox
            [options]="months"
            label="Monat"
            placeholder="Monat suchen …"
            emptyMessage="Keine Treffer"
            clearAriaLabel="Auswahl löschen"
            [openOnFocus]="openOnFocus()"
          />
        </div>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;">
          <lc-button variant="ghost" (click)="open.set(false)">Abbrechen</lc-button>
          <lc-button variant="primary" (click)="open.set(false)">Einfrieren</lc-button>
        </div>
      </lc-modal>
    </div>
  `,
})
class ComboboxFocusOnOpenDemoComponent {
  /** Passed to the field's `openOnFocus`. */
  readonly openOnFocus = input(true);
  private readonly injector = inject(Injector);
  private readonly field = viewChild.required(ComboboxComponent);
  protected readonly months = MONTH_OPTIONS;
  protected readonly open = signal(false);
  protected readonly trigger = signal<HTMLElement | null>(null);

  protected openForm(trigger: HTMLElement): void {
    this.trigger.set(trigger);
    this.open.set(true);
    // After the render: the dialog exists and has moved the focus to its first control.
    afterNextRender(() => this.field().focus(), { injector: this.injector });
  }
}

const meta: Meta<ComboboxComponent> = {
  title: 'Form/Combobox',
  component: ComboboxComponent,
  parameters: {
    docs: {
      description: {
        component: `
The Combobox component combines a free-text input with a dropdown
of suggestions. Supports sync and async option loading, single/multiple
selection, create-new entries, grouped options, and keyboard navigation.

Use when the reader types a value, or when options come from a server (\`loadOptions\`). A fixed list the reader sees is \`lc-select\`.
        `,
      },
    },
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Height of the field: `xs` 24 px, `sm` 32 px, `md` 36 px or `lg` 44 px with a mouse. Below 1024 px and on a touch screen: 44 px for xs, sm and md, 48 px for lg',
      table: { defaultValue: { summary: 'md' } },
    },
    label: { control: 'text', description: 'Label above the field; it also names the field and its list', table: { defaultValue: { summary: 'undefined' } } },
    ariaLabel: { control: 'text', description: 'Accessible name when no visible `label` names the field (since 4.0); a `label` wins', table: { defaultValue: { summary: 'undefined' } } },
    multiple: { control: 'boolean', description: 'Allow multiple selections', table: { defaultValue: { summary: 'false' } } },
    allowCreate: { control: 'boolean', description: 'Allow creating new entries', table: { defaultValue: { summary: 'false' } } },
    removeAriaLabel: {
      control: 'text',
      description: 'Since 4.1: name of the × on a chosen chip (`multiple`). `{label}` is the choice: `Remove {label}`, German „{label} entfernen“',
      table: { defaultValue: { summary: 'Remove chip' } },
    },
    disabled: { control: 'boolean', description: 'Disabled state', table: { defaultValue: { summary: 'false' } } },
    value: {
      control: 'text',
      description:
        "The `value` of the chosen option, two-way: `[(value)]=\"month\"`; with `multiple` an array of them. Shows that option's label, also when `options` arrive later. A value written by the page or a form is silent; every choice, removal and clear of the user emits `valueChange`, and `optionSelect` brings the option object",
      table: { defaultValue: { summary: 'null' } },
    },
    openOnFocus: {
      control: 'boolean',
      description:
        'Whether the list opens when the field gets focus (since 3.32). With `false`, focus alone (`focus()` from the page, Tab) leaves the list closed and `aria-expanded="false"`; a click or tap on the field, typing or an arrow key opens it. Use it in forms that move focus into the field themselves, on open or to the first invalid field after a rejected save. Escape and choosing an option work as before.',
      table: { defaultValue: { summary: 'true' } },
    },
    announceError: {
      control: 'boolean',
      description:
        'Since 3.36: announce the error the moment it appears (`role="alert"`), as `lc-textarea`. `false` under an `lc-alert` error summary, e.g. when the page moves focus to the field after a rejected save (422): the error is read once, with the field, not twice. It stays visible and in `aria-describedby`; the input keeps `aria-invalid`.',
      table: { defaultValue: { summary: 'true' } },
    },
    invalid: {
      control: 'boolean',
      description:
        'Since 3.42: marks the field invalid without a message (error border, `aria-invalid="true"`, `aria-describedby` unchanged), for a form that lists its errors once in a summary that names the field. A set `error` implies it',
      table: { defaultValue: { summary: 'false' } },
    },
    clearable: {
      control: 'boolean',
      description:
        'Since 3.52: whether a selected single value shows the clear (×) button. `false` for required single choices such as a status: no button is rendered, the input reaches the frame\'s end padding, and the tab order loses that stop. Typing still filters, choosing another option replaces the value, and `clear()` and `[(value)]` still clear it. No effect with `multiple` (chips keep their ×).',
      table: { defaultValue: { summary: 'true' } },
    },
    showArrow: {
      control: 'boolean',
      description:
        'Shows the arrow of `lc-select` at the end of the field (since 4.2), for a single choice from a given list that stands beside other selects. The arrow turns while the list is open and closes it; a click on the field opens it, also with `openOnFocus` off or when the field has the focus already. It includes `startAtChoice`: the list opens at the choice, and typing replaces its text. No effect with `multiple`.',
      table: { defaultValue: { summary: 'false' } },
    },
    startAtChoice: {
      control: 'boolean',
      description:
        'Opens the list at the choice, as `lc-select` does (since 4.3): the list shows every option until the user types, with the choice marked, the arrow keys start at it, and typing replaces its text instead of adding to it. For a single choice from a given list. When the focus leaves the field, the text of the choice comes back, also in an emptied field, and text without a choice goes; the × is what clears the value. `queryChange` doesn\'t report that: a page that filters `options` itself passes all of them again on `touch`. With `loadOptions` the list shows results that hold the choice; where there are none, it stays closed until the user types (since 4.3.1). `showArrow` includes it. No effect with `multiple`.',
      table: { defaultValue: { summary: 'false' } },
    },
    required: {
      control: 'boolean',
      description:
        'Since 3.53: whether a value is required. Sets `aria-required="true"` on the input and, with `label` and `showRequiredIndicator`, a `*` after the label (same token and spacing as lc-select). No native `required`, because the field holds the query, not the value.',
      table: { defaultValue: { summary: 'false' } },
    },
    showRequiredIndicator: {
      control: 'boolean',
      description:
        'Since 3.53: whether `required` adds a `*` after the `label` (hidden from screen readers; `aria-required` already says it), as in lc-select and lc-input. No effect without `label`.',
      table: { defaultValue: { summary: 'true' } },
    },
    controlled: {
      control: 'boolean',
      description:
        'The field shows `value` alone (since 4.2): when the page keeps or writes back the old value after `valueChange`, the old choice shows again. In a form it always follows the form. Shown in *Controlled*',
      table: { defaultValue: { summary: 'false' } },
    },
  },
};

/** A Signal Form (since 4.0): `[formField]` binds the value (the option's value string), the state and the errors. */
@Component({
  selector: 'lc-story-combobox-form',
  imports: [ComboboxComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 12px; max-width: 360px">
      <lc-combobox label="Status" [options]="options" [formField]="f.status" />
      <p style="margin: 0">Saved status: {{ model().status ?? 'none' }}</p>
    </div>`,
})
class ComboboxFormStoryComponent {
  protected readonly options: ComboboxOption[] = [
    { value: 'open', label: 'Open' },
    { value: 'done', label: 'Done' },
    { value: 'deferred', label: 'Deferred' },
  ];
  protected readonly model = signal<{ status: string | null }>({ status: null });
  protected readonly f = form(this.model, (p) => {
    required(p.status, { message: 'Choose a status.' });
  });
}

export const SignalForm: Story = {
  name: 'Signal Form (required)',
  decorators: [moduleMetadata({ imports: [ComboboxFormStoryComponent] })],
  parameters: { controls: { disable: true } },
  render: () => ({ template: '<lc-story-combobox-form />' }),
};


export default meta;
type Story = StoryObj<ComboboxComponent>;

const fruitOptions: ComboboxOption[] = [
  { value: 'apple', label: 'Apple', description: 'A sweet red fruit' },
  { value: 'banana', label: 'Banana', description: 'A curved yellow fruit' },
  { value: 'cherry', label: 'Cherry', description: 'A small red stone fruit' },
  { value: 'date', label: 'Date', description: 'A sweet brown fruit' },
  { value: 'elderberry', label: 'Elderberry' },
  { value: 'fig', label: 'Fig' },
  { value: 'grape', label: 'Grape' },
  { value: 'honeydew', label: 'Honeydew' },
];

const groupedOptions: ComboboxOption[] = [
  { value: 'apple', label: 'Apple', group: 'Fruits' },
  { value: 'banana', label: 'Banana', group: 'Fruits' },
  { value: 'carrot', label: 'Carrot', group: 'Vegetables' },
  { value: 'broccoli', label: 'Broccoli', group: 'Vegetables' },
  { value: 'salmon', label: 'Salmon', group: 'Protein' },
  { value: 'chicken', label: 'Chicken', group: 'Protein' },
];

const iconOptions: ComboboxOption[] = [
  { value: 'home', label: 'Dashboard', icon: 'home', description: 'Go to dashboard' },
  { value: 'users', label: 'Team Members', icon: 'users', description: 'Manage team' },
  { value: 'cog', label: 'Settings', icon: 'cog-6-tooth', description: 'App settings' },
  { value: 'doc', label: 'Documents', icon: 'document-text', description: 'View documents' },
];

export const Default: Story = {
  args: {
    options: fruitOptions,
    label: 'Select a fruit',
    placeholder: 'Type to search...',
    helperText: 'Start typing to filter options',
  },
};

export const Multiple: Story = {
  args: {
    options: fruitOptions,
    label: 'Select fruits',
    placeholder: 'Add fruits...',
    multiple: true,
  },
  parameters: {
    docs: { description: { story: 'Multiple selection shows chips for selected items.' } },
  },
};

export const AllowCreate: Story = {
  args: {
    options: fruitOptions,
    label: 'Tags',
    placeholder: 'Add or create tags...',
    multiple: true,
    allowCreate: true,
    emptyMessage: 'No tags found — press Enter to create',
  },
  parameters: {
    docs: { description: { story: 'allowCreate shows a "Create" option when no exact match exists.' } },
  },
};

export const Grouped: Story = {
  args: {
    options: groupedOptions,
    label: 'Pick an ingredient',
    placeholder: 'Search ingredients...',
  },
  parameters: {
    docs: { description: { story: 'Options grouped by category with section headers.' } },
  },
};

export const WithIcons: Story = {
  args: {
    options: iconOptions,
    label: 'Navigate to',
    placeholder: 'Search pages...',
  },
  parameters: {
    docs: { description: { story: 'Options with icons and descriptions.' } },
  },
};

export const WithError: Story = {
  args: {
    options: fruitOptions,
    label: 'Required field',
    error: 'Please select at least one option',
  },
  parameters: {
    docs: { description: { story: 'Error state with validation message.' } },
  },
};

export const InvalidWithoutMessage: Story = {
  name: 'Invalid Without Message',
  args: {
    options: fruitOptions,
    label: 'Required field',
    invalid: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.42: `invalid` gives the error border and `aria-invalid="true"` without a message; a summary elsewhere on the form names the field (see Form/Input *Invalid Without Message (DE)*).',
      },
    },
  },
};

export const Disabled: Story = {
  args: {
    options: fruitOptions,
    label: 'Disabled combobox',
    disabled: true,
    placeholder: 'Cannot interact',
  },
};

export const Sizes: Story = {
  render: () => ({
    props: { options: fruitOptions },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 400px;">
        <lc-combobox [options]="options" label="Extra Small" size="xs" placeholder="xs size" />
        <lc-combobox [options]="options" label="Small" size="sm" placeholder="sm size" />
        <lc-combobox [options]="options" label="Medium (default)" size="md" placeholder="md size" />
        <lc-combobox [options]="options" label="Large" size="lg" placeholder="lg size" />
      </div>`,
  }),
  parameters: {
    docs: { description: { story: 'The four sizes: xs 24 px, sm 32 px, md 36 px and lg 44 px high with a mouse.' } },
  },
};

const GERMAN_MONTHS = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
];

/** The months of 2026: value „2026-07“, label „Juli 2026“. */
const monthOptions: ComboboxOption[] = GERMAN_MONTHS.map((name, i) => ({
  value: `2026-${String(i + 1).padStart(2, '0')}`,
  label: `${name} 2026`,
}));

/** Since 3.29: the page sets and resets the choice by value. */
export const StartsWithAChoice: Story = {
  name: 'Starts with a choice',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.29: `[(value)]="month"` binds the `value` of the chosen option, so the field starts with „Juli 2026“ for `\'2026-07\'`, also when the options arrive later. The page sets it again (Auf September setzen) or back to `null` (Zurücksetzen) without an event; every choice or clear by the user writes the new value back (the line below follows it), next to the unchanged `valueChange` with the option object. Since 4.3 the field sets `startAtChoice`: its list opens with every month and the chosen one marked, and typing replaces the text.',
      },
    },
  },
  render: () => ({
    props: { monthOptions, month: signal<string | null>('2026-07') },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 12px; max-width: 400px;">
        <lc-combobox
          [options]="monthOptions"
          label="Gilt ab"
          placeholder="Monat suchen …"
          emptyMessage="Keine Treffer"
          clearAriaLabel="Auswahl löschen"
          [startAtChoice]="true"
          [(value)]="month"
        />
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          <lc-button variant="outline" (click)="month.set(null)">Zurücksetzen</lc-button>
          <lc-button variant="outline" (click)="month.set('2026-09')">Auf September setzen</lc-button>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--lc-ink-2);">Wert: {{ month() ?? '–' }}</p>
      </div>`,
  }),
};

/** One option with a long German label. */
const longKeyOptions: ComboboxOption[] = [
  { value: 'ks-4711', label: 'Leistungsverrechnungsschlüssel Kostenstelle 4711 Gartenpflege' },
];

/** Since 3.30: clear targets in every size, the 44 px lg input. */
export const ClearTargetsDe: Story = {
  name: 'Clear Targets (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.30: the clear button „Auswahl löschen“ is a 24 × 24 px box in every size (it was 20 × 20 and out of the tab order; now Tab reaches it, Enter or Space clears and focus returns to the input). At `size="lg"` a transparent hit area makes it 44 × 44 px, from the end of the input to the inner border edge; the input ends 12 px earlier for it. The lg frame is 44 px high with its input 38 px inside it, and a click anywhere on the frame of any size focuses the input. Focus ring round the 24 px box: 6.30:1 light, 8.39:1 dark on the field. A long selected value ends before the hit area.',
      },
    },
  },
  render: () => ({
    props: { monthOptions, longKeyOptions, sizes: ['xs', 'sm', 'md', 'lg'] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 1rem; max-width: 400px;">
        @for (size of sizes; track size) {
          <lc-combobox
            [options]="monthOptions"
            [size]="size"
            [label]="'Gilt ab (' + size + ')'"
            placeholder="Monat suchen …"
            emptyMessage="Keine Treffer"
            clearAriaLabel="Auswahl löschen"
            [value]="'2026-07'"
          />
        }
        <lc-combobox
          [options]="longKeyOptions"
          size="lg"
          label="Schlüssel (langer Wert)"
          placeholder="Schlüssel suchen …"
          emptyMessage="Keine Treffer"
          clearAriaLabel="Auswahl löschen"
          [value]="'ks-4711'"
        />
      </div>`,
  }),
};

/** The statuses of a measure, two with long labels. */
const statusOptions: ComboboxOption[] = [
  { value: 'open', label: 'Offen' },
  { value: 'in-progress', label: 'In Umsetzung' },
  { value: 'partial', label: 'Teilweise umgesetzt (Restaufwand in Klärung)' },
  { value: 'done', label: 'Umgesetzt' },
  { value: 'deferred', label: 'Zurückgestellt bis zur Budgetfreigabe' },
];

/** Since 3.52: a required single choice without the clear button. */
export const RequiredSingleChoice: Story = {
  name: 'Required single choice (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.52 (form „Maßnahme anlegen“): the required field „Status“ with `clearable="false"` at sm, md and lg, each with a long preset value. No clear button is rendered, so the value can\'t be emptied by a click and Tab goes from the input straight to the next control; the input reaches the frame\'s end padding (13 to 21 px from the frame edge, sm to lg). Typing still filters, and choosing another option replaces the value. The last field keeps the default (`clearable` true) with its × for comparison.',
      },
    },
  },
  render: () => ({
    props: { statusOptions, sizes: ['sm', 'md', 'lg'] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 1rem; max-width: 400px;">
        @for (size of sizes; track size) {
          <lc-combobox
            [options]="statusOptions"
            [size]="size"
            [label]="'Status (' + size + ')'"
            placeholder="Status wählen"
            emptyMessage="Keine Treffer"
            clearAriaLabel="Auswahl löschen"
            [clearable]="false"
            [value]="'partial'"
          />
        }
        <lc-combobox
          [options]="statusOptions"
          label="Status (md, mit ×)"
          placeholder="Status wählen"
          emptyMessage="Keine Treffer"
          clearAriaLabel="Auswahl löschen"
          [value]="'partial'"
        />
      </div>`,
  }),
};

/** Since 3.30.2: the dropdown takes the host's language context. */
export const PanelLanguage: Story = {
  name: 'Panel Language',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.30.2: the panel renders under `<body>`, outside the page\'s `lang` wrapper; it now takes the host\'s closest `[lang]` (the combobox has no `locale`), so screen readers read the German panel with German rules. Since 3.33 the list is at least as wide as the field (328 px at 360; it was as wide as its longest option) and a `lang` changed while it is open shows at once.',
      },
    },
  },
  render: () => ({
    props: { fruitOptions, monthOptions },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 400px;">
        <lc-combobox [options]="fruitOptions" label="Select a fruit" />
        <div lang="de">
          <lc-combobox
            [options]="monthOptions"
            label="Gilt ab"
            placeholder="Monat suchen …"
            emptyMessage="Keine Treffer"
            clearAriaLabel="Auswahl löschen"
          />
        </div>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLInputElement>('[lang="de"] lc-combobox input')?.focus();
  },
};

/** Since 3.33: a field at the bottom of the viewport opens its list above. */
export const OpensAbove: Story = {
  name: 'Opens Above',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.33: the field sits at the bottom of the viewport, so the list opens above it, 4 px from the field as below (it was 0 above, the gap was a margin inside the overlay). The list is at least as wide as the field (it was as wide as its longest option) and at most the viewport minus 16 px; wider options still grow it.',
      },
      story: { inline: false, height: '560px' },
    },
  },
  render: () => ({
    props: { fruitOptions },
    template: `
      <div style="display: flex; flex-direction: column; justify-content: flex-end; min-height: calc(100vh - 32px); max-width: 400px;">
        <lc-combobox [options]="fruitOptions" label="Select a fruit" placeholder="Type to search..." />
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLInputElement>('lc-combobox input')?.focus();
  },
};

const costCentreOptions: ComboboxOption[] = [
  { value: '4711', label: '4711 Garden care' },
  { value: '4712', label: '4712 Planning' },
  { value: '4713', label: '4713 Construction' },
  { value: '4714', label: '4714 Yard and vehicles' },
  { value: '4715', label: '4715 Human resources' },
];

const kostenstellenOptions: ComboboxOption[] = [
  { value: '4711', label: '4711 Gartenpflege' },
  { value: '4712', label: '4712 Planung' },
  { value: '4713', label: '4713 Bau' },
  { value: '4714', label: '4714 Lager und Fuhrpark' },
  { value: '4715', label: '4715 Personalabteilung' },
];

/** Since 3.32: the form puts focus into the field, the list stays closed. */
export const OpenOnFocusOff: Story = {
  name: 'Open on focus off',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.32: `[openOnFocus]="false"`. The form moves focus into the field itself (on open, or to the first invalid field after a rejected save, here on load), and the list stays closed: `aria-expanded="false"`, no listbox, so the error text below the field stays visible. A click or tap on the field, typing or an arrow key opens the list; Escape and choosing an option work as before. With the default `true` the list opens on every focus, as before.',
      },
    },
  },
  render: () => ({
    props: { costCentreOptions },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 400px;">
        <lc-combobox
          [options]="costCentreOptions"
          label="Cost centre"
          placeholder="Search cost centres…"
          error="Select a cost centre from the list."
          [openOnFocus]="false"
        />
        <div><lc-button>Save</lc-button></div>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLInputElement>('lc-combobox input')?.focus();
  },
};

/** Since 3.32: the same in German, with `multiple`. */
export const OpenOnFocusOffDe: Story = {
  name: 'Open on focus off (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.32: `[openOnFocus]="false"` with `multiple`, in German. Focus from the page leaves the list closed and the error text visible; a click or tap on the field, typing or an arrow key opens it. With `removeAriaLabel="{label} entfernen"` (since 4.1) the × of a chosen chip names its choice.',
      },
    },
  },
  render: () => ({
    props: { kostenstellenOptions },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px; max-width: 400px;">
        <lc-combobox
          [options]="kostenstellenOptions"
          [multiple]="true"
          label="Kostenstellen"
          placeholder="Kostenstelle suchen …"
          emptyMessage="Keine Treffer"
          clearAriaLabel="Auswahl löschen"
          removeAriaLabel="{label} entfernen"
          error="Wählen Sie mindestens eine Kostenstelle aus."
          [openOnFocus]="false"
        />
        <div><lc-button>Speichern</lc-button></div>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLInputElement>('lc-combobox input')?.focus();
  },
};

/** Since 3.35: a form that opens with the focus in its month field, list closed. */
export const FocusOnOpen: Story = {
  name: 'Focus on Open (since 3.35)',
  args: { openOnFocus: false },
  parameters: {
    controls: { include: ['openOnFocus'] },
    docs: {
      description: {
        story:
          'Since 3.35: `focus()` moves the focus into the field\'s `<input>`. „Monat einfrieren“ opens an `lc-modal` (`placement="auto"`: a bottom sheet below 640 px) and the page calls `afterNextRender(() => this.month().focus(), { injector })` with `month = viewChild.required(ComboboxComponent)` and its own `injector = inject(Injector)`; that runs after the dialog moved the focus to its first control, so the focus is in „Monat“. With `[openOnFocus]="false"` the list stays closed (`aria-expanded="false"`); a click or tap on the field, typing or an arrow key opens it. The field shows the same 2 px ring as after Tab (since 3.35; it was a 1 px border and a faint halo). `returnFocusTo` gives the focus back to the trigger on close. In the story view the trigger is clicked on load without focusing it, as a WebKit tap.',
      },
      story: { inline: false, height: '520px' },
    },
  },
  render: (args) => ({
    props: { openOnFocus: args.openOnFocus },
    moduleMetadata: { imports: [ComboboxFocusOnOpenDemoComponent] },
    template: `<lc-combobox-focus-on-open-demo [openOnFocus]="openOnFocus" />`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLButtonElement>('lc-combobox-focus-on-open-demo lc-button button')?.click();
  },
};

/** Since 3.35: the same with `openOnFocus` on, the list opens with the focus. */
export const FocusOnOpenListOpens: Story = {
  name: 'Focus on Open, List Opens (since 3.35)',
  args: { openOnFocus: true },
  parameters: {
    controls: { include: ['openOnFocus'] },
    docs: {
      description: {
        story:
          'Since 3.35: *Focus on Open* with `openOnFocus` on (the default). Like a user\'s focus, `focus()` opens the list (`aria-expanded="true"`) with the four months, above the sheet.',
      },
      story: { inline: false, height: '520px' },
    },
  },
  render: (args) => ({
    props: { openOnFocus: args.openOnFocus },
    moduleMetadata: { imports: [ComboboxFocusOnOpenDemoComponent] },
    template: `<lc-combobox-focus-on-open-demo [openOnFocus]="openOnFocus" />`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLButtonElement>('lc-combobox-focus-on-open-demo lc-button button')?.click();
  },
};

/** Since 3.36: the field after a rejected save, under an error summary. */
export const ErrorAfterSubmit: Story = {
  name: 'Error After Submit',
  args: { announceError: false },
  parameters: {
    controls: { include: ['announceError'] },
    docs: {
      description: {
        story:
          'Since 3.36: the page after a rejected save (422). The `lc-alert` summary announces the error, and the page moves focus to the field (here on load). With `[announceError]="false"` the error below the field has no `role="alert"`: a screen reader reads it once, with the field (`aria-describedby`), not a second time as an alert. The text stays visible and the input keeps `aria-invalid`. With the default `true` it is announced the moment it appears, as before.',
      },
    },
  },
  render: (args) => ({
    props: { kostenstellenOptions, announceError: args.announceError },
    moduleMetadata: { imports: [AlertComponent, ButtonComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px; max-width: 400px;">
        <lc-alert tone="danger" title="Bitte prüfen Sie 1 Angabe" message="Kostenstelle: Wählen Sie eine Kostenstelle aus der Liste." />
        <lc-combobox
          [options]="kostenstellenOptions"
          label="Kostenstelle"
          placeholder="Kostenstelle suchen …"
          emptyMessage="Keine Treffer"
          clearAriaLabel="Auswahl löschen"
          error="Wählen Sie eine Kostenstelle aus der Liste."
          [openOnFocus]="false"
          [announceError]="announceError"
        />
        <div><lc-button>Speichern</lc-button></div>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLInputElement>('lc-combobox input')?.focus();
  },
};

/** Since 3.53: a required combobox with and without the mark. */
export const RequiredDe: Story = {
  name: 'Required (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.53 (field „Kostenstelle“): `[required]="true"` shows the kit\'s `*` after the label (hidden from screen readers, the same token and 4 px as lc-select) and sets `aria-required="true"` on the input. With `[showRequiredIndicator]="false"` only `aria-required` is set, and without a `label` (the last field, named by its placeholder here) there is no `*` either. A long label wraps with the `*` glued to its last word.',
      },
    },
  },
  render: () => ({
    props: { kostenstellenOptions },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 1rem; max-width: 400px;">
        <lc-combobox [options]="kostenstellenOptions" label="Kostenstelle" [required]="true" placeholder="Kostenstelle suchen …" emptyMessage="Keine Treffer" clearAriaLabel="Auswahl löschen" />
        <lc-combobox [options]="kostenstellenOptions" label="Kostenstelle (ohne Stern)" [required]="true" [showRequiredIndicator]="false" placeholder="Kostenstelle suchen …" emptyMessage="Keine Treffer" clearAriaLabel="Auswahl löschen" />
        <lc-combobox [options]="kostenstellenOptions" label="Verantwortliche Kostenstelle der Leistungsverrechnung" [required]="true" placeholder="Kostenstelle suchen …" emptyMessage="Keine Treffer" clearAriaLabel="Auswahl löschen" />
        <lc-combobox [options]="kostenstellenOptions" [required]="true" placeholder="Kostenstelle suchen (ohne Label)" emptyMessage="Keine Treffer" clearAriaLabel="Auswahl löschen" />
      </div>`,
  }),
};

/** Since 4.1: five fields in a grid column that is narrower than their content. */
export const InANarrowColumn: Story = {
  name: 'In a narrow column',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1 `lc-combobox`, `lc-search-input`, `lc-tag-input`, `lc-color-picker` and `lc-select` keep to a grid column of plain `1fr`, here of 10rem at most. Before, the text field asked for 20 characters and a long choice of `lc-select` for its whole line, so they widened the column: at 360 px with text at 200 % to between 322 and 479 px where the column has 296, and a long choice to 538 px in 328 already at 100 %. No `minmax(0, 1fr)` is needed any more. With `multiple` a long choice wraps inside its chip.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [ColorPickerComponent, SearchInputComponent, SelectComponent, TagInputComponent] },
    props: {
      projects: [
        { value: 'morgenbucht', label: 'Morgenbucht roof garden' },
        { value: 'ostkai', label: 'Ostkai courtyard' },
        { value: 'talbrueck', label: 'Talbrück reading garden' },
      ],
      people: [
        { value: 'aylin', label: 'Aylin Demir, planning and maintenance of the roof gardens' },
        { value: 'jonas', label: 'Jonas Weber, site visits' },
      ],
      chosen: ['ostkai'],
      labels: ['Roof garden'],
    },
    template: `
      <div style="display: grid; grid-template-columns: 1fr; gap: 16px; max-inline-size: 10rem;">
        <lc-combobox label="Project" placeholder="Find a project" [options]="projects" />
        <lc-combobox label="Projects" placeholder="Find a project" [multiple]="true" [options]="projects" [value]="chosen" />
        <lc-search-input ariaLabel="Search tasks" placeholder="Search tasks" />
        <lc-tag-input label="Labels" placeholder="Add a label" [value]="labels" />
        <lc-color-picker label="Colour in the calendar" value="#4a7c59" [swatches]="[]" />
        <lc-select label="Responsible" [options]="people" value="aylin" />
      </div>`,
  }),
};

const costCentres: ComboboxOption[] = [
  { value: '4711', label: '4711 Administration' },
  { value: '4712', label: '4712 Sales' },
  { value: '4713', label: '4713 Construction' },
  { value: '4717', label: '4717 Irrigation' },
  { value: '4718', label: '4718 Lighting' },
];

/** Since 4.2: the arrow of a select, for a given list. */
export const WithArrow: Story = {
  args: {
    options: costCentres,
    label: 'Cost centre',
    placeholder: 'Choose a cost centre',
    showArrow: true,
    value: '4713',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.2: `showArrow` for a single choice from a given list. A click on the field opens the list with every option and the choice marked, and selects its text, so typing replaces it and filters as before; the arrow closes the list again. Text that is no choice goes when the focus leaves the field. The keyboard has the arrow keys, which start at the choice, and Escape, so the arrow is no tab stop and has no name. Without it the field says „type here“, which is right for a search with `loadOptions`.',
      },
    },
  },
};

/** Since 4.3: the same field with and without `startAtChoice`, German names. */
export const StartAtChoiceDe: Story = {
  name: 'Start at Choice (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.3: `startAtChoice` for a single choice from a given list, without the arrow. Click into the left field: the list shows all eight options with „4713 Bauleitung“ marked, and its text is selected, so typing „Ein“ leaves „4715 Einkauf“ alone. In the right field, without the input, the list holds the one option its text matches, and what you type is added to the text. Then leave both fields with other or no text in them: on the left „4713 Bauleitung“ comes back, because the value is still set, and only the × clears it. On the right your text stays, so a page can take a suggestion and let the user add to it; `queryChange` reports that text.',
      },
    },
  },
  render: () => ({
    props: {
      costCentres: [
        { value: '4711', label: '4711 Verwaltung' },
        { value: '4712', label: '4712 Vertrieb' },
        { value: '4713', label: '4713 Bauleitung' },
        { value: '4714', label: '4714 Gartenpflege' },
        { value: '4715', label: '4715 Einkauf' },
        { value: '4716', label: '4716 Fuhrpark' },
        { value: '4717', label: '4717 Bewässerung' },
        { value: '4718', label: '4718 Beleuchtung' },
      ],
    },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, max(8rem, 50% - 8px)), 1fr)); gap: 16px; max-width: 560px;">
        <lc-combobox label="Kostenstelle" helperText="Mit startAtChoice" placeholder="Kostenstelle suchen …" emptyMessage="Keine Treffer" clearAriaLabel="Auswahl löschen"
                     [startAtChoice]="true" [options]="costCentres" value="4713" />
        <lc-combobox label="Kostenstelle" helperText="Ohne startAtChoice" placeholder="Kostenstelle suchen …" emptyMessage="Keine Treffer" clearAriaLabel="Auswahl löschen"
                     [options]="costCentres" value="4713" />
      </div>`,
  }),
};

/** Since 4.2: select and combobox side by side, German names. */
export const ArrowBesideASelectDe: Story = {
  name: 'Arrow beside a select (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: with `showArrow` the closed field is the picture of an `lc-select` of the same size: frame, start of the text, × and arrow stand at the same place, with a mouse and on a touch screen. On the left `lc-select`, on the right `lc-combobox`, in `sm`, `md` and `lg`; the last two rows without a choice and with a long one.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SelectComponent] },
    props: {
      people: [
        { value: 'marlene', label: 'Marlene Lindqvist' },
        { value: 'ben', label: 'Ben Ito' },
        { value: 'aylin', label: 'Aylin Demir' },
        { value: 'jonas', label: 'Jonas Weber' },
        { value: 'marlene-wilhelmine', label: 'Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth' },
      ],
      rows: [
        { size: 'sm', value: 'ben' },
        { size: 'md', value: 'ben' },
        { size: 'lg', value: 'ben' },
        { size: 'md', value: null },
        { size: 'md', value: 'marlene-wilhelmine' },
      ],
    },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, max(8rem, 50% - 8px)), 1fr)); gap: 16px; max-width: 560px;">
        @for (row of rows; track $index) {
          <lc-select label="Verantwortlich" placeholder="Auswählen" clearAriaLabel="Auswahl löschen" [options]="people" [size]="row.size" [value]="row.value" />
          <lc-combobox label="Verantwortlich" placeholder="Auswählen" clearAriaLabel="Auswahl löschen" emptyMessage="Keine Treffer" [showArrow]="true" [options]="people" [size]="row.size" [value]="row.value" />
        }
      </div>`,
  }),
};

/** One cost centre has no budget left: the page refuses it and says so. */
const COST_CENTRES = [
  { value: '4711', label: '4711 Garden care' },
  { value: '4713', label: '4713 Construction' },
  { value: '4718', label: '4718 Lighting' },
];

@Component({
  selector: 'lc-story-combobox-controlled',
  imports: [ComboboxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="max-width: 420px">
      <lc-combobox label="Cost centre of the delivery" [clearable]="false" [showArrow]="true" [options]="options" [controlled]="true" [value]="costCentre()" [error]="error()" (valueChange)="choose($event)" />
      <p style="margin: 16px 0 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2)">Booked on: {{ costCentre() }}</p>
    </div>
  `,
})
class ComboboxControlledStoryComponent {
  readonly options = COST_CENTRES;
  readonly costCentre = signal('4713');
  readonly error = signal('');

  choose(next: string | null): void {
    const refused = next === '4718';
    const kept = COST_CENTRES.find((option) => option.value === this.costCentre())?.label;
    this.error.set(refused ? `4718 Lighting has no budget left for 2026. It stays with ${kept}.` : '');
    if (!refused && typeof next === 'string') this.costCentre.set(next);
  }
}

export const Controlled: Story = {
  decorators: [moduleMetadata({ imports: [ComboboxControlledStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: a page that can refuse a choice sets `[controlled]="true"`. *4718 Lighting* has no budget left, so the page answers `valueChange` with an `error` and keeps its value, and the field shows the old cost centre again. Every choice emits one `valueChange`.',
      },
      source: {
        code: `<lc-combobox label="Cost centre of the delivery" [clearable]="false" [showArrow]="true" [options]="options" [controlled]="true"
             [value]="costCentre()" [error]="error()" (valueChange)="choose($event)" />

// choose(next): set the error and keep costCentre, or take the new value.`,
      },
    },
  },
  render: () => ({ template: '<lc-story-combobox-controlled />' }),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('combobox', { name: /Cost centre of the delivery/ });
    await userEvent.click(input);
    await userEvent.click(await within(document.body).findByRole('option', { name: '4718 Lighting' }));
    await waitFor(() => expect(within(canvasElement).getByText(/It stays with 4713 Construction/)).toBeVisible());
    await expect(input).toHaveValue('4713 Construction');
  },
};
