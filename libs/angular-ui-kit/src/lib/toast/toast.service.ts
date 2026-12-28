import { Injectable, PLATFORM_ID, inject, signal, Signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';

/** What a toast means. */
export type ToastTone = Extract<Tone, 'success' | 'warning' | 'danger' | 'info'>;
export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  message: string;
  /**
   * What the toast means: its colour, its icon, and whether a screen reader is
   * interrupted (`danger` and `warning`).
   * @default 'info'
   */
  tone?: ToastTone;
  /**
   * Where the toast shows. Since 4.0 at the bottom centre, where it covers
   * neither the page's title nor the buttons beside it (before: `'top-right'`).
   * @default 'bottom-center'
   */
  position?: ToastPosition;
  duration?: number;
  showCloseButton?: boolean;
  /**
   * A button after the message. Since 4.2 it goes below the message where the
   * message would keep less than 6.75rem.
   * @default undefined
   */
  action?: ToastAction;
}

export interface Toast extends Required<Omit<ToastOptions, 'action'>> {
  id: string;
  action?: ToastAction;
}

/**
 * Toast service for showing ephemeral notifications.
 *
 * The toasts are rendered by `<lc-toast-outlet />`, which the application
 * places once (e.g. in its shell); without it nothing is shown. The options,
 * their defaults, the timing and how a toast is announced to screen readers are
 * documented under *Feedback/Toast Outlet* (since 3.17).
 *
 * @example
 * ```typescript
 * private readonly toastService = inject(ToastService);
 *
 * showSuccess() {
 *   this.toastService.show({
 *     message: 'Changes saved successfully!',
 *     tone: 'success',
 *     duration: 3000
 *   });
 * }
 * ```
 */
@Injectable({
  providedIn: 'root',
})
export class ToastService {
  /**
   * Public readonly signal for toasts
   */
  public readonly toasts: Signal<readonly Toast[]>;

  /**
   * Internal signal for toast list
   */
  private readonly toastList = signal<Toast[]>([]);

  private readonly MAX_TOASTS = 5;
  private toastIdCounter = 0;
  private activeTimeouts = new Map<string, ReturnType<typeof setTimeout>>();
  /** Auto-dismiss timers only make sense in the browser (and `window` does not exist on the server). */
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  constructor() {
    this.toasts = this.toastList.asReadonly();
  }

  /**
   * Show a toast notification
   */
  show(config: ToastOptions): string {
    const toast: Toast = {
      id: this.generateId(),
      message: config.message,
      tone: config.tone || 'info',
      position: config.position || 'bottom-center',
      duration: config.duration !== undefined ? config.duration : 3000,
      showCloseButton: config.showCloseButton !== undefined ? config.showCloseButton : true,
      action: config.action,
    };

    // Add toast to list
    let currentToasts = this.toastList();

    // Remove oldest toast if at max capacity
    if (currentToasts.length >= this.MAX_TOASTS) {
      const oldestToast = currentToasts[0];
      if (oldestToast) {
        this.clearTimeout(oldestToast.id);
        currentToasts = currentToasts.slice(1);
      }
    }

    this.toastList.set([...currentToasts, toast]);

    // Auto-dismiss if duration > 0
    if (toast.duration > 0 && this.isBrowser) {
      const timeoutId = setTimeout(() => {
        this.close(toast.id);
      }, toast.duration);

      this.activeTimeouts.set(toast.id, timeoutId);
    }

    return toast.id;
  }

  /**
   * Close a specific toast
   */
  close(id: string): void {
    this.removeToast(id);
  }

  /**
   * Close all toasts
   */
  closeAll(): void {
    const currentToasts = this.toastList();
    currentToasts.forEach((toast) => {
      this.clearTimeout(toast.id);
    });
    this.toastList.set([]);
  }

  /**
   * Generate unique toast ID
   */
  private generateId(): string {
    return `toast-${++this.toastIdCounter}-${Date.now()}`;
  }

  /**
   * Remove a toast from the list
   */
  private removeToast(id: string): void {
    this.clearTimeout(id);
    const currentToasts = this.toastList();
    this.toastList.set(currentToasts.filter((t) => t.id !== id));
  }

  /**
   * Clear timeout for a toast
   */
  private clearTimeout(id: string): void {
    const timeoutId = this.activeTimeouts.get(id);
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
      this.activeTimeouts.delete(id);
    }
  }
}
