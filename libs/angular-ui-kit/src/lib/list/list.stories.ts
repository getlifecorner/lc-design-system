import { ChangeDetectionStrategy, Component } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';
import { ListComponent, type ListItem, type ListLinkClickEvent } from './list.component';
import { ListItemTemplateDirective } from './list-item-template.directive';
import { AvatarComponent } from '../avatar/avatar.component';
import { CardComponent } from '../card/card.component';
import { MoneyComponent } from '../money/money.component';
import { StatusDotComponent } from '../status-dot/status-dot.component';

/** The list of an app usually stands in a component of the app, not in the body of the card itself. */
@Component({
  selector: 'lc-story-project-tasks',
  standalone: true,
  imports: [ListComponent],
  template: `<lc-list [items]="tasks" [flush]="true" [clickable]="true" [showDividers]="true" [showChevron]="true" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ProjectTasksComponent {
  readonly tasks: ListItem[] = [
    { id: 't1', label: 'Order the raised beds', subtitle: 'In progress · Ben Ito', metadata: '60%' },
    { id: 't2', label: 'Choose the lighting', subtitle: 'To do · Ben Ito', metadata: '0%' },
    { id: 't3', label: 'Agree the planting plan', subtitle: 'Done · Aylin Demir', metadata: '100%' },
  ];
}

/** The same tasks as the last part of a card. */
@Component({
  selector: 'lc-story-open-tasks',
  standalone: true,
  imports: [ListComponent],
  template: `<lc-list [items]="tasks" [flushEnd]="true" [clickable]="true" [showDividers]="true" [showChevron]="true" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OpenTasksComponent {
  readonly tasks: ListItem[] = [
    { id: 't1', label: 'Order the raised beds', subtitle: 'In progress · Ben Ito', metadata: '60%' },
    { id: 't2', label: 'Choose the lighting', subtitle: 'To do · Ben Ito', metadata: '0%', selected: true },
  ];
}

/**
 * Lists display structured item collections with rich content support.
 * Each item can have an avatar or icon, label with subtitle and description,
 * trailing badges, metadata, and action buttons. Supports card and default
 * variants, size options, selected state and optional dividers.
 */
const meta: Meta<ListComponent> = {
  title: 'Data Display/List',
  component: ListComponent,
  argTypes: {
    orientation: {
      control: 'select',
      options: ['vertical', 'horizontal'],
      description: 'Layout direction of list items',
      table: { defaultValue: { summary: 'vertical' } },
    },
    variant: {
      control: 'select',
      options: ['default', 'card'],
      description: 'Visual style: `default` (flat rows) or `card` (each row a mini-card with a hairline and a 12 px corner; a hover tint, no shadow)',
      table: { defaultValue: { summary: 'default' } },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Row size: the side padding of the rows (`sm` 12 px, `md` 17 px, `lg` 20 px) and the room of the icon (32, 38 and 48 px)',
      table: { defaultValue: { summary: 'md' } },
    },
    showDividers: { description: 'Show separator lines between items', table: { defaultValue: { summary: 'false' } } },
    framed: {
      control: 'boolean',
      description: 'Since 4.0: the list as one card (hairline, card corners, surface), like `lc-table`\'s `framed`',
      table: { defaultValue: { summary: 'false' } },
    },
    flush: {
      control: 'boolean',
      description:
        'Since 4.1: the rows run to the side edges of the card, drawer, modal or popover around the list, and their texts stay in line with its heading. Works at any depth, also in a component of your own. Without effect outside such a surface, with `framed` and with `variant="card"`',
      table: { defaultValue: { summary: 'false' } },
    },
    flushEnd: {
      control: 'boolean',
      description:
        "Since 4.2: the list is the last part of its card or popover: as `flush`, and the last row also reaches the lower edge and closes the corners. Works at any depth; the element of your own around the list has to be the last one in the card's body and has no padding. In a card with a footer, a drawer or a modal it is `flush` only (see *Ends Its Card*)",
      table: { defaultValue: { summary: 'false' } },
    },
    clickable: {
      control: 'boolean',
      description:
        'Render rows as focusable buttons (Enter / Space emit itemClick). Set this whenever itemClick is handled. Since 3.3: only clickable rows get the pointer cursor and the hover background.',
      table: { defaultValue: { summary: 'false' } },
    },
    clampDescription: {
      control: 'boolean',
      description: 'Since 3.3: clamp each description to two lines (since 3.2). `false` shows reading text in full.',
      table: { defaultValue: { summary: 'true' } },
    },
    actionVariant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'link'],
      description: 'Since 3.3: variant of the built-in row action (`ListItem.action`).',
      table: { defaultValue: { summary: 'ghost' } },
    },
    actionTone: {
      control: 'select',
      options: [undefined, 'neutral', 'primary', 'success', 'warning', 'danger', 'info'],
      description: 'Since 4.0: meaning of the built-in row action, for example `danger` for *Remove*. Left out, the action has none.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    actionSize: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Since 3.3: size of the built-in row action — `xs` (24 px, since 3.2), `sm` (32 px), `md` (36 px) or `lg` (44 px), with a mouse; on a touch device all are at least 44 px high.',
      table: { defaultValue: { summary: 'xs' } },
    },
    showChevron: {
      control: 'boolean',
      description:
        'Since 3.36: ends every `clickable` or `href` row with a decorative `chevron-right` after badge, metadata and action; since 3.54: also after the content of an `lcListItem` template (a template that draws its own chevron must drop it). Plain rows get none; row height, focus ring and `actionClick` are unchanged',
      table: { defaultValue: { summary: 'false' } },
    },
    reserveChevron: {
      control: 'boolean',
      description:
        'Since 3.60: with `showChevron`, a row without a chevron (plain, not clickable, no href) keeps its room empty at its end, so in a list that mixes `href` and plain rows every row, and the amount an `lcListItem` template ends with, ends at one edge. Hidden: no text, no focus, nothing read',
      table: { defaultValue: { summary: 'false' } },
    },
    linkClick: {
      description:
        'Since 3.16: a plain left click on an `href` row ({ item, event }). Call `event.preventDefault()` and navigate with the router for in-app links; modified and middle clicks do not emit.',
      table: { defaultValue: { summary: '—' } },
    },
    loadingLabel: {
      control: 'text',
      description: 'Since 3.44: read after a `loading` row\'s text; rows with an `aria-label` get ", <loadingLabel>" appended. German „Wird geladen“',
      table: { defaultValue: { summary: "'Loading'" } },
    },
    headingLevel: {
      control: 'select',
      options: [2, 3, 4, 5, 6],
      description: 'Since 3.44: the `h2`–`h6` of heading items (`ListItem.heading`)',
      table: { defaultValue: { summary: '3' } },
    },
    multiColumn: {
      control: 'boolean',
      description:
        'Since 3.44: a vertical list flows into as many columns as fit (`--lc-list-column-width`, default 18rem; `--lc-list-column-gap`, default `--lc-space-6`). Rows never split, a heading stays with its first row; reading order is down each column',
      table: { defaultValue: { summary: 'false' } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
List component for displaying structured item collections.

Use for one name per item with an optional line or action; rows with columns to compare, sort, filter or select are \`lc-table\`.

**Key Features:**
- Vertical and horizontal layout orientations
- Variant styles (default, card)
- Three sizes (sm, md, lg)
- Optional dividers between items
- Avatar support (image URL or initials)
- Subtitle and description lines
- Trailing badges with color variants
- Metadata text (dates, sizes, counts)
- Action buttons with click events; since 3.3: \`actionVariant\`, \`actionSize\` and a per-row
  \`ListItem.actionAriaLabel\` when the visible label repeats on every row or is only a symbol
- Long unbroken texts wrap (since 3.3); pointer and hover only on \`clickable\` rows (since 3.3)
- Selected state: a tinted row and, since 3.33, \`aria-current="true"\` on the row element (pair it with a visible mark such as a badge)
- Accessible with ARIA list role; \`clickable\` rows are keyboard-operable
- Link rows (since 3.16): \`ListItem.href\` renders the row as a real \`<a href>\` (middle click, context menu; since 4.2 as high as a plain row: 42 px with a mouse, 48 px on touch);
  \`linkClick\` reports plain clicks for router navigation. A disabled item stays a plain row. Since 4.2 an \`action\`
  stands beside the link, not in it (see *Link Rows With Action*); an \`lcListItem\` template must hold no controls in \`href\` rows
- Since 3.34: \`focusItem(id, part = 'row')\` moves the focus to a row's button or link (\`'row'\`) or its action
  (\`'action'\`) after the next render, e.g. when the sheet that action opened closes; it does nothing for an
  unknown id or a row without that part (see *Focus Item*)
- Since 3.36: \`showChevron\` ends every \`clickable\` or \`href\` row with a decorative chevron (see *Chevron Rows*);
  Since 3.54: also rows drawn by an \`lcListItem\` template, after the template (see *Template Chevron Rows*)
- Since 3.37: a \`clickable\` row with an \`action\` holds a native button beside the action, so no control is nested in
  another (axe \`nested-interactive\`); the look, the names and the keys are unchanged. Labels hyphenate long
  (German) compounds in the page's \`lang\` (see *German Labels*)
- Since 3.39: \`ListItem.ariaLabel\` names the control of an \`href\` or \`clickable\` row (jump marks such as „Zu Lücken,
  3 offen“); a row with an action is named by its parts joined by commas, without the action (see *Jump Marks*)
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<ListComponent>;

export const Default: Story = {
  args: {
    items: [
      { label: 'Dashboard', icon: 'home' },
      { label: 'Projects', icon: 'folder' },
      { label: 'Team Members', icon: 'users' },
      { label: 'Settings', icon: 'cog-6-tooth' },
    ],
    variant: 'default',
    showDividers: true,
  },
};

export const CardVariant: Story = {
  name: 'Card Variant',
  args: {
    items: [
      { label: 'Quarterly Report', icon: 'document' },
      { label: 'Team Meeting Notes', icon: 'document' },
      { label: 'Product Roadmap', icon: 'document' },
    ],
    variant: 'card',
    showDividers: true,
  },
};

/** Since 4.0: `iconAccent` puts each row's icon in an `lc-icon-tile` of its area colour (the recently-opened row). */
export const WithIconTiles: Story = {
  name: 'With Icon Tiles',
  args: {
    framed: true,
    showDividers: true,
    items: [
      { id: 'plan', label: 'Garden plan 2027', subtitle: 'Edited today, 08:12', icon: 'document-text', iconAccent: 1, metadata: '2.4 MB' },
      { id: 'beds', label: 'Raised beds', subtitle: 'Shared with Ben Ito', icon: 'folder', iconAccent: 2, badge: 'Draft', badgeTone: 'neutral' },
      { id: 'water', label: 'Irrigation costs', subtitle: 'Yesterday, 17:40', icon: 'document', iconAccent: 3, badge: 'Over budget', badgeTone: 'warning' },
      { id: 'light', label: 'Lighting order', subtitle: 'Sent to supplier', icon: 'archive-box', iconAccent: 4, badge: 'Done', badgeTone: 'success' },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.0: `ListItem.iconAccent` (an `IconTileAccent`, 0 to 6) draws the row icon as an `lc-icon-tile` of 38 px in that area colour; the tile is decorative and the label names the row. Without `iconAccent` the icon stands bare. The divider starts at the text.',
      },
    },
  },
};

/** Since 4.0: `framed`, the list as one card; rows with a tile, a title, a second line and a trailing value or badge. */
export const Framed: Story = {
  name: 'Framed',
  args: {
    framed: true,
    showDividers: true,
    clickable: true,
    items: [
      { id: 'plan', label: 'Garden plan 2027', subtitle: 'Edited today, 08:12', icon: 'document-text', metadata: '2.4 MB' },
      { id: 'beds', label: 'Raised beds', subtitle: 'Shared with Ben Ito', icon: 'folder', badge: 'Draft', badgeTone: 'neutral' },
      { id: 'water', label: 'Irrigation costs', subtitle: 'Yesterday, 17:40', icon: 'document', badge: 'Over budget', badgeTone: 'warning' },
      { id: 'light', label: 'Lighting order', subtitle: 'Sent to supplier', icon: 'archive-box', badge: 'Done', badgeTone: 'success' },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.0: `framed` draws the list as a card (hairline, card corners, surface), like `lc-table`\'s `framed`. The dividers are inset by the row padding; a row is `--lc-row-height` high, and a row icon sits in a 38 px tile. Badges carry their tone with a word.',
      },
    },
  },
};

export const WithActions: Story = {
  name: 'With Action Buttons',
  args: {
    items: [
      { label: 'main-branch.yml', icon: 'document', action: 'View' },
      { label: 'deploy-staging.yml', icon: 'document', action: 'View' },
      { label: 'nightly-tests.yml', icon: 'document', action: 'View' },
    ],
    variant: 'default',
    showDividers: true,
  },
};

export const Horizontal: Story = {
  args: {
    items: [
      { label: 'Overview', icon: 'home' },
      { label: 'Analytics', icon: 'chart-bar' },
      { label: 'Reports', icon: 'document' },
      { label: 'Settings', icon: 'cog-6-tooth' },
    ],
    orientation: 'horizontal',
    variant: 'default',
  },
};

export const WithDisabled: Story = {
  name: 'With Disabled Items',
  args: {
    items: [
      { label: 'Active Feature', icon: 'check-circle' },
      { label: 'Beta Feature', icon: 'flask' },
      { label: 'Coming Soon', icon: 'lock-closed', disabled: true },
      { label: 'Deprecated', icon: 'x-circle', disabled: true },
    ],
    variant: 'default',
    showDividers: true,
  },
};

/** The action is only a symbol, so each row names it with `actionAriaLabel`. */
export const SettingsMenu: Story = {
  name: 'Settings Menu (Composition)',
  args: {
    items: [
      { label: 'General', icon: 'cog-6-tooth', action: '›', actionAriaLabel: 'Open General' },
      { label: 'Notifications', icon: 'bell', action: '›', actionAriaLabel: 'Open Notifications' },
      { label: 'Privacy & Security', icon: 'shield-check', action: '›', actionAriaLabel: 'Open Privacy & Security' },
      { label: 'Billing', icon: 'credit-card', action: '›', actionAriaLabel: 'Open Billing' },
      { label: 'Integrations', icon: 'puzzle-piece', action: '›', actionAriaLabel: 'Open Integrations' },
      { label: 'Delete Account', icon: 'trash' },
    ],
    variant: 'card',
    showDividers: true,
  },
};

export const WithSubtitles: Story = {
  name: 'With Subtitles',
  args: {
    items: [
      { label: 'Dashboard', subtitle: 'Overview of your projects', icon: 'home' },
      { label: 'Analytics', subtitle: 'Performance metrics & insights', icon: 'chart-bar' },
      { label: 'Team', subtitle: '12 members', icon: 'users' },
      { label: 'Settings', subtitle: 'Preferences & configuration', icon: 'cog-6-tooth' },
    ],
    showDividers: true,
  },
};

export const WithAvatars: Story = {
  name: 'With Avatars',
  args: {
    items: [
      { label: 'Marlene Lindqvist', subtitle: 'Founder and managing director', avatar: 'ML' },
      { label: 'Ben Ito', subtitle: 'Project lead', avatar: 'BI' },
      { label: 'Aylin Demir', subtitle: 'Landscape architect', avatar: 'AD' },
      { label: 'Jonas Weber', subtitle: 'Site manager', avatar: 'JW' },
    ],
    showDividers: true,
  },
};

export const WithBadges: Story = {
  name: 'With Badges',
  args: {
    items: [
      { label: 'Inbox', icon: 'inbox', badge: '24', badgeTone: 'primary' },
      { label: 'Drafts', icon: 'document', badge: '3', badgeTone: 'neutral' },
      { label: 'Sent', icon: 'paper-airplane', badge: '142', badgeTone: 'success' },
      { label: 'Spam', icon: 'shield-exclamation', badge: '7', badgeTone: 'danger' },
    ],
    showDividers: true,
  },
};

const sourceStatusItems = [
  { id: 'catalogue', label: 'Servicekatalog', subtitle: 'Heute, 08:12', icon: 'server', badge: 'Geladen', badgeTone: 'success' as const },
  { id: 'crm', label: 'CRM-Export', subtitle: 'Vor 9 Tagen', icon: 'document', badge: 'Veraltet', badgeTone: 'warning' as const },
  { id: 'erp', label: 'ERP-Schnittstelle', subtitle: 'Gestern, 23:40', icon: 'server', badge: 'Fehlgeschlagen', badgeTone: 'danger' as const },
  { id: 'stock', label: 'Lagerbestand', subtitle: 'Noch nie geladen', icon: 'archive-box', badge: 'Neu', badgeTone: 'primary' as const },
  { id: 'manual', label: 'Manuelle Liste', subtitle: 'Nicht veröffentlicht', icon: 'document-text', badge: 'Entwurf', badgeTone: 'neutral' as const },
];

export const StatusBadges: Story = {
  name: 'Status Badges',
  parameters: {
    docs: {
      description: {
        story:
          'Source states as badges, in the default and the `card` variant (since 3.17): every badge text reaches at least 4.5:1 ' +
          'on the list, card and hover backgrounds, in both themes and every tone. The badges use the soft token pairs of `lc-badge`.',
      },
    },
  },
  args: { items: sourceStatusItems, showDividers: true },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: grid; gap: 24px; max-width: 480px;">
        <lc-list [items]="items" [showDividers]="showDividers" />
        <lc-list [items]="items" variant="card" [showDividers]="showDividers" />
      </div>`,
  }),
};

export const WithMetadata: Story = {
  name: 'With Metadata',
  args: {
    items: [
      { label: 'quarterly-report.pdf', icon: 'document', metadata: '2.4 MB · Mar 15' },
      { label: 'team-photo.jpg', icon: 'photo', metadata: '4.1 MB · Mar 12' },
      { label: 'presentation.pptx', icon: 'presentation-chart-bar', metadata: '8.7 MB · Mar 10' },
      { label: 'notes.md', icon: 'document-text', metadata: '12 KB · Mar 8' },
    ],
    showDividers: true,
  },
};

export const RichItems: Story = {
  name: 'Rich Items',
  args: {
    items: [
      {
        label: 'Design System v2.0',
        subtitle: 'Component library refresh',
        description: 'Update all components to the new design tokens and add dark mode support.',
        avatar: 'DS',
        badge: 'In Progress',
        badgeTone: 'warning' as const,
        metadata: 'Due Apr 30',
      },
      {
        label: 'API Integration',
        subtitle: 'Backend connectivity',
        description: 'Connect the frontend to the new REST API endpoints with proper error handling.',
        avatar: 'AI',
        badge: 'Done',
        badgeTone: 'success' as const,
        metadata: 'Completed',
      },
      {
        label: 'User Testing',
        subtitle: 'UX validation',
        description: 'Conduct usability tests with 10 participants across three user personas.',
        avatar: 'UT',
        badge: 'Planned',
        badgeTone: 'primary' as const,
        metadata: 'May 15',
      },
    ],
    showDividers: true,
    size: 'lg',
  },
};

export const ContactList: Story = {
  name: 'Contact List',
  args: {
    items: [
      {
        label: 'Nora Castellan',
        subtitle: 'nora.castellan@example.com',
        avatar: 'NC',
        metadata: 'Online',
        action: 'Message',
      },
      {
        label: 'Aylin Demir',
        subtitle: 'aylin.demir@example.com',
        avatar: 'AD',
        metadata: 'Away',
        action: 'Message',
      },
      {
        label: 'Clara Bennett',
        subtitle: 'clara.bennett@example.com',
        avatar: 'CB',
        metadata: 'Offline',
        action: 'Message',
      },
    ],
    showDividers: true,
  },
};

export const NotificationList: Story = {
  name: 'Notification List',
  args: {
    items: [
      {
        label: 'New comment on your post',
        subtitle: 'Aylin replied to your design review',
        icon: 'chat-bubble-left',
        badge: 'New',
        badgeTone: 'primary' as const,
        metadata: '2 min ago',
        selected: true,
      },
      {
        label: 'Build succeeded',
        subtitle: 'Pipeline #1247 completed successfully',
        icon: 'check-circle',
        badge: 'Success',
        badgeTone: 'success' as const,
        metadata: '15 min ago',
      },
      {
        label: 'Deployment failed',
        subtitle: 'Staging environment deployment error',
        icon: 'exclamation-triangle',
        badge: 'Error',
        badgeTone: 'danger' as const,
        metadata: '1 hour ago',
      },
    ],
    showDividers: true,
  },
};

export const SmallSize: Story = {
  name: 'Small Size',
  args: {
    items: [
      { label: 'Option A', subtitle: 'First option', icon: 'check' },
      { label: 'Option B', subtitle: 'Second option', icon: 'check' },
      { label: 'Option C', subtitle: 'Third option', icon: 'check', selected: true },
    ],
    size: 'sm',
    showDividers: true,
  },
};

export const LargeSize: Story = {
  name: 'Large Size',
  args: {
    items: [
      { label: 'Premium Plan', subtitle: '$29/month', description: 'Unlimited projects, priority support, and advanced analytics.', icon: 'star', badge: 'Popular', badgeTone: 'primary' as const },
      { label: 'Business Plan', subtitle: '$79/month', description: 'Everything in Premium plus SSO, audit logs, and SLA.', icon: 'building-office', badge: 'Best Value', badgeTone: 'success' as const },
      { label: 'Enterprise', subtitle: 'Custom pricing', description: 'Dedicated infrastructure, custom integrations, and 24/7 support.', icon: 'globe-alt', action: 'Contact Sales' },
    ],
    size: 'lg',
    showDividers: true,
  },
};

/**
 * Members with their member colour: `avatarColor` (`member-1` … `member-6`) gives
 * the initials avatar the person's colour with white initials, as `lc-avatar`'s
 * `color`.
 */
export const MemberAvatars: Story = {
  parameters: { lang: 'de' },
  name: 'Member Avatars (avatarColor)',
  args: {
    items: [
      {
        label: 'Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth',
        subtitle: 'Mitglied seit 12. Okt. 2026',
        avatar: 'ML',
        avatarColor: 'member-1' as const,
        badge: 'Du',
        badgeTone: 'primary' as const,
      },
      { label: 'Ben Ito', subtitle: 'Mitglied seit 12. Okt. 2026', avatar: 'BI', avatarColor: 'member-2' as const },
      { label: 'Aylin Demir', subtitle: 'Wartet auf Bestätigung', avatar: 'AD', avatarColor: 'member-3' as const },
    ],
    size: 'lg',
    showDividers: true,
  },
};

/** Since 3.3: large outline actions with a name per row („iPhone · Safari entfernen“). */
export const RowActionsWithNames: Story = {
  parameters: { lang: 'de' },
  name: 'Row actions with names (since 3.3)',
  args: {
    items: [
      { id: 'a', label: 'iPhone · Safari', subtitle: 'Zuletzt heute, 20:05', icon: 'device-mobile', action: 'Entfernen', actionAriaLabel: 'iPhone · Safari entfernen' },
      { id: 'b', label: 'Windows · Edge', subtitle: 'Zuletzt gestern', icon: 'device-desktop', action: 'Entfernen', actionAriaLabel: 'Windows · Edge entfernen' },
    ],
    actionVariant: 'outline',
    actionSize: 'lg',
    showDividers: true,
  },
};

/** Since 4.0: a row action that removes something says so with `actionTone="danger"`. */
export const DangerRowActions: Story = {
  name: 'Danger row actions',
  args: {
    items: [
      { id: 'a', label: 'Clara Bennett', subtitle: 'Can edit · Innenhof Ostkai', icon: 'user', action: 'Remove', actionAriaLabel: 'Remove Clara Bennett' },
      { id: 'b', label: 'Ben Ito', subtitle: 'Can read · Innenhof Ostkai', icon: 'user', action: 'Remove', actionAriaLabel: 'Remove Ben Ito' },
    ],
    actionVariant: 'ghost',
    actionTone: 'danger',
    actionSize: 'sm',
    showDividers: true,
  },
};

// Since 3.16: link rows.
const projectItems = [
  { id: 'courtyard', label: 'Innenhof Ostkai', subtitle: 'Kontorhaus Ostkai · RE-2026-0412', customer: 'Kontorhaus Ostkai', budget: 245017, href: '/projects/ostkai' },
  { id: 'roof', label: 'Dachgarten Morgenbucht', subtitle: 'Hotel · RE-2026-0410', customer: 'Hotel Morgenbucht', budget: -4217, href: '/projects/morgenbucht' },
  {
    id: 'green-roof',
    label: 'Gründach Halmgrund',
    subtitle: 'Wohnbau · Zugang abgelaufen',
    customer: 'Wohnbau Halmgrund',
    budget: 1000000,
    href: '/projects/halmgrund',
    disabled: true,
  },
];

export const LinkRows: Story = {
  name: 'Link Rows',
  decorators: [moduleMetadata({ imports: [ListItemTemplateDirective, AvatarComponent, MoneyComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'Projects with their remaining budget as link rows: each row is an `<a href>` with an `lcListItem` template (avatar, name, `lc-money`). ' +
          'The disabled project (expired access) stays a plain row without a link.',
      },
    },
  },
  args: { items: projectItems, showDividers: true, linkClick: fn() },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="max-width: 480px;">
        <lc-list [items]="items" [showDividers]="showDividers" (linkClick)="linkClick($event)">
          <ng-template lcListItem let-item>
            <lc-avatar [name]="item.customer" size="sm" [decorative]="true" />
            <span style="display: flex; flex: 1; flex-direction: column; gap: 2px; min-width: 0; overflow-wrap: anywhere;">
              <span style="font-weight: var(--lc-font-weight-medium); color: var(--lc-ink);">{{ item.label }}</span>
              <span style="font-size: var(--lc-font-size-sm); color: var(--lc-ink-3);">{{ item.subtitle }}</span>
            </span>
            <span style="font-weight: var(--lc-font-weight-semibold); color: var(--lc-ink);">
              <lc-money [amountMinor]="item.budget" currency="EUR" locale="de-DE" />
            </span>
          </ng-template>
        </lc-list>
      </div>`,
  }),
};

const snapshotChoices = [
  { id: '2026-09-1', label: 'September 2026 · Fassung 1', selected: true, badge: 'Gewählt', badgeTone: 'primary' as const },
  { id: '2026-08-2', label: 'August 2026 · Fassung 2' },
  { id: '2026-07-1', label: 'Juli 2026 · Fassung 1' },
];

/** Since 3.33: the current choice is announced, not only tinted. */
export const CurrentChoice: Story = {
  name: 'Current Choice',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.33: the sheet „Monatsstand wählen“. The row with `selected: true` carries `aria-current="true"` on its row element, so a screen reader announces it as the current one; the other rows carry no attribute. It works on button rows (`clickable`, first list) and on link rows (`href`, second list), and on plain rows. The look is unchanged: the tint plus the visible badge „Gewählt“, so the state is never colour alone.',
      },
    },
  },
  args: { itemClick: fn(), linkClick: fn() },
  render: (args) => ({
    props: {
      ...args,
      snapshotChoices,
      snapshotLinks: snapshotChoices.map((item) => ({ ...item, href: `/monatsstand/${item.id}` })),
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; max-width: 480px;">
        <section aria-labelledby="choice-heading">
          <h2 id="choice-heading" style="margin: 0 0 8px; font-size: var(--lc-font-size-lg);">Monatsstand wählen</h2>
          <lc-list [items]="snapshotChoices" [clickable]="true" [showDividers]="true" (itemClick)="itemClick($event)" />
        </section>
        <section aria-labelledby="choice-links-heading">
          <h2 id="choice-links-heading" style="margin: 0 0 8px; font-size: var(--lc-font-size-lg);">Monatsstand öffnen</h2>
          <lc-list [items]="snapshotLinks" [showDividers]="true" (linkClick)="linkClick($event)" />
        </section>
      </div>`,
  }),
};

/** The history of the monthly snapshots, each row with its „Details“ action. */
const snapshotHistory = [
  { id: 'h-2026-09-1', label: 'September 2026 · Fassung 1', badge: 'Gewählt', badgeTone: 'primary' as const, selected: true },
  { id: 'h-2026-08-2', label: 'August 2026 · Fassung 2' },
  { id: 'h-2026-08-1', label: 'August 2026 · Fassung 1', badge: 'Ersetzt' },
].map((item) => ({ ...item, action: 'Details', actionAriaLabel: `Details zu ${item.label}` }));

/**
 * Since 3.34: when the sheet a row opened closes, the focus goes back to that
 * row's action or button.
 */
export const FocusItem: Story = {
  name: 'Focus Item (since 3.34)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.34: „Details“ in the history and a row of the choice list open one sheet. When it closes (Schließen in the footer or the header, Escape, the backdrop), the page calls `focusItem(id, \'action\')` on the history or `focusItem(id)` on the choice list, and after the next render the focus is on that row\'s „Details“ or on the row itself, also in WebKit, where a tap does not focus a button. The ring follows `:focus-visible`: shown after Escape or a key, not after a pointer close. An unknown id or a row without the part leaves the focus where it is.',
      },
    },
  },
  render: () => ({
    props: { historyItems: snapshotHistory, choiceItems: snapshotChoices, opener: null, detail: null, part: 'row', sheetOpen: false },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; max-width: 480px;">
        <section aria-labelledby="history-heading">
          <h2 id="history-heading" style="margin: 0 0 8px; font-size: var(--lc-font-size-lg);">Verlauf</h2>
          <lc-list #historyList [items]="historyItems" [showDividers]="true" actionVariant="outline" actionSize="lg"
                   (actionClick)="opener = historyList; detail = $event; part = 'action'; sheetOpen = true" />
        </section>
        <section aria-labelledby="choice-heading">
          <h2 id="choice-heading" style="margin: 0 0 8px; font-size: var(--lc-font-size-lg);">Monatsstand wählen</h2>
          <lc-list #choiceList [items]="choiceItems" size="sm" [clickable]="true" [showDividers]="true"
                   (itemClick)="opener = choiceList; detail = $event; part = 'row'; sheetOpen = true" />
        </section>
      </div>
      <lc-modal lang="de" [open]="sheetOpen" (openChange)="sheetOpen = $event; $event ? null : opener.focusItem(detail.id, part)"
                placement="auto" size="sm" ariaLabelledBy="focus-item-sheet-title" closeAriaLabel="Schließen">
        <div slot="header"><h2 id="focus-item-sheet-title">Details</h2></div>
        <div slot="body">
          <p style="margin: 0; color: var(--lc-ink-2); line-height: 1.5;">{{ detail?.label }}</p>
        </div>
        <div slot="footer" style="display: flex; flex-direction: column; width: 100%;">
          <lc-button variant="outline" size="lg" [fullWidth]="true" (click)="sheetOpen = false; opener.focusItem(detail.id, part)">Schließen</lc-button>
        </div>
      </lc-modal>`,
  }),
};

export const LinkRowsSmall: Story = {
  name: 'Link Rows Small',
  parameters: {
    docs: {
      description: {
        story: 'A sources line on an overview page: `sm` link rows with subtitles and a badge, each at least as high as a control (36 px with a mouse, 44 px on touch).',
      },
    },
  },
  args: {
    items: [
      { id: 'notes', label: 'Lieferscheine', subtitle: '2 Lieferanten · vor 5 Min. aktualisiert', icon: 'document-text', href: '/sources/delivery-notes' },
      {
        id: 'bookings',
        label: 'Projektbuchungen',
        subtitle: 'Nicht mit dem Projektraum geteilt',
        icon: 'shield-lock',
        badge: 'nur für dich',
        href: '/sources/bookings',
      },
      { id: 'wallet', label: 'Baustellenkasse', subtitle: 'Manuell gepflegt', icon: 'wallet', href: '/sources/petty-cash' },
    ],
    size: 'sm',
    showDividers: true,
    linkClick: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="max-width: 480px;">
        <lc-list [items]="items" [size]="size" [showDividers]="showDividers" (linkClick)="linkClick($event)" />
      </div>`,
  }),
};

/** Since 4.2: a link row keeps its action, a button of its own above the link. */
export const LinkRowsWithAction: Story = {
  name: 'Link Rows With Action',
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.2: each row opens its project and has an action of its own. The link covers the row and is named by it (label, subtitle, badge), the action stands above it: Tab reaches the link, then the action, and a click on the action emits `actionClick` without following the link. Where the text would keep less than 7rem beside badge and action, they stand below it, side by side at the end edge (since 4.3), and one below the other where they stay beside the text.',
      },
    },
  },
  args: {
    items: [
      { id: 'morgenbucht', label: 'Morgenbucht roof garden', subtitle: 'Hotel Morgenbucht', icon: 'sun', iconAccent: 1, badge: 'In progress', badgeTone: 'info', href: '#morgenbucht', action: 'Share', actionAriaLabel: 'Share Morgenbucht roof garden' },
      { id: 'ostkai', label: 'Ostkai courtyard', subtitle: 'Ostkai Offices', icon: 'building-library', iconAccent: 5, badge: 'Planning', href: '#ostkai', action: 'Share', actionAriaLabel: 'Share Ostkai courtyard' },
      { id: 'talbrueck', label: 'Talbrück reading garden', subtitle: 'Talbrück City Library', icon: 'heart', iconAccent: 3, badge: 'Completed', badgeTone: 'success', href: '#talbrueck' },
    ],
    showDividers: true,
    showChevron: true,
    linkClick: fn(),
    actionClick: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 560px;">
        <lc-list [items]="items" [showDividers]="showDividers" [showChevron]="showChevron" (linkClick)="linkClick($event)" (actionClick)="actionClick($event)" />
      </div>`,
  }),
};

export const LinkRowsWithActionDe: Story = {
  ...LinkRowsWithAction,
  name: 'Link Rows With Action (DE)',
  parameters: { ...LinkRowsWithAction.parameters, lang: 'de' },
  args: {
    ...LinkRowsWithAction.args,
    items: [
      { id: 'morgenbucht', label: 'Dachgarten Morgenbucht', subtitle: 'Hotel Morgenbucht', icon: 'sun', iconAccent: 1, badge: 'In Umsetzung', badgeTone: 'info', href: '#morgenbucht', action: 'Teilen', actionAriaLabel: 'Dachgarten Morgenbucht teilen' },
      { id: 'ostkai', label: 'Innenhof Ostkai', subtitle: 'Kontorhaus Ostkai', icon: 'building-library', iconAccent: 5, badge: 'In Planung', href: '#ostkai', action: 'Teilen', actionAriaLabel: 'Innenhof Ostkai teilen' },
      { id: 'talbrueck', label: 'Lesegarten Talbrück', subtitle: 'Stadtbücherei Talbrück', icon: 'heart', iconAccent: 3, badge: 'Abgeschlossen', badgeTone: 'success', href: '#talbrueck' },
    ],
  },
};

export const LinkRowsWithRouter: Story = {
  name: 'Link Rows with the Router',
  parameters: {
    docs: {
      description: {
        story: `
\`linkClick\` reports a plain left click on a link row; modified and middle clicks open the \`href\` as usual.
For in-app links prevent the browser navigation and use the router:

\`\`\`html
<lc-list [items]="accounts" (linkClick)="openProject($event)" />
\`\`\`

\`\`\`ts
openProject({ item, event }: ListLinkClickEvent) {
  event.preventDefault();
  this.router.navigateByUrl(item.href!);
}
\`\`\`

Here the handler logs the link and prevents the navigation.
        `,
      },
    },
  },
  args: {
    items: [
      { id: 'courtyard', label: 'Innenhof Ostkai', subtitle: 'Kontorhaus Ostkai', icon: 'folder', href: '/projects/ostkai' },
      { id: 'roof', label: 'Dachgarten Morgenbucht', subtitle: 'Hotel Morgenbucht', icon: 'folder', href: '/projects/morgenbucht' },
    ],
    showDividers: true,
    linkClick: fn(),
  },
  render: (args) => ({
    props: {
      ...args,
      lastLink: '–',
      openProject(this: { lastLink: string; linkClick: (e: ListLinkClickEvent) => void }, e: ListLinkClickEvent) {
        e.event.preventDefault();
        this.lastLink = e.item.href ?? '–';
        this.linkClick(e);
      },
    },
    template: `
      <div lang="de" style="max-width: 480px;">
        <lc-list [items]="items" [showDividers]="showDividers" (linkClick)="openProject($event)" />
        <p style="margin-top: 1rem; font-family: monospace; color: var(--lc-ink-2);">
          Router-Ziel: <strong>{{ lastLink }}</strong>
        </p>
      </div>`,
  }),
};

/** The rows of the *Chevron Rows* story. */
const chevronSources = [
  { id: 'actuals', label: 'Ist-Werte (Kostenstellen-Einzelposten, Buchungskreis 1000)', subtitle: 'Heute, 06:00', icon: 'server', badge: 'Geladen', badgeTone: 'success' as const, action: 'Laden', actionAriaLabel: 'Ist-Werte laden' },
  { id: 'services', label: 'FH-Leistungsverrechnung', subtitle: 'Gestern, 23:40', icon: 'server', badge: 'Fehlgeschlagen', badgeTone: 'danger' as const },
  { id: 'plan', label: 'Planwerte 2026', subtitle: 'Noch nie geladen', icon: 'document-text', badge: 'Ausstehend', disabled: true },
];

/** Since 3.36: rows that open details end with a chevron. */
export const ChevronRows: Story = {
  name: 'Chevron Rows',
  args: { showChevron: true },
  parameters: {
    controls: { include: ['showChevron'] },
    docs: {
      description: {
        story:
          'Since 3.36: `[showChevron]="true"`. Every row that opens something, a `clickable` row (first list, `md`, with badge and action) or an `href` row (second list, `sm`), ends with a decorative `chevron-right` (20 px, `--lc-ink-3`, `aria-hidden`) after badge, metadata and action, spaced by the row gap (7 px). The disabled row dims it with the row. The plain list (third) has no chevron, also with the input set. Rows drawn by an `lcListItem` template get the same chevron since 3.54 (see *Template Chevron Rows*). Row height, target size, focus ring, badge and `actionClick` are unchanged; the long German labels wrap beside it. Default `false`.',
      },
    },
  },
  render: (args) => ({
    props: {
      showChevron: args.showChevron,
      sources: chevronSources,
      links: chevronSources.slice(0, 2).map(({ id, label, subtitle, icon, badge, badgeTone }) => ({ id, label, subtitle, icon, badge, badgeTone, href: `#quelle-${id}` })),
      plain: chevronSources.slice(0, 2).map(({ id, label, subtitle, icon, badge, badgeTone }) => ({ id, label, subtitle, icon, badge, badgeTone })),
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; max-width: 480px;">
        <lc-list [items]="sources" [clickable]="true" [showDividers]="true" [showChevron]="showChevron" />
        <lc-list [items]="links" size="sm" [showDividers]="true" [showChevron]="showChevron" />
        <lc-list [items]="plain" [showDividers]="true" [showChevron]="showChevron" />
      </div>`,
  }),
};

/** The posts of the *Template Chevron Rows* story. */
const templatePosts = [
  { id: 'roofs', label: 'Dachbegrünungsbetrieb', status: 'offen', tone: 'neutral', amount: '12.400,00 €' },
  { id: 'liz', label: 'Lizenzen Arbeitsplatz', status: 'in Prüfung', tone: 'warning', amount: '8.150,00 €' },
  { id: 'rue', label: 'Instandhaltungsrücklagenverwaltung Dachbewässerungsinfrastruktur', status: 'offen', tone: 'neutral', amount: '1.250.000,00 €' },
];

/** Since 3.54: template rows end with the chevron too. */
export const TemplateChevronRows: Story = {
  name: 'Template Chevron Rows',
  decorators: [moduleMetadata({ imports: [ListItemTemplateDirective, StatusDotComponent] })],
  args: { showChevron: true },
  parameters: {
    controls: { include: ['showChevron'] },
    docs: {
      description: {
        story:
          'Since 3.54: `[showChevron]="true"` on lists whose rows an `lcListItem` template draws. Each `clickable` row (first list, `md`: a status dot with its word, the name and the amount; the long German row wraps beside the chevron) and each `href` row (second list, `sm`: a two-line template that does not fill the row; the disabled row dims it) ends with the same decorative `chevron-right` as a kit-drawn row (20 px, `--lc-ink-3`, `aria-hidden`), after the template, centred on the row, at the row\'s end padding (`md` 17, `sm` 12 px; `margin-inline-start: auto` keeps it there when the template does not grow). Plain template rows (third list, neither `clickable` nor `href`) get none. The fourth list shows the same posts as kit-drawn `clickable` rows: the chevrons line up. Row height, focus ring, `itemClick` and `linkClick` are unchanged, and the chevron is in no name. A template that draws its own chevron must drop it when it sets `showChevron`. Default `false`.',
      },
    },
  },
  render: (args) => ({
    props: {
      showChevron: args.showChevron,
      posts: templatePosts,
      stands: [
        { id: 'sep', label: 'Monatsstand September 2026', subtitle: 'Fassung 2 · freigegeben', href: '#stand-2026-09' },
        { id: 'aug', label: 'Monatsstand August 2026', subtitle: 'gesperrt', href: '#stand-2026-08', disabled: true },
      ],
      kitPosts: templatePosts.map(({ id, label, status, amount }) => ({ id, label, subtitle: status, metadata: amount })),
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; max-width: 480px;">
        <lc-list [items]="posts" [clickable]="true" [showDividers]="true" [showChevron]="showChevron">
          <ng-template lcListItem let-item>
            <span style="display: flex; flex: 1; flex-direction: column; gap: 2px; min-width: 0; hyphens: auto; overflow-wrap: anywhere;">
              <span style="display: inline-flex; align-items: center; gap: 6px; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);"><lc-status-dot [tone]="item.tone" />{{ item.status }}</span>&ngsp;<span style="font-weight: var(--lc-font-weight-medium); color: var(--lc-ink);">{{ item.label }}</span>
            </span>&ngsp;<span style="white-space: nowrap; font-weight: var(--lc-font-weight-semibold); color: var(--lc-ink);">{{ item.amount }}</span>
          </ng-template>
        </lc-list>
        <lc-list [items]="stands" size="sm" [showDividers]="true" [showChevron]="showChevron">
          <ng-template lcListItem let-item>
            <span style="display: flex; flex-direction: column; gap: 2px; min-width: 0;">
              <span style="font-weight: var(--lc-font-weight-medium); color: var(--lc-ink);">{{ item.label }}</span>&ngsp;<span style="font-size: var(--lc-font-size-sm); color: var(--lc-ink-3);">{{ item.subtitle }}</span>
            </span>
          </ng-template>
        </lc-list>
        <lc-list [items]="posts" [showDividers]="true" [showChevron]="showChevron">
          <ng-template lcListItem let-item>
            <span style="display: flex; flex: 1; flex-direction: column; gap: 2px; min-width: 0; hyphens: auto; overflow-wrap: anywhere;">
              <span style="display: inline-flex; align-items: center; gap: 6px; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);"><lc-status-dot [tone]="item.tone" />{{ item.status }}</span>&ngsp;<span style="font-weight: var(--lc-font-weight-medium); color: var(--lc-ink);">{{ item.label }}</span>
            </span>&ngsp;<span style="white-space: nowrap; font-weight: var(--lc-font-weight-semibold); color: var(--lc-ink);">{{ item.amount }}</span>
          </ng-template>
        </lc-list>
        <lc-list [items]="kitPosts" [clickable]="true" [showDividers]="true" [showChevron]="showChevron" />
      </div>`,
  }),
};

/** Since 3.37: long German labels hyphenate instead of breaking inside a word. */
export const GermanLabels: Story = {
  name: 'German Labels',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.37: the label hyphenates long compounds in the page\'s `lang` (`hyphens: auto`, as the card title) before it breaks anywhere, so „FH-Leistungsverrechnung“ no longer breaks inside a syllable at 360 px. Words under 12 letters never hyphenate (`hyphenate-limit-chars: 12 4 3`), so English labels keep their breaks. `sm` and `md`, with and without the chevron, in a `lang="de"` page. The first row is `clickable` with an action.',
      },
    },
  },
  render: () => ({
    props: { sources: chevronSources.slice(0, 2) },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; max-width: 480px;">
        <lc-list [items]="sources" size="md" [clickable]="true" [showDividers]="true" [showChevron]="true" />
        <lc-list [items]="sources" size="md" [clickable]="true" [showDividers]="true" />
        <lc-list [items]="sources" size="sm" [clickable]="true" [showDividers]="true" [showChevron]="true" />
        <lc-list [items]="sources" size="sm" [clickable]="true" [showDividers]="true" />
      </div>`,
  }),
};

/** Since 3.39: jump marks named by `ariaLabel`. */
const jumpLinks = [
  { id: 'gaps', label: 'Lücken', badge: '3 offen', badgeTone: 'warning' as const, href: '#luecken', ariaLabel: 'Zu Lücken, 3 offen' },
  { id: 'maps', label: 'Zuordnungen', badge: 'keine', href: '#zuordnungen', ariaLabel: 'Zu Zuordnungen, keine' },
];
const jumpRows = [
  { id: 'rules', label: 'Prüfregeln', badge: '2 offen', badgeTone: 'warning' as const, ariaLabel: 'Zu Prüfregeln, 2 offen' },
  { id: 'actuals', label: 'Ist-Werte', subtitle: 'Heute, 06:00', badge: 'Geladen', badgeTone: 'success' as const, action: 'Laden' },
];
const jumpPlain = [{ id: 'master', label: 'Stammdaten', badge: 'vollständig', badgeTone: 'success' as const, ariaLabel: 'Zu Stammdaten, vollständig' }];

export const JumpMarks: Story = {
  name: 'Jump Marks',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.39: `ListItem.ariaLabel` names the row\'s control, for jump marks whose name says where they lead. First list: `href` rows, the `<a>` is named „Zu Lücken, 3 offen“ and „Zu Zuordnungen, keine“. Second list (`clickable`): the `role="button"` row „Zu Prüfregeln, 2 offen“, and a row with an action, whose native button has no `ariaLabel` and is named by its parts joined by commas, „Ist-Werte, Heute, 06:00, Geladen“, without the action „Laden“. Third list: a plain row; its `ariaLabel` is not rendered (it has no control) and a dev warning names it. Put all the visible text of the row into the name, in order (WCAG 2.5.3). Nothing changes visually; without `ariaLabel` a row renders as in 3.38.',
      },
    },
  },
  render: () => ({
    props: { links: jumpLinks, rows: jumpRows, plain: jumpPlain },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; max-width: 480px;">
        <lc-list [items]="links" size="md" [showDividers]="true" [showChevron]="true" />
        <lc-list [items]="rows" size="md" [clickable]="true" [showDividers]="true" [showChevron]="true" />
        <lc-list [items]="plain" size="md" [showDividers]="true" />
      </div>`,
  }),
};

// ── 3.44 ─────────────────────────────────────────

/** Since 3.44: busy rows: spinner, `aria-busy`, no activation; the action shows `loading`. */
export const BusyRows: Story = {
  name: 'Busy Rows',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: `loading` rows show a 16 px spinner in their leading slot (the icon’s 20 px box, the avatar’s 40 px box, or before the label of a row without either), carry `aria-busy` and `aria-disabled`, keep their focus and ignore click, Enter and Space (no `itemClick` / `linkClick`); a row’s built-in action shows `loading`. `loadingLabel` is read after the row’s text, or appended to its `aria-label` („…, Wird geladen“). First list `clickable`, second a link list with one busy `href` row.',
      },
    },
  },
  render: () => ({
    props: {
      rows: [
        { id: 'a', label: 'Berichte', subtitle: 'Icon', icon: 'chart-bar', loading: true },
        { id: 'b', label: 'Marlene Lindqvist', subtitle: 'Avatar', avatar: 'ML', avatarColor: 'member-2', loading: true },
        { id: 'c', label: 'Kostenstellen', subtitle: 'Aktion', icon: 'building-bank', action: 'Laden', loading: true },
        { id: 'd', label: 'Ohne Icon', subtitle: 'Kein Icon, kein Avatar', loading: true },
        { id: 'e', label: 'Bereit', subtitle: 'Nicht beschäftigt', icon: 'check' },
      ],
      links: [
        { id: 'l1', label: 'Zu Lücken', href: '#luecken', icon: 'file', loading: true },
        { id: 'l2', label: 'Zu Zuordnungen', href: '#zuordnungen', icon: 'file' },
      ],
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; max-width: 480px;">
        <lc-list [items]="rows" [clickable]="true" [showDividers]="true" loadingLabel="Wird geladen" />
        <lc-list [items]="links" [showDividers]="true" [showChevron]="true" loadingLabel="Wird geladen" />
      </div>`,
  }),
};

/** Since 3.44: a tooltip, a badge tooltip and disabled rows with a reason. */
export const TooltipsAndReasons: Story = {
  name: 'Tooltips And Reasons',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: `tooltip` and `badgeTooltip` show as one kit tooltip on the row’s focus target, on hover anywhere on the row and on keyboard focus (joined with „ · “; `aria-describedby` while shown; Escape hides it). A `disabled` row with a `disabledReason` stays focusable, its content dimmed (not its focus ring), and the reason is its tooltip. A plain row with a tooltip becomes a tab stop. Lists: clickable, links, plain.',
      },
    },
  },
  render: () => ({
    props: {
      clickable: [
        { id: 'a', label: 'Incidents', icon: 'bell', badge: '12', badgeTone: 'warning', tooltip: 'Zuletzt geladen heute, 06:00', badgeTooltip: '12 offen, davon 3 überfällig' },
        { id: 'b', label: 'Planwerte', icon: 'chart-bar', disabled: true, disabledReason: 'Planwerte erst ab 1. Dezember' },
      ],
      links: [
        { id: 'c', label: 'Zu Lücken', href: '#luecken', badge: '3', badgeTooltip: '3 Lücken im Oktober' },
        { id: 'd', label: 'Zu Planwerten', href: '#plan', disabled: true, disabledReason: 'Planwerte erst ab 1. Dezember' },
      ],
      plain: [{ id: 'e', label: 'Stand', metadata: '06:00', tooltip: 'Zuletzt geladen heute, 06:00' }],
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; max-width: 480px; padding-top: 32px;">
        <lc-list [items]="clickable" [clickable]="true" [showDividers]="true" />
        <lc-list [items]="links" [showDividers]="true" [showChevron]="true" />
        <lc-list [items]="plain" [showDividers]="true" />
      </div>`,
  }),
};

/** The rows of the *Headings In Columns* story. */
const columnRows = [
  { id: 'h1', label: 'Arbeit', heading: true },
  { id: 'inc', label: 'Incidents', href: '#incidents', icon: 'bell', badge: '12', badgeTone: 'warning' as const },
  { id: 'open', label: 'Offen', href: '#offen', icon: 'file', badge: '5', indent: 1 },
  { id: 'late', label: 'Überfällig', href: '#ueberfaellig', icon: 'clock', badge: '2', badgeTone: 'danger' as const, indent: 1 },
  { id: 'kst', label: 'Kostenstellen', href: '#kostenstellen', icon: 'building-bank', badge: '48' },
  { id: 'lv', label: 'Leistungsverrechnung', href: '#leistungsverrechnung', icon: 'arrow-path', badge: '7' },
  { id: 'h2', label: 'Einstellungen', heading: true },
  { id: 'plants', label: 'Pflanzen', href: '#pflanzen', icon: 'clipboard', badge: '31' },
  { id: 'ui', label: 'Oberfläche', href: '#oberflaeche', icon: 'device-desktop', badge: '9' },
  { id: 'ext', label: 'Erweiterungen', href: '#erweiterungen', icon: 'plus', badge: '4' },
  { id: 'nav', label: 'Navigation', href: '#navigation', icon: 'settings', badge: '3' },
  { id: 'h3', label: 'Nachschlagen', heading: true },
  { id: 'doc', label: 'Dokumentation', href: '#doku', icon: 'file-text', badge: '120' },
  { id: 'faq', label: 'Häufige Fragen', href: '#faq', icon: 'info-circle', badge: '18' },
  { id: 'glo', label: 'Glossar', href: '#glossar', icon: 'hashtag', badge: '240' },
  { id: 'chg', label: 'Änderungsverlauf', href: '#aenderungen', icon: 'clock', badge: '6' },
  { id: 'sup', label: 'Unterstützung', href: '#support', icon: 'users', badge: '2' },
];

/** Since 3.44: heading items in one list that flows into columns. */
export const HeadingsInColumns: Story = {
  name: 'Headings In Columns',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: heading items (`heading: true`, `h3` here, inside `role="listitem"`, label only, no control or divider) in one `multiColumn` list of 14 link rows with badges and dividers. The list flows into as many 18rem columns as fit (one at 360 px, four at 1280 px), rows never split, and a heading never ends a column. Reading order is down each column. German strings; no `max-width` wrapper.',
      },
    },
  },
  render: () => ({
    props: { rows: columnRows },
    template: `<lc-list lang="de" [items]="rows" [multiColumn]="true" [showDividers]="true" />`,
  }),
};

/** Since 3.44: indent levels 0–3 in the three sizes, with an indented heading. */
export const IndentedRows: Story = {
  name: 'Indented Rows',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: `indent` 0–3 on `clickable` rows with dividers, in `sm` (28 px a step), `md` (32) and `lg` (36): a child’s icon lands at its parent’s label. Hover, divider and focus ring stay full width. One heading item is indented too.',
      },
    },
  },
  render: () => ({
    props: {
      sizes: ['sm', 'md', 'lg'],
      rows: [
        { id: 'r0', label: 'Kosten', icon: 'wallet', indent: 0 },
        { id: 'r1', label: 'Kostenstellen', icon: 'building-bank', indent: 1 },
        { id: 'h', label: 'Verwaltung', heading: true, indent: 1 },
        { id: 'r2', label: 'Personal', icon: 'users', indent: 2 },
        { id: 'r3', label: 'Schulungen', icon: 'file', indent: 3 },
        { id: 'r4', label: 'Erlöse', icon: 'banknotes', indent: 0 },
      ],
    },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px;">
        @for (s of sizes; track s) {
          <lc-list [items]="rows" [size]="s" [clickable]="true" [showDividers]="true" />
        }
      </div>`,
  }),
};


/** Since 3.60: mixed href and plain rows of costs. */
const COST_ROWS = [
  { id: 'plants', label: 'Pflanzen', amount: '1.234,56 €', href: '#kosten-pflanzen' },
  { id: 'waste', label: 'Entsorgung', amount: '9,90 €' },
  { id: 'crane', label: 'Anlieferung und Kran für den Innenhof', amount: '86,00 €', href: '#kosten-anlieferung' },
  { id: 'cuttings', label: 'Schnittabfuhr', amount: '18,36 €' },
];

export const ReserveChevron: Story = {
  name: 'Reserve Chevron',
  decorators: [moduleMetadata({ imports: [ListItemTemplateDirective] })],
  args: { showChevron: true, reserveChevron: true },
  parameters: {
    controls: { include: ['reserveChevron'] },
    docs: {
      description: {
        story:
          'Since 3.60: `[reserveChevron]="true"` with `showChevron` on a list that mixes `href` rows (with the chevron) and plain rows (without), each drawn by an `lcListItem` template that ends with an amount. A plain row keeps the chevron\'s room (the same 20 px icon and row gap, hidden), so every amount ends at one right edge (measured difference 0 at 360 and 1280 px; without it the plain rows\' amounts end 27 px further right). The room shows nothing, takes no focus and is not read. Upper list `md`, lower `sm`. Toggle the control to compare. Default `false`: the DOM and look are as before.',
      },
    },
  },
  render: (args) => ({
    props: { reserveChevron: args.reserveChevron, rows: COST_ROWS },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; max-width: 480px;">
        @for (size of ['md', 'sm']; track size) {
          <lc-list [items]="rows" [size]="size" [showDividers]="true" [showChevron]="true" [reserveChevron]="reserveChevron">
            <ng-template lcListItem let-item>
              <span style="flex: 1; min-width: 0; hyphens: auto; overflow-wrap: anywhere; color: var(--lc-ink);">{{ item.label }}</span>&ngsp;<span class="amount" style="white-space: nowrap; font-weight: var(--lc-font-weight-semibold); color: var(--lc-ink);">{{ item.amount }}</span>
            </ng-template>
          </lc-list>
        }
      </div>`,
  }),
};

/** Since 4.0: on a card, a drawer, a dialog or a popover the texts start on the edge of the text around them. */
export const RowsInLineWithCard: Story = {
  name: 'Rows In Line With Card',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: a list in an `lc-card`, `lc-drawer`, `lc-modal` or `lc-popover` starts and ends on the edges of the heading and the text around it. Only the ground of a hovered or selected row stands out by 8 px. A `framed` list, the variant `card` and a list in a body without padding keep their padding, and so does a list that sets `--lc-list-row-padding-inline`, the room at both sides of every row (default: sm 12, md 17, lg 20 px).',
      },
    },
  },
  render: () => ({
    props: {
      visits: [
        { id: 'v4', label: 'Choose the lights on site', subtitle: 'Wed, 18 Nov · Ben Ito', icon: 'sun', iconAccent: 1 },
        { id: 'v5', label: 'Take a soil sample', subtitle: 'Fri, 20 Nov · Emil Sandoval', icon: 'building-library', iconAccent: 5 },
        { id: 'v6', label: 'Site visit', subtitle: 'Tue, 24 Nov · Jonas Weber', icon: 'home', iconAccent: 2 },
      ],
      projects: [
        { id: 'p1', label: 'Morgenbucht roof garden', metadata: '72%', href: '#morgenbucht' },
        { id: 'p2', label: 'Ostkai courtyard', metadata: '25%', href: '#ostkai', selected: true },
        { id: 'p3', label: 'Halmgrund green roof', metadata: '48%', href: '#halmgrund' },
      ],
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; max-width: 760px; align-items: start;">
        <lc-card variant="outlined" title="Next visits"><lc-list [items]="visits" [clickable]="true" [showDividers]="true" /></lc-card>
        <lc-card variant="outlined" title="Projects">
          <section>
            <p style="margin: 0 0 4px;">Three of five projects are under way.</p>
            <lc-list [items]="projects" [showDividers]="true" />
          </section>
        </lc-card>
      </div>`,
  }),
};

/** Since 4.1: `flush` in a card: ground and dividers from edge to edge, the texts in line with the card's title. */
export const FlushInACard: Story = {
  name: 'Flush In A Card',
  decorators: [moduleMetadata({ imports: [CardComponent, ProjectTasksComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: with `flush` the ground of a hovered or selected row and the dividers run to the side edges of the card, and the texts stay in line with its title. It works at any depth: in the first card the list stands in a component of its own. Only the sides change: for rows up to the head and the foot of the card use `padding="none"` as well, as in the second card.',
      },
    },
  },
  render: () => ({
    props: {
      projects: [
        { id: 'p1', label: 'Morgenbucht roof garden', metadata: '72%', href: '#morgenbucht' },
        { id: 'p2', label: 'Ostkai courtyard', metadata: '25%', href: '#ostkai', selected: true },
        { id: 'p3', label: 'Halmgrund green roof', metadata: '48%', href: '#halmgrund' },
      ],
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; max-width: 760px; align-items: start;">
        <lc-card variant="outlined" title="Morgenbucht roof garden">
          <p style="margin: 0 0 8px;">Two of four tasks are done.</p>
          <lc-story-project-tasks />
        </lc-card>
        <lc-card variant="outlined" padding="none">
          <lc-list [items]="projects" [flush]="true" [showDividers]="true" [showChevron]="true" />
        </lc-card>
      </div>`,
  }),
};

/** Since 4.2: `flushEnd` for the list that ends its card: the last row closes the lower corners. */
export const EndsItsCard: Story = {
  name: 'Ends Its Card',
  decorators: [moduleMetadata({ imports: [CardComponent, OpenTasksComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Since 4.2: with `flushEnd` a list that is the last part of a card reaches its lower edge too, so the ground of the last row (selected here) closes the corners of the card. In the first card the list stands directly in the body. In the second it stands in a component of its own; that element has to be the last one in the body and has no padding. The third card is higher than its content, because the text beside it is longer: the list still reaches the card's edge, and its rows stay at the top. `flushEnd` includes `flush`; in a popover it works the same way.",
      },
    },
  },
  render: () => ({
    props: {
      projects: [
        { id: 'p1', label: 'Morgenbucht roof garden', subtitle: 'Until 18 December', metadata: '72%', href: '#morgenbucht' },
        { id: 'p2', label: 'Ostkai courtyard', subtitle: 'Until 31 March', metadata: '25%', href: '#ostkai', selected: true },
      ],
    },
    template: `
      <div style="display: grid; gap: 16px; max-width: 760px;">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px;">
          <lc-card variant="outlined" title="Projects">
            <p style="margin: 0 0 8px;">Both projects are on schedule.</p>
            <lc-list [items]="projects" [flushEnd]="true" [showDividers]="true" [showChevron]="true" />
          </lc-card>
          <lc-card variant="outlined" title="Open tasks">
            <p style="margin: 0 0 8px;">Two of four tasks are done.</p>
            <lc-story-open-tasks />
          </lc-card>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px;">
          <lc-card variant="outlined" title="Open tasks">
            <lc-story-open-tasks />
          </lc-card>
          <lc-card variant="outlined" title="Next visit">
            <p style="margin: 0;">On Thursday we measure the roof at Ostkai with the structural engineer, check the outlets for the rainwater and agree with the caretaker where the material can stand. The samples of the paving come along, so the owners can choose the colour in daylight. Please bring the plan of the upper floor and the keys of the stairwell.</p>
          </lc-card>
        </div>
      </div>`,
  }),
};
