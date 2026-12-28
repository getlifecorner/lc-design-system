import { Directive, TemplateRef, inject } from '@angular/core';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';

/** Context of an `lcSidenavLabel` template (since 3.47). */
export interface SidenavLabelContext {
  /** The item whose label is drawn. */
  $implicit: NavigationItem;
  /** 1 = a top-level item, +1 per section or group above it. */
  level: number;
  /** The sidenav's `highlight`, trimmed (`''` = none). */
  highlight: string;
}

/**
 * Replaces an `lc-sidenav` item's label text at every level (since 3.47),
 * inside `.lc-sidenav__nav-label`: one line that ends in an ellipsis, and with
 * enlarged text (125 % and more, in the drawer above 100 %) as many lines as it
 * needs. The template must show the label text: it is the link's accessible
 * name. Put nothing interactive in it. The sidenav's `highlight` is not
 * applied; the template gets it in its context. Since 4.2 the template may
 * begin with an `@let` in a prerendered page too.
 *
 * @example
 * ```html
 * <lc-sidenav [items]="items">
 *   <ng-template lcSidenavLabel let-item let-level="level">
 *     <span class="code">{{ item.id }}</span> {{ item.label }}
 *   </ng-template>
 * </lc-sidenav>
 * ```
 */
@Directive({
  selector: 'ng-template[lcSidenavLabel]',
  standalone: true,
})
export class SidenavLabelDirective {
  public readonly template = inject<TemplateRef<SidenavLabelContext>>(TemplateRef);

  /** Types the template's context (`let-item`, `let-level`, `let-highlight`) in strict templates. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- the type predicate is the guard's whole job
  static ngTemplateContextGuard(_dir: SidenavLabelDirective, ctx: unknown): ctx is SidenavLabelContext {
    return true;
  }
}
