import {
  Directive,
  input,
  ElementRef,
  OnDestroy,
  Renderer2,
  ViewContainerRef,
  ComponentRef,
  HostListener,
  Component,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { Overlay, OverlayRef, ConnectedPosition, FlexibleConnectedPositionStrategy } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { Subscription } from 'rxjs';
import { OverlayStackService } from '@lifecorner/angular-ui-kit/internal/overlay';
import { closestLang } from '@lifecorner/angular-ui-kit/internal/a11y';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

/**
 * Internal tooltip content component
 */
@Component({
  selector: 'lc-tooltip-content',
  standalone: true,
  imports: [],
  template: `<div class="lc-tooltip-inner">{{ content }}</div>@if (description) {<span class="lc-tooltip-description" [id]="descriptionId" hidden>{{ description }}</span>}`,
  styles: [
    `
      :host {
        display: block;
        /* Inverted surface: reads as a tooltip in both themes and keeps AAA
           contrast — near-white on the dark theme, near-black on the light one. */
        background-color: var(--lc-ink);
        color: var(--lc-surface);
        padding: 0.5rem 0.75rem;
        border-radius: var(--lc-radius-control);
        font-size: var(--lc-font-size-sm);
        line-height: 1.25rem;
        /* Since 4.2: a window below 316 px keeps 8 px at both sides */
        max-width: min(300px, calc(100vw - 16px));
        word-wrap: break-word;
        box-shadow: 0 0 transparent;
        position: relative;
      }

      /* 4.0 (WCAG 1.4.13): the 8 px between the element and its tooltip belong to the
         tooltip, so the pointer can move onto it without closing it. */
      :host::before {
        content: '';
        position: absolute;
        inset: -8px;
      }

      .lc-tooltip-inner {
        position: relative;
      }

      /* Forced colours drop the ground, and only a line sets it off from the page. */
      @media (forced-colors: active) {
        :host {
          outline: 1px solid CanvasText;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'lc-tooltip',
    role: 'tooltip',
  },
})
export class TooltipContentComponent {
  content = '';
  /** Since 3.51: the hidden description text; `''`: no element. */
  description = '';
  /** Id of the hidden description element. */
  descriptionId = '';
}

const POSITIONS: Record<TooltipPosition, ConnectedPosition> = {
  top: {
    originX: 'center',
    originY: 'top',
    overlayX: 'center',
    overlayY: 'bottom',
    offsetY: -8,
    panelClass: 'lc-tooltip--top',
  },
  bottom: {
    originX: 'center',
    originY: 'bottom',
    overlayX: 'center',
    overlayY: 'top',
    offsetY: 8,
    panelClass: 'lc-tooltip--bottom',
  },
  left: {
    originX: 'start',
    originY: 'center',
    overlayX: 'end',
    overlayY: 'center',
    offsetX: -8,
    panelClass: 'lc-tooltip--left',
  },
  right: {
    originX: 'end',
    originY: 'center',
    overlayX: 'start',
    overlayY: 'center',
    offsetX: 8,
    panelClass: 'lc-tooltip--right',
  },
};

const POSITION_NAMES = Object.keys(POSITIONS) as TooltipPosition[];

/** The positions beside the element. */
const SIDES: readonly TooltipPosition[] = ['left', 'right'];

/** The room in px between the element and its tooltip. */
const GAP = 8;

/** The room in px to the window's left and right edge (since 4.2). */
const EDGE = 8;

/** Fallback order when the preferred side does not fit the viewport. */
const FALLBACKS: Record<TooltipPosition, TooltipPosition[]> = {
  top: ['bottom', 'right', 'left'],
  bottom: ['top', 'right', 'left'],
  left: ['right', 'top', 'bottom'],
  right: ['left', 'top', 'bottom'],
};

/**
 * What the tooltip describes (since 3.32): the host when it matches, else the
 * first element inside it that does (`lc-button`'s `<button>`).
 */
const CONTROL =
  'a[href], button, input:not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Tooltip directive for displaying contextual information.
 *
 * Use for a short text that names a control, shown on hover or focus; content
 * with fields or links is `lc-popover`.
 *
 * Uses Angular CDK Overlay for positioning; flips to the opposite side when
 * the preferred one does not fit the viewport, and can be dismissed with
 * Escape (WCAG 1.4.13). It keeps 8 px to the window's left and right edge
 * (since 4.2).
 *
 * The tooltip takes the `lang` of the host's closest `[lang]` (since 3.31).
 *
 * The pointer can move from the element onto the tooltip, which then stays
 * (since 4.0, WCAG 1.4.13).
 *
 * Shows on hover and on keyboard focus of the host or of an element inside it
 * (since 3.32). On a wrapper such as `lc-button`, the tooltip describes and
 * anchors to the wrapped `<button>`. On a host with several controls, the one
 * that has focus is described (since 3.33); on hover, the first.
 *
 * @example
 * ```html
 * <button lcTooltip="Click me!" tooltipPosition="top">
 *   Hover or focus
 * </button>
 * ```
 */
@Directive({
  selector: '[lcTooltip]',
  standalone: true,
})
export class TooltipDirective implements OnDestroy {
  private static nextId = 0;

  /**
   * Tooltip content text
   */
  lcTooltip = input.required<string>();

  /**
   * Tooltip position
   * @default 'top'
   */
  tooltipPosition = input<TooltipPosition>('top');

  /**
   * Show delay in milliseconds
   * @default 0
   */
  tooltipShowDelay = input<number>(0);

  /**
   * Hide delay in milliseconds
   * @default 0
   */
  tooltipHideDelay = input<number>(0);

  /**
   * Whether tooltip is disabled
   * @default false
   */
  tooltipDisabled = input<boolean>(false);

  /**
   * Since 3.51: the described element's accessible description while the
   * tooltip shows, instead of the visible text. Use it when the visible text
   * repeats the element's name (a cut label shown in full before the hint), so
   * the name is not heard twice. The visible text stays `lcTooltip`;
   * `aria-describedby` points at a hidden element inside the tooltip
   * (`{tooltipId}-description`) that holds this text. `''`: the visible text
   * describes, as before.
   * @default ''
   */
  tooltipDescription = input<string>('');

  /**
   * Id of the tooltip element; while shown, the `aria-describedby` of the
   * described element (the host, or the focusable element it wraps, such as
   * `lc-button`'s `<button>`) points at it.
   */
  readonly tooltipId = `lc-tooltip-${++TooltipDirective.nextId}`;

  /** Since 3.51: id of the hidden description element (with `tooltipDescription`). */
  private readonly descriptionId = `${this.tooltipId}-description`;

  /** The id `aria-describedby` points at while shown: the tooltip, or its hidden description. */
  private describedById = this.tooltipId;

  private overlayRef?: OverlayRef;
  private tooltipRef?: ComponentRef<TooltipContentComponent>;
  private positionStrategy?: FlexibleConnectedPositionStrategy;
  private anchor?: HTMLElement;
  /** The element whose `aria-describedby` holds the tooltip id while shown. */
  private describedEl?: HTMLElement;
  private positionSubscription?: Subscription;
  private showTimeout?: number;
  private hideTimeout?: number;
  private escapeListener?: (event: KeyboardEvent) => void;

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly renderer = inject(Renderer2);
  private readonly overlayStack = inject(OverlayStackService);

  ngOnDestroy(): void {
    this.hide();
    this.cleanup();
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.showWithDelay();
  }

  /** Hides, unless the pointer moves onto the tooltip (since 4.0, WCAG 1.4.13). */
  @HostListener('mouseleave', ['$event'])
  onMouseLeave(event?: MouseEvent): void {
    if (this.overlayRef?.overlayElement?.contains(event?.relatedTarget as Node | null)) return;
    this.hideWithDelay();
  }

  @HostListener('focus')
  onFocus(): void {
    this.showWithDelay();
  }

  @HostListener('blur')
  onBlur(): void {
    this.hideWithDelay();
  }

  /**
   * Since 3.32: `focus` does not bubble, so focus on an element inside the host
   * (`lc-button`'s `<button>`) arrives as `focusin`. The host's own focus is
   * handled by `onFocus`, so it is skipped here.
   */
  @HostListener('focusin', ['$event'])
  onFocusIn(event: FocusEvent): void {
    if (event.target === this.elementRef.nativeElement) return;
    // Since 3.33: focus moved to another control inside the host while the
    // tooltip shows: that control is described now.
    const target = event.target as HTMLElement | null;
    if (this.tooltipRef && target?.matches?.(CONTROL) && target !== this.describedEl) {
      this.removeDescribedBy();
      this.addDescribedBy(target);
    }
    this.showWithDelay();
  }

  /** Hides when focus leaves the host from an element inside it (not when it moves within). */
  @HostListener('focusout', ['$event'])
  onFocusOut(event: FocusEvent): void {
    const host = this.elementRef.nativeElement;
    if (event.target === host) return;
    const next = event.relatedTarget as Node | null;
    if (next && host.contains(next)) return;
    this.hideWithDelay();
  }

  /**
   * Show tooltip programmatically
   */
  show(): void {
    if (this.tooltipDisabled() || !this.lcTooltip()) {
      return;
    }

    this.clearTimeouts();

    if (!this.overlayRef) {
      this.createOverlay();
    }

    if (!this.tooltipRef && this.overlayRef) {
      // Resolved at every show: the wrapped control is described, and it is the
      // anchor when it is the host's only child (since 3.32)
      const control = this.resolveControl();
      this.anchor = this.resolveAnchor(control);
      this.positionStrategy?.setOrigin(this.anchor);

      const portal = new ComponentPortal(TooltipContentComponent, this.viewContainerRef);
      this.tooltipRef = this.overlayRef.attach(portal) as ComponentRef<TooltipContentComponent>;
      // Until it has its place, the pane lies where a click may be meant for something else
      this.overlayRef.overlayElement?.style.setProperty('pointer-events', 'none');
      this.tooltipRef.instance.content = this.lcTooltip();
      // Since 3.51: a separate description, read once per show as the text
      const description = this.tooltipDescription();
      this.tooltipRef.instance.description = description;
      this.tooltipRef.instance.descriptionId = this.descriptionId;
      this.describedById = description ? this.descriptionId : this.tooltipId;

      const tooltipEl = this.tooltipRef.location.nativeElement as HTMLElement;
      // Hovered, the tooltip stays (since 4.0); its listeners go with its element
      this.renderer.listen(tooltipEl, 'mouseenter', () => this.clearTimeouts());
      this.renderer.listen(tooltipEl, 'mouseleave', (event: MouseEvent) => {
        if (!this.elementRef.nativeElement.contains(event.relatedTarget as Node | null)) this.hideWithDelay();
      });
      // The id is what the described element's aria-describedby points at
      this.renderer.setAttribute(tooltipEl, 'id', this.tooltipId);
      // The overlay renders under <body>, outside the host's lang (WCAG 3.1.2):
      // the tooltip takes the host's closest [lang], read at every show
      const lang = closestLang(this.elementRef.nativeElement);
      if (lang !== null) this.renderer.setAttribute(tooltipEl, 'lang', lang);
      this.addDescribedBy(control);
      this.setPositionClass(this.tooltipPosition());

      // Escape dismisses the tooltip (WCAG 1.4.13) — only when it is the
      // top-most overlay, so a modal underneath is not closed by the same key
      this.overlayStack.push(this.tooltipId);
      if (typeof document !== 'undefined') {
        this.escapeListener = (event: KeyboardEvent) => {
          if (event.key !== 'Escape' || !this.overlayStack.claim(this.tooltipId, event)) return;
          event.stopPropagation();
          this.hide();
        };
        document.addEventListener('keydown', this.escapeListener);
      }
    }
  }

  /**
   * Hide tooltip programmatically
   */
  hide(): void {
    this.clearTimeouts();

    if (this.escapeListener) {
      document.removeEventListener('keydown', this.escapeListener);
      this.escapeListener = undefined;
    }
    this.overlayStack.remove(this.tooltipId);

    if (this.tooltipRef) {
      this.tooltipRef.destroy();
      this.tooltipRef = undefined;
    }

    if (this.overlayRef) {
      this.overlayRef.detach();
    }

    this.removeDescribedBy();
  }

  /**
   * Toggle tooltip visibility
   */
  toggle(): void {
    if (this.tooltipRef) {
      this.hide();
    } else {
      this.show();
    }
  }

  private showWithDelay(): void {
    this.clearTimeouts();
    const delay = this.tooltipShowDelay();

    if (delay > 0) {
      this.showTimeout = window.setTimeout(() => this.show(), delay);
    } else {
      this.show();
    }
  }

  private hideWithDelay(): void {
    this.clearTimeouts();
    const delay = this.tooltipHideDelay();

    if (delay > 0) {
      this.hideTimeout = window.setTimeout(() => this.hide(), delay);
    } else {
      this.hide();
    }
  }

  private createOverlay(): void {
    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(this.elementRef)
      .withPositions(this.getPositions());
    this.positionStrategy = positionStrategy;

    // Since 3.61: after every placement (open, flip, scroll, resize)
    // keep the panel inside the viewport. The CDK's push can leave a panel past
    // the edge (large text on a phone); its own transform stays.
    const apply = positionStrategy.apply.bind(positionStrategy);
    positionStrategy.apply = () => {
      // The CDK measures the pane without the last clamp
      this.overlayRef?.overlayElement?.style.removeProperty('translate');
      positionStrategy.withPositions(this.getPositions());
      apply();
      this.clampToViewport();
      this.overlayRef?.overlayElement?.style.removeProperty('pointer-events');
    };

    // Keep the tooltip element's position class in sync with the side the
    // overlay actually chose (it flips at viewport edges)
    this.positionSubscription = positionStrategy.positionChanges.subscribe((change) => {
      const applied = POSITION_NAMES.find((p) => POSITIONS[p] === change.connectionPair);
      if (applied) this.setPositionClass(applied);
    });

    this.overlayRef = this.overlay.create({
      positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    }) as OverlayRef;
  }

  /**
   * Moves the pane back inside the viewport when the panel ends past an edge,
   * with the CSS `translate` property on top of the CDK's placement (rounded up
   * to 0.5 px, never past the opposite edge). A panel that fits leaves the
   * pane's style exactly as the CDK set it (since 3.61). Since 4.2 a panel above
   * or below its element keeps 8 px to the left and right edge; beside it, the
   * shift would take the 8 px between the two.
   */
  private clampToViewport(): void {
    const pane = this.overlayRef?.overlayElement;
    if (!pane) return;
    const panel = (this.tooltipRef?.location.nativeElement as HTMLElement | undefined) ?? pane;
    const root = pane.ownerDocument?.documentElement;
    if (!root) return;
    const rect = panel.getBoundingClientRect();
    if (!rect.width && !rect.height) return;
    const beside = SIDES.some((side) => panel.classList.contains(`lc-tooltip--${side}`));
    const dx = clampShift(rect.left, rect.right, root.clientWidth, beside ? 0 : EDGE);
    const dy = clampShift(rect.top, rect.bottom, root.clientHeight);
    if (dx || dy) pane.style.setProperty('translate', `${dx}px ${dy}px`);
  }

  /**
   * Preferred position first, then the fallbacks the overlay may flip to. Since
   * 4.2 a side of the element counts only with room for the tooltip, 8 px to the
   * element and 8 px to the window's edge: pushed into the window it would take
   * the first 8 px. Without room above and below it stays the last choice.
   */
  private getPositions(): ConnectedPosition[] {
    const position = this.tooltipPosition();
    const order = [position, ...FALLBACKS[position]];
    const panel = this.tooltipRef?.location.nativeElement as HTMLElement | undefined;
    const root = this.anchor?.ownerDocument?.documentElement;
    if (this.anchor && root && panel?.offsetWidth) {
      const { left, right, top, bottom } = this.anchor.getBoundingClientRect();
      const width = panel.offsetWidth + GAP + EDGE;
      const height = panel.offsetHeight + GAP;
      const beside = (left >= width ? ['left'] : []).concat(root.clientWidth - right >= width ? ['right'] : []);
      const tight = order.filter((p) => SIDES.includes(p) && !beside.includes(p));
      const last = top >= height || root.clientHeight - bottom >= height ? [] : tight;
      return [...order.filter((p) => !tight.includes(p)), ...last].map((p) => POSITIONS[p]);
    }
    return order.map((p) => POSITIONS[p]);
  }

  private setPositionClass(position: TooltipPosition): void {
    const tooltipEl = this.tooltipRef?.location.nativeElement as HTMLElement | undefined;
    if (!tooltipEl) return;
    for (const p of POSITION_NAMES) {
      this.renderer.removeClass(tooltipEl, `lc-tooltip--${p}`);
    }
    this.renderer.addClass(tooltipEl, `lc-tooltip--${position}`);
  }

  /**
   * The described element: the host if it is a control, else the control inside
   * it that has focus, else the
   * first control inside it, else the host.
   */
  private resolveControl(): HTMLElement {
    const host = this.elementRef.nativeElement;
    if (host.matches(CONTROL)) return host;
    const focused = host.ownerDocument?.activeElement as HTMLElement | null | undefined;
    if (focused && focused !== host && host.contains(focused) && focused.matches(CONTROL)) return focused;
    return host.querySelector<HTMLElement>(CONTROL) ?? host;
  }

  /** The overlay origin: the control when it is the host's only element child (a wrapper), else the host. */
  private resolveAnchor(control: HTMLElement): HTMLElement {
    const host = this.elementRef.nativeElement;
    return control !== host && host.childElementCount === 1 && host.firstElementChild === control ? control : host;
  }

  /** Append the tooltip id to the element's aria-describedby without clobbering ids the caller set. */
  private addDescribedBy(el: HTMLElement): void {
    this.describedEl = el;
    const ids = (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
    if (!ids.includes(this.describedById)) ids.push(this.describedById);
    this.renderer.setAttribute(el, 'aria-describedby', ids.join(' '));
  }

  /** Removes the tooltip id (or its description's) from the element it was added to, keeping the other ids. */
  private removeDescribedBy(): void {
    const el = this.describedEl ?? this.elementRef.nativeElement;
    this.describedEl = undefined;
    const ids = (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
    const own = (id: string) => id === this.tooltipId || id === this.descriptionId;
    if (!ids.some(own)) return;
    const rest = ids.filter((id) => !own(id));
    if (rest.length) {
      this.renderer.setAttribute(el, 'aria-describedby', rest.join(' '));
    } else {
      this.renderer.removeAttribute(el, 'aria-describedby');
    }
  }

  private clearTimeouts(): void {
    if (this.showTimeout) {
      window.clearTimeout(this.showTimeout);
      this.showTimeout = undefined;
    }
    if (this.hideTimeout) {
      window.clearTimeout(this.hideTimeout);
      this.hideTimeout = undefined;
    }
  }

  private cleanup(): void {
    this.clearTimeouts();
    this.positionSubscription?.unsubscribe();
    this.positionSubscription = undefined;
    this.positionStrategy = undefined;
    if (this.overlayRef) {
      this.overlayRef.dispose();
      this.overlayRef = undefined;
    }
  }
}

/**
 * The shift that brings `[start, end]` inside `[0, size]`: the overflow past
 * one edge rounded up to 0.5 px, but never past the other edge; 0 when it fits.
 * `margin` stays free at both edges; without the room for it, both get the same rest.
 */
function clampShift(start: number, end: number, size: number, margin = 0): number {
  const up = (value: number) => Math.ceil(value * 2) / 2;
  const edge = Math.max(0, Math.min(margin, (size - (end - start)) / 2));
  if (end > size - edge) return -Math.min(up(end - size + edge), Math.max(0, start - edge));
  if (start < edge) return Math.min(up(edge - start), Math.max(0, size - edge - end));
  return 0;
}
