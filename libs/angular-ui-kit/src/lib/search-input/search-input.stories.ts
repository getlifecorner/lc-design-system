import type { Meta, StoryObj } from '@storybook/angular';
import { applicationConfig, moduleMetadata } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { provideLcIcons } from '@lifecorner/angular-ui-kit/icon';
import { ComboboxComponent } from '@lifecorner/angular-ui-kit/combobox';
import { DatepickerComponent } from '@lifecorner/angular-ui-kit/datepicker';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { NumberInputComponent } from '@lifecorner/angular-ui-kit/number-input';
import { TagInputComponent } from '@lifecorner/angular-ui-kit/tag-input';
import { SearchInputComponent } from './search-input.component';

const PALETTE_COMMANDS = ['Open invoices', 'Open cost centres', 'New booking', 'Settings', 'Sign out'];

/**
 * The field of a command palette. The page owns the listbox and
 * the keys; lc-search-input forwards the combobox attributes to its inner
 * input. ArrowDown/ArrowUp move `aria-activedescendant`, Enter picks.
 */
@Component({
  selector: 'lc-search-input-combobox-demo',
  standalone: true,
  imports: [SearchInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- eslint-disable-next-line @angular-eslint/template/interactive-supports-focus -- keydown bubbles from the combobox field inside -->
    <div style="max-width: 360px; display: flex; flex-direction: column; gap: 4px;" (keydown)="onKey($event)">
      <lc-search-input
        placeholder="Type a command…"
        ariaLabel="Command"
        inputRole="combobox"
        ariaAutocomplete="list"
        ariaControls="palette-list"
        [debounceMs]="0"
        [ariaExpanded]="open()"
        [ariaActiveDescendant]="active() >= 0 ? 'palette-opt-' + active() : ''"
        [(value)]="query"
        (searchSubmit)="pick()"
      ></lc-search-input>
      <ul
        id="palette-list"
        role="listbox"
        aria-label="Commands"
        [hidden]="!open()"
        style="list-style: none; margin: 0; padding: 4px; border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-control); background: var(--lc-surface);"
      >
        @for (c of matches(); track c; let i = $index) {
          <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -- options of an aria-activedescendant listbox are not focusable; the keys are on the field -->
          <li
            role="option"
            [id]="'palette-opt-' + i"
            [attr.aria-selected]="i === active()"
            [style.background]="i === active() ? 'var(--lc-selected)' : null"
            style="padding: 8px 12px; border-radius: var(--lc-radius-badge); color: var(--lc-ink);"
            (mousedown)="$event.preventDefault()"
            (click)="active.set(i); pick()"
          >
            {{ c }}
          </li>
        }
      </ul>
      <p role="status" style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">{{ status() }}</p>
    </div>
  `,
})
class SearchInputComboboxDemoComponent {
  protected readonly query = signal('');
  protected readonly active = signal(0);
  protected readonly status = signal('');
  protected readonly matches = computed(() =>
    PALETTE_COMMANDS.filter((c) => c.toLowerCase().includes(this.query().toLowerCase())),
  );
  protected readonly open = computed(() => this.matches().length > 0);

  protected onKey(event: KeyboardEvent): void {
    const n = this.matches().length;
    if (!n) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      this.active.set((Math.max(this.active(), 0) + step + n) % n);
    }
  }

  protected pick(): void {
    const c = this.matches()[this.active()];
    if (c) this.status.set(`Picked: ${c}`);
  }
}

const meta: Meta<SearchInputComponent> = {
  title: 'Form/Search Input',
  component: SearchInputComponent,
  parameters: {
    docs: {
      description: {
        component: `
Specialized search input with built-in magnifying glass icon, clear button, and debounced output.

Use for a search that filters while the reader types (debounce, clear button, Escape); a value that is stored goes in \`lc-input\`.

**Key Features:**
- Search icon prefix
- Clear button appears when input has a value
- Debounced \`searchChange\` output (default 300ms)
- \`searchSubmit\` output on Enter key
- Two-way bindable \`value\` (preset / reset from the parent)
- 3 size variants (sm, md, lg)
- Disabled state
        `,
      },
    },
  },
  argTypes: {
    placeholder: { control: 'text', description: 'Placeholder text.', table: { defaultValue: { summary: 'Search…' } } },
    size: { control: 'select', options: ['sm', 'md', 'lg'], description: 'Size variant.', table: { defaultValue: { summary: 'md' } } },
    debounceMs: { control: { type: 'number', min: 0, max: 1000 }, description: 'Debounce delay in milliseconds. 0 means no debounce.', table: { defaultValue: { summary: '300' } } },
    disabled: { control: 'boolean', description: 'Whether the search input is disabled.', table: { defaultValue: { summary: 'false' } } },
    value: { control: 'text', description: 'Current query (two-way bindable via [(value)])', table: { defaultValue: { summary: "''" } } },
    ariaLabel: { control: 'text', description: 'Accessible name (default "Search")', table: { defaultValue: { summary: 'undefined' } } },
    inputRole: {
      control: 'select',
      options: [null, 'combobox'],
      description: 'Since 3.44: `role` on the inner input (`combobox` for a palette or an autocomplete). Unset renders none.',
      table: { defaultValue: { summary: 'null' } },
    },
    ariaExpanded: {
      control: 'select',
      options: [null, true, false],
      description: 'Since 3.44: `aria-expanded` on the inner input. Unset renders none.',
      table: { defaultValue: { summary: 'null' } },
    },
    ariaControls: {
      control: 'text',
      description: 'Since 3.44: `aria-controls` on the inner input (id of the listbox). Empty renders none.',
      table: { defaultValue: { summary: "''" } },
    },
    ariaActiveDescendant: {
      control: 'text',
      description: 'Since 3.44: `aria-activedescendant` on the inner input (id of the active option). Empty renders none.',
      table: { defaultValue: { summary: "''" } },
    },
    ariaAutocomplete: {
      control: 'select',
      options: [null, 'list', 'inline', 'both', 'none'],
      description: 'Since 3.44: `aria-autocomplete` on the inner input. Unset renders none.',
      table: { defaultValue: { summary: 'null' } },
    },
    ariaHasPopup: {
      control: 'select',
      options: [null, 'listbox', 'grid', 'tree', 'dialog'],
      description: 'Since 3.44: `aria-haspopup` on the inner input. Unset renders none.',
      table: { defaultValue: { summary: 'null' } },
    },
    clearOnEscape: {
      control: 'boolean',
      description:
        'Since 3.45: Escape with text clears the field (one `""` emission, focus stays, the key is consumed); on an empty field Escape passes on, so a dialog around it closes. `false`: as before 3.45.',
      table: { defaultValue: { summary: 'true' } },
    },
    description: {
      control: 'text',
      description: 'Since 3.45: what the field searches; visually hidden text linked by `aria-describedby`. Empty renders nothing.',
      table: { defaultValue: { summary: "''" } },
    },
  },
};

export default meta;
type Story = StoryObj<SearchInputComponent>;

export const Default: Story = {
  args: { placeholder: 'Search…', size: 'md', debounceMs: 300 },
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 320px;">
        <lc-search-input size="sm" placeholder="Small search"></lc-search-input>
        <lc-search-input size="md" placeholder="Medium search"></lc-search-input>
        <lc-search-input size="lg" placeholder="Large search"></lc-search-input>
      </div>`,
  }),
};

export const Disabled: Story = {
  args: { placeholder: 'Search disabled', disabled: true, size: 'md' },
};

export const WithPresetValue: Story = {
  parameters: {
    docs: { description: { story: 'A parent can preset or reset the query via `[value]`; external writes do not emit `searchChange`.' } },
  },
  args: { placeholder: 'Search…', value: 'preset query', size: 'md', debounceMs: 300 },
};

/**
 * Since 3.22: an app that registers no icons and sets `unregistered:
 * 'placeholder'` still gets the magnifier and the clear icon, because
 * lc-search-input registers both itself.
 */
export const AppRegistersNoIcons: Story = {
  name: 'App Registers No Icons',
  decorators: [applicationConfig({ providers: [provideLcIcons([], { unregistered: 'placeholder' })] })],
  parameters: {
    docs: {
      description: {
        story:
          "`provideLcIcons([], { unregistered: 'placeholder' })`: the app registers nothing. lc-search-input registers `ICON_SEARCH` (drawn as `magnifying-glass`) and `ICON_X_MARK` itself, so neither shows the placeholder (before 3.22 the magnifier did). English, German, and German with a value and its clear button.",
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <lc-search-input placeholder="Search banks…" ariaLabel="Search banks"></lc-search-input>
        <lc-search-input lang="de" placeholder="Kunde, Nummer oder Ort suchen …" ariaLabel="Kunden durchsuchen"></lc-search-input>
        <lc-search-input lang="de" placeholder="Kunde, Nummer oder Ort suchen …" ariaLabel="Kunden durchsuchen" value="Rösterei" clearAriaLabel="Suche leeren"></lc-search-input>
      </div>`,
  }),
};

/**
 * Since 3.44: the field of a command palette. The page owns the listbox and the
 * keys; `inputRole`, `ariaExpanded`, `ariaControls`, `ariaActiveDescendant` and
 * `ariaAutocomplete` land on the inner input.
 */
export const Combobox: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A command-palette field: `inputRole="combobox"`, `ariaAutocomplete="list"`, `ariaControls` = the listbox id, `[ariaExpanded]` and `[ariaActiveDescendant]` from the page. ArrowDown/ArrowUp move the active option (the page listens to the host’s bubbling `keydown`), Enter picks it. Unset, none of these attributes renders.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SearchInputComboboxDemoComponent] },
    template: `<lc-search-input-combobox-demo />`,
  }),
};

/**
 * Since 3.45: `description` tells screen-reader users what the field searches;
 * Escape clears a field with text and passes on when it is empty.
 */
export const Description: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`description` is read with the field (`aria-describedby` → a visually hidden text), not only shown as a `title`. Press Escape in a field with text: it clears (one `""` on `searchChange`, the focus stays); in an empty field Escape passes on, so a modal or command palette around it closes. English and German, each with a preset value.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 360px;">
        <lc-search-input
          placeholder="Search records…"
          ariaLabel="Search records"
          description="Searches names, numbers and cost centres."
          value="Kosten"
        ></lc-search-input>
        <lc-search-input
          lang="de"
          placeholder="Datensätze durchsuchen …"
          ariaLabel="Datensätze durchsuchen"
          clearAriaLabel="Suche leeren"
          description="Durchsucht Namen, Nummern und Kostenstellen."
          value="Leistungsverrechnung"
        ></lc-search-input>
      </div>`,
  }),
};

/** Signal Forms: `[formField]` binds the query; the field shows no error text, so the form's messages are not repeated here. */
@Component({
  selector: 'lc-story-search-signal-form',
  imports: [SearchInputComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 12px; max-width: 420px">
      <lc-search-input ariaLabel="Search contacts" placeholder="Search contacts" [formField]="f.query" />
      <p style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2)">Query: {{ model().query || 'none' }}</p>
    </div>
  `,
})
class SearchSignalFormStoryComponent {
  readonly model = signal({ query: '' });
  readonly f = form(this.model, () => undefined);
}

export const SignalForm: Story = {
  name: 'Signal Form',
  decorators: [moduleMetadata({ imports: [SearchSignalFormStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: `[formField]` binds the query at once (the search itself is still debounced by `debounceMs`). `[formControl]` and `[(ngModel)]` work on the same field.',
      },
    },
  },
  render: () => ({ template: '<lc-story-search-signal-form />' }),
};

const longPlaceholder = (story: string, fields: string, value: string, lang = 'en'): Story => ({
  parameters: { controls: { disable: true }, docs: { description: { story } } },
  render: () => ({
    moduleMetadata: { imports: [ComboboxComponent, DatepickerComponent, InputComponent, NumberInputComponent, TagInputComponent] },
    props: {
      projects: [
        { value: 'morgenbucht', label: value },
        { value: 'ostkai', label: 'Ostkai' },
      ],
    },
    template: `<div lang="${lang}" style="display: grid; grid-template-columns: repeat(auto-fill, 128px); gap: 16px; align-items: start">${fields}</div>`,
  }),
});

export const LongPlaceholder: Story = longPlaceholder(
  'Since 4.3 a placeholder that is wider than its field ends in an ellipsis; before, it was cut in the middle of a letter. The rule is the same in every field of one line, here in columns of 128 px. A value that is too long keeps its cut (*Project of the task*), and in Chromium and Safari the focused field shows the placeholder without the ellipsis.',
  `
    <lc-search-input ariaLabel="Search projects" placeholder="Find a project, customer or place" />
    <lc-combobox label="Project" placeholder="Find a project, customer or place" [options]="projects" />
    <lc-combobox label="Project of the task" placeholder="Find a project" [options]="projects" value="morgenbucht" />
    <lc-input label="Title" placeholder="What is to be done on the site?" />
    <lc-tag-input label="Labels" placeholder="Add a label or two" />
    <lc-datepicker label="Due on" placeholder="Day, month and year" />
    <lc-number-input label="Effort" placeholder="Hours, about" />`,
  'Morgenbucht roof garden',
);

export const LongPlaceholderDe: Story = longPlaceholder(
  'The same in German, whose placeholders are longer.',
  `
    <lc-search-input ariaLabel="Projekte durchsuchen" placeholder="Projekt, Kunde oder Ort suchen" clearAriaLabel="Suche leeren" />
    <lc-combobox label="Projekt" placeholder="Projekt, Kunde oder Ort suchen" [options]="projects" />
    <lc-combobox label="Projekt der Aufgabe" placeholder="Projekt suchen" [options]="projects" value="morgenbucht" />
    <lc-input label="Titel" placeholder="Was ist auf der Baustelle zu tun?" />
    <lc-tag-input label="Schlagworte" placeholder="Schlagwort hinzufügen" />
    <lc-datepicker label="Fällig am" placeholder="Tag, Monat und Jahr" />
    <lc-number-input label="Aufwand" placeholder="Stunden, ungefähr" />`,
  'Dachgarten Morgenbucht',
  'de',
);
