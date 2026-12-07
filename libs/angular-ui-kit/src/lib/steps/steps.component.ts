import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** One step of `lc-steps` (3.55, G-OP8): a short label and an optional sentence below it. */
export interface StepsItem {
  /** The step's short label, e.g. "Waitlist". */
  readonly label: string;
  /** An optional sentence below the label. */
  readonly description?: string;
}

/**
 * Layout of `lc-steps`.
 * - `auto`: vertical while the host is narrower than `--lc-steps-breakpoint`
 *   (48rem), horizontal from it, without JavaScript
 * - `vertical` / `horizontal`: fixed
 */
export type StepsOrientation = 'auto' | 'vertical' | 'horizontal';

/** Element of each step label when set: `h2`–`h6`, the same look at every level. */
export type StepsHeadingLevel = 2 | 3 | 4 | 5 | 6;

/**
 * A static numbered list of steps (3.55, request 076, G-OP8): a semantic `ol`
 * with 48 px numbered circles and dashed connectors, such as "how it works" or
 * the start steps on a website.
 *
 * Features:
 * - `ol role="list"` with one `li` per step. The number is visible text, read
 *   once with its step ("1, Waitlist, …"); there is no list marker.
 * - No state, no buttons, nothing focusable, not in the Tab order. Use
 *   `lc-stepper` for navigation and `lc-pipeline` for statuses.
 * - `orientation="auto"` (default): vertical while the host is narrower than
 *   `--lc-steps-breakpoint`, horizontal from it. Pure CSS (the host is an
 *   inline-size container), so prerendered HTML has the right layout before
 *   JavaScript runs. The host takes its container's width (in a flex row give
 *   it `flex: 1`).
 * - The component adds no headings unless `headingLevel` is set.
 * - CSS hook: `--lc-steps-breakpoint` (48rem): the host width from which
 *   `auto` steps lie horizontally. Set it on the host or an ancestor, also
 *   inside your own media query; `0` = always horizontal.
 *
 * @example
 * ```html
 * <lc-steps [steps]="[
 *   { label: 'Warteliste', description: 'Trag deine E-Mail ein und bestätige sie.' },
 *   { label: 'Einladung', description: 'Wir laden dich ein, sobald du dran bist.' },
 * ]" />
 * ```
 */
@Component({
  selector: 'lc-steps',
  standalone: true,
  templateUrl: './steps.component.html',
  styleUrls: ['./steps.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepsComponent {
  /**
   * The steps in order. Each is numbered from 1. An empty list renders an
   * empty `ol` (0 px high).
   */
  readonly steps = input.required<readonly StepsItem[]>();

  /**
   * `auto`: vertical while the host is narrower than `--lc-steps-breakpoint`
   * (48rem), horizontal from it, without JavaScript. `vertical` /
   * `horizontal` fix the layout.
   * @default 'auto'
   */
  readonly orientation = input<StepsOrientation>('auto');

  /**
   * Renders each label as `h2`–`h6` with the same look. Without it the labels
   * are paragraphs and the component adds no headings.
   * @default undefined
   */
  readonly headingLevel = input<StepsHeadingLevel | undefined>(undefined);
}
