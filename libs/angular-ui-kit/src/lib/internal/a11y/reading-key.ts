/** Whether the text of `el` runs from right to left. */
export function isRtl(el: Element): boolean {
  const { direction } = getComputedStyle(el);
  // jsdom computes no direction from the `dir` attribute.
  return direction ? direction === 'rtl' : el.closest('[dir]')?.getAttribute('dir') === 'rtl';
}

/**
 * The key of `event` in reading direction (since 4.0): where the text runs from
 * right to left, the next item stands on the left, so `ArrowLeft` and `ArrowRight`
 * change places. A handler then reads `ArrowRight` as "next" or "open" and
 * `ArrowLeft` as "previous" or "close". Every other key stays as it is.
 * @param el The element whose direction counts; the one with the listener.
 */
export function readingKey(event: KeyboardEvent, el: EventTarget | null = event.currentTarget): string {
  const { key } = event;
  if ((key !== 'ArrowLeft' && key !== 'ArrowRight') || !(el instanceof Element) || !isRtl(el)) return key;
  return key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
}
