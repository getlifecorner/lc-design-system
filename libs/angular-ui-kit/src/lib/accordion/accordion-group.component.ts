import {
  Component,
  ChangeDetectionStrategy,
  computed,
  input,
  contentChildren,
  effect,
  untracked,
} from '@angular/core';
import { AccordionComponent } from './accordion.component';
import { ACCORDION_GROUP, type AccordionGroupRef } from './accordion-group.token';

/** Frame of `lc-accordion-group`. */
export type AccordionGroupVariant = 'separate' | 'outlined' | 'plain';

let groupUid = 0;

/**
 * Several `lc-accordion` items that belong together, e.g. an FAQ. One item is
 * open at a time, or several with `[multiple]="true"`; both also work without
 * JavaScript.
 *
 * The group has no role and is no landmark: put its heading (e.g. an `h2`)
 * before it, the items are the next level (`headingLevel`).
 *
 * @example
 * ```html
 * <h2>Frequently asked questions</h2>
 * <lc-accordion-group variant="outlined" [multiple]="true">
 *   <lc-accordion title="How long does delivery take?">Two to four days …</lc-accordion>
 *   <lc-accordion title="How do I return an order?">Within 30 days …</lc-accordion>
 * </lc-accordion-group>
 * ```
 */
@Component({
  selector: 'lc-accordion-group',
  standalone: true,
  template: '<ng-content />',
  styleUrl: './accordion-group.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: ACCORDION_GROUP, useExisting: AccordionGroupComponent }],
  host: {
    '[class]': "'lc-accordion-group lc-accordion-group--' + variant()",
  },
})
export class AccordionGroupComponent implements AccordionGroupRef {
  /**
   * Whether several items can be open. By default opening one closes the others.
   * @default false
   */
  readonly multiple = input<boolean>(false);

  /**
   * `'separate'`: every item keeps its own `variant`, with a gap between them.
   * `'outlined'`: one card around all items with 1 px dividers. `'plain'`: only
   * the dividers, with a rule above the first and below the last item.
   * @default 'separate'
   */
  readonly variant = input<AccordionGroupVariant>('separate');

  /**
   * Lets the bodies of the group's items grow and shrink (since 4.1). Off, all of
   * them open and close at once.
   * @default true
   */
  readonly animated = input<boolean>(true);

  private readonly name = `lc-accordion-group-${groupUid++}`;

  /** The items share a `name` when one is open at a time: the browser then closes the others itself. */
  readonly exclusiveName = computed(() => (this.multiple() ? null : this.name));

  readonly accordions = contentChildren(AccordionComponent);

  private previousExpanded = new Set<AccordionComponent>();

  constructor() {
    effect(() => {
      const accordions = this.accordions();
      const multiple = this.multiple();

      // Read expanded state of every child so the effect re-runs on change
      const currentlyExpanded = accordions.filter((a) => a.expanded());

      if (multiple) {
        this.previousExpanded = new Set(currentlyExpanded);
        return;
      }

      // Find newly expanded accordion
      const newlyExpanded = currentlyExpanded.find(
        (a) => !this.previousExpanded.has(a)
      );

      if (newlyExpanded && currentlyExpanded.length > 1) {
        untracked(() => {
          accordions.forEach((a) => {
            if (a !== newlyExpanded && a.expanded()) {
              a.expanded.set(false);
            }
          });
        });
      }

      this.previousExpanded = new Set(
        accordions.filter((a) => a.expanded())
      );
    });
  }

  /** Collapse all accordions. */
  collapseAll(): void {
    this.accordions().forEach((a) => a.expanded.set(false));
  }

  /** Expand all accordions (only meaningful when multiple=true). */
  expandAll(): void {
    this.accordions().forEach((a) => {
      if (!a.disabled()) {
        a.expanded.set(true);
      }
    });
  }
}
