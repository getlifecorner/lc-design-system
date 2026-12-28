import { clippingParent, paddingBox, type WindowBox } from './clipping-parent';
import { usesTopLayer, type TopLayerService } from './top-layer.service';

/** Where a raised panel stands: its left edge, and its upper or (`above` its trigger) its lower edge, px in the window. */
export interface RaisedPlace {
  x: number;
  y: number;
  above: boolean;
}

/**
 * A panel beside its trigger (`lc-popover`, `lc-menu`) that a scrolling parent
 * would cut. It goes to the browser's top layer where it is in the DOM, so its
 * roles, its hooks, the focus trap of a dialog around it and a click outside work
 * as before; the class `className` places it from `--_x`, `--_y` or `--_y-end` and
 * `--_w`. `follow` is called once per frame while something around it scrolls.
 */
export class RaisedPanel {
  private panel: HTMLElement | null = null;
  private cutBy: HTMLElement | null = null;
  private takeBack: (() => void) | null = null;
  private frame: number | null = null;

  constructor(
    private readonly topLayer: TopLayerService,
    private readonly className: string,
    private readonly follow: () => void,
  ) {}

  /** Whether the panel stands in the top layer. */
  get isUp(): boolean {
    return this.panel !== null;
  }

  /** Raises `panel` when a parent would cut it at `box`. Call it after a render, before the first paint. */
  raise(panel: HTMLElement, box: WindowBox): void {
    if (this.panel || !usesTopLayer()) return;
    const parent = clippingParent(panel, box);
    if (!parent) return;
    // The width it has in place, so no line breaks elsewhere.
    panel.style.setProperty('--_w', getComputedStyle(panel).width);
    this.takeBack = this.topLayer.raise(panel);
    panel.classList.add(this.className);
    this.panel = panel;
    this.cutBy = parent;
    panel.ownerDocument.addEventListener('scroll', this.onScroll, { capture: true, passive: true });
  }

  place({ x, y, above }: RaisedPlace): void {
    const style = this.panel?.style;
    if (!style) return;
    style.setProperty('--_x', `${x}px`);
    // Both always: a panel in a raised panel would inherit the other one.
    style.setProperty('--_y', above ? 'auto' : `${y}px`);
    style.setProperty('--_y-end', above ? `${y}px` : 'initial');
  }

  /** Whether `trigger` has left the visible part of the parent that would cut the panel. */
  hasLost(trigger: Element): boolean {
    if (!this.cutBy) return false;
    const visible = paddingBox(this.cutBy);
    const rect = trigger.getBoundingClientRect();
    return (
      rect.bottom <= visible.top || rect.top >= visible.bottom || rect.right <= visible.left || rect.left >= visible.right
    );
  }

  /** Back to its place, to measure it again with new content; it doesn't enter a second time. */
  release(): void {
    if (this.panel) this.panel.style.animation = 'none';
    this.lower();
  }

  /** Takes the panel back, when it closes. */
  lower(): void {
    const panel = this.panel;
    if (!panel) return;
    this.takeBack?.();
    panel.classList.remove(this.className);
    for (const name of ['--_x', '--_y', '--_y-end', '--_w']) panel.style.removeProperty(name);
    panel.ownerDocument.removeEventListener('scroll', this.onScroll, true);
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.panel = this.cutBy = this.takeBack = this.frame = null;
  }

  private readonly onScroll = (event: Event): void => {
    // The panel's own list doesn't move its trigger.
    if (this.frame !== null || (event.target instanceof Node && this.panel?.contains(event.target))) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = null;
      this.follow();
    });
  };
}
