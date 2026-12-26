import {
  Component,
  input,
  model,
  output,
  computed,
  effect,
  untracked,
  ChangeDetectionStrategy,
  DestroyRef,
  ElementRef,
  Injectable,
  inject,
  isDevMode,
  viewChild,
} from '@angular/core';
import { NgControl } from '@angular/forms';
import { RADIO_GROUP } from './radio-group.token';

export type RadioSize = 'xs' | 'sm' | 'md' | 'lg';

let nextUniqueId = 0;

/**
 * Tracks every live `lc-radio` so that checking one radio can uncheck the
 * others of its group. The browser does this natively (same `name`, same form
 * owner) without firing an event on the radios that lose the check, so their
 * component state would otherwise go stale.
 */
@Injectable({ providedIn: 'root' })
export class RadioGroupRegistry {
  private readonly radios = new Set<RadioComponent>();

  add(radio: RadioComponent): void {
    this.radios.add(radio);
  }

  remove(radio: RadioComponent): void {
    this.radios.delete(radio);
  }

  /** Marks `source` as the checked radio of its group; siblings are unchecked. */
  select(source: RadioComponent): void {
    const name = source.effectiveName();
    if (!name) return;
    const form = source.formOwner();
    for (const radio of this.radios) {
      if (radio !== source && radio.effectiveName() === name && radio.formOwner() === form) {
        radio.checked.set(false);
      }
    }
  }
}

/**
 * Radio button component for single-option selection within a group.
 *
 * Features:
 * - Single selection within a named radio group
 * - Four sizes (xs, sm, md, lg)
 * - Validation error display with error text, or the invalid state without one (since 4.0)
 * - Help text support
 * - Full accessibility with ARIA attributes
 * - In a form the control belongs on the `lc-radio-group`, not on a radio (since
 *   4.0): `[formField]`, `[formControl]`, `[(ngModel)]`
 * - Inside an `lc-radio-group`: name, selection, required, disabled and the
 *   invalid state come from the group (since 3.3)
 * - Size `lg` rows are 44 px high (touch target)
 *
 * @example
 * ```html
 * <lc-radio-group legend="Delivery" [(value)]="delivery">
 *   <lc-radio label="Standard" value="standard" />
 *   <lc-radio label="Express" value="express" />
 * </lc-radio-group>
 * ```
 */
@Component({
  selector: 'lc-radio',
  standalone: true,
  imports: [],
  templateUrl: './radio.component.html',
  styleUrl: './radio.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioComponent {
  // Inputs
  /**
   * id of the native radio input. The help and error ids derive from it.
   * @default `lc-radio-<n>`, generated in creation order
   */
  readonly controlId = input<string>(`lc-radio-${nextUniqueId++}`);

  /**
   * Visible label text beside the circle.
   * @default ''
   */
  readonly label = input<string>('');

  /**
   * The value this radio stands for in its group.
   * @default ''
   */
  readonly value = input<string>('');

  /**
   * Native `name` of the radio. Inside an `lc-radio-group` the group's name applies.
   * @default ''
   */
  readonly name = input<string>('');

  /**
   * Error text below the radio, in place of the helper text (since 4.0). It marks the
   * radio invalid (`aria-invalid="true"`). For the state without a text use `invalid`.
   * Inside an `lc-radio-group` the group's error or `invalid` marks it as well.
   * @default undefined
   */
  readonly error = input<string>();

  /**
   * Marks the radio invalid without a text (since 4.0): `aria-invalid="true"`, with
   * the helper text kept. Inside an `lc-radio-group` the group's `invalid` marks it as well.
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /**
   * Help text below the radio; an error text replaces it.
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * Size of the circle and label: `xs` 16 px, `sm` 18 px, `md` 20 px or `lg` 24 px. `lg` rows are 44 px high. Below 1024 px every row is at least 44 px high.
   * @default 'md'
   */
  readonly size = input<RadioSize>('md');

  /**
   * Whether the radio is required. Inside an `lc-radio-group` the group's `required` applies.
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Whether the radio is disabled. Inside an `lc-radio-group` the group's `disabled` applies too.
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * ARIA label for accessibility, instead of the visible label.
   * @default ''
   */
  readonly ariaLabel = input<string>('');

  /**
   * IDs of elements that name the radio, instead of its label.
   * @default ''
   */
  readonly ariaLabelledBy = input<string>('');

  /**
   * IDs of elements that describe the radio, read before its own help or error text.
   * @default ''
   */
  readonly ariaDescribedBy = input<string>('');

  /**
   * Checked state (two-way bindable). Emits `checkedChange` whenever it
   * changes: on user selection, when a sibling of the same group is selected,
   * and when the group's value changes.
   * @default false
   */
  readonly checked = model<boolean>(false);

  // Outputs
  readonly valueChange = output<string>();

  /** The `lc-radio-group` around this radio, if any. */
  private readonly group = inject(RADIO_GROUP, { optional: true });

  /** Effective disabled state: `disabled` input OR group disabled. */
  readonly isDisabled = computed(() => this.disabled() || !!this.group?.groupDisabled());

  /** The rendered `name`: the group's inside an `lc-radio-group`, else `name`. */
  readonly effectiveName = computed(() => this.group?.groupName() || this.name());

  /** `required` here or on the group. */
  readonly isRequired = computed(() => this.required() || !!this.group?.groupRequired());

  /** Error state here or on the group: an error text, `invalid`, or the group's state. */
  readonly isInvalid = computed(() => !!this.error() || this.invalid() || !!this.group?.groupInvalid());

  readonly labelClasses = computed(() => {
    const classes = ['radio-label', `radio-${this.size()}`];

    if (this.checked()) {
      classes.push('radio-checked');
    }

    if (this.isDisabled()) {
      classes.push('radio-disabled');
    }

    if (this.isInvalid()) {
      classes.push('radio-error');
    }

    // Inside a group the asterisk belongs to the legend, not to every option.
    if (this.required() && !this.group) {
      classes.push('radio-required');
    }

    return classes.join(' ');
  });

  /** id of the rendered help text (only while it is shown: an error text replaces it). */
  readonly helpTextId = computed(() =>
    this.helperText() && !this.error() ? `${this.controlId()}-help` : null,
  );

  /** id of the rendered error message (only while the error text is set). */
  readonly errorMessageId = computed(() =>
    this.error() ? `${this.controlId()}-error` : null,
  );

  /** aria-describedby: consumer-supplied ids plus the rendered help/error text. */
  readonly describedBy = computed(() => {
    const ids = [this.ariaDescribedBy(), this.helpTextId(), this.errorMessageId()].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  });

  // Private fields
  private readonly registry = inject(RadioGroupRegistry);
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('radioInput');

  constructor() {
    // A form would write the group's value into this radio's own `value`.
    if (isDevMode() && inject(NgControl, { optional: true, self: true })) {
      throw new Error(
        '[lc-radio] Bind [formField], [formControl], formControlName or [(ngModel)] to the lc-radio-group around the radios, not to an lc-radio (since 4.0).',
      );
    }

    this.registry.add(this);
    inject(DestroyRef).onDestroy(() => this.registry.remove(this));

    // Inside a group: checked exactly when the group's value equals this radio's value.
    const group = this.group;
    if (group) {
      effect(() => {
        const selected = group.selectedValue();
        const v = this.value();
        untracked(() => this.checked.set(selected !== '' && v !== '' && selected === v));
      });
    }
  }

  /** Native form owner of the radio input; scopes the radio group like the browser does. */
  formOwner(): HTMLFormElement | null {
    return this.inputEl()?.nativeElement.form ?? null;
  }

  // Event handlers
  public handleChange(event: Event): void {
    if (this.isDisabled()) {
      event.preventDefault();
      return;
    }

    // model.set() emits `checkedChange` once; siblings that the browser just
    // unchecked natively are updated through the registry.
    this.checked.set(true);
    this.registry.select(this);
    this.group?.select(this.value());
    this.valueChange.emit(this.value());
  }

  public handleBlur(event: Event): void {
    this.group?.optionBlurred(event);
  }
}
