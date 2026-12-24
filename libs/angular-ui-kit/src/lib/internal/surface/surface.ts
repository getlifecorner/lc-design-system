import { InjectionToken, inject, type ValueProvider } from '@angular/core';

/**
 * A part with a ground and an edge of its own (since 4.0): `lc-card`,
 * `lc-drawer`, `lc-modal` and `lc-popover` provide it to what stands in them.
 */
const SURFACE = new InjectionToken<true>('LC_SURFACE');

/**
 * For the `providers` of such a part. Its sheet sets `--_lc-surface-in` on the
 * same element or on its body: the inline padding of the body, so a child can
 * take it back and use the whole width. A body without padding sets `initial`.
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
