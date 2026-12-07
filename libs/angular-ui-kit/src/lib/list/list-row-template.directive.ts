import {
  Directive,
  EmbeddedViewRef,
  OnChanges,
  SimpleChanges,
  TemplateRef,
  ViewContainerRef,
  inject,
  input,
} from '@angular/core';
import type { ListItem } from './list.component';

/**
 * Kit-internal (3.54, request 075, finance-intelligence designsprache-2
 * row 2): renders a row's `lcListItem` template and, while `chevron` is set,
 * its own host element after it: `lc-list`'s chevron, written as
 * `<lc-icon *lcListRowTemplate="tpl; item: item; chevron: on" …>`. It holds
 * one anchor, as the `ngTemplateOutlet` it replaces, so a template row
 * without the chevron keeps the nodes of 3.53 (an `@if` would add one per
 * branch to every row).
 */
@Directive({
  selector: '[lcListRowTemplate]',
  standalone: true,
})
export class ListRowTemplateDirective implements OnChanges {
  /** The consumer's `lcListItem` template. */
  readonly lcListRowTemplate = input.required<TemplateRef<{ $implicit: ListItem }>>();

  /** The row's item, the template's `$implicit`. */
  readonly lcListRowTemplateItem = input.required<ListItem>();

  /** Whether the chevron (this directive's own template) follows the row's template. @default false */
  readonly lcListRowTemplateChevron = input<boolean>(false);

  private readonly container = inject(ViewContainerRef);
  private readonly chevron = inject<TemplateRef<unknown>>(TemplateRef);
  private readonly context: { $implicit: ListItem } = { $implicit: undefined as unknown as ListItem };
  private chevronView: EmbeddedViewRef<unknown> | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    this.context.$implicit = this.lcListRowTemplateItem();
    if (changes['lcListRowTemplate']) {
      this.container.clear();
      this.chevronView = null;
      this.container.createEmbeddedView(this.lcListRowTemplate(), this.context);
    }
    if (this.lcListRowTemplateChevron() && !this.chevronView) {
      this.chevronView = this.container.createEmbeddedView(this.chevron);
    } else if (!this.lcListRowTemplateChevron() && this.chevronView) {
      this.chevronView.destroy();
      this.chevronView = null;
    }
  }
}
