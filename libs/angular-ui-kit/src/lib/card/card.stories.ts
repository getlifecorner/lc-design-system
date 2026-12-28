import type { Meta, StoryObj } from '@storybook/angular';
import { applicationConfig, moduleMetadata } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, inject, input, signal, viewChild, viewChildren } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';
import { expect, userEvent, waitFor } from 'storybook/test';
import { provideSurface } from '@lifecorner/angular-ui-kit/card';
import { CardComponent } from './card.component';
import { IconComponent } from '../icon/icon.component';
import { BadgeComponent } from '../badge/badge.component';
import { DescriptionListComponent } from '../description-list/description-list.component';
import { ButtonComponent } from '../button/button.component';
import { SearchInputComponent } from '../search-input/search-input.component';
import { ContainerComponent } from '../container/container.component';
import { PageHeaderComponent } from '../page-header/page-header.component';
import { TypographyComponent } from '../typography/typography.component';
import { SelectComponent } from '../select/select.component';
import { ProgressRingComponent } from '../progress-ring/progress-ring.component';
import { ChatComponent, type ChatMessage } from '../chat/chat.component';
import { DiffViewerComponent } from '../diff-viewer/diff-viewer.component';
import { GanttChartComponent, type GanttTask } from '../gantt-chart/gantt-chart.component';
import { ListComponent, type ListItem } from '../list/list.component';
import { LogViewerComponent, type LogLine } from '../log-viewer/log-viewer.component';
import { TableComponent, type TableColumn } from '../table/table.component';
import { TreeViewComponent, type TreeNode } from '../tree-view/tree-view.component';
import { IconTileComponent } from '../icon-tile/icon-tile.component';

/** Since 3.60: sample quotas. */
const QUOTAS = [
  { name: 'Belege', used: 2, of: 5 },
  { name: 'Projekte', used: 3, of: 5 },
  { name: 'Kunden', used: 4, of: 5 },
];

/**
 * Since 3.60: untitled clickable quota cards; one opens its receipt, „Beleg
 * schließen“ closes it and `focusTitle()` returns focus to that card (the card
 * is the button, so it is focused itself).
 */
@Component({
  selector: 'lc-card-quota-focus-demo',
  standalone: true,
  imports: [CardComponent, ButtonComponent, ProgressRingComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" style="display: flex; flex-direction: column; gap: 16px; max-width: 720px;">
      <h2 style="margin: 0; font-size: var(--lc-font-size-lg); color: var(--lc-ink);">Kontingente</h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: 16px;">
        @for (quota of quotas; track quota.name; let i = $index) {
          <lc-card variant="outlined" [clickable]="true" [ariaLabel]="label(quota) + ', Beleg öffnen'" (clicked)="open(i)">
            <div style="display: flex; align-items: center; gap: 12px;">
              <lc-progress-ring [value]="(quota.used / quota.of) * 100" size="sm" [showValue]="false" [ariaLabel]="quota.name" />
              <p style="margin: 0; color: var(--lc-ink);">{{ label(quota) }}</p>
            </div>
          </lc-card>
        }
      </div>
      @if (openIndex() !== null) {
        <section aria-label="Beleg" style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 16px; border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-control); background: var(--lc-surface);">
          <p style="margin: 0; flex: 1 1 12rem; color: var(--lc-ink);">Beleg zu {{ quotas[openIndex()!].name }}: {{ quotas[openIndex()!].used }} von {{ quotas[openIndex()!].of }} genutzt.</p>
          <lc-button #closeButton variant="outline" (clicked)="close()">Beleg schließen</lc-button>
        </section>
      }
    </div>
  `,
})
class CardQuotaFocusDemoComponent {
  private readonly cards = viewChildren(CardComponent);
  private readonly closeButton = viewChild('closeButton', { read: ElementRef });
  private readonly injector = inject(Injector);
  protected readonly quotas = QUOTAS;
  protected readonly openIndex = signal<number | null>(null);

  protected label(quota: (typeof QUOTAS)[number]): string {
    return `${quota.name}: ${quota.used} von ${quota.of}`;
  }

  protected open(index: number): void {
    this.openIndex.set(index);
    afterNextRender(() => (this.closeButton()?.nativeElement as HTMLElement | undefined)?.querySelector('button')?.focus(), { injector: this.injector });
  }

  protected close(): void {
    const index = this.openIndex();
    this.openIndex.set(null);
    // The close button is gone after this render: focus returns to the quota's card.
    if (index !== null) afterNextRender(() => this.cards()[index]?.focusTitle(), { injector: this.injector });
  }
}

/** The two states of the monthly snapshot card. */
const SNAPSHOT_STATES = [
  {
    title: 'Projektstand Oktober 2026',
    subtitle: 'Fassung 1 · alle Prüfungen bestanden',
    body: 'Nach der Freigabe ist die Fassung schreibgeschützt.',
    action: 'Freigeben',
  },
  {
    title: 'Projektstand Oktober 2026 freigegeben',
    subtitle: 'Fassung 1 · schreibgeschützt',
    body: 'Änderungen brauchen eine neue Fassung.',
    action: 'Neue Fassung anlegen',
  },
];

/**
 * Since 3.54: the action replaces the card's content, so the button that had
 * focus is gone; the page moves focus to the new title.
 */
@Component({
  selector: 'lc-card-focus-demo',
  standalone: true,
  imports: [CardComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" style="max-width: 480px;">
      <lc-card variant="outlined" [headingLevel]="2" [title]="current().title" [subtitle]="current().subtitle">
        <p style="margin: 0;">{{ current().body }}</p>
        <div card-footer>
          @if (step() === 0) {
            <lc-button variant="outline" (clicked)="next()">{{ current().action }}</lc-button>
          } @else {
            <lc-button variant="outline" (clicked)="next()">{{ current().action }}</lc-button>
          }
        </div>
      </lc-card>
    </div>
  `,
})
class CardFocusDemoComponent {
  private readonly card = viewChild.required(CardComponent);
  private readonly injector = inject(Injector);
  protected readonly step = signal(0);
  protected readonly current = computed(() => SNAPSHOT_STATES[this.step()]);

  protected next(): void {
    this.step.update((s) => (s + 1) % SNAPSHOT_STATES.length);
    // The used button is gone after this render: focus the new title.
    afterNextRender(() => this.card().focusTitle(), { injector: this.injector });
  }
}

const FOCUS_TITLE_SNIPPET = `import { ChangeDetectionStrategy, Component, Injector, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';

@Component({
  selector: 'app-projektstand-card',
  imports: [CardComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <lc-card variant="outlined" [headingLevel]="2"
             [title]="released() ? 'Projektstand Oktober 2026 freigegeben' : 'Projektstand Oktober 2026'">
      ...
      <div card-footer>
        @if (released()) {
          <lc-button variant="outline" (clicked)="newVersion()">Neue Fassung anlegen</lc-button>
        } @else {
          <lc-button variant="outline" (clicked)="release()">Freigeben</lc-button>
        }
      </div>
    </lc-card>
  \`,
})
export class ProjektstandCard {
  private readonly card = viewChild.required(CardComponent);
  private readonly injector = inject(Injector);
  protected readonly released = signal(false);

  protected release(): void {
    this.released.set(true); // the new content replaces the card's button
    afterNextRender(() => this.card().focusTitle(), { injector: this.injector });
  }

  protected newVersion(): void {
    // the next state, then focusTitle() the same way
  }
}`;

// `lc-button` and `a[lcButton]` come from the preview's global imports.
const meta: Meta<CardComponent> = {
  title: 'Components/Card',
  component: CardComponent,
  decorators: [moduleMetadata({ imports: [IconComponent, BadgeComponent, DescriptionListComponent] })],
  parameters: {
    docs: {
      description: {
        component: `
The Card component groups related content with visual hierarchy.

Use for a group of content with a header, actions or a link for the whole card; a short example note with a chip is lc-note.
Use it for content sections, dashboard widgets, and list items.

**Key Features:**
- 3 variants: outlined (the hairline surface), flat (no border) and muted (the "coming soon" tile on the sunken ground, never clickable)
- Since 3.3: \`borderRadius="xl"\` — with \`outlined\` the content card on a tinted page
- Since 3.3: \`headingLevel\` (2–6) for the built-in title
- Configurable padding and border radius
- Structured header: title + badge + right-side action slot
- Subtitle/description below title
- Clickable mode with hover effects
- Content projection for headers, body, and footers
- Link mode (since 3.24): \`href\` (plain URL) or \`route\` (+ \`queryParams\`, through the
  Angular router) make the whole card a real link — click, Enter, middle click,
  "open in new tab", "copy link". The built-in title becomes \`<a>\` inside its
  heading (\`headingLevel\`), so screen readers list the heading and the link.
  Look, hover, press, focus ring and \`selected\` are those of \`clickable\`;
  \`clicked\` is not emitted (the link navigates once, by itself). Controls
  projected into a link card stay clickable above the link. \`muted\` never links.
- Since 3.54: \`focusTitle()\` moves focus to the title's heading (\`tabindex="-1"\`, no Tab stop)
  after an action replaced the card's content (WCAG 2.4.3); see *Focus Title After Action*
- Since 4.1: a component of your own around the card takes \`providers: [provideSurface()]\`
  (\`import { CardComponent, provideSurface } from '@lifecorner/angular-ui-kit/card'\`), so that a list, a table
  or a chart projected through it draws no second frame; see *In A Wrapper*

**Header Structure:**
- \`title\` — Main heading
- \`badge\` + \`badgeTone\` — Count/label pill next to title  
- \`[card-header-start]\` — A small picture before the title, such as an \`lc-icon-tile\` (since 4.1). It stands
  where the built-in \`icon\` stands and replaces it. In a collapsible or a link card it belongs to the click area;
  a button or link in it stays clickable. Shows only with \`title\`
- \`[card-header-action]\` — Projected content on the right (buttons, links)
- \`subtitle\` — Description text below title; its size is the hook \`--lc-card-subtitle-font-size\`
  (since 3.53, default \`.8125rem\`; \`var(--lc-font-size-xs)\` for the 12 px scale step, see *Subtitle Size Hook*)
        `,
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['outlined', 'flat', 'muted'],
      description:
        'Visual style of the card: `outlined` has a hairline border, `flat` has no border, `muted` is the "coming soon" tile (`--lc-sunken` ground, the same hairline, secondary ink, its own icons in `--lc-ink-3`; since 4.1 an icon tile, a button or a badge in it keeps its colours), never clickable: `clickable` and `selected` are ignored.',
      table: { defaultValue: { summary: 'outlined' } },
    },
    padding: {
      control: 'select',
      options: ['none', 'xs', 'sm', 'md', 'lg'],
      description: 'Internal padding. Below 481 px viewport width the padding doesn\'t grow with the text size (since 3.60.1)',
      table: { defaultValue: { summary: 'md' } },
    },
    borderRadius: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg', 'xl', 'full'],
      description: 'Corner rounding. Since 3.3: `xl` is the card corner (the content card, with `variant="outlined"`).',
      table: { defaultValue: { summary: 'md' } },
    },
    headingLevel: {
      control: 'select',
      options: [2, 3, 4, 5, 6],
      description: 'Since 3.3: heading level of the built-in `title` (`h2`–`h6`). Semantics only, the look stays the same.',
      table: { defaultValue: { summary: '3' } },
    },
    clickable: {
      control: 'boolean',
      description: 'Adds hover effects and pointer cursor (ignored by `muted`; no effect on a link card, `href`/`route`)',
      table: { defaultValue: { summary: 'false' } },
    },
    selected: { control: 'boolean', description: 'Highlight as selected (when clickable)', table: { defaultValue: { summary: 'false' } } },
    highlighted: {
      control: 'boolean',
      description:
        'Draws the border in the accent colour, for the one card of a page that asks for something (since 4.1). Only the border changes: it is not `selected`, so there is no tint and nothing is announced. Ignored on `variant="muted"`.',
      table: { defaultValue: { summary: 'false' } },
    },
    badge: { description: 'Badge text/count shown next to the title', table: { defaultValue: { summary: 'undefined' } } },
    badgeTone: {
      control: 'select',
      options: ['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'pending'],
      description: 'Tone of the badge',
      table: { defaultValue: { summary: 'neutral' } },
    },
    icon: {
      description: 'Optional leading icon (Tabler name) shown as a tile before the title. For another picture use the slot `[card-header-start]` (since 4.1).',
      table: { defaultValue: { summary: 'undefined' } },
    },
    iconVariant: {
      control: 'select',
      options: ['brand', 'subtle'],
      description: 'Visual treatment of the leading icon tile',
      table: { defaultValue: { summary: 'brand' } },
    },
    iconSize: {
      control: 'inline-radio',
      options: ['sm', 'md'],
      description: 'Size of the leading icon tile',
      table: { defaultValue: { summary: 'md' } },
    },
    href: {
      control: 'text',
      description:
        'Since 3.24: URL the card links to. The card becomes a real link: the built-in `title` is an `<a href>` inside its heading, and the link covers the whole card. No router needed; works in prerendered HTML. Wins over `route`; ignored by `muted`. `clickable` has no effect and `clicked` is not emitted.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    route: {
      control: 'text',
      description:
        "Since 3.24: in-app route through the Angular router (`RouterLink` commands: `'/sources/ledger'` or `['/sources', id]`), relative to the consumer's route, rendered as a real `<a href>`. Needs the app's router (`provideRouter`); without one, use `href`. `''` and `null` mean no link.",
      table: { defaultValue: { summary: 'undefined' } },
    },
    queryParams: {
      control: 'object',
      description: "Since 3.24: query parameters of `route`, as `RouterLink`'s `queryParams` (`{ ansicht: 'laeufe' }`). Ignored with `href`.",
      table: { defaultValue: { summary: 'undefined' } },
    },
    footerLayout: {
      control: 'inline-radio',
      options: ['default', 'equal', 'equal-inline'],
      description:
        'Since 3.29: layout of the `[card-footer]` slot. `equal`: its children share the row at equal width once the card is at least 480 px (30rem) wide, and stack full width, 8 px apart, below that (the card\'s own width, at any viewport). Put `<lc-button variant="outline" size="lg" [fullWidth]="true">` in it, primary answer first; the card adds layout only. The card becomes a size container and takes its parent\'s full width. `equal-inline` (since 3.65): equal columns at every card width, also on a phone; long labels wrap inside their button, and the footer stacks only when a word does not fit its column.',
      table: { defaultValue: { summary: 'default' } },
    },
    collapsible: {
      control: 'boolean',
      description:
        'Since 3.36: the head (icon, title, subtitle) becomes one toggle, a button inside the heading with `aria-expanded` and `aria-controls`, its hit area the whole head (at least 44 px); body and footer hide when closed. `[card-header-action]` stays its own control. Needs `title`; wins over `clickable`, `href` and `route`; ignored on `muted`',
      table: { defaultValue: { summary: 'false' } },
    },
    expanded: {
      control: 'boolean',
      description: 'Since 3.36: open state of a `collapsible` card, two-way (`[(expanded)]`, `expandedChange`). Closed: only the head shows',
      table: { defaultValue: { summary: 'true' } },
    },
    clickTarget: {
      control: 'inline-radio',
      options: ['card', 'heading'],
      description:
        'Since 3.44: where the button role of a `clickable` card with a `title` sits. `heading`: a `<button>` inside the heading, stretched over the card; the heading stays in the page outline, the card is one tab stop, click/Enter/Space emit `clicked` once. `ariaLabel` then names the button (must contain the title)',
      table: { defaultValue: { summary: 'card' } },
    },
    truncateTitle: {
      control: 'boolean',
      description: 'Since 3.44: the title on one line with "…"; the full title is the heading\'s `title` attribute. A badge beside it never shrinks; at large text on a phone it moves under the title (since 3.60.1). From 125 % text size it shows up to two lines (since 4.1).',
      table: { defaultValue: { summary: 'false' } },
    },
    headerSize: {
      control: 'inline-radio',
      options: ['md', 'sm'],
      description:
        'Since 3.44: spacing of the built-in head. `sm`: 4 px padding and 4 px margin below the head (md 6 / 6); a collapsible head is at least 32 px high and its toggle\'s hit area stays 44 px',
      table: { defaultValue: { summary: 'md' } },
    },
    headerActionWrap: {
      control: 'boolean',
      description:
        'Since 3.50: the head may wrap: when the title would get less than `--lc-card-header-title-min-width` (default `12rem`), `[card-header-action]` takes a line of its own under the title at full width (12 px below). Wide cards look as before. CSS only (prerendered HTML holds). From 125 % text size every head wraps like this where its parts don\'t fit (since 3.60.1). Without it the action moves below the title only where the title\'s longest word has no room beside it (since 4.1).',
      table: { defaultValue: { summary: 'false' } },
    },
  },
};

export default meta;
type Story = StoryObj<CardComponent>;

export const Default: Story = {
  args: { title: 'Project Overview', subtitle: 'Last updated 2 hours ago', variant: 'outlined', padding: 'md' },
  render: (args) => ({
    props: args,
    template: `
      <lc-card [title]="title" [subtitle]="subtitle" [variant]="variant" [padding]="padding">
        <p style="margin: 0; color: var(--lc-ink-2); font-size: 14px; line-height: 1.5;">
          Your project is on track. 12 of 15 tasks completed this sprint.
          The team velocity has increased by 20% compared to last month.
        </p>
      </lc-card>`,
  }),
};

export const WithIcon: Story = {
  args: {
    title: 'Section Title',
    subtitle: 'Supporting description text',
    icon: 'settings',
    iconVariant: 'brand',
    variant: 'outlined',
    padding: 'md',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-card [title]="title" [subtitle]="subtitle" [icon]="icon" [iconVariant]="iconVariant"
               [variant]="variant" [padding]="padding" [badge]="badge" [badgeTone]="badgeTone">
        <p style="margin: 0; color: var(--lc-ink-2); font-size: 14px; line-height: 1.5;">
          A leading icon tile pairs with the title to give each card a clear, scannable identity.
        </p>
      </lc-card>`,
  }),
};

export const CompactIcon: Story = {
  name: 'Compact icon (iconSize="sm")',
  parameters: {
    docs: { description: { story: 'Use `iconSize="sm"` for dense card headers where the default tile feels too large. Pairs with either `iconVariant`.' } },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: 16px; max-width: 640px;">
        <lc-card variant="outlined" title="Default tile" subtitle="iconSize=&quot;md&quot;" icon="settings" iconVariant="subtle" padding="md">
          <p style="margin: 0; font-size: 14px; color: var(--lc-ink-2);">Standard leading tile.</p>
        </lc-card>
        <lc-card variant="outlined" title="Compact tile" subtitle="iconSize=&quot;sm&quot;" icon="settings" iconVariant="subtle" iconSize="sm" padding="md">
          <p style="margin: 0; font-size: 14px; color: var(--lc-ink-2);">Smaller chip for dense layouts.</p>
        </lc-card>
      </div>`,
  }),
};

export const StatusBadgeSlot: Story = {
  name: 'Status badge slot (card-badge)',
  parameters: {
    docs: { description: { story: 'Project a full `lc-badge` into the `card-badge` slot for a rich status pill (e.g. with a leading `[dot]`) — takes visual precedence over the plain `badge` string input.' } },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: 16px; max-width: 640px;">
        <lc-card variant="outlined" title="Configuration" icon="adjustments" iconVariant="subtle" iconSize="sm" padding="md">
          <lc-badge card-badge tone="success" [rounded]="true" [dot]="true">Complete</lc-badge>
          <p style="margin: 0; font-size: 14px; color: var(--lc-ink-2);">All required fields are set.</p>
        </lc-card>
        <lc-card variant="outlined" title="Data source" icon="database" iconVariant="subtle" iconSize="sm" padding="md">
          <lc-badge card-badge tone="warning" [rounded]="true" [dot]="true">Out of date</lc-badge>
          <p style="margin: 0; font-size: 14px; color: var(--lc-ink-2);">Last synced a while ago.</p>
        </lc-card>
      </div>`,
  }),
};

export const Outlined: Story = {
  args: { title: 'Team Members', variant: 'outlined', padding: 'md' },
  render: (args) => ({
    props: args,
    template: `
      <lc-card [title]="title" [variant]="variant" [padding]="padding">
        <div style="display: flex; flex-direction: column; gap: 12px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <lc-avatar name="Marlene Lindqvist" size="sm"></lc-avatar>
            <div>
              <p style="margin: 0; font-weight: 500; font-size: 14px;">Marlene Lindqvist</p>
              <p style="margin: 0; font-size: 12px; color: var(--lc-ink-2);">Product Designer</p>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 12px;">
            <lc-avatar name="Ben Ito" size="sm"></lc-avatar>
            <div>
              <p style="margin: 0; font-weight: 500; font-size: 14px;">Ben Ito</p>
              <p style="margin: 0; font-size: 12px; color: var(--lc-ink-2);">Frontend Developer</p>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 12px;">
            <lc-avatar name="Aylin Demir" size="sm"></lc-avatar>
            <div>
              <p style="margin: 0; font-weight: 500; font-size: 14px;">Aylin Demir</p>
              <p style="margin: 0; font-size: 12px; color: var(--lc-ink-2);">Backend Engineer</p>
            </div>
          </div>
        </div>
      </lc-card>`,
  }),
};

export const Flat: Story = {
  args: { title: 'Quick Stats', variant: 'flat', padding: 'md' },
  render: (args) => ({
    props: args,
    template: `
      <lc-card [title]="title" [variant]="variant" [padding]="padding" style="background: var(--lc-sunken);">
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; text-align: center;">
          <div>
            <p style="margin: 0; font-size: 24px; font-weight: 700; color: var(--lc-ink);">128</p>
            <p style="margin: 4px 0 0; font-size: 12px; color: var(--lc-ink-2);">Active Users</p>
          </div>
          <div>
            <p style="margin: 0; font-size: 24px; font-weight: 700; color: var(--lc-ink);">94%</p>
            <p style="margin: 4px 0 0; font-size: 12px; color: var(--lc-ink-2);">Uptime</p>
          </div>
          <div>
            <p style="margin: 0; font-size: 24px; font-weight: 700; color: var(--lc-ink);">3.2s</p>
            <p style="margin: 4px 0 0; font-size: 12px; color: var(--lc-ink-2);">Avg Response</p>
          </div>
        </div>
      </lc-card>`,
  }),
};

export const Clickable: Story = {
  parameters: {
    docs: { description: { story: 'Clickable cards show hover effects and emit `clicked` events. Use for selectable items.' } },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr)); gap: 16px; max-width: 600px;">
        <lc-card variant="outlined" [clickable]="true" title="Starter" padding="md">
          <p style="margin: 0 0 8px; font-size: 24px; font-weight: 700;">$9<span style="font-size: 14px; color: var(--lc-ink-2);">/mo</span></p>
          <p style="margin: 0; font-size: 13px; color: var(--lc-ink-2);">5 projects, 1 user</p>
        </lc-card>
        <lc-card variant="outlined" [clickable]="true" [selected]="true" title="Pro" padding="md">
          <p style="margin: 0 0 8px; font-size: 24px; font-weight: 700;">$29<span style="font-size: 14px; color: var(--lc-ink-2);">/mo</span></p>
          <p style="margin: 0; font-size: 13px; color: var(--lc-ink-2);">Unlimited projects</p>
        </lc-card>
        <lc-card variant="outlined" [clickable]="true" title="Enterprise" padding="md">
          <p style="margin: 0 0 8px; font-size: 24px; font-weight: 700;">Custom</p>
          <p style="margin: 0; font-size: 13px; color: var(--lc-ink-2);">Dedicated support</p>
        </lc-card>
      </div>`,
  }),
};

export const PrimaryBadgeStates: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`badgeTone="primary"` on three outlined cards, one of them selected. Since 3.22.4 the chip is the lc-badge primary pair (`--lc-selected` / `--lc-on-selected`) with a `--lc-mark` border: the text reads at least 5.41:1 in both themes, also on a selected card, and the border 3:1 against every card fill.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
        <lc-card variant="outlined" title="Members" badge="1" badgeTone="primary" padding="md"></lc-card>
        <lc-card variant="outlined" [clickable]="true" [selected]="true" title="Projects" badge="2" badgeTone="primary" padding="md"></lc-card>
        <lc-card variant="outlined" title="Teams" badge="3" badgeTone="primary" padding="md"></lc-card>
      </div>`,
  }),
};

export const WithFooter: Story = {
  parameters: {
    docs: { description: { story: 'Cards can contain multiple projected sections for header, body, and footer areas.' } },
  },
  render: () => ({
    template: `
      <lc-card variant="outlined" padding="md" style="max-width: 400px;">
        <div style="margin-bottom: 12px;">
          <h3 style="margin: 0 0 4px; font-size: 16px; font-weight: 600;">Subscription Renewal</h3>
          <p style="margin: 0; font-size: 13px; color: var(--lc-ink-2);">Your current plan expires on June 1, 2026</p>
        </div>
        <p style="margin: 0 0 16px; font-size: 14px; color: var(--lc-ink-2); line-height: 1.5;">
          Renew now to keep access to all premium features including advanced analytics, priority support, and unlimited exports.
        </p>
        <div style="display: flex; gap: 8px; justify-content: flex-end; padding-top: 12px; border-top: 1px solid var(--lc-hairline);">
          <lc-button variant="ghost" size="sm">Remind Later</lc-button>
          <lc-button variant="primary" size="sm">Renew Now</lc-button>
        </div>
      </lc-card>`,
  }),
};

export const FooterSlot: Story = {
  name: 'Footer slot (card-footer)',
  parameters: {
    docs: { description: { story: 'Project content into the `card-footer` slot to get a standardized footer with a divider and consistent padding — no manual `border-top` needed. Layout inside the footer is up to you (e.g. an action left, a link right).' } },
  },
  render: () => ({
    template: `
      <lc-card variant="outlined" title="Component" subtitle="Overview" icon="package" iconVariant="subtle" iconSize="sm" padding="md" style="max-width: 400px;">
        <lc-badge card-badge tone="primary" [rounded]="true" [dot]="true">Ready</lc-badge>
        <lc-description-list
          [items]="[
            { term: 'Type', value: 'Container' },
            { term: 'Version', value: '1.4.0', emphasis: 'mono' },
            { term: 'Status', value: 'Maintained', emphasis: 'strong' }
          ]" />
        <div card-footer style="width: 100%; display: flex; align-items: center; justify-content: space-between;">
          <lc-button variant="ghost" size="sm">Edit</lc-button>
          <a lcButton variant="link" size="sm" [flush]="true" href="#" style="--lc-button-flush-align: end">Details ›</a>
        </div>
      </lc-card>`,
  }),
};

export const Variants: Story = {
  parameters: {
    docs: { description: { story: 'All card variants side by side.' } },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: 16px;">
        <lc-card variant="outlined" title="Outlined" padding="md">
          <p style="margin: 0; font-size: 14px; color: var(--lc-ink-2);">Hairline border, no shadow</p>
        </lc-card>
        <lc-card variant="flat" title="Flat" padding="md">
          <p style="margin: 0; font-size: 14px; color: var(--lc-ink-2);">No border</p>
        </lc-card>
        <lc-card variant="muted" title="Muted" padding="md">
          <p style="margin: 0; font-size: 14px; color: var(--lc-ink-2);">Sunken ground, never clickable</p>
        </lc-card>
      </div>`,
  }),
};

export const WithBadge: Story = {
  name: 'With Badge',
  parameters: {
    docs: { description: { story: 'Title with a badge/count pill. Use `badge` input for counts or status labels.' } },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: 16px; max-width: 700px;">
        <lc-card variant="outlined" title="Members" badge="3" subtitle="People with access to this organization." padding="lg">
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
              <lc-avatar name="Clara Bennett" size="sm"></lc-avatar>
              <div style="flex: 1;">
                <p style="margin: 0; font-weight: 500; font-size: 14px;">Clara Bennett</p>
                <p style="margin: 0; font-size: 12px; color: var(--lc-ink-2);">clara.bennett@example.com</p>
              </div>
              <lc-chip tone="success" size="sm">owner</lc-chip>
            </div>
          </div>
        </lc-card>
        <lc-card variant="outlined" title="Notifications" badge="12" badgeTone="danger" subtitle="Unread alerts and updates." padding="lg">
          <p style="margin: 0; font-size: 14px; color: var(--lc-ink-2);">You have 12 unread notifications.</p>
        </lc-card>
      </div>`,
  }),
};

export const WithHeaderAction: Story = {
  name: 'With Header Action',
  parameters: {
    docs: { description: { story: 'Use `[card-header-action]` slot to project buttons or links on the right side of the header.' } },
  },
  render: () => ({
    template: `
      <lc-card variant="outlined" title="Projects" subtitle="Each project has its own project folder." padding="lg" style="max-width: 600px;">
        <lc-button card-header-action variant="primary" size="sm"><lc-icon slot="icon-before" name="plus" size="xs" [decorative]="true" />New project</lc-button>
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <div style="display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 8px 0;">
            <div>
              <p style="margin: 0; font-weight: 600; font-size: 15px;">Sample Project</p>
              <p style="margin: 2px 0 0; font-size: 13px; color: var(--lc-ink-2);">Roof garden project</p>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              <lc-button variant="ghost" size="xs"><lc-icon slot="icon-before" name="pencil" size="xs" [decorative]="true" />Edit</lc-button>
              <lc-button variant="ghost" size="xs"><lc-icon slot="icon-before" name="trash" size="xs" [decorative]="true" />Delete</lc-button>
            </div>
          </div>
        </div>
      </lc-card>`,
  }),
};

export const SectionCards: Story = {
  name: 'Section Cards (Dashboard Pattern)',
  parameters: {
    docs: { description: { story: 'Common dashboard pattern: outlined cards as content sections with structured headers, badges, and actions.' } },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); gap: 20px; max-width: 900px;">
        <lc-card variant="outlined" title="Members" badge="1" badgeTone="primary" subtitle="People with access to this organization." padding="lg">
          <lc-button card-header-action variant="ghost" size="sm"><lc-icon slot="icon-before" name="plus" size="xs" [decorative]="true" />Invite</lc-button>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
            <lc-avatar name="Clara Bennett" size="sm"></lc-avatar>
            <div style="flex: 1;">
              <p style="margin: 0; font-weight: 500; font-size: 14px;">Clara Bennett</p>
              <p style="margin: 0; font-size: 12px; color: var(--lc-ink-2);">clara.bennett@example.com</p>
            </div>
            <lc-chip tone="success" size="sm">owner</lc-chip>
          </div>
        </lc-card>
        <lc-card variant="outlined" title="Projects" badge="2" badgeTone="primary" subtitle="Each project has its own project folder." padding="lg">
          <lc-button card-header-action variant="primary" size="sm"><lc-icon slot="icon-before" name="plus" size="xs" [decorative]="true" />New project</lc-button>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div style="padding: 10px 0; border-bottom: 1px solid var(--lc-hairline);">
              <p style="margin: 0; font-weight: 500; font-size: 14px;">Sample Project</p>
              <p style="margin: 2px 0 0; font-size: 12px; color: var(--lc-ink-2);">Roof garden project</p>
            </div>
            <div style="padding: 10px 0;">
              <p style="margin: 0; font-weight: 500; font-size: 14px;">Design System</p>
              <p style="margin: 2px 0 0; font-size: 12px; color: var(--lc-ink-2);">UI component library</p>
            </div>
          </div>
        </lc-card>
      </div>`,
  }),
};

// ── 3.3 ────────────────────────────────────────────────────────────────────

/** A content card on a tinted page: outlined, hairline, the card corner, no shadow. */
export const ContentCard: Story = {
  name: 'Content card (since 3.3)',
  args: { title: 'Mitglieder', headingLevel: 2, variant: 'outlined', borderRadius: 'xl', padding: 'lg' },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 420px;">
        <lc-card [title]="title" [headingLevel]="headingLevel" [variant]="variant" [borderRadius]="borderRadius" [padding]="padding">
          <p style="margin: 0;">Aylin Demir · Ben Ito</p>
        </lc-card>
      </div>
    `,
  }),
};

/** Muted "coming soon" tiles: never clickable, no focus, icons decorative. */
export const MutedComingSoon: Story = {
  parameters: { lang: 'de' },
  name: 'Muted – coming soon tiles (since 3.3)',
  render: () => ({
    template: `
      <ul style="list-style: none; margin: 0; padding: 0; display: flex; gap: 0.5rem; max-width: 360px;">
        <li style="flex: 1; min-width: 0;">
          <lc-card variant="muted" padding="sm" borderRadius="lg">
            <span style="display: flex; align-items: center; justify-content: space-between; gap: 0.25rem;">
              <lc-icon name="document-text" size="sm" [decorative]="true" />
              <lc-badge [rounded]="true">Bald</lc-badge>
            </span>
            <span style="font-size: 0.875rem; font-weight: 600;">Verträge</span>
          </lc-card>
        </li>
        <li style="flex: 1; min-width: 0;">
          <lc-card variant="muted" padding="sm" borderRadius="lg" [clickable]="true">
            <span style="display: flex; align-items: center; justify-content: space-between; gap: 0.25rem;">
              <lc-icon name="check-circle" size="sm" [decorative]="true" />
              <lc-badge [rounded]="true">Bald</lc-badge>
            </span>
            <span style="font-size: 0.875rem; font-weight: 600;">Aufgaben</span>
          </lc-card>
        </li>
      </ul>
    `,
  }),
};

// ── Since 3.24: link mode ──────────────────────────────────────────

/** Three overview cards as links in a grid: 1 column at 360 px, 3 from 1024 px. */
export const LinkCards: Story = {
  name: 'Link Cards',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.24: `href` makes each card a real link. The title is an `<a>` inside an `h2` (`headingLevel`), so a screen reader lists "Actuals" as a heading and as a link; the link covers the whole card (click, Enter, middle click, "open in new tab", "copy link"). Hover, press and focus ring are those of `clickable`; `clicked` is not emitted. The grid gives one column on a phone and three from 1024 px; the cards of a row stretch to equal height.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: var(--lc-space-4);">
        <lc-card variant="outlined" [headingLevel]="2" icon="chart-bar" title="Service management" subtitle="Farnholm service catalogue" href="#/sources/catalogue">
          <lc-badge tone="success" [dot]="true">Loaded</lc-badge>
          <lc-description-list [items]="[{ term: 'Last loaded', value: '02/11/2026, 09:14' }]" style="margin-top: var(--lc-space-3);" />
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" icon="banknotes" title="Actuals" subtitle="Actuals from the ledger" href="#/sources/actuals">
          <lc-badge tone="success" [dot]="true">Loaded</lc-badge>
          <lc-description-list [items]="[{ term: 'Last loaded', value: '02/11/2026, 08:52' }]" style="margin-top: var(--lc-space-3);" />
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" icon="building-library" title="Cost centres" subtitle="Allocation keys from cost accounting" href="#/sources/allocation-keys">
          <lc-badge tone="primary" [dot]="true">Running</lc-badge>
          <lc-description-list [items]="[{ term: 'Last loaded', value: '01/11/2026, 18:30' }]" style="margin-top: var(--lc-space-3);" />
        </lc-card>
      </div>`,
  }),
};

/** The same grid in German, linked through the router (`route` + `queryParams`). */
export const LinkCardsGerman: Story = {
  name: 'Link Cards (German, router)',
  decorators: [applicationConfig({ providers: [provideRouter([{ path: '**', children: [] }], withHashLocation())] })],
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.24: `route` links through the Angular router (`RouterLink`), with `queryParams`: *Ist-Werte* has `[route]="[\'/daten/quellen\', \'ist-werte\']" [queryParams]="{ ansicht: \'laeufe\' }"` and renders `href="#/daten/quellen/ist-werte?ansicht=laeufe"` (this story uses hash routing). A plain click or Enter navigates in the app; Ctrl/Cmd, Shift and middle clicks stay with the browser. With `lang="de"` the long title "Leistungsverrechnungsschlüssel" hyphenates inside the card instead of running past it.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: var(--lc-space-4);">
        <lc-card variant="outlined" [headingLevel]="2" icon="chart-bar" title="Services" subtitle="Farnholm Servicekatalog" route="/daten/quellen/servicekatalog">
          <lc-badge tone="success" [dot]="true">Geladen</lc-badge>
          <lc-description-list [items]="[{ term: 'Zuletzt geladen', value: '31.10.2026, 14:35' }]" style="margin-top: var(--lc-space-3);" />
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" icon="banknotes" title="Ist-Werte" subtitle="Ist aus dem Hauptbuch"
                 [route]="['/daten/quellen', 'ist-werte']" [queryParams]="{ ansicht: 'laeufe' }">
          <lc-badge tone="success" [dot]="true">Geladen</lc-badge>
          <lc-description-list
            [items]="[{ term: 'Zuletzt geladen', value: '31.10.2026, 14:35' }, { term: 'Abdeckung bis Oktober 2026', value: '99,4 %' }]"
            style="margin-top: var(--lc-space-3);"
          />
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" icon="building-library" title="Leistungsverrechnungsschlüssel" subtitle="Schlüssel aus der Kostenrechnung"
                 route="/daten/quellen/leistungsverrechnung">
          <lc-badge tone="primary" [dot]="true">Läuft</lc-badge>
          <lc-description-list [items]="[{ term: 'Zuletzt geladen', value: '31.10.2026, 14:35' }]" style="margin-top: var(--lc-space-3);" />
        </lc-card>
      </div>`,
  }),
};

/** A clickable card next to a link card: the same look, hover, press, ring and selected state. */
export const LinkAndClickable: Story = {
  name: 'Link and Clickable',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.24: left `[clickable]="true"` (a button card), right `href` (a link card). Rest, hover, press, focus ring (2 px `--lc-mark`, offset 2, drawn on the card when its link has focus) and `selected` are the same; only the semantics differ. Both rows are outlined; the second row is selected.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px;">
        <lc-card variant="outlined" [clickable]="true" title="Clickable">
          <p style="margin: 0; font-size: 14px; color: var(--lc-ink-2);">Opens the details.</p>
        </lc-card>
        <lc-card variant="outlined" href="#/parity" title="Link">
          <p style="margin: 0; font-size: 14px; color: var(--lc-ink-2);">Opens the details.</p>
        </lc-card>
        <lc-card variant="outlined" [clickable]="true" [selected]="true" title="Clickable">
          <p style="margin: 0; font-size: 14px; color: var(--lc-ink-2);">Opens the details.</p>
        </lc-card>
        <lc-card variant="outlined" [selected]="true" href="#/parity" title="Link">
          <p style="margin: 0; font-size: 14px; color: var(--lc-ink-2);">Opens the details.</p>
        </lc-card>
      </div>`,
  }),
};

// ── Since 3.29: equal footer ─────────────────────────

/** Two answers of equal weight: stacked on a phone, side by side from a 480 px card. */
export const EqualFooter: Story = {
  name: 'Equal Footer',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.29: `footerLayout="equal"` gives the two answers in the `[card-footer]` slot the same width: stacked full width, 8 px apart, while the card is narrower than 480 px (30rem; a phone), side by side from 480 px. The card measures its own width (a size container), not the viewport, so it works in a page column, a dialog or a grid. The buttons are the app\'s: `lc-button variant="outline" size="lg" [fullWidth]="true"`, primary answer first, 44 px high (48 px on a touch device); the card adds layout only, with the divider and spacing of the default footer.',
      },
    },
  },
  render: () => ({
    template: `
      <lc-card variant="outlined" borderRadius="xl" title="Maintenance contract" subtitle="Monthly since March 2024" footerLayout="equal">
        <p style="margin: 0; font-size: 14px; line-height: 1.5; color: var(--lc-ink-2);">
          We found 14 monthly visits to the same roof garden. Is this a contract?
        </p>
        <div card-footer>
          <lc-button variant="outline" size="lg" [fullWidth]="true">Looks right</lc-button>
          <lc-button variant="outline" size="lg" [fullWidth]="true">Not a contract</lc-button>
        </div>
      </lc-card>`,
  }),
};

/** German answers: the short pair full width, and a long pair in a 480 px card. */
export const EqualFooterGerman: Story = {
  name: 'Equal Footer (German)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.29: the German answers „Stimmt“ / „Kein Vertrag“ in a full-width card (stacked at 360 px, side by side from 480 px), and „Ja, das stimmt“ / „Das ist kein Vertrag für mich“ in a card of exactly 480 px: side by side at equal width (219 px each); the long label wraps inside its button, and both buttons take the row\'s height.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-card variant="outlined" borderRadius="xl" title="Pflegevertrag" subtitle="Monatlich seit März 2024" footerLayout="equal">
          <p style="margin: 0; font-size: 14px; line-height: 1.5; color: var(--lc-ink-2);">
            Wir haben 14 monatliche Termine für denselben Dachgarten gefunden. Ist das ein Vertrag?
          </p>
          <div card-footer>
            <lc-button variant="outline" size="lg" [fullWidth]="true">Stimmt</lc-button>
            <lc-button variant="outline" size="lg" [fullWidth]="true">Kein Vertrag</lc-button>
          </div>
        </lc-card>
        <div style="max-width: 480px;">
          <lc-card variant="outlined" borderRadius="xl" title="Dachgarten Hof Nord" subtitle="Monatlich seit Januar 2025" footerLayout="equal">
            <p style="margin: 0; font-size: 14px; line-height: 1.5; color: var(--lc-ink-2);">
              Zehn Rechnungen mit wechselnden Beträgen. Ist das ein Vertrag?
            </p>
            <div card-footer>
              <lc-button variant="outline" size="lg" [fullWidth]="true">Ja, das stimmt</lc-button>
              <lc-button variant="outline" size="lg" [fullWidth]="true">Das ist kein Vertrag für mich</lc-button>
            </div>
          </lc-card>
        </div>
      </div>`,
  }),
};

/** The equal footer in a link card: the buttons stay clickable above the card's link. */
export const EqualFooterLinkCard: Story = {
  name: 'Equal Footer (link card)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.29: an `href` card with `footerLayout="equal"`. The card is a link (the title, and a click anywhere else on it), while the two answers stay buttons above the link: a click on „Stimmt“ answers, it does not open the candidate. Divider and spacing as in the default footer.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de">
        <lc-card variant="outlined" borderRadius="xl" title="Pflegevertrag" subtitle="Monatlich seit März 2024" href="#/vertraege/kandidat-1" footerLayout="equal">
          <p style="margin: 0; font-size: 14px; line-height: 1.5; color: var(--lc-ink-2);">
            Wir haben 14 monatliche Termine für denselben Dachgarten gefunden. Ist das ein Vertrag?
          </p>
          <div card-footer>
            <lc-button variant="outline" size="lg" [fullWidth]="true">Stimmt</lc-button>
            <lc-button variant="outline" size="lg" [fullWidth]="true">Kein Vertrag</lc-button>
          </div>
        </lc-card>
      </div>`,
  }),
};

/** A card of `width` px whose footer has `buttons` (since 3.65, `equal-inline`). */
const inlineFooterCard = (width: number, title: string, text: string, buttons: string, attrs = '') => `
        <div style="max-width: ${width}px;">
          <lc-card variant="outlined" borderRadius="xl" title="${title}" footerLayout="equal-inline" ${attrs}>
            <p style="margin: 0; font-size: 14px; line-height: 1.5; color: var(--lc-ink-2);">${text}</p>
            <div card-footer>${buttons}</div>
          </lc-card>
        </div>`;
const answer = (label: string, attrs = '') => `<lc-button variant="outline" size="lg" [fullWidth]="true" ${attrs}>${label}</lc-button>`;

/** Since 3.65: two short answers side by side in a card of any width. */
export const EqualInlineFooter: Story = {
  name: 'Equal Inline Footer',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: `footerLayout="equal-inline"` keeps two answers side by side at every card width, also on a phone, 8 px apart and at the same width. Use it for short labels; `equal` stays the choice for long ones, because it stacks below 480 px. Cards of 328, 400, 480 and 568 px.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px;">${[328, 400, 480, 568]
        .map((width) =>
          inlineFooterCard(width, 'Confirm the site visit', 'Tuesday, 24 November, 9 a.m. at the Morgenbucht roof garden.', answer('Works') + answer('Another date'))
        )
        .join('')}
      </div>`,
  }),
};

/** Since 3.65: the same with German labels. */
export const EqualInlineFooterDe: Story = {
  name: 'Equal Inline Footer De',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: „Stimmt“ / „Kein Vertrag“ stay on one line each in cards of 328, 400, 480 and 568 px. Both buttons have the same height.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px;">${[328, 400, 480, 568]
        .map((width) => inlineFooterCard(width, 'Pflegevertrag', '14 monatliche Termine für denselben Dachgarten. Ist das ein Vertrag?', answer('Stimmt') + answer('Kein Vertrag')))
        .join('')}
      </div>`,
  }),
};

/** Since 3.65: long labels, one word that does not fit, one and three buttons, states. */
export const EqualInlineFooterCases: Story = {
  name: 'Equal Inline Footer Cases',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65, in this order: long labels wrap and both buttons take the row\'s height; a word that does not fit its column stacks the footer (from 480 px inside it shares the row); one button fills the row; three share it; a disabled and a loading button keep the height; a collapsed card hides its footer.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px;">${[328, 480]
        .map(
          (width) =>
            inlineFooterCard(width, 'Ortstermin', 'Dienstag, 24. November, 9 Uhr.', answer('Termin bestätigen') + answer('Anderen Termin vorschlagen')) +
            inlineFooterCard(width, 'Auftrag', 'Dachgarten Morgenbucht, 84.000,00 €.', answer('Stimmt') + answer('Auftragsbestätigung'))
        )
        .join('')}
        ${inlineFooterCard(568, 'Auftrag', 'Dachgarten Morgenbucht, 84.000,00 €.', answer('Stimmt') + answer('Auftragsbestätigung'))}
        ${inlineFooterCard(328, 'Eine Antwort', 'Der Pflanzplan ist fertig.', answer('Ansehen'))}
        ${inlineFooterCard(328, 'Drei Antworten', 'Kommt ihr zum Ortstermin?', answer('Ja') + answer('Nein') + answer('Vielleicht'))}
        ${inlineFooterCard(328, 'Zustände', 'Gesperrt und beim Speichern.', answer('Gesperrt', '[disabled]="true"') + answer('Speichern', '[loading]="true"'))}
        ${inlineFooterCard(328, 'Geschlossen', 'Text', answer('Stimmt') + answer('Kein Vertrag'), '[collapsible]="true" [expanded]="false"')}
      </div>`,
  }),
};

/** The rules of the *Collapsible* story. */
const allocationRules = [
  { term: 'Verwaltung', value: '38 %' },
  { term: 'Vertrieb', value: '27 %' },
  { term: 'Produktion', value: '35 %' },
];

/** Since 3.36: rule cards whose rules close on a phone. */
export const Collapsible: Story = {
  name: 'Collapsible',
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.36: `collapsible` with `[(expanded)]`. The head (icon tile, title, subtitle) is one toggle: a button inside the title\'s heading (`aria-expanded`, `aria-controls` on the body, described by the subtitle) whose hit area is the whole head, at least 44 px high. Enter, Space or a tap open and close the body and the footer and emit `expandedChange`. The chevron at the end turns up while open (no motion with reduced motion). Closed, only the head shows: the body is `hidden`, the footer is not displayed. The `[card-header-action]` „Regel hinzufügen“ (third card) stays its own control beside the toggle. Tab: toggle, header action, then the body. The ring is drawn on the head. Default `expanded` is `true`; here the first card is open and the other two start closed, also in prerendered HTML. Long German titles hyphenate. Since 3.37: the second card has a `[card-footer]` („Regeln bearbeiten“): hidden while it is closed, shown when it opens.',
      },
    },
  },
  render: () => ({
    props: { rules: allocationRules, first: true, second: false, third: false },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px; max-width: 480px;">
        <lc-card variant="outlined" title="Umlageschlüssel nach Kostenstellenverantwortung" subtitle="13 Regeln · Verteilung nach Verantwortung"
                 icon="file-text" iconSize="sm" [headingLevel]="2" [collapsible]="true" [(expanded)]="first">
          <lc-description-list [items]="rules" />
        </lc-card>
        <lc-card variant="outlined" title="Direkte Zuordnung" subtitle="4 Regeln"
                 icon="file-text" iconSize="sm" [headingLevel]="2" [collapsible]="true" [(expanded)]="second">
          <lc-description-list [items]="rules" />
          <div card-footer><lc-button variant="outline" size="sm">Regeln bearbeiten</lc-button></div>
        </lc-card>
        <lc-card variant="outlined" title="Verteilung nach Leistungsverrechnungsschlüssel" subtitle="7 Regeln · Verteilung nach Leistung"
                 icon="file-text" iconSize="sm" [headingLevel]="2" [collapsible]="true" [(expanded)]="third">
          <lc-button card-header-action variant="ghost" [iconOnly]="true" ariaLabel="Regel hinzufügen">
            <lc-icon name="plus" size="sm" [decorative]="true" />
          </lc-button>
          <lc-description-list [items]="rules" />
        </lc-card>
      </div>`,
  }),
};

/** The rule sources of the *Clickable Named by Its Text* story. */
const ruleSources = [
  { term: 'aus Vorlage übernommen', value: '1' },
  { term: 'im Modul gepflegt', value: '2' },
];

/** Since 3.38: clickable cards whose `ariaLabel` is their visible text. */
export const ClickableNamedByItsText: Story = {
  name: 'Clickable Named by Its Text',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.38 (WCAG 2.5.3): the card\'s text has a word break between each of its parts (title, badge, subtitle, header action, body, footer), so a clickable card can be named by exactly what it shows: `ariaLabel` „Regeln 3 aus Vorlage übernommen 1 im Modul gepflegt 2“ contains the visible text, and axe `label-content-name-mismatch` passes (before, title and body ran together, „Regeln3aus Vorlage …“). The breaks are spaces between flex items: nothing moves. The second card has a long German title with a badge, a subtitle, a body and a footer; at 360 px the title wraps and hyphenates.',
      },
    },
  },
  render: () => ({
    props: { rules: ruleSources },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; max-width: 640px;">
        <lc-card variant="outlined" [clickable]="true" padding="md" title="Regeln" badge="3" badgeTone="primary"
                 ariaLabel="Regeln 3 aus Vorlage übernommen 1 im Modul gepflegt 2">
          <lc-description-list size="sm" [items]="rules" />
        </lc-card>
        <lc-card variant="outlined" [clickable]="true" padding="md" title="Umlageschlüssel nach Kostenstellenverantwortung"
                 badge="Entwurf" badgeTone="warning" subtitle="Fassung 1"
                 ariaLabel="Umlageschlüssel nach Kostenstellenverantwortung Entwurf Fassung 1 4 Regeln Stand heute 06:00">
          <p style="margin: 0;">4 Regeln</p>
          <div card-footer><span>Stand heute 06:00</span></div>
        </lc-card>
      </div>`,
  }),
};

/** Since 3.44: the icon tiles follow the project's brand, also on a band. */
export const BandTiles: Story = {
  name: 'Icon Tiles On A Band',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: the `brand` tile (`--lc-fill`) and the `subtle` tile (`--lc-selected`) are theme tokens derived from `--lc-brand`. Row 1: the page. Row 2: inside a band (`.lc-band`), where the cards return to the page theme and the tiles keep their own colours.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px; max-width: 640px;">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px;">
          <lc-card variant="outlined" title="Kostenstellen" subtitle="Arbeitsbereich" icon="building-bank"><p style="margin: 0;">12 offen</p></lc-card>
          <lc-card variant="outlined" title="Kostenstellen" subtitle="Arbeitsbereich" icon="building-bank" iconVariant="subtle"><p style="margin: 0;">12 offen</p></lc-card>
        </div>
        <div class="lc-band" style="padding: 16px; border-radius: var(--lc-radius-card); display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px;">
          <lc-card variant="outlined" title="Pflanzen" subtitle="Einstellungen" icon="building-bank"><p style="margin: 0;">4 geändert</p></lc-card>
          <lc-card variant="outlined" title="Pflanzen" subtitle="Einstellungen" icon="building-bank" iconVariant="subtle"><p style="margin: 0;">4 geändert</p></lc-card>
        </div>
      </div>`,
  }),
};

/** Since 3.44: one divider hook; no rule under a head without body. */
export const DividerHookAndNoBody: Story = {
  name: 'Divider Hook And No Body',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: `--lc-card-divider-color` colours every card rule: the built-in head, a projected `[card-header]` and the `[card-footer]` (default `--lc-divider`). Since 4.0 the built-in head has no rule by default; the hook draws one. Left: the hook set to `--lc-field-line` on a wrapper. Right: a titled card with neither body nor footer: the head draws no rule and no space below it (CSS `:has`, also in prerendered HTML).',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; max-width: 640px; align-items: start;">
        <div style="--lc-card-divider-color: var(--lc-field-line); display: flex; flex-direction: column; gap: 16px;">
          <lc-card variant="outlined" title="Kostenstellen" subtitle="Stand 17. November">
            <p style="margin: 0;">12 offen</p>
            <div card-footer><span>Zuletzt geändert heute</span></div>
          </lc-card>
          <lc-card variant="outlined">
            <div card-header>Eigener Kopf</div>
            <p style="margin: 0;">12 offen</p>
          </lc-card>
        </div>
        <lc-card variant="outlined" title="Kostenstellen" subtitle="Stand 17. November" icon="building-bank" iconSize="sm"></lc-card>
      </div>`,
  }),
};

/** Since 3.44: a dense collapsible head with a 44 px hit area. */
export const DenseCollapsibleHead: Story = {
  name: 'Dense Collapsible Head',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: `headerSize="sm"` on collapsible cards, one open and one closed. The head is at least 32 px high (md: 44 px) with 4 px padding and 4 px margin below it; the toggle’s hit area reaches 6 px above and 7 px below the head, so it stays 44 px. Right: the same cards with the default `md` head for comparison.',
      },
    },
  },
  render: () => ({
    props: { open: true, closed: false, openMd: true, closedMd: false },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; max-width: 640px; align-items: start;">
        <div style="display: flex; flex-direction: column; gap: 12px;">
          <lc-card variant="outlined" padding="sm" title="Kostenstellen" headerSize="sm" [collapsible]="true" [(expanded)]="open">
            <p style="margin: 0;">12 offen, 3 überfällig</p>
          </lc-card>
          <lc-card variant="outlined" padding="sm" title="Leistungsverrechnung" headerSize="sm" [collapsible]="true" [(expanded)]="closed">
            <p style="margin: 0;">4 Regeln</p>
          </lc-card>
        </div>
        <div style="display: flex; flex-direction: column; gap: 12px;">
          <lc-card variant="outlined" padding="sm" title="Kostenstellen" [collapsible]="true" [(expanded)]="openMd">
            <p style="margin: 0;">12 offen, 3 überfällig</p>
          </lc-card>
          <lc-card variant="outlined" padding="sm" title="Leistungsverrechnung" [collapsible]="true" [(expanded)]="closedMd">
            <p style="margin: 0;">4 Regeln</p>
          </lc-card>
        </div>
      </div>`,
  }),
};

/** Since 3.44: the clickable card's heading stays a heading. */
export const ClickableHeading: Story = {
  name: 'Clickable Heading',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: `clickable` with `clickTarget="heading"` and `truncateTitle`. The button role sits on a `<button>` inside the `h3`, stretched over the card: the page’s heading outline lists „Rechnungsübersicht Januar bis Dezember“, the card is one tab stop, a click anywhere, Enter or Space emit `clicked` once, and the ring is drawn on the card. The title stays on one line with „…“ and the full title in the heading’s `title`; the badge „Neu“ never shrinks. The second card keeps the default `clickTarget="card"` for comparison.',
      },
    },
  },
  render: () => ({
    props: { clicks: 0 },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px; max-width: 480px;">
        <lc-card variant="outlined" [clickable]="true" clickTarget="heading" [truncateTitle]="true"
                 title="Rechnungsübersicht Januar bis Dezember" subtitle="Stand 17. November" icon="file-text" iconSize="sm"
                 badge="Neu" badgeTone="primary" (clicked)="clicks = clicks + 1">
          <p style="margin: 0;">48 Rechnungen, 3 offen</p>
        </lc-card>
        <lc-card variant="outlined" [clickable]="true" [truncateTitle]="true"
                 title="Rechnungsübersicht Januar bis Dezember" subtitle="Stand 17. November" icon="file-text" iconSize="sm"
                 badge="Neu" badgeTone="primary" (clicked)="clicks = clicks + 1">
          <p style="margin: 0;">48 Rechnungen, 3 offen</p>
        </lc-card>
        <p role="status" style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">Aktiviert: {{ clicks }}</p>
      </div>`,
  }),
};

/** Since 3.50: a search in the head takes its own line on a narrow card. */
export const HeaderActionWrap: Story = {
  name: 'Header Action Wrap',
  decorators: [moduleMetadata({ imports: [SearchInputComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.50: `headerActionWrap` lets the head wrap. The title column asks for `--lc-card-header-title-min-width` (12rem); when the 220 px search doesn\'t fit beside that, it takes a line of its own under the title (12 px below, the head\'s full width) instead of pushing the title to about 40 px; on a wide card it stays on the title\'s line. CSS only, so it holds before JavaScript. The collapsible card\'s chevron follows the action onto its line. Without it the action keeps its width beside the title, which is right for a button, and moves below it only where the title\'s longest word has no room beside it (since 4.1, *Search In Head De*). German titles with a count badge.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-card variant="outlined" padding="lg" title="Objekttypen" badge="128" [headerActionWrap]="true">
          <lc-search-input card-header-action size="sm" placeholder="Suchen …" ariaLabel="Objekttypen durchsuchen" style="display: block; width: 220px; max-width: 100%;" />
          <p style="margin: 0;">128 Objekttypen in 6 Bereichen.</p>
        </lc-card>
        <lc-card variant="outlined" padding="lg" title="Feldgruppen" badge="42" [headerActionWrap]="true" [collapsible]="true">
          <lc-search-input card-header-action size="sm" placeholder="Suchen …" ariaLabel="Feldgruppen durchsuchen" style="display: block; width: 220px; max-width: 100%;" />
          <p style="margin: 0;">42 Feldgruppen.</p>
        </lc-card>
      </div>`,
  }),
};

/** Since 4.1: a wide action in a head without `headerActionWrap` never lies on the title. */
export const SearchInHeadDe: Story = {
  name: 'Search In Head De',
  decorators: [moduleMetadata({ imports: [SearchInputComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: the title column is never narrower than its longest word. On a phone the 220 px search has no room beside „Objekttypen“, so it takes a line of its own, at least 12 px under the title; before, it covered the title. Where the title fits, the search stays beside it, as on a wide card, and the chevron of the collapsible card goes with it. For a search that should have the whole line set `headerActionWrap` (*Header Action Wrap*). CSS only, so it holds before JavaScript.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-card variant="outlined" padding="lg" title="Objekttypen" badge="128">
          <lc-search-input card-header-action size="sm" placeholder="Suchen …" ariaLabel="Objekttypen durchsuchen" style="display: block; width: 220px; max-width: 100%;" />
          <p style="margin: 0;">128 Objekttypen in 6 Bereichen.</p>
        </lc-card>
        <lc-card variant="outlined" padding="lg" title="Feldgruppen" badge="42" [collapsible]="true">
          <lc-search-input card-header-action size="sm" placeholder="Suchen …" ariaLabel="Feldgruppen durchsuchen" style="display: block; width: 220px; max-width: 100%;" />
          <p style="margin: 0;">42 Feldgruppen.</p>
        </lc-card>
      </div>`,
  }),
};

/** Since 4.2: three controls in the head wrap inside the card. */
export const HeadControls: Story = {
  name: 'Head Controls',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: two or more controls in `[card-header-action]` wrap inside the head when they are wider than the card; before, three buttons of 100 px ended 38 px past it on a phone. They stand at least 12 px under the title and 13 px above the body, and the chevron of a collapsible card keeps its place beside them. Where they fit they stay on one line, beside the title or below it. With `headerActionWrap` the rows are 8 px apart. A search field beside a button narrows instead. CSS only, so it holds before JavaScript.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <lc-card variant="outlined" [headingLevel]="2" title="Halmgrund green roof">
          <lc-button card-header-action variant="outline" size="sm">Duplicate</lc-button>
          <lc-button card-header-action variant="outline" size="sm">Archive</lc-button>
          <lc-button card-header-action size="sm">Add a task</lc-button>
          <p style="margin: 0;">14 of 24 tasks are done.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Ostkai courtyard" subtitle="Ostkai Offices" [collapsible]="true">
          <lc-button card-header-action variant="outline" size="sm">Duplicate</lc-button>
          <lc-button card-header-action variant="outline" size="sm">Archive</lc-button>
          <lc-button card-header-action size="sm">Add a task</lc-button>
          <p style="margin: 0;">The courtyard is being planned.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Files" badge="12" [headerActionWrap]="true">
          <lc-button card-header-action variant="outline" size="sm">Download</lc-button>
          <lc-button card-header-action variant="outline" size="sm">Share</lc-button>
          <lc-button card-header-action size="sm">Upload files</lc-button>
          <p style="margin: 0;">The newest one is from Monday.</p>
        </lc-card>
      </div>`,
  }),
};

/** Since 4.2: the same in German, whose labels are longer. */
export const HeadControlsDe: Story = {
  name: 'Head Controls De',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: *Head Controls* with German labels, the second card collapsible, the third with `headerActionWrap`. On a phone every button lies inside its card, also at 200 % text.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-card variant="outlined" [headingLevel]="2" title="Gründach Halmgrund">
          <lc-button card-header-action variant="outline" size="sm">Duplizieren</lc-button>
          <lc-button card-header-action variant="outline" size="sm">Archivieren</lc-button>
          <lc-button card-header-action size="sm">Aufgabe hinzufügen</lc-button>
          <p style="margin: 0;">14 von 24 Aufgaben sind erledigt.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Innenhof Ostkai" subtitle="Kontorhaus Ostkai" [collapsible]="true">
          <lc-button card-header-action variant="outline" size="sm">Duplizieren</lc-button>
          <lc-button card-header-action variant="outline" size="sm">Archivieren</lc-button>
          <lc-button card-header-action size="sm">Aufgabe hinzufügen</lc-button>
          <p style="margin: 0;">Der Innenhof ist in Planung.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Dateien" badge="12" [headerActionWrap]="true">
          <lc-button card-header-action variant="outline" size="sm">Herunterladen</lc-button>
          <lc-button card-header-action variant="outline" size="sm">Teilen</lc-button>
          <lc-button card-header-action size="sm">Dateien hochladen</lc-button>
          <p style="margin: 0;">Die neueste ist von Montag.</p>
        </lc-card>
      </div>`,
  }),
};

/** Since 4.2: a long title beside its count. */
export const LongTitleWithBadge: Story = {
  name: 'Long Title With Badge',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: a long title wraps and the count beside it keeps its width (33.6 px for three digits); before, the title squeezed it to 25 px and the digits ran past its ground. The second card is in German. To keep the title on one line set `truncateTitle`.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 16px; max-width: 640px; align-items: start;">
        <lc-card variant="outlined" [headingLevel]="2" title="Watering, pruning and winter protection for every roof garden" badge="128">
          <p style="margin: 0;">128 visits this year.</p>
        </lc-card>
        <lc-card lang="de" variant="outlined" [headingLevel]="2" title="Bewässerung, Schnitt und Winterschutz für alle Dachgärten" badge="128">
          <p style="margin: 0;">128 Termine in diesem Jahr.</p>
        </lc-card>
      </div>`,
  }),
};

/** Since 3.53: the subtitle size hook. */
export const SubtitleSizeHook: Story = {
  name: 'Subtitle Size Hook',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.53: `--lc-card-subtitle-font-size` sets the subtitle size. Left: the default, 13 px (`.8125rem`) as before. Right: `--lc-card-subtitle-font-size: var(--lc-font-size-xs)`, the 12 px step of the type scale (12/14/16/18), set on a wrapper. Line height (1.4), colour and spacing stay; the default is not changed here.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; max-width: 640px; align-items: start;">
        <lc-card variant="outlined" title="Investitionen" subtitle="Stand 5. Dezember 2026 · 13 px">
          <p style="margin: 0;">12 Vorhaben</p>
        </lc-card>
        <div style="--lc-card-subtitle-font-size: var(--lc-font-size-xs);">
          <lc-card variant="outlined" title="Investitionen" subtitle="Stand 5. Dezember 2026 · 12 px">
            <p style="margin: 0;">12 Vorhaben</p>
          </lc-card>
        </div>
      </div>`,
  }),
};


/**
 * Since 3.54: after „Freigeben“ the card shows its next content and the used
 * button is gone; `focusTitle()` moves focus to the new title.
 */
export const FocusTitleAfterAction: Story = {
  name: 'Focus Title After Action',
  decorators: [moduleMetadata({ imports: [CardFocusDemoComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.54: „Freigeben“ replaces the card\'s content („Projektstand Oktober 2026 freigegeben“, „Neue Fassung anlegen“), so the button that had focus disappears. The page then calls `focusTitle()` after the new content has rendered: the title\'s heading (`h2` here) gets `tabindex="-1"` and focus, so focus doesn\'t fall back to the page (WCAG 2.4.3) and a screen reader reads the new title with its level. The heading stays out of the Tab order. After a keyboard action it shows the 2 px `--lc-mark` ring (offset 2 px, radius `--lc-radius-badge`; at least 3:1 in both themes on the card), after a click it takes focus without a ring; nothing moves. A link, heading-button or toggle title keeps its control (the heading is focused, Tab reaches the control next); a `clickable` card that is itself the button is focused itself. Without the call the card behaves as before. The story presses „Freigeben“ with the keyboard on load.',
      },
      source: { code: FOCUS_TITLE_SNIPPET, language: 'typescript' },
    },
  },
  render: () => ({
    template: `<lc-card-focus-demo />`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const button = await waitFor(() => {
      const b = canvasElement.querySelector<HTMLButtonElement>('lc-card [card-footer] lc-button button');
      expect(b).not.toBeNull();
      return b as HTMLButtonElement;
    });
    button.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => {
      const active = canvasElement.ownerDocument.activeElement;
      expect(active?.tagName).toBe('H2');
      expect(active?.textContent?.trim()).toBe('Projektstand Oktober 2026 freigegeben');
    });
  },
};

/**
 * Since 3.60: on a collapsible `headerActionWrap` card the action and the
 * chevron wrap as one unit, so the chevron never stands alone on a line.
 */
export const HeaderActionWrapChevron: Story = {
  name: 'Header Action Wrap Chevron',
  decorators: [moduleMetadata({ imports: [SearchInputComponent, SelectComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Since 3.60: on a collapsible card with `headerActionWrap`, `[card-header-action]` and the chevron move as one unit. Either both stay on the title's line, or both move to the line under the title, the chevron 16 px after the action at the head's end. Before 3.60 the chevron could wrap alone (a 60 px action at 360 px, a 100 px one at 390 px). CSS only (margins), so it holds before JavaScript; the head stays one toggle, at least 44 px high, and the action stays its own control. Three German titles (11, 14, 21 characters) with a 60 px button, a 140 px select and a 220 px search.",
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-card variant="outlined" padding="lg" title="Kosten 2026" [headerActionWrap]="true" [collapsible]="true">
          <lc-button card-header-action variant="outline" size="sm" [fullWidth]="true" style="display: block; width: 60px;">CSV</lc-button>
          <p style="margin: 0;">12 Kostenstellen.</p>
        </lc-card>
        <lc-card variant="outlined" padding="lg" title="Projektlandkarte" [headerActionWrap]="true" [collapsible]="true">
          <lc-select card-header-action size="sm" ariaLabel="Ansicht" placeholder="Ansicht" [options]="[{ value: 'karte', label: 'Karte' }, { value: 'liste', label: 'Liste' }]" style="display: block; width: 140px;" />
          <p style="margin: 0;">5 Projekte, 12 Aufgaben.</p>
        </lc-card>
        <lc-card variant="outlined" padding="lg" title="Materialprüfberichte" [headerActionWrap]="true" [collapsible]="true">
          <lc-search-input card-header-action size="sm" placeholder="Suchen …" ariaLabel="Materialprüfberichte durchsuchen" style="display: block; width: 220px; max-width: 100%;" />
          <p style="margin: 0;">5 Berichte.</p>
        </lc-card>
      </div>`,
  }),
};

/**
 * Since 3.60: a clickable card without a title gets the focus back from
 * `focusTitle()`.
 */
export const FocusClickableCardAfterClose: Story = {
  name: 'Focus Clickable Card After Close',
  decorators: [moduleMetadata({ imports: [CardQuotaFocusDemoComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Since 3.60: three untitled `clickable` quota cards around an `lc-progress-ring`, each named by `ariaLabel`. A card opens its receipt; „Beleg schließen“ closes it, and the page calls `focusTitle()` on that card after the render: a card that is itself the button is focused itself, also without a `title` (before 3.60 the call did nothing), with its focus ring, and a screen reader reads its `ariaLabel` (WCAG 2.4.3). Nothing is activated (no `clicked`). An untitled card that is not clickable still does nothing. The story opens the second card's receipt and closes it with the keyboard on load.",
      },
    },
  },
  render: () => ({
    template: `<lc-card-quota-focus-demo />`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const card = await waitFor(() => {
      const c = canvasElement.querySelectorAll<HTMLElement>('lc-card .card[role="button"]')[1];
      expect(c).toBeTruthy();
      return c;
    });
    card.focus();
    await userEvent.keyboard('{Enter}');
    const close = await waitFor(() => {
      const b = canvasElement.querySelector<HTMLButtonElement>('section lc-button button');
      expect(b).not.toBeNull();
      expect(canvasElement.ownerDocument.activeElement).toBe(b);
      return b as HTMLButtonElement;
    });
    close.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => {
      const active = canvasElement.ownerDocument.activeElement as HTMLElement | null;
      expect(active?.getAttribute('role')).toBe('button');
      expect(active?.getAttribute('aria-label')).toBe('Projekte: 3 von 5, Beleg öffnen');
    });
  },
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';
type StoryDensity = 'compact' | 'roomy';

const textSizeArgType = {
  control: 'inline-radio',
  options: ['200%', '100%'],
  description:
    "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
  table: { defaultValue: { summary: "'200%'" } },
} as const;

const densityArgType = {
  control: 'inline-radio',
  options: ['compact', 'roomy'],
  description:
    "`data-lc-density` on the wrapper. On a phone the gutter is 17 px and the padding of an `lg` card 24 px in both densities (since 4.1), at both text sizes. Story only, not a component input",
  table: { defaultValue: { summary: "'roomy'" } },
} as const;

const LARGE_TEXT_STYLE = `<style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`;

/** Two page cards in one language: a message sent with its action, early access closed. */
const pageCards = (lang: 'de' | 'en', level: 1 | 2, sent: string, sentText: string, action: string, closed: string, closedText: string) => `
  <div lang="${lang}" style="display: flex; flex-direction: column; gap: 24px;">
    <lc-container size="sm">
      <lc-card variant="outlined" borderRadius="lg" padding="lg">
        <lc-page-header size="default" [headingLevel]="${level}" [noPaddingX]="true" paddingTop="none" title="${sent}" />
        <lc-typography variant="body1">${sentText}</lc-typography>
        <div style="margin-top: 24px; --lc-button-overflow-wrap: anywhere; hyphens: auto;">
          <lc-button variant="primary" size="lg" fullWidth="mobile">${action}</lc-button>
        </div>
      </lc-card>
    </lc-container>
    <lc-container size="sm">
      <lc-card variant="outlined" borderRadius="lg" padding="lg">
        <lc-page-header size="default" [headingLevel]="2" [noPaddingX]="true" paddingTop="none" title="${closed}" />
        <lc-typography variant="body1">${closedText}</lc-typography>
      </lc-card>
    </lc-container>
  </div>`;

/**
 * Since 3.60.1: a page card on a phone with large text. Below 481 px the gutter
 * and the card padding keep their px value, so the column keeps its width and
 * the titles stay in the card.
 */
export const PageCardLargeText: StoryObj<CardComponent & { textSize: StoryTextSize; density: StoryDensity }> = {
  name: 'Page Card at 200 % Text (phone)',
  decorators: [moduleMetadata({ imports: [ContainerComponent, PageHeaderComponent, TypographyComponent, ButtonComponent] })],
  args: { textSize: '200%', density: 'roomy' },
  argTypes: { textSize: textSizeArgType, density: densityArgType },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize', 'density'] },
    docs: {
      description: {
        story:
          "Since 3.60.1: two page cards after a form, `lc-container size=\"sm\"` around `lc-card padding=\"lg\"` with an `lc-page-header size=\"title\"`, at 200 % root text in the `roomy` density. The gutter and the card padding keep their size, so the text column keeps its width, and „Nachricht gesendet“ stays inside the card in WebKit too. The button's side padding stops at 24 px too, so „Zur Startseite“ takes two lines at 360 px instead of three. The action block sets `--lc-button-overflow-wrap: anywhere` and `hyphens: auto`, so a word wider than the label room breaks with a hyphen (320 px). German, then English. Open it in the canvas at 360 or 320 px.",
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" [attr.data-lc-density]="density" style="background: var(--lc-sheet); padding: 24px 0; display: flex; flex-direction: column; gap: 24px; overflow-wrap: break-word;">
        ${pageCards('de', 1, 'Nachricht gesendet', 'Wir haben deine Nachricht bekommen und melden uns so bald wie möglich.', 'Zur Startseite', 'Frühzugang geschlossen', 'Der Frühzugang nimmt gerade keine neuen Anmeldungen an.')}
        ${pageCards('en', 2, 'Message sent', 'We have received your message and will answer as soon as we can.', 'Back to the start page', 'Early access is closed', 'Early access takes no new sign-ups right now.')}
      </div>
      ${LARGE_TEXT_STYLE}`,
  }),
};

/** Card padding per density and `padding`, in px: on a phone and from 768 px. */
const DENSITY_PADDINGS = [
  { density: 'compact', cards: [{ padding: 'lg', phone: 24, px: 24 }, { padding: 'md', phone: 17, px: 17 }, { padding: 'sm', phone: 12, px: 12 }, { padding: 'xs', phone: 8, px: 8 }] },
  { density: 'roomy', cards: [{ padding: 'lg', phone: 24, px: 30 }, { padding: 'md', phone: 17, px: 22 }, { padding: 'sm', phone: 12, px: 14 }, { padding: 'xs', phone: 8, px: 10 }] },
];

/**
 * Every `padding` in both densities. The steps are px values, so they keep their
 * order at 200 % text. On a phone the roomy steps are the compact ones (since 4.1).
 */
export const DensityPaddingsLargeText: StoryObj<CardComponent & { textSize: StoryTextSize }> = {
  name: 'Paddings per Density at 200 % Text (phone)',
  decorators: [moduleMetadata({ imports: [ContainerComponent] })],
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize'] },
    docs: {
      description: {
        story:
          '`padding` `lg`, `md`, `sm` and `xs` in an `lc-container` per `data-lc-density`, at 200 % root text. Each step keeps the px value named in the card at every text size, so the text column keeps its room. Below 768 px the steps of `roomy` are those of `compact` (since 4.1). Open it in the canvas at 360 px.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, densities: DENSITY_PADDINGS },
    template: `
      <div lang="en" [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 24px 0; display: flex; flex-direction: column; gap: 32px; overflow-wrap: break-word;">
        @for (block of densities; track block.density) {
          <div [attr.data-lc-density]="block.density">
            <lc-container size="sm">
              <div style="display: flex; flex-direction: column; gap: 12px;">
                @for (card of block.cards; track card.padding) {
                  <lc-card variant="outlined" [padding]="card.padding">
                    <p style="margin: 0;">{{ block.density }} · {{ card.padding }} · <span class="on-phone">{{ card.phone }}</span><span class="from-768">{{ card.px }}</span>&nbsp;px</p>
                  </lc-card>
                }
              </div>
            </lc-container>
          </div>
        }
      </div>
      <style>.from-768 { display: none; } @media (min-width: 768px) { .on-phone { display: none; } .from-768 { display: inline; } }</style>
      ${LARGE_TEXT_STYLE}`,
  }),
};

/** A link card and a collapsible card whose titles are wider than the title column at 200 % text. */
const longTitleCards = (lang: 'de' | 'en', link: string, linkText: string, rules: string, rulesText: string) => `
  <div lang="${lang}" style="display: flex; flex-direction: column; gap: 16px;">
    <lc-card variant="outlined" [headingLevel]="2" icon="chart-bar" title="${link}" href="#/sources/catalogue">
      <p style="margin: 0; font-size: var(--lc-font-size-sm); hyphens: auto; overflow-wrap: break-word; color: var(--lc-ink-2);">${linkText}</p>
    </lc-card>
    <lc-card variant="outlined" [headingLevel]="2" icon="file-text" iconSize="sm" title="${rules}" [collapsible]="true">
      <p style="margin: 0; font-size: var(--lc-font-size-sm); hyphens: auto; overflow-wrap: break-word; color: var(--lc-ink-2);">${rulesText}</p>
    </lc-card>
  </div>`;

/**
 * Since 3.60.1 (WCAG 1.4.4): the card's own title on a phone with large text. It
 * takes a line of its own under the icon when it doesn't fit beside it; only a
 * word wider than that line breaks, inside the card.
 */
export const TitlesLargeText: StoryObj<CardComponent & { textSize: StoryTextSize }> = {
  name: 'Card Titles at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize'] },
    docs: {
      description: {
        story:
          'Since 3.60.1: `title` in a link card (`href`, `icon`) and in a `collapsible` card (`iconSize="sm"`) at 200 % root text. A title that doesn\'t fit beside its icon takes the line under it, so „Zuordnung“ and "management" stay whole at 360 px; a word wider than that line breaks inside the card, from 12 letters with a hyphen in the page\'s `lang`. Before, "Service management" ended 40 px past the card and „Zuordnung“ lay on the chevron. At 100 % (`textSize`) nothing changes. German, then English. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 16px; display: flex; flex-direction: column; gap: 32px;">
        ${longTitleCards('de', 'Leistungsverrechnung', 'Schlüssel und Mengen aus der Leistungsverrechnung.', 'Direkte Zuordnung', 'Kosten gehen ohne Schlüssel an eine Kostenstelle.')}
        ${longTitleCards('en', 'Service management', 'Keys and quantities from service management.', 'Direct allocation', 'Costs go to one cost centre without a key.')}
      </div>
      ${LARGE_TEXT_STYLE}`,
  }),
};

/** A plain, a link and a collapsible card with a count, their titles cut by `truncateTitle`. */
const truncatedTitleCards = (lang: 'de' | 'en', notes: [string, string], contracts: [string, string], rules: [string, string]) => `
  <div lang="${lang}" style="display: flex; flex-direction: column; gap: 16px;">
    <lc-card variant="outlined" [headingLevel]="2" title="${notes[0]}" badge="128" [truncateTitle]="true">
      <p style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">${notes[1]}</p>
    </lc-card>
    <lc-card variant="outlined" [headingLevel]="2" title="${contracts[0]}" badge="12" [truncateTitle]="true" href="#/customers">
      <p style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">${contracts[1]}</p>
    </lc-card>
    <lc-card variant="outlined" [headingLevel]="2" title="${rules[0]}" badge="7" [truncateTitle]="true" [collapsible]="true">
      <p style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">${rules[1]}</p>
    </lc-card>
  </div>`;

/** Since 4.1: a cut title shows two lines at enlarged text; one line would hold only a few letters. */
export const TruncatedTitlesLargeText: StoryObj<CardComponent & { textSize: StoryTextSize | '150%' }> = {
  name: 'Truncated Titles at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: { textSize: { ...textSizeArgType, options: ['200%', '150%', '100%'] } },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize'] },
    docs: {
      description: {
        story:
          'Since 4.1: `truncateTitle` at 150 % and 200 % root text (`textSize`): the title of a plain, a link and a `collapsible` card shows up to two lines before the „…“, because one line holds only a few letters there. The count beside it never shrinks. The full title stays the heading\'s `title` attribute, and a screen reader reads all of it. At 100 % it keeps its one line. German, then English. Open it in the canvas at 360 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 16px; display: flex; flex-direction: column; gap: 32px;">
        ${truncatedTitleCards(
          'de',
          ['Offene Lieferscheine von Oktober bis Dezember 2026', 'Der letzte kam heute Morgen dazu.'],
          ['Pflegeverträge der Innenhöfe und Dachgärten nach Kunden', 'Drei laufen in diesem Jahr aus.'],
          ['Regeln für die Verteilung der Kosten auf alle Projekte', 'Die Regeln gelten ab Januar.'],
        )}
        ${truncatedTitleCards(
          'en',
          ['Open delivery notes from October to December 2026', 'The last one came in this morning.'],
          ['Maintenance contracts of courtyards and roof gardens by customer', 'Three end this year.'],
          ['Rules for sharing the costs between all projects', 'The rules apply from January.'],
        )}
      </div>
      ${LARGE_TEXT_STYLE}
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="150%"]) { font-size: 150%; }</style>`,
  }),
};

/** Three heads whose parts don't fit on one line at 200 % text: icon and badge, badge and action, icon, action and chevron. */
const fullHeadCards = (
  lang: 'de' | 'en',
  source: { title: string; badge: string; subtitle: string; text: string },
  members: { title: string; subtitle: string; action: string; text: string },
  centres: { title: string; subtitle: string; action: string; text: string },
) => `
  <div lang="${lang}" style="display: flex; flex-direction: column; gap: 16px;">
    <lc-card variant="outlined" [headingLevel]="2" icon="database" iconSize="sm" iconVariant="subtle" title="${source.title}" subtitle="${source.subtitle}">
      <lc-badge card-badge tone="warning" [rounded]="true" [dot]="true">${source.badge}</lc-badge>
      <p style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">${source.text}</p>
    </lc-card>
    <lc-card variant="outlined" [headingLevel]="2" title="${members.title}" badge="12" subtitle="${members.subtitle}">
      <lc-button card-header-action variant="primary" size="sm"><lc-icon slot="icon-before" name="plus" size="xs" [decorative]="true" />${members.action}</lc-button>
      <p style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">${members.text}</p>
    </lc-card>
    <lc-card variant="outlined" [headingLevel]="2" icon="file-text" iconSize="sm" title="${centres.title}" subtitle="${centres.subtitle}" [collapsible]="true">
      <lc-button card-header-action variant="ghost" [iconOnly]="true" ariaLabel="${centres.action}">
        <lc-icon name="plus" size="sm" [decorative]="true" />
      </lc-button>
      <p style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">${centres.text}</p>
    </lc-card>
  </div>`;

/**
 * Since 3.60.1 (WCAG 1.4.4): the card head with a badge, an action and the
 * chevron at enlarged text. Its parts wrap inside the head.
 */
export const HeadsLargeText: StoryObj<CardComponent & { textSize: StoryTextSize }> = {
  name: 'Card Heads at 200 % Text (phone)',
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize'] },
    docs: {
      description: {
        story:
          "Since 3.60.1: three heads at 200 % root text: an `icon` with an `lc-badge` in `[card-badge]`, a `badge` count with a `[card-header-action]` button, and a `collapsible` card with an icon-only action. From 125 % text size (a 20 px root), at every width, icon, title, action and chevron wrap inside the head where they don't fit on one line, and the badge wraps under the title; the chevron stays at the end of the action's line, or of the title's line without an action. Before, a badge ended up to 188 px past the card and an action lay on the title. At 100 % (`textSize`) nothing changes. CSS only, so it holds before JavaScript. German, then English. Open it in the canvas at 360 or 320 px.",
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 16px; display: flex; flex-direction: column; gap: 32px;">
        ${fullHeadCards(
          'de',
          { title: 'Datenquelle', badge: 'Veraltet', subtitle: 'Zuletzt vor 3 Tagen abgeglichen', text: 'Die Zahlen können abweichen.' },
          { title: 'Mitglieder', subtitle: 'Personen mit Zugriff', action: 'Einladen', text: 'Zwei Einladungen sind offen.' },
          { title: 'Kostenstellen', subtitle: '7 Regeln', action: 'Regel hinzufügen', text: 'Die Regeln gelten ab Januar.' },
        )}
        ${fullHeadCards(
          'en',
          { title: 'Data source', badge: 'Out of date', subtitle: 'Last synced 3 days ago', text: 'The figures may differ.' },
          { title: 'Members', subtitle: 'People with access', action: 'Invite', text: 'Two invitations are open.' },
          { title: 'Cost centres', subtitle: '7 rules', action: 'Add rule', text: 'The rules apply from January.' },
        )}
      </div>
      ${LARGE_TEXT_STYLE}`,
  }),
};

const day = (date: number) => new Date(2026, 10, date);

/** Since 4.0: a part that is a card by itself leaves out its frame in a card and uses the whole width. */
export const PartsInACard: Story = {
  name: 'Parts in a card',
  decorators: [moduleMetadata({ imports: [ChatComponent, DiffViewerComponent, GanttChartComponent, LogViewerComponent, TreeViewComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: no card in a card. `lc-table`, `lc-gantt-chart`, `lc-calendar`, `lc-assignment`, `lc-diff-viewer`, `lc-log-viewer`, `lc-document-viewer`, `lc-dependency-viewer`, `lc-chat` and `lc-notification-center` have a frame of their own on the page and none in an `lc-card`, `lc-drawer`, `lc-modal` or `lc-popover`. Directly in the body they run from edge to edge and end in the corners of the card. The rows of `lc-list` and `lc-tree-view` line up with the text there. `framed` sets the frame by hand.',
      },
    },
  },
  render: () => ({
    props: {
      today: day(17),
      tasks: [
        { id: 't9', title: 'Have the substrate delivered', start: day(9), end: day(18), progress: 50 },
        { id: 't10', title: 'Book the crane for Monday', start: day(16), end: day(20), progress: 0 },
        { id: 't11', title: 'Sign off the waterproofing', start: day(18), end: day(24), progress: 20 },
      ] satisfies GanttTask[],
      lines: [
        { text: 'Zone 1 watered for 12 min', level: 'info', timestamp: new Date(2026, 10, 17, 4, 0), source: 'zone-1' },
        { text: 'Zone 3 left out: rain', level: 'warn', timestamp: new Date(2026, 10, 17, 4, 22), source: 'zone-3' },
        { text: 'The flow sensor does not answer', level: 'error', timestamp: new Date(2026, 10, 17, 4, 30), source: 'flow' },
      ] satisfies LogLine[],
      before: 'Herb beds: 12 m²\nLawn: 40 m²\nTerrace: 18 m²',
      after: 'Herb beds: 16 m²\nLawn: 36 m²\nTerrace: 18 m²',
      nodes: [
        { name: 'Plans', type: 'folder', expanded: true, children: [{ name: 'planting-plan-v3.pdf', type: 'file' }, { name: 'planting-plan-v2.pdf', type: 'file' }] },
        { name: 'Delivery notes', type: 'folder', children: [] },
      ] satisfies TreeNode[],
      messages: [
        { id: 'q', role: 'user', content: 'Is the crane booked?', name: 'Marlene Lindqvist', timestamp: new Date(2026, 10, 17, 9, 15) },
        { id: 'a', role: 'agent', content: 'Not yet. The task is open, Jonas Weber has it.', name: 'Assistant', timestamp: new Date(2026, 10, 17, 9, 15) },
      ] satisfies ChatMessage[],
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr)); gap: 14px;">
        <lc-card style="grid-column: 1 / -1;" title="Schedule" variant="outlined"><lc-gantt-chart [tasks]="tasks" [today]="today" labelsHeader="Tasks" /></lc-card>
        <lc-card title="Irrigation control" variant="outlined"><lc-log-viewer [lines]="lines" [showTimestamps]="true" height="200px" locale="en-GB" /></lc-card>
        <lc-card title="Planting plan" subtitle="Version 2 to 3" variant="outlined"><lc-diff-viewer [oldText]="before" [newText]="after" mode="inline" /></lc-card>
        <lc-card title="Files" variant="outlined"><lc-tree-view [nodes]="nodes" /></lc-card>
        <lc-card title="Assistant" variant="outlined"><lc-chat style="height: 340px;" [messages]="messages" [showHeader]="false" /></lc-card>
      </div>`,
  }),
};

/** A component of a page around the card: what the page projects through it stands in the card. */
@Component({
  selector: 'lc-story-panel',
  imports: [CardComponent],
  providers: [provideSurface()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-card variant="outlined" [title]="title()"><ng-content /></lc-card>`,
})
class StoryPanelComponent {
  readonly title = input.required<string>();
}

/** Since 4.1: a list, a table and a chart look the same in a card and in a component around it. */
export const InAWrapper: Story = {
  name: 'In A Wrapper',
  decorators: [moduleMetadata({ imports: [GanttChartComponent, ListComponent, TableComponent, StoryPanelComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: a component of your own around the card. A list, a table or a chart leaves its own frame out in a card, but what a page projects through a component can\'t see the card in it and draws a second frame. `provideSurface()` in the `providers` of that component tells it (`import { CardComponent, provideSurface } from \'@lifecorner/angular-ui-kit/card\'`). Here each part stands directly in an `lc-card` and then in `lc-story-panel`, a component with that line and the template `<lc-card [title]="title()"><ng-content /></lc-card>`: both look the same. It serves a component around `lc-drawer`, `lc-modal` or `lc-popover` too. Leave it out where the component draws none of the four, because its content would have no frame at all; `[framed]="true"` gives one part its frame back.',
      },
    },
  },
  render: () => ({
    props: {
      today: day(17),
      items: [
        { label: 'Have the substrate delivered', subtitle: 'Jonas Weber', metadata: '25 Nov' },
        { label: 'Book the crane for Monday', subtitle: 'Jonas Weber', metadata: '17 Nov' },
        { label: 'Sign off the waterproofing', subtitle: 'Emil Sandoval', metadata: '24 Nov' },
      ] satisfies ListItem[],
      columns: [
        { key: 'task', label: 'Task', phone: 'title' },
        { key: 'assignee', label: 'Assignee', phone: 'meta' },
        { key: 'due', label: 'Due', align: 'end', phone: 'detail' },
      ] satisfies TableColumn[],
      rows: [
        { id: 't9', task: 'Have the substrate delivered', assignee: 'Jonas Weber', due: '25 Nov' },
        { id: 't10', task: 'Book the crane for Monday', assignee: 'Jonas Weber', due: '17 Nov' },
        { id: 't11', task: 'Sign off the waterproofing', assignee: 'Emil Sandoval', due: '24 Nov' },
      ],
      tasks: [
        { id: 't9', title: 'Have the substrate delivered', start: day(17), end: day(25), progress: 50 },
        { id: 't10', title: 'Book the crane for Monday', start: day(12), end: day(17), progress: 0 },
        { id: 't11', title: 'Sign off the waterproofing', start: day(10), end: day(24), progress: 80 },
      ] satisfies GanttTask[],
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr)); gap: 14px; align-items: start;">
        <lc-card title="List in a card" variant="outlined"><lc-list [items]="items" [showDividers]="true" /></lc-card>
        <lc-story-panel title="List through a component"><lc-list [items]="items" [showDividers]="true" /></lc-story-panel>
        <lc-card title="Table in a card" variant="outlined"><lc-table idKey="id" [columns]="columns" [data]="rows" caption="Tasks" [showCaption]="false" /></lc-card>
        <lc-story-panel title="Table through a component"><lc-table idKey="id" [columns]="columns" [data]="rows" caption="Tasks" [showCaption]="false" /></lc-story-panel>
        <lc-card title="Schedule in a card" variant="outlined"><lc-gantt-chart [tasks]="tasks" [today]="today" labelsHeader="Tasks" /></lc-card>
        <lc-story-panel title="Schedule through a component"><lc-gantt-chart [tasks]="tasks" [today]="today" labelsHeader="Tasks" /></lc-story-panel>
      </div>`,
  }),
};

const euros = (value: unknown) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' }).format(Number(value));

/** Since 4.1: the card sets the distance between its parts, so a table between two sentences keeps its edges. */
export const BodyGap: Story = {
  name: 'Gap Between the Parts',
  decorators: [moduleMetadata({ imports: [ListComponent, TableComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `--lc-card-body-gap` is the distance between the parts projected into the body (default `0`). `var(--lc-gap)` is the usual one and follows the density; here it is set once, on the element around the cards. Directly in the body a table runs from edge to edge, its text lines up with the title, and as the last part it ends in the corners of the card. In an element of your own around the parts it does none of that, so the hook takes the place of such an element. A list runs to the side edges with `flush`. Head and footer keep their distances, and a closed card shows no gap. The margin of a part adds to the gap, so the sentences here have none.',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'number', label: 'Invoice', phone: 'title' },
        { key: 'customer', label: 'Customer', phone: 'meta' },
        { key: 'amount', label: 'Amount', align: 'end', formatter: euros, phone: 'detail' },
      ] satisfies TableColumn[],
      open: [
        { number: 'INV-2026-0409', customer: 'Tannlicht Cinema', amount: 1240.5 },
        { number: 'INV-2026-0410', customer: 'Hotel Morgenbucht', amount: 29400 },
        { number: 'INV-2026-0411', customer: 'Rotkessel Coffee Roasters', amount: 890 },
      ],
      openSum: { number: 'Total', amount: 31530.5 },
      paid: [
        { number: 'INV-2026-0405', customer: 'Talbrück City Library', amount: 12480 },
        { number: 'INV-2026-0406', customer: 'Talbrück City Library', amount: 18720 },
        { number: 'INV-2026-0407', customer: 'Hotel Morgenbucht', amount: 25200 },
      ],
      paidSum: { number: 'Total', amount: 56400 },
      tasks: [
        { id: 't1', label: 'Book the crane for Monday', subtitle: 'Jonas Weber', metadata: '17 Nov' },
        { id: 't2', label: 'Plan the irrigation', subtitle: 'Emil Sandoval', metadata: '19 Nov' },
        { id: 't3', label: 'Order the raised beds', subtitle: 'Ben Ito', metadata: '20 Nov' },
        { id: 't4', label: 'Write the terrace proposal', subtitle: 'Aylin Demir', metadata: '20 Nov' },
      ] satisfies ListItem[],
    },
    template: `
      <div class="parts">
        <lc-card title="Open invoices" variant="outlined">
          <p>Each one is due 30 days after its date.</p>
          <lc-table idKey="number" [columns]="columns" [data]="open" [footerRow]="openSum" caption="Open invoices" [showCaption]="false" />
          <p>A reminder goes out one week later.</p>
        </lc-card>
        <lc-card title="Paid this month" variant="outlined">
          <p>All three are booked.</p>
          <lc-table idKey="number" [columns]="columns" [data]="paid" [footerRow]="paidSum" caption="Paid this month" [showCaption]="false" />
        </lc-card>
        <lc-card title="Site diary" variant="outlined" [collapsible]="true">
          <p>The waterproofing on the north side passed its test.</p>
          <p>The substrate comes on Wednesday, two days later than planned.</p>
          <p>Rain from noon, so the crew built the plant boxes indoors.</p>
          <div card-footer>Jonas Weber, 17 November</div>
        </lc-card>
        <lc-card title="Tasks of the week" variant="outlined">
          <p>All four are due by Friday.</p>
          <lc-list [items]="tasks" [flush]="true" [clickable]="true" [showDividers]="true" [showChevron]="true" />
          <p>Five more are due next week.</p>
        </lc-card>
      </div>
      <style>
        .parts { --lc-card-body-gap: var(--lc-gap); display: grid; align-items: start; gap: var(--lc-gap); }
        .parts lc-card { height: auto; }
        .parts p { margin: 0; }
        @media (min-width: 768px) { .parts { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      </style>`,
  }),
};

/** Since 4.1: the accent border on the one card that asks for something. */
export const Highlighted: Story = {
  name: 'Highlighted',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `highlighted` draws the border in the accent colour (at least 3:1 on the page and on the card), for the one card of a page that asks for something. Only the border changes: the card keeps its size, has no tint as with `selected`, and a screen reader hears nothing of it, so the text says what is asked. Here once on a plain, a clickable and a link card, each beside one without it. Hover keeps the line; in forced colours it is 2 px in the colour of the selection.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px; max-width: 720px;">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 14px; align-items: start;">
          <lc-card variant="outlined" [headingLevel]="2" title="Sign off the waterproofing" subtitle="Halmgrund green roof" [highlighted]="true">
            <p style="margin: 0;">Emil Sandoval waits for your approval.</p>
          </lc-card>
          <lc-card variant="outlined" [headingLevel]="2" title="Have the substrate delivered" subtitle="Halmgrund green roof">
            <p style="margin: 0;">Jonas Weber has it in progress.</p>
          </lc-card>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 14px; align-items: start;">
          <lc-card variant="outlined" [headingLevel]="2" title="Halmgrund green roof" subtitle="Halmgrund Housing" [clickable]="true" [highlighted]="true">
            <p style="margin: 0;">Delayed, due on 11 December.</p>
          </lc-card>
          <lc-card variant="outlined" [headingLevel]="2" title="Morgenbucht roof garden" subtitle="Hotel Morgenbucht" [clickable]="true">
            <p style="margin: 0;">In progress, due on 18 December.</p>
          </lc-card>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 14px; align-items: start;">
          <lc-card variant="outlined" [headingLevel]="2" title="Irrigation runs twice at night" subtitle="Hotel Morgenbucht" href="#/support/2041" [highlighted]="true">
            <p style="margin: 0;">High priority, nobody has it yet.</p>
          </lc-card>
          <lc-card variant="outlined" [headingLevel]="2" title="Outdoor light flickers" subtitle="Tannlicht Cinema" href="#/support/2046">
            <p style="margin: 0;">Medium priority, open since Monday.</p>
          </lc-card>
        </div>
      </div>`,
  }),
};

/** Since 4.1: a quiet card quietens only its own icons. */
export const MutedWithIconTile: Story = {
  name: 'Muted With Icon Tile',
  decorators: [moduleMetadata({ imports: [ButtonComponent, IconTileComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: in `variant="muted"` the icon of an icon tile, a button or a badge keeps the colour of that part. Only an icon of the card\'s own content is quiet (`--lc-ink-3`), here the one before "Whole team". Before, every icon in the card was grey and hardly showed on a coloured tile.',
      },
    },
  },
  render: () => ({
    template: `
      <lc-card variant="muted" title="Absences" subtitle="Comes in January" style="max-width: 400px;">
        <lc-icon-tile card-header-start icon="calendar" [accent]="3" />
        <lc-badge card-badge tone="info" icon="clock">Soon</lc-badge>
        <p style="display: flex; align-items: center; gap: 8px; margin: 0 0 14px;">
          <lc-icon name="users" size="sm" [decorative]="true" />Whole team
        </p>
        <lc-button variant="primary" size="sm"><lc-icon slot="icon-before" name="bell" size="xs" [decorative]="true" />Tell me when it is there</lc-button>
      </lc-card>`,
  }),
};

/** Since 4.1: a picture of your own before the title. */
export const HeaderStart: Story = {
  name: 'Header Start',
  decorators: [moduleMetadata({ imports: [ButtonComponent, IconTileComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `[card-header-start]` takes a small picture before the title, here `lc-icon-tile` with the colour of an area. It stands where the built-in `icon` stands, 14 px before the title: at the height of the title when there is a subtitle, centred when there is none and in every collapsible head. In a collapsible or a link card a click on it opens the card; a button in it (the star of the last card) does only its own click. In `dir="rtl"` it stands at the right. An empty slot takes no room.',
      },
    },
  },
  render: () => ({
    props: { starred: true },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 14px; align-items: start;">
        <lc-card variant="outlined" [headingLevel]="2" title="Irrigation" subtitle="Ostkai courtyard">
          <lc-icon-tile card-header-start icon="droplet" [accent]="5" />
          <p style="margin: 0;">Drip lines and sensors that water only when the soil is dry.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Lighting">
          <lc-icon-tile card-header-start icon="light-bulb" [accent]="4" />
          <p style="margin: 0;">Path and accent lights on timers, low voltage throughout.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Garden care">
          <lc-icon-tile card-header-start icon="heart" size="sm" [accent]="3" />
          <p style="margin: 0;">14 visits a month.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Green roofs" subtitle="Halmgrund green roof">
          <lc-icon-tile card-header-start icon="home" [accent]="2" />
          <lc-button card-header-action variant="ghost" [iconOnly]="true" ariaLabel="Add a roof"><lc-icon name="plus" size="sm" [decorative]="true" /></lc-button>
          <p style="margin: 0;">Extensive or intensive, from sedum mats to roof gardens.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Courtyards" [collapsible]="true">
          <lc-icon-tile card-header-start icon="building-library" [accent]="1" />
          <p style="margin: 0;">The Ostkai courtyard is being planned.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Planning" href="#/services/planning">
          <lc-icon-tile card-header-start icon="pencil" [accent]="6" />
          <p style="margin: 0;">Aylin Demir draws the plans.</p>
        </lc-card>
        <div dir="rtl">
          <lc-card variant="outlined" [headingLevel]="2" title="Irrigation" subtitle="Right to left">
            <lc-icon-tile card-header-start icon="droplet" [accent]="5" />
            <lc-button card-header-action variant="ghost" [iconOnly]="true" ariaLabel="Add a zone"><lc-icon name="plus" size="sm" [decorative]="true" /></lc-button>
            <p style="margin: 0;">Zone 1 ran for 12 minutes.</p>
          </lc-card>
        </div>
        <lc-card variant="outlined" [headingLevel]="2" title="Morgenbucht roof garden" [collapsible]="true">
          <lc-button card-header-start variant="ghost" size="sm" [iconOnly]="true" ariaLabel="Star Morgenbucht roof garden" [ariaPressed]="starred" (clicked)="starred = !starred"><lc-icon name="star" size="sm" [decorative]="true" /></lc-button>
          <p style="margin: 0;">In progress, due on 18 December.</p>
        </lc-card>
      </div>`,
  }),
};

/** Since 4.1: the same with German titles. */
export const HeaderStartDe: Story = {
  name: 'Header Start De',
  decorators: [moduleMetadata({ imports: [ButtonComponent, IconTileComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `lc-icon-tile` in `[card-header-start]` with German titles: „Bewässerung“ with a subtitle, „Beleuchtung“ without one, a 26 px tile, a head with an action, a collapsible card and a link card.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 14px; align-items: start;">
        <lc-card variant="outlined" [headingLevel]="2" title="Bewässerung" subtitle="Innenhof Ostkai">
          <lc-icon-tile card-header-start icon="droplet" [accent]="5" />
          <p style="margin: 0;">Tropfleitungen und Sensoren, die nur bei trockenem Boden gießen.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Beleuchtung">
          <lc-icon-tile card-header-start icon="light-bulb" [accent]="4" />
          <p style="margin: 0;">Weg- und Akzentlicht mit Zeitschaltung, durchgehend Niedervolt.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Gartenpflege">
          <lc-icon-tile card-header-start icon="heart" size="sm" [accent]="3" />
          <p style="margin: 0;">14 Termine im Monat.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Dachbegrünung" subtitle="Gründach Halmgrund">
          <lc-icon-tile card-header-start icon="home" [accent]="2" />
          <lc-button card-header-action variant="ghost" [iconOnly]="true" ariaLabel="Dach hinzufügen"><lc-icon name="plus" size="sm" [decorative]="true" /></lc-button>
          <p style="margin: 0;">Extensiv oder intensiv, von der Sedummatte bis zum Dachgarten.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Innenhöfe" [collapsible]="true">
          <lc-icon-tile card-header-start icon="building-library" [accent]="1" />
          <p style="margin: 0;">Der Innenhof Ostkai ist in Planung.</p>
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Planung" href="#/services/planning">
          <lc-icon-tile card-header-start icon="pencil" [accent]="6" />
          <p style="margin: 0;">Aylin Demir zeichnet die Pläne.</p>
        </lc-card>
      </div>`,
  }),
};

/** Since 4.2: the distance below a head with a framed control. */
export const HeaderGapHookDe: Story = {
  name: 'Header Gap Hook De',
  decorators: [moduleMetadata({ imports: [ButtonComponent, ListComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: `--lc-card-header-gap` is the distance below the head (default `6px`, `4px` with `headerSize="sm"`). On a phone a framed control beside the title is 44 px high and stands 1 px above the content; `12px` gives it 7 px. The first card has the default, the second one the hook.',
      },
    },
  },
  render: () => ({
    props: {
      shifts: [
        { id: 'crane', title: 'Kran', description: '9:00 bis 10:30, Tor Süd' },
        { id: 'substrate', title: 'Substrat', description: '11:00 bis 12:00, Dach' },
      ],
    },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 14px; align-items: start; max-width: 720px;">
        <lc-card variant="outlined" [headingLevel]="2" title="Einsatzplan">
          <lc-button card-header-action variant="secondary">Heute</lc-button>
          <lc-list [items]="shifts" />
        </lc-card>
        <lc-card variant="outlined" [headingLevel]="2" title="Einsatzplan" style="--lc-card-header-gap: 12px">
          <lc-button card-header-action variant="secondary">Heute</lc-button>
          <lc-list [items]="shifts" />
        </lc-card>
      </div>`,
  }),
};
