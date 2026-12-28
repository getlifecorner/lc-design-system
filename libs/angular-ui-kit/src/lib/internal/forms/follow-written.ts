import { afterNextRender, DestroyRef, inject, Injector, ModelSignal, SimpleChanges } from '@angular/core';
import { SIGNAL, signalSetFn } from '@angular/core/primitives/signals';

/** What a field calls so that it goes back to the value that the page or the form wrote last. */
export interface WrittenValue {
  /** Call it in `ngOnChanges`: it keeps what a binding or a form wrote. */
  noted(changes: SimpleChanges): void;
  /** Call it right after each `set()` of the model that comes from the user. */
  chosen(): void;
}

/**
 * Lets a field show what its form holds (since 4.2), and with `controlled` what its page
 * holds: when another value than the user's was written last, that one shows again. There is
 * no `valueChange` for it, as for every value the page writes (`model.set()` would emit one).
 *
 * The check runs after the next render. By then the form or the page had its say, and the
 * template has shown the user's value once, so each binding notices the way back.
 *
 * A form is known by the three inputs that Angular writes together in the first pass, in
 * all three APIs (`touched`, `errors`, `invalid`). Injecting `NgControl` would load
 * Angular's forms into every app that has one field and no form.
 *
 * Angular's own limit: a model that plain code sets back right after the event, before
 * anything has read the form, looks unchanged to the form, so nothing is written. Set it
 * back in an `effect` or in `valueChanges`.
 *
 * Call it in the injection context, as a property of the class.
 * @param value The model that holds the value of the field.
 * @param name Its name as an input: `value` or `checked`.
 * @param controlled Whether the field follows its page without a form, too.
 */
export function followWritten<T>(value: ModelSignal<T>, name: string, controlled: () => boolean = () => false): WrittenValue {
  const injector = inject(Injector);
  const destroyRef = inject(DestroyRef);
  let written: { readonly value: T } | undefined;
  let inForm = false;

  return {
    noted(changes) {
      // Signal inputs trigger `ngOnChanges` too. A binding whose value did not change writes nothing.
      if (changes[name]) written = { value: value() };
      if (changes['touched'] && changes['errors'] && changes['invalid']) inForm = true;
    },
    chosen() {
      // A page may remove the field in its handler, for example a dialog that closes on the choice.
      if (destroyRef.destroyed || !(inForm || controlled())) return;
      const chosen = value();
      afterNextRender(
        () => {
          if (!written || Object.is(written.value, chosen) || !Object.is(value(), chosen)) return;
          signalSetFn(value[SIGNAL], written.value);
        },
        { injector },
      );
    },
  };
}
