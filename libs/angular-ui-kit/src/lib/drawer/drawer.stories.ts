import type { Meta, StoryObj } from '@storybook/angular';
import { DrawerComponent } from './drawer.component';
import { ChatComponent, type ChatMessage } from '../chat/chat.component';

const meta: Meta<DrawerComponent> = {
  title: 'Feedback/Drawer',
  component: DrawerComponent,
  parameters: {
    docs: {
      description: {
        component: `
The Drawer component slides a panel from the side of the screen.
Use it for secondary navigation, detail panels, filters, and forms.

**Key Features:**
- Left or right positioning
- 4 sizes (sm, md, lg, xl)
- Heading with close button
- Backdrop and keyboard dismiss
- Content projection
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
      description: 'Panel width',
      table: { defaultValue: { summary: 'md' } },
    },
    open: { control: 'boolean', description: 'Controls visibility' },
    heading: { control: 'text', description: 'Drawer heading text' },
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
    surface: {
      control: 'inline-radio',
      options: ['gradient', 'plain'],
      description:
        "3.63 (fragen-2026-12-15 row 17): the panel's background. `'plain'` paints only `--color-surface` (`background-image: none`), so a chat inside stands on the same ground. CSS hook `--lc-drawer-header-padding-inline` (default `1.25rem`, read on the header: set it on the drawer or any ancestor) sets the head's inline padding; the `[drawer-header-end]` end padding and the × offset follow it.",
      table: { defaultValue: { summary: "'gradient'" } },
    },
    returnFocusTo: {
      control: false,
      description:
        '3.35: the element that gets the focus back after the drawer closed, instead of the one that had it at open. Set it to the trigger: WebKit (Safari, every iOS browser) does not focus a tapped button, so the captured element is `body`. Applied when the panel has left the DOM after its 250 ms slide-out, on every close (×, Escape, backdrop, `open` false) and when the drawer is destroyed while open. An `<lc-button>` host hands the focus to its `<button>`. Ignored when the element is gone; `null` keeps the 3.34 behaviour.',
      table: { defaultValue: { summary: 'null' } },
    },
  },
};

export default meta;
type Story = StoryObj<DrawerComponent>;

/** lc-select has no visible label: the stories put one above it (styled like lc-input's) and name the field with `ariaLabel`. */
const selectLabel =
  'display: block; font-size: var(--font-size-sm); font-weight: var(--font-weight-medium); color: var(--color-text-primary); margin-bottom: var(--spacing-1);';

const taskBody = `
        <div style="padding: 16px; display: flex; flex-direction: column; gap: 12px;">
          <div>
            <p style="margin: 0; font-size: 12px; color: var(--color-text-secondary); text-transform: uppercase;">Status</p>
            <lc-badge variant="info">In Progress</lc-badge>
          </div>
          <div>
            <p style="margin: 0; font-size: 12px; color: var(--color-text-secondary); text-transform: uppercase;">Assignee</p>
            <div style="display: flex; align-items: center; gap: 8px; margin-top: 4px;">
              <lc-avatar name="Alice Johnson" size="xs"></lc-avatar>
              <span style="font-size: 14px;">Alice Johnson</span>
            </div>
          </div>
          <div>
            <p style="margin: 0; font-size: 12px; color: var(--color-text-secondary); text-transform: uppercase;">Description</p>
            <p style="margin: 4px 0 0; font-size: 14px; color: var(--color-text-primary); line-height: 1.5;">
              Implement the new authentication flow including OAuth2 support, refresh token handling, and session management.
            </p>
          </div>
        </div>`;

/** `taskBody` in German, for the story that sets `lang="de"` on `lc-drawer` (3.19.2). */
const taskBodyDe = `
        <div style="padding: 16px; display: flex; flex-direction: column; gap: 12px;">
          <div>
            <p style="margin: 0; font-size: 12px; color: var(--color-text-secondary); text-transform: uppercase;">Status</p>
            <lc-badge variant="info">In Bearbeitung</lc-badge>
          </div>
          <div>
            <p style="margin: 0; font-size: 12px; color: var(--color-text-secondary); text-transform: uppercase;">Zuständig</p>
            <div style="display: flex; align-items: center; gap: 8px; margin-top: 4px;">
              <lc-avatar name="Alice Johnson" size="xs"></lc-avatar>
              <span style="font-size: 14px;">Alice Johnson</span>
            </div>
          </div>
          <div>
            <p style="margin: 0; font-size: 12px; color: var(--color-text-secondary); text-transform: uppercase;">Beschreibung</p>
            <p style="margin: 4px 0 0; font-size: 14px; color: var(--color-text-primary); line-height: 1.5;">
              Neuen Anmeldeablauf umsetzen: OAuth2-Unterstützung, Umgang mit Refresh-Tokens und Sitzungsverwaltung.
            </p>
          </div>
        </div>`;

export const Default: Story = {
  args: { open: true, position: 'right', size: 'md', heading: 'Task Details' },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer [open]="open" [position]="position" [size]="size" [heading]="heading">${taskBody}
      </lc-drawer>`,
  }),
};

export const LeftPosition: Story = {
  args: { open: true, position: 'left', size: 'sm', heading: 'Navigation' },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer [open]="open" [position]="position" [size]="size" [heading]="heading">
        <div style="padding: 8px;">
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <a style="display: block; padding: 8px 12px; border-radius: 6px; background: var(--color-primary-subtle); color: var(--color-on-primary-subtle); text-decoration: none; font-size: 14px;">Dashboard</a>
            <a style="display: block; padding: 8px 12px; border-radius: 6px; color: var(--color-text-primary); text-decoration: none; font-size: 14px;">Projects</a>
            <a style="display: block; padding: 8px 12px; border-radius: 6px; color: var(--color-text-primary); text-decoration: none; font-size: 14px;">Team</a>
            <a style="display: block; padding: 8px 12px; border-radius: 6px; color: var(--color-text-primary); text-decoration: none; font-size: 14px;">Reports</a>
            <a style="display: block; padding: 8px 12px; border-radius: 6px; color: var(--color-text-primary); text-decoration: none; font-size: 14px;">Settings</a>
          </div>
        </div>
      </lc-drawer>`,
  }),
};

export const FilterPanel: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Common pattern: a filter drawer for table/list views. `lc-select` has no visible label of its own: put one above it ' +
          'and give the select the same word as `ariaLabel` (3.19.1).',
      },
    },
  },
  args: { open: true, position: 'right', size: 'sm', heading: 'Filters' },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer [open]="open" [position]="position" [size]="size" [heading]="heading">
        <div style="padding: 16px; display: flex; flex-direction: column; gap: 16px;">
          <div>
            <span style="${selectLabel}">Status</span>
            <lc-select ariaLabel="Status" placeholder="All statuses" [options]="[{value:'active', label:'Active'}, {value:'inactive', label:'Inactive'}, {value:'pending', label:'Pending'}]"></lc-select>
          </div>
          <div>
            <span style="${selectLabel}">Role</span>
            <lc-select ariaLabel="Role" placeholder="All roles" [options]="[{value:'admin', label:'Admin'}, {value:'editor', label:'Editor'}, {value:'viewer', label:'Viewer'}]"></lc-select>
          </div>
          <lc-input label="Search" placeholder="Filter by name..." iconBefore="magnifying-glass"></lc-input>
          <div style="display: flex; gap: 8px; margin-top: 8px;">
            <lc-button variant="outline" [fullWidth]="true">Reset</lc-button>
            <lc-button variant="primary" [fullWidth]="true">Apply</lc-button>
          </div>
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
          'Without `heading` the close button floats at the top end of the panel and `ariaLabel` names the dialog. ' +
          'The × icon is decorative (3.19); `closeAriaLabel` names the button.',
      },
    },
  },
  args: { open: true, position: 'right', size: 'sm', heading: '', ariaLabel: 'Quick actions' },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer [open]="open" [position]="position" [size]="size" [heading]="heading" [ariaLabel]="ariaLabel">
        <div style="padding: 64px 16px 16px; display: flex; flex-direction: column; gap: 8px;">
          <lc-button variant="outline" [fullWidth]="true">New task</lc-button>
          <lc-button variant="outline" [fullWidth]="true">Invite member</lc-button>
          <lc-button variant="outline" [fullWidth]="true">Export report</lc-button>
        </div>
      </lc-drawer>`,
  }),
};

export const LargeForm: Story = {
  parameters: {
    docs: { description: { story: 'Large drawer with a full form for detail editing.' } },
  },
  args: { open: true, position: 'right', size: 'lg', heading: 'Create New Project' },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer [open]="open" [position]="position" [size]="size" [heading]="heading">
        <div style="padding: 16px; display: flex; flex-direction: column; gap: 16px;">
          <lc-input label="Project Name" placeholder="My New Project" [required]="true"></lc-input>
          <lc-input label="Description" placeholder="A brief description of the project..."></lc-input>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div>
              <span style="${selectLabel}">Priority</span>
              <lc-select ariaLabel="Priority" placeholder="Select..." [options]="[{value:'low', label:'Low'}, {value:'medium', label:'Medium'}, {value:'high', label:'High'}]"></lc-select>
            </div>
            <div>
              <span style="${selectLabel}">Category</span>
              <lc-select ariaLabel="Category" placeholder="Select..." [options]="[{value:'dev', label:'Development'}, {value:'design', label:'Design'}, {value:'marketing', label:'Marketing'}]"></lc-select>
            </div>
          </div>
          <lc-checkbox label="Make this project public"></lc-checkbox>
          <div style="display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--color-border);">
            <lc-button variant="ghost">Cancel</lc-button>
            <lc-button variant="primary">Create Project</lc-button>
          </div>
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
          'close button; the header grows from 65 to 73 px for the second line. The close button is a 44 × 44 px tap target (3.19.1) ' +
          'in the old 32 px slot, 6 px from the heading. `closeAriaLabel` translates its name. The body is German too, so ' +
          '`lang="de"` on `lc-drawer` marks only German text (3.19.2).',
      },
    },
  },
  args: {
    open: true,
    position: 'right',
    size: 'sm',
    heading: 'Haushaltsmitgliederverwaltungseinstellungen bearbeiten',
    closeAriaLabel: 'Schließen',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer lang="de" [open]="open" [position]="position" [size]="size" [heading]="heading" [closeAriaLabel]="closeAriaLabel">${taskBodyDe}
      </lc-drawer>`,
  }),
};

/**
 * 3.35 (request 055, 054-n3): the trigger is passed as `returnFocusTo`, so the
 * focus returns to it after the drawer closed, also in WebKit, where a tap
 * doesn't focus a button.
 */
export const ReturnFocusTo: Story = {
  name: 'Focus return (3.35)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.35 (request 055, 054-n3): the trigger „Filter“ is passed as `returnFocusTo`, so after „Filter schließen“, Escape, the backdrop or „Anwenden“ the focus is on the trigger\'s button again, once the panel has slid out (250 ms). Without it, a WebKit tap leaves `body` focused at open, and the focus falls to `body` on close. The trigger is the `<lc-button>` host (`$event.currentTarget` of its click); the drawer hands the focus to the `<button>` inside it.',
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
      <lc-drawer lang="de" [open]="filterOpen" (closed)="filterOpen = false" size="sm" heading="Filter"
        closeAriaLabel="Filter schließen" [returnFocusTo]="filterTrigger">
        <div style="padding: 16px; display: flex; flex-direction: column; gap: 16px;">
          <lc-checkbox label="Nur offene Vorgänge"></lc-checkbox>
          <div style="display: flex; gap: 8px;">
            <lc-button variant="outline" [fullWidth]="true">Zurücksetzen</lc-button>
            <lc-button variant="primary" [fullWidth]="true" (click)="filterOpen = false">Anwenden</lc-button>
          </div>
        </div>
      </lc-drawer>`,
  }),
};

/** 3.61 (request 085, fragen-2026-12-15 row 2): a link button and a quiet figure at the end of the header. */
export const HeaderEndDe: Story = {
  name: 'Header End DE',
  parameters: {
    docs: {
      description: {
        story:
          '3.61 (request 085, fragen-2026-12-15 row 2, AC-19, AC-20): an element marked `[drawer-header-end]` sits between the heading and ×, in that focus order. On one line (here the `lg` drawer, 520 px wide, from 641 px) it stands on the heading\'s baseline at the end (12 px from the heading, × keeps its 44 px target at the top end); when narrow (360 px, where every drawer is full width, or `size` `sm`, German) it wraps below the heading at the start, with no horizontal overflow. An empty slot leaves the header as before. Without `heading` there is no header: × floats at the top end and the slot is not rendered, so put such controls in the body (the second drawer, on the left, `ariaLabel` „Schnellzugriff“).',
      },
    },
  },
  args: { open: true, position: 'right', size: 'lg', heading: 'Fragen', closeAriaLabel: 'Schließen' },
  render: (args) => ({
    props: args,
    template: `
      <lc-drawer lang="de" [open]="open" [position]="position" [size]="size" [heading]="heading" [closeAriaLabel]="closeAriaLabel">
        <div drawer-header-end>
          <lc-button variant="link" size="sm">Frühere Gespräche</lc-button>
          <span style="font-size: 13px; color: var(--color-text-secondary); font-variant-numeric: tabular-nums;">1.240 Tokens</span>
        </div>
        <div style="padding: 16px; color: var(--color-text-secondary);">Stelle eine Frage zu deinen Kosten.</div>
      </lc-drawer>
      <lc-drawer lang="de" [open]="open" position="left" size="sm" heading="" ariaLabel="Schnellzugriff" [hasOverlay]="false" [closeAriaLabel]="closeAriaLabel">
        <div drawer-header-end>Nicht gezeigt</div>
        <div style="padding: 64px 16px 16px; color: var(--color-text-secondary);">Ohne Überschrift: kein Kopf, × oben am Ende.</div>
      </lc-drawer>`,
  }),
};

const TOOL_CHAT_DE: ChatMessage[] = [
  { id: 'u1', role: 'user', content: 'Welche Verträge laufen im Januar aus?', name: 'Jana Berger', timestamp: new Date(2026, 11, 4, 9, 15) },
  { id: 'a1', role: 'agent', content: 'Zwei: die Hausratversicherung (31.01.) und der Stromvertrag (15.01.). Beide verlängern sich um 12 Monate, wenn du nicht kündigst.', name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 16) },
];

/** 3.63 (request 087, fragen-2026-12-15 row 17): a tool window with a chat that stands on the edge. */
export const ToolDrawerWithChat: Story = {
  name: 'Tool Drawer With Chat',
  parameters: {
    docs: {
      description: {
        story:
          '3.63 (request 087, fragen-2026-12-15 row 17, AC-32…AC-34): `surface="plain"` paints only `--color-surface`, and `--lc-drawer-header-padding-inline: 16px` on the drawer moves the heading, the `[drawer-header-end]` figure and × to a 16 px edge; the chat inside (no border, no own header) sets `--lc-chat-messages-pad-inline` and `--lc-chat-input-area-pad` to the same 16 px, so head, messages and composer share one text edge. Focus trap, Escape and the return focus are as before.',
      },
    },
  },
  args: { open: true, position: 'right', size: 'md', heading: 'Fragen', closeAriaLabel: 'Schließen', surface: 'plain' },
  render: (args) => ({
    props: { ...args, messages: TOOL_CHAT_DE },
    moduleMetadata: { imports: [DrawerComponent, ChatComponent] },
    template: `
      <lc-drawer lang="de" [open]="open" [position]="position" [size]="size" [heading]="heading" [closeAriaLabel]="closeAriaLabel"
        [surface]="surface" style="--lc-drawer-header-padding-inline: 16px;">
        <span drawer-header-end style="font-size: 13px; color: var(--color-text-secondary); font-variant-numeric: tabular-nums;">1.240 Tokens</span>
        <lc-chat [messages]="messages" [showHeader]="false" [bordered]="false" placeholder="Frage eingeben …" inputLabel="Frage"
          sendAriaLabel="Senden" regionLabel="Nachrichtenverlauf"
          style="display: block; height: 100%; --lc-chat-messages-pad-inline: 16px; --lc-chat-input-area-pad: 12px 16px;"></lc-chat>
      </lc-drawer>`,
  }),
};
