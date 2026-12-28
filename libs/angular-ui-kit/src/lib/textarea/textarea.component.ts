import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  OutputRef,
  PLATFORM_ID,
  afterRenderEffect,
  computed,
  inject,
  input,
  model,
  output,
  viewChild,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { isPlatformServer } from '@angular/common';
import type { FormValueControl } from '@angular/forms/signals';
import { FieldErrors, FieldValidatorsDirective, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';

/** Counter for generated ids: they follow creation order, so prerendered HTML is the same in every build. */
let nextUniqueId = 0;

/**
 * Textarea component for multi-line text input.
 *
 * Use for plain multi-line text; text the reader sees formatted (Markdown with a toolbar or a preview) goes in `lc-rich-text-editor`.
 *
 * Features:
 * - Variant styles (outline, filled)
 * - Size presets (xs, sm, md, lg)
 * - Auto-resize with configurable min/max rows
 * - Character count display with maxLength
 * - Validation error message and helper text
 * - Disabled and readonly states
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]` (since 4.0 as a `FormValueControl`)
 * - Plain form posts without JavaScript: `name`, and a `value` that is
 *   prerendered into the native `<textarea>`
 * - `focus()` (since 3.35): moves the focus into the native `<textarea>` when a
 *   form opens or after a rejected save (WCAG 2.4.3)
 * - Since 3.48: CSS hooks `--lc-textarea-padding` (default per size: xs 4/8,
 *   sm 6/12, md 8/15, lg 10/20 px) and `--lc-textarea-min-height` (4/5/6/7
 *   rem; one line 0). The line is `--lc-line-height-normal` (1.5, defined by the
 *   theme since 3.48)
 * - Since 4.0 a one-line field is as high as an input of its size, so it lines up
 *   with a button of the same size beside it
 *
 * @example
 * ```html
 * <lc-textarea placeholder="Enter message" [autoResize]="true" [(ngModel)]="message" />
 * <lc-textarea label="Message" name="message" [required]="true" [value]="draft" />
 * ```
 */
@Component({
  selector: 'lc-textarea',
  standalone: true,
  imports: [],
  templateUrl: './textarea.component.html',
  styleUrl: './textarea.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
})
// `name` may be unset here (no attribute); Angular's type wants a string.
export class TextareaComponent implements OnChanges, Omit<FormValueControl<string>, 'name'> {
  private readonly textareaElement = viewChild<ElementRef<HTMLTextAreaElement>>('textarea');

  private readonly isServer = isPlatformServer(inject(PLATFORM_ID));

  /**
   * Visual variant of the textarea
   * @default 'outline'
   */
  readonly variant = input<'outline' | 'filled'>('outline');

  /**
   * Size of the textarea
   * @default 'md'
   */
  readonly size = input<'xs' | 'sm' | 'md' | 'lg'>('md');

  /**
   * Whether the textarea is disabled
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * Error text below the field, in place of the helper text (since 4.0). It marks the
   * field invalid (error border, `aria-invalid="true"`). For the state without a text
   * use `invalid`. A set `error` wins over the message of a bound form.
   * @default undefined
   */
  readonly error = input<string>();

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
   * Emitted when the focus leaves the field (since 4.0): Angular's forms mark
   * the control as touched.
   */
  readonly touch = output<void>();

  /**
   * Whether the textarea is required. With Signal Forms the schema's
   * `required()` sets it. Beside `[formControl]` and `formControlName` it only
   * marks the field: add `Validators.required` to the control.
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Show the `*` after the label of a `required` field. `false` keeps the
   * required semantics (`required`, `aria-required`) without the asterisk —
   * for forms where every field is required.
   * @default true
   */
  readonly showRequiredIndicator = input<boolean>(true);

  /**
   * Id of the native `<textarea>`. The label's `for`, the error
   * (`<id>-error`), the helper text (`<id>-helper`) and `aria-describedby`
   * derive from it, so an error summary can link to the field
   * (`<a href="#contact-message">`) and prerendered HTML is the same in every
   * build. Unique in the document, no spaces. Unset (or empty) = a generated
   * `lc-textarea-<n>`, which follows creation order (on the server it keeps
   * counting across prerendered routes): set it on prerendered pages.
   * @default generated (lc-textarea-<n>)
   */
  readonly controlId = input<string | undefined>(undefined);

  /**
   * Announce the error message the moment it appears (`role="alert"` on the
   * message). Set `false` when an `lc-alert` error summary above the form
   * already announces the errors (a page re-rendered after a failed submit,
   * e.g. 422), so they aren't read twice. The message stays visible, stays
   * linked through `aria-describedby` (read with the field), and the control
   * keeps `aria-invalid`.
   * @default true
   */
  readonly announceError = input<boolean>(true);

  /**
   * Whether the textarea is readonly
   * @default false
   */
  readonly readonly = input<boolean>(false);

  /**
   * Placeholder text
   * @default ''
   */
  readonly placeholder = input<string>('');

  /**
   * Label text displayed above the textarea
   * @default ''
   */
  readonly label = input<string>('');

  /**
   * Helper text displayed below the textarea; an error text replaces it.
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * ARIA label for accessibility
   * @default undefined
   */
  readonly ariaLabel = input<string | undefined>(undefined);

  /**
   * Native `name` of the inner `<textarea>`, so a form posts the text without
   * JavaScript. Unset = no attribute. A `disabled` textarea is not posted
   * (HTML); use `readonly` to post a fixed text.
   * @default undefined
   */
  readonly name = input<string>();

  /**
   * Number of visible text rows. `1` is the one-line mode (since 3.43, e.g. a
   * chat composer beside a send button): the field is as high as an input (36 px at md), with no 4–7 rem floor; with `autoResize` it grows to `maxRows`,
   * then scrolls, and the prerendered `<textarea>` already has `rows="1"`.
   * @default 3
   */
  readonly rows = input<number>(3);

  /**
   * Maximum number of characters allowed
   * @default undefined
   */
  readonly maxLength = input<number | undefined>(undefined);

  /**
   * Whether to show character count
   * @default false
   */
  readonly showCharacterCount = input<boolean>(false);

  /**
   * Whether to automatically resize based on content
   * @default false
   */
  readonly autoResize = input<boolean>(false);

  /**
   * Minimum number of rows for auto-resize. `1` with `autoResize` is the
   * one-line mode (since 3.43): one line plus padding, no 4–7 rem floor,
   * growing to `maxRows`.
   * @default 3
   */
  readonly minRows = input<number>(3);

  /**
   * Maximum number of rows for auto-resize. A field at this height scrolls
   * (since 3.43; it used to clip the rest).
   * @default undefined
   */
  readonly maxRows = input<number | undefined>(undefined);

  /**
   * Current text, two-way bindable (`[value]` / `[(value)]`). It pre-fills the
   * native textarea, in prerendered HTML too, so a server-rendered page can
   * keep a visitor's text. Emits `valueChange` once per keystroke that changes
   * the text; a value written by a bound form does not emit (since 4.0). With a
   * form control, the control's value wins; don't bind both.
   * @default ''
   */
  readonly value = model<string>('');

  /**
   * The model's change output as a class property, so code that subscribes to
   * it (`textarea.valueChange.subscribe(…)`, `outputToObservable(…)`) keeps
   * compiling as in 3.9. Template bindings `(valueChange)` use the model.
   */
  readonly valueChange: OutputRef<string> = this.value;

  /** Generated id, taken once per instance (also with `controlId`), so later ids don't shift. */
  private readonly generatedId = `lc-textarea-${nextUniqueId++}`;

  private readonly resolvedId = computed(() => this.controlId() || this.generatedId);

  /** Id of the native textarea: `controlId`, or the generated `lc-textarea-<n>`. Links label, error and helper text to it. */
  get textareaId(): string {
    return this.resolvedId();
  }

  /** Id of the error message: `<textareaId>-error`. */
  get errorId(): string {
    return `${this.resolvedId()}-error`;
  }

  /** Id of the helper text: `<textareaId>-helper`. */
  get helperId(): string {
    return `${this.resolvedId()}-helper`;
  }

  /** The error the bound form reports, once the user has been in the field (since 4.0). */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched);

  /** In a form the field shows the value of the form: a value it sets back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value');

  /** Error state: the own `error` or `invalid`, or an error of the bound form. */
  protected readonly hasError = computed(() => !!this.error() || this.formError().shown);

  /** The message below the field: the own `error`, else the one of the form. */
  protected readonly shownError = computed(() => this.error() || this.formError().message);

  /**
   * The native textarea's value. On the server a leading line break gets one
   * extra `\n`: the HTML parser drops the first line break after `<textarea>`,
   * and the server's DOM serialiser doesn't add the one the HTML
   * serialisation rules require, so the prerendered page would lose it.
   */
  protected readonly renderedValue = computed(() => {
    // A form may hold `null` until the user types.
    const value = this.value() ?? '';
    return this.isServer && /^[\r\n]/.test(value) ? `\n${value}` : value;
  });

  // Computed values
  readonly currentCharacterCount = computed(() => (this.value() ?? '').length);

  readonly characterCountText = computed(() => {
    const current = this.currentCharacterCount();
    const max = this.maxLength();
    return max !== undefined ? `${current} / ${max}` : `${current}`;
  });

  readonly isOverLimit = computed(() => {
    const max = this.maxLength();
    return max !== undefined && this.currentCharacterCount() > max;
  });

  /** Whether an error message is shown (drives aria-describedby) */
  readonly showsError = computed(() => !!this.shownError());

  /** Whether the helper text is shown (error message takes precedence) */
  readonly showsHelper = computed(() => !this.showsError() && !!this.helperText());

  readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.showsError()) ids.push(this.errorId);
    if (this.showsHelper()) ids.push(this.helperId);
    return ids.length ? ids.join(' ') : null;
  });

  /**
   * Whether the footer row is rendered (since 3.43): only for a visible error,
   * a helper text or the character counter, so a field without them reserves no
   * space below it.
   */
  protected readonly showsFooter = computed(
    () => this.showsError() || this.showsHelper() || this.showCharacterCount()
  );

  /** One-line mode (since 3.43): `rows` 1, or `minRows` 1 with `autoResize`. */
  protected readonly oneLine = computed(
    () => this.rows() === 1 || (this.autoResize() && this.minRows() === 1)
  );

  /**
   * The native `rows` attribute: `rows` without auto-resize; with it none
   * (the height is measured), except `1` in one-line mode, so the prerendered
   * field is one line too (HTML's default is 2).
   */
  protected readonly rowsAttr = computed(() => {
    if (!this.autoResize()) return this.rows();
    return this.oneLine() ? 1 : null;
  });

  /**
   * Computed classes for the textarea element
   */
  readonly textareaClasses = computed(() => {
    const classes = ['lc-textarea', `lc-textarea--${this.variant()}`, `lc-textarea--${this.size()}`];

    if (this.disabled()) {
      classes.push('lc-textarea--disabled');
    }

    if (this.hasError()) {
      classes.push('lc-textarea--error');
    }

    if (this.readonly()) {
      classes.push('lc-textarea--readonly');
    }

    if (this.autoResize()) {
      classes.push('lc-textarea--auto-resize');
    }

    if (this.oneLine()) {
      classes.push('lc-textarea--one-line');
    }

    return classes.join(' ');
  });

  constructor() {
    // Re-measure after every render in which the value or the resize
    // constraints changed — this covers typing, form writes and input changes
    // without timers, and runs once the DOM already holds the new value.
    afterRenderEffect(() => {
      this.value();
      this.minRows();
      this.maxRows();
      this.oneLine();
      if (this.autoResize()) {
        this.adjustHeight();
      }
    });
  }

  /**
   * Handle input changes
   */
  onInput(value: string): void {
    if (this.disabled() || this.readonly()) {
      return;
    }

    // model.set() emits `valueChange` exactly once per actual change
    this.value.set(value);
    this.written.chosen();
  }

  /**
   * Handle blur event
   */
  onBlur(): void {
    this.touch.emit();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
  }

  /**
   * Moves the focus into the native `<textarea>` (since 3.35), e.g. when a form
   * opens with this field first, or to the field with the error after a
   * rejected save (422) (WCAG 2.4.3). `options` as for `HTMLElement.focus()`
   * (`{ preventScroll: true }`). Shows the same focus ring as a user's focus. A
   * disabled field takes no focus (it stays where it is); a read-only one does.
   * Call it once the field has rendered, e.g. `afterNextRender(() =>
   * this.note().focus(), { injector })` with `note =
   * viewChild.required(TextareaComponent)` and the page component's `injector =
   * inject(Injector)`. In an `lc-modal` that opens with the field, that call
   * runs after the dialog moved the focus to its first control. Does nothing
   * before the component has rendered.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    this.textareaElement()?.nativeElement.focus(options);
  }

  // Private helper methods
  private adjustHeight(): void {
    const textarea = this.textareaElement()?.nativeElement;
    if (!textarea) {
      return;
    }

    // Reset height to get accurate scrollHeight
    textarea.style.height = 'auto';

    // Since 3.43: the field is `border-box` and `scrollHeight` excludes the
    // border, so the content height and the `maxRows` cap add it (a one-line
    // field is one line plus its padding, and the cap is `maxRows`). The
    // `minRows` floor keeps its 3.42 value, so fields at rest keep their
    // height.
    const style = getComputedStyle(textarea);
    const border = (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0);
    const minHeight = this.rowsToHeight(textarea, this.oneLine() ? 1 : this.minRows());
    const maxRows = this.rowsToHeight(textarea, this.maxRows());
    const maxHeight = maxRows === undefined ? undefined : maxRows + border;
    let newHeight = textarea.scrollHeight + border;

    // Apply constraints
    if (minHeight !== undefined) {
      newHeight = Math.max(newHeight, minHeight);
    }
    const capped = maxHeight !== undefined && newHeight > maxHeight;
    if (maxHeight !== undefined) {
      newHeight = Math.min(newHeight, maxHeight);
    }

    textarea.style.height = `${newHeight}px`;
    // A capped field scrolls, so the rest of the text stays reachable.
    textarea.style.overflowY = capped ? 'auto' : '';
  }

  /** Pixel height for `rows` lines incl. vertical padding; undefined when it cannot be measured. */
  private rowsToHeight(textarea: HTMLTextAreaElement, rows: number | undefined): number | undefined {
    if (rows === undefined) {
      return undefined;
    }

    const style = getComputedStyle(textarea);
    const lineHeight = parseFloat(style.lineHeight);
    const paddingTop = parseFloat(style.paddingTop) || 0;
    const paddingBottom = parseFloat(style.paddingBottom) || 0;

    // 'normal' / unmeasurable line-height (e.g. jsdom) → no constraint
    if (!Number.isFinite(lineHeight)) {
      return undefined;
    }

    return lineHeight * rows + paddingTop + paddingBottom;
  }

  protected getInputValue(event: Event): string {
    return (event.target as HTMLTextAreaElement).value;
  }
}
