import type { Meta, StoryObj } from '@storybook/angular';
import { NotificationCenterComponent, Notification } from './notification-center.component';

const now = new Date();
const ago = (mins: number) => new Date(now.getTime() - mins * 60000);

const sampleNotifications: Notification[] = [
  {
    id: '1', title: 'Invoice overdue', message: 'INV-2026-0408 of Halmgrund Housing (€38,400.00) is overdue since 11 November.',
    tone: 'danger', priority: 'urgent', timestamp: ago(12), read: false, category: 'Invoices', actionLabel: 'Open invoice',
  },
  {
    id: '2', title: 'Book the crane for Monday', message: 'Halmgrund green roof · Jonas Weber',
    tone: 'warning', priority: 'high', timestamp: ago(120), read: false, category: 'Tasks', actionLabel: 'Open task',
  },
  {
    id: '3', title: 'Emil Sandoval asks for a review', message: 'Plan the irrigation · Ostkai courtyard',
    tone: 'info', priority: 'medium', timestamp: ago(45), read: false, category: 'Tasks', actionLabel: 'Review',
  },
  {
    id: '4', title: 'Talbrück reading garden completed', message: 'All tasks are done and the last invoice is paid.',
    tone: 'success', priority: 'medium', timestamp: ago(240), read: true, category: 'Projects',
  },
  {
    id: '5', title: 'Maintenance contract ends soon', message: 'Give notice by 31 December, or it runs for another year.',
    tone: 'warning', priority: 'medium', timestamp: ago(1440), read: true, category: 'Contracts',
  },
  {
    id: '6', title: 'New request: Outdoor light flickers', message: 'Tannlicht Cinema · #2046',
    tone: 'info', priority: 'low', timestamp: ago(2880), read: true, category: 'Requests',
  },
];

const sampleNotificationsDe: Notification[] = [
  {
    id: 'd1', title: 'Rechnung überfällig', message: 'RE-2026-0408 von Wohnbau Halmgrund (38.400,00 €) ist seit dem 11. November überfällig.',
    tone: 'danger', priority: 'urgent', timestamp: ago(12), read: false, category: 'Rechnungen', actionLabel: 'Rechnung öffnen',
  },
  {
    id: 'd2', title: 'Kran für Montag buchen', message: 'Gründach Halmgrund · Jonas Weber',
    tone: 'warning', priority: 'high', timestamp: ago(120), read: false, category: 'Aufgaben', actionLabel: 'Aufgabe öffnen',
  },
  {
    id: 'd3', title: 'Emil Sandoval bittet um Prüfung', message: 'Bewässerung planen · Innenhof Ostkai',
    tone: 'info', priority: 'medium', timestamp: ago(45), read: false, category: 'Aufgaben', actionLabel: 'Prüfen',
  },
  {
    id: 'd4', title: 'Lesegarten Talbrück abgeschlossen', message: 'Alle Aufgaben sind erledigt, die letzte Rechnung ist bezahlt.',
    tone: 'success', priority: 'medium', timestamp: ago(240), read: true, category: 'Projekte',
  },
  {
    id: 'd5', title: 'Neue Anfrage: Außenleuchte flackert', message: 'Tannlicht Lichtspiele · #2046',
    tone: 'info', priority: 'low', timestamp: ago(2880), read: true, category: 'Anfragen',
  },
];

/** Every built-in text in German. */
const de = {
  title: 'Benachrichtigungen',
  priorityLabels: { low: 'Niedrig', high: 'Hoch', urgent: 'Dringend' },
  markAllReadLabel: 'Alle als gelesen markieren',
  clearAllLabel: 'Alle löschen',
  searchPlaceholder: 'Benachrichtigungen durchsuchen…',
  searchAriaLabel: 'Benachrichtigungen durchsuchen',
  filterAllLabel: 'Alle',
  filterErrorLabel: 'Fehler',
  filterWarningLabel: 'Warnung',
  filterSuccessLabel: 'Erfolg',
  filterInfoLabel: 'Info',
  unreadLabel: 'Ungelesen',
  dismissAriaLabel: 'Benachrichtigung entfernen:',
  otherCategoryLabel: 'Sonstige',
  justNowLabel: 'Gerade eben',
  emptyMessage: 'Keine Benachrichtigungen',
  minutesAgoLabel: 'vor {n} Min.',
  hoursAgoLabel: 'vor {n} Std.',
  daysAgoLabel: 'vor {n} T.',
};

const meta: Meta<NotificationCenterComponent> = {
  title: 'Feedback/Notification Center',
  component: NotificationCenterComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
A list of notifications: as a card of its own, or inside a drawer or a popover.

Use for a persistent list of notifications the reader comes back to; one ephemeral message is \`lc-toast\`.

- The tile's colour says what a notification means (\`tone\`), its icon what it is about (\`icon\`, else the icon of the tone).
- Unread rows have a dot on the tile and a semibold title; the count stands beside the heading.
- Sorted by priority (urgent, high, medium, low), then by time. \`groupByCategory\` puts them under their categories.
- Search over title, message and category, and a switch that filters by tone and shows how many there are.
- Every row can be opened, can have an action of its own and can be removed; "Mark all read" and "Clear all" stand in the head.
- The component keeps no state: your page answers the outputs with a new list.
        `,
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Heading of the panel. An empty string leaves out the heading and its count, for a drawer or a popover that already has a heading (since 4.0)',
      table: { defaultValue: { summary: 'Notifications' } },
    },
    framed: {
      control: 'boolean',
      description: 'The panel as one card: hairline, card corners (since 4.0). Not set, it has no frame in a card, a drawer, a dialog or a popover',
      table: { defaultValue: { summary: 'true, false on a card' } },
    },
    showSearch: { control: 'boolean', description: 'The search field above the list (since 4.0)', table: { defaultValue: { summary: 'true' } } },
    showFilter: { control: 'boolean', description: 'The switch that filters by tone, with a count for each', table: { defaultValue: { summary: 'true' } } },
    showTimestamps: { control: 'boolean', description: 'How long ago, in the last line of a row', table: { defaultValue: { summary: 'true' } } },
    showPriority: { control: 'boolean', description: 'A badge beside the title for every priority but `medium`', table: { defaultValue: { summary: 'false' } } },
    groupByCategory: { control: 'boolean', description: 'Rows under the names of their categories', table: { defaultValue: { summary: 'false' } } },
    emptyMessage: { control: 'text', description: 'Text of the empty list', table: { defaultValue: { summary: 'No notifications' } } },
    priorityLabels: {
      control: 'object',
      description: 'The word on the badge of each priority (`showPriority`, since 4.0); `medium` has no badge. Translate it with the locale of the page',
      table: { defaultValue: { summary: "{ low: 'Low', high: 'High', urgent: 'Urgent' }" } },
    },
    searchAriaLabel: { control: 'text', description: 'Accessible name of the search field (since 3.64)', table: { defaultValue: { summary: 'Search' } } },
    unreadLabel: { control: 'text', description: 'What a screen reader says after the title of an unread row (since 4.0)', table: { defaultValue: { summary: 'Unread' } } },
    maxHeight: { control: 'text', description: 'Height from which the list scrolls (CSS value, `none` for no limit)', table: { defaultValue: { summary: '480px' } } },
  },
};
export default meta;
type Story = StoryObj<NotificationCenterComponent>;

export const Default: Story = {
  parameters: {
    docs: { description: { story: 'Urgent ones first, then by time. The time, the category and the action of a row share its last line.' } },
  },
  args: {
    notifications: sampleNotifications,
    title: 'Notifications',
  },
};

/** Since 4.0: without a frame and a heading of its own, in a drawer. */
export const InDrawer: Story = {
  name: 'In a Drawer',
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.0: a drawer is a card already, so the centre has no frame there. The drawer has the heading too, so `title=""` leaves out the second one; with `bodyPadding="none"` the rows and their dividers use the full width, and their text stands on the edge of the drawer\'s heading. Three rows need neither search nor filter. Icons say what each row is about.',
      },
    },
  },
  args: {
    notifications: sampleNotifications.slice(0, 3).map((n, i) => ({
      ...n, category: undefined, actionLabel: undefined, icon: ['banknotes', 'calendar', 'arrow-path'][i], read: i === 2,
    })),
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer [open]="true" position="right" size="md" title="Notifications" bodyPadding="none">
        <lc-badge drawer-header-end tone="warning">2 new</lc-badge>
        <lc-notification-center [notifications]="notifications" title="" [showSearch]="false" [showFilter]="false" maxHeight="none" />
      </lc-drawer>`,
  }),
};

export const WithPriority: Story = {
  parameters: {
    docs: { description: { story: 'A badge beside the title names every priority but `medium`.' } },
  },
  args: {
    notifications: sampleNotifications,
    showPriority: true,
  },
};

export const GroupedByCategory: Story = {
  parameters: {
    docs: { description: { story: 'Rows under the names of their categories (Invoices, Tasks, Projects …). A row does not repeat the name of its group.' } },
  },
  args: {
    notifications: sampleNotifications,
    groupByCategory: true,
  },
};

export const Empty: Story = {
  parameters: {
    docs: { description: { story: 'No notifications: a bell and a text of your own.' } },
  },
  args: {
    notifications: [],
    emptyMessage: 'You\'re all caught up!',
  },
};

export const AllRead: Story = {
  parameters: {
    docs: { description: { story: 'Everything is read: no count, no dots and no "Mark all read".' } },
  },
  args: {
    notifications: sampleNotifications.map(n => ({ ...n, read: true })),
  },
};

export const ErrorsOnly: Story = {
  parameters: {
    docs: { description: { story: 'One tone only: the switch then shows "All" and that one.' } },
  },
  args: {
    notifications: [
      {
        id: '1', title: 'Invoice overdue', message: 'INV-2026-0408 of Halmgrund Housing (€38,400.00) is overdue since 11 November.',
        tone: 'danger', priority: 'urgent', timestamp: ago(5), read: false,
        actionLabel: 'Open invoice',
      },
      {
        id: '2', title: 'Payment bounced', message: 'The transfer to the crane rental was returned.',
        tone: 'danger', priority: 'high', timestamp: ago(15), read: false,
        actionLabel: 'Check payment',
      },
    ],
  },
};

export const PriorityOnUnreadRows: Story = {
  name: 'Priority on Unread Rows (DE)',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Every built-in text in German, with the priorities. An unread row has the ground of the panel like the others: the dot on its tile and the semibold title set it apart, and a screen reader hears "Ungelesen" after the title.',
      },
    },
  },
  args: {
    ...de,
    notifications: sampleNotificationsDe,
    showPriority: true,
  },
};

export const Compact: Story = {
  parameters: {
    docs: { description: { story: 'A small panel: a lower `maxHeight`, no search and no filter.' } },
  },
  args: {
    notifications: sampleNotifications.slice(0, 3),
    showSearch: false,
    showFilter: false,
    maxHeight: '300px',
  },
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  parameters: {
    docs: {
      description: {
        story:
          'The second filter is focused as Tab would focus it (in the story view). Filters, head actions, titles and the buttons of a row show the kit ring, `Highlight` in forced colours. A mouse click shows none (`:focus-visible`).',
      },
    },
  },
  args: {
    notifications: sampleNotifications,
    title: 'Notifications',
    maxHeight: '360px',
  },
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelectorAll<HTMLElement>('.lc-nc__filter')[1]?.focus({ preventScroll: true });
  },
};

/** The hit areas on a phone, in German. */
export const TouchTargets: Story = {
  name: 'Touch Targets (DE)',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Head actions, filters, row actions and the × of a row can be hit on 44 px each, although they look smaller (WCAG 2.5.8). At 360 px the German head actions take a second line, and the filters wrap inside their switch instead of scrolling.',
      },
    },
  },
  args: {
    ...de,
    notifications: sampleNotificationsDe,
    maxHeight: '420px',
  },
};
