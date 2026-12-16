import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DescriptionListComponent, type DescriptionListItem } from './description-list.component';
import { CardComponent } from '../card/card.component';
import { AccordionComponent } from '../accordion/accordion.component';

const meta: Meta<DescriptionListComponent> = {
  title: 'Components/Description List',
  component: DescriptionListComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
Description list for key/value metadata (a styled \`<dl>\`).

**Key Features:**
- \`rows\` layout: term left, value right, with an optional dotted leader line
- \`stacked\` layout: term above value, for narrow columns
- Per-row value emphasis (\`default\`, \`muted\`, \`strong\`, \`primary\`) and optional links
- Semantic \`<dl>\`/\`<dt>\`/\`<dd>\` markup
- 3.3: long unbroken values (an e-mail address, an IBAN) wrap instead of overflowing the row;
  an item's \`datetime\` (ISO 8601) renders its value inside \`<time datetime>\`
- Term and value carry no browser margin; the row gap is the only space (BA-8)
- 3.23.1 (BA-10): link and \`primary\` values reach 4.5:1 in both themes; clickable rows are
  at least 44 px tall and show a 2 px focus outline (\`Highlight\` in forced colours)
- 3.25 (F-17): a clickable row holds a native button named by its term and value; the row
  keeps \`dl > div > dt + dd\` with no \`role\`, so assistive tech still reads the pairs
- 3.26 (041): \`rows\`: a row that is too narrow is shared — term and value each keep their
  width up to half of the free width (row − 32 px); the longer one wraps in the rest: the term
  at spaces, the value at spaces or inside an unbroken string. With \`leaders\` the dots sit on
  the first line, next to the value
- 3.36 (056): an item's value as a badge (\`badge\`, \`badgeVariant\`), and a sum item (\`total\`) with a rule
  above and a double rule below, announced with \`totalAriaLabel\` (see *Badge Values*, *Total Row*)
- 3.37 (057): spaces between term and value and between rows, so the list's text has word breaks
  (\`textContent\`, accessible names, copied text); the look is unchanged (see *In a Labelled Card*)
- 3.39 (059): one space per word break (the total row read „Summe,  Gesamtkosten Ist“ with two). \`rows\`: when
  term and value can't each keep \`min(100%, 6em)\` side by side, the value moves onto its own line, right-aligned,
  so an amount doesn't break inside; terms hyphenate long compounds (see *Narrow Column*)
- 3.46 (066): an item's \`icon\` before its value, decorative, in the value's colour and at its text size, 4 px before
  the first line, never alone on a line: \`rows\` keeps the lines right-aligned and counts the icon toward the value's
  share, \`stacked\` hangs them after it (see *Item Icons*)
- 3.49 (069): \`external\` links open in a new tab, with an \`external-link\` icon glued to the last word and the hidden
  \`externalLinkHint\` (see *External Links*)
- 3.53 (074): a total's \`values\` put Plan and Ist under each other, each with its small term (see *Total With Value
  Lines (DE)*); \`statusTone\` shows a status dot with the value in the tone's ink (see *Status Tones (DE)*)
`,
      },
    },
  },
  argTypes: {
    items: {
      description:
        '`DescriptionListItem[]`: `term`, `value`, `valueSuffix`, `href`, `emphasis`, `id`; 3.3: `datetime` (ISO 8601) renders the value inside `<time datetime>` (ignored with `href`). 3.36: `badge` and `badgeVariant` show the value as an `lc-badge`; `total` marks the sum item (ledger rules, semibold). 3.46: `icon` draws a decorative kit icon before the value, in its colour and at its text size (`aria-hidden`; the value text says what it shows). 3.49: `external` opens `href` in a new tab (`target="_blank"`, `rel="noopener noreferrer"`), with a decorative `external-link` icon after the last word and `externalLinkHint` read after the value; ignored without `href`. 3.53: `values` (`{ term, value }[]`) shows a `total` item as lines („Plan 395.000,00 €“, „Ist 302.500,00 €“) under its rules; `statusTone` (`done`, `wait`, `blocked`, `open`, `run`) puts a decorative status dot before the value and the value in the tone\'s ink at 600 (`badge` and `total` win over it). 3.54: `badgeIcon` draws a decorative kit icon before the badge\'s word, as `lc-badge`\'s `icon` (ignored without `badge`).',
      table: { defaultValue: { summary: 'required' } },
    },
    externalLinkHint: {
      control: 'text',
      description:
        '3.49 (vertraege row 1): visually hidden text read after the value of an `external` link, as `lc-footer`. German: „(öffnet in neuem Tab)“. Empty adds none.',
      table: { defaultValue: { summary: "'(opens in a new tab)'" } },
    },
    totalAriaLabel: {
      control: 'text',
      description: '3.36: read before the term of a `total` item and not shown („Summe“ → „Summe, Gesamtkosten Ist“). Empty adds nothing.',
      table: { defaultValue: { summary: "''" } },
    },
    layout: {
      control: 'inline-radio',
      options: ['rows', 'stacked'],
      description: '`rows`: term left, value right; `stacked`: term above value, for narrow columns.',
      table: { defaultValue: { summary: 'rows' } },
    },
    leaders: {
      control: 'boolean',
      description: 'A dotted leader line between term and value (rows layout).',
      table: { defaultValue: { summary: 'false' } },
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
      description: 'Density of the rows: `sm` 12 px, `md` 14 px.',
      table: { defaultValue: { summary: 'md' } },
    },
    clickable: {
      control: 'boolean',
      description:
        'Each row holds a native button, named term + value, that Tab reaches; Enter, Space and a click anywhere on the row emit itemClick. The `dl` keeps its term and value pairs (F-17, 3.25). Set this whenever itemClick is handled. 3.23.1 (BA-10): a clickable row in the `rows` layout is at least 44 px tall and shows a 2 px focus outline (`Highlight` in forced colours).',
      table: { defaultValue: { summary: 'false' } },
    },
    itemClick: {
      action: 'itemClick',
      description: 'Emitted with the item when a clickable row is clicked or activated with Enter / Space.',
      table: { defaultValue: { summary: '—' } },
    },
    separator: {
      control: 'inline-radio',
      options: ['line', 'divider', 'none'],
      description: 'Per-row separator style (rows layout). Orthogonal to `leaders`.',
      table: { defaultValue: { summary: 'line' } },
    },
  },
};

export default meta;
type Story = StoryObj<DescriptionListComponent>;

const sampleItems = [
  { term: 'Identifier', value: 'example/resource', href: '#', emphasis: 'primary' as const },
  { term: 'Access', value: 'Token stored · read only' },
  { term: 'Owner', value: 'Placeholder Team' },
  { term: 'Status', value: 'Maintained', emphasis: 'strong' as const },
  { term: 'Last change', value: 'Two hours ago', emphasis: 'muted' as const },
];

export const Rows: Story = {
  args: { items: sampleItems, layout: 'rows', leaders: false, size: 'md' },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 420px;"><lc-description-list [items]="items" [layout]="layout" [leaders]="leaders" [size]="size" /></div>`,
  }),
};

export const WithLeaders: Story = {
  args: { items: sampleItems, layout: 'rows', leaders: true, size: 'md' },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 420px;"><lc-description-list [items]="items" [layout]="layout" [leaders]="leaders" [size]="size" /></div>`,
  }),
};

export const Stacked: Story = {
  args: { items: sampleItems, layout: 'stacked', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 280px;"><lc-description-list [items]="items" [layout]="layout" [size]="size" /></div>`,
  }),
};

const qualifiedItems = [
  { term: 'Score', value: '78 / 100', valueSuffix: 'good', emphasis: 'strong' as const },
  { term: 'State', value: 'Checked out', valueSuffix: 'last change 7d ago' },
  { term: 'Location', value: 'example.host/group/resource', emphasis: 'mono' as const },
  { term: 'Revision', value: 'a1b2c3d', emphasis: 'mono' as const },
];

export const WithValueSuffix: Story = {
  name: 'Value suffix + mono values',
  args: { items: qualifiedItems, layout: 'rows', size: 'md', separator: 'line' },
  parameters: {
    docs: { description: { story: '`valueSuffix` appends a muted qualifier after the value on the same line; `emphasis: "mono"` renders the value in the monospace font (paths, URLs, hashes).' } },
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 460px;"><lc-description-list [items]="items" [layout]="layout" [size]="size" [separator]="separator" /></div>`,
  }),
};

export const DividerSeparator: Story = {
  name: 'Dashed row separator',
  args: { items: sampleItems, layout: 'rows', size: 'sm', separator: 'divider' },
  parameters: {
    docs: { description: { story: '`separator="divider"` swaps the solid row line for a subtle dashed one — a lighter treatment for dense card layouts. `separator="none"` removes the line entirely. Independent from `leaders`.' } },
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 420px;"><lc-description-list [items]="items" [layout]="layout" [size]="size" [separator]="separator" /></div>`,
  }),
};

/** 3.3 (AC-10, HS-3): a long address wraps at a phone width; times carry `datetime`. */
export const LongValuesAndTimes: Story = {
  name: 'Long values and times (3.3)',
  args: {
    items: [
      { term: 'E-Mail', value: 'johanna-friederike.brandt-oberhausen@example.com' },
      { term: 'Beigetreten', value: 'heute 18:05', datetime: '2026-10-12T18:05:00+02:00' },
      { term: 'Gerät', value: 'Samsung Galaxy S24 Ultra (Android 16)' },
    ],
    layout: 'rows',
    size: 'md',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 312px;">
        <lc-description-list [items]="items" [layout]="layout" [size]="size" />
      </div>
    `,
  }),
};

const rejectionCardTemplate = `
  <lc-card>
    <lc-accordion title="Abgewiesene Zeilen" variant="flat" size="lg" [expanded]="true">
      <lc-description-list [items]="items" [leaders]="true" separator="none" size="md" />
    </lc-accordion>
  </lc-card>
`;

/** 3.26 (request 041): a short value next to a long term stays on one line; the term wraps. */
export const LongTermsShortValues: Story = {
  name: 'Long terms, short values (3.26)',
  decorators: [moduleMetadata({ imports: [CardComponent, AccordionComponent] })],
  args: {
    items: [
      { term: 'Sekundäre Kostenart (Umlage)', value: '10' },
      { term: 'Periode nach dem Monat des Ladens', value: '3' },
      { term: '„Gültig bis“ liegt vor „Gültig ab“', value: '2' },
      // U+00A0 before the euro sign, as Intl.NumberFormat('de-DE', { style: 'currency' }) writes it.
      { term: 'Abgewiesener Betrag (Umlage)', value: '1.234,56 €' },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          'Request 041 (finance-intelligence sources page, Pixel 7 and iPhone 15): rejection reasons with leaders in an `lc-card` → flat `lc-accordion` (lg) at 280 px and 312 px (lists 202 and 234 px). ' +
          'Until 3.25 the term kept its width and the value took all the missing width, so "10" broke into "1" and "0" and the row overflowed (42 px at 202). ' +
          'Since 3.26 a row that is too narrow is shared: term and value each keep their width up to half of the free width F = row − 32 px (two 8 px gaps and the 16 px leader; F/2 = 85 px at 202, 101 px at 234), and the longer one wraps in the rest. ' +
          'So "10", "3", "2" and "1.234,56 €" (74 px) stay on one line and the terms wrap at spaces; the dots sit on the first line, next to the value. ' +
          'Write amounts with a no-break space before the currency sign (U+00A0, as `Intl.NumberFormat` does), or the sign can wrap on its own. Rows that fit look as before.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: grid; gap: 16px;">
        <div style="max-width: 280px;">${rejectionCardTemplate}</div>
        <div style="max-width: 312px;">${rejectionCardTemplate}</div>
      </div>
    `,
  }),
};

/** BA-8 (life-os): short German values stay on one line at a phone width. */
export const ShortValuesAtPhoneWidth: Story = {
  name: 'Short values at a phone width (BA-8)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: {
    items: [
      { term: 'Umbenennen', value: 'Alle Erwachsenen' },
      { term: 'Entfernen', value: 'Alle Erwachsenen' },
      { term: 'Sichtbarkeit', value: 'Nur du' },
      { term: 'Claude-App', value: 'nicht eingerichtet', emphasis: 'muted' as const },
      { term: 'Claude Code', value: 'seit 02.11.2026' },
      { term: 'Konten', value: 'nicht erlaubt', emphasis: 'muted' as const },
    ],
    layout: 'rows',
    leaders: false,
    size: 'md',
  },
  parameters: {
    docs: {
      description: {
        story:
          'BA-8 (life-os connection and assistant pages): short German values in an outlined `lc-card padding="lg"` at the 312 px content width of `lc-app-page` at 360 px (262 px list). Term and value have no browser margin, so the row gap is the only space and each value stays on one line.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 312px;"><lc-card variant="outlined" borderRadius="xl" padding="lg"><lc-description-list [items]="items" [layout]="layout" [leaders]="leaders" [size]="size" /></lc-card></div>`,
  }),
};

const bankItemsDe = [
  { term: 'Bank', value: 'Sparkasse KölnBonn' },
  { term: 'Freigabe', value: 'Alle Erwachsenen', emphasis: 'primary' as const },
  { term: 'Einwilligung', value: 'Details ansehen', href: '#' },
  { term: 'Letzter Abruf', value: 'heute 09:14', datetime: '2026-11-02T09:14:00+01:00', emphasis: 'muted' as const },
];

// A clickable row holds no link (a nested interactive).
const bankRowsDe = [
  { term: 'Bank', value: 'Sparkasse KölnBonn' },
  { term: 'Freigabe', value: 'Alle Erwachsenen', emphasis: 'primary' as const },
  { term: 'Letzter Abruf', value: 'heute 09:14', datetime: '2026-11-02T09:14:00+01:00', emphasis: 'muted' as const },
];

const bankRowsEn = [
  { term: 'Bank', value: 'Northwind Savings' },
  { term: 'Shared with', value: 'All adults', emphasis: 'primary' as const },
  { term: 'Last sync', value: 'today 09:14', datetime: '2026-11-02T09:14:00+01:00', emphasis: 'muted' as const },
];

/** BA-10 (life-os): link and primary values in the kit's link and primary inks. */
export const LinkAndPrimaryValues: Story = {
  name: 'Link and primary values (BA-10)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: bankItemsDe, layout: 'rows', leaders: false },
  parameters: {
    docs: {
      description: {
        story:
          'BA-10 (life-os bank accounts page): a link value uses `--color-link` (hover `--color-link-hover`, underlined) and a `primary` value `--color-on-primary-subtle`, both at least 4.5:1 at 14 px (`md`) and 12 px (`sm`). Light: link 5.94:1 on the page, 5.64:1 on a hovered row (was 4.17 / 3.96 with `--color-primary-500`); primary 8.74 / 8.29. Dark: link 8.96 / 7.92; primary 7.57 / 6.69 (unchanged value).',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 312px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg">
          <div style="display: grid; gap: 16px;">
            <lc-description-list [items]="items" [layout]="layout" [leaders]="leaders" size="md" />
            <lc-description-list [items]="items" [layout]="layout" [leaders]="leaders" size="sm" />
          </div>
        </lc-card>
      </div>
    `,
  }),
};

const clickableRowsTemplate = `
  <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
    <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md">
      <lc-description-list [items]="items" layout="rows" size="md" [clickable]="true" (itemClick)="itemClick($event)" />
    </lc-card>
    <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · sm">
      <lc-description-list [items]="items" layout="rows" size="sm" [clickable]="true" (itemClick)="itemClick($event)" />
    </lc-card>
    <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked · md">
      <lc-description-list [items]="items" layout="stacked" size="md" [clickable]="true" (itemClick)="itemClick($event)" />
    </lc-card>
    <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked · sm">
      <lc-description-list [items]="items" layout="stacked" size="sm" [clickable]="true" (itemClick)="itemClick($event)" />
    </lc-card>
  </div>
`;

/** BA-10 (life-os): clickable rows are at least 44 px tall and show a 2 px focus ring. */
export const ClickableRows: Story = {
  name: 'Clickable rows (BA-10)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: bankRowsDe },
  parameters: {
    docs: {
      description: {
        story:
          'BA-10: a clickable row in the `rows` layout pads to `--size-min-touch-height`, so it is 45 px tall (44 px for the last row, which has no line) in `md` and `sm`, at every width (was 38 / 27 px); the `stacked` rows (62 / 48 px) and non-clickable rows keep their size. 3.25 (F-17): each row holds a native button, named term + value ("Bank Sparkasse KölnBonn"), as the last child of its `dd`; the `dl` keeps its pairs (the row has no `role` and no `tabindex`, axe `definition-list` and `dlitem` pass). The button covers the row and takes no pointer events, so a click anywhere on the row emits as before. Focus shows a 2 px `--color-primary-500` outline 2 px outside the row (4.17:1 on the light page, 7.57:1 dark, also next to a hovered row; the old 20 % halo measured 1.28 / 1.50); in forced colours the outline is `Highlight`. Avoid `href` in clickable rows: a link inside the row is a second tab stop (link, then row button).',
      },
    },
  },
  render: (args) => ({ props: args, template: clickableRowsTemplate }),
};

/** BA-10: the clickable rows with English values. */
export const ClickableRowsEnglish: Story = {
  name: 'Clickable rows, English',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: bankRowsEn },
  parameters: {
    docs: {
      description: {
        story:
          'The `Clickable rows (BA-10)` layout with English values: every clickable row is at least 44 px tall in `rows` and `stacked`, `md` and `sm`.',
      },
    },
  },
  render: (args) => ({ props: args, template: clickableRowsTemplate }),
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  args: { items: sampleItems, layout: 'rows', leaders: false, size: 'md' },
  parameters: {
    docs: {
      description: {
        story:
          '3.27 (request 042): the first link value is focused as Tab would focus it (in the story view). Link values show the kit ring instead of the browser default (2.29:1 in dark): 2 px `--color-primary-500`, 2 px outside (4.17:1 light, 9.95:1 dark on the page), `Highlight` in forced colours. A mouse click shows none (`:focus-visible`).',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 420px;"><lc-description-list [items]="items" [layout]="layout" [leaders]="leaders" [size]="size" /></div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.lc-dl__link')?.focus({ preventScroll: true });
  },
};

/** The facts of a source card (request 056, quellen row 2): a state as a badge. */
const badgeItems = [
  { term: 'Zustand', value: 'Geladen', badge: 'Geladen', badgeVariant: 'success' as const },
  { term: 'Fassung', value: '1', badge: 'Freigegeben', badgeVariant: 'success' as const },
  { term: 'Vorgänger', value: '', badge: 'Ersetzt' },
  { term: 'Letzter Lauf', value: 'Mo 06.10., 06:00', datetime: '2026-10-06T06:00:00+02:00', badge: 'Teilweise', badgeVariant: 'warning' as const },
  { term: 'Prüfung', value: 'Fehlgeschlagen', badge: 'Fehlgeschlagen', badgeVariant: 'error' as const },
  { term: 'Plan', value: 'Entwurf', badge: 'Entwurf', badgeVariant: 'primary' as const },
  { term: 'Hinweis', value: 'Neu', badge: 'Neu', badgeVariant: 'info' as const },
  { term: 'Abgewiesen', value: '3 Zeilen' },
];

/** 3.36 (request 056, quellen row 2): an item's value as an `lc-badge`. */
export const BadgeValues: Story = {
  name: 'Badge Values',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: badgeItems },
  parameters: {
    controls: { include: ['items'] },
    docs: {
      description: {
        story:
          '3.36 (request 056, finance-intelligence quellen row 2): `badge` and `badgeVariant` on an item show its value as an `lc-badge` (rounded; `sm` in an `md` list, `xs` in an `sm` list), in every variant. Term and value stay one `dt`/`dd` pair, read „Zustand, Geladen“. A `value` that is empty or the badge\'s word is not shown; another value stays as text 6 px before the badge („1“ Freigegeben), and `datetime` wraps that text only. The badge\'s block margins keep a badge row at 38.5 px (`md`). Items without a badge are unchanged („Abgewiesen“). `rows` and `stacked`, `md` and `sm`, in a two-column grid of cards.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md">
          <lc-description-list [items]="items" layout="rows" size="md" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked · md">
          <lc-description-list [items]="items" layout="stacked" size="md" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · sm">
          <lc-description-list [items]="items" layout="rows" size="sm" />
        </lc-card>
      </div>
    `,
  }),
};

/** The receipt of „Herkunft“ (request 056, app-shell row 2): parts, then their sum. */
const totalItems = [
  { term: 'Personalkosten', value: '412.300,00 €' },
  { term: 'Sachkosten', value: '98.730,00 €' },
  { term: 'Umlagen aus Vorkostenstellen', value: '11.500,00 €' },
  { term: 'Gesamtkosten Ist', value: '522.530,00 €', total: true },
];

/** 3.36 (request 056, app-shell row 2): the sum item with ledger rules. */
export const TotalRow: Story = {
  name: 'Total Row',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: totalItems, totalAriaLabel: 'Summe' },
  parameters: {
    controls: { include: ['items', 'totalAriaLabel'] },
    docs: {
      description: {
        story:
          '3.36 (request 056, finance-intelligence app-shell row 2): `total: true` marks the sum item. It gets a 1 px rule above and a 3 px double rule below in `--color-field-border` (4.39:1 light, 5.56:1 dark on the surfaces; forced colours keep them as borders), term and value semibold with tabular figures; its `emphasis` is ignored. With `totalAriaLabel="Summe"` a screen reader reads „Summe, Gesamtkosten Ist, 522.530,00 €“; the word is not shown. `rows` (with the row line under it), `stacked`, and `rows` without separators, in a two-column grid of cards.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · line">
          <lc-description-list [items]="items" [totalAriaLabel]="totalAriaLabel" layout="rows" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked">
          <lc-description-list [items]="items" [totalAriaLabel]="totalAriaLabel" layout="stacked" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · none · sm">
          <lc-description-list [items]="items" [totalAriaLabel]="totalAriaLabel" layout="rows" separator="none" size="sm" />
        </lc-card>
      </div>
    `,
  }),
};

/** 3.37 (request 057, regeln row 1): the ways of maintenance of a rule tile. */
const labelledCardItems = [
  { term: 'aus USM übernommen', value: '1' },
  { term: 'im Modul gepflegt', value: '2' },
  { term: 'Fassung', value: '1', badge: 'Freigegeben', badgeVariant: 'success' as const },
  { term: 'Letzter Abgleich', value: 'heute 06:00', datetime: '2026-11-09T06:00:00+01:00', valueSuffix: 'automatisch' },
  { term: 'Regeln', value: '3', total: true },
];

/** 3.37 (request 057, regeln row 1): a list inside a clickable card named by its visible text. */
export const InALabelledCard: Story = {
  name: 'In a Labelled Card',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: {
    items: labelledCardItems,
    totalAriaLabel: 'Summe',
  },
  parameters: {
    controls: { include: ['items', 'totalAriaLabel'] },
    docs: {
      description: {
        story:
          '3.37 (request 057, finance-intelligence regeln row 1, WCAG 2.5.3): the list renders a space between term, leader and value, after each row, after the hidden total prefix and at the start of a badge\'s text, and a 0 px wide space before a suffix that follows a time, a link or a badge. The text now reads „aus USM übernommen 1 im Modul gepflegt 2 …“ instead of „aus USM übernommen1im Modul gepflegt2“, in `textContent`, accessible names and copied text, so a clickable `lc-card` whose `ariaLabel` is its visible text passes axe `label-content-name-mismatch`. Nothing visible changes: the spaces fall in flex rows, at line starts or in the 0 px span. Rows: plain values, a badge after a value, a time with a suffix and a total. (A link inside a clickable card would nest one control in another; the link path is covered by the unit test.)',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      cardLabel: 'aus USM übernommen 1 im Modul gepflegt 2 Fassung 1 Freigegeben Letzter Abgleich heute 06:00 automatisch Regeln 3',
    },
    template: `
      <div lang="de" style="max-width: 360px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg" [clickable]="true" [ariaLabel]="cardLabel">
          <lc-description-list [items]="items" [totalAriaLabel]="totalAriaLabel" size="sm" />
        </lc-card>
      </div>
    `,
  }),
};

/** 3.39 (request 059, 057-n3): the cost distribution of the hero *Fill* story, German and English. */
const narrowItemsDe = [
  { term: 'Netz', value: '214.300,00 €' },
  { term: 'Arbeitsplatz', value: '175.730,00 €' },
  { term: 'Rechenzentrum', value: '98.410,00 €' },
  { term: 'Anwendungen', value: '61.230,00 €' },
  { term: 'Telefonie', value: '24.500,00 €' },
  { term: 'Druck', value: '12.870,00 €' },
  { term: 'Beratung', value: '9.400,00 €' },
  { term: 'Ohne Service', value: '132.500,00 €' },
];
const narrowItemsEn = [
  { term: 'Network', value: '214,300.00 €' },
  { term: 'Data centre', value: '98,410.00 €' },
  { term: 'Workplace', value: '175,730.00 €' },
  { term: 'Telephony', value: '24,500.00 €' },
];

/** 3.39 (request 059, 057-n3): amounts in a 156 px card column. */
export const NarrowColumn: Story = {
  name: 'Narrow Column',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.39 (request 059, backlog 057-n3): two outlined cards 156 px wide at every width, as the card column of the hero *Fill* story at 360 px (the list is 122 px). In the `rows` layout a row whose term and value can\'t each keep `min(100%, 6em)` beside each other (84 px at `md`, or their whole text) puts the value on its own line, right-aligned, so „214.300,00 €“ no longer breaks inside the number. The term hyphenates long compounds in the page\'s `lang` („Rechenzen-trum“); words under 12 letters never do. Rows that fit keep term and value on one line, so wider columns are unchanged. German (`lang="de"`) and English (`lang="en"`).',
      },
    },
  },
  render: () => ({
    props: { de: narrowItemsDe, en: narrowItemsEn },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start;">
        <div lang="de" style="width: 156px;">
          <lc-card title="Verteilung" variant="outlined" [headingLevel]="2">
            <lc-description-list [items]="de" />
          </lc-card>
        </div>
        <div lang="en" style="width: 156px;">
          <lc-card title="Distribution" variant="outlined" [headingLevel]="2">
            <lc-description-list [items]="en" />
          </lc-card>
        </div>
      </div>
    `,
  }),
};

/** 3.46 (request 066, kosten row 3): the facts of a forecast receipt on the budget page, with icons. */
const iconItems: DescriptionListItem[] = [
  { term: 'Abweichung zum Budget', value: '6,7 % über Budget', icon: 'arrow-up', emphasis: 'strong' },
  { term: 'Prognose', value: '2,1 % unter Plan', icon: 'arrow-down' },
  { term: 'Fassung', value: '1', badge: 'Freigegeben', badgeVariant: 'success', icon: 'check' },
  { term: 'Beleg', value: 'FC-2026-0412', href: '#beleg', emphasis: 'primary', icon: 'file-text' },
  { term: 'Letzter Abgleich', value: 'heute 06:00', datetime: '2026-11-18T06:00:00+01:00', valueSuffix: 'automatisch', emphasis: 'muted', icon: 'clock' },
  { term: 'Überschreitung gesamt', value: '+12.400,00 €', total: true, icon: 'arrow-up' },
];

/** 3.46 (request 066, finance-intelligence kosten row 3): a decorative icon before an item's value. */
export const ItemIcons: Story = {
  name: 'Item Icons',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: iconItems },
  parameters: {
    controls: { include: ['items'] },
    docs: {
      description: {
        story:
          '3.46 (request 066, finance-intelligence kosten row 3): `icon` on an item draws a kit icon before the value, so a fact carries the arrow beside a variance like `lc-hero` and the tiles („6,7 % über Budget“ with `arrow-up`). The icon is 1em square (14 px in an `md` list, 12 px in `sm`), 4 px before the value, centred on its first line and in its colour (`strong`, `primary` link, `muted`, the total); forced colours draw it in the text colour. It is decorative (`aria-hidden`), outside the link, and adds no text: a screen reader and the clickable row\'s name read the same as without it. The icon never ends a line alone. In `rows` it stands 4 px before the value\'s first line, and a wrapped value stays right-aligned like any `rows` value; in `stacked` the left-aligned lines hang after it (both 156 px cards). In `rows` the icon and its gap count toward the value\'s share (7em + 4 px instead of 6em), so „+12.400,00 €“ stays on one line; a value longer than its share wraps as any value does. With a badge, a time and a suffix, and in a total row. `rows` and `stacked`, `md` and `sm`, clickable (rows 1, 2 and the total; a link inside a clickable row would nest controls).',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      clickableItems: [iconItems[0], iconItems[1], iconItems[5]],
      narrowItems: [iconItems[0], iconItems[1]],
    },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md">
          <lc-description-list [items]="items" layout="rows" size="md" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked · md">
          <lc-description-list [items]="items" layout="stacked" size="md" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · sm">
          <lc-description-list [items]="items" layout="rows" size="sm" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md · clickable">
          <lc-description-list [items]="clickableItems" layout="rows" size="md" [clickable]="true" />
        </lc-card>
        <div style="grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 16px;">
          <div style="width: 156px;">
            <lc-card variant="outlined" borderRadius="xl" title="156 px · rows">
              <lc-description-list [items]="narrowItems" />
            </lc-card>
          </div>
          <div style="width: 156px;">
            <lc-card variant="outlined" borderRadius="xl" title="156 px · stacked">
              <lc-description-list [items]="narrowItems" layout="stacked" />
            </lc-card>
          </div>
        </div>
      </div>
    `,
  }),
};

/** 3.49 (request 069, finance-intelligence vertraege row 1): the contract „Details“ dialog's facts. */
const externalItems: DescriptionListItem[] = [
  { term: 'Vertragsdokument', value: 'Rahmenvertrag Rechenzentrumsbetrieb 2026', href: 'https://dms.example.de/vertraege/2026-0412', external: true },
  {
    term: 'Kundenportal',
    value: 'vertraege.example.de/rahmenvertrag-2026-0412-anlage-3.pdf',
    href: 'https://vertraege.example.de/rahmenvertrag-2026-0412-anlage-3.pdf',
    external: true,
  },
  { term: 'Leistungsschein', value: 'Rechenzentrumsdienstleistungsvereinbarung', href: 'https://dms.example.de/vertraege/2026-0412/leistungsschein', external: true },
  { term: 'Vertragspartner', value: 'Muster Rechenzentrum GmbH', href: '#vertragspartner' },
  { term: 'Fassung', value: '3', badge: 'Unterschrieben', badgeVariant: 'success', href: 'https://dms.example.de/vertraege/2026-0412/fassung-3', external: true },
  { term: 'Rechnung', value: 'RE-2026-0412', href: 'https://rechnungen.example.de/RE-2026-0412', external: true, icon: 'file-text' },
];

/** 3.49 (request 069, finance-intelligence vertraege row 1): links that open in a new tab. */
export const ExternalLinks: Story = {
  name: 'External Links',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: externalItems, externalLinkHint: '(öffnet in neuem Tab)' },
  parameters: {
    controls: { include: ['items', 'externalLinkHint'] },
    docs: {
      description: {
        story:
          '3.49 (request 069, finance-intelligence vertraege row 1, the contract „Details“ dialog): `external: true` on an item with `href` opens the document in a new tab: `target="_blank"`, `rel="noopener noreferrer"`, a decorative `external-link` icon 4 px after the last word (1em, the link\'s colour in both themes and `LinkText` in forced colours; the kit registers it) and the hidden `externalLinkHint` after the value, so a screen reader reads „Rahmenvertrag Rechenzentrumsbetrieb 2026 (öffnet in neuem Tab)“; the visible value stays in the name (no `aria-label`). The icon never ends a line alone: long values and URLs wrap or break as before and the icon stays with the last word. In `rows` the icon counts toward the value\'s share. „Vertragspartner“ is an internal link (no icon); with a badge and with an item icon. `rows` md, `stacked` md, `rows` sm. No other visual change.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md">
          <lc-description-list [items]="items" [externalLinkHint]="externalLinkHint" layout="rows" size="md" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked · md">
          <lc-description-list [items]="items" [externalLinkHint]="externalLinkHint" layout="stacked" size="md" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · sm">
          <lc-description-list [items]="items" [externalLinkHint]="externalLinkHint" layout="rows" size="sm" />
        </lc-card>
      </div>
    `,
  }),
};

/** The months of an investment with Plan and Ist on the total (request 074, investitionen-prove row 1). */
const valueLineItems: DescriptionListItem[] = [
  { term: 'Investition A (Rechenzentrum)', value: '275.000,00 €' },
  { term: 'Investition B', value: '120.000,00 €' },
  {
    term: 'Werte je Monat',
    value: '395.000,00 € Plan, 302.500,00 € Ist',
    total: true,
    values: [
      { term: 'Plan', value: '395.000,00 €' },
      { term: 'Ist', value: '302.500,00 €' },
    ],
  },
];

/** 3.53 (request 074, finance-intelligence investitionen-prove-2026-11-28 row 1): Plan and Ist under each other. */
export const TotalWithValueLinesDe: Story = {
  name: 'Total With Value Lines (DE)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: valueLineItems, totalAriaLabel: 'Summe' },
  parameters: {
    controls: { include: ['items', 'totalAriaLabel'] },
    docs: {
      description: {
        story:
          '3.53 (request 074, finance-intelligence investitionen-prove-2026-11-28 row 1, „Werte je Monat“): `values` on a `total` item shows one line per sum, „Plan 395.000,00 €“ and „Ist 302.500,00 €“, each with its small muted term (12 px, `--color-text-secondary`) and the total\'s 600 tabular amount, end-aligned under the one rule above and the double rule below. At 360 px they are two lines that never break inside a phrase (a line breaks only between its term and its amount); as one string the value broke mid-phrase. A screen reader reads „Summe, Werte je Monat, Plan 395.000,00 € Ist 302.500,00 €“ (`totalAriaLabel` once, then the lines). A total with only `value` renders as before. `rows` md, `stacked` md, `rows` sm.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md">
          <lc-description-list [items]="items" [totalAriaLabel]="totalAriaLabel" layout="rows" size="md" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked · md">
          <lc-description-list [items]="items" [totalAriaLabel]="totalAriaLabel" layout="stacked" size="md" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · sm">
          <lc-description-list [items]="items" [totalAriaLabel]="totalAriaLabel" layout="rows" size="sm" />
        </lc-card>
      </div>
    `,
  }),
};

/** The states of the measures page (request 074, designsprache-2 row 5). */
const statusToneItems: DescriptionListItem[] = [
  { term: 'Freigabe', value: 'Freigegeben', statusTone: 'done' },
  { term: 'Prüfung', value: 'In Prüfung durch die Revision und den Datenschutz', statusTone: 'wait' },
  { term: 'Umsetzung', value: 'Blockiert', statusTone: 'blocked', valueSuffix: 'seit 12.11.' },
  { term: 'Abnahme', value: 'Offen', statusTone: 'open' },
  { term: 'Datenimport', value: 'Läuft', statusTone: 'run', href: '#import' },
  { term: 'Fassung', value: 'Freigegeben', statusTone: 'done', badge: 'Freigegeben', badgeVariant: 'success' },
];

/** 3.53 (request 074, finance-intelligence designsprache-2-2026-12-05 row 5): a status dot with its word. */
export const StatusTonesDe: Story = {
  name: 'Status Tones (DE)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: statusToneItems },
  parameters: {
    controls: { include: ['items'] },
    docs: {
      description: {
        story:
          '3.53 (request 074, finance-intelligence designsprache-2-2026-12-05 row 5): `statusTone` puts an 8 px decorative `lc-status-dot` before the value\'s first line, 8 px before its first glyph and never alone on a line, and sets the value in the tone\'s ink at 600: `done` success, `wait` warning, `blocked` error, `open` tertiary, `run` the link ink (4.5:1 or more on the surfaces in both themes). The value is the read text, so it names the state. „Prüfung“ wraps (the dot stays on line 1), „Umsetzung“ keeps its muted suffix, „Datenimport“ is a link (link ink, dot shown), and „Fassung“ has a `badge`, which wins (no dot). `rows` md, `stacked` md, `rows` sm.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md">
          <lc-description-list [items]="items" layout="rows" size="md" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked · md">
          <lc-description-list [items]="items" layout="stacked" size="md" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · sm">
          <lc-description-list [items]="items" layout="rows" size="sm" />
        </lc-card>
      </div>
    `,
  }),
};

/** The receipt's origin rows and every badge branch (request 075, design §7). */
const badgeIconItems: DescriptionListItem[] = [
  { term: 'Herkunft', value: 'Monatsstand: Oktober 2026 · Fassung 1', badge: 'Freigegeben', badgeVariant: 'success', badgeIcon: 'rosette-discount-check' },
  { term: 'Vorheriger Stand', value: 'Monatsstand: September 2026 · Fassung 2', badge: 'Ersetzt', badgeIcon: 'history' },
  { term: 'Nächster Stand', value: 'Monatsstand: November 2026 · Fassung 1', badge: 'Entwurf', badgeVariant: 'warning', badgeIcon: 'pencil' },
  { term: 'Prüfung', value: 'Freigegeben', badge: 'Freigegeben', badgeVariant: 'success', badgeIcon: 'rosette-discount-check' },
  { term: 'Letzte Änderung', value: 'heute 06:00', datetime: '2026-10-31T06:00:00+01:00', icon: 'clock', badge: 'Entwurf', badgeVariant: 'warning', badgeIcon: 'pencil' },
  { term: 'Ohne Symbol', value: 'Monatsstand: Oktober 2026', badge: 'Freigegeben', badgeVariant: 'success' },
  { term: 'Ohne Badge', value: 'Monatsstand: Oktober 2026', badgeIcon: 'pencil' },
];

/** 3.54 (request 075, finance-intelligence designsprache-2 row 3): an icon in an item's badge. */
export const BadgeIconsDe: Story = {
  name: 'Badge Icons (DE)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: badgeIconItems },
  parameters: {
    controls: { include: ['items'] },
    docs: {
      description: {
        story:
          '3.54 (request 075, finance-intelligence designsprache-2 row 3): `badgeIcon` hands a kit icon name to the item badge\'s `icon`: 1em in the badge\'s ink, `--lc-badge-gap` (0.4em) before the word, as a standalone `lc-badge` with `icon` (`sm` in an `md` list, 14 px icon; `xs` in an `sm` list, 12 px). Decorative: the row is read „Herkunft, Freigegeben“. The badge aligns to the line\'s top (`lc-dl__badge--icon`), so a row is as high as without the icon (38 px `md`, 27 px `sm`) and the word sits on the value\'s baseline. First the receipt card („Beleg · Telefon“, 312 px): the snapshot seal with „Freigegeben“. Then every branch in `rows` md, `stacked` md, `rows` sm and clickable `rows` md: value and badge („Herkunft“, „Vorheriger Stand“, „Nächster Stand“), the badge alone („Prüfung“), with an item `icon` and a `datetime` („Letzte Änderung“), a badge without `badgeIcon` („Ohne Symbol“, as before) and `badgeIcon` without `badge` („Ohne Badge“: ignored).',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      receipt: [
        { term: 'Betrag', value: '49,90 €' },
        { term: 'Buchungstag', value: '31.10.2026', datetime: '2026-10-31' },
        badgeIconItems[0],
      ],
      clickableItems: [0, 2, 4].map((i) => args.items?.[i]).filter((item): item is DescriptionListItem => !!item),
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px;">
        <div style="width: 312px; max-width: 100%;">
          <lc-card variant="outlined" padding="lg" title="Beleg · Telefon">
            <lc-description-list [items]="receipt" layout="rows" size="md" />
          </lc-card>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
          <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md">
            <lc-description-list [items]="items" layout="rows" size="md" />
          </lc-card>
          <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked · md">
            <lc-description-list [items]="items" layout="stacked" size="md" />
          </lc-card>
          <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · sm">
            <lc-description-list [items]="items" layout="rows" size="sm" />
          </lc-card>
          <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md · clickable">
            <lc-description-list [items]="clickableItems" layout="rows" size="md" [clickable]="true" />
          </lc-card>
        </div>
      </div>
    `,
  }),
};

/** 3.60 (request 083, finance-intelligence datenlandkarte-build row 1): sources with their role under the name. */
const termLineItems: DescriptionListItem[] = [
  {
    term: 'Kontoauszug Sparkasse',
    termLines: ['Primärquelle für Umsätze und Salden der Girokonten seit 2026'],
    value: '12.03.2026, 08:15',
    datetime: '2026-03-12T08:15:00+01:00',
  },
  {
    term: 'Haushaltsbuch',
    termLines: ['Sekundärquelle', 'manuell gepflegt'],
    value: '10.03.2026, 19:40',
    datetime: '2026-03-10T19:40:00+01:00',
  },
  {
    term: 'Bank-API',
    termLines: ['Abgleich', 'täglich um 6 Uhr', 'seit 01.03.2026'],
    value: '12.03.2026, 06:00',
    datetime: '2026-03-12T06:00:00+01:00',
  },
  { term: 'Ohne Rolle', value: '3 Felder' },
  { term: 'Quellen gesamt', termLines: ['aktiv'], value: '3', total: true },
];

/** 3.60 (request 083, finance-intelligence datenlandkarte-build row 1, AC-18 … AC-20): muted lines under the term. */
export const TermLines: Story = {
  name: 'Term Lines',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: termLineItems, totalAriaLabel: 'Summe' },
  parameters: {
    controls: { include: ['items', 'totalAriaLabel'] },
    docs: {
      description: {
        story:
          "3.60 (request 083, finance-intelligence datenlandkarte-build row 1): `termLines` on an item render muted lines under the term, inside the `dt` (12/16 px at 400, `--color-text-tertiary`: 5.84:1 light, 7.31:1 dark), e.g. the role of a source under its name. The value and its `<time datetime>` stay on the term's first line, right-aligned; a 60-character line wraps inside the term's share at 360 px and from 1024 px, with no horizontal overflow. A screen reader reads name, lines, value; a clickable row's name includes the lines. One to three lines, an item without lines (as before), a `total`; `rows` md with leaders, `rows` sm clickable, `stacked` md.",
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(20rem, 100%), 1fr)); gap: 16px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md · Leader">
          <lc-description-list [items]="items" [totalAriaLabel]="totalAriaLabel" layout="rows" size="md" [leaders]="true" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · sm · klickbar">
          <lc-description-list [items]="items" [totalAriaLabel]="totalAriaLabel" layout="rows" size="sm" [clickable]="true" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked · md">
          <lc-description-list [items]="items" [totalAriaLabel]="totalAriaLabel" layout="stacked" size="md" />
        </lc-card>
      </div>
    `,
  }),
};

/** 3.62 (request 086, finance-intelligence fragen row 14): computed values with a labelled calculator icon. */
const iconLabelItems = (iconLabel: string): DescriptionListItem[] => [
  { term: 'Kostenstelle', value: '4711 · IT-Betrieb' },
  { term: 'Ist-Kosten', value: '98.765,00 €', icon: 'calculator', iconLabel },
  { term: 'Abweichung zum Plan', value: '+12.345,00 €', icon: 'calculator', iconLabel, emphasis: 'strong' },
  { term: 'Prognose Dezember', value: '48.000,00 €', icon: 'calculator', iconLabel, badge: 'Schätzung' },
  { term: 'Summe Abweichungen', value: '+60.345,00 €', icon: 'calculator', iconLabel, total: true },
];

type IconLabelStory = StoryObj<DescriptionListComponent & { iconLabel: string }>;

export const IconWithALabel: IconLabelStory = {
  name: 'Icon With A Label',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { iconLabel: 'von der KI berechnet' },
  argTypes: {
    iconLabel: {
      control: 'text',
      description:
        '3.62 (fragen row 14): `DescriptionListItem.iconLabel`, here set on every calculator item. The icon gets `role="img"` with this `aria-label` on its `lc-icon` and is read before the value; empty or whitespace keeps it decorative (`aria-hidden`), as before. Nothing visible changes.',
      table: { defaultValue: { summary: 'undefined' } },
    },
  },
  parameters: {
    controls: { include: ['iconLabel'] },
    docs: {
      description: {
        story:
          '3.62 (request 086, finance-intelligence fragen row 14): a calculator icon before a computed value says „von der KI berechnet“ where it stands. With `iconLabel` the icon is `role="img"` named by the label, in the prerendered HTML, and nothing above it is hidden: the value reads „von der KI berechnet +12.345,00 €“, the clickable row „Abweichung zum Plan von der KI berechnet +12.345,00 €“. The look is the same as without the label (rows and stacked, `md` and `sm`, forced colours). Ignored without `icon`, with `statusTone` and on a total with `values`; with a badge the labelled icon comes before the badge word, and `badgeIcon` stays decorative. Clear the label to compare.',
      },
    },
  },
  render: (args) => ({
    props: { items: iconLabelItems(args.iconLabel ?? '') },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md">
          <lc-description-list [items]="items" layout="rows" size="md" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked · md">
          <lc-description-list [items]="items" layout="stacked" size="md" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · sm">
          <lc-description-list [items]="items" layout="rows" size="sm" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md · clickable">
          <lc-description-list [items]="items" layout="rows" size="md" [clickable]="true" />
        </lc-card>
      </div>
    `,
  }),
};
