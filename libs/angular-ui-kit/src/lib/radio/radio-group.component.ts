import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  forwardRef,
  inject,
  Injector,
  input,
  model,
  OnChanges,
  output,
  SimpleChanges,
} from '@angular/core';
import { SIGNAL, signalSetFn } from '@angular/core/primitives/signals';
import { NgControl } from '@angular/forms';
import type { FormValueControl } from '@angular/forms/signals';
import { FieldErrors, FieldValidatorsDirective, focusLeft, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';
import { RADIO_GROUP, RadioGroupContext } from './radio-group.token';

let nextUniqueId = 0;

export type RadioGroupOrientation = 'vertical' | 'horizontal';

/**
 * A group of `lc-radio`s: a native `<fieldset>` named by its `<legend>`, with
 * group help text and one group error, both linked by `aria-describedby`. The
 * group gives every radio inside the same `name`, `required`, `disabled` and
 * invalid state, and holds the selected value (`[(value)]`, `[formField]`,
 * `[formControl]` or `[(ngModel)]` on the group; since 4.0 as a `FormValueControl`).
 *
 * Use for a form question with a legend, help text and an error. A row of segments that switches a view is `lc-toggle-group`, an inline decision `lc-choice-prompt`.
 *
 * @example
 * ```html
 * <lc-radio-group legend="Sprache"[legendHidden]="true" [(value)]="locale">
 *   <lc-radio value="device" label="Wie dieses Gerät" size="lg" />
 *   <lc-radio value="en" label="English" size="lg" lang="en" />
 *   <lc-radio value="de" label="Deutsch" size="lg" lang="de" />
 * </lc-radio-group>
 * ```
 */
@Component({
  selector: 'lc-radio-group',
  templateUrl: './radio-group.component.html',
  styleUrl: './radio-group.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
  providers: [{ provide: RADIO_GROUP, useExisting: forwardRef(() => RadioGroupComponent) }],
})
export class RadioGroupComponent implements RadioGroupContext, FormValueControl<string>, OnChanges {
  /**
   * The group's question, rendered as the `<legend>` (its accessible name).
   * @default ''
   */
  readonly legend = input<string>('');

  /**
   * Hide the legend visually; screen readers still read it.
   * @default false
   */
  readonly legendHidden = input<boolean>(false);

  /**
   * Shows the legend in quiet ink and regular weight (since 4.1), for a group
   * whose question already stands above it. It stays the group's `<legend>`.
   * @default false
   */
  readonly legendMuted = input<boolean>(false);

  /**
   * The `name` of every radio in the group. Unset = a generated one.
   * @default ''
   */
  readonly name = input<string>('');

  /**
   * Help for the whole group, below the legend. An error text replaces it (since 4.0).
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * One error for the whole group, below the options (since 3.45, as
   * `lc-checkbox-group`; before, below the help text); marks every radio
   * invalid. It replaces the helper text (since 4.0).
   * @default undefined
   */
  readonly error = input<string>();

  /**
   * Every radio is `required`.
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Show `*` after the legend of a required group.
   * @default true
   */
  readonly showRequiredIndicator = input<boolean>(true);

  /**
   * Visually hidden text after the `*` of a required group, part of the legend
   * (since 3.45: the `*` itself is hidden from assistive technology, as in
   * `lc-checkbox-group`). German: „Pflichtfeld“.
   * @default 'required'
   */
  readonly requiredAriaLabel = input('required');

  /**
   * Disables every radio.
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * `vertical` (default) or `horizontal` (wraps).
   * @default 'vertical'
   */
  readonly orientation = input<RadioGroupOrientation>('vertical');

  /**
   * The selected value (two-way bindable); `''` = none. Emits `valueChange` when
   * the user selects a radio; a value written by the page or a form does not emit.
   * @default ''
   */
  readonly value = model<string>('');

  /**
   * The marked option follows `value` alone (since 4.1): when the page keeps or
   * writes back the old value after `valueChange`, the old option is marked again.
   * Off, the tapped option stays marked until `value` changes. In a form
   * (`[formField]`, `[formControl]`, `[(ngModel)]`) the group always follows the form.
   * @default false
   */
  readonly controlled = input<boolean>(false);

  /**
   * The errors of the bound form field (since 4.0). Angular's forms set it
   * (`[formField]`, `[formControl]`, `[(ngModel)]`), so don't bind it yourself
   * there: the first message shows below the options once the user has been in it.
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
   * error state of every radio. Angular's forms set it.
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /**
   * Emitted when the focus leaves the field (since 4.0): Angular's forms mark
   * the control as touched.
   */
  readonly touch = output<void>();

  readonly groupId = `lc-radio-group-${nextUniqueId++}`;
  readonly helpId = `${this.groupId}-help`;
  readonly errorId = `${this.groupId}-error`;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  /** The form directive on the group, if any. */
  private readonly form = inject(NgControl, { self: true, optional: true });

  /** The `value` a binding or a form wrote last; `undefined` while none has. */
  private written: string | undefined;

  /** The error the bound form reports, once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched);

  /** The one message of the group: the own `error`, else the one of the form. */
  protected readonly shownError = computed(() => this.error() || this.formError().message);

  /** The help text, unless an error text replaces it (since 4.0). */
  protected readonly showsHelper = computed(() => !!this.helperText() && !this.shownError());

  readonly groupName = computed(() => this.name() || this.groupId);
  readonly selectedValue = computed(() => this.value() ?? '');
  readonly groupDisabled = computed(() => this.disabled());
  readonly groupRequired = computed(() => this.required());
  readonly groupInvalid = computed(() => !!this.error() || this.formError().shown);

  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.showsHelper()) ids.push(this.helpId);
    if (this.shownError()) ids.push(this.errorId);
    return ids.length ? ids.join(' ') : null;
  });

  ngOnChanges(changes: SimpleChanges): void {
    // Signal inputs trigger ngOnChanges too. A binding whose value did not change writes nothing.
    if (changes['value']) this.written = this.value();
  }

  select(value: string): void {
    if (this.groupDisabled()) return;
    this.value.set(value);
    if (this.controlled() || this.form) afterNextRender(() => this.followWritten(value), { injector: this.injector });
  }

  /**
   * Once the page or the form had its say about the tapped value: another value written
   * last means that the tap was not taken, so that one is marked again. No `valueChange`,
   * as for every value the page writes (`model.set()` would emit one).
   */
  private followWritten(tapped: string): void {
    if (this.written === undefined || this.written === tapped || this.value() !== tapped) return;
    signalSetFn(this.value[SIGNAL], this.written);
  }

  /** Called by a radio that loses the focus: the group is left only when the focus goes elsewhere. */
  optionBlurred(event: Event): void {
    if (focusLeft(event, this.host.nativeElement)) this.touch.emit();
  }

  /**
   * Moves the focus to the first radio (to the chosen one, if any; since 4.0):
   * Angular's forms call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    const boxes = this.host.nativeElement.querySelectorAll<HTMLInputElement>('input[type="radio"]:not(:disabled)');
    (Array.from(boxes).find((box) => box.checked) ?? boxes[0])?.focus(options);
  }
}
