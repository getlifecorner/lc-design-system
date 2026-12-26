import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DrawerComponent } from './drawer.component';
import { ChatComponent, type ChatMessage } from '../chat/chat.component';
import { DescriptionListComponent } from '../description-list/description-list.component';

const meta: Meta<DrawerComponent> = {
  title: 'Feedback/Drawer',
  component: DrawerComponent,
  decorators: [moduleMetadata({ imports: [DescriptionListComponent] })],
  parameters: {
    docs: {
      description: {
        component: `
The Drawer component slides a panel from the side of the screen.

Use it for a panel at the left or right edge beside the page (navigation, detail, filters). For a decision that interrupts, use \`lc-modal\`.
Use it for secondary navigation, detail panels, filters, and forms.

**Key Features:**
- Left or right positioning
- 4 sizes (sm, md, lg, xl)
- Heading with close button
- Backdrop and keyboard dismiss
- The content has the padding of a dialog; \`bodyPadding="none"\` lets a list or a chat fill the body
        `,
      },
    },
  },
  argTypes: {
    position: {
      control: 'select',
      options: ['left', 'right'],
      description: 'Slide-in direction',
      table: { defaultValue: { summary: 'right' } },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
      description: 'Panel width: `sm` 320 px, `md` 400 px, `lg` 520 px, `xl` 640 px. Up to 640 px of screen width the panel takes the full width.',
      table: { defaultValue: { summary: 'md' } },
    },
    open: { control: 'boolean', description: 'Controls visibility', table: { defaultValue: { summary: 'false' } } },
    showBackdrop: {
      control: 'boolean',
      description: 'Since 4.0: with an overlay the drawer is modal (dialog, focus trapped, page behind it covered, scroll locked); without one it is a region beside the page, with neither trap nor lock.',
      table: { defaultValue: { summary: 'true' } },
    },
    panelRole: {
      control: 'select',
      options: ['auto', 'dialog', 'region', 'complementary'],
      description: 'Since 4.0: the role of the panel. `auto` is a dialog with an overlay, a region without one',
      table: { defaultValue: { summary: 'auto' } },
    },
    bodyPadding: {
      control: 'inline-radio',
      options: ['default', 'none'],
      description:
        "Since 4.0: `'default'` sets the content on the edge of the heading (`--lc-card-padding`), with a gap between its blocks; without a heading it starts below the ×. `'none'` removes both, so a list or a chat fills the body edge to edge.",
      table: { defaultValue: { summary: "'default'" } },
    },
    title: { control: 'text', description: 'Drawer heading text', table: { defaultValue: { summary: "''" } } },
    ariaLabel: {
      control: 'text',
      description: 'Accessible name of the panel; needed without a heading (the close button then floats at the top end)',
      table: { defaultValue: { summary: "''" } },
    },
    closeAriaLabel: {
      control: 'text',
      description: 'Accessible name of the close button — translate it with the page',
      table: { defaultValue: { summary: 'Close drawer' } },
    },
    returnFocusTo: {
      control: false,
      description:
        'Since 3.35: the element that gets the focus back after the drawer closed, instead of the one that had it at open. Set it to the trigger: WebKit (Safari, every iOS browser) does not focus a tapped button, so the captured element is `body`. Applied when the panel has left the DOM after its 250 ms slide-out, on every close (×, Escape, backdrop, `open` false) and when the drawer is destroyed while open. An `<lc-button>` host hands the focus to its `<button>`. Ignored when the element is gone; `null` keeps the 3.34 behaviour.',
      table: { defaultValue: { summary: 'null' } },
    },
  },
};

export default meta;
type Story = StoryObj<DrawerComponent>;

/** A task at a glance. The blocks are direct children of the drawer: the body sets their edge and the gap. */
const taskBody = `
        <lc-description-list [items]="[
          { term: 'Status', value: 'In review', statusTone: 'warning' },
          { term: 'Project', value: 'Ostkai courtyard' },
          { term: 'Responsible', value: 'Emil Sandoval' }
        ]"></lc-description-list>
        <p style="margin: 0; color: var(--lc-ink-2);">Clarify the water connection and the number of circuits with the caretaker before the pipes are ordered.</p>
        <lc-button variant="outline">Open the project</lc-button>`;

/** `taskBody` in German, for the story that sets `lang="de"` on `lc-drawer` (since 3.19.2). */
const taskBodyDe = `
        <lc-description-list [items]="[
          { term: 'Status', value: 'In Prüfung', statusTone: 'warning' },
          { term: 'Projekt', value: 'Innenhof Ostkai' },
          { term: 'Zuständig', value: 'Emil Sandoval' }
        ]"></lc-description-list>
        <p style="margin: 0; color: var(--lc-ink-2);">Kläre mit der Hausverwaltung den Wasseranschluss und die Zahl der Kreise, bevor die Leitungen bestellt werden.</p>
        <lc-button variant="outline">Projekt öffnen</lc-button>`;

export const Default: Story = {
  args: { open: true, position: 'right', size: 'md', title: 'Plan the irrigation' },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer [open]="open" [position]="position" [size]="size" [title]="title">${taskBody}
      </lc-drawer>`,
  }),
};

/** Since 4.0: `bodyPadding="none"`, so the rows of the list reach both edges. */
export const LeftPosition: Story = {
  args: { open: true, position: 'left', size: 'sm', title: 'Projects', bodyPadding: 'none' },
  parameters: {
    docs: { description: { story: 'A list fills the body from edge to edge (`bodyPadding="none"`): its rows have the padding of a card, so their texts stand on the edge of the heading.' } },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer [open]="open" [position]="position" [size]="size" [title]="title" [bodyPadding]="bodyPadding">
        <lc-list [clickable]="true" [showDividers]="true" [items]="[
          { id: '1', label: 'Morgenbucht roof garden', subtitle: 'Hotel Morgenbucht', icon: 'sun', iconAccent: 1, selected: true },
          { id: '2', label: 'Ostkai courtyard', subtitle: 'Ostkai Offices', icon: 'building-library', iconAccent: 5 },
          { id: '3', label: 'Talbrück reading garden', subtitle: 'Talbrück City Library', icon: 'heart', iconAccent: 3 },
          { id: '4', label: 'Halmgrund green roof', subtitle: 'Halmgrund Housing', icon: 'home', iconAccent: 2 }
        ]"></lc-list>
      </lc-drawer>`,
  }),
};

export const FilterPanel: Story = {
  parameters: {
    docs: { description: { story: 'Common pattern: the filters of a table or list in a drawer, with both actions in one row below them.' } },
  },
  args: { open: true, position: 'right', size: 'sm', title: 'Filters' },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer [open]="open" [position]="position" [size]="size" [title]="title">
        <lc-input label="Search" placeholder="Title or customer" iconStart="search"></lc-input>
        <lc-select label="Status" placeholder="All statuses" [options]="[{value:'progress', label:'In progress'}, {value:'review', label:'In review'}, {value:'done', label:'Done'}]"></lc-select>
        <lc-select label="Responsible" placeholder="Everyone" [options]="[{value:'bi', label:'Ben Ito'}, {value:'ad', label:'Aylin Demir'}, {value:'jw', label:'Jonas Weber'}]"></lc-select>
        <div style="display: flex; gap: var(--lc-gap-sm);">
          <lc-button variant="outline" [fullWidth]="true">Reset</lc-button>
          <lc-button variant="primary" [fullWidth]="true">Apply</lc-button>
        </div>
      </lc-drawer>`,
  }),
};

export const WithoutHeading: Story = {
  name: 'Without Heading',
  parameters: {
    docs: {
      description: {
        story:
          'Without `title` the close button floats at the top end of the panel and `ariaLabel` names the dialog. ' +
          'The content starts below the ×. The × icon is decorative (since 3.19); `closeAriaLabel` names the button.',
      },
    },
  },
  args: { open: true, position: 'right', size: 'sm', title: '', ariaLabel: 'Quick actions' },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer [open]="open" [position]="position" [size]="size" [title]="title" [ariaLabel]="ariaLabel">
        <lc-button variant="outline" [fullWidth]="true">New task</lc-button>
        <lc-button variant="outline" [fullWidth]="true">Invite a colleague</lc-button>
        <lc-button variant="outline" [fullWidth]="true">Export the report</lc-button>
      </lc-drawer>`,
  }),
};

export const LargeForm: Story = {
  parameters: {
    docs: { description: { story: 'Large drawer with a form.' } },
  },
  args: { open: true, position: 'right', size: 'lg', title: 'New project' },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer [open]="open" [position]="position" [size]="size" [title]="title">
        <lc-input label="Name" placeholder="Rotkessel terrace" [required]="true"></lc-input>
        <lc-textarea label="Description" placeholder="What does the customer want?" [rows]="4"></lc-textarea>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: var(--lc-gap);">
          <lc-select label="Customer" placeholder="Choose" [options]="[{value:'rotkessel', label:'Rotkessel Coffee Roasters'}, {value:'ostkai', label:'Ostkai Offices'}, {value:'halmgrund', label:'Halmgrund Housing'}]"></lc-select>
          <lc-select label="Project lead" placeholder="Choose" [options]="[{value:'bi', label:'Ben Ito'}, {value:'ad', label:'Aylin Demir'}, {value:'jw', label:'Jonas Weber'}]"></lc-select>
        </div>
        <lc-checkbox label="Share the project with the customer"></lc-checkbox>
        <div style="display: flex; gap: var(--lc-gap-sm); justify-content: flex-end; padding-top: var(--lc-gap); border-top: 1px solid var(--lc-divider);">
          <lc-button variant="ghost">Cancel</lc-button>
          <lc-button variant="primary">Create the project</lc-button>
        </div>
      </lc-drawer>`,
  }),
};

export const GermanHeading: Story = {
  name: 'German Heading',
  parameters: {
    docs: {
      description: {
        story:
          'A long German heading wraps and is hyphenated at a syllable (`hyphens: auto` needs the `lang`) instead of running under the ' +
          'close button; the header grows with the second line. The close button is a 44 × 44 px tap target (since 3.19.1) ' +
          'in the old 32 px slot, 6 px from the heading. `closeAriaLabel` translates its name. The body is German too, so ' +
          '`lang="de"` on `lc-drawer` marks only German text (since 3.19.2).',
      },
    },
  },
  args: {
    open: true,
    position: 'right',
    size: 'sm',
    title: 'Projektteammitgliederverwaltungseinstellungen bearbeiten',
    closeAriaLabel: 'Schließen',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer lang="de" [open]="open" [position]="position" [size]="size" [title]="title" [closeAriaLabel]="closeAriaLabel">${taskBodyDe}
      </lc-drawer>`,
  }),
};

/**
 * Since 3.35: the trigger is passed as `returnFocusTo`, so the focus returns to
 * it after the drawer closed, also in WebKit, where a tap doesn't focus a
 * button.
 */
export const ReturnFocusTo: Story = {
  name: 'Focus return (since 3.35)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.35: the trigger „Filter“ is passed as `returnFocusTo`, so after „Filter schließen“, Escape, the backdrop or „Anwenden“ the focus is on the trigger\'s button again, once the panel has slid out (250 ms). Without it, a WebKit tap leaves `body` focused at open, and the focus falls to `body` on close. The trigger is the `<lc-button>` host (`$event.currentTarget` of its click); the drawer hands the focus to the `<button>` inside it.',
      },
      story: { inline: false, height: '480px' },
    },
  },
  render: () => ({
    props: { filterOpen: false, filterTrigger: null },
    template: `
      <div lang="de">
        <lc-button variant="outline" (click)="filterTrigger = $any($event.currentTarget); filterOpen = true">Filter</lc-button>
      </div>
      <lc-drawer lang="de" [open]="filterOpen" (closed)="filterOpen = false" size="sm" title="Filter"
        closeAriaLabel="Filter schließen" [returnFocusTo]="filterTrigger">
        <lc-checkbox label="Nur offene Aufgaben"></lc-checkbox>
        <div style="display: flex; gap: var(--lc-gap-sm);">
          <lc-button variant="outline" [fullWidth]="true">Zurücksetzen</lc-button>
          <lc-button variant="primary" [fullWidth]="true" (click)="filterOpen = false">Anwenden</lc-button>
        </div>
      </lc-drawer>`,
  }),
};

/** Since 3.61: a link button and a quiet figure at the end of the header. */
export const HeaderEndDe: Story = {
  name: 'Header End DE',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.61: an element marked `[drawer-header-end]` sits between the heading and ×, in that focus order. On one line (here the `lg` drawer, 520 px wide, from 641 px) it stands on the heading\'s baseline at the end (12 px from the heading, × keeps its 44 px target at the top end); when narrow (360 px, where every drawer is full width, or `size` `sm`, German) it wraps below the heading at the start, with no horizontal overflow. An empty slot leaves the header as before. Without `title` there is no header: × floats at the top end and the slot is not rendered, so put such controls in the body (the second drawer, on the left, `ariaLabel` „Schnellzugriff“).',
      },
    },
  },
  args: { open: true, position: 'right', size: 'lg', title: 'Fragen', closeAriaLabel: 'Schließen' },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer lang="de" [open]="open" [position]="position" [size]="size" [title]="title" [closeAriaLabel]="closeAriaLabel">
        <div drawer-header-end>
          <lc-button variant="link" size="sm">Frühere Gespräche</lc-button>
          <span style="font-size: 13px; color: var(--lc-ink-2); font-variant-numeric: tabular-nums;">1.240 Tokens</span>
        </div>
        <p style="margin: 0; color: var(--lc-ink-2);">Stelle eine Frage zu den Kosten deiner Projekte.</p>
      </lc-drawer>
      <lc-drawer lang="de" [open]="open" position="left" size="sm" title="" ariaLabel="Schnellzugriff" [showBackdrop]="false" [closeAriaLabel]="closeAriaLabel">
        <div drawer-header-end>Nicht gezeigt</div>
        <p style="margin: 0; color: var(--lc-ink-2);">Ohne Überschrift: kein Kopf, × oben am Ende.</p>
      </lc-drawer>`,
  }),
};

const TOOL_CHAT_DE: ChatMessage[] = [
  { id: 'u1', role: 'user', content: 'Welche Verträge laufen im Januar aus?', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 4, 9, 15) },
  { id: 'a1', role: 'agent', content: 'Zwei: der Maschinenwartungsvertrag (31.01.) und der Pflegevertrag (15.01.). Beide verlängern sich um 12 Monate, wenn ihr nicht kündigt.', name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 16) },
];

/** Since 3.63: a tool window with a chat that stands on the edge. */
export const ToolDrawerWithChat: Story = {
  name: 'Tool Drawer With Chat',
  parameters: {
    docs: {
      description: {
        story:
          '`bodyPadding="none"` lets the chat (no border, no own header) fill the body. `--lc-drawer-header-padding-inline: 16px` on the drawer moves the heading, the `[drawer-header-end]` figure and × to a 16 px edge, and the chat sets `--lc-chat-messages-padding-inline` and `--lc-chat-input-area-padding` to the same 16 px, so head, messages and composer share one text edge. Focus trap, Escape and the return focus are as before.',
      },
    },
  },
  args: { open: true, position: 'right', size: 'md', title: 'Fragen', closeAriaLabel: 'Schließen' },
  render: (args) => ({
    props: { ...args, messages: TOOL_CHAT_DE },
    moduleMetadata: { imports: [DrawerComponent, ChatComponent] },
    template: `
      <lc-drawer lang="de" [open]="open" [position]="position" [size]="size" [title]="title" [closeAriaLabel]="closeAriaLabel" bodyPadding="none" style="--lc-drawer-header-padding-inline: 16px;">
        <span drawer-header-end style="font-size: 13px; color: var(--lc-ink-2); font-variant-numeric: tabular-nums;">1.240 Tokens</span>
        <lc-chat [messages]="messages" [showHeader]="false" placeholder="Frage eingeben …" inputLabel="Frage"
          sendAriaLabel="Senden" regionLabel="Nachrichtenverlauf"
          style="display: block; height: 100%; --lc-chat-messages-padding-inline: 16px; --lc-chat-input-area-padding: 12px 16px;"></lc-chat>
      </lc-drawer>`,
  }),
};

/** Since 4.0: a panel beside the page, no overlay: the page stays usable and its scroll is not locked. */
export const BesidePage: Story = {
  name: 'Beside the page (no overlay)',
  args: { open: true, position: 'right', size: 'sm', title: 'Filters', showBackdrop: false },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; min-height: 320px; border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card); overflow: hidden;">
        <p style="flex: 1; margin: 0; padding: var(--lc-card-padding); color: var(--lc-ink-2);">The list stays usable while the panel is open.</p>
        <lc-drawer [open]="open" [position]="position" [size]="size" [title]="title" [showBackdrop]="showBackdrop" [panelRole]="panelRole">
          <lc-checkbox label="Open only" />
          <lc-checkbox label="Assigned to me" />
        </lc-drawer>
      </div>`,
  }),
};
