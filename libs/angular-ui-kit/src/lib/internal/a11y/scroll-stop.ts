/** Elements a keyboard user can reach by Tab (or that take focus in a list). */
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), ' +
  'textarea:not([disabled]), summary, iframe, audio[controls], video[controls], [contenteditable="true"], ' +
  '[tabindex]:not([tabindex="-1"])';

/**
 * Whether a scroll body needs a tab stop of its own (since 4.0): it scrolls and
 * holds nothing focusable, so a keyboard user could never reach its content
 * (WCAG 2.1.1). Such a body takes `tabindex="0"`, a region name and a focus ring;
 * any other body does not.
 */
export function needsScrollStop(body: HTMLElement): boolean {
  return body.scrollHeight > body.clientHeight + 1 && !body.querySelector(FOCUSABLE);
}
