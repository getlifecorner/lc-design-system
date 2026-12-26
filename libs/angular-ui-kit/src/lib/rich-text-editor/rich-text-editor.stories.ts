import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { moduleMetadata } from '@storybook/angular';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, waitFor } from 'storybook/test';
import { RichTextEditorComponent } from './rich-text-editor.component';

const meta: Meta<RichTextEditorComponent> = {
  title: 'Editors/Rich Text Editor',
  component: RichTextEditorComponent,
  parameters: {
    docs: {
      description: {
        component: `
A full-featured Rich Text Editor with built-in Markdown support and live preview.

Use it for Markdown the reader writes, with a toolbar or a preview. Plain multi-line text without formatting goes in \`lc-textarea\`.

**Key Features:**
- 3 editing modes: Rich (WYSIWYG), Markdown (raw), and Split (side-by-side)
- Customizable toolbar with formatting actions (bold, italic, headings, lists, code, links, etc.)
- Built-in Markdown-to-HTML rendering (no external dependencies)
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too
- Word and character count display
- Configurable min/max height
- Disabled and readonly states
- Dark mode support
        `,
      },
    },
  },
  argTypes: {
    mode: {
      control: 'select',
      options: ['rich', 'markdown', 'split'],
      description: 'Initial editor mode',
      table: { defaultValue: { summary: 'rich' } },
    },
    label: {
      control: 'text',
      description: 'Label above the field (since 4.0): it names the editing surface, and a click on it puts the caret there',
      table: { defaultValue: { summary: "''" } },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible name of the editing surface where no `label` shows (since 4.0)',
      table: { defaultValue: { summary: 'undefined' } },
    },
    helperText: {
      control: 'text',
      description: 'A line under the field that helps to fill it (since 4.0); an error message takes its place',
      table: { defaultValue: { summary: "''" } },
    },
    error: { control: 'text', description: 'Error message below the field (since 4.1): it replaces the helper text, marks the field invalid and wins over the errors of the form', table: { defaultValue: { summary: 'undefined' } } },
    showRequiredIndicator: {
      control: 'boolean',
      description: 'Whether a required field shows the `*` after its label (since 4.0)',
      table: { defaultValue: { summary: 'true' } },
    },
    placeholder: { control: 'text', description: 'Placeholder text', table: { defaultValue: { summary: 'Start typing...' } } },
    minHeight: { control: 'number', description: 'Minimum height in px', table: { defaultValue: { summary: '200' } } },
    maxHeight: { control: 'number', description: 'Maximum height (0 = unlimited)', table: { defaultValue: { summary: '0' } } },
    disabled: { control: 'boolean', description: 'Disable the editor', table: { defaultValue: { summary: 'false' } } },
    readonly: { control: 'boolean', description: 'Make the editor readonly', table: { defaultValue: { summary: 'false' } } },
    showWordCount: { control: 'boolean', description: 'Show word/character count footer', table: { defaultValue: { summary: 'true' } } },
    linkPromptLabel: {
      control: 'text',
      description: "Text of the dialog that asks for a link's address in the rich-text mode (since 3.64)",
      table: { defaultValue: { summary: 'Enter URL:' } },
    },
    imagePromptLabel: {
      control: 'text',
      description: "Text of the dialog that asks for an image's address in the rich-text mode (since 3.65)",
      table: { defaultValue: { summary: 'Enter image URL:' } },
    },
    insertTexts: {
      control: 'object',
      description:
        "Sample text the Markdown toolbar inserts without a selection, by action (`{ bold: 'fetter Text' }`, since 3.64); missing ones keep the English default. `hr` inserts no text.",
      table: { defaultValue: { summary: '{}' } },
    },
  },
};

/** A Signal Form (since 4.0): `[formField]` binds the Markdown, the state and the errors. */
@Component({
  selector: 'lc-story-rich-text-form',
  imports: [RichTextEditorComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 12px; max-width: 480px">
      <lc-rich-text-editor label="Description" [formField]="f.body" [minHeight]="140" />
      <p style="margin: 0">Saved length: {{ model().body.length }} characters</p>
    </div>`,
})
class RichTextFormStoryComponent {
  protected readonly model = signal({ body: '' });
  protected readonly f = form(this.model, (p) => {
    required(p.body, { message: 'Write the description.' });
  });
}

export const SignalForm: Story = {
  name: 'Signal Form (required)',
  decorators: [moduleMetadata({ imports: [RichTextFormStoryComponent] })],
  parameters: { controls: { disable: true } },
  render: () => ({ template: '<lc-story-rich-text-form />' }),
};


export default meta;
type Story = StoryObj<RichTextEditorComponent>;

const sampleMarkdown = `## Planting plan, Halmgrund green roof

The roof has **640 m²**. It carries *180 kg* per square metre when the substrate is wet.

- Sedum mats on the north side
- Grasses and herbs around the terrace
- Two raised beds by the exit

1. Sign off the waterproofing
2. Have the substrate delivered

> The crane is on site on 23 and 24 November.

The drawings are in [the project folder](https://farnholm.example/projects/halmgrund), sorted by date.`;

export const Default: Story = {
  args: {
    mode: 'rich',
    placeholder: 'Start typing...',
    minHeight: 300,
    showWordCount: true,
  },
};

/** Label and helper text as every other field has them (since 4.0). */
export const WithLabel: Story = {
  name: 'Label and Helper Text',
  args: {
    label: 'E-mail signature',
    helperText: 'Stands below every e-mail to a customer.',
    placeholder: 'Start typing...',
    minHeight: 120,
  },
  play: async ({ canvas, canvasElement }) => {
    const surface = canvasElement.querySelector('[contenteditable]');
    await expect(canvas.getByRole('textbox', { name: 'E-mail signature' })).toBe(surface);
    await userEvent.click(canvas.getByText('E-mail signature'));
    await expect(document.activeElement).toBe(surface);
    (surface as HTMLElement).blur();
  },
};

/** The same in German, as a required field with an error. */
export const WithLabelDe: Story = {
  name: 'Label and Error (DE)',
  parameters: { lang: 'de', controls: { disable: true } },
  render: () => ({
    template: `
      <lc-rich-text-editor
        label="Beschreibung des Projekts"
        helperText="Die Kundschaft sieht sie auf der Projektseite."
        placeholder="Text eingeben …"
        [minHeight]="120"
        [required]="true"
        [errors]="[{ message: 'Bitte beschreibe das Projekt.' }]"
        richModeLabel="Formatiert"
        splitModeLabel="Geteilt"
        wordsLabel="Wörter"
        charactersLabel="Zeichen"
      />`,
  }),
};

/** Since 4.1: the page can set the error itself; it stands in the place of the helper text, beside the counters. */
export const WithHelpAndError: Story = {
  name: 'Help Text and Error',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: an `error` takes the place of the helper text at the start of the footer row, 4 px below the field, marks the field invalid and is read with it (`aria-describedby`). The counters stay at the end of the row; where both do not fit, they stand below the text. A page that checks the text itself sets `error`; under `[formField]` the message of the form shows there.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: grid; gap: var(--lc-space-5); max-width: 34rem;">
        <lc-rich-text-editor label="Planting plan" helperText="The customer reads this text in the proposal."
          placeholder="Start typing..." [minHeight]="80" />
        <lc-rich-text-editor label="Planting plan" helperText="The customer reads this text in the proposal."
          error="Name the plants before you send the proposal." placeholder="Start typing..." [minHeight]="80" />
        <lc-rich-text-editor label="Planting plan" [showWordCount]="false"
          error="Name the plants before you send the proposal." placeholder="Start typing..." [minHeight]="80" />
      </div>`,
  }),
};

export const MarkdownMode: Story = {
  parameters: {
    docs: { description: { story: 'Raw Markdown editing mode with monospace font and syntax-friendly textarea.' } },
  },
  args: {
    mode: 'markdown',
    value: sampleMarkdown,
    placeholder: 'Write Markdown here...',
    minHeight: 300,
    showWordCount: true,
  },
};

export const SplitMode: Story = {
  parameters: {
    docs: { description: { story: 'Side-by-side view: edit Markdown on the left and see rendered HTML preview on the right in real-time.' } },
  },
  args: {
    mode: 'split',
    placeholder: 'Type Markdown to see it beside...',
    minHeight: 400,
    showWordCount: true,
  },
};

export const WithContent: Story = {
  parameters: {
    docs: { description: { story: 'Editor pre-filled with rich Markdown content demonstrating various formatting options.' } },
  },
  args: {
    mode: 'split',
    value: sampleMarkdown,
    minHeight: 400,
    showWordCount: true,
  },
};

export const CustomToolbar: Story = {
  parameters: {
    docs: { description: { story: 'Toolbar can be customized to show only the actions you need.' } },
  },
  args: {
    mode: 'rich',
    toolbar: { actions: ['bold', 'italic', 'h1', 'h2', 'ul', 'ol', 'link', 'code'] },
    placeholder: 'Simplified toolbar...',
    minHeight: 250,
    showWordCount: true,
  },
};

export const MinimalToolbar: Story = {
  parameters: {
    docs: { description: { story: 'A minimal editor with only basic formatting — ideal for comments or short notes.' } },
  },
  args: {
    mode: 'rich',
    toolbar: { actions: ['bold', 'italic', 'link'] },
    placeholder: 'Add a comment...',
    minHeight: 120,
    maxHeight: 200,
    showWordCount: false,
  },
};

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Disabled state prevents all interaction. Since 3.65 the content and the counts stay readable: the tertiary ink on the second surface, at least 4.5:1 in both themes (a 0.6 opacity took them below 4.5:1), and the three mode buttons are natively disabled like the toolbar, so no Tab stop is left.',
      },
    },
  },
  args: {
    mode: 'rich',
    value: sampleMarkdown,
    disabled: true,
    minHeight: 200,
  },
};

export const Readonly: Story = {
  parameters: {
    docs: { description: { story: 'Read-only: the text can be read, selected and copied. The formatting buttons are gone, the modes stay.' } },
  },
  args: {
    mode: 'rich',
    value: sampleMarkdown,
    readonly: true,
    minHeight: 200,
  },
};

export const TallEditor: Story = {
  parameters: {
    docs: { description: { story: 'Editor with increased minimum height for long-form content editing.' } },
  },
  args: {
    mode: 'split',
    value: sampleMarkdown,
    minHeight: 600,
    placeholder: 'Write a long text here...',
    showWordCount: true,
  },
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27: the editing surface is focused as Tab would focus it (in the story view). The frame shows the field ring, as lc-input does: border and a 2 px outline in `--lc-mark` (at least 4.5:1 in both themes on the page), `Highlight` in forced colours. The toolbar and mode buttons have the kit ring too (2 px, 2 px outside; 5.85:1 / 8.39:1 on the toolbar). A mouse click on a button shows none (`:focus-visible`).',
      },
    },
  },
  args: {
    mode: 'rich',
    placeholder: 'Start typing...',
    minHeight: 300,
    showWordCount: true,
  },
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.lc-rich-text-editor__rich')?.focus({ preventScroll: true });
  },
};

/** Since 3.27.1: 44 px buttons to touch, the field frame and the pressed mode, in German. */
export const TouchTargets: Story = {
  name: 'Touch Targets (DE)',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Since 3.27.1: every built-in text German. The 14 toolbar buttons and the mode buttons are 44 px high to touch and 32 px beside a mouse (38 px in the roomy density), WCAG 2.5.8: the buttons sit 2 px apart, so a hit area alone would overlap the neighbour. The German modes fit at 320 px. The frame is the field boundary `--lc-field-line`: at least 3:1 in both themes on the page (before, a hairline below 3:1). A pressed mark uses the selected pair: 5.46:1 light and 5.50:1 dark on its tint. Since 3.64 the link dialog (`linkPromptLabel`) and the sample texts of the Markdown toolbar (`insertTexts`) are German too: „Fett“ without a selection inserts `**fetter Text**`.',
      },
    },
  },
  args: {
    mode: 'rich',
    placeholder: 'Notiz schreiben …',
    minHeight: 200,
    showWordCount: true,
    richModeLabel: 'Formatiert',
    richModeTitle: 'Formatierter Text',
    markdownModeLabel: 'Markdown',
    markdownModeTitle: 'Markdown',
    splitModeLabel: 'Geteilt',
    splitModeTitle: 'Geteilte Ansicht',
    markdownEditorAriaLabel: 'Markdown-Editor',
    wordsLabel: 'Wörter',
    charactersLabel: 'Zeichen',
    actionTitles: {
      bold: 'Fett',
      italic: 'Kursiv',
      underline: 'Unterstrichen',
      strikethrough: 'Durchgestrichen',
      h1: 'Überschrift 1',
      h2: 'Überschrift 2',
      h3: 'Überschrift 3',
      ul: 'Aufzählung',
      ol: 'Nummerierung',
      blockquote: 'Zitat',
      code: 'Code',
      codeblock: 'Codeblock',
      link: 'Link',
      hr: 'Trennlinie',
    },
    linkPromptLabel: 'Adresse des Links (URL):',
    insertTexts: {
      bold: 'fetter Text',
      italic: 'kursiver Text',
      underline: 'unterstrichener Text',
      strikethrough: 'durchgestrichener Text',
      h1: 'Überschrift 1',
      h2: 'Überschrift 2',
      h3: 'Überschrift 3',
      ul: 'Listeneintrag',
      ol: 'Listeneintrag',
      blockquote: 'Zitat',
      code: 'Code',
      codeblock: 'Code',
      link: 'Linktext',
      image: 'Bildbeschreibung',
    },
  },
};

/** Since 3.27.2: the pressed mode button in each mode, in German. */
export const PressedMode: Story = {
  name: 'Pressed Mode (DE)',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Since 3.27.2: German labels. Three editors start in the rich mode; in the story view Space presses "Markdown" in the second and Enter presses "Geteilt" in the third, as a keyboard user would (focus stays on "Geteilt"). Each mode button has `aria-pressed`: "true" on the active mode, "false" on the other two, so a screen reader announces which mode is on. The look is unchanged (the fill pair, 6.21:1 in both themes). In forced colours, where the fill is removed, the pressed mode is underlined in `Highlight` (2 px, 4 px below the text): a different shape from the 2 px focus ring, so both read apart, and no layout change.',
      },
    },
  },
  render: () => ({
    props: {
      editors: ['a', 'b', 'c'],
      compactToolbar: { actions: ['bold', 'italic', 'link'] },
      de: {
        placeholder: 'Notiz schreiben …',
        richModeLabel: 'Formatiert',
        richModeTitle: 'Formatierter Text',
        markdownModeLabel: 'Markdown',
        markdownModeTitle: 'Markdown',
        splitModeLabel: 'Geteilt',
        splitModeTitle: 'Geteilte Ansicht',
        markdownEditorAriaLabel: 'Markdown-Editor',
        wordsLabel: 'Wörter',
        charactersLabel: 'Zeichen',
        actionTitles: { bold: 'Fett', italic: 'Kursiv', link: 'Link' },
      },
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        @for (editor of editors; track editor) {
          <lc-rich-text-editor
            mode="rich"
            [toolbar]="compactToolbar"
            [minHeight]="80"
            [placeholder]="de.placeholder"
            [richModeLabel]="de.richModeLabel"
            [richModeTitle]="de.richModeTitle"
            [markdownModeLabel]="de.markdownModeLabel"
            [markdownModeTitle]="de.markdownModeTitle"
            [splitModeLabel]="de.splitModeLabel"
            [splitModeTitle]="de.splitModeTitle"
            [markdownEditorAriaLabel]="de.markdownEditorAriaLabel"
            [wordsLabel]="de.wordsLabel"
            [charactersLabel]="de.charactersLabel"
            [actionTitles]="de.actionTitles"
          ></lc-rich-text-editor>
        }
      </div>
    `,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const editors = [...canvasElement.querySelectorAll('lc-rich-text-editor')];
    const modes = (editor: Element) => [...editor.querySelectorAll<HTMLButtonElement>('.lc-rich-text-editor__mode-btn')];
    const pressed = () => editors.map((editor) => modes(editor).map((button) => button.getAttribute('aria-pressed')));

    modes(editors[1])[1].focus({ preventScroll: true });
    await userEvent.keyboard(' ');
    modes(editors[2])[2].focus({ preventScroll: true });
    await userEvent.keyboard('{Enter}');

    await waitFor(() =>
      expect(pressed()).toEqual([
        ['true', 'false', 'false'],
        ['false', 'true', 'false'],
        ['false', 'false', 'true'],
      ]),
    );
  },
};

/** Since 3.65: the toolbar's `image` action in the rich-text mode, with a German dialog. */
export const ImagePromptDe: Story = {
  name: 'Image Prompt De',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Since 3.65 the `image` action works in the rich-text mode too (put it into `toolbar`; it is not in the default one): it asks for an address with `imagePromptLabel`, here „Bildadresse eingeben:“, and puts the image at the caret. Selected text becomes the alternative text. Only http(s), relative, `blob:` and `data:image` addresses insert an image; an empty, cancelled or unsafe one (`javascript:`) changes nothing.',
      },
    },
  },
  args: {
    ...TouchTargets.args,
    toolbar: { actions: ['bold', 'italic', 'ul', 'link', 'image'] },
    actionTitles: { ...TouchTargets.args?.actionTitles, image: 'Bild einfügen' },
    imagePromptLabel: 'Bildadresse eingeben:',
  },
};
