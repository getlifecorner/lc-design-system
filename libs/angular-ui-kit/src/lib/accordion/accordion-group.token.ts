import { InjectionToken, type Signal } from '@angular/core';

/** What an `lc-accordion` reads from the `lc-accordion-group` around it. */
export interface AccordionGroupRef {
  /** One frame for the group (`outlined`, `plain`), or every item its own (`separate`). */
  readonly variant: Signal<'separate' | 'outlined' | 'plain'>;
  /** Off, every item opens and closes at once. */
  readonly animated: Signal<boolean>;
  /** The `name` that lets the browser keep one item open, `null` with `multiple`. */
  readonly exclusiveName: Signal<string | null>;
  /** The group's own items; an accordion in the body of one isn't one of them. */
  readonly accordions: Signal<readonly unknown[]>;
}

/** The nearest `lc-accordion-group`, for its items. */
export const ACCORDION_GROUP = new InjectionToken<AccordionGroupRef>('ACCORDION_GROUP');
