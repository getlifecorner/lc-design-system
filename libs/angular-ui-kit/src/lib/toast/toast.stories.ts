import type { Meta, StoryObj } from '@storybook/angular';
import { ToastComponent } from './toast.component';
import type { Toast } from './toast.service';

const meta: Meta<ToastComponent> = {
  title: 'Feedback/Toast',
  component: ToastComponent,
  parameters: {
    docs: {
      description: {
        component: `
The Toast component shows brief, non-blocking notifications.
Toasts auto-dismiss after a duration and can be manually closed.

Use it for a confirmation of an action that has already happened. A result the reader must still see after a reload is \`lc-alert\`.

**Key Features:**
- Four tones: success, info, warning and danger
- Configurable position and duration
- Optional close button
- Stacks multiple toasts

**Placed directly** (\`<lc-toast [toast]="…" />\`), a toast is a block card of at most 400 px with an 8 px bottom margin; a class on the element overrides that (\`.my-toast { max-width: none }\`). Toasts in \`<lc-toast-outlet />\` keep the
outlet's sizes.

**Showing a toast from a page:** call \`ToastService.show()\` and place one \`<lc-toast-outlet />\` in the shell; the options, the timing and the announcement are documented under *Feedback/Toast Outlet*.
        `,
      },
    },
  },
};

export default meta;
type Story = StoryObj<ToastComponent>;

export const Success: Story = {
  args: {
    toast: { id: '1', message: 'Your changes have been saved successfully.', tone: 'success', position: 'top-right', duration: 5000, showCloseButton: true },
  },
};

export const Error: Story = {
  args: {
    toast: { id: '2', message: 'Failed to upload file. Please check your connection and try again.', tone: 'danger', position: 'top-right', duration: 5000, showCloseButton: true },
  },
};

export const Warning: Story = {
  args: {
    toast: { id: '3', message: 'Your session will expire in 5 minutes. Save your work.', tone: 'warning', position: 'top-right', duration: 5000, showCloseButton: true },
  },
};

export const Info: Story = {
  args: {
    toast: { id: '4', message: 'A new version is available. Refresh to update.', tone: 'info', position: 'top-right', duration: 5000, showCloseButton: true },
  },
};

export const WithoutCloseButton: Story = {
  parameters: {
    docs: { description: { story: 'Toasts without close button rely on auto-dismiss.' } },
  },
  args: {
    toast: { id: '5', message: 'Message sent!', tone: 'success', position: 'top-right', duration: 3000, showCloseButton: false },
  },
};

const archived: Toast = {
  id: '6',
  message: 'Source archived.',
  tone: 'info',
  position: 'top-right',
  duration: 5000,
  showCloseButton: true,
  action: { label: 'Undo', onClick: () => undefined },
};

const savedDe: Toast = {
  id: '7',
  message: 'Benachrichtigungseinstellungen gespeichert.',
  tone: 'info',
  position: 'top-right',
  duration: 5000,
  showCloseButton: true,
  action: { label: 'Rückgängig', onClick: () => undefined },
};

export const WithAction: Story = {
  name: 'With Action',
  parameters: {
    docs: {
      description: {
        story:
          'An action and the close button are tap targets of at least 44 × 44 px (since 3.19); the toast keeps its size, because negative margins ' +
          'take the extra height off the row. A long German compound („Benachrichtigungseinstellungen“) breaks inside the message, ' +
          'never under the action, and with `lang="de"` it is hyphenated at a syllable („Benachrichti-/gungseinstellun-/gen“ at 360 px, since 3.19.1). ' +
          'Short English words are not hyphenated. A toast placed directly is at most 400 px wide and keeps 8 px below it. ' +
          '`closeAriaLabel` translates the close button’s name. ' +
          'Since 4.2 the action goes below the message where the message would keep less than 6.75rem („Rückgängig“ at 360 px; „Undo“ stays beside it).',
      },
    },
  },
  render: () => ({
    props: { archived, savedDe },
    template: `
      <div style="display: flex; flex-direction: column;">
        <lc-toast [toast]="archived"></lc-toast>
        <lc-toast lang="de" [toast]="savedDe" closeAriaLabel="Benachrichtigung schließen"></lc-toast>
      </div>`,
  }),
};

const archivedDe: Toast = {
  id: '8',
  message: 'Drei Lieferscheine sind jetzt im Archiv und nicht mehr hier.',
  tone: 'success',
  position: 'top-right',
  duration: 0,
  showCloseButton: true,
  action: { label: 'Rückgängig', onClick: () => undefined },
};

/** Since 4.1: a long message with an action at 200 % text; the × stays at the end edge. */
export const ActionLargeTextDe: StoryObj<ToastComponent & { textSize: '200%' | '100%' }> = {
  name: 'Action at 200 % Text DE (phone)',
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
          'A message of 60 characters with an action at 200 % root text (`textSize`): nothing is cut, the message has room for a word, and the action goes below it. Since 4.1 what goes below stands at the end, so the × keeps its edge; up to 4.0 it began at the start, and the × stood 43 px off the edge here. Open it in the canvas at 360 px.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, archivedDe },
    template: `
      <div lang="de" [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 16px;">
        <lc-toast [toast]="archivedDe" closeAriaLabel="Benachrichtigung schließen"></lc-toast>
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

export const AllVariants: Story = {
  parameters: {
    docs: { description: { story: 'All toast variants stacked together for comparison.' } },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; max-width: 380px;">
        <lc-toast [toast]="{ id: '1', message: 'Profile updated successfully.', tone: 'success', position: 'top-right', duration: 5000, showCloseButton: true }"></lc-toast>
        <lc-toast [toast]="{ id: '2', message: 'Unable to connect to server.', tone: 'danger', position: 'top-right', duration: 5000, showCloseButton: true }"></lc-toast>
        <lc-toast [toast]="{ id: '3', message: 'Storage quota at 90%.', tone: 'warning', position: 'top-right', duration: 5000, showCloseButton: true }"></lc-toast>
        <lc-toast [toast]="{ id: '4', message: '3 new messages received.', tone: 'info', position: 'top-right', duration: 5000, showCloseButton: true }"></lc-toast>
      </div>`,
  }),
};
