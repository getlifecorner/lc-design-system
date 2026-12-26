import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_CHECK, ICON_COPY } from '@lifecorner/angular-ui-kit/icons';


/** How long the button says "Copied" (ms). */
const CONFIRMATION_MS = 2000;

/**
 * A read-only field for a value to copy (a link, a token, a command), with a copy button.
 *
 * Use for a value the reader copies (link, token, command) with a copy button; a value that
 * only displays is `lc-input` with `readonly`.
 *
 * The value stays on one line; a long one ends in an ellipsis. The button sits inside the field's
 * border, and one polite announcement follows the copy. If the clipboard refuses, the value
 * is selected so the person can copy it by hand.
 *
 * @example
 * ```html
 * <lc-copy-field label="Einladungslink" [value]="link" copyLabel="Kopieren"
 *                copiedLabel="Kopiert" copiedAnnouncement="Link kopiert" />
 * ```
 */
@Component({
  selector: 'lc-copy-field',
  imports: [IconComponent],
  viewProviders: [ɵprovideKitIcons([ICON_CHECK, ICON_COPY])],
  templateUrl: './copy-field.component.html',
  styleUrl: './copy-field.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CopyFieldComponent {
  private static nextId = 0;

  /**
   * Label of the value (its accessible name).
   * @default ''
   */
  readonly label = input<string>('');

  /**
   * Accessible name of the field when no visible `label` names it (since 4.0);
   * a `label` wins.
   * @default undefined
   */
  readonly ariaLabel = input<string>();

  /**
   * The value to copy.
   * @default ''
   */
  readonly value = input<string>('');

  /**
   * Help below the value.
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * Shows the copy glyph (and, after copying, a check) in the button at the end of
   * the field; `false` shows the text `copyLabel` instead (since 4.0).
   * @default true
   */
  readonly showIcon = input<boolean>(true);

  /**
   * Button label.
   * @default 'Copy'
   */
  readonly copyLabel = input('Copy');

  /**
   * Button label for two seconds after copying.
   * @default 'Copied'
   */
  readonly copiedLabel = input('Copied');

  /**
   * Spoken once after copying (polite live region).
   * @default 'Copied to clipboard'
   */
  readonly copiedAnnouncement = input('Copied to clipboard');

  /** Emitted with the value after it was copied. */
  readonly copied = output<string>();

  /** Emitted when the clipboard refused; the value is then selected for copying by hand. */
  readonly copyFailed = output<void>();

  protected readonly isCopied = signal(false);

  private readonly field = viewChild<ElementRef<HTMLInputElement>>('valueInput');
  protected readonly inputId = `lc-copy-field-${++CopyFieldComponent.nextId}`;
  protected readonly helperId = `${this.inputId}-helper`;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /** Copies the value; on refusal selects it instead. */
  async copy(): Promise<void> {
    const value = this.value();
    try {
      const clipboard = typeof navigator === 'undefined' ? undefined : navigator.clipboard;
      if (!clipboard) throw new Error('Clipboard API unavailable');
      await clipboard.writeText(value);
    } catch {
      this.copyFailed.emit();
      this.field()?.nativeElement.focus();
      this.field()?.nativeElement.select();
      return;
    }
    this.isCopied.set(true);
    this.copied.emit(value);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.isCopied.set(false), CONFIRMATION_MS);
  }
}
