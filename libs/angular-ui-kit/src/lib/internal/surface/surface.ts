import { InjectionToken, computed, inject, type Signal, type ValueProvider } from '@angular/core';

/**
 * A part with a ground and an edge of its own (since 4.0): `lc-card`,
 * `lc-drawer`, `lc-modal` and `lc-popover` provide it to what stands in them.
 */
const SURFACE = new InjectionToken<true>('LC_SURFACE');

/**
 * For the `providers` of a component of your own around `lc-card`, `lc-drawer`,
 * `lc-modal` or `lc-popover` (public since 4.1): what a page projects through it then
 * stands in the card, so lists, tables and charts leave their own frame out. Without one
 * of the four in it, its content would have no frame at all. `framed` on a part decides
 * for that part.
 *
 * In the kit, the sheet of such a part includes `parts.surface(<padding>)` where it sets
 * the padding of its body, so a child can take the padding back and use the whole width,
 * and `parts.surface-flush` for a body without padding.
 */
export function provideSurface(): ValueProvider {
  return { provide: SURFACE, useValue: true };
}

/**
 * Whether the component stands in such a part, at any depth. A component that
 * is a card by itself (`framed`) leaves its frame out there: no card in a card.
 * Call it in an injection context.
 */
export function onSurface(): boolean {
  return inject(SURFACE, { optional: true }) ?? false;
}

/** The two states of a part that is a card by itself, for the classes of its host. */
export interface PartFrame {
  /** It draws its frame: always on the page unless `framed` is off, on a card only with `framed`. */
  readonly on: Signal<boolean>;
  /** It stands on a card without a frame: `lc-on-card`, see `parts.on-surface`. */
  readonly onCard: Signal<boolean>;
}

/** The frame of a part by its `framed` input. Call it in an injection context. */
export function injectFrame(framed: Signal<boolean | undefined>): PartFrame {
  const inSurface = onSurface();
  const on = computed(() => framed() ?? !inSurface);
  return { on, onCard: computed(() => inSurface && !on()) };
}
