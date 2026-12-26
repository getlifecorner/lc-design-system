import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { expect, userEvent, waitFor } from 'storybook/test';
import { TimelineComponent, type TimelineItem } from './timeline.component';
import { ButtonComponent } from '../button/button.component';
import {
  TimelineContentDirective,
  TimelineMetaDirective,
} from './timeline-templates.directive';
import { CodeBlockComponent } from '../code-block/code-block.component';

const meta: Meta<TimelineComponent> = {
  title: 'Data Display/Timeline',
  component: TimelineComponent,
  decorators: [
    moduleMetadata({
      imports: [TimelineContentDirective, TimelineMetaDirective, CodeBlockComponent],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component: `
Chronological event display for activity feeds, changelogs, and process tracking.

Use for dated entries of a history; the stages of one flow, each with a status, are \`lc-pipeline\`.

**Key Features:**
- Vertical and horizontal orientations
- Color-coded dots or icons per event
- Marker tone per entry (\`tone\`: success, danger for a failed step, neutral for a pending one);
  \`running\` (since 4.0) pulses the marker (respects \`prefers-reduced-motion\`)
- Composable header line: title + mono suffix (\`titleMono\`) + badge
  (\`badge\`/\`badgeTone\`) + right-aligned meta (\`meta\`, or the \`lcTimelineMeta\`
  template for live values the app ticks itself)
- Free content per entry below the header via \`lcTimelineContent\`
  (code blocks, prose, collapsible text, diffs)
- Optional description and timestamp
- Compact mode for dense layouts
- Since 3.46: a horizontal timeline that is wider than its box (and not \`selectable\`) becomes a tab stop
  named \`regionLabel\` that the arrow keys scroll, with the kit's focus ring; titles centre over their
  markers (see *Horizontal, German*)
- Since 3.60: \`focusItem(idOrIndex)\` moves the focus to an item's title (\`tabindex="-1"\`) or, in a
  \`selectable\` timeline, its button after the next render, e.g. after „Mehr anzeigen“ (see
  *Focus Item After Show More*)
        `,
      },
    },
  },
  argTypes: {
    orientation: { control: 'select', options: ['vertical', 'horizontal'], description: 'Layout orientation.', table: { defaultValue: { summary: 'vertical' } } },
    compact: { control: 'boolean', description: 'Compact mode reduces spacing.', table: { defaultValue: { summary: 'false' } } },
    headingLevel: {
      control: 'select',
      options: [undefined, 2, 3, 4, 5, 6],
      description:
        'Since 3.3: heading level of the item titles (`h2`–`h6`) for heading navigation; unset = paragraph (since 3.2). The timeline is an `<ol>`; an item’s `datetime` (ISO 8601) goes on its `<time datetime>`.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    selectable: {
      control: 'boolean',
      description:
        'Since 3.45: items become buttons over the whole entry. One tab stop (the selected item, else the first); the arrow keys, Home and End move, Enter, Space or a click emit `itemClick` and set `selectedId` (`aria-current="true"`). An item with `title: \'\'` renders no title element; name it with `ariaLabel`. Off: the DOM is as before.',
      table: { defaultValue: { summary: 'false' } },
    },
    selectedId: {
      control: 'text',
      description: 'Since 3.45: `id` of the selected item in a `selectable` timeline (two-way); `null` = none.',
      table: { defaultValue: { summary: 'null' } },
    },
    itemClick: {
      action: 'itemClick',
      description: 'Since 3.45: `{ item, index }` when an item of a `selectable` timeline is activated.',
      table: { defaultValue: { summary: '—' } },
    },
    regionLabel: {
      control: 'text',
      description:
        'Since 3.46 (WCAG 2.1.1): accessible name of the list while a horizontal timeline without `selectable` is wider than its box. The list then becomes a tab stop with this name, the arrow keys scroll it, and it shows the kit\'s focus ring. Set a short, localised name that is unique on the page („Zeitleiste“). `\'\'` omits the name. Not used otherwise.',
      table: { defaultValue: { summary: "'Timeline'" } },
    },
  },
};

export default meta;
type Story = StoryObj<TimelineComponent>;

const sampleItems = [
  { title: 'Invoice sent', description: 'INV-2026-0408 over €38,400.00 to Halmgrund Housing.', timestamp: '12 Oct 2026', tone: 'primary' as const },
  { title: 'Invoice overdue', timestamp: '11 Nov 2026', tone: 'danger' as const },
  { title: 'Waterproofing inspected', description: 'By Emil Sandoval, on site.', timestamp: '12 Nov 2026', tone: 'success' as const, icon: 'check' },
  { title: 'Crane not booked yet', description: 'It is needed on Monday, 23 November.', timestamp: '17 Nov 2026', tone: 'warning' as const, icon: 'exclamation-triangle' },
  { title: 'Substrate delivery', description: 'Between 10:00 and 12:00.', timestamp: '24 Nov 2026', tone: 'neutral' as const, icon: 'calendar' },
];

export const Default: Story = {
  args: { items: sampleItems, orientation: 'vertical', compact: false },
};

export const Compact: Story = {
  args: { items: sampleItems, orientation: 'vertical', compact: true },
};

export const Horizontal: Story = {
  args: {
    items: [
      { title: 'Step 1', description: 'Kickoff', tone: 'success' as const },
      { title: 'Step 2', description: 'Development', tone: 'success' as const },
      { title: 'Step 3', description: 'Testing', tone: 'primary' as const },
      { title: 'Step 4', description: 'Release', tone: 'neutral' as const },
    ],
    orientation: 'horizontal',
  },
};

export const MinimalItems: Story = {
  args: {
    items: [
      { title: 'Login', timestamp: '09:15' },
      { title: 'File uploaded', timestamp: '09:22' },
      { title: 'Logout', timestamp: '10:01' },
    ],
  },
};

export const EntryTones: Story = {
  parameters: { lang: 'de' },
  name: 'Entry Tones',
  args: {
    items: [
      { title: 'Vorbereitung', tone: 'success' as const, icon: 'check', meta: '1,2 s' },
      { title: 'Verarbeitung', tone: 'success' as const, icon: 'check', meta: '8 s' },
      { title: 'Prüfung', tone: 'primary' as const, running: true, meta: 'läuft' },
      { title: 'Zusammenfassung', tone: 'neutral' as const },
      { title: 'Veröffentlichung', tone: 'danger' as const, icon: 'x-mark', badge: 'Fehlgeschlagen', badgeTone: 'danger' as const },
    ],
  },
};

/**
 * Step transcript of an automated run: composable header line (title + mono
 * tool id + badge + right-aligned meta), a failed step with its command line
 * as free content, and a running step with a live meta slot.
 */
export const Transcript: Story = {
  parameters: { lang: 'de' },
  render: () => ({
    props: {
      items: [
        {
          id: 'step-1',
          title: 'Abhängigkeiten installieren',
          titleMono: 'setup_env',
          tone: 'success' as const,
          icon: 'check',
          meta: '14 s',
          description: 'Alle Pakete aus dem Lockfile aufgelöst.',
        },
        {
          id: 'step-2',
          title: 'Tests ausführen',
          titleMono: 'gate_test',
          tone: 'danger' as const,
          icon: 'x-mark',
          badge: 'Fehlgeschlagen',
          badgeTone: 'danger' as const,
          meta: '41 s',
          description: '2 von 118 Tests schlagen fehl.',
          command: 'npm test -- --ci --runInBand',
        },
        {
          id: 'step-3',
          title: 'Bericht erstellen',
          titleMono: 'build_report',
          tone: 'primary' as const,
          running: true,
        },
        {
          id: 'step-4',
          title: 'Ergebnis veröffentlichen',
          titleMono: 'publish',
          tone: 'neutral' as const,
        },
      ],
    },
    template: `
      <lc-timeline [items]="items" [compact]="true">
        <ng-template lcTimelineMeta let-item>
          @if (item.running) {
            läuft seit 42 s
          } @else if (item.meta) {
            {{ item.meta }}
          }
        </ng-template>
        <ng-template lcTimelineContent let-item>
          @if (item.command) {
            <lc-code-block [code]="item.command" language="bash" [showLineNumbers]="false" />
          }
        </ng-template>
      </lc-timeline>
    `,
  }),
};

/** Since 3.3: an ordered list with headed events and machine-readable times. */
export const HeadingsAndTimes: Story = {
  parameters: { lang: 'de' },
  name: 'Headings and times (since 3.3)',
  args: {
    headingLevel: 3,
    items: [
      { title: 'Aylin Demir ist beigetreten', timestamp: 'heute 18:05', datetime: '2026-10-12T18:05:00+02:00', tone: 'success' as const },
      { title: 'Einladung verschickt', timestamp: 'gestern, 20:30', datetime: '2026-10-11T20:30:00+02:00', tone: 'primary' as const },
    ],
  },
};

/**
 * Since 3.45: a history the user picks entries from. German, with a long
 * compound title and one untitled entry named by `ariaLabel`.
 */
export const Selectable: Story = {
  parameters: { lang: 'de' },
  args: {
    selectable: true,
    selectedId: 'h-2',
    orientation: 'vertical',
    compact: false,
    headingLevel: 3,
    items: [
      { id: 'h-1', title: 'Antrag eingereicht', description: 'Von Aylin Demir über das Kundenportal.', timestamp: '09:12', datetime: '2026-11-17T09:12:00+01:00', tone: 'primary' as const },
      { id: 'h-2', title: 'Leistungsverrechnungsschlüssel geändert', description: 'Kostenstelle 4711 von 30 % auf 45 % angehoben.', timestamp: '10:40', datetime: '2026-11-17T10:40:00+01:00', tone: 'success' as const, icon: 'check' },
      { id: 'h-3', title: '', ariaLabel: 'Automatische Prüfung', description: 'Keine Auffälligkeiten gefunden.', timestamp: '11:05', datetime: '2026-11-17T11:05:00+01:00', tone: 'neutral' as const },
      { id: 'h-4', title: 'Freigabe angefordert', timestamp: '14:30', datetime: '2026-11-17T14:30:00+01:00', tone: 'warning' as const },
    ],
  },
};

const selectableItemsEn = [
  { id: 's-1', title: 'Request submitted', description: 'By Aylin Demir via the portal.', timestamp: '09:12' },
  { id: 's-2', title: 'Allocation key changed', description: 'Cost centre 4711 from 30 % to 45 %.', timestamp: '10:40', tone: 'success' as const },
  { id: 's-3', title: 'Approval requested', timestamp: '14:30', tone: 'warning' as const },
];

/** Since 3.45: a compact selectable timeline (the box still ≥ 44 px). */
export const SelectableCompact: Story = {
  name: 'Selectable Compact',
  args: { selectable: true, selectedId: 's-2', orientation: 'vertical', compact: true, items: selectableItemsEn },
};

/** Since 3.45: a horizontal selectable timeline; the selected bar sits at the block end. */
export const SelectableHorizontal: Story = {
  name: 'Selectable Horizontal',
  args: { selectable: true, selectedId: 's-2', orientation: 'horizontal', compact: false, items: selectableItemsEn },
};

/**
 * Since 3.46 (WCAG 2.1.1): a German horizontal timeline. At 360 px it overflows
 * and is a named tab stop (focused here); from 1024 px it fits and adds
 * nothing.
 */
export const HorizontalGerman: Story = {
  name: 'Horizontal, German',
  args: {
    orientation: 'horizontal',
    regionLabel: 'Zeitleiste',
    items: [
      { title: 'Antrag', description: 'Eingereicht', tone: 'success' as const },
      { title: 'Prüfung', description: 'Fachbereich', tone: 'success' as const },
      { title: 'Freigabe', description: 'Controlling', tone: 'primary' as const },
      { title: 'Auszahlung', description: 'Buchhaltung', tone: 'neutral' as const },
    ],
  },
  parameters: {
    // Only what the render binds.
    controls: { include: ['items', 'orientation', 'regionLabel'] },
    docs: {
      description: {
        story:
          'Since 3.46 (WCAG 2.1.1): four items of at least 128 px need 512 px. At 360 px the list is 328 px wide, so it scrolls: it becomes a tab stop named „Zeitleiste“ (`regionLabel`), keeps its list role („Zeitleiste, Liste, 4 Einträge“), the arrow keys scroll it, and it shows a 2 px focus ring 2 px outside (Highlight in forced colours). The story focuses it. From 1024 px the items fit: no tab stop, no name, no ring. A ResizeObserver keeps this live when the box or the items change size; prerendered HTML has neither. Titles centre over their markers.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de">
        <lc-timeline [items]="items" [orientation]="orientation" [regionLabel]="regionLabel" />
      </div>
    `,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    // The overflow is measured after the first render: wait up to 1 s for the tab stop.
    for (let waited = 0; waited < 1000; waited += 50) {
      const list = canvasElement.querySelector<HTMLElement>('ol[tabindex="0"]');
      if (list) {
        list.focus({ preventScroll: true });
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  },
};


/** Since 3.60: the history of a rule. */
const RULE_HISTORY: TimelineItem[] = [
  { id: 'r-1', title: 'Regel „Pflege“ angelegt', description: 'Von Aylin Demir.', timestamp: '1. Dezember 2026', datetime: '2026-12-01' },
  { id: 'r-2', title: 'Betrag angepasst', description: 'Von 1.150,00 € auf 1.180,00 €.', timestamp: '3. Dezember 2026', datetime: '2026-12-03' },
  { id: 'r-3', title: 'Projekt geändert', description: 'Innenhof Ostkai statt Terrasse Rotkessel.', timestamp: '5. Dezember 2026', datetime: '2026-12-05' },
  { id: 'r-4', title: 'Regel pausiert', timestamp: '7. Dezember 2026', datetime: '2026-12-07' },
  { id: 'r-5', title: 'Regel fortgesetzt', timestamp: '8. Dezember 2026', datetime: '2026-12-08' },
  { id: 'r-6', title: 'Kategorie „Material“ gesetzt', timestamp: '10. Dezember 2026', datetime: '2026-12-10' },
];

/**
 * Since 3.60: „Mehr anzeigen“ appends three entries and moves the focus to the
 * first new entry's title with `focusItem()`.
 */
@Component({
  selector: 'lc-timeline-show-more-demo',
  standalone: true,
  imports: [TimelineComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" style="display: flex; flex-direction: column; align-items: flex-start; gap: 16px; max-width: 480px;">
      <lc-timeline [items]="shown()" [headingLevel]="3" />
      @if (shown().length < all.length) {
        <lc-button variant="outline" (clicked)="showMore()">Mehr anzeigen</lc-button>
      }
    </div>
  `,
})
class TimelineShowMoreDemoComponent {
  private readonly timeline = viewChild.required(TimelineComponent);
  protected readonly all = RULE_HISTORY;
  protected readonly shown = signal(RULE_HISTORY.slice(0, 3));

  protected showMore(): void {
    const next = this.all.slice(this.shown().length, this.shown().length + 3);
    this.shown.update((list) => [...list, ...next]);
    // The button disappears with this render: focus the first new entry's title.
    this.timeline().focusItem(next[0].id as string);
  }
}

const FOCUS_ITEM_SNIPPET = `readonly timeline = viewChild.required(TimelineComponent);

showMore(): void {
  const next = this.all.slice(this.shown().length, this.shown().length + 3);
  this.shown.update((list) => [...list, ...next]);
  // After the next render: the title gets tabindex="-1" and the focus.
  this.timeline().focusItem(next[0].id);
}`;

export const FocusItemAfterShowMore: Story = {
  name: 'Focus Item After Show More',
  decorators: [moduleMetadata({ imports: [TimelineShowMoreDemoComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Since 3.60: „Mehr anzeigen“ appends three entries; the page calls `focusItem(id)` right after changing `items`, and after the next render the first new entry's title (`h3` here, `headingLevel` 3) gets `tabindex=\"-1\"` and the focus (WCAG 2.4.3): no own Tab stop, read with its heading level, the 2 px `--lc-mark` ring after a keyboard action. A number is an index; in a `selectable` timeline the item's button gets the focus and the Tab stop. An unknown id, an index out of range or an untitled plain item: nothing happens. The story presses „Mehr anzeigen“ with the keyboard on load.",
      },
      source: { code: FOCUS_ITEM_SNIPPET, language: 'typescript' },
    },
  },
  render: () => ({ template: `<lc-timeline-show-more-demo />` }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const button = await waitFor(() => {
      const b = canvasElement.querySelector<HTMLButtonElement>('lc-button button');
      expect(b).not.toBeNull();
      return b as HTMLButtonElement;
    });
    button.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => {
      const active = canvasElement.ownerDocument.activeElement as HTMLElement | null;
      expect(active?.tagName).toBe('H3');
      expect(active?.textContent?.trim()).toBe('Regel pausiert');
      expect(active?.getAttribute('tabindex')).toBe('-1');
    });
  },
};
