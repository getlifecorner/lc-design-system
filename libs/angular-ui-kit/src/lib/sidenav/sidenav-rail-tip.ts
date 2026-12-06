/**
 * The collapsed rail's label in the top layer (3.53, request 074,
 * finance-intelligence app-shell-prove-2026-11-29 row 1).
 *
 * The rail labels were `::after` boxes at `left: 100%` of the item, so a
 * scrolling ancestor (the app shell's nav column, `overflow-y: auto`) clipped
 * them. This helper shows the item's `data-tooltip` in one `popover="manual"`
 * span instead: a popover sits in the top layer, which no scroller, transform
 * or z-index clips. It is created on the first hover or keyboard focus (the
 * DOM at rest and the prerendered HTML stay as before) and only where the
 * popover API exists; elsewhere the `::after` labels work as before.
 *
 * Internal: not exported from the entry.
 */

/** Items with a rail label: the three `::after` show rules of the stylesheet. */
const TARGETS = '.lc-sidenav__nav-item[data-tooltip], .lc-sidenav__brand[data-tooltip], .lc-sidenav__rail-item[data-tooltip]';

/** Gap between the item and the tip, and the viewport margin (px). */
const GAP = 8;

type PopoverElement = HTMLElement & { showPopover(): void; hidePopover(): void };

export class SidenavRailTip {
  private tip: PopoverElement | null = null;
  /** Whether the tip is shown (`:popover-open`, tracked here: older selector engines don't know it). */
  private open = false;
  private target: HTMLElement | null = null;
  /** The item whose tip Escape dismissed: no tip again until the pointer or focus leaves it. */
  private dismissed: HTMLElement | null = null;
  private observer: MutationObserver | null = null;

  constructor(private readonly host: HTMLElement) {}

  /** Adds the listeners (call in the browser only, e.g. in `afterNextRender`). */
  attach(): void {
    this.host.addEventListener('pointerover', this.onPointerOver);
    this.host.addEventListener('pointerout', this.onPointerOut);
    this.host.addEventListener('focusin', this.onFocusIn);
    this.host.addEventListener('focusout', this.onFocusOut);
  }

  /** Removes every listener and the tip. */
  detach(): void {
    this.hide();
    this.host.removeEventListener?.('pointerover', this.onPointerOver);
    this.host.removeEventListener?.('pointerout', this.onPointerOut);
    this.host.removeEventListener?.('focusin', this.onFocusIn);
    this.host.removeEventListener?.('focusout', this.onFocusOut);
    this.tip?.remove();
    this.tip = null;
  }

  /** The rail item with a label under `node`, only inside a collapsed sidenav. */
  private itemOf(node: EventTarget | null): HTMLElement | null {
    const item = (node as Element | null)?.closest?.(TARGETS) as HTMLElement | null;
    return item && this.host.contains(item) && item.closest('.lc-sidenav--collapsed') ? item : null;
  }

  private readonly onPointerOver = (event: Event): void => {
    const item = this.itemOf(event.target);
    if (item) this.show(item);
  };

  private readonly onPointerOut = (event: Event): void => {
    const item = this.itemOf(event.target);
    if (!item || item.contains((event as PointerEvent).relatedTarget as Node | null)) return;
    if (this.dismissed === item) this.dismissed = null;
    // Keyboard focus keeps its tip when the pointer leaves.
    if (item === this.target && !this.focusVisible(item)) this.hide();
  };

  private readonly onFocusIn = (event: Event): void => {
    const item = this.itemOf(event.target);
    if (item && event.target === item && this.focusVisible(item)) this.show(item);
  };

  private readonly onFocusOut = (event: Event): void => {
    const item = this.itemOf(event.target);
    if (!item) return;
    if (this.dismissed === item) this.dismissed = null;
    if (item === this.target && !item.matches(':hover')) this.hide();
  };

  /** Escape dismisses the tip (WCAG 1.4.13); the key still reaches everyone else. */
  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.target) return;
    this.dismissed = this.target;
    this.hide();
  };

  private readonly onViewportChange = (): void => {
    if (this.target && this.tip) this.place(this.target, this.tip);
  };

  private focusVisible(item: HTMLElement): boolean {
    try {
      return item.matches(':focus-visible');
    } catch {
      return false;
    }
  }

  private show(item: HTMLElement): void {
    const text = item.getAttribute('data-tooltip');
    if (!text || item.getAttribute('aria-expanded') === 'true' || this.dismissed === item) return;
    const tip = this.tipElement(item);
    if (!tip) return;
    if (this.target && this.target !== item) this.hide();
    this.target = item;
    item.setAttribute('data-lc-tip', '');
    tip.textContent = text;
    if (!this.open) {
      tip.showPopover();
      this.open = true;
      const win = item.ownerDocument.defaultView;
      win?.addEventListener('scroll', this.onViewportChange, { capture: true, passive: true });
      win?.addEventListener('resize', this.onViewportChange, { passive: true });
      item.ownerDocument.addEventListener('keydown', this.onKeydown);
    }
    this.place(item, tip);
    // An opened group (its menu) or an expanded rail hides the tip.
    this.observer?.disconnect();
    if (typeof MutationObserver !== 'undefined') {
      this.observer = new MutationObserver(() => {
        if (this.target && (this.target.getAttribute('aria-expanded') === 'true' || !this.itemOf(this.target))) this.hide();
      });
      this.observer.observe(item, { attributes: true, attributeFilter: ['aria-expanded', 'data-tooltip'] });
      const aside = item.closest('.lc-sidenav');
      if (aside) this.observer.observe(aside, { attributes: true, attributeFilter: ['class'] });
    }
  }

  private hide(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.target?.removeAttribute('data-lc-tip');
    const doc = (this.target ?? this.host).ownerDocument;
    this.target = null;
    const tip = this.tip;
    if (tip && this.open) {
      this.open = false;
      if (tip.isConnected) tip.hidePopover();
      doc.defaultView?.removeEventListener('scroll', this.onViewportChange, { capture: true });
      doc.defaultView?.removeEventListener('resize', this.onViewportChange);
      doc.removeEventListener('keydown', this.onKeydown);
    }
  }

  /** The tip span, created once (beside the item's sidenav, so it inherits the page's tokens). */
  private tipElement(item: HTMLElement): PopoverElement | null {
    if (this.tip?.isConnected) return this.tip;
    if (this.tip) {
      this.hide();
      this.tip = null;
    }
    const span = item.ownerDocument.createElement('span') as PopoverElement;
    if (typeof span.showPopover !== 'function') return null;
    span.className = 'lc-sidenav__rail-tip';
    span.setAttribute('popover', 'manual');
    span.setAttribute('aria-hidden', 'true');
    this.host.appendChild(span);
    this.tip = span;
    return span;
  }

  /**
   * Beside the item, 8 px apart and centred on it: after its end in LTR
   * (before it in RTL), on the other side when that side has no room, and
   * kept 8 px inside the viewport.
   */
  private place(item: HTMLElement, tip: PopoverElement): void {
    const doc = item.ownerDocument;
    const vw = doc.documentElement.clientWidth || doc.defaultView?.innerWidth || 0;
    const vh = doc.documentElement.clientHeight || doc.defaultView?.innerHeight || 0;
    const box = item.getBoundingClientRect();
    const width = tip.offsetWidth;
    const height = tip.offsetHeight;
    const rtl = doc.defaultView?.getComputedStyle(item).direction === 'rtl';
    const after = box.right + GAP;
    const before = box.left - GAP - width;
    let x = rtl ? (before >= GAP ? before : after) : after + width <= vw - GAP ? after : before;
    x = Math.max(GAP, Math.min(x, vw - GAP - width));
    let y = box.top + box.height / 2;
    if (vh > 0) y = Math.max(GAP + height / 2, Math.min(y, vh - GAP - height / 2));
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  }
}
