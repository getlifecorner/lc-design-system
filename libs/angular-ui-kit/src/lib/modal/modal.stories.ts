import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { userEvent, waitFor } from 'storybook/test';
import { ModalComponent } from './modal.component';
import { ButtonComponent } from '../button/button.component';
import { ChatComponent, type ChatMessage } from '../chat/chat.component';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { DescriptionListComponent } from '../description-list/description-list.component';
import { PopoverComponent } from '../popover/popover.component';
import { ToastOutletComponent } from '../toast/toast-outlet.component';
import { ToastService } from '../toast/toast.service';

/** Story helper: saves a draft and says so with a toast, the way a page calls it. */
@Component({
  selector: 'lc-story-draft-button',
  standalone: true,
  imports: [ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-button variant="ghost" (clicked)="save()">Entwurf speichern</lc-button>`,
})
class StoryDraftButtonComponent {
  private readonly toasts = inject(ToastService);

  protected save(): void {
    this.toasts.show({ message: 'Entwurf gespeichert.', tone: 'success', duration: 0 });
  }
}

const meta: Meta<ModalComponent> = {
  title: 'Feedback/Modal',
  component: ModalComponent,
  parameters: {
    docs: {
      description: {
        component: `
The Modal component displays content in a focused overlay dialog.

Use it for a focused decision that interrupts: a form in the centre, or a sheet on phones. For a panel beside the page, use \`lc-drawer\`.
Use it for forms and other interactions that need the user's full attention. For a yes-or-no confirmation use \`lc-confirm-dialog\`, which is built for it.

**Key Features:**
- 5 sizes (sm, md, lg, xl, full)
- Header, body, and footer slots. Buttons that stay side by side on a phone go into one element with
  \`slot="footer"\`, \`display: flex\` and \`flex-wrap: wrap\`, so they still fit at a large text size.
- Backdrop click to close
- Keyboard escape support
- Focus trapping for accessibility
- Since 3.3: \`placement="auto"\` — a bottom sheet below 640 px (full width, top corners rounded,
  clear of the safe area, at most 90 dvh), centred above; \`placement="sheet"\` always a sheet.
  Header and footer stay visible while the body scrolls; the close button is a 44 px target.
- Since 3.34: \`returnFocusTo\` names the element that gets the focus back after the dialog closed (the trigger),
  on every close path; WebKit does not focus a tapped button, so without it the focus falls to \`body\`.
- Since 3.44: \`placement="top"\` anchors the dialog at \`--lc-modal-top-offset\` (default \`10dvh\`), so a palette
  whose results grow keeps its top edge. Escape and Enter/Space on the × are marked handled
  (\`preventDefault\`): page listeners can tell, and the keys never reach a form behind the dialog.
- Since 3.53: \`initialFocus\` (an element or a selector inside the dialog) gets the focus at open instead of the ×,
  e.g. „Abbrechen“ in a confirmation (see *Initial Focus*).
- Since 4.1: the dialog stands in the browser's top layer, above every \`z-index\` of the page and wherever it was opened
  (see *Over a Sticky Column*); the last dialog lies on top, and panels and toasts that open meanwhile lie above it.
- Since 4.1: \`[showDividers]="false"\` leaves out the lines under the head and above the footer, for a short question or
  a small form; \`--lc-modal-title-font-size\` on \`lc-modal\` sets the size of the title (see *Small Without Dividers*).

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
      description: 'Width preset: `sm` 400 px, `md` 600 px, `lg` 800 px, `xl` 1200 px (at most 90 % of the viewport width), `full` the whole screen.',
      table: { defaultValue: { summary: 'md' } },
    },
    open: { control: 'boolean', description: 'Controls visibility', table: { defaultValue: { summary: 'false' } } },
    placement: {
      control: 'inline-radio',
      options: ['center', 'auto', 'sheet', 'top'],
      description:
        'Since 3.3: `center` (since 3.2); `auto` — a bottom sheet below 640 px viewport width, centred above; `sheet` — always a bottom sheet. The sheet spans the width, rounds its top corners, keeps clear of `env(safe-area-inset-bottom)` and is at most 90 dvh high. Since 3.44: `top` — anchored at `--lc-modal-top-offset` (default `10dvh`, at least safe area + 16 px) and centred horizontally; it grows downward only and the body scrolls 16 px above the bottom edge. `full` size ignores it.',
      table: { defaultValue: { summary: 'center' } },
    },
    bodyPadding: {
      control: 'inline-radio',
      options: ['default', 'none'],
      description:
        "`'none'` removes the body's padding in every placement (the gap between body children stays), so a chat or a list fills the body edge to edge. `'default'`: `--lc-card-padding`.",
      table: { defaultValue: { summary: "'default'" } },
    },
    showDividers: {
      control: 'boolean',
      description:
        'Since 4.1: draws the lines under the head and above the footer. Without them a short question or a small form reads as one piece, and title and buttons stand closer to the text. Keep them where the body scrolls.',
      table: { defaultValue: { summary: 'true' } },
    },
    returnFocusTo: {
      control: false,
      description:
        'Since 3.34: the element that gets the focus back after the dialog closed, instead of the one that had it at open. Set it to the trigger: WebKit (Safari, every iOS browser) does not focus a tapped button, so the captured element is `body`. Applied after the render that removes the dialog, on every close (×, Escape, backdrop, `open` false). An `<lc-button>` host hands the focus to its `<button>`. Ignored when the element is gone; `null` keeps the 3.33 behaviour.',
      table: { defaultValue: { summary: 'null' } },
    },
    initialFocus: {
      control: false,
      description:
        'Since 3.53: the element that gets the focus when the dialog opens, instead of the first focusable one (the ×): an element inside the dialog, or a CSS selector matched inside it (`[data-autofocus]`). An `<lc-button>` host hands it to its `<button>`. Read at every opening; ignored when nothing matches or it can\'t take focus. `null`: as before.',
      table: { defaultValue: { summary: 'null' } },
    },
    // The hook, documented here (it is CSS, not an input).
    '--lc-modal-title-font-size': {
      control: false,
      description: 'CSS hook on `lc-modal` (since 4.1): size of the title.',
      table: { category: 'CSS hooks', defaultValue: { summary: 'var(--lc-font-size-lg), 18px' } },
    },
  } as Meta<ModalComponent>['argTypes'],
};

export default meta;
type Story = StoryObj<ModalComponent>;

export const Default: Story = {
  args: { open: false, size: 'md' },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template: `
      <lc-button variant="primary" (click)="isOpen = true">Open Modal</lc-button>
      <lc-modal [open]="isOpen" (openChange)="isOpen = $event" [size]="size" ariaLabelledBy="confirm-title">
        <div slot="header"><h2 id="confirm-title">Confirm Action</h2></div>
        <div slot="body">
          <p style="margin: 0; color: var(--lc-ink-2); line-height: 1.5;">
            Are you sure you want to proceed? This action will update your billing settings and cannot be undone.
          </p>
        </div>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;">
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
      <lc-modal [open]="isOpen" (openChange)="isOpen = $event" [size]="size" ariaLabelledBy="delete-item-title">
        <div slot="header"><h2 id="delete-item-title">Delete Item?</h2></div>
        <div slot="body">
          <p style="margin: 0; color: var(--lc-ink-2);">This item will be permanently removed.</p>
        </div>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;">
          <lc-button variant="ghost" size="sm" (click)="isOpen = false">Keep</lc-button>
          <lc-button tone="danger" size="sm" (click)="isOpen = false">Delete</lc-button>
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
      <lc-modal [open]="isOpen" (openChange)="isOpen = $event" [size]="size" ariaLabelledBy="edit-profile-title">
        <div slot="header"><h2 id="edit-profile-title">Edit Profile</h2></div>
        <div slot="body">
          <div style="display: flex; flex-direction: column; gap: 16px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
              <lc-input label="First Name" value="Clara"></lc-input>
              <lc-input label="Last Name" value="Bennett"></lc-input>
            </div>
            <lc-input label="Email" type="email" value="clara.bennett@example.com" iconStart="envelope"></lc-input>
            <lc-input label="Job Title" value="Gardener"></lc-input>
          </div>
        </div>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;">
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
      <lc-button tone="danger" (click)="isOpen = true">Delete Account...</lc-button>
      <lc-modal [open]="isOpen" (openChange)="isOpen = $event" [size]="size" ariaLabelledBy="delete-account-title">
        <div slot="header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <lc-icon name="exclamation-triangle" size="md" color="var(--lc-tone-danger)" [decorative]="true"></lc-icon>
            <h2 id="delete-account-title" style="color: var(--lc-tone-danger);">Delete Account</h2>
          </div>
        </div>
        <div slot="body">
          <p style="margin: 0 0 12px; color: var(--lc-ink-2); line-height: 1.5;">
            This will permanently delete your account and all associated data including:
          </p>
          <ul style="margin: 0; padding-left: 20px; color: var(--lc-ink-2); font-size: 14px; line-height: 1.8;">
            <li>All projects and tasks</li>
            <li>Team memberships</li>
            <li>Billing history</li>
          </ul>
        </div>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;">
          <lc-button variant="outline" (click)="isOpen = false">Cancel</lc-button>
          <lc-button tone="danger" (click)="isOpen = false">Delete Forever</lc-button>
        </div>
      </lc-modal>`,
  }),
};

/**
 * Since 3.3: a bottom sheet on phones, centred from 640 px. With a long body
 * the header and the footer stay in place while the body scrolls.
 */
export const BottomSheetOnPhones: Story = {
  name: 'Bottom sheet on phones (since 3.3)',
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
            <p style="margin: 0; color: var(--lc-ink-2); line-height: 1.5;">
              Zeile {{ line }}: Danach meldest du dich auf diesem Gerät mit einem anderen Passkey an.
            </p>
          }
        </div>
        <div slot="footer" style="display: flex; flex-direction: column; gap: 8px; width: 100%;">
          <lc-button tone="danger" size="lg" [fullWidth]="true" (click)="isOpen = false">Entfernen</lc-button>
          <lc-button variant="outline" size="lg" [fullWidth]="true" (click)="isOpen = false">Abbrechen</lc-button>
        </div>
      </lc-modal>`,
  }),
};

/**
 * Since 3.44: a command palette anchored at the top. "Add results" grows the
 * body; the top edge stays where it is and the bottom moves down until the body
 * scrolls 16 px above the viewport edge.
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
              <li style="padding: 8px 12px; border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-badge); color: var(--lc-ink);">{{ r }}</li>
            }
          </ul>
        </div>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;">
          <lc-button variant="outline" (click)="results = results.concat(more)">Add results</lc-button>
          <lc-button variant="primary" (click)="isOpen = false">Close</lc-button>
        </div>
      </lc-modal>`,
  }),
};

/**
 * Since 3.34: the focus goes back to the trigger, also in WebKit, where a tap
 * doesn't focus a button.
 */
export const ReturnFocusTo: Story = {
  name: 'Focus return (since 3.34)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.34: each trigger is passed as `returnFocusTo`, so after Schließen, Escape, the backdrop, „Abbrechen“, „Speichern“ or „Übernehmen“ the focus is on the trigger\'s button again. Without it, a WebKit tap leaves `body` focused at open, and the focus falls to `body` on close. The trigger is the `<lc-button>` host (`$event.currentTarget` of its click); the modal hands the focus to the `<button>` inside it. „Fassung umbenennen“ opens a centred dialog, „Monatsstand wählen“ a bottom sheet below 640 px (`placement="auto"`).',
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
          <p style="margin: 0; color: var(--lc-ink-2); line-height: 1.5;">August 2026 · Fassung 1</p>
        </div>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;">
          <lc-button variant="ghost" (click)="renameOpen = false">Abbrechen</lc-button>
          <lc-button variant="primary" (click)="renameOpen = false">Speichern</lc-button>
        </div>
      </lc-modal>
      <lc-modal lang="de" [open]="chooseOpen" (openChange)="chooseOpen = $event" placement="auto" [returnFocusTo]="chooseTrigger"
        ariaLabelledBy="choose-title" closeAriaLabel="Schließen">
        <div slot="header"><h2 id="choose-title">Monatsstand wählen</h2></div>
        <div slot="body">
          <p style="margin: 0; color: var(--lc-ink-2); line-height: 1.5;">September 2026 · Fassung 1</p>
        </div>
        <div slot="footer" style="display: flex; flex-direction: column; gap: 8px; width: 100%;">
          <lc-button variant="primary" size="lg" [fullWidth]="true" (click)="chooseOpen = false">Übernehmen</lc-button>
          <lc-button variant="outline" size="lg" [fullWidth]="true" (click)="chooseOpen = false">Abbrechen</lc-button>
        </div>
      </lc-modal>`,
  }),
};

/** Since 3.53: the focus starts on „Abbrechen“. */
export const InitialFocus: Story = {
  name: 'Initial Focus',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.53: `initialFocus="[data-autofocus]"` names the element that gets the focus when the dialog opens, instead of the first focusable one (the ×). Here it is the „Abbrechen“ `<lc-button>` (marked `data-autofocus`); the host hands the focus to its `<button>`. A selector is matched inside the dialog at every opening; an element works too. If nothing matches, or the element can\'t take focus, the × gets it as before. `returnFocusTo` still returns the focus to the trigger on close. The story opens the dialog with the keyboard (in the story view).',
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
          <p style="margin: 0; color: var(--lc-ink-2); line-height: 1.5;">Marlene Lindqvist verliert den Zugriff auf den Teilbaum „Kostenstellen Nord“.</p>
        </div>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;">
          <lc-button data-autofocus variant="ghost" (click)="open = false">Abbrechen</lc-button>
          <lc-button tone="danger" (click)="open = false">Entziehen</lc-button>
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
  { id: 'u1', role: 'user', content: 'Welche Verträge laufen im Januar aus?', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 4, 9, 15) },
  { id: 'a1', role: 'agent', content: 'Zwei: der Maschinenwartungsvertrag (31.01.) und der Pflegevertrag (15.01.). Beide verlängern sich um 12 Monate, wenn ihr nicht kündigt.', name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 16) },
];

/** Since 3.63: a sheet that is a chat, edge to edge. */
export const SheetWithChatDe: Story = {
  name: 'Sheet With Chat DE',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          '`placement="sheet"` with `bodyPadding="none"`: the chat (no border, no own header) fills the body edge to edge on `--lc-surface`. Its `--lc-chat-messages-padding-inline` and `--lc-chat-input-area-padding` take `var(--lc-card-padding)`, the head\'s inline edge, so head, messages and composer share one edge. The footer, the 90 dvh limit, the focus trap and the return focus are as before.',
      },
    },
  },
  args: { open: true, size: 'md', placement: 'sheet', bodyPadding: 'none' },
  render: (args) => ({
    props: { ...args, isOpen: args.open, messages: TOOL_CHAT_DE },
    moduleMetadata: { imports: [ModalComponent, ChatComponent] },
    template: `
      <lc-button variant="primary" (click)="isOpen = true">Fragen öffnen</lc-button>
      <lc-modal lang="de" [open]="isOpen" (openChange)="isOpen = $event" [size]="size" [placement]="placement"
        [bodyPadding]="bodyPadding" ariaLabelledBy="chat-sheet-title" closeAriaLabel="Schließen">
        <div slot="header"><h2 id="chat-sheet-title">Fragen</h2></div>
        <div slot="body" style="display: flex; flex-direction: column; min-height: 0; flex: 1 1 auto;">
          <lc-chat [messages]="messages" [showHeader]="false" placeholder="Frage eingeben …" inputLabel="Frage"
            sendAriaLabel="Senden" regionLabel="Nachrichtenverlauf"
            style="display: block; height: 50dvh; --lc-chat-messages-padding-inline: var(--lc-card-padding); --lc-chat-input-area-padding: 12px var(--lc-card-padding);"></lc-chat>
        </div>
      </lc-modal>`,
  }),
};

/** The task list beside the sticky column. */
const TASKS = [
  { id: 'roof-load', label: 'Have the roof load checked', subtitle: 'Morgenbucht roof garden', metadata: 'Jonas Weber' },
  { id: 'planting', label: 'Agree the planting plan', subtitle: 'Morgenbucht roof garden', metadata: 'Aylin Demir' },
  { id: 'beds', label: 'Order the raised beds', subtitle: 'Morgenbucht roof garden', metadata: 'Ben Ito' },
  { id: 'lighting', label: 'Choose the lighting', subtitle: 'Morgenbucht roof garden', metadata: 'Ben Ito' },
  { id: 'survey', label: 'Survey the courtyard', subtitle: 'Ostkai courtyard', metadata: 'Aylin Demir' },
  { id: 'irrigation', label: 'Plan the irrigation', subtitle: 'Ostkai courtyard', metadata: 'Emil Sandoval' },
  { id: 'invoice', label: 'Send the interim invoice', subtitle: 'Ostkai courtyard', metadata: 'Nora Castellan' },
  { id: 'substrate', label: 'Have the substrate delivered', subtitle: 'Halmgrund green roof', metadata: 'Jonas Weber' },
  { id: 'crane', label: 'Book the crane for Monday', subtitle: 'Halmgrund green roof', metadata: 'Jonas Weber' },
  { id: 'waterproofing', label: 'Sign off the waterproofing', subtitle: 'Halmgrund green roof', metadata: 'Emil Sandoval' },
];

/** Since 4.1: a dialog that was opened from a sticky column covers what stands beside it. */
export const OverAStickyColumn: Story = {
  name: 'Over a Sticky Column',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: „New task“ and its dialog stand in a column with `position: sticky; z-index: 0`, and the list beside it has `z-index: 1`. Such a column is a stacking context: up to 4.0 the list covered the dialog and its backdrop, whatever `z-index` they had. In the browser\'s top layer both lie above the page.',
      },
      story: { inline: false, height: '560px' },
    },
  },
  render: () => ({
    props: { open: false, trigger: null, tasks: TASKS },
    template: `
      <div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--lc-gap); padding: var(--lc-card-padding);">
        <div style="position: sticky; top: var(--lc-card-padding); z-index: 0; flex: 0 1 220px; display: grid; justify-items: start; gap: var(--lc-gap-sm);">
          <h2 style="margin: 0; font-size: 20px; line-height: 1.3; color: var(--lc-ink);">November 2026</h2>
          <p style="margin: 0; color: var(--lc-ink-2);">10 tasks in three projects</p>
          <lc-button variant="primary" (click)="trigger = $any($event.currentTarget); open = true">New task</lc-button>
          <lc-modal [open]="open" (openChange)="open = $event" size="sm" [returnFocusTo]="trigger" ariaLabelledBy="new-task-title">
            <div slot="header"><h2 id="new-task-title">New task</h2></div>
            <div slot="body"><lc-input label="Title" placeholder="What has to be done?"></lc-input></div>
            <div slot="footer" style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;">
              <lc-button variant="ghost" (click)="open = false">Cancel</lc-button>
              <lc-button variant="primary" (click)="open = false">Create</lc-button>
            </div>
          </lc-modal>
        </div>
        <div style="position: relative; z-index: 1; flex: 1 1 480px; min-width: 0;">
          <lc-card title="Tasks"><lc-list [items]="tasks" [showDividers]="true" /></lc-card>
        </div>
      </div>`,
  }),
};

/** Since 4.1: a dialog opened from a drawer lies above it, and a confirmation above both. */
export const DialogOverDialog: Story = {
  name: 'Dialog Over Dialog',
  decorators: [moduleMetadata({ imports: [ConfirmDialogComponent, DescriptionListComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: „Vehicle lease“ opens a drawer, „Edit the contract“ in it a dialog, and „Cancel“ in that a confirmation. The last one opened lies on top (up to 4.0 a drawer covered a dialog, `z-index` 1100 against 1000). Escape and the backdrop close only the one on top, and each gives the focus back to its button.',
      },
      story: { inline: false, height: '560px' },
    },
  },
  render: () => ({
    props: {
      contractOpen: false,
      editOpen: false,
      discardOpen: false,
      contractTrigger: null,
      editTrigger: null,
      discardTrigger: null,
      contract: [
        { term: 'Cost centre', value: '4714 Yard and vehicles' },
        { term: 'Term', value: '1 Jul 2024 to 30 Jun 2028' },
        { term: 'Notice by', value: '31 Dec 2027' },
      ],
    },
    template: `
      <lc-button variant="outline" (click)="contractTrigger = $any($event.currentTarget); contractOpen = true">Vehicle lease</lc-button>
      <lc-drawer [open]="contractOpen" (closed)="contractOpen = false" title="Vehicle lease" [returnFocusTo]="contractTrigger">
        <lc-description-list [items]="contract"></lc-description-list>
        <lc-button variant="outline" (click)="editTrigger = $any($event.currentTarget); editOpen = true">Edit the contract</lc-button>
      </lc-drawer>
      <lc-modal [open]="editOpen" (openChange)="editOpen = $event" [returnFocusTo]="editTrigger" ariaLabelledBy="edit-contract-title">
        <div slot="header"><h2 id="edit-contract-title">Edit the contract</h2></div>
        <div slot="body"><lc-input label="Notice by" value="31 Dec 2027"></lc-input></div>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;">
          <lc-button variant="ghost" (click)="discardTrigger = $any($event.currentTarget); discardOpen = true">Cancel</lc-button>
          <lc-button variant="primary" (click)="editOpen = false">Save</lc-button>
        </div>
      </lc-modal>
      <lc-confirm-dialog
        [open]="discardOpen"
        tone="danger"
        title="Discard the changes?"
        message="The contract stays as it was."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        [returnFocusTo]="discardTrigger"
        (confirmed)="discardOpen = false; editOpen = false"
        (cancelled)="discardOpen = false"
      />`,
  }),
};

/** Since 4.1: what opens inside a dialog, and a toast that comes meanwhile, lies above it. */
export const PanelsInADialogDe: Story = {
  name: 'Panels in a Dialog DE',
  decorators: [moduleMetadata({ imports: [PopoverComponent, StoryDraftButtonComponent, ToastOutletComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: the panels of „Vorlage“, „Zufahrt“, „Projekt“ and „Liefertag“ and the tooltip of „Lieferschein“ open above the dialog, at their button or field as on the page, and Escape closes the panel before the dialog. „Entwurf speichern“ shows a toast: it lies above dialog and backdrop, and its × works.',
      },
      story: { inline: false, height: '640px' },
    },
  },
  render: () => ({
    props: {
      open: false,
      menuOpen: false,
      trigger: null,
      day: new Date(2026, 10, 24),
      projects: [
        { value: 'morgenbucht', label: 'Dachgarten Morgenbucht' },
        { value: 'ostkai', label: 'Innenhof Ostkai' },
        { value: 'halmgrund', label: 'Gründach Halmgrund' },
      ],
      templates: [
        { id: 'substrate', label: 'Substrat' },
        { id: 'beds', label: 'Hochbeete' },
        { id: 'lights', label: 'Leuchten' },
      ],
    },
    template: `
      <div lang="de">
        <lc-button variant="primary" (click)="trigger = $any($event.currentTarget); open = true">Lieferung planen</lc-button>
      </div>
      <lc-modal lang="de" [open]="open" (openChange)="open = $event" [returnFocusTo]="trigger" ariaLabelledBy="delivery-title" closeAriaLabel="Schließen">
        <div slot="header"><h2 id="delivery-title">Lieferung planen</h2></div>
        <div slot="body" style="display: grid; gap: var(--lc-gap);">
          <div style="display: flex; flex-wrap: wrap; gap: var(--lc-gap-sm);">
            <lc-menu position="bottom-left" [items]="templates" [open]="menuOpen" (itemClick)="menuOpen = false" (closed)="menuOpen = false">
              <lc-button trigger variant="outline" (clicked)="menuOpen = !menuOpen">Vorlage<lc-icon slot="icon-after" name="chevron-down" size="sm" [decorative]="true" /></lc-button>
            </lc-menu>
            <lc-popover>
              <lc-button popover-trigger variant="outline">Zufahrt</lc-button>
              <p popover-content style="width: 14rem; margin: 0; font-size: 14px; line-height: 20px; color: var(--lc-ink);">Der Kran steht von 9:00 bis 10:30 vor dem Tor.</p>
            </lc-popover>
            <lc-button variant="outline" lcTooltip="Öffnet den Lieferschein als PDF">Lieferschein</lc-button>
          </div>
          <lc-select label="Projekt" placeholder="Projekt wählen" clearAriaLabel="Auswahl löschen" [options]="projects"></lc-select>
          <lc-datepicker label="Liefertag" locale="de-DE" placeholder="Datum wählen" clearAriaLabel="Datum löschen" dialogAriaLabel="Datum wählen"
            todayLabel="Heute" selectedAriaLabel="ausgewählt" previousMonthAriaLabel="Vorheriger Monat" nextMonthAriaLabel="Nächster Monat" [value]="day"></lc-datepicker>
        </div>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;">
          <lc-story-draft-button />
          <lc-button variant="primary" (click)="open = false">Planen</lc-button>
        </div>
      </lc-modal>
      <lc-toast-outlet closeAriaLabel="Benachrichtigung schließen" />`,
  }),
};

/** Since 4.2: a panel that the scrolling body would cut opens above it. */
export const PanelsAtTheLastRowDe: Story = {
  name: 'Panels at the Last Row DE',
  decorators: [moduleMetadata({ imports: [DescriptionListComponent, PopoverComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: „Zufahrt“ (`lc-popover`) and „Vorlage“ (`lc-menu`) stand in the last row of a body that scrolls. The body would cut their panels at its lower edge, so they open above it, at the same place, and follow their button when the body scrolls. When the button has scrolled out of view, the panel closes. Escape closes the panel before the dialog. Nothing has to be set. The story opens „Zufahrt“ at load.',
      },
      story: { inline: false, height: '467px' },
    },
  },
  render: () => ({
    props: {
      open: false,
      menuOpen: false,
      trigger: null,
      delivery: [
        { label: 'Substrat', value: '40 Säcke' },
        { label: 'Hochbeete', value: '6 Stück' },
        { label: 'Leuchten', value: '12 Stück' },
        { label: 'Kies', value: '1,5 t' },
        { label: 'Vlies', value: '80 m²' },
        { label: 'Stauden', value: '240 Stück' },
        { label: 'Gräser', value: '96 Stück' },
        { label: 'Regentonnen', value: '3 Stück' },
        { label: 'Schläuche', value: '4 × 25 m' },
        { label: 'Bänke', value: '5 Stück' },
        { label: 'Rankgitter', value: '8 Stück' },
        { label: 'Kantensteine', value: '36 m' },
        { label: 'Rindenmulch', value: '2 m³' },
        { label: 'Werkzeugkisten', value: '2 Stück' },
        { label: 'Wassertank', value: '1 Stück' },
        { label: 'Schubkarren', value: '3 Stück' },
      ],
      templates: [
        { id: 'substrate', label: 'Substrat' },
        { id: 'beds', label: 'Hochbeete' },
        { id: 'lights', label: 'Leuchten' },
      ],
    },
    template: `
      <div lang="de">
        <lc-button variant="primary" (click)="trigger = $any($event.currentTarget); open = true">Lieferung prüfen</lc-button>
      </div>
      <lc-modal lang="de" [open]="open" (openChange)="open = $event" [returnFocusTo]="trigger" ariaLabelledBy="check-title" closeAriaLabel="Schließen">
        <div slot="header"><h2 id="check-title">Lieferung prüfen</h2></div>
        <div slot="body" style="display: grid; gap: var(--lc-gap);">
          <lc-description-list [items]="delivery"></lc-description-list>
          <div style="display: flex; flex-wrap: wrap; gap: var(--lc-gap-sm);">
            <lc-popover>
              <lc-button popover-trigger variant="outline">Zufahrt</lc-button>
              <p popover-content style="width: 14rem; max-width: 100%; margin: 0; font-size: var(--lc-text-sm); line-height: 1.45; color: var(--lc-ink);">Der Kran steht von 9:00 bis 10:30 vor dem Tor.</p>
            </lc-popover>
            <lc-menu position="bottom-left" [items]="templates" [open]="menuOpen" (itemClick)="menuOpen = false" (closed)="menuOpen = false">
              <lc-button trigger variant="outline" (clicked)="menuOpen = !menuOpen">Vorlage<lc-icon slot="icon-after" name="chevron-down" size="sm" [decorative]="true" /></lc-button>
            </lc-menu>
          </div>
        </div>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;">
          <lc-button variant="primary" (click)="open = false">Fertig</lc-button>
        </div>
      </lc-modal>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const button = (text: string): HTMLButtonElement => {
      const found = Array.from(canvasElement.querySelectorAll('button')).find((b) => b.textContent?.trim() === text);
      if (!found) throw new Error(`No button "${text}"`);
      return found;
    };
    await userEvent.click(button('Lieferung prüfen'));
    const access = await waitFor(() => button('Zufahrt'));
    access.scrollIntoView({ block: 'end' });
    await userEvent.click(access);
  },
};

/** Since 4.1: a small form and a short question without the lines. */
export const SmallWithoutDividers: Story = {
  name: 'Small Without Dividers',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `[showDividers]="false"` leaves out the lines under the head and above the footer, and title and buttons stand closer to the text, so a small form or a short question reads as one piece. Keep the lines where the body scrolls. „Archive the project?“ also sets `--lc-modal-title-font-size: var(--lc-heading)`: its title is as large as the title of a card instead of 18px.',
      },
      story: { inline: false, height: '360px' },
    },
  },
  render: () => ({
    props: { renameOpen: true, archiveOpen: false, renameTrigger: null, archiveTrigger: null },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: var(--lc-gap-sm);">
        <lc-button variant="outline" (click)="renameTrigger = $any($event.currentTarget); renameOpen = true">Rename project</lc-button>
        <lc-button variant="outline" (click)="archiveTrigger = $any($event.currentTarget); archiveOpen = true">Archive project</lc-button>
      </div>
      <lc-modal size="sm" [showDividers]="false" initialFocus="input" ariaLabelledBy="rename-project-title"
        [open]="renameOpen" (openChange)="renameOpen = $event" [returnFocusTo]="renameTrigger">
        <h2 slot="header" id="rename-project-title">Rename project</h2>
        <lc-input slot="body" label="Name" value="Morgenbucht roof garden"></lc-input>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: var(--lc-gap-sm); justify-content: flex-end;">
          <lc-button variant="outline" (click)="renameOpen = false">Cancel</lc-button>
          <lc-button variant="primary" (click)="renameOpen = false">Save</lc-button>
        </div>
      </lc-modal>
      <lc-modal size="sm" [showDividers]="false" style="--lc-modal-title-font-size: var(--lc-heading)" ariaLabelledBy="archive-project-title"
        [open]="archiveOpen" (openChange)="archiveOpen = $event" [returnFocusTo]="archiveTrigger">
        <h2 slot="header" id="archive-project-title">Archive the project?</h2>
        <p slot="body" style="margin: 0; line-height: 1.5; color: var(--lc-ink-2);">Morgenbucht roof garden moves to the archive. You can bring it back at any time.</p>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: var(--lc-gap-sm); justify-content: flex-end;">
          <lc-button variant="outline" (click)="archiveOpen = false">Cancel</lc-button>
          <lc-button variant="primary" (click)="archiveOpen = false">Archive</lc-button>
        </div>
      </lc-modal>`,
  }),
};

/** The same in German. */
export const SmallWithoutDividersDe: Story = {
  name: 'Small Without Dividers DE',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '*Small Without Dividers* in German: „Projekt umbenennen“ is the small form, „Projekt archivieren?“ the short question with the smaller title.',
      },
      story: { inline: false, height: '360px' },
    },
  },
  render: () => ({
    props: { renameOpen: true, archiveOpen: false, renameTrigger: null, archiveTrigger: null },
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; gap: var(--lc-gap-sm);">
        <lc-button variant="outline" (click)="renameTrigger = $any($event.currentTarget); renameOpen = true">Projekt umbenennen</lc-button>
        <lc-button variant="outline" (click)="archiveTrigger = $any($event.currentTarget); archiveOpen = true">Projekt archivieren</lc-button>
      </div>
      <lc-modal lang="de" size="sm" [showDividers]="false" initialFocus="input" ariaLabelledBy="rename-project-title" closeAriaLabel="Schließen"
        [open]="renameOpen" (openChange)="renameOpen = $event" [returnFocusTo]="renameTrigger">
        <h2 slot="header" id="rename-project-title">Projekt umbenennen</h2>
        <lc-input slot="body" label="Name" value="Dachgarten Morgenbucht"></lc-input>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: var(--lc-gap-sm); justify-content: flex-end;">
          <lc-button variant="outline" (click)="renameOpen = false">Abbrechen</lc-button>
          <lc-button variant="primary" (click)="renameOpen = false">Speichern</lc-button>
        </div>
      </lc-modal>
      <lc-modal lang="de" size="sm" [showDividers]="false" style="--lc-modal-title-font-size: var(--lc-heading)" ariaLabelledBy="archive-project-title"
        closeAriaLabel="Schließen" [open]="archiveOpen" (openChange)="archiveOpen = $event" [returnFocusTo]="archiveTrigger">
        <h2 slot="header" id="archive-project-title">Projekt archivieren?</h2>
        <p slot="body" style="margin: 0; line-height: 1.5; color: var(--lc-ink-2);">Dachgarten Morgenbucht liegt danach im Archiv. Du kannst es jederzeit zurückholen.</p>
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: var(--lc-gap-sm); justify-content: flex-end;">
          <lc-button variant="outline" (click)="archiveOpen = false">Abbrechen</lc-button>
          <lc-button variant="primary" (click)="archiveOpen = false">Archivieren</lc-button>
        </div>
      </lc-modal>`,
  }),
};
