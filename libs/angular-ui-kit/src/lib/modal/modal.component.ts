import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  input,
  output,
  computed,
  effect,
  linkedSignal,
  HostListener,
  OnDestroy,
  inject,
  afterNextRender,
  untracked,
  EnvironmentInjector,
  ElementRef,
  Injector,
  viewChild,
  afterEveryRender,
  afterRenderEffect,
  Renderer2,
} from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { needsScrollStop } from '@lifecorner/angular-ui-kit/internal/a11y';
import { lateFocusTrap } from '@lifecorner/angular-ui-kit/internal/focus-trap';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_X_MARK } from '@lifecorner/angular-ui-kit/icons';
import { OverlayStackService, TopLayerService, focusReturnTarget } from '@lifecorner/angular-ui-kit/internal/overlay';
import { provideSurface } from '@lifecorner/angular-ui-kit/internal/surface';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

/**
 * Where the dialog sits.
 * - `center`: centred on every screen (since 3.2)
 * - `auto`: a bottom sheet below 640 px viewport width (full width, top
 *   corners rounded, above the safe-area inset, in thumb reach), centred above
 * - `sheet`: a bottom sheet on every screen
 * - `top` (since 3.44): anchored at `--lc-modal-top-offset` from the top
 *   (default `10dvh`, never less than the safe-area inset + 16 px), centred
 *   horizontally; it grows downward only, so a command palette whose results
 *   grow keeps its top edge. The body scrolls inside once it reaches the bottom
 *   margin (16 px).
 */
export type ModalPlacement = 'center' | 'auto' | 'sheet' | 'top';

/** The body's padding: `default` (`--lc-card-padding`, as before) or `none`. */
export type ModalBodyPadding = 'default' | 'none';

/**
 * Modal dialog component for focused user interactions.
 *
 * Use it for a focused decision that interrupts: a form in the centre, or a
 * sheet on phones. For a panel beside the page, use `lc-drawer`.
 *
 * Features:
 * - Size presets (sm, md, lg, xl, full)
 * - Placement: centred, or a bottom sheet on phones (`placement="auto"`)
 * - Header and footer stay visible while the body scrolls; the close button
 *   is a 44 px target
 * - Focus trap for keyboard accessibility; `returnFocusTo` (since 3.34) names
 *   the element that gets the focus back after the dialog closed (WebKit
 *   doesn't focus a tapped button, so the one captured at open is `body`)
 * - Backdrop click and Escape key to close
 * - Since 4.1 it stands in the browser's top layer: above every `z-index` of
 *   the page, wherever it was opened, the last dialog on top; a panel or a
 *   toast that opens meanwhile lies above it. `<html data-lc-top-layer="off">`
 *   keeps it on the page (`z-index` 999 and 1000, as up to 4.0); who needs that
 *   is in the docs under *Surfaces*, *Order of the layers*
 * - Two-way open binding
 * - Header, body, and footer content slots. Up to 480 px, buttons with a
 *   `slot="footer"` of their own stand one below the other. Buttons that stay
 *   side by side on a phone go into one element with `slot="footer"`,
 *   `display: flex` and `flex-wrap: wrap`, so they still fit at a large text size
 * - Optional close button
 * - Accessible with ARIA dialog role
 * - `bodyPadding="none"` lets a chat or a list fill the body edge
 *   to edge on `--lc-surface` (a sheet with a chat: set the chat's `--lc-chat-messages-padding-inline` and `-input-area-pad` to
 *   `var(--lc-card-padding)`, the head's inline edge)
 * - `[showDividers]="false"` (since 4.1) leaves the lines out for a short
 *   question or a small form
 * - `--lc-modal-title-font-size` on `lc-modal` (since 4.1) sets the size of the
 *   title; the default is `--lc-font-size-lg`
 *
 * @example
 * ```html
 * <lc-modal [(open)]="isOpen" size="md" [closeOnBackdropClick]="true">
 *   <div slot="header"><h2>Title</h2></div>
 *   <div slot="body">Content</div>
 *   <div slot="footer"><lc-button (click)="close()">Close</lc-button></div>
 * </lc-modal>
 * ```
 */
@Component({
  selector: 'lc-modal',
  standalone: true,
  imports: [A11yModule, IconComponent],
  providers: [provideSurface()],
  viewProviders: [lateFocusTrap, ɵprovideKitIcons([ICON_X_MARK])],
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None, // Required for dynamic size class styling
})
export class ModalComponent implements OnDestroy {
  private static nextId = 0;

  /**
   * Whether the modal is open (input from parent)
   * @default false
   */
  open = input<boolean>(false);

  /**
   * Width preset: `sm` 400 px, `md` 600 px, `lg` 800 px, `xl` 1200 px (at most
   * 90 % of the viewport width), or `full` (the whole screen).
   * @default 'md'
   */
  size = input<ModalSize>('md');

  /**
   * Where the dialog sits: `center` (since 3.2), `auto` — a bottom sheet below
   * 640 px viewport width and centred above — or `sheet` (always a bottom
   * sheet). The sheet spans the width, rounds its top corners, keeps clear of
   * `env(safe-area-inset-bottom)` and is at most 90 % of the dynamic viewport
   * high; header and footer stay visible while the body scrolls. `top`
   * (since 3.44) anchors the dialog at `--lc-modal-top-offset` (default
   * `10dvh`) and lets it grow downward only. `full` size ignores it.
   * @default 'center'
   */
  placement = input<ModalPlacement>('center');

  /**
   * Whether clicking backdrop closes modal
   * @default true
   */
  closeOnBackdropClick = input<boolean>(true);

  /**
   * Whether pressing Escape closes modal
   * @default true
   */
  closeOnEscape = input<boolean>(true);

  /**
   * Whether to show close button in header
   * @default true
   */
  showCloseButton = input<boolean>(true);

  /**
   * ARIA label for accessibility
   * @default undefined
   */
  ariaLabel = input<string>();

  /**
   * ARIA labelledby ID
   * @default undefined
   */
  ariaLabelledBy = input<string>();

  /**
   * ARIA describedby ID
   * @default undefined
   */
  ariaDescribedBy = input<string>();

  /**
   * Accessible name of the close button (`showCloseButton`).
   * @default 'Close modal'
   */
  closeAriaLabel = input('Close modal');

  /**
   * The body's padding (since 3.63): `'none'` removes it in every placement
   * (the gap between body children stays), so a chat or a list fills the body
   * edge to edge; `'default'` keeps `--lc-card-padding`.
   * @default 'default'
   */
  bodyPadding = input<ModalBodyPadding>('default');

  /**
   * Draws the lines under the head and above the footer (since 4.1). Without
   * them a short question or a small form reads as one piece, and title and
   * buttons stand closer to the text. Keep them where the body scrolls.
   * @default true
   */
  readonly showDividers = input<boolean>(true);

  /**
   * Element that gets the focus back after the dialog closed (since 3.34),
   * instead of the one that had it at open. Set it to the trigger: WebKit
   * (Safari, every iOS browser) doesn't focus a tapped button, so the captured
   * element is `body`. Applied after the next render, once the dialog has left
   * the DOM and the focus trap has restored its captured element. This holds on
   * every close: ×, Escape, backdrop, `open` false, `closeModal()`, and
   * destroying an open modal. A custom-element host that can't take focus
   * (`<lc-button>`) hands it to its first focusable descendant. Ignored when
   * the element is no longer in the document or can't take focus; the captured
   * element then keeps it. `null`: as before.
   * @default null
   */
  returnFocusTo = input<HTMLElement | null>(null);

  /**
   * Element that gets the focus when the dialog opens (since 3.53),
   * instead of the first focusable one: an element inside the dialog, or a CSS selector matched inside it. A
   * custom-element host (`lc-button`) hands it to its first focusable
   * descendant. Ignored when nothing matches or it can't take focus. Read at
   * every opening. `null`: as before.
   * @default null
   */
  readonly initialFocus = input<HTMLElement | string | null>(null);

  /**
   * Emitted by `openModal()`. An `open` that the page sets emits nothing.
   */
  readonly opened = output<void>();

  /**
   * The dialog closed itself: ×, the backdrop, Escape or `closeModal()`. An
   * `open` that the page sets to `false` emits nothing.
   */
  readonly closed = output<void>();

  /**
   * The open state for `[(open)]`, emitted together with `opened` and `closed`.
   */
  readonly openChange = output<boolean>();

  /**
   * Emitted when backdrop is clicked
   */
  readonly backdropClick = output<MouseEvent>();

  /**
   * Internal open state (protected for AOT); follows the `open` input and is
   * also set by the programmatic open/close methods.
   */
  protected _open = linkedSignal(() => this.open());

  /**
   * Computed modal classes
   */
  protected modalClasses = computed(() => {
    let cls = `lc-modal lc-surface lc-modal--${this.size()} lc-modal--placement-${this.placement()}`;
    // Since 3.63: classes only for non-default values, so the default DOM is as before.
    if (this.bodyPadding() === 'none') cls += ' lc-modal--body-flush';
    if (!this.showDividers()) cls += ' lc-modal--no-dividers';
    return cls;
  });

  private readonly overlayStack = inject(OverlayStackService);
  /** Identifies this instance in the overlay stack. */
  private readonly modalId = `lc-modal-${++ModalComponent.nextId}`;
  private originalOverflow?: string;
  /**
   * The environment injector: a node injector would cancel the focus-return
   * hook when the modal is destroyed while open (`ConfirmService`).
   */
  private readonly environmentInjector = inject(EnvironmentInjector);
  /** Whether `showModal()` ran without a `hideModal()` after it. */
  private shown = false;
  private readonly topLayer = inject(TopLayerService);
  private readonly backdrop = viewChild<ElementRef<HTMLElement>>('backdrop');
  /** The dialog box (`role="dialog"`), while open. */
  private readonly dialog = viewChild<ElementRef<HTMLElement>>('dialog');

  /** The scroll body: a tab stop of its own while it scrolls and holds nothing focusable (since 4.0). */
  private readonly bodyEl = viewChild<ElementRef<HTMLElement>>('body');
  private readonly renderer = inject(Renderer2);
  private bodyObserved: HTMLElement | undefined;
  private bodyObserver: ResizeObserver | undefined;
  /** Node injector: the initial focus is dropped when the modal goes before it renders. */
  private readonly injector = inject(Injector);
  /** The element that carries `cdkFocusInitial` for this opening (since 3.53). */
  private initialFocusTarget: HTMLElement | null = null;

  constructor() {
    // In the render that puts the dialog into the document, and in its first phase
    // to write: the focus trap moves the focus in after it.
    afterRenderEffect({
      write: (onCleanup) => {
        const backdrop = this.backdrop()?.nativeElement;
        const dialog = this.dialog()?.nativeElement;
        if (backdrop && dialog) onCleanup(this.topLayer.raise(backdrop, dialog));
      },
    });
    // After every render: the body can change without the modal's inputs changing.
    afterEveryRender(() => this.updateBodyStop());
    // Watch for open state changes
    effect(() => {
      if (this._open()) {
        this.showModal();
      } else {
        this.hideModal();
      }
    });
  }

  ngOnDestroy(): void {
    this.bodyObserver?.disconnect();
    this.hideModal();
  }

  /**
   * Gives the body a tab stop while it scrolls and holds nothing focusable, named
   * by the title (or the aria-label) of the modal (WCAG 2.1.1, since 4.0).
   */
  private updateBodyStop(): void {
    const el = this.bodyEl()?.nativeElement;
    if (!el) return;
    if (el !== this.bodyObserved) {
      this.bodyObserver?.disconnect();
      this.bodyObserver = new ResizeObserver(() => this.updateBodyStop());
      this.bodyObserver.observe(el);
      this.bodyObserved = el;
    }
    if (needsScrollStop(el)) {
      this.renderer.setAttribute(el, 'tabindex', '0');
      this.renderer.setAttribute(el, 'role', 'region');
      if (this.ariaLabelledBy()) {
        this.renderer.setAttribute(el, 'aria-labelledby', this.ariaLabelledBy()!);
      } else if (this.ariaLabel()) {
        this.renderer.setAttribute(el, 'aria-label', this.ariaLabel()!);
      }
    } else if (el.hasAttribute('tabindex')) {
      for (const name of ['tabindex', 'role', 'aria-labelledby', 'aria-label']) this.renderer.removeAttribute(el, name);
    }
  }

  /**
   * Open the modal programmatically
   */
  openModal(): void {
    this._open.set(true);
    this.openChange.emit(true);
    this.opened.emit();
  }

  /**
   * Close the modal programmatically
   */
  closeModal(): void {
    this._open.set(false);
    this.openChange.emit(false);
    this.closed.emit();
  }

  /**
   * Handle backdrop click. Ignored while another overlay (popover, menu,
   * confirm dialog, …) sits above this modal — the click belongs to that layer.
   */
  protected onBackdropClick(event: MouseEvent): void {
    if (!this.overlayStack.claim(this.modalId, event)) return;
    this.backdropClick.emit(event);
    if (this.closeOnBackdropClick()) {
      this.closeModal();
    }
  }

  /**
   * Handle close button click
   */
  protected onCloseClick(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.closeModal();
  }

  /**
   * Enter and Space on the × (since 3.44): handled on keydown and marked
   * handled (`preventDefault` + `stopPropagation`), so neither a page listener
   * nor a form's default action behind the dialog sees the key.
   */
  protected onCloseKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
    this.closeModal();
  }

  /**
   * Escape closes the modal only while it is the top-most overlay; the event is
   * consumed either way so overlays underneath stay open. Since 3.44: it is
   * also marked handled (`preventDefault`), also with `closeOnEscape` false, so
   * a page listener can tell (`defaultPrevented`) and a search field inside
   * doesn't clear itself first.
   */
  @HostListener('document:keydown', ['$event'])
  protected onDocumentKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !this._open()) return;
    if (!this.overlayStack.claim(this.modalId, event)) return;
    event.preventDefault();
    event.stopPropagation();
    if (this.closeOnEscape()) {
      this.closeModal();
    }
  }

  /**
   * Show the modal. Focus is moved inside and restored on close by the
   * template's `cdkTrapFocus` / `cdkTrapFocusAutoCapture`, then given to
   * `returnFocusTo` when set (since 3.34).
   */
  private showModal(): void {
    if (!this.shown && untracked(this.initialFocus) !== null) this.scheduleInitialFocus();
    this.shown = true;
    this.overlayStack.push(this.modalId);

    // Lock body scroll
    if (typeof document !== 'undefined' && this.originalOverflow === undefined) {
      this.originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
  }

  /**
   * Hide the modal
   */
  private hideModal(): void {
    this.overlayStack.remove(this.modalId);

    // Restore body scroll
    if (typeof document !== 'undefined' && this.originalOverflow !== undefined) {
      document.body.style.overflow = this.originalOverflow;
      this.originalOverflow = undefined;
    }

    this.initialFocusTarget?.removeAttribute('cdkFocusInitial');
    this.initialFocusTarget = null;

    if (!this.shown) return;
    this.shown = false;
    // Untracked: this runs inside the open effect, and a tracked read would
    // re-run it (and re-push the modal above a nested overlay) when the input
    // changes.
    if (untracked(this.returnFocusTo)) this.scheduleFocusReturn();
  }

  /**
   * Focuses `returnFocusTo` after the next render: the template refresh has
   * removed the dialog, and `cdkTrapFocus` has restored its captured element
   * on destroy, so this is the last focus write. Reads the input again then,
   * so a trigger re-rendered meanwhile is taken from a fresh query.
   */
  private scheduleFocusReturn(): void {
    afterNextRender(
      () => {
        const target = this.returnFocusTo();
        if (this.shown || !target?.isConnected) return;
        focusReturnTarget(target);
      },
      { injector: this.environmentInjector },
    );
  }

  /**
   * Moves the focus to `initialFocus` once the dialog has rendered
   * (since 3.53). The target also gets `cdkFocusInitial` for this opening, so
   * the focus trap's own initial focus (`cdkTrapFocusAutoCapture`, an
   * after-render step as well) lands on it whichever runs first. A target that
   * can't take the focus loses the attribute, and the trap focuses the first
   * focusable element as before.
   */
  private scheduleInitialFocus(): void {
    afterNextRender(
      () => {
        const dialog = this.dialog()?.nativeElement;
        const wanted = this.initialFocus();
        if (!this.shown || !dialog || wanted === null) return;
        let target: HTMLElement | null = null;
        if (typeof wanted === 'string') {
          try {
            target = dialog.querySelector<HTMLElement>(wanted);
          } catch {
            target = null; // an invalid selector matches nothing
          }
        } else if (dialog.contains(wanted)) {
          target = wanted;
        }
        if (!target) return;
        target.setAttribute('cdkFocusInitial', '');
        this.initialFocusTarget = target;
        focusReturnTarget(target);
        if (!target.contains(target.ownerDocument.activeElement)) {
          target.removeAttribute('cdkFocusInitial');
          this.initialFocusTarget = null;
        }
      },
      { injector: this.injector },
    );
  }
}
