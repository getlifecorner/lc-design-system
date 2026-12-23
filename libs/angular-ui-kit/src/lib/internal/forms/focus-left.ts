/**
 * Whether the focus really leaves a field that has several controls (since 4.0):
 * a move between its own parts (steppers, a clear button, the search box of an
 * open list) is not a visit's end, so the form is not told `touched` yet.
 */
export function focusLeft(event: Event | undefined, ...own: (HTMLElement | null | undefined)[]): boolean {
  const next = (event as FocusEvent | undefined)?.relatedTarget;
  return !(next instanceof Node && own.some((element) => element?.contains(next)));
}
