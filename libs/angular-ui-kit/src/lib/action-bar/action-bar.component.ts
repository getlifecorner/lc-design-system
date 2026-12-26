import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { OverlayInsetsService } from '@lifecorner/angular-ui-kit/internal/overlay';
import { StatusDotComponent, type StatusDotTone } from '@lifecorner/angular-ui-kit/status-dot';

/** The shell's bottom inset while no bar of the shell shows (`OverlayInsetsService`). */
const SAFE_AREA = 'env(safe-area-inset-bottom, 0px)';

/** Private custom property on the root: the bar's top edge, for the scroll padding of the foundation. */
const SPACE_VAR = '--_lc-action-bar-space';

/**
 * Action bar (since 4.0): the buttons of a long form or a detail page, fixed at
 * the lower edge of the window, with one line that says what is still open.
 *
 * Put it into `lc-app-page` as the last child (or as the last child of the
 * page's `<form>`). It is as wide as the page there, stays in view while the
 * page scrolls and stands at the end of the page when that is reached. In
 * `lc-app-shell` it also stands at the lower edge of the window when the page is
 * shorter than that.
 *
 * - The actions are the default slot, the most important one last. Below 768 px
 *   the message gets its own line above them, the actions fill the row and the
 *   last one takes the free width.
 * - `message` is a live region: a change is read aloud without moving the focus.
 * - Nothing hides behind it: a control that gets the focus stops above it
 *   (WCAG 2.4.11), and the `bottom-*` toasts of `lc-toast-outlet` stand on it.
 * - With `lc-bottom-nav` in `lc-app-shell` it stands above the navigation.
 *
 * Use it for the buttons of a long form or a detail page, fixed at the
 * window's lower edge. A row above content is `lc-toolbar`.
 *
 * One bar per page. A dialog and a drawer have their own footer, and actions for
 * selected table rows belong into the table's selection bar.
 *
 * CSS hook:
 * - `--lc-action-bar-bleed` — how far the bar reaches over the padding around it
 *   at both sides; its content stays in line with the page. Default: the side
 *   padding of `lc-app-page`; elsewhere `0px`, with 16 px inside the bar.
 *
 * @example
 * ```html
 * <lc-app-page>
 *   <form id="order">…</form>
 *   <lc-action-bar [message]="changes() ? changes() + ' unsaved changes' : ''" messageTone="warning">
 *     <lc-button variant="outline" (clicked)="close()">Close</lc-button>
 *     <lc-button (clicked)="save()">Save</lc-button>
 *   </lc-action-bar>
 * </lc-app-page>
 * ```
 */
@Component({
  selector: 'lc-action-bar',
  standalone: true,
  imports: [StatusDotComponent],
  templateUrl: './action-bar.component.html',
  styleUrl: './action-bar.component.scss',
  encapsulation: ViewEncapsulation.None, // The actions are projected; the class names are the scope
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'lc-action-bar',
    '[class.lc-action-bar--raised]': 'base() !== null',
    '[style.--_lc-action-bar-base]': 'base()',
    '[attr.role]': "ariaLabel() ? 'group' : null",
    '[attr.aria-label]': 'ariaLabel() || null',
  },
})
export class ActionBarComponent {
  /**
   * One short line beside the actions, for example "2 fields are not saved yet".
   * It is a live region, so assistive technology hears every change. Empty: only
   * the actions show.
   * @default ''
   */
  readonly message = input('');

  /**
   * Status dot in front of the message. `danger` also sets the message in the
   * danger colour, for something that has to be corrected first.
   * @default undefined
   */
  readonly messageTone = input<StatusDotTone>();

  /**
   * Accessible name of the bar as a group, for a page on which the names of the
   * buttons alone don't say what they belong to.
   * @default undefined
   */
  readonly ariaLabel = input<string>();

  private readonly insets = inject(OverlayInsetsService);

  /** The bar's height in px; 0 on the server, before it is measured and while it is hidden. */
  private readonly height = signal(0);

  /** What the bar stands on: the top edge of the shell's bottom bar, `null` when none shows. */
  protected readonly base = computed(() => {
    const bottom = this.insets.bottom();
    return bottom === SAFE_AREA ? null : bottom;
  });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const root = inject(DOCUMENT).documentElement;
    const destroyRef = inject(DestroyRef);

    // Browser only. Before it, and without ResizeObserver, the foundation's
    // scroll padding falls back to a fixed value.
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const sizes = new ResizeObserver(() => this.height.set(host.offsetHeight));
      sizes.observe(host, { box: 'border-box' });
      destroyRef.onDestroy(() => sizes.disconnect());
    });

    const release = () => {
      // The next page's bar may have written its values already.
      if (this.insets.actionBar()?.owner !== this) return;
      this.insets.actionBar.set(null);
      root.style.removeProperty(SPACE_VAR);
    };
    effect(() => {
      const height = this.height();
      const base = this.base();
      if (!height) return release();
      const top = base === null ? `${height}px` : `calc(${base} + ${height}px)`;
      this.insets.actionBar.set({ owner: this, top });
      root.style.setProperty(SPACE_VAR, top);
    });
    destroyRef.onDestroy(release);
  }
}
