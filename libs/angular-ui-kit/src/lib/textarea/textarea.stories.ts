import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, Injector, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { TextareaComponent } from './textarea.component';
import { InputComponent } from '../input/input.component';
import { ButtonComponent } from '../button/button.component';
import { ModalComponent } from '../modal/modal.component';
import { IconComponent } from '../icon/icon.component';

/**
 * Since 3.35: "Oktober 2026 freigeben" opens a form with the focus in its note;
 * a release without a note puts the focus back into it.
 */
@Component({
  selector: 'lc-textarea-focus-on-open-demo',
  standalone: true,
  imports: [TextareaComponent, ModalComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de">
      <lc-button variant="primary" (click)="openForm($any($event.currentTarget))">Oktober 2026 freigeben</lc-button>
      <lc-modal
        [open]="open()"
        (openChange)="open.set($event)"
        placement="auto"
        size="md"
        [returnFocusTo]="trigger()"
        [closeOnBackdropClick]="false"
        ariaLabelledBy="release-title"
        closeAriaLabel="Schließen"
      >
        <div slot="header"><h2 id="release-title">Oktober 2026 freigeben</h2></div>
        <div slot="body" style="display: flex; flex-direction: column; gap: 16px;">
          <p style="margin: 0; color: var(--color-text-secondary); line-height: 1.5;">1 Warnung: Kostenstelle 4711 hat keinen Plan.</p>
          <lc-textarea
            label="Vermerk"
            helperText="Begründet die Warnung, höchstens 500 Zeichen."
            [required]="true"
            requiredAriaLabel="Pflichtfeld"
            [rows]="4"
            [maxLength]="500"
            [showCharacterCount]="true"
            [announceError]="false"
            [error]="error()"
            errorMessage="Bitte schreiben Sie einen Vermerk."
            [(value)]="note"
          />
        </div>
        <div slot="footer" style="display: flex; gap: 8px; justify-content: flex-end;">
          <lc-button variant="ghost" (click)="open.set(false)">Abbrechen</lc-button>
          <lc-button variant="primary" (click)="release()">Freigeben</lc-button>
        </div>
      </lc-modal>
    </div>
  `,
})
class TextareaFocusOnOpenDemoComponent {
  private readonly injector = inject(Injector);
  private readonly field = viewChild.required(TextareaComponent);
  protected readonly open = signal(false);
  protected readonly trigger = signal<HTMLElement | null>(null);
  protected readonly note = signal('');
  protected readonly error = signal(false);

  protected openForm(trigger: HTMLElement): void {
    this.trigger.set(trigger);
    this.note.set('');
    this.error.set(false);
    this.open.set(true);
    this.focusField();
  }

  protected release(): void {
    if (this.note().trim()) {
      this.open.set(false);
      return;
    }
    this.error.set(true);
    this.focusField();
  }

  /** After the render: the dialog exists and has moved the focus to its first control. */
  private focusField(): void {
    afterNextRender(() => this.field().focus(), { injector: this.injector });
  }
}

/** A visitor's message as the server keeps it on a 422/429/503 page. */
const GERMAN_MESSAGE =
  'Guten Tag,\n\nich möchte die Projektteammitgliederverwaltung meiner Datenschutzeinstellungsübersicht auf ein neues ' +
  'Konto übertragen. Geht das auch für „Falk & Söhne“ mit "Zimmer <2>"?\n\nViele Grüße\nJürgen';

/**
 * A multi-line text input for longer form content like descriptions, comments,
 * and messages. Supports character counting, auto-resize, validation states,
 * and two visual variants.
 */
const meta: Meta<TextareaComponent> = {
  title: 'Form/Textarea',
  component: TextareaComponent,
  argTypes: {
    errors: {
      control: false,
      description: 'Since 4.0: the errors of the bound form field, set by `[formField]`. The first message renders below the field; `errorMessage` wins over it',
      table: { type: { summary: 'readonly ValidationError[]' }, defaultValue: { summary: '[]' } },
    },
    touched: {
      control: 'boolean',
      description: 'Since 4.0: whether the user has already been in the field, set by the form. While `false`, `errors` and `invalid` stay silent',
      table: { defaultValue: { summary: 'true' } },
    },
    invalid: {
      control: 'boolean',
      description: 'Since 4.0: marks the field invalid without a message (error border, `aria-invalid="true"`), set by the form',
      table: { defaultValue: { summary: 'false' } },
    },
    label: { description: 'Label text displayed above the textarea', table: { defaultValue: { summary: "''" } } },
    placeholder: { description: 'Placeholder text shown when empty', table: { defaultValue: { summary: "''" } } },
    variant: {
      control: 'select',
      options: ['outline', 'filled'],
      description: 'Visual style — outline has a border, filled has a background',
      table: { defaultValue: { summary: 'outline' } },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Controls padding and font size',
      table: { defaultValue: { summary: 'md' } },
    },
    rows: {
      description:
        'Number of visible text lines (default height). Since 3.43: `1` is the one-line mode (one line plus padding, no 4–7 rem floor; with `autoResize` it grows to `maxRows`)',
      table: { defaultValue: { summary: '3' } },
    },
    maxLength: { description: 'Maximum number of characters allowed', table: { defaultValue: { summary: 'undefined' } } },
    showCharacterCount: {
      description: 'Shows remaining/total character count below the field',
      table: { defaultValue: { summary: 'false' } },
    },
    autoResize: { description: 'Automatically grows/shrinks based on content', table: { defaultValue: { summary: 'false' } } },
    minRows: {
      description: 'Minimum rows when auto-resize is enabled. Since 3.43: `1` with `autoResize` is the one-line mode',
      table: { defaultValue: { summary: '3' } },
    },
    maxRows: {
      description: 'Maximum rows when auto-resize is enabled; since 3.43: a field at this height scrolls',
      table: { defaultValue: { summary: 'undefined' } },
    },
    helperText: { description: 'Helpful hint shown below the textarea', table: { defaultValue: { summary: "''" } } },
    error: { description: 'Shows error styling when true', table: { defaultValue: { summary: 'false' } } },
    errorMessage: { description: 'Error message displayed below the textarea', table: { defaultValue: { summary: "''" } } },
    disabled: { description: 'Prevents editing', table: { defaultValue: { summary: 'false' } } },
    readonly: { description: 'Allows copying but not editing', table: { defaultValue: { summary: 'false' } } },
    name: {
      control: 'text',
      description:
        'Since 3.10: native `name` of the inner textarea, so a form posts the text without JavaScript. Unset = no attribute',
      table: { defaultValue: { summary: 'undefined' } },
    },
    value: {
      control: 'text',
      description:
        'Since 3.10: current text, two-way bindable via `[(value)]`; pre-fills the textarea, in prerendered HTML too',
      table: { defaultValue: { summary: "''" } },
    },
    required: {
      control: 'boolean',
      description: 'Marks the field as required (`required`, `aria-required`)',
      table: { defaultValue: { summary: 'false' } },
    },
    requiredIndicator: {
      control: 'boolean',
      description:
        'Since 3.10: shows the `*` after the label of a required field; `false` keeps `required` / `aria-required` without it',
      table: { defaultValue: { summary: 'true' } },
    },
    requiredAriaLabel: {
      control: 'text',
      description:
        'Deprecated, no effect (since 3.12; it never had one here): the `*` is decorative and hidden from assistive technology; the native `required` state is announced, in the screen reader’s language (a name on the `*` would say "required" twice)',
      table: { defaultValue: { summary: 'required' } },
    },
    controlId: {
      control: 'text',
      description:
        'Since 3.12: id of the native textarea; the label `for`, `<id>-error`, `<id>-helper` and `aria-describedby` derive from it, so an error summary can link to the field and prerendered HTML is the same in every build. Unset = a generated `lc-textarea-<n>` in creation order',
      table: { defaultValue: { summary: 'generated (lc-textarea-<n>)' } },
    },
    announceError: {
      control: 'boolean',
      description:
        'Since 3.12: announce the error the moment it appears (`role="alert"`). `false` under an `lc-alert` error summary, so errors aren’t read twice; the message stays visible and in `aria-describedby`, the control keeps `aria-invalid`',
      table: { defaultValue: { summary: 'true' } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `
Textarea component for multi-line text input.

**Key Features:**
- Variant styles (outline, filled)
- Size presets (xs, sm, md, lg)
- Auto-resize with configurable min/max rows
- Character count display with maxLength
- Validation error message and helper text
- Disabled and readonly states
- ControlValueAccessor integration for reactive forms
- Plain form posts without JavaScript: \`name\`, and a \`value\` that is prerendered into the native textarea (since 3.10)
- Since 3.12: a stable id (\`controlId\`) for error-summary links and identical prerendered builds, and an error without
  \`role="alert"\` under an \`lc-alert\` summary (\`announceError\`)
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<TextareaComponent>;

export const Default: Story = {
  args: { label: 'Description', placeholder: 'Enter a description...', variant: 'outline', size: 'md', rows: 3 },
};

export const WithHelperText: Story = {
  name: 'With Helper Text',
  args: { label: 'Bio', placeholder: 'Tell us about yourself...', helperText: 'This will appear on your public profile', variant: 'outline', size: 'md', rows: 3 },
};

export const WithCharacterCount: Story = {
  name: 'With Character Count',
  args: { label: 'Short message', placeholder: 'Write a short message...', maxLength: 280, showCharacterCount: true, variant: 'outline', size: 'md', rows: 3 },
};

export const AutoResize: Story = {
  name: 'Auto-Resize',
  args: { label: 'Notes', placeholder: 'Start typing — the field will grow automatically...', autoResize: true, minRows: 2, maxRows: 10, variant: 'outline', size: 'md' },
};

export const WithError: Story = {
  name: 'Error State',
  args: { label: 'Feedback', placeholder: 'Enter your feedback...', error: true, errorMessage: 'Feedback must be at least 20 characters', variant: 'outline', size: 'md', rows: 3 },
};

export const FilledVariant: Story = {
  name: 'Filled Variant',
  args: { label: 'Comments', placeholder: 'Add a comment...', variant: 'filled', size: 'md', rows: 3 },
};

export const Disabled: Story = {
  args: { label: 'System Note', placeholder: '', variant: 'outline', size: 'md', rows: 2, disabled: true },
};

export const Readonly: Story = {
  args: { label: 'Agreement Terms', variant: 'outline', size: 'md', rows: 4, readonly: true },
};

export const Sizes: Story = {
  name: 'Size Comparison',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 400px;">
        <lc-textarea label="Extra Small" placeholder="xs size" size="xs" [rows]="2"></lc-textarea>
        <lc-textarea label="Small" placeholder="sm size" size="sm" [rows]="2"></lc-textarea>
        <lc-textarea label="Medium (default)" placeholder="md size" size="md" [rows]="2"></lc-textarea>
        <lc-textarea label="Large" placeholder="lg size" size="lg" [rows]="2"></lc-textarea>
      </div>`,
  }),
};

export const FeedbackForm: Story = {
  name: 'Feedback Form (Composition)',
  render: () => ({
    template: `
      <div style="max-width: 480px;">
        <h4 style="margin: 0 0 4px; font-weight: 600;">Send Feedback</h4>
        <p style="margin: 0 0 16px; font-size: 13px; color: var(--color-text-secondary);">Help us improve by sharing your thoughts.</p>
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <lc-textarea
            label="What went well?"
            placeholder="Tell us what you enjoyed..."
            [rows]="3"
            [maxLength]="500"
            [showCharacterCount]="true"
          ></lc-textarea>
          <lc-textarea
            label="What could be improved?"
            placeholder="Any suggestions or issues..."
            [rows]="3"
            [maxLength]="500"
            [showCharacterCount]="true"
          ></lc-textarea>
          <lc-textarea
            label="Additional comments (optional)"
            placeholder="Anything else you'd like to add..."
            helperText="Your feedback is anonymous"
            [rows]="2"
            [autoResize]="true"
            [maxRows]="6"
          ></lc-textarea>
        </div>
      </div>`,
  }),
};

/**
 * Since 3.10: `name` and a multi-line `value`. The text is in the native
 * textarea from the first paint, also in prerendered HTML, so a form posts it
 * without JavaScript and a server page can keep it.
 */
export const PrefilledValue: Story = {
  name: 'Pre-filled Value',
  args: {
    label: 'Message',
    name: 'message',
    rows: 6,
    required: true,
    value: 'Hello,\n\nI would like to move my workspace to a new account.\n\nBest regards\nClara',
  },
};

/**
 * Since 3.10: German text with long words and `& < > "`, shown literally.
 * `requiredAriaLabel="Pflichtfeld"` is not announced: the `*` stays hidden, the
 * native required state says it once.
 */
export const PrefilledGerman: Story = {
  name: 'Pre-filled, German',
  args: {
    label: 'Nachricht',
    name: 'message',
    rows: 6,
    required: true,
    requiredAriaLabel: 'Pflichtfeld',
    value: GERMAN_MESSAGE,
  },
};

/** Since 3.10: every field is required, so none shows the asterisk; the field is still `required`. */
export const RequiredWithoutIndicator: Story = {
  name: 'Required without Asterisk',
  args: { label: 'Message', required: true, requiredIndicator: false, rows: 3, placeholder: 'Your message' },
};

/**
 * Since 3.10: a contact form as a plain HTML post. Without JavaScript
 * the browser posts `email` and `message`; the server's 422/429/503 pages
 * render the same form with the visitor's values. (Submitting is prevented
 * here.)
 */
export const NoScriptContactForm: Story = {
  name: 'Contact Form without Script',
  decorators: [moduleMetadata({ imports: [InputComponent, ButtonComponent] })],
  render: () => ({
    props: { message: GERMAN_MESSAGE },
    template: `
      <form method="post" action="/kontakt" (submit)="$event.preventDefault()" style="max-width:560px;display:flex;flex-direction:column;gap:16px">
        <lc-input label="E-Mail" type="email" size="lg" name="email" [required]="true" requiredAriaLabel="Pflichtfeld" value="clara.bennett@example.com"></lc-input>
        <lc-textarea label="Nachricht" name="message" [rows]="6" [required]="true" requiredAriaLabel="Pflichtfeld" [value]="message"></lc-textarea>
        <lc-button type="submit" variant="primary" size="lg" [fullWidth]="true">Senden</lc-button>
      </form>`,
  }),
};

/**
 * Since 3.12: the message field of a 422 page whose `lc-alert` summary already
 * announced the errors. The error has no `role="alert"`, but stays visible,
 * keeps its id (`contact-message-error`) in `aria-describedby`, and the
 * textarea keeps `aria-invalid`.
 */
export const ErrorWithoutAlertRole: Story = {
  name: 'Error without Alert Role',
  args: {
    label: 'Nachricht',
    controlId: 'contact-message',
    required: true,
    error: true,
    errorMessage: 'Schreiben Sie uns mindestens 20 Zeichen',
    announceError: false,
    rows: 4,
  },
};

/** Since 3.27.2: the filled field's boundary in every size and state, in German. */
export const FilledStates: Story = {
  name: 'Filled States (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27.2: `variant="filled"` in every size (2 rows), with an error, disabled and read-only. The filled field now draws the field boundary of the outline variant (its border was transparent at rest and under the pointer): `--color-field-border` at rest, 4.83:1 light and 7.31:1 dark on the page, 4.39:1 / 7.02:1 on its own sunken fill; `--color-text-secondary` on hover, 6.86:1 light and at least 8.17:1 dark on the hover fill (WCAG 1.4.11). The border was already 1 px, so the heights do not change. Read-only keeps the boundary (it is focusable) with no hover change; disabled shows it under its 0.6 opacity; error keeps `--color-error-600`, also under the pointer.',
      },
    },
  },
  render: () => ({
    props: {
      sizes: ['xs', 'sm', 'md', 'lg'],
      readonlyText: 'Die Reisekosten wurden am 3. November geprüft und freigegeben.',
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 400px;">
        @for (size of sizes; track size) {
          <lc-textarea variant="filled" [size]="size" [rows]="2" [label]="'Kommentar (' + size + ')'" placeholder="Kommentar schreiben …"></lc-textarea>
        }
        <lc-textarea variant="filled" [rows]="2" label="Kommentar (Fehler)" placeholder="Kommentar schreiben …" [error]="true" errorMessage="Bitte mindestens 20 Zeichen schreiben"></lc-textarea>
        <lc-textarea variant="filled" [rows]="2" label="Kommentar (deaktiviert)" placeholder="Kommentar schreiben …" [disabled]="true"></lc-textarea>
        <lc-textarea variant="filled" [rows]="2" label="Kommentar (schreibgeschützt)" [readonly]="true" [value]="readonlyText"></lc-textarea>
      </div>`,
  }),
};

/** Since 3.35: a form that opens with the focus in its note. */
export const FocusOnOpen: Story = {
  name: 'Focus on Open (since 3.35)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.35: `focus()` moves the focus into the native `<textarea>`. „Oktober 2026 freigeben“ opens an `lc-modal` (`placement="auto"`: a bottom sheet below 640 px) and the page calls `afterNextRender(() => this.note().focus(), { injector })` with `note = viewChild.required(TextareaComponent)` and its own `injector = inject(Injector)`; that runs after the dialog moved the focus to its first control, so the focus is in „Vermerk“. „Freigeben“ without a note sets the error and puts the focus back into the field (WCAG 2.4.3); the error is read once through `aria-describedby` (`[announceError]="false"`). The field shows the same 2 px ring as after Tab. `returnFocusTo` gives the focus back to the trigger on close. In the story view the trigger is clicked on load without focusing it, as a WebKit tap.',
      },
      story: { inline: false, height: '520px' },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [TextareaFocusOnOpenDemoComponent] },
    template: `<lc-textarea-focus-on-open-demo />`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLButtonElement>('lc-textarea-focus-on-open-demo lc-button button')?.click();
  },
};

/** Seven lines, more than the one-line field's `maxRows` 5. */
const SEVEN_LINES = ['First line', 'Second line', 'Third line', 'Fourth line', 'Fifth line', 'Sixth line', 'Seventh line'].join('\n');

/** Since 3.43: one line plus padding at every size. */
export const OneLine: Story = {
  name: 'One Line',
  parameters: {
    controls: { include: ['rows', 'minRows', 'maxRows', 'autoResize'] },
    docs: {
      description: {
        story:
          'Since 3.43: `rows` 1, or `minRows` 1 with `autoResize`, is the one-line mode. The field is one line plus padding (xs 36, sm 43, md 50, lg 57 px), with no 4–7 rem floor, and the prerendered `<textarea>` has `rows="1"`. With `autoResize` it grows one line at a time up to `maxRows`, then scrolls: the last field holds seven lines and stops at five (146 px at md). Without a helper text, a counter or a visible error there is no footer row below the field, and the host ends at the field (no line gap).',
      },
    },
  },
  render: () => ({
    props: { sevenLines: SEVEN_LINES },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 400px;">
        <lc-textarea label="Extra small" placeholder="One line" size="xs" [rows]="1"></lc-textarea>
        <lc-textarea label="Small" placeholder="One line" size="sm" [rows]="1"></lc-textarea>
        <lc-textarea label="Medium" placeholder="One line" size="md" [rows]="1"></lc-textarea>
        <lc-textarea label="Large" placeholder="One line" size="lg" [rows]="1"></lc-textarea>
        <lc-textarea label="Grows to 5 lines, then scrolls" [minRows]="1" [autoResize]="true" [maxRows]="5" [value]="sevenLines"></lc-textarea>
      </div>`,
  }),
};

/** Since 3.43: a chat composer beside a send button. */
export const OneLineChatDe: Story = {
  name: 'One Line Chat (DE)',
  decorators: [moduleMetadata({ imports: [ButtonComponent, IconComponent] })],
  parameters: {
    controls: { include: ['rows', 'autoResize', 'maxRows'] },
    docs: {
      description: {
        story:
          'Since 3.43: the composer of a chat. `rows` 1 with `autoResize` and `maxRows` 5: one line (50 px at md) beside an icon-only `lg` „Senden“ button (45.6 px, a 44 px touch target), both aligned at the end; it grows with the text to five lines and then scrolls. No footer row and no line gap below the field (the one-line field is a block), so the button bottom stays at the field bottom.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; align-items: flex-end; gap: 8px; max-width: 480px;">
        <div style="flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column;">
          <lc-textarea label="Nachricht" placeholder="Nachricht schreiben …" [rows]="1" [autoResize]="true" [maxRows]="5"></lc-textarea>
        </div>
        <lc-button variant="primary" size="lg" [iconOnly]="true" ariaLabel="Senden"><lc-icon slot="icon-before" name="send" size="sm" [decorative]="true"></lc-icon></lc-button>
      </div>`,
  }),
};

export const OneLineBesideAButton: Story = {
  name: 'One Line Beside A Button',
  decorators: [moduleMetadata({ imports: [ButtonComponent, IconComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.48: the assistant\'s one-row field matches a 36 px button beside it. `--lc-textarea-padding: 5px 12px` on a one-line md field gives 24 (one line at `--line-height-base`, now defined: 1.5) + 2 × 5 + 2 border = 36 px, the height of the icon-only md button; the bottoms align. `--lc-textarea-padding` and `--lc-textarea-min-height` are read at each size rule (defaults: xs 8/12 … lg 14/20 px; 4–7 rem, one-line 0) and never declared, so they can be set on the field or an ancestor.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; align-items: flex-end; gap: 8px; max-width: 480px; --lc-textarea-padding: 5px 12px;">
        <div style="flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column;">
          <lc-textarea label="Frage an den Assistenten" placeholder="Nachricht …" size="md" [rows]="1" [autoResize]="true" [maxRows]="5"></lc-textarea>
        </div>
        <lc-button variant="primary" size="md" [iconOnly]="true" ariaLabel="Senden"><lc-icon slot="icon-before" name="send" size="sm" [decorative]="true"></lc-icon></lc-button>
      </div>`,
  }),
};

/** Since 3.59: helper text or error beside the character counter and without it, on the page. */
export const HelperAndCounterDe: Story = {
  name: 'Helper and Counter (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.59: the helper text or the error sits 1 px below the footer top in every `lc-textarea`, as in `lc-input`: beside the character counter it starts on the counter\'s top, on the page and on an `lc-hero` band (*Layout/Hero › Fields on the Band*). The message column takes the counter\'s font size; before, the line box of the inherited size pushed the text 5 px below the counter on a 16 px page (2 px at 360 and 6 px at 1280 px inside an `lc-hero`) and, without a counter (last field), 6 px below the footer top. A wrapped helper keeps the counter\'s line height.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px; max-width: 480px;">
        <lc-textarea label="Nachricht" [required]="true" helperText="Höchstens 200 Zeichen." [maxLength]="200" [showCharacterCount]="true" [rows]="3"></lc-textarea>
        <lc-textarea label="Begründung" helperText="Beschreiben Sie kurz, warum die Pflanzenschutzkategorie geändert werden soll." [maxLength]="500" [showCharacterCount]="true" [rows]="3"></lc-textarea>
        <lc-textarea label="Kommentar" [error]="true" errorMessage="Bitte mindestens 20 Zeichen schreiben." [maxLength]="200" [showCharacterCount]="true" [rows]="3"></lc-textarea>
        <lc-textarea label="Notiz" helperText="Nur für Sie sichtbar." [rows]="3"></lc-textarea>
      </div>`,
  }),
};
