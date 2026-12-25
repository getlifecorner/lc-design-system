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

@Component({
  selector: 'lc-radio',
  standalone: true,
  imports: [],
  templateUrl: './radio.component.html',
  styleUrl: './radio.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/**
 * Radio button component for single-option selection within a group.
 *
 * Features:
 * - Single selection within a named radio group
 * - Multiple size variants (sm, md, lg)
 * - Validation error display with error message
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
export class RadioComponent {
  // Inputs
  readonly controlId = input<string>(`lc-radio-${nextUniqueId++}`);
  readonly label = input<string>('');
  readonly value = input<string>('');
  readonly name = input<string>('');
  readonly error = input<boolean>(false);
  readonly errorMessage = input<string>('');
  readonly helperText = input<string>('');
  readonly size = input<RadioSize>('md');
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly ariaLabel = input<string>('');
  readonly ariaLabelledBy = input<string>('');
  readonly ariaDescribedBy = input<string>('');

  /**
   * Checked state (two-way bindable). Emits `checkedChange` whenever it
   * changes: on user selection, when a sibling of the same group is selected,
   * and when the group's value changes.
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

  /** Error state here or on the group. */
  readonly isInvalid = computed(() => this.error() || !!this.group?.groupInvalid());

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

  /** id of the rendered help text (only while it is shown). */
  readonly helpTextId = computed(() =>
    this.helperText() && !this.error() ? `${this.controlId()}-help` : null,
  );

  /** id of the rendered error message (only while it is shown). */
  readonly errorMessageId = computed(() =>
    this.error() && this.errorMessage() ? `${this.controlId()}-error` : null,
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
