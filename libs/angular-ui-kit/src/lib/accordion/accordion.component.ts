import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  type OnInit,
  input,
  model,
  computed,
  inject,
  linkedSignal,
  signal,
  contentChild,
  effect,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_CHEVRON_DOWN } from '@lifecorner/angular-ui-kit/icons';
import { AccordionHeaderDirective } from './accordion-header.directive';
import { AccordionContentDirective } from './accordion-content.directive';
import { ACCORDION_GROUP } from './accordion-group.token';
import { nameWithText } from '@lifecorner/angular-ui-kit/internal/a11y';

/** Unique id source for the header and the parts that name it. */
let accordionUid = 0;

/** Where the disclosure chevron sits relative to the header content. */
export type AccordionChevronPosition = 'start' | 'end';

/** Visual variant of `lc-accordion`. */
export type AccordionVariant = 'outlined' | 'flat' | 'plain';

/** Height of the header and size of the texts. */
export type AccordionSize = 'sm' | 'md' | 'lg';

/** Level of the heading around the title. */
export type AccordionHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * A section that opens and closes, e.g. a question of an FAQ or a group of
 * settings. Since 4.0 a native `<details>`: it works in prerendered HTML
 * without JavaScript and replaces `lc-disclosure`.
 *
 * Features:
 * - Two-way binding of the state (`[(expanded)]`)
 * - Plain `title` **or** a rich projected header (`lcAccordionHeader`)
 * - Body in the page from the start (`<ng-content>`, for search engines and the
 *   browser's page search, which opens the section), or a lazy or destroyable
 *   one (`lcAccordionContent` + `[lazy]` / `[destroyOnClose]`). A line that never
 *   wraps needs its own `overflow: hidden`, in a flex row also `min-width: 0`.
 * - Accessible: the header is the native `<summary>` with a real heading
 *   (`headingLevel`) in it; the closed body is out of the tab order
 * - CSS hooks, set on the host or an ancestor: `--lc-accordion-border` (frame
 *   and divider colour, `var(--lc-hairline)`), `--lc-accordion-header-bg`,
 *   `-header-fg`, `-header-border`, `-header-hover-bg`, `-header-padding`,
 *   `-header-bleed` (`plain` only) and `--lc-accordion-body-padding`
 *
 * @example
 * ```html
 * <lc-accordion title="How do I return an order?" [(expanded)]="isOpen">
 *   <p>Send it back within 30 days …</p>
 * </lc-accordion>
 * ```
 *
 * @example Rich header and lazy body
 * ```html
 * <lc-accordion variant="flat" chevronPosition="start" [lazy]="true">
 *   <ng-template lcAccordionHeader>
 *     <span>Order 1042</span>&ngsp;
 *     <lc-badge tone="success">Sent</lc-badge>&ngsp;
 *     <span style="margin-inline-start: auto">12:04</span>
 *   </ng-template>
 *   <ng-template lcAccordionContent>
 *     <app-order-details />
 *   </ng-template>
 * </lc-accordion>
 * ```
 */
@Component({
  selector: 'lc-accordion',
  standalone: true,
  imports: [IconComponent, NgTemplateOutlet],
  viewProviders: [ɵprovideKitIcons([ICON_CHEVRON_DOWN])],
  templateUrl: './accordion.component.html',
  styleUrl: './accordion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Since 3.55: `title` is an input, so a static `title="…"` stayed on the host
    // as a browser tooltip over the whole component.
    '[attr.title]': 'null',
  },
})
export class AccordionComponent implements OnInit {
  /**
   * Title displayed in the accordion header. Optional: when a
   * `lcAccordionHeader` template is projected it takes precedence, and `title`
   * (if set) starts the header's accessible name when `ariaLabel` is empty.
   * Since 3.55: the host keeps no `title` attribute, so a static `title="…"`
   * shows no browser tooltip over the whole component.
   * @default ''
   */
  readonly title = input<string>('');

  /**
   * Start of the header's accessible name; falls back to `title`. A
   * plain `title` is appended unless contained (WCAG 2.5.3 Label in Name).
   * With an `lcAccordionHeader` template, the name is this label (or `title`)
   * followed by the template's text, through `aria-labelledby`. Separate the
   * template's parts with whitespace (`&ngsp;`), and set a label only for
   * context that the template doesn't show.
   * @default ''
   */
  readonly ariaLabel = input<string>('');

  /**
   * Whether the section is open (two-way binding). `true` renders
   * `<details open>`, also in prerendered HTML. Since 4.2 a field in the body
   * can take the focus right after the next render (`afterNextRender`); the
   * section is then open at once, so the browser can scroll to the field.
   * Since 4.3 the whole field with its message (`aria-describedby`) stands in view, in a
   * dialog or a drawer too; where both don't fit, the field does.
   * @default false
   */
  readonly expanded = model<boolean>(false);

  /**
   * Visual variant. `'outlined'`: border and surface. `'flat'`: no border or
   * background; header and body keep their inset. `'plain'`: no border,
   * background or inline inset, so the title, chevron and body line up with
   * the content edge of the sheet or card around it; the hover background and
   * focus ring reach 8 px past that edge (`--lc-accordion-header-bleed`), so
   * keep that much room before a clipping or scrolling edge (`overflow: hidden`
   * or `overflow-x: auto`). The hook takes a length; `0px` puts them on the
   * edge. In an `lc-accordion-group` with a frame of its own (`variant`
   * `outlined` or `plain`) the group's frame counts.
   * @default 'outlined'
   */
  readonly variant = input<AccordionVariant>('outlined');

  /**
   * Height, inset and text size. On a touch screen every header is at least
   * 44 px high.
   * @default 'md'
   */
  readonly size = input<AccordionSize>('md');

  /**
   * The reader can't open or close it, and the header leaves the tab order.
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * The heading element (`h1`–`h6`) that holds the title in the header, so the
   * accordion fits into the outline of the page.
   * @default 3
   */
  readonly headingLevel = input<AccordionHeadingLevel>(3);

  /**
   * Where the chevron sits. `'start'` puts it first, so a header element at
   * the end (e.g. a time with `margin-inline-start: auto`) stays on the edge.
   * @default 'end'
   */
  readonly chevronPosition = input<AccordionChevronPosition>('end');

  /**
   * When `true`, a `lcAccordionContent` body is not instantiated until the
   * section is first opened; once created it stays in the page. Has no effect
   * on an `<ng-content>` body, which Angular always creates at once.
   * @default false
   */
  readonly lazy = input<boolean>(false);

  /**
   * When `true`, a `lcAccordionContent` body is destroyed on closing and
   * created again on the next opening. Takes precedence over {@link lazy}.
   * @default false
   */
  readonly destroyOnClose = input<boolean>(false);

  /**
   * Lets the body grow and shrink (since 4.1). Off, it opens and closes at once,
   * for long content that would push the page through many steps. A group that is
   * not animated counts for all of its items.
   * @default true
   */
  readonly animated = input<boolean>(true);

  /** Rich header template, if projected via `lcAccordionHeader`. */
  readonly headerTemplate = contentChild(AccordionHeaderDirective);

  /** Lazy/deferred body template, if projected via `lcAccordionContent`. */
  readonly contentTemplate = contentChild(AccordionContentDirective);

  /** Id of the header; the parts of a labelled rich header derive theirs. */
  protected readonly headerId = `lc-accordion-header-${accordionUid++}`;

  private readonly nearestGroup = inject(ACCORDION_GROUP, { optional: true });

  /** The group this is an item of, not the one around its parent accordion. */
  protected readonly group = computed(() =>
    this.nearestGroup?.accordions().includes(this) ? this.nearestGroup : null,
  );

  /** Opened by the reader in prerendered HTML, before Angular took over. */
  private readonly openBeforeHydration =
    (inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.firstElementChild as HTMLDetailsElement | null)?.open ?? false;

  /** What the last render wrote into `open`. */
  private renderedOpen = false;

  /** Opened by its header (since 4.3), not by a link or by the app: it keeps its motion around a link's target. */
  private readonly openedByHeader = linkedSignal({ source: this.expanded, computation: () => false });

  /** Latches to `true` the first time the panel is opened (for lazy bodies). */
  private readonly hasBeenOpened = signal(false);

  constructor() {
    // Record the first open so lazy bodies can render (and stay) afterwards.
    effect(() => {
      if (this.expanded()) {
        this.hasBeenOpened.set(true);
      }
    });
  }

  ngOnInit(): void {
    if (this.openBeforeHydration) this.expanded.set(true);
  }

  /**
   * Label that starts a rich header's name (`ariaLabel`, else `title`); empty
   * without a header template.
   */
  protected readonly richHeaderLabel = computed(() =>
    this.headerTemplate() ? (this.ariaLabel() || this.title()).trim() : '',
  );

  /**
   * Accessible label of a plain header (WCAG 2.5.3 Label in Name): the
   * override, then the visible title unless contained. Without an override the
   * title names it, as the template's text names a rich header.
   */
  protected readonly headerAriaLabel = computed(() =>
    this.headerTemplate() || !this.ariaLabel().trim() ? null : nameWithText(this.ariaLabel(), this.title()),
  );

  /** A labelled rich header: its hidden label, then the template's text. */
  protected readonly headerLabelledBy = computed(() =>
    this.richHeaderLabel() ? `${this.headerId}-label ${this.headerId}-content` : null,
  );

  /**
   * Whether the `lcAccordionContent` body should currently be in the DOM.
   * - `destroyOnClose`: only while expanded.
   * - `lazy`: from the first open onward.
   * - otherwise: always (eager).
   */
  protected readonly shouldRenderBody = computed(() => {
    if (this.destroyOnClose()) return this.expanded();
    if (this.lazy()) return this.hasBeenOpened();
    return true;
  });

  protected readonly accordionClasses = computed(() => {
    const frame = this.group()?.variant() ?? 'separate';
    const classes = [
      'lc-accordion',
      `lc-accordion--${frame === 'separate' ? this.variant() : frame}`,
      `lc-accordion--${this.size()}`,
      `lc-accordion--chevron-${this.chevronPosition()}`,
    ];
    if (frame !== 'separate') classes.push('lc-accordion--grouped');
    if (this.expanded()) classes.push('lc-accordion--expanded');
    if (this.openedByHeader()) classes.push('lc-accordion--by-header');
    if (this.disabled()) classes.push('lc-accordion--disabled');
    if (!this.animated() || this.group()?.animated() === false) classes.push('lc-accordion--instant');
    return classes.join(' ');
  });

  protected openAttribute(): '' | null {
    this.renderedOpen = this.expanded();
    return this.renderedOpen ? '' : null;
  }

  /** Angular opens and closes it, so the model changes with the click (also from Enter and Space). */
  protected onHeaderClick(event: Event): void {
    event.preventDefault();
    if (this.disabled()) return;
    this.expanded.update((open) => !open);
    this.openedByHeader.set(this.expanded());
  }

  /** The browser opened or closed it: page search, a link into the body, the group's `name`. */
  protected onToggle(event: Event): void {
    const details = event.target as HTMLDetailsElement;
    if (details.open) this.showFocusedField(details);
    if (details.open === this.renderedOpen) return;
    this.renderedOpen = details.open;
    this.expanded.set(details.open);
  }

  /**
   * A field in the body that took the focus as the section opened stands in view as a whole, with its
   * message (since 4.3). After a key press Firefox scrolls back until only the line of the caret shows, which
   * can be after this event, so the next frame asks for both. In view already, nothing scrolls.
   */
  private showFocusedField(details: HTMLDetailsElement): void {
    requestAnimationFrame(() => {
      const body = details.querySelector(':scope > .lc-accordion__column');
      const field = body?.querySelector(':focus');
      if (!body || !field) return;
      const root = field.getRootNode() as Document | ShadowRoot;
      const messages = (field.getAttribute('aria-describedby') ?? '')
        .split(/\s+/)
        .map((id) => root.getElementById(id))
        .filter((element) => body.contains(element));
      // The field comes last, so it wins when both don't fit. At once: where the app sets
      // `scroll-behavior: smooth`, the second call would stop the first. `?.()`: jsdom has no `scrollIntoView`.
      for (const element of [...messages, field]) element?.scrollIntoView?.({ block: 'nearest', behavior: 'instant' });
    });
  }
}
