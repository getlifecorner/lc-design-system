import type { Meta, StoryObj } from '@storybook/angular';
import { userEvent } from 'storybook/test';
import { ModalComponent } from './modal.component';
import { ChatComponent, type ChatMessage } from '../chat/chat.component';

const meta: Meta<ModalComponent> = {
  title: 'Feedback/Modal',
  component: ModalComponent,
  parameters: {
    docs: {
      description: {
        component: `
The Modal component displays content in a focused overlay dialog.
Use it for confirmations, forms, and important user interactions that require attention.

**Key Features:**
- 5 sizes (sm, md, lg, xl, full)
- Header, body, and footer slots
- Backdrop click to close
- Keyboard escape support
- Focus trapping for accessibility
- 3.3: \`placement="auto"\` — a bottom sheet below 640 px (full width, top corners rounded,
  clear of the safe area, at most 90 dvh), centred above; \`placement="sheet"\` always a sheet.
  Header and footer stay visible while the body scrolls; the close button is a 44 px target.
- 3.34: \`returnFocusTo\` names the element that gets the focus back after the dialog closed (the trigger),
  on every close path; WebKit does not focus a tapped button, so without it the focus falls to \`body\`.
- 3.44: \`placement="top"\` anchors the dialog at \`--lc-modal-top-offset\` (default \`10dvh\`), so a palette
  whose results grow keeps its top edge. Escape and Enter/Space on the × are marked handled
  (\`preventDefault\`): page listeners can tell, and the keys never reach a form behind the dialog.
- 3.53: \`initialFocus\` (an element or a selector inside the dialog) gets the focus at open instead of the ×,
  e.g. „Abbrechen“ in a confirmation (see *Initial Focus*).

Click the **Open Modal** button in each story to see the modal in action.
        `,
      },
      story: { inline: false, height: '120px' },
    },
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl', 'full'],
      description: 'Modal width',
      table: { defaultValue: { summary: 'md' } },
    },
    open: { control: 'boolean', description: 'Controls visibility' },
    placement: {
      control: 'inline-radio',
      options: ['center', 'auto', 'sheet', 'top'],
      description:
        '3.3: `center` (3.2); `auto` — a bottom sheet below 640 px viewport width, centred above; `sheet` — always a bottom sheet. The sheet spans the width, rounds its top corners, keeps clear of `env(safe-area-inset-bottom)` and is at most 90 dvh high. 3.44: `top` — anchored at `--lc-modal-top-offset` (default `10dvh`, at least safe area + 16 px) and centred horizontally; it grows downward only and the body scrolls 16 px above the bottom edge. `full` size ignores it.',
      table: { defaultValue: { summary: 'center' } },
    },
    bodyPadding: {
      control: 'inline-radio',
      options: ['default', 'none'],
      description:
        "3.63 (fragen-2026-12-15 row 18): `'none'` removes the body's padding in every placement (the gap between body children stays), so a chat or a list fills the body edge to edge. `'default'`: `--lc-density-padding-md`.",
      table: { defaultValue: { summary: "'default'" } },
    },
    surface: {
      control: 'inline-radio',
      options: ['gradient', 'plain'],
      description:
        "3.63 (fragen-2026-12-15 row 18): the dialog's background. `'plain'` paints only `--color-surface` (`background-image: none`), so a chat inside stands on the same ground.",
      table: { defaultValue: { summary: "'gradient'" } },
    },
    returnFocusTo: {
      control: false,
      description:
        '3.34: the element that gets the focus back after the dialog closed, instead of the one that had it at open. Set it to the trigger: WebKit (Safari, every iOS browser) does not focus a tapped button, so the captured element is `body`. Applied after the render that removes the dialog, on every close (×, Escape, backdrop, `open` false). An `<lc-button>` host hands the focus to its `<button>`. Ignored when the element is gone; `null` keeps the 3.33 behaviour.',
      table: { defaultValue: { summary: 'null' } },
    },
    initialFocus: {
      control: false,
      description:
        '3.53 (request 074, benutzer row 1): the element that gets the focus when the dialog opens, instead of the first focusable one (the ×): an element inside the dialog, or a CSS selector matched inside it (`[data-autofocus]`). An `<lc-button>` host hands it to its `<button>`. Read at every opening; ignored when nothing matches or it can\'t take focus. `null`: as before.',
      table: { defaultValue: { summary: 'null' } },
    },
  },
};

export default meta;
type Story = StoryObj<ModalComponent>;

export const Default: Story = {
  args: { open: false, size: 'md' },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template: `
      <lc-button variant="primary" (click)="isOpen = true">Open Modal</lc-button>
      <lc-modal [open]="isOpen" (openChange)="isOpen = $event" [size]="size">
        <div slot="header"><h2>Confirm Action</h2></div>
        <div slot="body">
          <p style="margin: 0; color: var(--color-text-secondary); line-height: 1.5;">
            Are you sure you want to proceed? This action will update your billing settings and cannot be undone.
          </p>
        </div>
        <div slot="footer" style="display: flex; gap: 8px; justify-content: flex-end;">
          <lc-button variant="outline" (click)="isOpen = false">Cancel</lc-button>
          <lc-button variant="primary" (click)="isOpen = false">Confirm</lc-button>
        </div>
      </lc-modal>`,
  }),
};

export const Small: Story = {
  parameters: {
    docs: { description: { story: 'Small modals for quick confirmations.' } },
  },
  args: { open: false, size: 'sm' },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template: `
      <lc-button variant="outline" (click)="isOpen = true">Open Small Modal</lc-button>
      <lc-modal [open]="isOpen" (openChange)="isOpen = $event" [size]="size">
        <div slot="header"><h2>Delete Item?</h2></div>
        <div slot="body">
          <p style="margin: 0; color: var(--color-text-secondary);">This item will be permanently removed.</p>
        </div>
        <div slot="footer" style="display: flex; gap: 8px; justify-content: flex-end;">
          <lc-button variant="ghost" size="sm" (click)="isOpen = false">Keep</lc-button>
          <lc-button variant="danger" size="sm" (click)="isOpen = false">Delete</lc-button>
        </div>
      </lc-modal>`,
  }),
};

export const Large: Story = {
  parameters: {
    docs: { description: { story: 'Large modals for forms and detailed content.' } },
  },
  args: { open: false, size: 'lg' },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template: `
      <lc-button variant="outline" (click)="isOpen = true">Open Large Modal</lc-button>
      <lc-modal [open]="isOpen" (openChange)="isOpen = $event" [size]="size">
        <div slot="header"><h2>Edit Profile</h2></div>
        <div slot="body">
          <div style="display: flex; flex-direction: column; gap: 16px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
              <lc-input label="First Name" placeholder="John"></lc-input>
              <lc-input label="Last Name" placeholder="Doe"></lc-input>
            </div>
            <lc-input label="Email" type="email" placeholder="john@example.com" iconBefore="envelope"></lc-input>
            <lc-input label="Job Title" placeholder="Software Engineer"></lc-input>
          </div>
        </div>
        <div slot="footer" style="display: flex; gap: 8px; justify-content: flex-end;">
          <lc-button variant="ghost" (click)="isOpen = false">Cancel</lc-button>
          <lc-button variant="primary" (click)="isOpen = false">Save Changes</lc-button>
        </div>
      </lc-modal>`,
  }),
};

export const DestructiveConfirmation: Story = {
  parameters: {
    docs: { description: { story: 'Pattern for confirming destructive actions with a danger button.' } },
  },
  args: { open: false, size: 'sm' },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template: `
      <lc-button variant="danger" (click)="isOpen = true">Delete Account...</lc-button>
      <lc-modal [open]="isOpen" (openChange)="isOpen = $event" [size]="size">
        <div slot="header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <lc-icon name="exclamation-triangle" size="md" color="var(--color-error-default)" [decorative]="true"></lc-icon>
            <h2 style="color: var(--color-text-error);">Delete Account</h2>
          </div>
        </div>
        <div slot="body">
          <p style="margin: 0 0 12px; color: var(--color-text-secondary); line-height: 1.5;">
            This will permanently delete your account and all associated data including:
          </p>
          <ul style="margin: 0; padding-left: 20px; color: var(--color-text-secondary); font-size: 14px; line-height: 1.8;">
            <li>All projects and tasks</li>
            <li>Team memberships</li>
            <li>Billing history</li>
          </ul>
        </div>
        <div slot="footer" style="display: flex; gap: 8px; justify-content: flex-end;">
          <lc-button variant="outline" (click)="isOpen = false">Cancel</lc-button>
          <lc-button variant="danger" (click)="isOpen = false">Delete Forever</lc-button>
        </div>
      </lc-modal>`,
  }),
};

/**
 * 3.3 (AC-4): a bottom sheet on phones, centred from 640 px. With a long body
 * the header and the footer stay in place while the body scrolls.
 */
export const BottomSheetOnPhones: Story = {
  name: 'Bottom sheet on phones (3.3)',
  args: { open: false, size: 'sm', placement: 'auto' },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template: `
      <lc-button variant="primary" (click)="isOpen = true">Open Modal</lc-button>
      <lc-modal [open]="isOpen" (openChange)="isOpen = $event" [size]="size" [placement]="placement"
        ariaLabelledBy="sheet-title" closeAriaLabel="Schließen">
        <div slot="header"><h2 id="sheet-title">Passkey entfernen?</h2></div>
        <div slot="body">
          @for (line of [1, 2, 3, 4, 5, 6, 7, 8]; track line) {
            <p style="margin: 0; color: var(--color-text-secondary); line-height: 1.5;">
              Zeile {{ line }}: Danach meldest du dich auf diesem Gerät mit einem anderen Passkey an.
            </p>
          }
        </div>
        <div slot="footer" style="display: flex; flex-direction: column; gap: 8px; width: 100%;">
          <lc-button variant="danger" size="lg" [fullWidth]="true" (click)="isOpen = false">Entfernen</lc-button>
          <lc-button variant="outline" size="lg" [fullWidth]="true" (click)="isOpen = false">Abbrechen</lc-button>
        </div>
      </lc-modal>`,
  }),
};

/**
 * 3.44 (request 064, usm-x row 22): a command palette anchored at the top.
 * "Add results" grows the body; the top edge stays where it is and the bottom
 * moves down until the body scrolls 16 px above the viewport edge.
 */
export const TopPlacement: Story = {
  name: 'Top Placement',
  parameters: {
    docs: {
      description: {
        story:
          '`placement="top"`, `size="md"`, open. The dialog sits at `--lc-modal-top-offset` (default `10dvh`: 90 px on a 900 px viewport, 64 px on a 640 px phone) and never above safe area + 16 px. **Add results** appends four rows: the top edge does not move, the bottom grows down to 16 px above the viewport edge, then the body scrolls inside.',
      },
      story: { inline: false, height: '640px' },
    },
  },
  args: { open: true, size: 'md', placement: 'top' },
  render: (args) => ({
    props: {
      ...args,
      isOpen: args.open,
      results: ['Open invoices', 'Open cost centres', 'New booking'],
      more: ['Settings', 'Sign out', 'Switch tenant', 'Keyboard shortcuts'],
    },
    template: `
      <lc-button variant="primary" (click)="isOpen = true">Open palette</lc-button>
      <lc-modal [open]="isOpen" (openChange)="isOpen = $event" [size]="size" [placement]="placement" ariaLabelledBy="top-title">
        <div slot="header"><h2 id="top-title">Commands</h2></div>
        <div slot="body">
          <ul style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px;">
            @for (r of results; track $index) {
              <li style="padding: 8px 12px; border: 1px solid var(--color-border); border-radius: var(--border-radius-sm); color: var(--color-text-primary);">{{ r }}</li>
            }
          </ul>
        </div>
        <div slot="footer" style="display: flex; gap: 8px; justify-content: flex-end;">
          <lc-button variant="outline" (click)="results = results.concat(more)">Add results</lc-button>
          <lc-button variant="primary" (click)="isOpen = false">Close</lc-button>
        </div>
      </lc-modal>`,
  }),
};

/**
 * 3.34 (request 054, finance-intelligence monatsstand row 1): the focus goes
 * back to the trigger, also in WebKit, where a tap doesn't focus a button.
 */
export const ReturnFocusTo: Story = {
  name: 'Focus return (3.34)',
  parameters: {
    docs: {
      description: {
        story:
          '3.34 (request 054, finance-intelligence monatsstand row 1): each trigger is passed as `returnFocusTo`, so after Schließen, Escape, the backdrop, „Abbrechen“, „Speichern“ or „Übernehmen“ the focus is on the trigger\'s button again. Without it, a WebKit tap leaves `body` focused at open, and the focus falls to `body` on close. The trigger is the `<lc-button>` host (`$event.currentTarget` of its click); the modal hands the focus to the `<button>` inside it. „Fassung umbenennen“ opens a centred dialog, „Monatsstand wählen“ a bottom sheet below 640 px (`placement="auto"`).',
      },
      story: { inline: false, height: '360px' },
    },
  },
  render: () => ({
    props: { renameOpen: false, chooseOpen: false, renameTrigger: null, chooseTrigger: null },
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; gap: 8px;">
        <lc-button variant="outline" (click)="renameTrigger = $any($event.currentTarget); renameOpen = true">Fassung umbenennen</lc-button>
        <lc-button variant="primary" (click)="chooseTrigger = $any($event.currentTarget); chooseOpen = true">Monatsstand wählen</lc-button>
      </div>
      <lc-modal lang="de" [open]="renameOpen" (openChange)="renameOpen = $event" size="sm" [returnFocusTo]="renameTrigger"
        ariaLabelledBy="rename-title" closeAriaLabel="Schließen">
        <div slot="header"><h2 id="rename-title">Fassung umbenennen</h2></div>
        <div slot="body">
          <p style="margin: 0; color: var(--color-text-secondary); line-height: 1.5;">August 2026 · Fassung 1</p>
        </div>
        <div slot="footer" style="display: flex; gap: 8px; justify-content: flex-end;">
          <lc-button variant="ghost" (click)="renameOpen = false">Abbrechen</lc-button>
          <lc-button variant="primary" (click)="renameOpen = false">Speichern</lc-button>
        </div>
      </lc-modal>
      <lc-modal lang="de" [open]="chooseOpen" (openChange)="chooseOpen = $event" placement="auto" [returnFocusTo]="chooseTrigger"
        ariaLabelledBy="choose-title" closeAriaLabel="Schließen">
        <div slot="header"><h2 id="choose-title">Monatsstand wählen</h2></div>
        <div slot="body">
          <p style="margin: 0; color: var(--color-text-secondary); line-height: 1.5;">September 2026 · Fassung 1</p>
        </div>
        <div slot="footer" style="display: flex; flex-direction: column; gap: 8px; width: 100%;">
          <lc-button variant="primary" size="lg" [fullWidth]="true" (click)="chooseOpen = false">Übernehmen</lc-button>
          <lc-button variant="outline" size="lg" [fullWidth]="true" (click)="chooseOpen = false">Abbrechen</lc-button>
        </div>
      </lc-modal>`,
  }),
};

/** 3.53 (request 074, finance-intelligence benutzer-2026-12-04 row 1): the focus starts on „Abbrechen“. */
export const InitialFocus: Story = {
  name: 'Initial Focus',
  parameters: {
    docs: {
      description: {
        story:
          '3.53 (request 074, finance-intelligence benutzer-2026-12-04 row 1): `initialFocus="[data-autofocus]"` names the element that gets the focus when the dialog opens, instead of the first focusable one (the ×). Here it is the „Abbrechen“ `<lc-button>` (marked `data-autofocus`); the host hands the focus to its `<button>`. A selector is matched inside the dialog at every opening; an element works too. If nothing matches, or the element can\'t take focus, the × gets it as before. `returnFocusTo` still returns the focus to the trigger on close. The story opens the dialog with the keyboard (in the story view).',
      },
      story: { inline: false, height: '360px' },
    },
  },
  render: () => ({
    props: { open: false, trigger: null },
    template: `
      <div lang="de">
        <lc-button variant="outline" (click)="trigger = $any($event.currentTarget); open = true">Zugriff entziehen</lc-button>
      </div>
      <lc-modal lang="de" [open]="open" (openChange)="open = $event" size="sm" initialFocus="[data-autofocus]" [returnFocusTo]="trigger"
        ariaLabelledBy="revoke-title" closeAriaLabel="Schließen">
        <div slot="header"><h2 id="revoke-title">Zugriff entziehen?</h2></div>
        <div slot="body">
          <p style="margin: 0; color: var(--color-text-secondary); line-height: 1.5;">Jana Berger verliert den Zugriff auf den Teilbaum „Kostenstellen Nord“.</p>
        </div>
        <div slot="footer" style="display: flex; gap: 8px; justify-content: flex-end;">
          <lc-button data-autofocus variant="ghost" (click)="open = false">Abbrechen</lc-button>
          <lc-button variant="danger" (click)="open = false">Entziehen</lc-button>
        </div>
      </lc-modal>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 100));
    canvasElement.querySelector<HTMLButtonElement>('lc-button button')?.focus();
    await userEvent.keyboard('{Enter}');
    await new Promise((resolve) => setTimeout(resolve, 300));
  },
};

const TOOL_CHAT_DE: ChatMessage[] = [
  { id: 'u1', role: 'user', content: 'Welche Verträge laufen im Januar aus?', name: 'Jana Berger', timestamp: new Date(2026, 11, 4, 9, 15) },
  { id: 'a1', role: 'agent', content: 'Zwei: die Hausratversicherung (31.01.) und der Stromvertrag (15.01.). Beide verlängern sich um 12 Monate, wenn du nicht kündigst.', name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 16) },
];

/** 3.63 (request 087, fragen-2026-12-15 row 18): a sheet that is a chat, edge to edge. */
export const SheetWithChatDe: Story = {
  name: 'Sheet With Chat DE',
  parameters: {
    docs: {
      description: {
        story:
          '3.63 (request 087, fragen-2026-12-15 row 18, AC-35, AC-36): `placement="sheet"` with `bodyPadding="none"` and `surface="plain"`: the chat (no border, no own header) fills the body edge to edge on `--color-surface`, without a gradient frame. Its `--lc-chat-messages-pad-inline` and `--lc-chat-input-area-pad` take `var(--lc-density-padding-md)`, the head\'s inline edge, so head, messages and composer share one edge. The footer, the 90 dvh limit, the focus trap and the return focus are as before.',
      },
    },
  },
  args: { open: true, size: 'md', placement: 'sheet', bodyPadding: 'none', surface: 'plain' },
  render: (args) => ({
    props: { ...args, isOpen: args.open, messages: TOOL_CHAT_DE },
    moduleMetadata: { imports: [ModalComponent, ChatComponent] },
    template: `
      <lc-button variant="primary" (click)="isOpen = true">Fragen öffnen</lc-button>
      <lc-modal lang="de" [open]="isOpen" (openChange)="isOpen = $event" [size]="size" [placement]="placement"
        [bodyPadding]="bodyPadding" [surface]="surface" ariaLabelledBy="chat-sheet-title" closeAriaLabel="Schließen">
        <div slot="header"><h2 id="chat-sheet-title">Fragen</h2></div>
        <div slot="body" style="display: flex; flex-direction: column; min-height: 0; flex: 1 1 auto;">
          <lc-chat [messages]="messages" [showHeader]="false" [bordered]="false" placeholder="Frage eingeben …" inputLabel="Frage"
            sendAriaLabel="Senden" regionLabel="Nachrichtenverlauf"
            style="display: block; height: 50dvh; --lc-chat-messages-pad-inline: var(--lc-density-padding-md, var(--spacing-6)); --lc-chat-input-area-pad: 12px var(--lc-density-padding-md, var(--spacing-6));"></lc-chat>
        </div>
      </lc-modal>`,
  }),
};
