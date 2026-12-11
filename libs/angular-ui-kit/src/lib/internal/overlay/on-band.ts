import { computed, ElementRef, inject, type Signal } from '@angular/core';

/**
 * Fields on an `lc-hero` band (3.60, request 083, 082-n1, design D-1): the
 * hero gives a field on its band the light palette with CSS, but an overlay
 * panel renders in the CDK container under `<body>`, outside the hero. The
 * component sets the kit-internal class `lc-panel-on-band` on its open panel
 * when its host sits on a band, and `_theme-light.scss` gives that class the
 * light palette.
 */

/** The surfaces the hero knows, which paint their own ground (the hero's `N` exclusion). */
const HERO_SURFACES = '[hero-media], [hero-surface], lc-card, lc-next-step-card';

/**
 * Whether `el` sits on an `lc-hero` band: inside an `lc-hero` and not inside
 * one of its surfaces (`[hero-media]`, `[hero-surface]`, `lc-card`,
 * `lc-next-step-card`), as the hero's band rules match. `false` without a DOM
 * `closest` (server DOM).
 */
export function onHeroBand(el: Element | null | undefined): boolean {
  if (typeof el?.closest !== 'function') return false;
  return !!el.closest('lc-hero') && !el.closest(HERO_SURFACES);
}

/**
 * `onHeroBand` of the component's host while `open()` is true, `false` while
 * it is false (so the server never reads the DOM and a closed panel's DOM is
 * as before). Call it in the component's injection context (it injects the
 * host element).
 */
export function openPanelOnBand(open: Signal<boolean>): Signal<boolean> {
  const host: Element = inject(ElementRef).nativeElement;
  return computed(() => open() && onHeroBand(host));
}
