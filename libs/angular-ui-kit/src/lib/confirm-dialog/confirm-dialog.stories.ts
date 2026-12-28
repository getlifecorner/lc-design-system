import type { Meta, StoryObj } from '@storybook/angular';
import { userEvent } from 'storybook/test';
import { ConfirmDialogComponent } from './confirm-dialog.component';

const meta: Meta<ConfirmDialogComponent> = {
  title: 'Feedback/Confirm Dialog',
  component: ConfirmDialogComponent,
  parameters: {
    docs: {
      description: {
        component: `
The ConfirmDialog provides a standardized confirmation pattern
built on top of \`<lc-modal>\`. The \`tone\` is \`primary\` (default), \`warning\` or \`danger\` (destructive); each has its own icon. A text the user must type can be required too.

Also available as an imperative service: \`ConfirmService.confirm()\`.

the dialog is named by its title; \`closeAriaLabel\` translates the close button;
\`[slot='preview']\` shows what the action affects; \`confirmLoading\` keeps the dialog open with a
busy confirm button; \`actionSize="lg"\` gives 44 px buttons (52 px roomy); \`placement="auto"\` makes it a
bottom sheet below 640 px.

\`returnFocusTo\` (and \`ConfirmOptions.returnFocusTo\`) gives the focus back to the trigger after
confirm, cancel, Escape and ×, also in WebKit, where a tap does not focus a button.

\`initialFocus\` (and \`ConfirmOptions.initialFocus\`) starts the focus on \`cancel\` or \`confirm\`
instead of the × (see *Initial Focus on Cancel (DE)*).

Since 4.2: \`[showDividers]="false"\` (and \`ConfirmOptions.showDividers\`) leaves out the lines of a short
question (see *Without Dividers*).
        `,
      },
      story: { inline: false, height: '120px' },
    },
  },
  argTypes: {
    tone: {
      control: 'select',
      options: ['primary', 'danger', 'warning'],
      description: 'What confirming does: colours the icon and the confirm button.',
      table: { defaultValue: { summary: 'primary' } },
    },
    closeAriaLabel: {
      control: 'text',
      description: 'Since 3.3: accessible name of the close button in the header.',
      table: { defaultValue: { summary: 'Close modal' } },
    },
    confirmLoading: {
      control: 'boolean',
      description: 'Since 3.3: spinner on the confirm button; a second confirm is ignored while the action runs.',
      table: { defaultValue: { summary: 'false' } },
    },
    actionSize: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'Since 3.3: size of both buttons — `sm` (32 px), `md` (36 px) or `lg` (44 px); on a touch device both are at least 44 px.',
      table: { defaultValue: { summary: 'md' } },
    },
    placement: {
      control: 'inline-radio',
      options: ['center', 'top', 'auto', 'sheet'],
      description: 'Since 3.3: passed to `lc-modal` — `auto` is a bottom sheet below 640 px, centred above. Since 3.44: `top` anchors the dialog near the top edge.',
      table: { defaultValue: { summary: 'center' } },
    },
    returnFocusTo: {
      control: false,
      description:
        'Since 3.34: passed to `lc-modal` — the element that gets the focus back after confirm, cancel, Escape and ×. Set it to the trigger (WebKit does not focus a tapped button). `ConfirmService.confirm()` takes the same option. `null` keeps the 3.33 behaviour.',
      table: { defaultValue: { summary: 'null' } },
    },
    initialFocus: {
      control: 'inline-radio',
      options: ['first', 'cancel', 'confirm'],
      description:
        'Since 3.53: where the focus starts at open. `first` = the first focusable element (the ×, as before), `cancel` = the cancel button, `confirm` = the confirm button (`first` while it is disabled, as with `requireText`). `ConfirmService.confirm()` takes the same option.',
      table: { defaultValue: { summary: "'first'" } },
    },
    showDividers: {
      control: 'boolean',
      description:
        'Since 4.2: draws the lines under the title and above the buttons (passed to `lc-modal`). `false` leaves them out, and title and buttons stand closer to the text. Keep them where a long preview scrolls. `ConfirmService.confirm()` takes the same option.',
      table: { defaultValue: { summary: 'true' } },
    },
  },
};

export default meta;
type Story = StoryObj<ConfirmDialogComponent>;

export const Default: Story = {
  args: { open: false, title: 'Confirm Action', message: 'Are you sure you want to proceed?', tone: 'primary' },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template: `
      <lc-button variant="primary" (click)="isOpen = true">Open Confirm</lc-button>
      <lc-confirm-dialog
        [open]="isOpen"
        [tone]="tone"
        [title]="title"
        [message]="message"
        (confirmed)="isOpen = false"
        (cancelled)="isOpen = false"
      />`,
  }),
};

export const Destructive: Story = {
  args: { open: false, title: 'Delete Project?', message: 'This will permanently delete the project and all associated data. This action cannot be undone.', tone: 'danger' },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template: `
      <lc-button tone="danger" (click)="isOpen = true">Delete Project...</lc-button>
      <lc-confirm-dialog
        [open]="isOpen"
        tone="danger"
        [title]="title"
        [message]="message"
        confirmLabel="Delete Forever"
        (confirmed)="isOpen = false"
        (cancelled)="isOpen = false"
      />`,
  }),
  parameters: {
    docs: { description: { story: 'Danger tone: a danger-coloured confirm button and a triangle icon.' } },
  },
};

export const Warning: Story = {
  args: { open: false, title: 'Unsaved Changes', message: 'You have unsaved changes. Leaving this page will discard them.', tone: 'warning' },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template: `
      <lc-button variant="outline" (click)="isOpen = true">Leave Page</lc-button>
      <lc-confirm-dialog
        [open]="isOpen"
        tone="warning"
        [title]="title"
        [message]="message"
        confirmLabel="Discard"
        cancelLabel="Stay"
        (confirmed)="isOpen = false"
        (cancelled)="isOpen = false"
      />`,
  }),
  parameters: {
    docs: { description: { story: 'Warning variant for potentially data-losing actions.' } },
  },
};

export const WithTextConfirmation: Story = {
  args: { open: false, title: 'Delete "my-project"?', message: 'This will permanently delete the project.', tone: 'danger' },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template: `
      <lc-button tone="danger" (click)="isOpen = true">Delete with confirmation...</lc-button>
      <lc-confirm-dialog
        [open]="isOpen"
        tone="danger"
        [title]="title"
        [message]="message"
        confirmLabel="Delete"
        [requireText]="{ prompt: 'Type the project name to confirm', expected: 'my-project' }"
        (confirmed)="isOpen = false"
        (cancelled)="isOpen = false"
      />`,
  }),
  parameters: {
    docs: { description: { story: 'Confirm stays disabled until the user types the exact project name.' } },
  },
};

/** Since 3.3: a preview of what is removed, large buttons, a sheet on phones, a busy confirm. */
export const RealUse: Story = {
  name: 'Preview, large buttons, loading (since 3.3)',
  args: {
    open: false,
    title: 'Passkey entfernen?',
    message: 'Du meldest dich danach mit einem anderen Passkey an.',
    tone: 'danger',
    closeAriaLabel: 'Schließen',
    actionSize: 'lg',
    placement: 'auto',
  },
  render: (args) => ({
    props: { ...args, isOpen: false, busy: false },
    template: `
      <lc-button variant="primary" (click)="isOpen = true; busy = false">Open Confirm</lc-button>
      <lc-confirm-dialog
        [open]="isOpen"
        [tone]="tone"
        [title]="title"
        [message]="message"
        [closeAriaLabel]="closeAriaLabel"
        [actionSize]="actionSize"
        [placement]="placement"
        [confirmLoading]="busy"
        confirmLabel="Entfernen"
        cancelLabel="Abbrechen"
        (confirmed)="busy = true"
        (cancelled)="isOpen = false"
      >
        <p slot="preview" style="margin: 0; font-weight: 600;">iPhone · Safari · zuletzt heute 20:05</p>
      </lc-confirm-dialog>`,
  }),
};

/**
 * Since 3.34: the focus goes back to the trigger after „Löschen“, „Abbrechen“,
 * Escape and ×.
 */
export const ReturnFocusTo: Story = {
  name: 'Focus return (since 3.34)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.34: the trigger is passed as `returnFocusTo`, so after „Löschen“, „Abbrechen“, Escape or Schließen the focus is on „Fassung löschen“ again, also in WebKit, where a tap does not focus a button. The trigger is the `<lc-button>` host (`$event.currentTarget` of its click); the dialog hands the focus to the `<button>` inside it. A bottom sheet below 640 px (`placement="auto"`) with large buttons.',
      },
      story: { inline: false, height: '360px' },
    },
  },
  render: () => ({
    props: { deleteOpen: false, deleteTrigger: null },
    template: `
      <lc-button lang="de" tone="danger" (click)="deleteTrigger = $any($event.currentTarget); deleteOpen = true">Fassung löschen</lc-button>
      <lc-confirm-dialog
        lang="de"
        [open]="deleteOpen"
        tone="danger"
        title="Fassung löschen?"
        message="August 2026 · Fassung 1 wird für alle gelöscht."
        confirmLabel="Löschen"
        cancelLabel="Abbrechen"
        closeAriaLabel="Schließen"
        actionSize="lg"
        placement="auto"
        [returnFocusTo]="deleteTrigger"
        (confirmed)="deleteOpen = false"
        (cancelled)="deleteOpen = false"
      />`,
  }),
};

/** Since 3.53: a confirmation that starts on „Abbrechen“. */
export const InitialFocusCancelDe: Story = {
  name: 'Initial Focus on Cancel (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.53: `initialFocus="cancel"` (also `ConfirmOptions.initialFocus`) puts the focus on „Abbrechen“ when the dialog opens, instead of the × (`first`, the default). `confirm` starts on the confirm button, or on the first focusable element while it is disabled (`requireText`). Centred from 640 px and a bottom sheet below (`placement="auto"`); `returnFocusTo` gives the focus back to „Zugriff entziehen“ on close. The story opens the dialog with the keyboard (in the story view).',
      },
      story: { inline: false, height: '360px' },
    },
  },
  render: () => ({
    props: { open: false, trigger: null },
    template: `
      <lc-button lang="de" tone="danger" (click)="trigger = $any($event.currentTarget); open = true">Zugriff entziehen</lc-button>
      <lc-confirm-dialog
        lang="de"
        [open]="open"
        tone="danger"
        title="Zugriff entziehen?"
        message="Marlene Lindqvist verliert den Zugriff auf den Teilbaum „Kostenstellen Nord“."
        confirmLabel="Entziehen"
        cancelLabel="Abbrechen"
        closeAriaLabel="Schließen"
        actionSize="lg"
        placement="auto"
        initialFocus="cancel"
        [returnFocusTo]="trigger"
        (confirmed)="open = false"
        (cancelled)="open = false"
      />`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 100));
    canvasElement.querySelector<HTMLButtonElement>('lc-button button')?.focus();
    await userEvent.keyboard('{Enter}');
    await new Promise((resolve) => setTimeout(resolve, 300));
  },
};

/** Since 4.2: a short question without the lines, open on load. */
export const WithoutDividers: Story = {
  name: 'Without Dividers',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: `[showDividers]="false"` leaves out the lines under the title and above the buttons, and both stand closer to the text, so a short question reads as one piece.',
      },
      story: { inline: false, height: '360px' },
    },
  },
  render: () => ({
    props: { open: true, trigger: null },
    template: `
      <lc-button variant="outline" (click)="trigger = $any($event.currentTarget); open = true">Archive project</lc-button>
      <lc-confirm-dialog
        [open]="open"
        [showDividers]="false"
        title="Archive the project?"
        message="Morgenbucht roof garden moves to the archive. You can bring it back at any time."
        confirmLabel="Archive"
        [returnFocusTo]="trigger"
        (confirmed)="open = false"
        (cancelled)="open = false"
      />`,
  }),
};

/** The same in German. */
export const WithoutDividersDe: Story = {
  name: 'Without Dividers DE',
  parameters: {
    controls: { disable: true },
    docs: {
      description: { story: '*Without Dividers* in German, for a project that is deleted for good.' },
      story: { inline: false, height: '360px' },
    },
  },
  render: () => ({
    props: { open: true, trigger: null },
    template: `
      <lc-button lang="de" tone="danger" (click)="trigger = $any($event.currentTarget); open = true">Projekt löschen</lc-button>
      <lc-confirm-dialog
        lang="de"
        [open]="open"
        [showDividers]="false"
        tone="danger"
        title="Projekt endgültig löschen?"
        message="Dachgarten Morgenbucht und alle Dokumente darin werden gelöscht. Das lässt sich nicht rückgängig machen."
        confirmLabel="Endgültig löschen"
        cancelLabel="Abbrechen"
        closeAriaLabel="Schließen"
        [returnFocusTo]="trigger"
        (confirmed)="open = false"
        (cancelled)="open = false"
      />`,
  }),
};
