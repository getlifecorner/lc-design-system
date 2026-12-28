import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  SecurityContext,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
  viewChild,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import type { FormValueControl } from '@angular/forms/signals';
import { DomSanitizer } from '@angular/platform-browser';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import {
  ICON_BOLD,
  ICON_BRACES,
  ICON_CODE,
  ICON_H_1,
  ICON_H_2,
  ICON_H_3,
  ICON_ITALIC,
  ICON_LINK,
  ICON_LIST,
  ICON_LIST_NUMBERS,
  ICON_MINUS,
  ICON_PHOTO,
  ICON_QUOTE,
  ICON_STRIKETHROUGH,
  ICON_UNDERLINE,
} from '@lifecorner/angular-ui-kit/icons';
import { FieldErrorComponent, FieldErrors, FieldValidatorsDirective, focusLeft, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';
import { isSafeImageUrl, isSafeLinkUrl } from '@lifecorner/angular-ui-kit/internal/url';
import { nameWithText } from '@lifecorner/angular-ui-kit/internal/a11y';

export type RichTextEditorMode = 'rich' | 'markdown' | 'split';
export type ToolbarAction =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strikethrough'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'ul'
  | 'ol'
  | 'blockquote'
  | 'code'
  | 'codeblock'
  | 'link'
  | 'image'
  | 'hr';

export interface ToolbarConfig {
  actions: ToolbarAction[];
}

/** The group a toolbar action belongs to; a divider separates neighbouring groups (4.0). */
function actionGroup(action: ToolbarAction): string {
  if (action === 'bold' || action === 'italic' || action === 'underline' || action === 'strikethrough') return 'marks';
  if (action === 'h1' || action === 'h2' || action === 'h3') return 'headings';
  if (action === 'link' || action === 'image' || action === 'hr') return 'inserts';
  return 'blocks';
}

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escapes text for HTML — every character that could open a tag or an attribute. */
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
}

/**
 * The URL as it may go into `href`/`src`, or null if it must not: only relative
 * URLs and the allow-listed schemes pass (see `safe-url.ts`), so a link in
 * user-supplied markdown can never run script when clicked.
 */
function safeUrl(url: string, image = false): string | null {
  const value = url.trim();
  if (!value) return null;
  return (image ? isSafeImageUrl(value) : isSafeLinkUrl(value)) ? value : null;
}

// Private-use characters hold the place of code while the rest is converted.
const CODE_BLOCK = '\uE000';
const CODE_INLINE = '\uE001';
const CODE_END = '\uE002';
const CODE_MARK = /[\uE000\uE001](\d+)\uE002/g;

/** A line that is no block of its own: no heading, list, rule, quote or code block. */
const TEXT_LINE = /^(?!<(?:h[1-3]|ul|ol|hr|blockquote)\b|\uE000)(?=.*\S).+$/gm;

/** The lines of a Markdown list as items, without their markers. */
function listItems(lines: string): string {
  return lines.split('\n').map((line) => `<li>${line.replace(/^(?:-|\d+\.) /, '')}</li>`).join('');
}

/** A list without another one in it. */
const INNER_LIST = /<(ul|ol)\b([^>]*)>((?:(?!<(?:ul|ol)\b)[\s\S])*?)<\/\1>/i;

/** A list as Markdown lines, with `-` or its numbers. The blank line ends it, so the text below isn't part of it. */
function markdownList(tag: string, attributes: string, items: string): string {
  let number = Number(/\bstart="?(\d+)/i.exec(attributes)?.[1] ?? 1);
  const marker = () => (tag.toLowerCase() === 'ol' ? `${number++}.` : '-');
  return `\n${items.replace(/<li[^>]*>([\s\S]*?)<\/li>\s*/gi, (_m, text: string) => `${marker()} ${text.trim()}\n`)}\n`;
}

const DEFAULT_TOOLBAR: ToolbarConfig = {
  actions: [
    'bold',
    'italic',
    'underline',
    'strikethrough',
    'h1',
    'h2',
    'h3',
    'ul',
    'ol',
    'blockquote',
    'code',
    'codeblock',
    'link',
    'hr',
  ],
};

/** What a toolbar action inserts without a selection (`insertTexts` overrides single ones). */
const DEFAULT_INSERT_TEXTS: Partial<Record<ToolbarAction, string>> = {
  bold: 'bold text',
  italic: 'italic text',
  underline: 'underlined text',
  strikethrough: 'strikethrough',
  h1: 'Heading 1',
  h2: 'Heading 2',
  h3: 'Heading 3',
  ul: 'List item',
  ol: 'List item',
  blockquote: 'Quote',
  code: 'code',
  codeblock: 'code',
  link: 'link text',
  image: 'alt text',
};

/**
 * Rich Text Editor with Markdown support.
 *
 * Use it for Markdown the reader writes, with a toolbar or a preview. Plain
 * multi-line text without formatting goes in `lc-textarea`.
 *
 * Supports three modes:
 * - `rich`: WYSIWYG editing with toolbar
 * - `markdown`: Raw markdown editing with syntax highlighting
 * - `split`: Side-by-side markdown and preview
 *
 * Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]`
 * (since 4.0 as a `FormValueControl`). The value is always Markdown.
 *
 * The built-in markdown → HTML conversion escapes the source before it applies
 * any markup and only lets http(s)/mailto/tel and relative URLs through as
 * links, so markdown that arrives from a server or another user cannot inject
 * markup or script. The result is additionally run through Angular's HTML
 * sanitizer before it reaches the DOM.
 *
 * @example
 * ```html
 * <lc-rich-text-editor
 *   [(ngModel)]="content"
 *   mode="split"
 *   placeholder="Write something..." />
 * ```
 */
@Component({
  selector: 'lc-rich-text-editor',
  standalone: true,
  imports: [CommonModule, FieldErrorComponent, IconComponent],
  viewProviders: [
    ɵprovideKitIcons([
      ICON_BOLD,
      ICON_BRACES,
      ICON_CODE,
      ICON_H_1,
      ICON_H_2,
      ICON_H_3,
      ICON_ITALIC,
      ICON_LINK,
      ICON_LIST,
      ICON_LIST_NUMBERS,
      ICON_MINUS,
      ICON_PHOTO,
      ICON_QUOTE,
      ICON_STRIKETHROUGH,
      ICON_UNDERLINE,
    ]),
  ],
  templateUrl: './rich-text-editor.component.html',
  styleUrl: './rich-text-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
})
export class RichTextEditorComponent implements OnChanges, FormValueControl<string> {
  private static nextId = 0;

  /**
   * The text as Markdown, two-way bindable since 4.0 (`[(value)]`). Emits
   * `valueChange` for every change the user makes.
   * @default ''
   */
  readonly value = model<string>('');

  /**
   * Editor mode
   * @default 'rich'
   */
  mode = input<RichTextEditorMode>('rich');

  /**
   * Label above the field (since 4.0): it names the editing surface, and a click
   * on it puts the caret there, as in every other field.
   * @default ''
   */
  readonly label = input<string>('');

  /**
   * Accessible name of the editing surface where no `label` shows (since 4.0).
   * Without either, the placeholder names the rich text and
   * `markdownEditorAriaLabel` the Markdown source.
   * @default undefined
   */
  readonly ariaLabel = input<string>();

  /**
   * A line under the field that helps to fill it (since 4.0). It describes the
   * editing surface; an error message takes its place.
   * @default ''
   */
  readonly helperText = input<string>('');

  /**
   * Error message below the field (since 4.1). It replaces the helper text, marks
   * the field invalid and is tied to it with `aria-describedby`. A set `error`
   * wins over the errors of the form.
   * @default undefined
   */
  readonly error = input<string>();

  /**
   * Placeholder text
   * @default 'Start typing...'
   */
  placeholder = input<string>('Start typing...');

  /**
   * Minimum height in px
   * @default 200
   */
  minHeight = input<number>(200);

  /**
   * Maximum height in px (0 = unlimited)
   * @default 0
   */
  maxHeight = input<number>(0);

  /**
   * Whether the editor is disabled. Since 3.65 the mode buttons are natively disabled too.
   * @default false
   */
  disabled = input<boolean>(false);

  /**
   * Whether the text can only be read. Since 4.0 the formatting buttons are gone then; the modes stay.
   * @default false
   */
  readonly = input<boolean>(false);

  /**
   * The actions of the toolbar, in their order; a divider separates the groups.
   * @default every action except `image`
   */
  toolbar = input<ToolbarConfig>(DEFAULT_TOOLBAR);

  /**
   * Whether to show word count
   * @default true
   */
  showWordCount = input<boolean>(true);

  /**
   * Tooltips and accessible names of the toolbar actions, by action
   * (`{ bold: 'Fett' }`); missing ones keep the English default. A visible
   * button label with letters or digits that the title doesn't contain is
   * appended (`Heading 1, H1`, WCAG 2.5.3 Label in Name).
   * @default {}
   */
  actionTitles = input<Partial<Record<ToolbarAction, string>>>({});

  /**
   * Text of the dialog that asks for a link's address in the rich-text mode (since 3.64).
   * @default 'Enter URL:'
   */
  linkPromptLabel = input('Enter URL:');

  /**
   * Text of the dialog that asks for an image's address in the rich-text mode (since 3.65).
   * @default 'Enter image URL:'
   */
  imagePromptLabel = input('Enter image URL:');

  /**
   * Sample text the Markdown toolbar inserts without a selection, by action
   * (`{ bold: 'fetter Text' }`, since 3.64); missing ones keep the English
   * default. `hr` inserts no text.
   * @default {}
   */
  insertTexts = input<Partial<Record<ToolbarAction, string>>>({});

  /**
   * Label of the rich-text mode button.
   * @default 'Rich'
   */
  richModeLabel = input('Rich');

  /**
   * Tooltip of the rich-text mode button.
   * @default 'Rich Text'
   */
  richModeTitle = input('Rich Text');

  /**
   * Label of the Markdown mode button.
   * @default 'MD'
   */
  markdownModeLabel = input('MD');

  /**
   * Tooltip of the Markdown mode button.
   * @default 'Markdown'
   */
  markdownModeTitle = input('Markdown');

  /**
   * Label of the split-view mode button.
   * @default 'Split'
   */
  splitModeLabel = input('Split');

  /**
   * Tooltip of the split-view mode button.
   * @default 'Split View'
   */
  splitModeTitle = input('Split View');

  /**
   * Accessible name of the Markdown text area.
   * @default 'Markdown editor'
   */
  markdownEditorAriaLabel = input('Markdown editor');

  /**
   * Unit after the word count (`showWordCount`).
   * @default 'words'
   */
  wordsLabel = input('words');

  /**
   * Unit after the character count (`showWordCount`).
   * @default 'characters'
   */
  charactersLabel = input('characters');

  /**
   * The errors of the bound form field (since 4.0). Angular's forms set it
   * (`[formField]`, `[formControl]`, `[(ngModel)]`), so don't bind it yourself
   * there: the first message shows below the field once the user has been in it.
   * A set `error` wins.
   * @default []
   */
  readonly errors = input<FieldErrors>([]);

  /**
   * Whether the user has been in the field (since 4.0), set by Angular's forms.
   * While it is `false`, errors of the form stay hidden, so a new form does not
   * open in red. Without a form `errors` and `invalid` show at once.
   * @default true
   */
  readonly touched = input<boolean>(true);

  /**
   * Marks the field invalid without a message (since 4.0), as in `lc-input`:
   * error border and `aria-invalid="true"`. Angular's forms set it.
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /**
   * Whether a value is required (since 4.0): sets `aria-required="true"` on the
   * editing surfaces and, with `label` and `showRequiredIndicator`, a `*` after the
   * label. Under `[formField]` the schema's required rule sets it instead.
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Whether a required field shows the `*` after its label (since 4.0). Set it to
   * `false` where the form says in words which fields are required.
   * @default true
   */
  readonly showRequiredIndicator = input<boolean>(true);

  /**
   * Emitted when the focus leaves the field (since 4.0): Angular's forms mark
   * the control as touched.
   */
  readonly touch = output<void>();

  private readonly editorArea = viewChild<ElementRef<HTMLTextAreaElement>>('editorArea');
  private readonly richArea = viewChild<ElementRef<HTMLDivElement>>('richArea');
  private readonly toolbarArea = viewChild<ElementRef<HTMLElement>>('toolbarArea');
  private readonly sanitizer = inject(DomSanitizer);

  private readonly fieldId = `lc-rich-text-editor-${++RichTextEditorComponent.nextId}`;
  protected readonly labelId = `${this.fieldId}-label`;
  protected readonly helperId = `${this.fieldId}-helper`;
  protected readonly errorId = `${this.fieldId}-error`;

  /** The `error`, else what the bound form reports once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched, this.error);

  /** In a form the field shows the value of the form: a value it sets back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value');

  /** What describes the editing surface: the error message, or the helper text it replaces. */
  protected readonly describedBy = computed(() => {
    if (this.formError().message) return this.errorId;
    return this.helperText() ? this.helperId : null;
  });

  /** The name of a surface without a visible label: `ariaLabel`, or the surface's own words. */
  protected surfaceName(own: string): string | null {
    return this.label() ? null : this.ariaLabel() || own;
  }

  /** The markdown in use; a form writes `null` for an empty field. */
  protected readonly markdown = computed(() => this.value() ?? '');

  /** The rich area that holds the text, and the markdown it shows. */
  private shown?: { area: HTMLElement; markdown: string };

  /** Current active mode: follows the `mode` input until the user toggles it. */
  protected activeMode = linkedSignal<RichTextEditorMode>(() => this.mode());

  /** Whether the content can currently be edited at all. */
  protected readonly editable = computed(() => !this.disabled() && !this.readonly());

  /** Word count */
  protected wordCount = computed(() => {
    const text = this.markdown().trim();
    if (!text) return 0;
    return text.split(/\s+/).length;
  });

  /** Character count */
  protected charCount = computed(() => this.markdown().length);

  /**
   * Rendered HTML from markdown — escaped by the converter and, on top of that,
   * passed through Angular's HTML sanitizer, so it is safe to assign to
   * `innerHTML` directly.
   */
  protected renderedHtml = computed(() => this.sanitizeHtml(this.markdownToHtml(this.markdown())));

  constructor() {
    // The rich area lives inside an `@switch`, so it comes and goes with the
    // mode. Whenever it (re)appears, it starts empty and has to be filled from
    // the markdown, and again when the value changes from outside. What the user
    // types is in the area already: rendering it again would wipe the caret.
    effect(() => {
      const area = this.richArea()?.nativeElement;
      const markdown = this.markdown();
      if (!area || (this.shown?.area === area && this.shown.markdown === markdown)) return;
      untracked(() => {
        area.innerHTML = this.renderedHtml();
        this.shown = { area, markdown };
      });
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
  }

  /** Takes over what the user entered and reports a change once; the form may answer with another value. */
  private take(value: string): void {
    this.value.set(value);
    this.written.chosen();
  }

  /**
   * Moves the focus into the field (since 4.0), as in `lc-input`: Angular's forms
   * call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    (this.richArea() ?? this.editorArea())?.nativeElement.focus(options);
  }

  // -- Mode switching --
  protected switchMode(mode: RichTextEditorMode): void {
    // Entering rich mode: the effect in the constructor renders the markdown
    // into the freshly created rich area.
    this.activeMode.set(mode);
  }

  // -- Toolbar actions --
  protected onToolbarAction(action: ToolbarAction): void {
    if (!this.editable()) return;

    if (this.activeMode() === 'rich') {
      this.execRichCommand(action);
    } else {
      this.insertMarkdownSyntax(action);
    }
  }

  private execRichCommand(action: ToolbarAction): void {
    switch (action) {
      case 'bold':
        document.execCommand('bold');
        break;
      case 'italic':
        document.execCommand('italic');
        break;
      case 'underline':
        document.execCommand('underline');
        break;
      case 'strikethrough':
        document.execCommand('strikeThrough');
        break;
      case 'h1':
        document.execCommand('formatBlock', false, 'h1');
        break;
      case 'h2':
        document.execCommand('formatBlock', false, 'h2');
        break;
      case 'h3':
        document.execCommand('formatBlock', false, 'h3');
        break;
      case 'ul':
        document.execCommand('insertUnorderedList');
        break;
      case 'ol':
        document.execCommand('insertOrderedList');
        break;
      case 'blockquote':
        document.execCommand('formatBlock', false, 'blockquote');
        break;
      case 'code':
        document.execCommand('insertHTML', false, '<code>' + this.getSelection() + '</code>');
        break;
      case 'codeblock':
        document.execCommand('insertHTML', false, '<pre><code>' + this.getSelection() + '</code></pre>');
        break;
      case 'link': {
        const url = prompt(this.linkPromptLabel());
        if (url) document.execCommand('createLink', false, url);
        break;
      }
      case 'image':
        if (!this.insertRichImage()) return;
        break;
      case 'hr':
        document.execCommand('insertHorizontalRule');
        break;
    }
    this.syncFromRich();
  }

  /**
   * Asks for an image's address and puts the image at the caret (at the end of the text
   * without one). It is built as an element, never from an HTML string, and only for an
   * address the markdown conversion shows too (`safeUrl`). A selection becomes its
   * alternative text. `false` when nothing was inserted.
   */
  private insertRichImage(): boolean {
    const area = this.richArea()?.nativeElement;
    // Control characters go first: a browser drops a tab inside `java⇥script:`.
    const src = area && safeUrl((prompt(this.imagePromptLabel()) ?? '').replace(/\p{Cc}/gu, ''), true);
    if (!src) return false;

    const selection = document.getSelection();
    let range = selection?.rangeCount ? selection.getRangeAt(0) : null;
    if (!range || !area.contains(range.commonAncestorContainer)) {
      range = document.createRange();
      range.selectNodeContents(area);
      range.collapse(false);
    }
    const image = document.createElement('img');
    // `alt` first: `htmlToMarkdown` reads the attributes in this order.
    image.setAttribute('alt', range.toString().replace(/\s+/g, ' ').trim());
    // Brackets would end the address in the markdown (`![alt](address)`).
    image.setAttribute('src', src.replace(/\(/g, '%28').replace(/\)/g, '%29'));
    range.deleteContents();
    range.insertNode(image);
    range.collapse(false);
    selection?.removeAllRanges();
    selection?.addRange(range);
    return true;
  }

  private insertMarkdownSyntax(action: ToolbarAction): void {
    const textarea = this.editorArea()?.nativeElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = this.markdown();
    const selected = text.substring(start, end);
    const content = selected || this.insertTexts()[action] || DEFAULT_INSERT_TEXTS[action] || '';

    let insertion = '';
    let cursorOffset = 0;

    switch (action) {
      case 'bold':
        insertion = `**${content}**`;
        cursorOffset = selected ? insertion.length : 2;
        break;
      case 'italic':
        insertion = `*${content}*`;
        cursorOffset = selected ? insertion.length : 1;
        break;
      case 'underline':
        insertion = `<u>${content}</u>`;
        cursorOffset = selected ? insertion.length : 3;
        break;
      case 'strikethrough':
        insertion = `~~${content}~~`;
        cursorOffset = selected ? insertion.length : 2;
        break;
      case 'h1':
        insertion = `# ${content}`;
        cursorOffset = insertion.length;
        break;
      case 'h2':
        insertion = `## ${content}`;
        cursorOffset = insertion.length;
        break;
      case 'h3':
        insertion = `### ${content}`;
        cursorOffset = insertion.length;
        break;
      case 'ul':
        insertion = `- ${content}`;
        cursorOffset = insertion.length;
        break;
      case 'ol':
        insertion = `1. ${content}`;
        cursorOffset = insertion.length;
        break;
      case 'blockquote':
        insertion = `> ${content}`;
        cursorOffset = insertion.length;
        break;
      case 'code':
        insertion = `\`${content}\``;
        cursorOffset = selected ? insertion.length : 1;
        break;
      case 'codeblock':
        insertion = `\`\`\`\n${content}\n\`\`\``;
        cursorOffset = 4;
        break;
      case 'link':
        insertion = `[${content}](url)`;
        cursorOffset = selected ? insertion.length - 5 : 1;
        break;
      case 'image':
        insertion = `![${content}](url)`;
        cursorOffset = selected ? insertion.length - 5 : 2;
        break;
      case 'hr':
        insertion = `\n---\n`;
        cursorOffset = insertion.length;
        break;
    }

    const newText = text.substring(0, start) + insertion + text.substring(end);
    this.take(newText);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + cursorOffset, start + cursorOffset);
    });
  }

  // -- Content input handlers --
  protected onMarkdownInput(event: Event): void {
    this.take((event.target as HTMLTextAreaElement).value);
  }

  protected onRichInput(): void {
    this.syncFromRich();
  }

  /** Marks the control touched once the focus leaves the field (not when it moves to the toolbar and back). */
  protected onBlur(event: FocusEvent): void {
    const own = [this.toolbarArea(), this.richArea(), this.editorArea()].map((part) => part?.nativeElement);
    if (focusLeft(event, ...own)) this.touch.emit();
  }

  private syncFromRich(): void {
    const el = this.richArea()?.nativeElement;
    if (!el) return;
    const md = this.htmlToMarkdown(el.innerHTML);
    this.shown = { area: el, markdown: md };
    this.take(md);
  }

  /**
   * Angular's HTML sanitizer, as the last line of defence behind the escaping
   * `markdownToHtml` does itself: whatever it might miss, this strips.
   */
  private sanitizeHtml(html: string): string {
    return this.sanitizer.sanitize(SecurityContext.HTML, html) ?? '';
  }

  private getSelection(): string {
    return window.getSelection()?.toString() || '';
  }

  // -- Toolbar label helpers --
  /** The actions no letter or sign stands for. */
  // 4.0: one glyph per action (Tabler outline names, served with the set; the inline
  // set has only link, photo, code and minus). Headings are glyphs too, so a
  // label like "H1" no longer shows; its accessible name carries the text.
  protected readonly actionIcons: Partial<Record<ToolbarAction, string>> = {
    bold: 'bold',
    italic: 'italic',
    underline: 'underline',
    strikethrough: 'strikethrough',
    h1: 'h-1',
    h2: 'h-2',
    h3: 'h-3',
    ul: 'list',
    ol: 'list-numbers',
    blockquote: 'quote',
    code: 'code',
    codeblock: 'braces',
    link: 'link',
    image: 'photo',
    hr: 'minus',
  };

  /** The marks at the caret, so a mark button shows the pressed tint (4.0). */
  protected readonly activeMarks = signal<ReadonlySet<ToolbarAction>>(new Set());

  private static readonly markCommands: Partial<Record<ToolbarAction, string>> = {
    bold: 'bold',
    italic: 'italic',
    underline: 'underline',
    strikethrough: 'strikeThrough',
  };

  /** Whether an action is a mark that reports its state (`aria-pressed`). */
  protected isMarkAction(action: ToolbarAction): boolean {
    return action in RichTextEditorComponent.markCommands;
  }

  /** Reads the marks at the caret from the rich area (on focus, keys, pointer, after an action). */
  protected refreshActiveMarks(): void {
    if (this.activeMode() !== 'rich' || typeof document === 'undefined') return;
    const on = new Set<ToolbarAction>();
    for (const [action, command] of Object.entries(RichTextEditorComponent.markCommands) as [ToolbarAction, string][]) {
      // jsdom and old engines lack the command state; then nothing is pressed.
      if (typeof document.queryCommandState === 'function' && document.queryCommandState(command)) on.add(action);
    }
    this.activeMarks.set(on);
  }

  /** Dividers go between the groups marks · headings · blocks · inserts (4.0). */
  protected startsGroup(index: number): boolean {
    const actions = this.toolbar().actions;
    return index > 0 && actionGroup(actions[index - 1]) !== actionGroup(actions[index]);
  }

  protected getActionLabel(action: ToolbarAction): string {
    const labels: Partial<Record<ToolbarAction, string>> = {
      bold: 'B',
      italic: 'I',
      underline: 'U',
      strikethrough: 'S',
      h1: 'H1',
      h2: 'H2',
      h3: 'H3',
      ul: '•',
      ol: '1.',
      blockquote: '"',
      code: '<>',
      codeblock: '{ }',
      hr: '—',
    };
    return labels[action] ?? '';
  }

  protected getActionTitle(action: ToolbarAction): string {
    const titles: Record<ToolbarAction, string> = {
      bold: 'Bold',
      italic: 'Italic',
      underline: 'Underline',
      strikethrough: 'Strikethrough',
      h1: 'Heading 1',
      h2: 'Heading 2',
      h3: 'Heading 3',
      ul: 'Unordered List',
      ol: 'Ordered List',
      blockquote: 'Blockquote',
      code: 'Inline Code',
      codeblock: 'Code Block',
      link: 'Insert Link',
      image: 'Insert Image',
      hr: 'Horizontal Rule',
    };
    return this.actionTitles()[action] || titles[action] || action;
  }

  /**
   * Tooltip and accessible name of a toolbar button (WCAG 2.5.3 Label in Name):
   * the title, then the visible label when it has letters or digits the title
   * doesn't contain (`Heading 1, H1`). Symbol labels keep the title.
   */
  protected getActionName(action: ToolbarAction): string {
    // 4.0: a glyph has no visible text, so the title is the whole name.
    if (this.actionIcons[action]) return this.getActionTitle(action);
    return nameWithText(this.getActionTitle(action), this.getActionLabel(action));
  }

  // -- Markdown <-> HTML conversion (simple built-in) --
  /**
   * Converts the editor's markdown subset to HTML. The source is HTML-escaped
   * *first*, so nothing in it can open a tag or an attribute; the conversions
   * below then only ever add markup of their own. Raw HTML in the markdown is
   * therefore shown as text — with one exception, `<u>`, which the toolbar's
   * underline action emits (markdown has no underline) and which is let back
   * through in escaped form only.
   */
  protected markdownToHtml(md: string): string {
    if (!md) return '';

    let html = escapeHtml(md);

    // Code first and out of the way, so nothing below changes what stands in it.
    const code: string[] = [];
    const keep = (mark: string, markup: string) => `${mark}${code.push(markup) - 1}${CODE_END}`;
    html = html.replace(/```(\w*)\n([\s\S]*?)```/g, (_m, lang: string, text: string) =>
      keep(CODE_BLOCK, `<pre><code class="language-${lang}">${text}</code></pre>`)
    );
    html = html.replace(/`(.+?)`/g, (_m, text: string) => keep(CODE_INLINE, `<code>${text}</code>`));

    // Headings
    html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');

    // Horizontal rule
    html = html.replace(/^---$/gm, '<hr>');

    // Bold/Italic
    html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    html = html.replace(/~~(.+?)~~/g, '<del>$1</del>');

    // Underline: the one raw tag the editor itself writes into the markdown.
    html = html.replace(/&lt;u&gt;(.+?)&lt;\/u&gt;/g, '<u>$1</u>');

    // Links and images. Only safe URLs become attributes; anything else is
    // shown as its text — a `javascript:` link that just isn't a link is far
    // better than one that runs. Quotes are already escaped (see above), so
    // the URL cannot break out of the attribute either.
    html = html.replace(/!\[(.*?)\]\((.+?)\)/g, (_m, alt: string, src: string) => {
      const url = safeUrl(src, true);
      return url ? `<img alt="${alt}" src="${url}" />` : alt;
    });
    html = html.replace(/\[(.+?)\]\((.+?)\)/g, (_m, text: string, href: string) => {
      const url = safeUrl(href);
      return url ? `<a href="${url}">${text}</a>` : text;
    });

    // Blockquotes — the marker is `&gt;` by now, the source having been escaped.
    html = html.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>');

    // Lists: lines with the same kind of marker that follow each other are one list.
    html = html.replace(/^- .+(?:\n- .+)*/gm, (lines) => `<ul>${listItems(lines)}</ul>`);
    html = html.replace(/^\d+\. .+(?:\n\d+\. .+)*/gm, (lines) => {
      const start = Number.parseInt(lines, 10);
      return `<ol${start === 1 ? '' : ` start="${start}"`}>${listItems(lines)}</ol>`;
    });

    // Paragraphs: every line that isn't a block already.
    html = html.replace(TEXT_LINE, '<p>$&</p>');

    return html.replace(CODE_MARK, (mark, i: string) => code[Number(i)] ?? mark).trim();
  }

  private htmlToMarkdown(html: string): string {
    if (!html) return '';

    let md = html;

    // Block elements
    md = md.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n');
    md = md.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n');
    md = md.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n');
    md = md.replace(/<hr\s*\/?>/gi, '---\n');
    md = md.replace(/<blockquote[^>]*>(.*?)<\/blockquote>/gi, '> $1\n');
    md = md.replace(/<pre><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, '```\n$1\n```\n');

    // Lists, from the inside out: a list in a list becomes lines of the outer one.
    while (INNER_LIST.test(md)) md = md.replace(INNER_LIST, (_m, tag: string, attributes: string, items: string) => markdownList(tag, attributes, items));
    md = md.replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n');

    // Inline
    md = md.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**');
    md = md.replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**');
    md = md.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*');
    md = md.replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*');
    md = md.replace(/<del[^>]*>(.*?)<\/del>/gi, '~~$1~~');
    md = md.replace(/<u[^>]*>(.*?)<\/u>/gi, '<u>$1</u>');
    md = md.replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`');
    md = md.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)');
    md = md.replace(/<img[^>]*alt="([^"]*)"[^>]*src="([^"]*)"[^>]*\/?>/gi, '![$1]($2)');

    // Paragraphs and line breaks
    md = md.replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n');
    md = md.replace(/<br\s*\/?>/gi, '\n');
    md = md.replace(/<div[^>]*>(.*?)<\/div>/gi, '$1\n');

    // Strip remaining HTML tags
    md = md.replace(/<[^>]+>/g, '');

    // Decode HTML entities
    md = md.replace(/&amp;/g, '&');
    md = md.replace(/&lt;/g, '<');
    md = md.replace(/&gt;/g, '>');
    md = md.replace(/&quot;/g, '"');
    md = md.replace(/&nbsp;/g, ' ');

    // Normalize whitespace
    md = md.replace(/\n{3,}/g, '\n\n');

    return md.trim();
  }
}
