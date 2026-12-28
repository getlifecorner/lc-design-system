import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  signal,
  computed,
  effect,
  ElementRef,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_EXCLAMATION_CIRCLE, ICON_EXCLAMATION_TRIANGLE } from '@lifecorner/angular-ui-kit/icons';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { ModalComponent, ModalPlacement } from '@lifecorner/angular-ui-kit/modal';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';

/** Tone of the dialog: `danger` for an action that destroys something. */
export type ConfirmDialogTone = Extract<Tone, 'primary' | 'warning' | 'danger'>;

/** Size of the confirm and cancel buttons (`sm` 32 px, `md` 36 px, `lg` 44 px; at least 44 px on a touch device). */
export type ConfirmDialogButtonSize = 'sm' | 'md' | 'lg';

/** Where the focus starts when the dialog opens (since 3.53). */
export type ConfirmDialogInitialFocus = 'first' | 'cancel' | 'confirm';

export interface RequireTextConfig {
  prompt: string;
  expected: string;
}

/**
 * Confirm dialog component for confirming user actions.
 *
 * Builds on `<lc-modal>` to provide a standardized confirmation pattern
 * with a tone for actions that destroy something and an optional text to type.
 *
 * The dialog is named by its title (`aria-labelledby`); `[slot='preview']`
 * shows what the action affects below the message; `confirmLoading` keeps the
 * dialog open with a busy confirm button while the action runs.
 *
 * @example
 * ```html
 * <lc-confirm-dialog
 *   [open]="showConfirm()"
 *   tone="danger"
 *   title="Delete project?"
 *   message="This cannot be undone."
 *   (confirmed)="onDelete()"
 *   (cancelled)="showConfirm.set(false)"
 * />
 * ```
 */
@Component({
  selector: 'lc-confirm-dialog',
  standalone: true,
  imports: [FormsModule, IconComponent, ButtonComponent, ModalComponent, InputComponent],
  viewProviders: [ɵprovideKitIcons([ICON_EXCLAMATION_TRIANGLE, ICON_EXCLAMATION_CIRCLE])],
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Since 3.55: `title` is an input, so a static `title="…"` stayed on the host
    // as a browser tooltip over the whole component.
    '[attr.title]': 'null',
  },
})
export class ConfirmDialogComponent {
  private static nextId = 0;

  /**
   * Whether the dialog is open
   * @default false
   */
  readonly open = input<boolean>(false);

  /**
   * What confirming does: colours the icon and the confirm button.
   * @default 'primary'
   */
  readonly tone = input<ConfirmDialogTone>('primary');

  /**
   * Dialog title (required). Since 3.55: the host keeps no `title` attribute,
   * so a static `title="…"` shows no browser tooltip over the whole component.
   */
  readonly title = input.required<string>();

  /** Dialog message */
  readonly message = input.required<string>();

  /**
   * Confirm button label
   * @default 'Confirm'
   */
  readonly confirmLabel = input<string>('Confirm');

  /**
   * Cancel button label
   * @default 'Cancel'
   */
  readonly cancelLabel = input<string>('Cancel');

  /**
   * Icon name (the tone's icon if not provided)
   * @default undefined
   */
  readonly icon = input<string>();

  /**
   * Text the user must type, exactly, to enable confirm: `{ prompt, expected }`.
   * @default undefined
   */
  readonly requireText = input<RequireTextConfig>();

  /**
   * Accessible name of the close button in the header.
   * @default 'Close modal'
   */
  readonly closeAriaLabel = input('Close modal');

  /**
   * Shows a spinner on the confirm button and blocks a second confirm while
   * the action runs; the app closes the dialog when it is done.
   * @default false
   */
  readonly confirmLoading = input<boolean>(false);

  /**
   * Size of the confirm and cancel buttons: `md` (36 px, since 3.2), `lg` (44 px)
   * or `sm` (32 px). On a touch device all are at least 44 px.
   * @default 'md'
   */
  readonly actionSize = input<ConfirmDialogButtonSize>('md');

  /**
   * Where the dialog sits (passed to `lc-modal`): `center` (since 3.2), `auto`
   * (a bottom sheet below 640 px), `sheet`, or `top` (since 3.44).
   * @default 'center'
   */
  readonly placement = input<ModalPlacement>('center');

  /**
   * Passed to `lc-modal` (since 3.34). The focus returns after confirm, cancel,
   * Escape and ×. Set it to the trigger. `null`: as before.
   * @default null
   */
  readonly returnFocusTo = input<HTMLElement | null>(null);

  /**
   * Where the focus starts at open (since 3.53): `first` = the first focusable
   * element (the ×, as before), `cancel` = the cancel button, `confirm` = the
   * confirm button (`first` while it is disabled, as with `requireText`).
   * Passed to `lc-modal` `initialFocus`.
   * @default 'first'
   */
  readonly initialFocus = input<ConfirmDialogInitialFocus>('first');

  /**
   * Draws the lines under the title and above the buttons (passed to `lc-modal`,
   * since 4.2). Without them a short question reads as one piece. Keep them where
   * a long preview scrolls.
   * @default true
   */
  readonly showDividers = input<boolean>(true);

  /** The two footer buttons (`initialFocus`). */
  private readonly cancelButton = viewChild('cancelButton', { read: ElementRef });
  private readonly confirmButton = viewChild('confirmButton', { read: ElementRef });

  /** The modal's `initialFocus`: the chosen button's host, or `null` for the first focusable element. */
  protected readonly modalInitialFocus = computed<HTMLElement | null>(() => {
    switch (this.initialFocus()) {
      case 'cancel':
        return this.cancelButton()?.nativeElement ?? null;
      case 'confirm':
        return this.confirmAllowed() ? (this.confirmButton()?.nativeElement ?? null) : null;
      default:
        return null;
    }
  });

  /** Id of the title, which names the dialog. */
  protected readonly titleId = `lc-confirm-title-${++ConfirmDialogComponent.nextId}`;

  /** Emitted when user confirms */
  readonly confirmed = output<void>();

  /** Emitted when user cancels */
  readonly cancelled = output<void>();

  /** Internal text input value */
  protected inputValue = signal('');

  /** Resolved icon name */
  protected resolvedIcon = computed(() => {
    const icon = this.icon();
    if (icon) return icon;
    switch (this.tone()) {
      case 'danger':
        return 'exclamation-triangle';
      case 'warning':
        return 'exclamation-circle';
      default:
        // Tabler name — 'question-mark-circle' has no alias and rendered a placeholder
        return 'help-circle';
    }
  });

  /** Resolved icon color */
  protected iconColor = computed(() => {
    switch (this.tone()) {
      case 'danger':
        return 'var(--lc-tone-danger)';
      case 'warning':
        return 'var(--lc-tone-warning)';
      default:
        return 'var(--lc-mark)';
    }
  });


  /** Whether confirm is allowed (text match check) */
  protected confirmAllowed = computed(() => {
    const req = this.requireText();
    if (!req) return true;
    return this.inputValue() === req.expected;
  });

  constructor() {
    // Reset input when dialog opens
    effect(() => {
      if (this.open()) {
        this.inputValue.set('');
      }
    });
  }

  /**
   * Confirm via button click or Enter inside the require-text input.
   * Enter is deliberately NOT handled on the whole dialog: the focus trap
   * lands on the close/cancel buttons first, and Enter there must activate
   * *that* button, never the (possibly destructive) confirm action.
   */
  protected onConfirm(): void {
    if (!this.confirmAllowed() || this.confirmLoading()) return;
    this.confirmed.emit();
  }

  protected onCancel(): void {
    this.cancelled.emit();
  }

  protected onModalClose(): void {
    this.cancelled.emit();
  }

  protected onInputChange(value: string | number): void {
    this.inputValue.set(String(value));
  }
}
