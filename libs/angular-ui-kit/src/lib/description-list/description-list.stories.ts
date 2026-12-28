import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DescriptionListComponent, type DescriptionListItem } from './description-list.component';
import { CardComponent } from '../card/card.component';
import { ButtonComponent } from '../button/button.component';
import { PopoverComponent } from '../popover/popover.component';
import { TableComponent } from '../table/table.component';
import { AccordionComponent } from '../accordion/accordion.component';

/** The list of an app usually stands in a component of the app, not in the body of the card itself. */
@Component({
  selector: 'lc-story-project-budgets',
  standalone: true,
  imports: [DescriptionListComponent],
  template: `<lc-description-list [items]="budgets" [flush]="flush()" [flushEnd]="flushEnd()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ProjectBudgetsComponent {
  readonly flush = input(false);
  readonly flushEnd = input(false);
  readonly budgets: DescriptionListItem[] = [
    { term: 'Morgenbucht roof garden', value: '€84,000.00' },
    { term: 'Ostkai courtyard', value: '€46,500.00' },
    { term: 'Talbrück reading garden', value: '€31,200.00' },
    { term: 'Halmgrund green roof', value: '€128,000.00' },
    { term: 'Rotkessel terrace', value: '€18,900.00' },
    { term: 'Budget total', value: '€308,600.00', total: true },
  ];
}

const meta: Meta<DescriptionListComponent> = {
  title: 'Components/Description List',
  component: DescriptionListComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
Description list for key/value metadata (a styled \`<dl>\`).

Use for the fields of one record as term and value; a collection of items is \`lc-list\`.

**Key Features:**
- \`rows\` layout: term left, value right, with an optional dotted leader line
- \`stacked\` layout: term above value, for narrow columns
- Per-row value emphasis (\`default\`, \`muted\`, \`strong\`, \`primary\`) and optional links
- Semantic \`<dl>\`/\`<dt>\`/\`<dd>\` markup
- Since 3.3: long unbroken values (an e-mail address, a file path) wrap instead of overflowing the row;
  an item's \`datetime\` (ISO 8601) renders its value inside \`<time datetime>\`
- Term and value carry no browser margin; the row gap is the only space
- Since 3.23.1: link and \`primary\` values reach 4.5:1 in both themes; clickable rows are
  at least 44 px tall and show a 2 px focus outline (\`Highlight\` in forced colours)
- Since 3.25: a clickable row holds a native button named by its term and value; the row
  keeps \`dl > div > dt + dd\` with no \`role\`, so assistive tech still reads the pairs
- Since 3.26: \`rows\`: a row that is too narrow is shared — term and value each keep their
  width up to half of the free width (row − 16 px since 4.2, with drawn leaders row − 32 px); the
  longer one wraps in the rest: the term at spaces, the value at spaces or inside an unbroken string. With \`showLeaders\` the dots sit on
  the first line, next to the value
- Since 3.36: an item's value as a badge (\`badge\`, \`badgeTone\`), and a sum item (\`total\`) with the look
  of the \`footerRow\` of \`lc-table\`, announced with \`totalAriaLabel\` (see *Badge Values*, *Total Row*)
- Since 3.37: spaces between term and value and between rows, so the list's text has word breaks
  (\`textContent\`, accessible names, copied text); the look is unchanged (see *In a Labelled Card*)
- Since 3.39: one space per word break (the total row read „Summe,  Gesamtkosten Ist“ with two). \`rows\`: when
  term and value can't each keep \`min(100%, 6em)\` side by side, the value moves onto its own line, right-aligned,
  so an amount doesn't break inside; terms hyphenate long compounds (see *Narrow Column*)
- Since 3.46: an item's \`icon\` before its value, decorative, in the value's colour and at its text size, 4 px before
  the first line, never alone on a line: \`rows\` keeps the lines right-aligned and counts the icon toward the value's
  share, \`stacked\` hangs them after it (see *Item Icons*)
- Since 3.49: \`external\` links open in a new tab, with an \`external-link\` icon glued to the last word and the hidden
  \`externalLinkHint\` (see *External Links*)
- Since 3.53: a total's \`values\` put Plan and Ist under each other, each with its small term (see *Total With Value
  Lines (DE)*); \`statusTone\` shows a status dot with the value in the tone's ink (see *Status Tones (DE)*);
  since 4.1 with \`statusEmphasis="dot"\` only the dot has the tone (see *Only the Dot Has the Tone (EN, DE)*)
- Since 4.1: an item's \`action\` at the row's end, a button or a link, 44 px to touch, with \`actionClick\` (see
  *Row Actions*); an \`avatar\` before the term (see *Row Avatars*); \`separator\` in the \`stacked\` layout too (see
  *Stacked Dividers*); \`showChevron\` on rows that lead somewhere (see *Chevron Rows*); \`flush\` for the ground of a
  \`total\` in a component of your own (see *Total In Your Own Component*)
- Since 4.2: \`valueNowrap\` keeps every value on one line in \`rows\`; the term wraps instead (see *Value Nowrap (DE)*);
  \`flushEnd\` for a \`total\` that ends its card from a component of your own (see *Total Ends Its Card*)
`,
      },
    },
  },
  argTypes: {
    items: {
      description:
        '`DescriptionListItem[]`: `term`, `value`, `valueSuffix`, `href`, `emphasis`, `id`; since 3.3: `datetime` (ISO 8601) renders the value inside `<time datetime>` (ignored with `href`). Since 3.36: `badge` and `badgeTone` show the value as an `lc-badge`; `total` marks the sum item (a 2 px line above and the selected ground, as the `footerRow` of `lc-table`; semibold). Since 3.46: `icon` draws a decorative kit icon before the value, in its colour and at its text size (`aria-hidden`; the value text says what it shows). Since 3.49: `external` opens `href` in a new tab (`target="_blank"`, `rel="noopener noreferrer"`), with a decorative `external-link` icon after the last word and `externalLinkHint` read after the value; ignored without `href`. Since 3.53: `values` (`{ term, value }[]`) shows a `total` item as lines („Plan 395.000,00 €“, „Ist 302.500,00 €“); `statusTone` (the tones of `lc-status-dot`: `success`, `warning`, `danger`, `neutral`, …) puts a decorative status dot before the value and the value in the tone\'s ink at 600 (`badge` and `total` win over it); with `statusEmphasis="dot"` on the list only the dot has the tone. Since 3.54: `badgeIcon` draws a decorative kit icon before the badge\'s word, as `lc-badge`\'s `icon` (ignored without `badge`). Since 4.1: `action` puts an action at the row\'s end, a button, or a link with `actionHref`, with an optional `actionIcon` before its label; it is named by its label and the term („Ändern: Projektleitung“) or by `actionAriaLabel`. `avatar` draws a decorative avatar before the term: a picture (starts with `http`, `/` or `data:`), initials in `avatarColor`, or the person (empty string). Both are ignored on a `total`.',
      table: { defaultValue: { summary: 'required' } },
    },
    externalLinkHint: {
      control: 'text',
      description:
        'Since 3.49: visually hidden text read after the value of an `external` link, as `lc-footer`. German: „(öffnet in neuem Tab)“. Empty adds none.',
      table: { defaultValue: { summary: "'(opens in a new tab)'" } },
    },
    totalAriaLabel: {
      control: 'text',
      description: 'Since 3.36: read before the term of a `total` item and not shown („Summe“ → „Summe, Gesamtkosten Ist“). Empty adds nothing.',
      table: { defaultValue: { summary: "''" } },
    },
    layout: {
      control: 'inline-radio',
      options: ['rows', 'stacked'],
      description: '`rows`: term left, value right; `stacked`: term above value, for narrow columns.',
      table: { defaultValue: { summary: 'rows' } },
    },
    showLeaders: {
      control: 'boolean',
      description: 'A dotted leader line between term and value (rows layout).',
      table: { defaultValue: { summary: 'false' } },
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
      description: 'Text size and row padding: `sm` 12 px text with 4 px row padding, `md` the text size of the page (14 px; 15 px below 1024 px, on touch and in `roomy`, since 4.2) with 8 px (default).',
      table: { defaultValue: { summary: 'md' } },
    },
    clickable: {
      control: 'boolean',
      description:
        'Each row holds a native button, named term + value, that Tab reaches; Enter, Space and a click anywhere on the row emit itemClick. The `dl` keeps its term and value pairs (since 3.25). Set this whenever itemClick is handled. Since 3.23.1: a clickable row in the `rows` layout is at least 44 px tall and shows a 2 px focus outline (`Highlight` in forced colours).',
      table: { defaultValue: { summary: 'false' } },
    },
    itemClick: {
      action: 'itemClick',
      description: 'Emitted with the item when a clickable row is clicked or activated with Enter / Space.',
      table: { defaultValue: { summary: '—' } },
    },
    separator: {
      control: 'inline-radio',
      options: [undefined, 'line', 'divider', 'none'],
      description:
        'Lines between the rows: `line`, `divider` (dashed) or `none`. Left out: `line` in `rows`, `none` in `stacked`. Since 4.1 a value also draws in `stacked`. Orthogonal to `showLeaders`.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    statusEmphasis: {
      control: 'inline-radio',
      options: ['value', 'dot'],
      description:
        'Since 4.1: where the `statusTone` of an item shows: `value` on the dot and on the value (its ink, at 600), `dot` on the dot alone, so the value looks like the other values of the list, its `emphasis` included. Take `dot` where states also stand in a table or a list beside it as a dot and a word.',
      table: { defaultValue: { summary: 'value' } },
    },
    flush: {
      control: 'boolean',
      description:
        'Since 4.1: the ground of a `total` runs to the side edges of the card, drawer, modal or popover around the list; its texts stay in line with the other rows. Directly in such a body it does so by itself; set it for a list in a component of your own. Without effect outside such a surface and without a `total`.',
      table: { defaultValue: { summary: 'false' } },
    },
    flushEnd: {
      control: 'boolean',
      description:
        "Since 4.2: the list is the last part of its card or popover: as `flush`, and the ground of the `total` also reaches the lower edge and closes the corners. Works at any depth; the element of your own around the list has to be the last one in the card's body and has no padding. In a card with a footer, a drawer or a modal it is `flush` only. Directly in the body of a card the total does so by itself. Without effect without a `total`.",
      table: { defaultValue: { summary: 'false' } },
    },
    valueNowrap: {
      control: 'boolean',
      description:
        'Since 4.2: keeps every value on one line in the `rows` layout, for amounts, dates and short figures: in a narrow row the term wraps, not the value. Where both do not fit beside each other, the value takes a line of its own; only a value wider than the whole row still breaks. In `stacked` a value has the whole width already.',
      table: { defaultValue: { summary: 'false' } },
    },
    showChevron: {
      control: 'boolean',
      description:
        'Since 4.1: draws a decorative chevron at the end of a row that leads somewhere: a link value, or every row when `clickable`. A link row then takes the press on its whole area, at least 44 px high. Without `clickable`, an `external` link keeps its own icon instead.',
      table: { defaultValue: { summary: 'false' } },
    },
    actionClick: {
      action: 'actionClick',
      description:
        'Since 4.1: emitted with `{ item, event }` when the `action` of a row is pressed; `itemClick` is not emitted for it. A link emits plain clicks only: call `event.preventDefault()` and navigate in a router app.',
      table: { defaultValue: { summary: '—' } },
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
  args: { items: sampleItems, layout: 'rows', showLeaders: false, size: 'md' },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 420px;"><lc-description-list [items]="items" [layout]="layout" [showLeaders]="showLeaders" [size]="size" /></div>`,
  }),
};

export const WithLeaders: Story = {
  args: { items: sampleItems, layout: 'rows', showLeaders: true, size: 'md' },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 420px;"><lc-description-list [items]="items" [layout]="layout" [showLeaders]="showLeaders" [size]="size" /></div>`,
  }),
};

export const Stacked: Story = {
  args: { items: sampleItems, layout: 'stacked', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 280px;"><lc-description-list [items]="items" [layout]="layout" [size]="size" /></div>`,
  }),
};

/** Since 4.0: one or a few pairs as figure tiles: a card per pair, the value large, the explanation small. */
export const FigureTiles: Story = {
  name: 'Figure Tiles',
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.0: for one or a few pairs, each pair is a figure tile: a card with the label in ink-2 above, the value large and bold with tabular figures, and the explanation small below. A missing value reads as a dash. Plain content in `lc-card` does it; `lc-description-list` stays the list for many pairs.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: grid; gap: var(--lc-gap); grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); max-width: 46rem;">
        <lc-card padding="sm" variant="outlined">
          <div style="font-size: var(--lc-text-sm); color: var(--lc-ink-2); font-weight: var(--lc-font-weight-semibold);">Open tasks</div>
          <div style="font-size: var(--lc-title); font-weight: var(--lc-font-weight-bold, 700); color: var(--lc-ink); font-variant-numeric: tabular-nums;">12</div>
          <div style="font-size: var(--lc-text-sm); color: var(--lc-ink-2);">3 due this week</div>
        </lc-card>
        <lc-card padding="sm" variant="outlined">
          <div style="font-size: var(--lc-text-sm); color: var(--lc-ink-2); font-weight: var(--lc-font-weight-semibold);">Next review</div>
          <div style="font-size: var(--lc-title); font-weight: 700; color: var(--lc-ink); font-variant-numeric: tabular-nums;">&mdash;</div>
          <div style="font-size: var(--lc-text-sm); color: var(--lc-ink-2);">Not planned yet</div>
        </lc-card>
      </div>`,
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
    docs: { description: { story: '`separator="divider"` swaps the solid row line for a subtle dashed one — a lighter treatment for dense card layouts. `separator="none"` removes the line entirely. Independent from `showLeaders`.' } },
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 420px;"><lc-description-list [items]="items" [layout]="layout" [size]="size" [separator]="separator" /></div>`,
  }),
};

/** Since 3.3: a long address wraps at a phone width; times carry `datetime`. */
export const LongValuesAndTimes: Story = {
  parameters: { lang: 'de' },
  name: 'Long values and times (since 3.3)',
  args: {
    items: [
      { term: 'E-Mail', value: 'marlene-wilhelmine.lindqvist-abendroth@example.com' },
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
      <lc-description-list [items]="items" [showLeaders]="true" separator="none" size="md" />
    </lc-accordion>
  </lc-card>
`;

/** Since 3.26: a short value next to a long term stays on one line; the term wraps. */
export const LongTermsShortValues: Story = {
  name: 'Long terms, short values (since 3.26)',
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
          'On a phone: rejection reasons with leaders in an `lc-card` → flat `lc-accordion` (lg) at 280 px and 312 px (lists 202 and 234 px). ' +
          'Until 3.25 the term kept its width and the value took all the missing width, so "10" broke into "1" and "0" and the row overflowed. ' +
          'Since 3.26 a row that is too narrow is shared: term and value each keep their width up to half of the free width F = row − 32 px (two 8 px gaps and the 16 px leader), and the longer one wraps in the rest. ' +
          'So "10", "3", "2" and "1.234,56 €" stay on one line and the terms wrap at spaces; the dots sit on the first line, next to the value. ' +
          'Write amounts with a no-break space before the currency sign (U+00A0, as `Intl.NumberFormat` does), or the sign can wrap on its own. Rows that fit look as before.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px;">
        <div style="max-width: 280px;">${rejectionCardTemplate}</div>
        <div style="max-width: 312px;">${rejectionCardTemplate}</div>
      </div>
    `,
  }),
};

/** Short German values stay on one line at a phone width. */
export const ShortValuesAtPhoneWidth: Story = {
  name: 'Short values at a phone width',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: {
    items: [
      { term: 'Umbenennen', value: 'Alle Mitglieder' },
      { term: 'Entfernen', value: 'Alle Mitglieder' },
      { term: 'Sichtbarkeit', value: 'Nur du' },
      { term: 'Kalender-App', value: 'nicht eingerichtet', emphasis: 'muted' as const },
      { term: 'Buchhaltungs-App', value: 'seit 02.11.2026' },
      { term: 'Rechnungen', value: 'nicht erlaubt', emphasis: 'muted' as const },
    ],
    layout: 'rows',
    showLeaders: false,
    size: 'md',
  },
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Short German values in an outlined `lc-card padding="lg"` at the 312 px content width of `lc-app-page` at 360 px (262 px list). Term and value have no browser margin, so the row gap is the only space and each value stays on one line.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 312px;"><lc-card variant="outlined" borderRadius="xl" padding="lg"><lc-description-list [items]="items" [layout]="layout" [showLeaders]="showLeaders" [size]="size" /></lc-card></div>`,
  }),
};

const customerItemsDe = [
  { term: 'Kundschaft', value: 'Rösterei Rotkessel' },
  { term: 'Freigabe', value: 'Alle Mitglieder', emphasis: 'primary' as const },
  { term: 'Vereinbarung', value: 'Details ansehen', href: '#' },
  { term: 'Letzter Abruf', value: 'heute 09:14', datetime: '2026-11-02T09:14:00+01:00', emphasis: 'muted' as const },
];

// A clickable row holds no link (a nested interactive).
const customerRowsDe = [
  { term: 'Kundschaft', value: 'Rösterei Rotkessel' },
  { term: 'Freigabe', value: 'Alle Mitglieder', emphasis: 'primary' as const },
  { term: 'Letzter Abruf', value: 'heute 09:14', datetime: '2026-11-02T09:14:00+01:00', emphasis: 'muted' as const },
];

const customerRowsEn = [
  { term: 'Customer', value: 'Talbrück City Library' },
  { term: 'Shared with', value: 'All members', emphasis: 'primary' as const },
  { term: 'Last sync', value: 'today 09:14', datetime: '2026-11-02T09:14:00+01:00', emphasis: 'muted' as const },
];

/** Link and primary values in the kit's link and primary inks. */
export const LinkAndPrimaryValues: Story = {
  name: 'Link and primary values',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: customerItemsDe, layout: 'rows', showLeaders: false },
  parameters: {
    docs: {
      description: {
        story:
          'A link value uses `--lc-mark` (hover `--lc-mark-hover`, underlined) and a `primary` value `--lc-on-selected`, both at least 4.5:1 at 14 px (`md`) and 12 px (`sm`) on the page, in both themes. Since 4.2 a link value is 44 px high to touch, and its row in `rows` too; beside a mouse nothing changes.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 312px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg">
          <div style="display: grid; gap: 16px;">
            <lc-description-list [items]="items" [layout]="layout" [showLeaders]="showLeaders" size="md" />
            <lc-description-list [items]="items" [layout]="layout" [showLeaders]="showLeaders" size="sm" />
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

/** Clickable rows are at least 44 px tall and show a 2 px focus ring. */
export const ClickableRows: Story = {
  name: 'Clickable rows',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: customerRowsDe },
  parameters: {
    docs: {
      description: {
        story:
          'A clickable row in the `rows` layout pads to `--lc-touch`, so it is 44 px tall in `md` and `sm`, at every width (was 38 / 27 px); the `stacked` rows (62 / 48 px) and non-clickable rows keep their size. Since 3.25: each row holds a native button, named term + value ("Kundschaft Rösterei Rotkessel"), as the last child of its `dd`; the `dl` keeps its pairs (the row has no `role` and no `tabindex`, axe `definition-list` and `dlitem` pass). The button covers the row and takes no pointer events, so a click anywhere on the row emits as before. Focus shows a 2 px `--lc-mark` outline 2 px outside the row (5.95:1 on the light page, 8.74:1 dark; on the hover ground 5.78 / 6.09); in forced colours the outline is `Highlight`. Avoid `href` in clickable rows: a link inside the row is a second tab stop (link, then row button).',
      },
    },
  },
  render: (args) => ({ props: args, template: clickableRowsTemplate }),
};

/** The clickable rows with English values. */
export const ClickableRowsEnglish: Story = {
  name: 'Clickable rows, English',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: customerRowsEn },
  parameters: {
    docs: {
      description: {
        story:
          'The `Clickable rows` layout with English values: every clickable row is at least 44 px tall in `rows` and `stacked`, `md` and `sm`.',
      },
    },
  },
  render: (args) => ({ props: args, template: clickableRowsTemplate }),
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  args: { items: sampleItems, layout: 'rows', showLeaders: false, size: 'md' },
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27: the first link value is focused as Tab would focus it (in the story view). Link values show the kit ring instead of the browser default (2.29:1 in dark): 2 px `--lc-mark`, 2 px outside (at least 4.5:1 in both themes on the page), `Highlight` in forced colours. A mouse click shows none (`:focus-visible`).',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 420px;"><lc-description-list [items]="items" [layout]="layout" [showLeaders]="showLeaders" [size]="size" /></div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.lc-dl__link')?.focus({ preventScroll: true });
  },
};

/** The facts of a source card: a state as a badge. */
const badgeItems = [
  { term: 'Zustand', value: 'Geladen', badge: 'Geladen', badgeTone: 'success' as const },
  { term: 'Fassung', value: '1', badge: 'Freigegeben', badgeTone: 'success' as const },
  { term: 'Vorgänger', value: '', badge: 'Ersetzt' },
  { term: 'Letzter Lauf', value: 'Mo 06.10., 06:00', datetime: '2026-10-06T06:00:00+02:00', badge: 'Teilweise', badgeTone: 'warning' as const },
  { term: 'Prüfung', value: 'Fehlgeschlagen', badge: 'Fehlgeschlagen', badgeTone: 'danger' as const },
  { term: 'Plan', value: 'Entwurf', badge: 'Entwurf', badgeTone: 'primary' as const },
  { term: 'Hinweis', value: 'Neu', badge: 'Neu', badgeTone: 'info' as const },
  { term: 'Abgewiesen', value: '3 Zeilen' },
];

/** Since 3.36: an item's value as an `lc-badge`. */
export const BadgeValues: Story = {
  name: 'Badge Values',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: badgeItems },
  parameters: {
    controls: { include: ['items'] },
    docs: {
      description: {
        story:
          'Since 3.36: `badge` and `badgeTone` on an item show its value as an `lc-badge` (rounded, in the size of the list), in every variant. Term and value stay one `dt`/`dd` pair, read „Zustand, Geladen“. A `value` that is empty or the badge\'s word is not shown; another value stays as text 6 px before the badge („1“ Freigegeben), and `datetime` wraps that text only. The badge\'s block margins keep a badge row as high as a text row. Items without a badge are unchanged („Abgewiesen“). `rows` and `stacked`, `md` and `sm`, in a two-column grid of cards.',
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

/** The receipt of „Herkunft“: parts, then their sum. */
const totalItems = [
  { term: 'Personalkosten', value: '412.300,00 €' },
  { term: 'Sachkosten', value: '98.730,00 €' },
  { term: 'Umlagen aus Vorkostenstellen', value: '11.500,00 €' },
  { term: 'Gesamtkosten Ist', value: '522.530,00 €', total: true },
];

/** Since 3.36: the sum item. */
export const TotalRow: Story = {
  name: 'Total Row',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: totalItems, totalAriaLabel: 'Summe' },
  parameters: {
    controls: { include: ['items', 'totalAriaLabel'] },
    docs: {
      description: {
        story:
          'Since 3.36: `total: true` marks the sum item. Since 4.1 it has the look of the `footerRow` of `lc-table`: a 2 px line above in `--lc-mark` (forced colours keep it as a border) and the selected ground, term and value semibold with tabular figures; its `emphasis` is ignored. In a card the ground runs to the side edges and, as the last row, closes the lower corners; its texts stay in line with the other rows. With `totalAriaLabel="Summe"` a screen reader reads „Summe, Gesamtkosten Ist, 522.530,00 €“; the word is not shown. `rows`, `stacked`, and `rows` without separators, in a two-column grid of cards.',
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

/** Since 3.37: the ways of maintenance of a rule tile. */
const labelledCardItems = [
  { term: 'aus Vorlage übernommen', value: '1' },
  { term: 'im Modul gepflegt', value: '2' },
  { term: 'Fassung', value: '1', badge: 'Freigegeben', badgeTone: 'success' as const },
  { term: 'Letzter Abgleich', value: 'heute 06:00', datetime: '2026-11-09T06:00:00+01:00', valueSuffix: 'automatisch' },
  { term: 'Regeln', value: '3', total: true },
];

/** Since 3.37: a list inside a clickable card named by its visible text. */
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
          'Since 3.37 (WCAG 2.5.3): the list renders a space between term, leader and value, after each row, after the hidden total prefix and at the start of a badge\'s text, and a 0 px wide space before a suffix that follows a time, a link or a badge. The text now reads „aus Vorlage übernommen 1 im Modul gepflegt 2 …“ instead of „aus Vorlage übernommen1im Modul gepflegt2“, in `textContent`, accessible names and copied text, so a clickable `lc-card` whose `ariaLabel` is its visible text passes axe `label-content-name-mismatch`. Nothing visible changes: the spaces fall in flex rows, at line starts or in the 0 px span. Rows: plain values, a badge after a value, a time with a suffix and a total. (A link inside a clickable card would nest one control in another; the link path is covered by the unit test.)',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      cardLabel: 'aus Vorlage übernommen 1 im Modul gepflegt 2 Fassung 1 Freigegeben Letzter Abgleich heute 06:00 automatisch Regeln 3',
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

/** Since 3.39: the cost distribution of the hero *Fill* story, German and English. */
const narrowItemsDe = [
  { term: 'Bewässerung', value: '214.300,00 €' },
  { term: 'Gartenpflege', value: '175.730,00 €' },
  { term: 'Dachbegrünung', value: '98.410,00 €' },
  { term: 'Innenhöfe', value: '61.230,00 €' },
  { term: 'Beleuchtung', value: '24.500,00 €' },
  { term: 'Fuhrpark', value: '12.870,00 €' },
  { term: 'Planung', value: '9.400,00 €' },
  { term: 'Ohne Service', value: '132.500,00 €' },
];
const narrowItemsEn = [
  { term: 'Irrigation', value: '214,300.00 €' },
  { term: 'Green roofs', value: '98,410.00 €' },
  { term: 'Garden care', value: '175,730.00 €' },
  { term: 'Lighting', value: '24,500.00 €' },
];

/** Since 3.39: amounts in a 156 px card column. */
export const NarrowColumn: Story = {
  name: 'Narrow Column',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.39: two outlined cards 156 px wide at every width, as the card column of the hero *Fill* story at 360 px (the list is 122 px). In the `rows` layout a row whose term and value can\'t each keep `min(100%, 6em)` beside each other (84 px at `md`, or their whole text) puts the value on its own line, right-aligned, so „214.300,00 €“ no longer breaks inside the number. The term hyphenates long compounds in the page\'s `lang` („Dachbegrün-ung“); words under 12 letters never do. Rows that fit keep term and value on one line, so wider columns are unchanged. German (`lang="de"`) and English (`lang="en"`).',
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

/** Since 3.46: the facts of a forecast receipt on the budget page, with icons. */
const iconItems: DescriptionListItem[] = [
  { term: 'Abweichung zum Budget', value: '6,7 % über Budget', icon: 'arrow-up', emphasis: 'strong' },
  { term: 'Prognose', value: '2,1 % unter Plan', icon: 'arrow-down' },
  { term: 'Fassung', value: '1', badge: 'Freigegeben', badgeTone: 'success', icon: 'check' },
  { term: 'Beleg', value: 'FC-2026-0412', href: '#beleg', emphasis: 'primary', icon: 'file-text' },
  { term: 'Letzter Abgleich', value: 'heute 06:00', datetime: '2026-11-18T06:00:00+01:00', valueSuffix: 'automatisch', emphasis: 'muted', icon: 'clock' },
  { term: 'Überschreitung gesamt', value: '+12.400,00 €', total: true, icon: 'arrow-up' },
];

/** Since 3.46: a decorative icon before an item's value. */
export const ItemIcons: Story = {
  name: 'Item Icons',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: iconItems },
  parameters: {
    controls: { include: ['items'] },
    docs: {
      description: {
        story:
          'Since 3.46: `icon` on an item draws a kit icon before the value, so a fact carries the arrow beside a variance like `lc-hero` and the tiles („6,7 % über Budget“ with `arrow-up`). The icon is 1em square (14 px in an `md` list, 12 px in `sm`), 4 px before the value, centred on its first line and in its colour (`strong`, `primary` link, `muted`, the total); forced colours draw it in the text colour. It is decorative (`aria-hidden`), outside the link, and adds no text: a screen reader and the clickable row\'s name read the same as without it. The icon never ends a line alone. In `rows` it stands 4 px before the value\'s first line, and a wrapped value stays right-aligned like any `rows` value; in `stacked` the left-aligned lines hang after it (both 156 px cards). In `rows` the icon and its gap count toward the value\'s share (7em + 4 px instead of 6em), so „+12.400,00 €“ stays on one line; a value longer than its share wraps as any value does. With a badge, a time and a suffix, and in a total row. `rows` and `stacked`, `md` and `sm`, clickable (2 and the total; a link inside a clickable row would nest controls).',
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

/** Since 3.49: the facts of a contract, with its documents. */
const externalItems: DescriptionListItem[] = [
  { term: 'Vertragsdokument', value: 'Rahmenvertrag Dachgartenbewässerung 2026', href: 'https://dms.example.de/vertraege/2026-0412', external: true },
  {
    term: 'Kundenportal',
    value: 'vertraege.example.de/rahmenvertrag-2026-0412-anlage-3.pdf',
    href: 'https://vertraege.example.de/rahmenvertrag-2026-0412-anlage-3.pdf',
    external: true,
  },
  { term: 'Leistungsschein', value: 'Dachgartenpflegedienstleistungsvereinbarung', href: 'https://dms.example.de/vertraege/2026-0412/leistungsschein', external: true },
  { term: 'Vertragspartner', value: 'Baustoffgroßhandels-AG', href: '#vertragspartner' },
  { term: 'Fassung', value: '3', badge: 'Unterschrieben', badgeTone: 'success', href: 'https://dms.example.de/vertraege/2026-0412/fassung-3', external: true },
  { term: 'Rechnung', value: 'RE-2026-0412', href: 'https://rechnungen.example.de/RE-2026-0412', external: true, icon: 'file-text' },
];

/** Since 3.49: links that open in a new tab. */
export const ExternalLinks: Story = {
  name: 'External Links',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: externalItems, externalLinkHint: '(öffnet in neuem Tab)' },
  parameters: {
    controls: { include: ['items', 'externalLinkHint'] },
    docs: {
      description: {
        story:
          'Since 3.49: `external: true` on an item with `href` opens the document in a new tab: `target="_blank"`, `rel="noopener noreferrer"`, a decorative `external-link` icon 4 px after the last word (1em, the link\'s colour in both themes and `LinkText` in forced colours; the kit registers it) and the hidden `externalLinkHint` after the value, so a screen reader reads „Rahmenvertrag Dachgartenbewässerung 2026 (öffnet in neuem Tab)“; the visible value stays in the name (no `aria-label`). The icon never ends a line alone: long values and URLs wrap or break as before and the icon stays with the last word. In `rows` the icon counts toward the value\'s share. „Vertragspartner“ is an internal link (no icon); with a badge and with an item icon. `rows` md, `stacked` md, `rows` sm. No other visual change.',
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

/** The months of an investment with Plan and Ist on the total. */
const valueLineItems: DescriptionListItem[] = [
  { term: 'Investition A (Gewächshaus)', value: '275.000,00 €' },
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

/** Since 3.53: Plan and Ist under each other. */
export const TotalWithValueLinesDe: Story = {
  name: 'Total With Value Lines (DE)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: valueLineItems, totalAriaLabel: 'Summe' },
  parameters: {
    controls: { include: ['items', 'totalAriaLabel'] },
    docs: {
      description: {
        story:
          'Since 3.53 („Werte je Monat“): `values` on a `total` item shows one line per sum, „Plan 395.000,00 €“ and „Ist 302.500,00 €“, each with its small muted term (12 px, `--lc-ink-2`) and the total\'s 600 tabular amount, end-aligned on the total\'s ground. At 360 px they are two lines that never break inside a phrase (a line breaks only between its term and its amount); as one string the value broke mid-phrase. A screen reader reads „Summe, Werte je Monat, Plan 395.000,00 € Ist 302.500,00 €“ (`totalAriaLabel` once, then the lines). A total with only `value` renders as before. `rows` md, `stacked` md, `rows` sm.',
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

/** The states of the measures page. */
const statusToneItems: DescriptionListItem[] = [
  { term: 'Freigabe', value: 'Freigegeben', statusTone: 'success' },
  { term: 'Prüfung', value: 'In Prüfung durch die Revision und den Datenschutz', statusTone: 'warning' },
  { term: 'Umsetzung', value: 'Blockiert', statusTone: 'danger', valueSuffix: 'seit 12.11.' },
  { term: 'Abnahme', value: 'Offen', statusTone: 'neutral' },
  { term: 'Datenimport', value: 'Läuft', statusTone: 'primary', href: '#import' },
  { term: 'Fassung', value: 'Freigegeben', statusTone: 'success', badge: 'Freigegeben', badgeTone: 'success' },
];

/** Since 3.53: a status dot with its word. */
export const StatusTonesDe: Story = {
  name: 'Status Tones (DE)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: statusToneItems },
  parameters: {
    controls: { include: ['items'] },
    docs: {
      description: {
        story:
          'Since 3.53: `statusTone` puts an 8 px decorative `lc-status-dot` before the value\'s first line, 8 px before its first glyph and never alone on a line, and sets the value in the tone\'s ink at 600. The tones are the kit\'s: `success`, `warning`, `danger`, `neutral`, `primary`, `info` (there is no `error`). The value is the read text, so it names the state. „Prüfung“ wraps (the dot stays on line 1), „Umsetzung“ keeps its muted suffix, „Datenimport“ is a link (link ink, dot shown), and „Fassung“ has a `badge`, which wins (no dot). `rows` md, `stacked` md, `rows` sm.',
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

/** The states of a site in both languages; the last row of each list has none. */
const siteFacts: DescriptionListItem[] = [
  { term: 'Approval', value: 'Approved', statusTone: 'success' },
  { term: 'Review', value: 'In review', statusTone: 'warning' },
  { term: 'Delivery', value: 'Delayed', statusTone: 'danger', valueSuffix: 'since 12 Nov' },
  { term: 'Handover', value: 'Open', statusTone: 'neutral' },
  { term: 'Contract', value: 'Signed', statusTone: 'success', href: '#contract' },
  { term: 'Project lead', value: 'Ben Ito' },
];
const siteFactsDe: DescriptionListItem[] = [
  { term: 'Freigabe', value: 'Freigegeben', statusTone: 'success' },
  { term: 'Prüfung', value: 'In Prüfung', statusTone: 'warning' },
  { term: 'Lieferung', value: 'Verzögert', statusTone: 'danger', valueSuffix: 'seit 12.11.' },
  { term: 'Übergabe', value: 'Offen', statusTone: 'neutral' },
  { term: 'Vertrag', value: 'Unterschrieben', statusTone: 'success', href: '#vertrag' },
  { term: 'Projektleitung', value: 'Ben Ito' },
];

/** Since 4.1: a state as a dot and a plain word, as in a table beside the list. */
export const StatusDotOnly: Story = {
  name: 'Only the Dot Has the Tone (EN, DE)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { statusEmphasis: 'dot' },
  parameters: {
    controls: { include: ['statusEmphasis'] },
    docs: {
      description: {
        story:
          'Since 4.1: with `statusEmphasis="dot"` only the dot of a `statusTone` has the colour of the state. The word has the ink and the weight of the other values of the list, as the project lead in the last row, so facts beside a table or a list with dots look the same. A link keeps its ink and a suffix its muted look. The dot stays decorative: the word names the state. Set the control to `value` for the look without the input.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, siteFacts, siteFactsDe },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; align-items: start; max-width: 900px;">
        <lc-card variant="outlined" title="Site facts">
          <lc-description-list [items]="siteFacts" [statusEmphasis]="statusEmphasis" />
        </lc-card>
        <lc-card lang="de" variant="outlined" title="Angaben zur Baustelle">
          <lc-description-list [items]="siteFactsDe" layout="stacked" [statusEmphasis]="statusEmphasis" />
        </lc-card>
      </div>`,
  }),
};

/** The receipt's origin rows and every badge branch. */
const badgeIconItems: DescriptionListItem[] = [
  { term: 'Herkunft', value: 'Monatsstand: Oktober 2026 · Fassung 1', badge: 'Freigegeben', badgeTone: 'success', badgeIcon: 'rosette-discount-check' },
  { term: 'Vorheriger Stand', value: 'Monatsstand: September 2026 · Fassung 2', badge: 'Ersetzt', badgeIcon: 'history' },
  { term: 'Nächster Stand', value: 'Monatsstand: November 2026 · Fassung 1', badge: 'Entwurf', badgeTone: 'warning', badgeIcon: 'pencil' },
  { term: 'Prüfung', value: 'Freigegeben', badge: 'Freigegeben', badgeTone: 'success', badgeIcon: 'rosette-discount-check' },
  { term: 'Letzte Änderung', value: 'heute 06:00', datetime: '2026-10-31T06:00:00+01:00', icon: 'clock', badge: 'Entwurf', badgeTone: 'warning', badgeIcon: 'pencil' },
  { term: 'Ohne Symbol', value: 'Monatsstand: Oktober 2026', badge: 'Freigegeben', badgeTone: 'success' },
  { term: 'Ohne Badge', value: 'Monatsstand: Oktober 2026', badgeIcon: 'pencil' },
];

/** Since 3.54: an icon in an item's badge. */
export const BadgeIconsDe: Story = {
  name: 'Badge Icons (DE)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: badgeIconItems },
  parameters: {
    controls: { include: ['items'] },
    docs: {
      description: {
        story:
          'Since 3.54: `badgeIcon` hands a kit icon name to the item badge\'s `icon`: 1em in the badge\'s ink, `--lc-badge-gap` (0.4em) before the word, as a standalone `lc-badge` with `icon` (`md` in an `md` list, 13 px icon; `sm` in an `sm` list, 12 px). Decorative: the row is read „Herkunft, Freigegeben“. The badge aligns to the line\'s top (`lc-dl__badge--icon`), so a row is as high as without the icon (38 px `md`, 27 px `sm`) and the word sits on the value\'s baseline. First the receipt card („Beleg · Beleuchtung“, 312 px): the snapshot seal with „Freigegeben“. Then every branch in `rows` md, `stacked` md, `rows` sm and clickable `rows` md: value and badge („Herkunft“, „Vorheriger Stand“, „Nächster Stand“), the badge alone („Prüfung“), with an item `icon` and a `datetime` („Letzte Änderung“), a badge without `badgeIcon` („Ohne Symbol“, as before) and `badgeIcon` without `badge` („Ohne Badge“: ignored).',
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
          <lc-card variant="outlined" padding="lg" title="Beleg · Beleuchtung">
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

/** Since 3.60: sources with their role under the name. */
const termLineItems: DescriptionListItem[] = [
  {
    term: 'Lieferscheine Immergrund',
    termLines: ['Primärquelle für Mengen und Preise der Materialien seit 2026'],
    value: '12.03.2026, 08:15',
    datetime: '2026-03-12T08:15:00+01:00',
  },
  {
    term: 'Projektbuch',
    termLines: ['Sekundärquelle', 'manuell gepflegt'],
    value: '10.03.2026, 19:40',
    datetime: '2026-03-10T19:40:00+01:00',
  },
  {
    term: 'Lager-API',
    termLines: ['Abgleich', 'täglich um 6 Uhr', 'seit 01.03.2026'],
    value: '12.03.2026, 06:00',
    datetime: '2026-03-12T06:00:00+01:00',
  },
  { term: 'Ohne Rolle', value: '3 Felder' },
  { term: 'Quellen gesamt', termLines: ['aktiv'], value: '3', total: true },
];

/** Since 3.60: muted lines under the term. */
export const TermLines: Story = {
  name: 'Term Lines',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: { items: termLineItems, totalAriaLabel: 'Summe' },
  parameters: {
    controls: { include: ['items', 'totalAriaLabel'] },
    docs: {
      description: {
        story:
          "Since 3.60: `termLines` on an item render muted lines under the term, inside the `dt` (12/16 px at 400, `--lc-ink-3`: at least 4.5:1 in both themes on the page), e.g. the role of a source under its name. The value and its `<time datetime>` stay on the term's first line, right-aligned; a 60-character line wraps inside the term's share at 360 px and from 1024 px, with no horizontal overflow. A screen reader reads name, lines, value; a clickable row's name includes the lines. One to three lines, an item without lines (as before), a `total`; `rows` md with leaders, `rows` sm clickable, `stacked` md.",
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(20rem, 100%), 1fr)); gap: 16px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md · Leader">
          <lc-description-list [items]="items" [totalAriaLabel]="totalAriaLabel" layout="rows" size="md" [showLeaders]="true" />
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

/** Since 3.62: computed values with a labelled calculator icon. */
const iconLabelItems = (iconLabel: string): DescriptionListItem[] => [
  { term: 'Kostenstelle', value: '4711 · Gartenpflege' },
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
        'Since 3.62: `DescriptionListItem.iconLabel`, here set on every calculator item. The icon gets `role="img"` with this `aria-label` on its `lc-icon` and is read before the value; empty or whitespace keeps it decorative (`aria-hidden`), as before. Nothing visible changes.',
      table: { defaultValue: { summary: 'undefined' } },
    },
  },
  parameters: {
    controls: { include: ['iconLabel'] },
    docs: {
      description: {
        story:
          'Since 3.62: a calculator icon before a computed value says „von der KI berechnet“ where it stands. With `iconLabel` the icon is `role="img"` named by the label, in the prerendered HTML, and nothing above it is hidden: the value reads „von der KI berechnet +12.345,00 €“, the clickable row „Abweichung zum Plan von der KI berechnet +12.345,00 €“. The look is the same as without the label (rows and stacked, `md` and `sm`, forced colours). Ignored without `icon`, with `statusTone` and on a total with `values`; with a badge the labelled icon comes before the badge word, and `badgeIcon` stays decorative. Clear the label to compare.',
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

/** Two lists of the same items, in both layouts. */
const bothLayouts = (attributes = '') => `
  <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
    <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows">
      <lc-description-list [items]="items" layout="rows" [size]="size" ${attributes} />
    </lc-card>
    <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked">
      <lc-description-list [items]="items" layout="stacked" [size]="size" ${attributes} />
    </lc-card>
  </div>`;

/** Since 4.1: the facts of a project, most of them with an action. */
export const RowActions: Story = {
  name: 'Row Actions',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: {
    items: [
      { term: 'Project lead', value: 'Ben Ito', action: 'Change' },
      { term: 'Due', value: '18 Dec 2026', datetime: '2026-12-18', action: 'Move the date' },
      { term: 'Contact', value: 'Ida Falk', action: 'Email', actionIcon: 'mail', actionHref: 'mailto:ida.falk@example.com' },
      { term: 'Customer', value: 'Hotel Morgenbucht' },
    ],
    size: 'md',
  },
  parameters: {
    controls: { include: ['items', 'size', 'actionClick'] },
    docs: {
      description: {
        story:
          'Since 4.1: `action` puts a button at the end of a row, or a link with `actionHref`, with an optional `actionIcon`. Each is named by its label and its term, "Change: Project lead", so a list of actions stays clear in a screen reader; `actionAriaLabel` sets another name. A press emits `actionClick` with the item and the native event. The action is 44 px high to touch. That makes a row in `rows` 46 px high instead of 38 (27 in a small list) and a stacked row less than 1 px higher; a row without an action keeps its height. When the value and the action do not fit side by side, the action moves under the value.',
      },
    },
  },
  render: (args) => ({ props: args, template: bothLayouts('(actionClick)="actionClick($event)"') }),
};

/** Since 4.1: long German labels, which wrap under their value. */
export const RowActionsDe: Story = {
  name: 'Row Actions (DE)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: {
    items: [
      { term: 'Projektleitung', value: 'Ben Ito', action: 'Ändern' },
      { term: 'Benachrichtigungen', value: 'Per E-Mail, jeden Tag', action: 'Benachrichtigungen bearbeiten' },
      { term: 'Ansprechpartnerin', value: 'Ida Falk', action: 'E-Mail', actionIcon: 'mail', actionHref: 'mailto:ida.falk@example.com' },
      { term: 'Kunde', value: 'Hotel Morgenbucht' },
    ],
    size: 'md',
  },
  parameters: {
    lang: 'de',
    controls: { include: ['items', 'size', 'actionClick'] },
    docs: {
      description: {
        story:
          'Since 4.1: the actions with German labels. „Benachrichtigungen bearbeiten“ does not fit beside its value on a phone and stands under it: at the end of the row in `rows`, at the start in `stacked`. Nothing is cut at 320 px or with text at 200 %.',
      },
    },
  },
  render: (args) => ({ props: args, template: bothLayouts('(actionClick)="actionClick($event)"') }),
};

/** Since 4.1: roles and the people who hold them. */
export const RowAvatars: Story = {
  name: 'Row Avatars',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: {
    items: [
      { term: 'Project lead', value: 'Ben Ito', avatar: 'BI', avatarColor: 'member-2', action: 'Change' },
      { term: 'Landscape architect', value: 'Aylin Demir', avatar: 'AD', avatarColor: 'member-3' },
      { term: 'Gardener', value: 'Clara Bennett', avatar: '/sample/portrait.svg' },
      { term: 'Site manager', value: 'Not assigned yet', emphasis: 'muted', avatar: '', action: 'Assign' },
    ],
  },
  parameters: {
    controls: { include: ['items', 'actionClick'] },
    docs: {
      description: {
        story:
          'Since 4.1: `avatar` draws a person before the term: initials (in `avatarColor`), a picture, or the person sign for an empty string. It is decorative, because the value names the person. The term starts after it, so every row of a list gets one, or none does. 32 px, in a small list 24 px; `--lc-avatar-size` on the list sets a size of your own, and the terms move with it.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · md">
          <lc-description-list [items]="items" layout="rows" size="md" (actionClick)="actionClick($event)" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked · md">
          <lc-description-list [items]="items" layout="stacked" size="md" (actionClick)="actionClick($event)" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows · sm">
          <lc-description-list [items]="items" layout="rows" size="sm" (actionClick)="actionClick($event)" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked · sm">
          <lc-description-list [items]="items" layout="stacked" size="sm" (actionClick)="actionClick($event)" />
        </lc-card>
      </div>`,
  }),
};

/** Since 4.1: lines between the rows of a stacked list. */
export const StackedDividers: Story = {
  name: 'Stacked Dividers',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `separator` also draws in the `stacked` layout, once it is set: `line` a hairline, `divider` a dashed one, in the colour of every divider. The rows then have 12 px above and below (8 px in a small list), and the last one has no line. Left out, a stacked list has no lines, as before. The 2 px line of a `total` stands on the last line, and a `clickable` row keeps its rounded ground above the line.',
      },
    },
  },
  render: () => ({
    props: {
      facts: [
        { term: 'Customer', value: 'Hotel Morgenbucht' },
        { term: 'Contact', value: 'Ida Falk', action: 'Email', actionHref: 'mailto:ida.falk@example.com' },
        { term: 'Due', value: '18 Dec 2026', datetime: '2026-12-18' },
      ],
      invoices: [
        { term: 'INV-2026-0407', value: '€25,200.00' },
        { term: 'INV-2026-0410', value: '€29,400.00' },
        { term: 'Invoiced so far', value: '€54,600.00', total: true },
      ],
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="line · md">
          <lc-description-list [items]="facts" layout="stacked" separator="line" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="line · total">
          <lc-description-list [items]="invoices" layout="stacked" separator="line" totalAriaLabel="Sum" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="divider · sm">
          <lc-description-list [items]="facts" layout="stacked" size="sm" separator="divider" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="line · clickable">
          <lc-description-list [items]="invoices" layout="stacked" separator="line" totalAriaLabel="Sum" [clickable]="true" />
        </lc-card>
      </div>`,
  }),
};

/** Lists whose rows lead somewhere: links in both layouts, a small one, and clickable rows. */
const chevronLists = `
  <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
    <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows">
      <lc-description-list [items]="items" layout="rows" [showChevron]="showChevron" (actionClick)="actionClick($event)" />
    </lc-card>
    <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked">
      <lc-description-list [items]="items" layout="stacked" [showChevron]="showChevron" (actionClick)="actionClick($event)" />
    </lc-card>
    <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows, sm">
      <lc-description-list [items]="items" layout="rows" size="sm" [showChevron]="showChevron" (actionClick)="actionClick($event)" />
    </lc-card>
    <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows, clickable">
      <lc-description-list [items]="steps" layout="rows" [clickable]="true" [showChevron]="showChevron" (itemClick)="itemClick($event)" />
    </lc-card>
  </div>`;

/** Since 4.1: a chevron on every row that leads somewhere. */
export const ChevronRows: Story = {
  name: 'Chevron Rows',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: {
    items: [
      { term: 'Invoice', value: 'INV-2026-0410', href: '#invoice' },
      { term: 'Proposal', value: 'Morgenbucht roof garden, second version', href: '#proposal' },
      { term: 'Payment terms', value: '30 days' },
      { term: 'Contact', value: 'Ida Falk', href: '#contact', action: 'Email', actionHref: 'mailto:ida.falk@example.com' },
      { term: 'Planting plan', value: 'Second version', href: '#planting-plan', external: true },
    ],
    showChevron: true,
  },
  parameters: {
    controls: { include: ['items', 'showChevron', 'actionClick', 'itemClick'] },
    docs: {
      description: {
        story:
          'Since 4.1: with `showChevron` a row whose value is a link ends with a chevron and takes the press on its whole area, at least 44 px high; the focus ring goes round the row. The payment terms lead nowhere and get none, but their value ends on the same line as the others. An `external` link keeps its own icon and its own area. An `action` in a link row stays a target of its own. In a `clickable` list every row gets the chevron.',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      steps: [
        { term: 'Tasks', value: '2 of 4 done' },
        { term: 'Invoices', value: '€54,600.00' },
        { term: 'Documents', value: '12 files' },
      ],
    },
    template: chevronLists,
  }),
};

/** Since 4.1: the chevrons in a right-to-left page. */
export const ChevronRowsRtl: Story = {
  name: 'Chevron Rows (RTL)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: {
    items: [
      { term: 'الفاتورة', value: 'INV-2026-0410', href: '#invoice' },
      { term: 'العرض', value: 'حديقة السطح، الإصدار الثاني بعد الموعد في الموقع', href: '#proposal' },
      { term: 'شروط الدفع', value: '30 يوما' },
      { term: 'المسؤول', value: 'بن إيتو', href: '#lead', action: 'تغيير' },
    ],
    showChevron: true,
  },
  parameters: {
    lang: 'ar',
    controls: { include: ['items', 'showChevron', 'actionClick', 'itemClick'] },
    docs: {
      description: {
        story:
          'Since 4.1: under `dir="rtl"` the chevron stands at the left end of the row and points to the left, and an action stands before it. The avatars of the clickable list stand at the right, before their terms.',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      steps: [
        { term: 'المسؤول', value: 'بن إيتو', avatar: '' },
        { term: 'مدير الموقع', value: 'يوناس فيبر', avatar: '' },
      ],
    },
    template: `<div dir="rtl">${chevronLists}</div>`,
  }),
};

const euro = (value: unknown) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(Number(value));

/** Since 4.1: the total of a list and the sum row of a table look the same. */
export const TotalBesideATable: Story = {
  name: 'Total Beside A Table',
  decorators: [moduleMetadata({ imports: [CardComponent, TableComponent] })],
  parameters: {
    lang: 'de',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: the `total` of a list and the `footerRow` of `lc-table` look the same: a 2 px line in the mark colour above, the selected ground from one side of the card to the other, semibold text with tabular figures and no line below. The texts of the total stay in line with the rows above it. Both cards show the budgets of five projects and their sum.',
      },
    },
  },
  render: () => ({
    props: {
      items: [
        { term: 'Dachgarten Morgenbucht', value: '84.000,00 €' },
        { term: 'Innenhof Ostkai', value: '46.500,00 €' },
        { term: 'Lesegarten Talbrück', value: '31.200,00 €' },
        { term: 'Gründach Halmgrund', value: '128.000,00 €' },
        { term: 'Terrasse Rotkessel', value: '18.900,00 €' },
        { term: 'Budget gesamt', value: '308.600,00 €', total: true },
      ],
      columns: [
        { key: 'project', label: 'Projekt' },
        { key: 'budget', label: 'Budget', align: 'end', formatter: euro },
      ],
      projects: [
        { project: 'Dachgarten Morgenbucht', budget: 84000 },
        { project: 'Innenhof Ostkai', budget: 46500 },
        { project: 'Lesegarten Talbrück', budget: 31200 },
        { project: 'Gründach Halmgrund', budget: 128000 },
        { project: 'Terrasse Rotkessel', budget: 18900 },
      ],
      sum: { project: 'Budget gesamt', budget: 308600 },
    },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; align-items: start; max-width: 900px;">
        <div>
          <lc-card variant="outlined" title="Budgets als Liste">
            <lc-description-list [items]="items" />
          </lc-card>
        </div>
        <div>
          <lc-card variant="outlined" title="Budgets als Tabelle">
            <lc-table idKey="project" [columns]="columns" [data]="projects" [footerRow]="sum" caption="Budgets der Projekte" [showCaption]="false" />
          </lc-card>
        </div>
      </div>`,
  }),
};

/** Since 4.1: a list with a total in a component of your own, without and with `flush`. */
export const TotalInYourOwnComponent: Story = {
  name: 'Total In Your Own Component',
  decorators: [moduleMetadata({ imports: [CardComponent, ProjectBudgetsComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: directly in the body of a card, a drawer, a modal or a popover the ground of a `total` runs to the side edges by itself. In a component of your own it stands out 8 px on both sides of the text, so lists beside each other do not meet. Set `flush` when the component has the whole width of the card: the ground then runs to the side edges here too. The texts keep their place.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; align-items: start; max-width: 900px;">
        <lc-card variant="outlined" title="Without flush">
          <lc-story-project-budgets />
        </lc-card>
        <lc-card variant="outlined" title="With flush">
          <lc-story-project-budgets [flush]="true" />
        </lc-card>
      </div>`,
  }),
};

/** Since 4.2: a total that ends its card or its popover, also in a component of your own (`flushEnd`). */
export const TotalEndsItsCard: Story = {
  name: 'Total Ends Its Card',
  decorators: [moduleMetadata({ imports: [ButtonComponent, CardComponent, PopoverComponent, ProjectBudgetsComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: with `flushEnd` a list in a component of your own ends its card as a list directly in the body does: the ground of the `total` runs to the side edges and to the lower edge and closes the corners. The element around the list is the last one in the body and has no padding. A card that is higher than its content (beside the invoices) keeps its own corners, and the total stays below the last row. In a popover it is the same. With a footer below, `flushEnd` does only what `flush` does.',
      },
    },
  },
  render: () => ({
    props: {
      budgets: [
        { term: 'Morgenbucht roof garden', value: '€84,000.00' },
        { term: 'Ostkai courtyard', value: '€46,500.00' },
        { term: 'Budget total', value: '€130,500.00', total: true },
      ],
      invoices: [
        { term: 'INV-2026-0398', value: '€8,120.00' },
        { term: 'INV-2026-0401', value: '€12,480.00' },
        { term: 'INV-2026-0407', value: '€25,200.00' },
        { term: 'INV-2026-0410', value: '€29,400.00' },
        { term: 'INV-2026-0412', value: '€4,860.00' },
        { term: 'INV-2026-0415', value: '€16,300.00' },
        { term: 'INV-2026-0419', value: '€9,750.00' },
        { term: 'Invoiced so far', value: '€106,110.00', total: true },
      ],
    },
    template: `
      <div style="display: grid; gap: 16px; max-width: 900px;">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; align-items: start;">
          <lc-card variant="outlined" title="In the body of the card">
            <lc-description-list [items]="budgets" />
          </lc-card>
          <div style="min-block-size: 14rem;">
            <lc-popover position="bottom" align="start">
              <lc-button popover-trigger variant="outline">Budgets of two projects</lc-button>
              <div popover-content><div style="inline-size: 17rem;"><lc-description-list [items]="budgets" [flushEnd]="true" /></div></div>
            </lc-popover>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
          <lc-card variant="outlined" title="In a component of your own">
            <lc-story-project-budgets [flushEnd]="true" />
          </lc-card>
          <lc-card variant="outlined" title="Invoices">
            <lc-description-list [items]="invoices" />
          </lc-card>
        </div>
      </div>`,
  }),
  play: ({ canvasElement }) => {
    canvasElement.querySelector<HTMLElement>('[popover-trigger] button')?.click();
  },
};

/** Since 4.1: a total whose row leads somewhere, as the others. */
export const ClickableTotal: Story = {
  name: 'Clickable Total',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: {
    items: [
      { term: 'INV-2026-0407', value: '€25,200.00' },
      { term: 'INV-2026-0410', value: '€29,400.00' },
      { term: 'Invoiced so far', value: '€54,600.00', total: true },
    ],
    showChevron: true,
  },
  parameters: {
    controls: { include: ['items', 'showChevron', 'itemClick'] },
    docs: {
      description: {
        story:
          'Since 4.1: in a `clickable` list the total can be pressed like the other rows. It keeps its ground on hover, as the total row of a table does. Its focus ring stands inside the ground in a card, and around the row on the page. With `showChevron` its chevron stands in line with those of the rows above.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; align-items: start;">
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows">
          <lc-description-list [items]="items" layout="rows" [clickable]="true" [showChevron]="showChevron" (itemClick)="itemClick($event)" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="stacked">
          <lc-description-list [items]="items" layout="stacked" [clickable]="true" [showChevron]="showChevron" (itemClick)="itemClick($event)" />
        </lc-card>
        <lc-card variant="outlined" borderRadius="xl" padding="lg" title="rows, sm">
          <lc-description-list [items]="items" layout="rows" size="sm" [clickable]="true" [showChevron]="showChevron" (itemClick)="itemClick($event)" />
        </lc-card>
        <section>
          <h3 style="margin: 0 0 12px; font-size: 16px; color: var(--lc-ink);">rows, on the page</h3>
          <lc-description-list [items]="items" layout="rows" [clickable]="true" [showChevron]="showChevron" (itemClick)="itemClick($event)" />
        </section>
      </div>`,
  }),
};

/** Since 4.2: an amount and its change on one line in half a card. */
export const ValueNowrapDe: Story = {
  name: 'Value Nowrap (DE)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  args: {
    items: [
      { term: 'Pflegeverträge und Winterdienst', value: '14.800,00 € · +12,4 %' },
      { term: 'Pflanzen, Erde und Substrat', value: '38.400,00 € · −3,1 %' },
      { term: 'Fuhrpark und Geräte', value: '9.250,00 € · +0,8 %' },
      { term: 'Verglichen mit dem Zeitraum', value: '01.10.2026 – 31.10.2026' },
      { term: 'Bericht', value: 'kostenvergleich-oktober-2026.pdf' },
    ],
    valueNowrap: true,
  },
  parameters: {
    lang: 'de',
    controls: { include: ['items', 'valueNowrap'] },
    docs: {
      description: {
        story:
          'Since 4.2: the same list twice. On the left the row is shared, so an amount can break before its change. On the right `valueNowrap` keeps every value on one line and the term wraps. Where the two do not fit beside each other, the value stands on its own line at the end of the row. A value that is wider than the whole row still breaks, so nothing is cut at 320 px or with text at 200 %.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 16px; align-items: start; max-width: 640px;">
        <lc-card variant="outlined" title="Geteilte Zeile">
          <lc-description-list [items]="items" />
        </lc-card>
        <lc-card variant="outlined" title="Wert in einer Zeile">
          <lc-description-list [items]="items" [valueNowrap]="valueNowrap" />
        </lc-card>
      </div>`,
  }),
};
