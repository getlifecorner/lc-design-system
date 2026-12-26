import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  computed,
  ViewEncapsulation,
} from '@angular/core';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import {
  ICON_CHECK_CIRCLE,
  ICON_CIRCLE_X,
  ICON_EXCLAMATION_TRIANGLE,
  ICON_INFORMATION_CIRCLE,
  ICON_X_MARK,
} from '@lifecorner/angular-ui-kit/icons';
import type { Toast, ToastTone } from './toast.service';

/**
 * Toast component for displaying ephemeral notification messages.
 *
 * Use it for a confirmation of an action that has already happened. A result
 * the reader must still see after a reload is `lc-alert`.
 *
 * Features:
 * - `toast.tone` says what it means (success, warning, danger, info)
 * - Auto-dismiss with configurable duration
 * - Manual dismiss with close button
 * - An icon per tone
 * - Stacked toast positioning via ToastService + `<lc-toast-outlet />`
 * - Animated enter/exit transitions
 *
 * Usually rendered by `<lc-toast-outlet />`; can also be placed directly:
 *
 * @example
 * ```html
 * <lc-toast [toast]="toast" (closed)="dismiss($event)" />
 * ```
 */
@Component({
  selector: 'lc-toast',
  standalone: true,
  imports: [IconComponent],
  viewProviders: [
    ɵprovideKitIcons([ICON_X_MARK, ICON_CHECK_CIRCLE, ICON_CIRCLE_X, ICON_EXCLAMATION_TRIANGLE, ICON_INFORMATION_CIRCLE]),
  ],
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.scss'],
  encapsulation: ViewEncapsulation.None, // Required for dynamic tone class styling
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    '[attr.role]': 'ariaRole()',
    '[attr.aria-live]': 'ariaLive()',
    '[attr.aria-atomic]': 'announce() ? "true" : null',
  },
})
export class ToastComponent {
  /**
   * Toast data
   */
  toast = input.required<Toast>();

  /**
   * Whether the toast is its own live region (`role="status"`/`"alert"` on the
   * host). `lc-toast-outlet` sets this to false because its persistent live
   * regions already announce the toast — announcing twice would be noise.
   * @default true
   */
  announce = input<boolean>(true);

  /**
   * Accessible name of the close button (`toast.showCloseButton`).
   * @default 'Close notification'
   */
  closeAriaLabel = input('Close notification');

  /**
   * Emitted when toast is closed
   */
  readonly closed = output<string>();

  /**
   * Computed host classes
   */
  protected hostClasses = computed(() => {
    const toast = this.toast();
    return `lc-toast lc-toast--${toast.tone}`;
  });

  /**
   * Computed container classes
   */
  protected containerClasses = computed(() => {
    return 'lc-toast__container';
  });

  /**
   * Computed ARIA role
   */
  protected ariaRole = computed(() => {
    if (!this.announce()) return null;
    const tone = this.toast().tone;
    return tone === 'danger' || tone === 'warning' ? 'alert' : 'status';
  });

  /**
   * Computed ARIA live region priority
   */
  protected ariaLive = computed(() => {
    if (!this.announce()) return null;
    const tone = this.toast().tone;
    return tone === 'danger' || tone === 'warning' ? 'assertive' : 'polite';
  });

  /**
   * The icon of the tone
   */
  protected defaultIcon = computed(() => {
    const icons: Record<ToastTone, string> = {
      success: 'check-circle',
      warning: 'exclamation-triangle',
      danger: 'x-circle',
      info: 'information-circle',
    };
    return icons[this.toast().tone];
  });

  /**
   * Handle close button click
   */
  protected onCloseClick(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.closed.emit(this.toast().id);
  }

  /**
   * Handle action button click
   */
  protected onActionClick(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const action = this.toast().action;
    if (action) {
      action.onClick();
      this.closed.emit(this.toast().id);
    }
  }
}
