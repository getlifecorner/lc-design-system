import { computed, Injectable, signal } from '@angular/core';

/**
 * Shows `el` in the browser's top layer, above everything that is there; an
 * element that is in it already moves to the top. `popover` gives an element
 * without a role the role `group`, so it gets `presentation`. The focus stays
 * where it is: `showPopover()` would move it to a part with `autofocus`.
 */
export function raiseToTopLayer(el: HTMLElement): void {
  if (!el.isConnected) return;
  if (el.hasAttribute('popover')) {
    el.hidePopover();
  } else {
    el.setAttribute('popover', 'manual');
    if (!el.hasAttribute('role')) el.setAttribute('role', 'presentation');
  }
  const wanted = [el, ...el.querySelectorAll('[autofocus]')].filter((part) => part.hasAttribute('autofocus'));
  for (const part of wanted) part.removeAttribute('autofocus');
  el.showPopover();
  for (const part of wanted) part.setAttribute('autofocus', '');
}

/**
 * Whether the kit raises anything to the top layer: not where the browser has no
 * `showPopover()`, and not with `<html data-lc-top-layer="off">`.
 */
export function usesTopLayer(): boolean {
  const root = document.documentElement;
  return 'showPopover' in root && root.getAttribute('data-lc-top-layer') !== 'off';
}

/** Puts a raised element back on the page, with the attributes it had. */
export function lowerToPage(el: HTMLElement): void {
  if (!el.hasAttribute('popover')) return;
  if (el.isConnected) el.hidePopover();
  el.removeAttribute('popover');
  if (el.getAttribute('role') === 'presentation') el.removeAttribute('role');
}

/**
 * The dialogs and the drawers with a backdrop that stand in the browser's top
 * layer (since 4.1): above every `z-index` of the page, the last one opened on
 * top. They stay on the page, `position: fixed` with their `z-index` as up to
 * 4.0, where the browser has no `showPopover()` and with
 * `<html data-lc-top-layer="off">`.
 *
 * Call it after a render, so in the browser only. The attribute never stands in
 * a template: a `popover` that isn't shown is hidden, and so would be an open
 * dialog in prerendered HTML. Which layer takes Escape and a click outside is
 * the matter of `OverlayStackService`. Internal to the library; not part of the
 * public API.
 */
@Injectable({ providedIn: 'root' })
export class TopLayerService {
  private count = 0;
  private readonly layers = signal<readonly number[]>([]);

  /**
   * The raised layer on top, a number that grows with every opening, or `0`
   * without one. `lc-toast-outlet` follows it, so a toast is above the dialogs.
   */
  readonly top = computed(() => Math.max(0, ...this.layers()));

  /**
   * Raises the parts of a layer in this order. Call it in the task that puts
   * them into the document, so nothing is painted before. Returns the function
   * that takes the layer back; a part that has left the document by then needs
   * nothing.
   */
  raise(...parts: HTMLElement[]): () => void {
    if (!usesTopLayer() || !parts.every((part) => part.isConnected)) return () => undefined;
    parts.forEach(raiseToTopLayer);
    const layer = ++this.count;
    this.layers.update((layers) => [...layers, layer]);
    return () => {
      parts.forEach(lowerToPage);
      this.layers.update((layers) => layers.filter((other) => other !== layer));
    };
  }
}
