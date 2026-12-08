import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Frame of `lc-disclosure-group`. */
export type DisclosureGroupVariant = 'outlined' | 'plain';

/**
 * A group of `lc-disclosure` items (3.59, request 082 G, G-OP28), e.g. a FAQ
 * section: one frame with 1 px dividers between the items, the look of
 * `lc-accordion-group`, without JavaScript.
 *
 * Features:
 * - Items stay independent: several can be open at once (no `name`, no
 *   exclusive group).
 * - The group's `variant` wins over the items' own `variant`: `'outlined'`
 *   draws one card around all items, `'plain'` only the dividers, with a rule
 *   above the first and below the last item.
 * - No role and no landmark: put the group's heading (e.g. an `h2`) before
 *   it; the items' questions are the next heading level (`headingLevel`).
 * - CSS hook: `--lc-disclosure-border` (`var(--color-border)`), the frame and
 *   divider colour, as `--lc-accordion-border`.
 *
 * @example
 * ```html
 * <h2>Häufige Fragen</h2>
 * <lc-disclosure-group>
 *   <lc-disclosure summary="Wer kann meine Daten sehen?">Nur du und …</lc-disclosure>
 *   <lc-disclosure summary="Wie lösche ich mein Konto?">In den Einstellungen …</lc-disclosure>
 * </lc-disclosure-group>
 * ```
 */
@Component({
  selector: 'lc-disclosure-group',
  standalone: true,
  template: '<ng-content />',
  styleUrls: ['./disclosure-group.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'lc-disclosure-group',
    '[class.lc-disclosure-group--outlined]': "variant() === 'outlined'",
    '[class.lc-disclosure-group--plain]': "variant() === 'plain'",
  },
})
export class DisclosureGroupComponent {
  /**
   * `'outlined'`: one card with 1 px dividers between the items; `'plain'`:
   * dividers only, with a rule above the first and below the last item. Items
   * stay independent (several can be open).
   * @default 'outlined'
   */
  readonly variant = input<DisclosureGroupVariant>('outlined');
}
