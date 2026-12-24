import { InjectionToken, inject, type ValueProvider } from '@angular/core';

/**
 * A part with a ground and an edge of its own (since 4.0): `lc-card`,
 * `lc-drawer`, `lc-modal` and `lc-popover` provide it to what stands in them.
 */
const SURFACE = new InjectionToken<true>('LC_SURFACE');

/**
 * For the `providers` of such a part. Its sheet includes `parts.surface(<padding>)`
 * where it sets the padding of its body, so a child can take the padding back and
 * use the whole width, and `parts.surface-flush` for a body without padding.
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
