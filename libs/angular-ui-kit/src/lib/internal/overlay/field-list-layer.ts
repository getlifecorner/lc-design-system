import { DestroyRef, DOCUMENT, effect, inject, untracked, type Signal } from '@angular/core';
import { OverlayStackService } from './overlay-stack.service';

let nextId = 0;

/**
 * Makes the open list of a field (select, combobox, calendar, times) a layer of
 * `OverlayStackService`, above the popover, dialog or drawer the field stands in (since
 * 4.3): a click beside the list and Escape are the list's alone, and the next one reaches
 * the layer below. The field closes its list itself, as it did without this. Call it in an
 * injection context with the signal that says whether the list is open.
 *
 * Both events are claimed on their way down (`capture`), so it doesn't matter whose
 * listener comes first on the way up. A list that closes while the pointer is still down,
 * because the press took the focus, keeps its place until the click of that press is over.
 */
export function fieldListLayer(open: Signal<boolean>): void {
  const stack = inject(OverlayStackService);
  const document = inject(DOCUMENT);
  const id = `lc-field-list-${++nextId}`;
  /** Ends the listeners; `null` while the list is no layer. */
  let listening: AbortController | null = null;
  let pressed = false;

  const leave = () => {
    listening?.abort();
    listening = null;
    pressed = false;
    stack.remove(id);
  };

  const enter = () => {
    stack.push(id);
    if (listening) return;
    listening = new AbortController();
    const on = <K extends keyof DocumentEventMap>(type: K, listener: (event: DocumentEventMap[K]) => void) =>
      document.addEventListener(type, listener, { capture: true, signal: listening?.signal });
    // The click comes right after `mouseup`; a drag ends without either.
    const released = () =>
      setTimeout(() => {
        pressed = false;
        if (!untracked(open)) leave();
      });
    on('mousedown', () => {
      if (untracked(open)) pressed = true;
      else leave();
    });
    on('mouseup', released);
    on('dragend', released);
    on('click', (event) => void stack.claim(id, event));
    on('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (untracked(open)) stack.claim(id, event);
      else leave();
    });
  };

  effect(() => {
    const isOpen = open();
    untracked(() => {
      if (isOpen) enter();
      else if (!pressed) leave();
    });
  });
  inject(DestroyRef).onDestroy(leave);
}
