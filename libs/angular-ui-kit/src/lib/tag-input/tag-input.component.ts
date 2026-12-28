import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
  signal,
  computed,
  inject,
  output,
  ElementRef,
  viewChild,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FieldErrorComponent, FieldErrors, FieldHelpComponent, FieldValidatorsDirective, focusLeft, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';

/**
 * A field for a list of short texts: Enter or a comma adds a tag, Backspace in
 * the empty field removes the last one, `suggestions` complete it.
 *
 * Use for free words typed with Enter or a comma. Tags from a list of known values are `lc-combobox` with `multiple`; shown tags are `lc-chip`.
 *
 * Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]`
 * (since 4.0 as a `FormValueControl`).
 *
 * CSS hook `--lc-chip-radius` (default half the height of one line, a pill): the corners
 * of the tags, set on the field or any ancestor, as for `lc-chip` (since 4.2).
 *
 * @example
 * ```html
 * <lc-tag-input label="Topics" [suggestions]="topics" [(value)]="chosen" />
 * ```
 */

@Component({
  selector: 'lc-tag-input',
  standalone: true,
  imports: [FieldErrorComponent, FieldHelpComponent],
  templateUrl: './tag-input.component.html',
  styleUrls: ['./tag-input.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
})
export class TagInputComponent implements OnChanges, FormValueControl<string[]> {
  private static nextId = 0;

  /**
   * Text of the input while it is empty. Without a `label` it also names the field
   * for assistive technology.
   * @default 'Add tag…'
   */
  readonly placeholder = input('Add tag…');

  /**
   * Most tags the field takes; the input is read-only once it is reached.
   * @default Infinity
   */
  readonly maxTags = input(Infinity);

  /**
   * Whether a tag may be added a second time.
   * @default false
   */
  readonly allowDuplicates = input(false);

  /**
   * Whether each tag has a remove button.
   * @default true
   */
  readonly removable = input(true);

  /**
   * Disables the field and its tags.
   * @default false
   */
  readonly disabled = input(false);

  /**
   * Which keys add a tag: Enter, a comma, or both.
   * @default 'both'
   */
  readonly separator = input<'enter' | 'comma' | 'both'>('both');

  /**
   * Tags offered while typing: the ones that match the typed text, chosen with the arrow keys.
   * @default []
   */
  readonly suggestions = input<string[]>([]);

  /**
   * Visible label above the field; it also names the field for assistive technology.
   * @default ''
   */
  readonly label = input('');

  /**
   * Accessible name of the field when no visible `label` names it (since 4.0);
   * a `label` wins. Without either the placeholder names the field.
   * @default undefined
   */
  readonly ariaLabel = input<string>();

  /**
   * Whether a value is required (since 4.0): sets `aria-required="true"` on the
   * input and, with `label` and `showRequiredIndicator`, a `*` after the label.
   * Under `[formField]` the schema's required rule sets it instead.
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Shows the `*` after the label of a required field (since 4.0). No effect
   * without `label` or without `required`.
   * @default true
   */
  readonly showRequiredIndicator = input<boolean>(true);

  /**
   * Placeholder once `maxTags` is reached; `{max}` is replaced by the limit.
   * @default 'Maximum of {max} tags reached'
   */
  readonly maxTagsReachedLabel = input('Maximum of {max} tags reached');

  /**
   * Accessible name prefix of a tag's remove button, followed by the tag.
   * @default 'Remove'
   */
  readonly removeAriaLabel = input('Remove');

  /**
   * Accessible name of the suggestion list when neither `label` nor `ariaLabel` is set.
   * @default 'Suggestions'
   */
  readonly suggestionsAriaLabel = input('Suggestions');

  /**
   * The tags, two-way (since 4.0): `[(value)]="topics"`. Emits `valueChange`
   * with a new array when the user adds or removes one; a value written by the
   * page or a form does not emit.
   * @default []
   */
  readonly value = model<string[]>([]);

  /**
   * Helper text below the field (since 4.1); an error replaces it.
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * Error message below the field (since 4.1). It replaces the helper text, marks
   * the field invalid and is tied to it with `aria-describedby`. A set `error`
   * wins over the errors of the form.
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
   * `aria-invalid="true"`. Angular's forms set it.
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /**
   * Emitted when the focus leaves the field (since 4.0): Angular's forms mark
   * the control as touched.
   */
  readonly touch = output<void>();

  /** Emitted with the new tag when the user adds one. */
  readonly tagAdd = output<string>();

  /** Emitted with the removed tag when the user removes one. */
  readonly tagRemove = output<string>();

  /** Per-instance id wiring the label, the suggestion listbox and its options to the input. */
  readonly inputId = `lc-tag-input-${++TagInputComponent.nextId}`;
  protected readonly listboxId = `${this.inputId}-listbox`;

  protected readonly helperId = `${this.inputId}-helper`;
  protected readonly errorId = `${this.inputId}-error`;

  /** The `error`, else what the bound form reports once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched, this.error);

  /** In a form the field shows the value of the form: a value it sets back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value');

  /** What describes the field: the error message, or the helper text it replaces. */
  protected readonly describedBy = computed(() => {
    if (this.formError().message) return this.errorId;
    return this.helperText() ? this.helperId : null;
  });

  /** The tags in use; a form writes `null` for an empty field. */
  protected readonly tags = computed<string[]>(() => this.value() ?? []);
  protected inputValue = signal('');
  protected focused = signal(false);

  /** Index of the keyboard-highlighted suggestion; -1 = none. */
  protected activeIndex = signal(-1);

  /** Set by Escape; hides the list until the text changes again. */
  private readonly suggestionsDismissed = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');

  protected readonly filteredSuggestions = computed(() => {
    const val = this.inputValue().toLowerCase().trim();
    if (!val) return [];
    return this.suggestions().filter(
      s => s.toLowerCase().includes(val) && (this.allowDuplicates() || !this.tags().includes(s))
    );
  });

  /** Combobox semantics only make sense when there is a list to open. */
  protected readonly hasSuggestions = computed(() => this.suggestions().length > 0);

  protected readonly showSuggestions = computed(
    () => this.focused() && !this.suggestionsDismissed() && this.filteredSuggestions().length > 0
  );

  protected readonly canAdd = computed(() => this.tags().length < this.maxTags());

  /**
   * The input stays mounted when the limit is reached (removing it would drop
   * focus to `<body>`); it becomes read-only and says why.
   */
  protected readonly inputPlaceholder = computed(() => {
    if (!this.canAdd()) return this.maxTagsReachedLabel().replace('{max}', String(this.maxTags()));
    return this.tags().length ? '' : this.placeholder();
  });

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
  }

  /** Takes over what the user entered and reports a change once; the form may answer with another value. */
  private take(value: string[]): void {
    this.value.set(value);
    this.written.chosen();
  }

  /**
   * Moves the focus into the field (since 4.0), as in `lc-input`: Angular's forms
   * call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    this.inputEl()?.nativeElement.focus(options);
  }

  protected optionId(index: number): string {
    return `${this.listboxId}-option-${index}`;
  }

  protected addTag(value: string): void {
    const tag = value.trim();
    if (!tag || !this.canAdd()) return;
    if (!this.allowDuplicates() && this.tags().includes(tag)) return;

    this.take([...this.tags(), tag]);
    this.inputValue.set('');
    this.activeIndex.set(-1);
    this.tagAdd.emit(tag);
  }

  protected removeTag(index: number): void {
    const removed = this.tags()[index];
    this.take(this.tags().filter((_, i) => i !== index));
    this.tagRemove.emit(removed);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const sep = this.separator();
    const val = this.inputValue();
    const listOpen = this.showSuggestions();

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        const count = this.filteredSuggestions().length;
        if (!count) return;
        event.preventDefault();
        this.suggestionsDismissed.set(false);
        const delta = event.key === 'ArrowDown' ? 1 : -1;
        const next = (this.activeIndex() + delta + count) % count;
        this.activeIndex.set(next);
        document.getElementById(this.optionId(next))?.scrollIntoView?.({ block: 'nearest' });
        return;
      }
      case 'Escape':
        if (listOpen) {
          event.preventDefault();
          this.suggestionsDismissed.set(true);
          this.activeIndex.set(-1);
        }
        return;
      case 'Enter':
        if (listOpen && this.activeIndex() >= 0) {
          event.preventDefault();
          this.addTag(this.filteredSuggestions()[this.activeIndex()]);
        } else if (sep === 'enter' || sep === 'both') {
          event.preventDefault();
          this.addTag(val);
        }
        return;
      case ',':
        if (sep === 'comma' || sep === 'both') {
          event.preventDefault();
          this.addTag(val);
        }
        return;
      case 'Backspace':
        if (!val && this.removable() && this.tags().length > 0) {
          this.removeTag(this.tags().length - 1);
        }
        return;
    }
  }

  protected onInput(event: Event): void {
    this.inputValue.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(-1);
    this.suggestionsDismissed.set(false);
  }

  protected onFocus(): void {
    this.focused.set(true);
  }

  /** Leaving the text field turns what is typed into a tag. */
  protected onBlur(event: FocusEvent): void {
    this.focused.set(false);
    this.activeIndex.set(-1);
    const val = this.inputValue();
    if (val.trim()) this.addTag(val);
    this.onPartBlur(event);
  }

  /** Marks the control touched once the focus leaves the field (not when it moves to a tag's button). */
  protected onPartBlur(event: FocusEvent): void {
    if (focusLeft(event, this.host.nativeElement)) this.touch.emit();
  }

  protected selectSuggestion(value: string): void {
    this.addTag(value);
    this.inputEl()?.nativeElement.focus();
  }

  protected focusInput(): void {
    this.inputEl()?.nativeElement.focus();
  }
}
