import {
  Injectable,
  ApplicationRef,
  createComponent,
  EnvironmentInjector,
  inject,
} from '@angular/core';
import {
  ConfirmDialogButtonSize,
  ConfirmDialogComponent,
  ConfirmDialogInitialFocus,
  ConfirmDialogTone,
  RequireTextConfig,
} from './confirm-dialog.component';
import type { ModalPlacement } from '@lifecorner/angular-ui-kit/modal';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** What confirming does; see `lc-confirm-dialog` `tone`. */
  tone?: ConfirmDialogTone;
  icon?: string;
  requireText?: RequireTextConfig;
  /** Accessible name of the close button (since 3.3). */
  closeAriaLabel?: string;
  /** Size of both buttons (since 3.3): `lg` for a 44 px touch target. */
  actionSize?: ConfirmDialogButtonSize;
  /** `center`, `auto` (a bottom sheet below 640 px), `sheet` (since 3.3) or `top` (since 3.44). */
  placement?: ModalPlacement;
  /**
   * Element that gets the focus back after the dialog closed (since 3.34); see
   * `lc-modal` `returnFocusTo`.
   */
  returnFocusTo?: HTMLElement | null;
  /**
   * Where the focus starts at open (since 3.53): `first` (the ×, as before),
   * `cancel` or `confirm`; see `lc-confirm-dialog` `initialFocus`.
   */
  initialFocus?: ConfirmDialogInitialFocus;
  /** `false` leaves out the lines of the dialog (since 4.2); see `lc-confirm-dialog` `showDividers`. */
  showDividers?: boolean;
}

/**
 * Imperative confirm dialog service.
 *
 * @example
 * ```ts
 * const ok = await this.confirmService.confirm({
 *   title: 'Delete item?',
 *   message: 'This cannot be undone.',
 * });
 * if (ok) { ... }
 * ```
 */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);

  /**
   * Show a confirmation dialog and return a promise that resolves
   * to true (confirmed) or false (cancelled).
   */
  confirm(opts: ConfirmOptions): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      // Create a host element
      const hostEl = document.createElement('div');
      document.body.appendChild(hostEl);

      const componentRef = createComponent(ConfirmDialogComponent, {
        hostElement: hostEl,
        environmentInjector: this.injector,
      });

      // Set inputs
      componentRef.setInput('open', true);
      componentRef.setInput('title', opts.title);
      componentRef.setInput('message', opts.message);
      if (opts.confirmLabel) componentRef.setInput('confirmLabel', opts.confirmLabel);
      if (opts.cancelLabel) componentRef.setInput('cancelLabel', opts.cancelLabel);
      if (opts.tone) componentRef.setInput('tone', opts.tone);
      if (opts.icon) componentRef.setInput('icon', opts.icon);
      if (opts.requireText) componentRef.setInput('requireText', opts.requireText);
      if (opts.closeAriaLabel) componentRef.setInput('closeAriaLabel', opts.closeAriaLabel);
      if (opts.actionSize) componentRef.setInput('actionSize', opts.actionSize);
      if (opts.placement) componentRef.setInput('placement', opts.placement);
      if (opts.returnFocusTo) componentRef.setInput('returnFocusTo', opts.returnFocusTo);
      if (opts.initialFocus) componentRef.setInput('initialFocus', opts.initialFocus);
      if (opts.showDividers !== undefined) componentRef.setInput('showDividers', opts.showDividers);

      const cleanup = () => {
        this.appRef.detachView(componentRef.hostView);
        componentRef.destroy();
        hostEl.remove();
      };

      componentRef.instance.confirmed.subscribe(() => {
        cleanup();
        resolve(true);
      });

      componentRef.instance.cancelled.subscribe(() => {
        cleanup();
        resolve(false);
      });

      this.appRef.attachView(componentRef.hostView);
    });
  }

  /**
   * Show a confirmation dialog for an action that destroys something.
   * Shorthand for `confirm({ ...opts, tone: 'danger' })`.
   */
  destructive(opts: Omit<ConfirmOptions, 'tone'>): Promise<boolean> {
    return this.confirm({ ...opts, tone: 'danger' });
  }

  /**
   * Show a warning confirmation dialog.
   * Shorthand for `confirm({ ...opts, tone: 'warning' })`.
   */
  warning(opts: Omit<ConfirmOptions, 'tone'>): Promise<boolean> {
    return this.confirm({ ...opts, tone: 'warning' });
  }
}
