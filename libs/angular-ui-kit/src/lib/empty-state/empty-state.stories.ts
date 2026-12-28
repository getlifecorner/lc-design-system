import type { Meta, StoryObj } from '@storybook/angular';
import { EmptyStateComponent, type EmptyStateIconVariant } from './empty-state.component';

/** The open tasks beside the empty card, German and English. */
const OPEN_TASKS = [
  ['Hochbeete bestellen', 'Order the raised beds', 'Ben Ito'],
  ['Beleuchtung auswählen', 'Choose the lighting', 'Ben Ito'],
  ['Bewässerung planen', 'Plan the irrigation', 'Emil Sandoval'],
  ['Substrat liefern lassen', 'Have the substrate delivered', 'Jonas Weber'],
  ['Kran für Montag buchen', 'Book the crane for Monday', 'Jonas Weber'],
  ['Abschlagsrechnung senden', 'Send the interim invoice', 'Nora Castellan'],
];
const openTasks = (language: 0 | 1) => OPEN_TASKS.map((task, id) => ({ id: String(id), label: task[language], metadata: task[2] }));

/**
 * Empty states inform users that a section has no content yet and guide them
 * toward a next action. Used in lists, tables, search results, and dashboards
 * when there's nothing to display.
 */
const meta: Meta<EmptyStateComponent> = {
  title: 'Feedback/Empty State',
  component: EmptyStateComponent,
  argTypes: {
    title: { description: 'Primary message (e.g. "No projects yet")', table: { defaultValue: { summary: 'undefined' } } },
    headingLevel: {
      control: 'select',
      options: [1, 2, 3, 4, 5, 6],
      description: 'Since 3.3: heading level of `title` (`h1`–`h6`; `1` since 4.0, for a page such as "Page not found"). Semantics only, the look stays the same.',
      table: { defaultValue: { summary: '3' } },
    },
    message: { description: 'Supporting text explaining what the user can do', table: { defaultValue: { summary: 'undefined' } } },
    icon: { description: 'Icon name displayed above the heading', table: { defaultValue: { summary: 'undefined' } } },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Block padding of the centred state: `sm` 8 px (compact, inside cards), `md` 32 px (default), `lg` 64 px with a larger heading. With `align="start"` only the title of `lg` differs. The text scale is `messageSize`',
      table: { defaultValue: { summary: 'md' } },
    },
    iconTone: {
      control: 'inline-radio',
      options: ['neutral', 'primary'],
      description:
        "How the icon is drawn. `'neutral'`: a 24 px icon in `--lc-ink-2` on a 48 px sunken tile. `'primary'`: the same tile in `--lc-selected`, the icon in `--lc-mark-hover` (at least 4.5:1 in both themes). Decorative in both",
      table: { defaultValue: { summary: "'neutral'" } },
    },
    iconVariant: {
      control: 'inline-radio',
      options: ['tile', 'plain'],
      description:
        'Since 4.2: look of `icon`. `tile`: on a 48 px tile. `plain`: the glyph alone, 24 px or with `size="sm"` 20 px, 8 px from the text, for a narrow card beside a figure; it grows with the text. `iconTone` colours it in both',
      table: { defaultValue: { summary: "'tile'" } },
    },
    messageSize: {
      control: 'inline-radio',
      options: ['sm', 'md'],
      description:
        "Since 3.15: the text scale, independent of `size` (the padding). `'sm'`: a message in the text size of the page (14 px; since 4.2 15 px below 1024 px, on touch and in `roomy`). `'md'`: the state-page scale: 16/24 message up to 32rem wide, 20 px heading, 16 px below the icon, 24 px before the action",
      table: { defaultValue: { summary: "'sm'" } },
    },
    align: {
      control: 'inline-radio',
      options: ['center', 'start'],
      description:
        "Since 4.1: where the parts stand. `'center'`: the icon above centred text. `'start'`, for a card whose other parts begin at the start edge: icon, title, message and action stand there, from 480 px of the component's own width with the icon beside the text. No block padding, and the title as large as the text (20 px with `size=\"lg\"` or `messageSize=\"md\"`)",
      table: { defaultValue: { summary: "'center'" } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Empty state component for "no data" placeholder displays.

Use for a list, table or area with no data yet; the status of a whole page with its next step is \`lc-next-step-card\`.

**Key Features:**
- Compact (sm) and page-level (md, lg) size modes
- Optional icon from Tabler Icons library
- Heading and description text
- Action slot for projected CTA buttons
- Centred, or at the start edge of a card (\`align="start"\`, since 4.1)
- The icon on a tile, or alone for a narrow card (\`iconVariant="plain"\`, since 4.2; see *Small in a Narrow Card (DE)*)
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<EmptyStateComponent>;

export const NoResults: Story = {
  name: 'No Search Results',
  args: { title: 'No results found', message: 'Try adjusting your search or filter to find what you are looking for.', icon: 'magnifying-glass', size: 'md' },
};

export const NoProjects: Story = {
  name: 'No Projects',
  args: { title: 'No projects yet', message: 'Create your first project to start organizing your work.', icon: 'folder-plus', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-empty-state [title]="title" [message]="message" [icon]="icon" [size]="size">
      <lc-button variant="primary">Create Project</lc-button>
    </lc-empty-state>`,
  }),
};

export const NoNotifications: Story = {
  name: 'No Notifications',
  args: { title: 'All caught up!', message: 'You have no new notifications. We\'ll let you know when something needs your attention.', icon: 'bell', size: 'md' },
};

export const NoTeamMembers: Story = {
  name: 'No Team Members',
  args: { title: 'No team members', message: 'Invite colleagues to collaborate on this project.', icon: 'users', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-empty-state [title]="title" [message]="message" [icon]="icon" [size]="size">
      <lc-button variant="primary">Invite Members</lc-button>
    </lc-empty-state>`,
  }),
};

export const ErrorState: Story = {
  name: 'Error / Failed to Load',
  args: { title: 'Something went wrong', message: 'We couldn\'t load your data. Please try again or contact support if the issue persists.', icon: 'exclamation-triangle', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-empty-state [title]="title" [message]="message" [icon]="icon" [size]="size">
      <lc-button variant="outline">Try Again</lc-button>
    </lc-empty-state>`,
  }),
};

export const Sizes: Story = {
  name: 'Size Comparison',
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: 24px;">
        <div style="border: 1px solid var(--lc-hairline); border-radius: 8px; padding: 16px;">
          <lc-empty-state title="Small" message="Compact empty state" icon="inbox" size="sm"></lc-empty-state>
        </div>
        <div style="border: 1px solid var(--lc-hairline); border-radius: 8px; padding: 16px;">
          <lc-empty-state title="Medium" message="Default empty state" icon="inbox" size="md"></lc-empty-state>
        </div>
        <div style="border: 1px solid var(--lc-hairline); border-radius: 8px; padding: 16px;">
          <lc-empty-state title="Large" message="Prominent empty state" icon="inbox" size="lg"></lc-empty-state>
        </div>
      </div>`,
  }),
};

export const InCard: Story = {
  name: 'Inside a Card (Composition)',
  render: () => ({
    template: `
      <div style="max-width: 400px; border: 1px solid var(--lc-hairline); border-radius: 12px; padding: 32px;">
        <lc-empty-state
          title="No activity yet"
          message="Once your team starts working, activity will appear here."
          icon="clock"
          size="sm"
        ></lc-empty-state>
      </div>`,
  }),
};

const cardBesideTasks = (texts: { lang: 'de' | 'en'; card: string; title: string; message: string; action: string; tasks: string; items: string }) => `
  <div lang="${texts.lang}" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); gap: var(--lc-gap);">
    <lc-card title="${texts.card}">
      <lc-empty-state [align]="align" [size]="size" [messageSize]="messageSize" [iconTone]="iconTone" icon="truck" [headingLevel]="4"
                      title="${texts.title}" message="${texts.message}">
        <lc-button variant="outline">${texts.action}</lc-button>
      </lc-empty-state>
    </lc-card>
    <lc-card title="${texts.tasks}"><lc-list [items]="${texts.items}" [showDividers]="true" /></lc-card>
  </div>`;

/** Since 4.1: in a card beside a taller one, everything begins at the card's start edge. */
export const AlignStart: Story = {
  name: 'At the Start Edge, in a Card (EN, DE)',
  args: { align: 'start', size: 'md', messageSize: 'sm', iconTone: 'neutral' },
  parameters: {
    controls: { include: ['align', 'size', 'messageSize', 'iconTone'] },
    docs: {
      description: {
        story:
          'Since 4.1: `align="start"` puts icon, title, message and action at the start edge, in line with the title of the card. From 480 px of the component\'s own width the icon stands beside the text, below that above it. There is no padding above and below, so what stays empty beside a taller card is below the text. In a row that shrinks to its content the icon stays above; `flex: 1` or a `1fr` column gives the component the room.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, tasksEn: openTasks(1), tasksDe: openTasks(0) },
    template: `
      <div style="display: grid; gap: var(--lc-gap-lg);">
        ${cardBesideTasks({ lang: 'en', card: 'Deliveries', title: 'No delivery planned', message: 'Deliveries for this project appear here as soon as one is ordered.', action: 'Plan a delivery', tasks: 'Open tasks', items: 'tasksEn' })}
        ${cardBesideTasks({ lang: 'de', card: 'Lieferungen', title: 'Keine Lieferung geplant', message: 'Lieferungen zu diesem Projekt stehen hier, sobald eine bestellt ist.', action: 'Lieferung planen', tasks: 'Offene Aufgaben', items: 'tasksDe' })}
      </div>`,
  }),
};

const figureCard = (label: string, figure: string) => `
  <lc-card>
    <div style="font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">${label}</div>
    <div style="font-size: var(--lc-font-size-xl); font-weight: var(--lc-font-weight-semibold); font-variant-numeric: tabular-nums; color: var(--lc-ink);">${figure}</div>
  </lc-card>`;

// Two cards of 160 px side by side, in a window of 320 px one below the other. They grow with the text.
const narrowCards = (variant: EmptyStateIconVariant, label: string) => `
  <section style="display: grid; gap: 8px; inline-size: min(20.5rem, 100%);">
    <h3 style="margin: 0; font-size: var(--lc-text); font-weight: var(--lc-font-weight-semibold); color: var(--lc-ink);">${label}</h3>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, min(100%, 10rem)); gap: 8px; align-items: start;">
      ${figureCard('Bodenfeuchte', '38 %')}
      <lc-card><lc-empty-state [size]="size" [iconTone]="iconTone" iconVariant="${variant}" icon="chart-bar" message="Noch keine Messwerte" /></lc-card>
      ${figureCard('Wartungen', '12')}
      <lc-card><lc-empty-state align="start" [size]="size" [iconTone]="iconTone" iconVariant="${variant}" icon="calendar" [headingLevel]="4" title="Keine Termine" message="Neue Termine stehen hier." /></lc-card>
    </div>
  </section>`;

/** Since 4.2: the icon alone (`iconVariant="plain"`) in a card of 160 px beside a figure. */
export const SmallInANarrowCardDe: Story = {
  name: 'Small in a Narrow Card (DE)',
  args: { size: 'sm', iconTone: 'neutral' },
  parameters: {
    lang: 'de',
    controls: { include: ['size', 'iconTone'] },
    docs: {
      description: {
        story:
          'Since 4.2: `iconVariant="plain"` leaves the 48 px tile out. In a card of 160 px beside a figure the tile is larger than the two lines of text below it. The glyph alone is 20 px with `size="sm"` (24 px with `md` and `lg`) and stands 8 px from the text; at 200 % text it is twice as large, like the text. Centred and with `align="start"`. In a table, a list or on a page the tile stays the right choice.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 24px;">
        ${narrowCards('tile', 'Mit Kachel (tile)')}
        ${narrowCards('plain', 'Nur das Symbol (plain)')}
      </div>`,
  }),
};

/**
 * Since 3.15: the neutral icon (left) next to the primary circle (right) at
 * every size.
 */
export const PrimaryTone: Story = {
  args: { iconTone: 'primary', messageSize: 'sm' },
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          "`iconTone` `'neutral'` (left, the default) and the control's value (right, `'primary'`: the 48 px tile in `--lc-selected`, icon `--lc-mark-hover`) at `size` sm, md and lg. The tile is `aria-hidden`; the icon is decorative in both tones. `messageSize` applies to the right column.",
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; max-width: 880px;">
        <div style="border: 1px solid var(--lc-hairline); border-radius: 8px;"><lc-empty-state title="Keine Belege" message="Hier erscheinen Ihre Belege." icon="inbox" size="sm" /></div>
        <div style="border: 1px solid var(--lc-hairline); border-radius: 8px;"><lc-empty-state title="Keine Belege" message="Hier erscheinen Ihre Belege." icon="inbox" size="sm" [iconTone]="iconTone" [messageSize]="messageSize" /></div>
        <div style="border: 1px solid var(--lc-hairline); border-radius: 8px;"><lc-empty-state title="Keine Belege" message="Hier erscheinen Ihre Belege." icon="inbox" size="md" /></div>
        <div style="border: 1px solid var(--lc-hairline); border-radius: 8px;"><lc-empty-state title="Keine Belege" message="Hier erscheinen Ihre Belege." icon="inbox" size="md" [iconTone]="iconTone" [messageSize]="messageSize" /></div>
        <div style="border: 1px solid var(--lc-hairline); border-radius: 8px;"><lc-empty-state title="Keine Belege" message="Hier erscheinen Ihre Belege." icon="inbox" size="lg" /></div>
        <div style="border: 1px solid var(--lc-hairline); border-radius: 8px;"><lc-empty-state title="Keine Belege" message="Hier erscheinen Ihre Belege." icon="inbox" size="lg" [iconTone]="iconTone" [messageSize]="messageSize" /></div>
      </div>`,
  }),
};

/**
 * Since 3.15: the state page's empty state, without a heading (the page's `h1`
 * names it) and with one.
 */
export const StatePage: Story = {
  args: { iconTone: 'primary', messageSize: 'md' },
  parameters: {
    docs: {
      description: {
        story:
          "`iconTone=\"primary\"` with `messageSize=\"md\"`: the message 16/24 (up to 32rem), 16 px between circle and text, 24 px before the action, which is an `lc-button variant=\"outline\" tone=\"primary\" size=\"lg\"`. First without a heading (the page's `h1` names the state), then with the long compound \"Zugriffsberechtigungsverwaltung\" as the heading (20 px). German strings; check them at 360 px.",
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 32px; max-width: 880px;">
        <lc-empty-state icon="user-x" [iconTone]="iconTone" [messageSize]="messageSize"
                        message="Ihrem Konto ist noch keine Rolle zugeordnet. Bitte wenden Sie sich an die Administration.">
          <lc-button variant="outline" tone="primary" size="lg">
            <lc-icon slot="icon-before" name="logout" size="sm" [decorative]="true" />
            Abmelden
          </lc-button>
        </lc-empty-state>
        <lc-empty-state icon="user-x" [iconTone]="iconTone" [messageSize]="messageSize" title="Zugriffsberechtigungsverwaltung"
                        message="Ihrem Konto ist noch keine Rolle zugeordnet. Bitte wenden Sie sich an die Administration.">
          <lc-button variant="outline" tone="primary" size="lg">
            <lc-icon slot="icon-before" name="logout" size="sm" [decorative]="true" />
            Abmelden
          </lc-button>
        </lc-empty-state>
      </div>`,
  }),
};

/** A page that is only a state: its heading is the page's `h1`. */
export const PageNotFound: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.0: `[headingLevel]="1"` with `size="lg"` for a page that is nothing else, such as "Page not found". The heading is the `h1` of the page, so it needs no second title above it.',
      },
    },
  },
  args: { size: 'lg', icon: 'search', iconTone: 'primary', messageSize: 'md', title: 'Page not found', headingLevel: 1, message: 'The project may have been moved, or the link is incomplete.' },
  render: (args) => ({
    props: args,
    template: `
      <lc-empty-state [size]="size" [icon]="icon" [iconTone]="iconTone" [messageSize]="messageSize" [title]="title" [headingLevel]="headingLevel" [message]="message">
        <lc-button variant="primary" hitArea="touch">Back to the overview</lc-button>
      </lc-empty-state>`,
  }),
};

/** Root text size of the large-text story; a story control, not an input. */
type StoryTextSize = '200%' | '100%';

const LARGE_TEXT_STYLE = `<style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`;

const largeTextState = (lang: 'de' | 'en', heading: string, message: string, action: string) => `
  <lc-empty-state lang="${lang}" icon="user-x" iconTone="primary" messageSize="md" title="${heading}"
                  message="${message}">
    <lc-button variant="outline" tone="primary" size="lg">
      <lc-icon slot="icon-before" name="logout" size="sm" [decorative]="true" />
      ${action}
    </lc-button>
  </lc-empty-state>`;

/**
 * Since 3.60.1 (WCAG 1.4.4): the state page on a phone with the text size
 * doubled, with a long compound heading and an e-mail address.
 */
export const StatePageLargeText: StoryObj<EmptyStateComponent & { textSize: StoryTextSize }> = {
  name: 'State Page at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: {
    textSize: {
      control: 'inline-radio',
      options: ['200%', '100%'],
      description:
        "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
      table: { defaultValue: { summary: "'200%'" } },
    },
  },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize'] },
    docs: {
      description: {
        story:
          "Since 3.60.1: the state page at 200 % root text. A word wider than the component breaks inside it, and from 125 % text size (a 20 px root) a long `title` hyphenates in the page's `lang`. Before, the German heading ended 155 px past the component at 360 px and scrolled the page. The `message` never gets a hyphen, because browsers would also put one into the e-mail address; the address breaks without one. German, then English. Open it in the canvas at 360 or 320 px.",
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 1rem; display: flex; flex-direction: column; gap: 32px;">
        ${largeTextState(
          'de',
          'Zugriffsberechtigungsverwaltung',
          'Schreib an zugriffsberechtigungen@beispielfirma.example, wenn dir eine Rolle fehlt.',
          'Abmelden',
        )}
        ${largeTextState(
          'en',
          'Access rights administration',
          'Write to access-administration@example-company.example if you need a role.',
          'Sign out',
        )}
      </div>
      ${LARGE_TEXT_STYLE}`,
  }),
};
