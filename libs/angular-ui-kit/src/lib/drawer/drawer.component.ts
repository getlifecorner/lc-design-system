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
  OnDestroy,
  afterNextRender,
  EnvironmentInjector,
} from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_X_MARK } from '@lifecorner/angular-ui-kit/icons';
import { OverlayStackService, focusReturnTarget } from '@lifecorner/angular-ui-kit/internal/overlay';

export type DrawerPosition = 'left' | 'right';
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl';
/**
 * The panel's background (since 3.63): `gradient` (the surface gradient, as
 * before) or `plain` (only `--color-surface`).
 */
export type DrawerSurface = 'gradient' | 'plain';

/** Duration of the slide-out transition (see drawer.component.scss). */
const CLOSE_ANIMATION_MS = 250;

/**
 * Drawer component for slide-out overlay panels.
 *
 * Features:
 * - Slide-in from left or right
 * - Size presets (sm, md, lg, xl)
 * - Optional backdrop overlay with click-to-close
 * - Close on Escape key support
 * - Heading text display
 * - Content projection for arbitrary body content
 * - `[drawer-header-end]` (since 3.61): a small action or a quiet figure
 *   between the heading and × (focus order heading, slot, ×). On one line it
 *   stands at the end on the heading's baseline; in a narrow drawer it wraps
 *   below the heading while × stays at the end of the first line. Needs
 *   `heading`: without it there is no header row and the slot isn't shown.
 * - Accessible with ARIA dialog role, focus trap and focus restore;
 *   `returnFocusTo` (since 3.35) names the element that gets the focus back
 *   after the drawer closed (WebKit doesn't focus a tapped button, so the one
 *   captured at open is `body`)
 * - Since 3.63: `surface="plain"` paints only `--color-surface` (no gradient),
 *   and the CSS hook `--lc-drawer-header-padding-inline` (default `1.25rem`,
 *   read on the header, so set it on the host or any ancestor) sets the head's
 *   inline padding; the `[drawer-header-end]` end padding and the × offset
 *   follow it. A tool window with a chat: `surface="plain"` and `16px`, with
 *   the chat's `--lc-chat-messages-pad-inline` at the same value.
 *
 * @example
 * ```html
 * <lc-drawer [open]="showPanel" position="right" size="md"
 *            heading="Settings" (closed)="showPanel = false">
 *   <p>Any content goes here</p>
 * </lc-drawer>
 * ```
 */
@Component({
  selector: 'lc-drawer',
  standalone: true,
  imports: [A11yModule, IconComponent],
  viewProviders: [ɵprovideKitIcons([ICON_X_MARK])],
  templateUrl: './drawer.component.html',
  styleUrl: './drawer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawerComponent implements OnDestroy {
  private static nextId = 0;

  /** Whether the drawer is open. */
  readonly open = input<boolean>(false);

  /** Slide-in direction. */
  readonly position = input<DrawerPosition>('right');

  /** Predefined width (sm=320, md=400, lg=520, xl=640). */
  readonly size = input<DrawerSize>('md');

  /** Optional heading shown in the drawer header. */
  readonly heading = input<string>('');

  /** Whether the overlay backdrop is shown. */
  readonly hasOverlay = input<boolean>(true);

  /** Whether clicking the overlay closes the drawer. */
  readonly closeOnOverlayClick = input<boolean>(true);

  /** Whether pressing Escape closes the drawer. */
  readonly closeOnEscape = input<boolean>(true);

  /** ARIA label for assistive technology. */
  readonly ariaLabel = input<string>('');

  /** Accessible name of the close button. */
  readonly closeAriaLabel = input('Close drawer');

  /**
   * The panel's background (since 3.63): `'plain'` paints only
   * `--color-surface` (`background-image: none`), so a chat inside stands on
   * the same ground; `'gradient'` keeps the surface gradient.
   * @default 'gradient'
   */
  readonly surface = input<DrawerSurface>('gradient');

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

  /** Emitted when the drawer should close. */
  readonly closed = output<void>();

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

  protected readonly panelClasses = computed(() => {
    const cls = ['lc-drawer__panel', `lc-drawer__panel--${this.position()}`];
    if (this.open()) cls.push('lc-drawer__panel--open');
    if (this.surface() === 'plain') cls.push('lc-drawer__panel--plain');
    return cls.join(' ');
  });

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
    effect(() => {
      const isOpen = this.open();
      untracked(() => {
        if (isOpen) {
          // Re-opening within the close animation must cancel the pending hide,
          // otherwise the stale timer hides the drawer and unlocks scroll while
          // `open()` is still true.
          this.clearCloseTimer();
          this._visible.set(true);
          this.lockScroll();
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
    if (this.closeOnOverlayClick()) {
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
