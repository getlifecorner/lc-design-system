import { ChangeDetectionStrategy, Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_CHEVRON_DOWN } from '@lifecorner/angular-ui-kit/icons';
import { DisclosureGroupComponent } from './disclosure-group.component';

/** Frame of a single `lc-disclosure` (ignored inside `lc-disclosure-group`). */
export type DisclosureVariant = 'outlined' | 'plain';

/** Type and padding of `lc-disclosure`, as `lc-accordion`'s sizes. */
export type DisclosureSize = 'sm' | 'md' | 'lg';

/** Element (`h1`–`h6`) that holds the summary text inside `<summary>`. */
export type DisclosureHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * A question and its answer that open and close without JavaScript (3.59,
 * request 082 G, G-OP28): a native `<details>` / `<summary>`, e.g. for a FAQ
 * on a prerendered website. The look of `lc-accordion`.
 *
 * Features:
 * - Click, Enter and Space on the summary open and close it in every engine,
 *   also in prerendered HTML before (or without) JavaScript; find-in-page
 *   opens a closed item. No listener, no `aria-expanded` / `aria-controls`:
 *   the browser exposes the expanded state of `<summary>`.
 * - The question (`summary`) sits in an `h1`–`h6` (`headingLevel`, default
 *   `h3`) inside the summary, so it is in the page's heading outline and is
 *   the summary's accessible name.
 * - `open` sets the initial state (`<details open>`, also in prerendered
 *   HTML). The answer is projected content (text, links, lists).
 * - The chevron turns with the open state through CSS only (no transition
 *   with `prefers-reduced-motion`); the browser's marker is hidden.
 * - The summary is the full width and at least 44 px high in every size,
 *   with the kit's focus ring; forced colours: `Highlight`.
 * - Inside `lc-disclosure-group` the group draws the frame and its `variant`
 *   wins. CSS hook: `--lc-disclosure-border` (`var(--color-border)`).
 * - Use `lc-accordion` for a disclosure an app controls (events, exclusive
 *   groups, disabled state).
 *
 * @example
 * ```html
 * <lc-disclosure summary="Wer kann meine Daten sehen?" [headingLevel]="3">
 *   Nur du und die Menschen, die du einlädst.
 * </lc-disclosure>
 * ```
 */
@Component({
  selector: 'lc-disclosure',
  standalone: true,
  imports: [IconComponent],
  viewProviders: [ɵprovideKitIcons([ICON_CHEVRON_DOWN])],
  templateUrl: './disclosure.component.html',
  styleUrls: ['./disclosure.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DisclosureComponent {
  private readonly group = inject(DisclosureGroupComponent, { optional: true });

  /**
   * The question or label in the `<summary>`; it is also the summary's
   * accessible name. (Not `title`: a static `title` attribute would stay on
   * the host as a browser tooltip.)
   */
  readonly summary = input.required<string>();

  /**
   * The heading element (`h1`–`h6`) that holds the summary text inside
   * `<summary>`, so the question is in the page outline.
   * @default 3
   */
  readonly headingLevel = input<DisclosureHeadingLevel>(3);

  /**
   * Initial state: renders `<details open>` (also in prerendered HTML). The
   * reader opens and closes it natively, without JavaScript; a later change
   * of the input sets the state again.
   * @default false
   */
  readonly open = input(false, { transform: booleanAttribute });

  /**
   * `'outlined'`: a card as `lc-accordion`'s; `'plain'`: no frame, flush with
   * the text column. Ignored inside `lc-disclosure-group`, which draws the
   * frame.
   * @default 'outlined'
   */
  readonly variant = input<DisclosureVariant>('outlined');

  /**
   * Type and padding, as `lc-accordion`'s sizes; the summary is at least
   * 44 px high in every size.
   * @default 'md'
   */
  readonly size = input<DisclosureSize>('md');

  protected readonly classes = computed(() => {
    const variant = this.group ? this.group.variant() : this.variant();
    const classes = [`lc-disclosure--${variant}`, `lc-disclosure--${this.size()}`];
    if (this.group) classes.push('lc-disclosure--grouped');
    return classes.join(' ');
  });
}
