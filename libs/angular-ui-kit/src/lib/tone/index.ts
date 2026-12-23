/**
 * Public API of the secondary entry `@lifecorner/angular-ui-kit/tone`.
 */

/**
 * What something means. Every component that marks a meaning has an input `tone` with
 * these words, or with a part of them; `variant` is only its form.
 *
 * - `neutral`: no meaning of its own · `primary`: the brand colour
 * - `success`: done, fine · `warning`: look at it · `danger`: wrong, blocked, or it deletes
 * - `info`: running, or worth knowing · `pending`: waits for someone
 */
export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'pending';
