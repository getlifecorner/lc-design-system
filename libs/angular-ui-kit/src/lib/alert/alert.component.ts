import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  ElementRef,
  Injector,
  PLATFORM_ID,
  afterNextRender,
  effect,
  inject,
  input,
  model,
  output,
  computed,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import {
  ICON_CHECK_CIRCLE,
  ICON_CIRCLE_X,
  ICON_EXCLAMATION_TRIANGLE,
  ICON_INFORMATION_CIRCLE,
  ICON_X_MARK,
} from '@lifecorner/angular-ui-kit/icons';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';

/**
 * What an `lc-alert` means. `neutral` is a hint without a judgement, e.g. a tip beside
 * a form (up to 3.65 `lc-callout`).
 */
export type AlertTone = Exclude<Tone, 'primary' | 'pending'>;

/**
 * Layout of the projected actions (`slot="action"`).
 * - `inline`: one action right of the body, vertically centred (since 3.2);
 *   from 16rem to 30rem inside the border (alerts of 258–481 px at 100 % text,
 *   514–961 px at 200 %) a button action takes its own row below the text,
 *   lined up with it, at its natural width (since 3.35)
 * - `stacked`: the actions in their own row below the title and message;
 *   below 576 px of alert width one per line at full width, 8 px apart,
 *   from 576 px side by side at their natural width
 *
 * In the narrow layout (below 16rem) the actions start at the alert's inner
 * edge, not under the text.
 */
export type AlertActionsLayout = 'inline' | 'stacked';

/**
 * Role of the alert (since 3.43): `alert` (assertive), `status` (polite), or
 * `alertdialog` for a message that must be answered, with focus handling.
 */
export type AlertRole = 'alert' | 'status' | 'alertdialog';

/**
 * Ground of an `lc-alert`: `card` is the alert in the page, a card with a hairline;
 * `solid` is for an alert that floats over scrolling content: always opaque, with
 * the floating bar's ground and shadow.
 */
export type AlertSurface = 'card' | 'solid';

/** Counter for the title and message ids of an `alertdialog`, in creation order. */
let nextAlertId = 0;

/**
 * A message in the page: a hint, a result, a warning or a danger message.
 *
 * Use it for a message about one event or result that stays until the reader
 * acts. A message that leaves by itself is `lc-toast`.
 *
 * Features:
 * - `tone` says what it means (neutral, success, warning, danger, info)
 * - Optional title and icon display
 * - Each tone has its icon; `icon` sets another one
 * - Dismissible with close button; `visible` is two-way bindable so a
 *   dismissed alert can be shown again
 * - Content projection for custom body
 * - Action slot for a button rendered right of the body (e.g. retry), or
 *   several actions stacked below it (`actionsLayout="stacked"`); since 3.12: a
 *   text link (`<a slot="action" href="…">`) as the one way forward gets a 44 ×
 *   44 px target, link colour, an underline and a focus ring
 * - Since 3.35: from 16rem to 30rem inside the border (alerts of 258–481 px at
 *   100 % text, 514–961 px at 200 %) an inline button action takes its own row
 *   below the text, lined up with it, at its natural width, so the message
 *   keeps about 200 px beside the ×
 * - Since 3.13.1: narrow layout below 16rem inside the border (alerts under 258
 *   px at 100 % text, 514 px at 200 %): the icon shares the first row with the
 *   title, message and actions take the full width below, the padding is one
 *   density step smaller (`--lc-card-padding-sm`), and long words hyphenate
 *   (`hyphens: auto`, needs the page's `lang`) or break instead of leaving the
 *   box
 * - Since 4.1: from 16rem too, a word longer than its line (an address, a
 *   German compound) breaks inside the text box, there without a hyphen
 * - The icon is decorative unless `iconAriaLabel` names it (the
 *   title and the colour carry the tone; no built-in English word)
 * - Accessible: `role="alert"` for danger / warning, `role="status"` otherwise
 * - Since 3.43: `role="alertdialog"` for a message that must be answered (named by the
 *   title, described by the message, focused when it shows, focus returned when
 *   it hides), and the colour hooks `--lc-alert-bg`, `--lc-alert-border`,
 *   `--lc-alert-fg` and `--lc-alert-icon` (on the alert or any ancestor)
 * - Since 4.0: a card whose tone is the ground of a 36 px box around
 *   the icon; `--lc-alert-icon` colours that box and `--lc-alert-on-icon` the
 *   icon on it
 * - Since 3.62: `surface="solid"` for an alert that floats over scrolling
 *   content (a bar above the bottom nav): opaque, with the floating bar's
 *   shadow (hook `--lc-alert-shadow`, read only with `solid`; `none` drops it)
 *
 * @example
 * ```html
 * <lc-alert tone="success" title="Success!" [dismissible]="true">
 *   Your changes have been saved.
 * </lc-alert>
 *
 * <lc-alert tone="danger" title="Laden fehlgeschlagen">
 *   Die Liste konnte nicht geladen werden.
 *   <lc-button slot="action" variant="outline" size="sm">Erneut versuchen</lc-button>
 * </lc-alert>
 *
 * <lc-alert tone="danger" title="Senden gerade nicht möglich">
 *   Wir können Ihre Nachricht gerade nicht senden.
 *   <a slot="action" href="mailto:kontakt@beispiel.example">Schreiben Sie uns an kontakt@beispiel.example</a>
 * </lc-alert>
 * ```
 */
@Component({
  selector: 'lc-alert',
  standalone: true,
  imports: [IconComponent],
  viewProviders: [
    ɵprovideKitIcons([ICON_X_MARK, ICON_CHECK_CIRCLE, ICON_CIRCLE_X, ICON_EXCLAMATION_TRIANGLE, ICON_INFORMATION_CIRCLE]),
  ],
  templateUrl: './alert.component.html',
  styleUrls: ['./alert.component.scss'],
  encapsulation: ViewEncapsulation.None, // Required for dynamic tone class styling
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    '[attr.role]': 'effectiveRole()',
    '[attr.aria-live]': 'ariaLive()',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-labelledby]': 'labelledBy()',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.tabindex]': 'isDialog() ? -1 : null',
    // Since 3.55: `title` is an input, so a static `title="…"` stayed on the host
    // as a browser tooltip over the whole component.
    '[attr.title]': 'null',
  },
})
export class AlertComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Element that had the focus when the alertdialog showed. */
  private opener: HTMLElement | null = null;
  /** Whether the alertdialog was shown at the last check. */
  private dialogShown = false;

  private readonly idBase = `lc-alert-${nextAlertId++}`;
  /** Id of the title in `alertdialog` mode. */
  protected readonly titleId = `${this.idBase}-title`;
  /** Id of the message in `alertdialog` mode. */
  protected readonly contentId = `${this.idBase}-content`;

  constructor() {
    // Since 3.43: focus moves into a shown alertdialog and back to the opener
    // when it hides. Browser only; nothing runs in prerendering.
    effect(() => {
      const shown = this.visible() && this.isDialog();
      untracked(() => this.onDialogShown(shown));
    });
    inject(DestroyRef).onDestroy(() => {
      if (this.dialogShown) this.restoreFocus();
    });
  }

  /**
   * What the alert means. The tone sets the colour of the icon's box, the icon and
   * whether a screen reader is interrupted (`danger` and `warning`).
   * @default 'info'
   */
  tone = input<AlertTone>('info');

  /**
   * Alert title (optional). Since 3.55: the host keeps no `title` attribute, so
   * a static `title="…"` shows no browser tooltip over the whole component.
   * @default undefined
   */
  title = input<string>();

  /**
   * Alert message (alternative to content projection)
   * @default undefined
   */
  message = input<string>();

  /**
   * Icon instead of the tone's own, e.g. `light-bulb` for a tip.
   * @default undefined
   */
  icon = input<string>();

  /**
   * Whether the icon of the tone stands before the text. With the icon, title and
   * text begin beside it, also in a centred parent (since 4.2).
   * @default true
   */
  showIcon = input<boolean>(true);

  /**
   * Accessible name of the icon, e.g. „Warnung“. Leave it unset when
   * the title already says what kind of message this is: the icon is then
   * decorative (`aria-hidden`). The kit sets no default text, so no English
   * word is read on a page in another language.
   * @default undefined
   */
  iconAriaLabel = input<string | undefined>(undefined);

  /**
   * Layout of the projected actions (`slot="action"`): `inline` — one action
   * right of the body (since 3.2); from 16rem to 30rem inside the border
   * (alerts of 258–481 px at 100 % text, 514–961 px at 200 %) a button action
   * takes its own row below the text, lined up with it, at its natural width
   * (since 3.35); `stacked` — the actions in their own row below the title and
   * message, one per line at full width and 8 px apart below 576 px of alert
   * width, side by side at their natural width from there.
   * @default 'inline'
   */
  actionsLayout = input<AlertActionsLayout>('inline');

  /**
   * Whether the alert can be dismissed
   * @default false
   */
  dismissible = input<boolean>(false);

  /**
   * Accessible name of the alert (set on the host). An `alertdialog` without a
   * title is named by it.
   * @default undefined
   */
  ariaLabel = input<string>();

  /**
   * Accessible name of the close button (`dismissible`).
   * @default 'Close alert'
   */
  closeAriaLabel = input('Close alert');

  /**
   * Role of the alert. Unset: `alert` for danger and warning,
   * `status` otherwise. `alertdialog` is for a message that takes the focus
   * because it must be answered: it is named by the title (`aria-labelledby`;
   * without a title by `ariaLabel`) and described by the message
   * (`aria-describedby`), it is not a live region, focus moves to it when it
   * shows, and focus returns to the element that had it when the alert hides or
   * is destroyed. Put the answers in `slot="action"`. A question in the flow of
   * a page is `lc-choice-prompt`, not an alert.
   * @default undefined
   */
  role = input<AlertRole | undefined>(undefined);

  /**
   * Ground. `card`: the alert in the page, a card with a hairline.
   * `solid`: for an alert that floats over scrolling content, e.g. a bar above
   * the bottom nav: the opaque `--lc-surface` with the floating
   * bar's shadow (`--lc-shadow-float`, hook `--lc-alert-shadow`). A
   * translucent `--lc-alert-bg` is laid over it, so nothing of the page shows
   * through.
   * @default 'card'
   */
  surface = input<AlertSurface>('card');

  /**
   * Emitted when alert is dismissed
   */
  readonly dismissed = output<void>();

  /**
   * Visibility (two-way bindable). Dismissing sets it to `false`; the parent
   * can set it back to `true` to show the alert again.
   * @default true
   */
  visible = model<boolean>(true);

  /**
   * Computed host classes
   */
  protected hostClasses = computed(() => {
    const classes = ['lc-alert', `lc-alert--${this.tone()}`];
    if (this.actionsLayout() === 'stacked') {
      classes.push('lc-alert--actions-stacked');
    }
    if (this.showIcon()) {
      classes.push('lc-alert--with-icon');
    }
    if (this.surface() === 'solid') {
      classes.push('lc-alert--solid');
    }
    if (!this.visible()) {
      classes.push('lc-alert--hidden');
    }
    return classes.join(' ');
  });

  /**
   * Computed container classes
   */
  protected containerClasses = computed(() => {
    return 'lc-alert__container';
  });

  /** Whether the tone interrupts the user (danger / warning). */
  private readonly isUrgent = computed(() => {
    const tone = this.tone();
    return tone === 'danger' || tone === 'warning';
  });

  /**
   * The rendered role: the `role` input, else the live-region role, `alert`
   * (assertive) only for danger / warning, `status` (polite) otherwise.
   */
  protected effectiveRole = computed(() => this.role() ?? (this.isUrgent() ? 'alert' : 'status'));

  /** Whether the alert is a message that must be answered (`role="alertdialog"`, since 3.43). */
  protected readonly isDialog = computed(() => this.role() === 'alertdialog');

  /**
   * Computed ARIA live region priority. An alertdialog is no live region; it
   * takes the focus instead. A `role` of `alert` or `status` sets its own.
   */
  protected ariaLive = computed(() => {
    const role = this.effectiveRole();
    if (role === 'alertdialog') return null;
    if (this.role()) return role === 'alert' ? 'assertive' : 'polite';
    return this.isUrgent() ? 'assertive' : 'polite';
  });

  /** `aria-labelledby` of an alertdialog with a title. */
  protected readonly labelledBy = computed(() => (this.isDialog() && this.title() ? this.titleId : null));

  /** `aria-describedby` of an alertdialog: its message. */
  protected readonly describedBy = computed(() => (this.isDialog() ? this.contentId : null));

  /**
   * The tone's own icon, unless `icon` names one
   */
  protected defaultIcon = computed(() => {
    const icons: Record<AlertTone, string> = {
      neutral: 'information-circle',
      success: 'check-circle',
      warning: 'exclamation-triangle',
      danger: 'x-circle',
      info: 'information-circle',
    };
    return this.icon() || icons[this.tone()];
  });

  /**
   * Dismiss the alert
   */
  dismiss(): void {
    this.visible.set(false);
    this.dismissed.emit();
  }

  /**
   * Handle close button click
   */
  protected onCloseClick(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.dismiss();
  }

  /** Moves the focus in when an alertdialog shows and back when it hides. */
  private onDialogShown(shown: boolean): void {
    if (!this.isBrowser || shown === this.dialogShown) return;
    this.dialogShown = shown;
    if (shown) {
      const active = this.document.activeElement as HTMLElement | null;
      this.opener = active && !this.host.nativeElement.contains(active) ? active : null;
      afterNextRender(
        () => {
          if (this.dialogShown) this.host.nativeElement.focus();
        },
        { injector: this.injector },
      );
    } else {
      this.restoreFocus();
    }
  }

  /**
   * Gives the focus back to the opener if it is still in the page and the
   * focus is inside the alert or nowhere (on `<body>`), so a user who moved on
   * is not pulled back.
   */
  private restoreFocus(): void {
    const opener = this.opener;
    this.opener = null;
    if (!this.isBrowser || !opener?.isConnected) return;
    const active = this.document.activeElement;
    const inside = !!active && this.host.nativeElement.contains(active);
    if (inside || !active || active === this.document.body) opener.focus();
  }
}
