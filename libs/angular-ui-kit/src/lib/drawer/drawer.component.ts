import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  signal,
  computed,
  effect,
  untracked,
  inject,
  HostListener,
  ElementRef,
  Renderer2,
  OnDestroy,
  afterEveryRender,
  afterNextRender,
  afterRenderEffect,
  viewChild,
  EnvironmentInjector,
} from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { needsScrollStop } from '@lifecorner/angular-ui-kit/internal/a11y';
import { lateFocusTrap } from '@lifecorner/angular-ui-kit/internal/focus-trap';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_X_MARK } from '@lifecorner/angular-ui-kit/icons';
import { OverlayStackService, TopLayerService, focusReturnTarget } from '@lifecorner/angular-ui-kit/internal/overlay';
import { provideSurface } from '@lifecorner/angular-ui-kit/internal/surface';

export type DrawerPosition = 'left' | 'right';
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl';
/** Role of the panel (since 4.0): `auto` is a dialog with an overlay, a region without one. */
export type DrawerPanelRole = 'auto' | 'dialog' | 'region' | 'complementary';
/** Padding of the body (since 4.0), with the same values as `lc-modal`. */
export type DrawerBodyPadding = 'default' | 'none';

/** Duration of the slide-out transition (see drawer.component.scss). */
const CLOSE_ANIMATION_MS = 250;

/**
 * Drawer component for slide-out overlay panels.
 *
 * Use it for a panel at the left or right edge beside the page (navigation,
 * detail, filters). For a decision that interrupts, use `lc-modal`.
 *
 * Features:
 * - Slide-in from left or right
 * - Size presets (sm, md, lg, xl)
 * - Optional backdrop overlay with click-to-close
 * - Since 4.1 a drawer with a backdrop stands in the browser's top layer: above
 *   every `z-index` of the page, wherever it was opened; a dialog, a panel or a
 *   toast that opens meanwhile lies above it. `<html data-lc-top-layer="off">`
 *   keeps it on the page (`z-index` 1100, as up to 4.0); who needs that is in
 *   the docs under *Surfaces*, *Order of the layers*
 * - Close on Escape key support
 * - Heading text display
 * - Content projection for arbitrary body content; the body has the padding of
 *   a dialog, and `bodyPadding="none"` (since 4.0) lets a chat or a list fill it
 *   edge to edge
 * - `[drawer-header-end]` (since 3.61): a small action or a quiet figure
 *   between the heading and × (focus order heading, slot, ×). On one line it
 *   stands at the end on the heading's baseline; in a narrow drawer it wraps
 *   below the heading while × stays at the end of the first line. Needs
 *   `title`: without it there is no header row and the slot isn't shown.
 * - Accessible with ARIA dialog role, focus trap and focus restore;
 *   `returnFocusTo` (since 3.35) names the element that gets the focus back
 *   after the drawer closed (WebKit doesn't focus a tapped button, so the one
 *   captured at open is `body`)
 * - The CSS hook `--lc-drawer-header-padding-inline` (default
 *   `--lc-card-padding`, set it on the host or any ancestor) is the inline edge
 *   of head and body; the `[drawer-header-end]` end padding and the × offset
 *   follow it. A tool window with a chat: `bodyPadding="none"` and `16px`, with
 *   the chat's `--lc-chat-messages-padding-inline` at the same value.
 *
 * @example
 * ```html
 * <lc-drawer [open]="showPanel" position="right" size="md"
 *            title="Settings" (closed)="showPanel = false">
 *   <p>Any content goes here</p>
 * </lc-drawer>
 * ```
 */
@Component({
  selector: 'lc-drawer',
  standalone: true,
  imports: [A11yModule, IconComponent],
  providers: [provideSurface()],
  viewProviders: [lateFocusTrap, ɵprovideKitIcons([ICON_X_MARK])],
  templateUrl: './drawer.component.html',
  styleUrl: './drawer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // `title` is an input: a static `title="…"` would stay on the host as a
    // browser tooltip.
    '[attr.title]': 'null',
  },
})
export class DrawerComponent implements OnDestroy {
  private static nextId = 0;

  /**
   * Whether the drawer is open.
   * @default false
   */
  readonly open = input<boolean>(false);

  /**
   * Slide-in direction.
   * @default 'right'
   */
  readonly position = input<DrawerPosition>('right');

  /**
   * Predefined width in px: sm=320, md=400, lg=520, xl=640. Up to 640 px of
   * screen width the panel takes the full width.
   * @default 'md'
   */
  readonly size = input<DrawerSize>('md');

  /**
   * Optional heading shown in the drawer header.
   * @default ''
   */
  readonly title = input<string>('');

  /**
   * Whether the overlay backdrop is shown. Without it (since 4.0) the drawer is
   * a region beside the page: no focus trap and no scroll lock, and it stays on
   * the page's own layer (`z-index` 1100).
   * @default true
   */
  readonly showBackdrop = input<boolean>(true);

  /**
   * Whether clicking the overlay closes the drawer.
   * @default true
   */
  readonly closeOnBackdropClick = input<boolean>(true);

  /**
   * Whether pressing Escape closes the drawer.
   * @default true
   */
  readonly closeOnEscape = input<boolean>(true);

  /**
   * Accessible name of the panel. Without it, the title names the panel, then
   * the text 'Drawer'.
   * @default ''
   */
  readonly ariaLabel = input<string>('');

  /**
   * Accessible name of the close button.
   * @default 'Close drawer'
   */
  readonly closeAriaLabel = input('Close drawer');

  /**
   * Element that gets the focus back after the drawer closed (since 3.35),
   * instead of the one that had it at open. Set it to the trigger: WebKit
   * (Safari, every iOS browser) doesn't focus a tapped button, so the captured
   * element is `body`. Applied when the panel has left the DOM after its 250 ms
   * slide-out, once the focus trap has restored its captured element. Holds on
   * ×, Escape, backdrop, `open` false, and when the drawer is destroyed while
   * open. A custom-element host that can't take focus (`<lc-button>`) hands it
   * to its first focusable descendant. Ignored when the element is no longer in
   * the document or can't take focus; the captured element then keeps it.
   * `null`: as before.
   * @default null
   */
  readonly returnFocusTo = input<HTMLElement | null>(null);

  /**
   * The user closed the drawer (×, the backdrop, Escape): set `open` to `false`.
   * An `open` that the page sets emits nothing.
   */
  readonly closed = output<void>();

  /**
   * The role of the panel (since 4.0). `auto`: a dialog with an overlay (modal),
   * a region beside the page without one. `complementary` suits a side panel that
   * is not the main content.
   * @default 'auto'
   */
  readonly panelRole = input<DrawerPanelRole>('auto');

  /**
   * The body's padding (since 4.0), as on `lc-modal`: `'default'` sets the
   * content on the edge of the heading, with a gap between its blocks, and below
   * the floating × when there is no heading. `'none'` removes both, so a chat or
   * a list fills the body edge to edge.
   * @default 'default'
   */
  readonly bodyPadding = input<DrawerBodyPadding>('default');

  /** Internal visibility — stays true during the slide-out animation. */
  protected _visible = signal(false);

  /** Width token → CSS. */
  protected readonly widthValue = computed(() => {
    const map: Record<DrawerSize, string> = {
      sm: '320px',
      md: '400px',
      lg: '520px',
      xl: '640px',
    };
    return map[this.size()];
  });

  /** The role the panel renders with: `auto` resolves by the overlay. */
  protected readonly resolvedPanelRole = computed(() => {
    const role = this.panelRole();
    if (role !== 'auto') return role;
    return this.showBackdrop() ? 'dialog' : 'region';
  });

  private readonly renderer = inject(Renderer2);
  private readonly bodyEl = viewChild<ElementRef<HTMLElement>>('body');
  private bodyObserved: HTMLElement | undefined;
  private bodyObserver: ResizeObserver | undefined;

  protected readonly panelClasses = computed(() => {
    const cls = ['lc-drawer__panel', 'lc-surface', `lc-drawer__panel--${this.position()}`];
    if (this.open()) cls.push('lc-drawer__panel--open');
    if (this.bodyPadding() === 'none') cls.push('lc-drawer__panel--body-flush');
    return cls.join(' ');
  });

  private readonly topLayer = inject(TopLayerService);
  /** The wrapper of overlay and panel, while it is in the document. */
  private readonly layer = viewChild<ElementRef<HTMLElement>>('layer');
  private readonly overlayStack = inject(OverlayStackService);
  /** Identifies this instance in the overlay stack. */
  private readonly drawerId = `lc-drawer-${++DrawerComponent.nextId}`;
  private closeTimer?: ReturnType<typeof setTimeout>;
  private originalOverflow?: string;
  /**
   * The environment injector: a node injector would cancel the focus-return
   * hook when the drawer is destroyed while open.
   */
  private readonly environmentInjector = inject(EnvironmentInjector);
  private destroyed = false;

  constructor() {
    // Only with an overlay: without one the drawer is a part of the page. In the render
    // that puts it into the document, before the focus trap moves the focus in.
    afterRenderEffect({
      write: (onCleanup) => {
        const layer = this.layer()?.nativeElement;
        if (layer && this.showBackdrop()) onCleanup(this.topLayer.raise(layer));
      },
    });
    // After every render: the body can change without the drawer's inputs changing.
    afterEveryRender(() => this.updateBodyStop());
    effect(() => {
      const isOpen = this.open();
      untracked(() => {
        if (isOpen) {
          // Re-opening within the close animation must cancel the pending hide,
          // otherwise the stale timer hides the drawer and unlocks scroll while
          // `open()` is still true.
          this.clearCloseTimer();
          this._visible.set(true);
          // Only a drawer with an overlay locks the page's scroll (since 4.0).
          if (this.showBackdrop()) this.lockScroll();
          this.overlayStack.push(this.drawerId);
        } else if (this._visible()) {
          this.overlayStack.remove(this.drawerId);
          // Keep the panel mounted until the slide-out transition has finished
          this.closeTimer = setTimeout(() => {
            this.closeTimer = undefined;
            this._visible.set(false);
            this.unlockScroll();
            if (untracked(this.returnFocusTo)) this.scheduleFocusReturn();
          }, CLOSE_ANIMATION_MS);
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.bodyObserver?.disconnect();
    // Navigating away while open must not leave the page scroll-locked
    this.clearCloseTimer();
    this.overlayStack.remove(this.drawerId);
    this.unlockScroll();
    if (this._visible() && this.returnFocusTo()) this.scheduleFocusReturn();
  }

  /**
   * Focuses `returnFocusTo` after the next render (since 3.35): the template
   * refresh has removed the panel, and `cdkTrapFocus` has restored its captured
   * element on destroy, so this is the last focus write. Reads the input again
   * then, so a trigger re-rendered meanwhile is taken from a fresh query. Does
   * nothing when the drawer opened again meanwhile.
   */
  private scheduleFocusReturn(): void {
    afterNextRender(
      () => {
        const target = this.returnFocusTo();
        if ((this.open() && !this.destroyed) || !target?.isConnected) return;
        focusReturnTarget(target);
      },
      { injector: this.environmentInjector },
    );
  }

  /**
   * Handle backdrop click. Ignored while another overlay (menu, popover, …)
   * sits above this drawer — the click belongs to that layer.
   */
  protected onOverlayClick(event: MouseEvent): void {
    if (!this.overlayStack.claim(this.drawerId, event)) return;
    if (this.closeOnBackdropClick()) {
      this.close();
    }
  }

  /** Handle close action. */
  protected close(): void {
    this.closed.emit();
  }

  /**
   * Escape closes the drawer only while it is the top-most overlay; the event
   * is consumed either way so overlays underneath stay open.
   */
  @HostListener('document:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !this.open()) return;
    if (!this.overlayStack.claim(this.drawerId, event)) return;
    event.stopPropagation();
    if (this.closeOnEscape()) {
      this.close();
    }
  }

  /**
   * Re-checks the scroll body: it needs a tab stop while it scrolls and holds
   * nothing focusable. A resize re-checks it too (since 4.0).
   */
  private updateBodyStop(): void {
    const el = this.bodyEl()?.nativeElement;
    if (el && el !== this.bodyObserved) {
      this.bodyObserver?.disconnect();
      this.bodyObserver = new ResizeObserver(() => this.updateBodyStop());
      this.bodyObserver.observe(el);
      this.bodyObserved = el;
    }
    // Set on the element, not through a binding: the check runs after the view.
    if (!el) return;
    if (needsScrollStop(el)) {
      this.renderer.setAttribute(el, 'tabindex', '0');
      this.renderer.setAttribute(el, 'role', 'region');
      this.renderer.setAttribute(el, 'aria-label', this.ariaLabel() || this.title() || 'Drawer');
    } else if (el.hasAttribute('tabindex')) {
      this.renderer.removeAttribute(el, 'tabindex');
      this.renderer.removeAttribute(el, 'role');
      this.renderer.removeAttribute(el, 'aria-label');
    }
  }

  private lockScroll(): void {
    if (typeof document === 'undefined' || this.originalOverflow !== undefined) return;
    this.originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }

  private unlockScroll(): void {
    if (typeof document === 'undefined' || this.originalOverflow === undefined) return;
    document.body.style.overflow = this.originalOverflow;
    this.originalOverflow = undefined;
  }

  private clearCloseTimer(): void {
    if (this.closeTimer !== undefined) {
      clearTimeout(this.closeTimer);
      this.closeTimer = undefined;
    }
  }
}
