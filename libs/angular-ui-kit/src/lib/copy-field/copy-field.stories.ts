import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { CopyFieldComponent } from './copy-field.component';

const meta: Meta<CopyFieldComponent> = {
  title: 'Form/Copy Field',
  component: CopyFieldComponent,
  parameters: {
    docs: {
      description: {
        component: `
\`lc-copy-field\` — a read-only field for a value to copy (a link, a token, a command), with a copy button.

Use for a value the reader copies (link, token, command) with a copy button; a value that only displays is \`lc-input\` with \`readonly\`.

The value is a read-only textbox named by the label and stays on one line. The button sits inside the field's border and says "Copied" for two seconds, and **one polite announcement** follows the copy. If the clipboard refuses, the value is focused and selected so the person can copy it by hand, and \`copyFailed\` fires.

\`\`\`html
<lc-copy-field label="Einladungslink" [value]="link" copyLabel="Kopieren"
               copiedLabel="Kopiert" copiedAnnouncement="Link kopiert" />
\`\`\`

The button sits at the end of the field, inside its border, as a glyph (or the word with \`showIcon\` off);
a long value ends in an ellipsis. All texts are inputs (since 4.0).
        `,
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Label of the value (its accessible name)', table: { defaultValue: { summary: "''" } } },
    ariaLabel: { control: 'text', description: 'Accessible name when no visible `label` names the field (since 4.0); a `label` wins', table: { defaultValue: { summary: 'undefined' } } },
    value: { control: 'text', description: 'The value to copy', table: { defaultValue: { summary: "''" } } },
    helperText: { control: 'text', description: 'Help below the value', table: { defaultValue: { summary: 'undefined' } } },
    showIcon: {
      control: 'boolean',
      description: 'Copy glyph in the button (a check after copying); off: the text of `copyLabel`',
      table: { defaultValue: { summary: 'true' } },
    },
    copyLabel: { control: 'text', description: 'Button label', table: { defaultValue: { summary: 'Copy' } } },
    copiedLabel: {
      control: 'text',
      description: 'Button label for two seconds after copying',
      table: { defaultValue: { summary: 'Copied' } },
    },
    copiedAnnouncement: {
      control: 'text',
      description: 'Spoken once after copying (polite live region)',
      table: { defaultValue: { summary: 'Copied to clipboard' } },
    },
    copied: { description: 'Emitted with the value after it was copied', action: 'copied' },
    copyFailed: { description: 'Emitted when the clipboard refused (the value is then selected)', action: 'copyFailed' },
  },
  args: {
    label: 'Invitation link',
    value: 'https://example.com/join/7f3a9c1e-2b4d-4e8f-9a6b-1c2d3e4f5a6b',
    showIcon: true,
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    copiedAnnouncement: 'Copied to clipboard',
  },
};

export default meta;
type Story = StoryObj<CopyFieldComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: /copy/i })).toBeTruthy();
    await expect(within(canvasElement).getByRole('textbox', { name: 'Invitation link' })).toBeTruthy();
  },
};

/** On a 360 px phone the long link ends in an ellipsis; the field spans the column. */
export const OnAPhone: Story = {
  name: 'On a Phone (German)',
  args: {
    label: 'Einladungslink',
    copyLabel: 'Kopieren',
    copiedLabel: 'Kopiert',
    copiedAnnouncement: 'Link kopiert',
    helperText: 'Gilt 7 Tage.',
    showIcon: false,
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 312px">
        <lc-copy-field [label]="label" [value]="value" [helperText]="helperText" [showIcon]="showIcon"
                       [copyLabel]="copyLabel" [copiedLabel]="copiedLabel" [copiedAnnouncement]="copiedAnnouncement" />
      </div>`,
  }),
};

/** A long value ends in an ellipsis, the button stays at the field's end (since 4.0). */
export const LongValue: Story = {
  args: { label: 'Command', value: 'portal tool add farnholm https://example.com/api/tools/v2/registry/farnholm/research-archive/export?format=csv&scope=all' },
};
