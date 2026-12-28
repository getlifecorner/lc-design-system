import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { GOOGLE_G_LOGO_DATA_URI } from './google-logo';

/**
 * Sign-in providers the button can draw. Only Google today; Apple follows as a
 * new member of this union (no other API change), with its own artwork and the
 * colours of Apple's Human Interface Guidelines.
 */
export type ProviderButtonProvider = 'google';

/**
 * Which of the provider's titles the button shows when no `label` is set:
 * `sign-in` "Sign in with Google", `sign-up` "Sign up with Google",
 * `continue` "Continue with Google" — the three titles Google recommends.
 */
export type ProviderButtonText = 'sign-in' | 'sign-up' | 'continue';

/**
 * The provider's colour theme. `auto` follows the app theme (light on a light
 * page, dark on a dark page); `light`, `dark` and `neutral` (Google only) pin
 * one theme.
 */
export type ProviderButtonTheme = 'auto' | 'light' | 'dark' | 'neutral';

/** `md` is Google's standard 40 px; `lg` is the height of `lc-button size="lg"`. */
export type ProviderButtonSize = 'md' | 'lg';

/**
 * `control` (the corners of the kit's buttons and fields, since 4.1), `pill` (fully
 * round) or `rectangular` (the provider's 4 px corners).
 */
export type ProviderButtonShape = 'control' | 'pill' | 'rectangular';

export type ProviderButtonType = 'button' | 'submit';

/**
 * The provider's own English titles, used only when the app passes no `label`.
 * Apps pass the provider's localized title in `label` (Google: German
 * „Weiter mit Google“ for `continue`).
 */
const DEFAULT_TITLES: Record<ProviderButtonProvider, Record<ProviderButtonText, string>> = {
  google: {
    'sign-in': 'Sign in with Google',
    'sign-up': 'Sign up with Google',
    continue: 'Continue with Google',
  },
};

const LOGOS: Record<ProviderButtonProvider, string> = {
  google: GOOGLE_G_LOGO_DATA_URI,
};

/**
 * "Sign in with Google" button, drawn to Google's branding guidelines.
 *
 * Use for a Google sign-in drawn to Google's guidelines; any other button is
 * `lc-button`.
 *
 * Source: https://developers.google.com/identity/branding-guidelines, last
 * updated 2026-07-07. The standard "G" (self-hosted, no request to Google),
 * Google Sans Medium 14/20 (the app self-hosts the font: SIL OFL 1.1, see the
 * docs), padding 12 · logo · 10 · text · 12, and Google's light, dark and
 * neutral colours. No Google script is loaded; the button starts the app's own
 * redirect (often a form POST, hence `type="submit"`).
 *
 * @example
 * ```html
 * <form method="post" action="/v1/auth/providers/google/start">
 *   <lc-provider-button provider="google" text="continue" label="Weiter mit Google"
 *                       size="lg" [fullWidth]="true" type="submit" />
 * </form>
 * ```
 */
@Component({
  selector: 'lc-provider-button',
  templateUrl: './provider-button.component.html',
  styleUrl: './provider-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.lc-provider-button-host--full-width]': 'fullWidth() && !iconOnly()',
  },
})
export class ProviderButtonComponent {
  /**
   * The sign-in provider. `google` only in this release.
   * @default 'google'
   */
  readonly provider = input<ProviderButtonProvider>('google');

  /**
   * Which of the provider's titles to show when `label` is empty.
   * @default 'sign-in'
   */
  readonly text = input<ProviderButtonText>('sign-in');

  /**
   * Own text; replaces the provider title. Empty shows `text`.
   * @default ''
   */
  readonly label = input<string>('');

  /**
   * Colours: `auto` follows the page theme and prints light, `light` and `dark` force one, `neutral` is the grey variant.
   * @default 'auto'
   */
  readonly theme = input<ProviderButtonTheme>('auto');

  /**
   * Height and text size: `md` or `lg`.
   * @default 'md'
   */
  readonly size = input<ProviderButtonSize>('md');

  /**
   * Corners of the button. `control` (since 4.1) has the corners of the kit's buttons and
   * fields (12 px, follows `--lc-radius`), `pill` is fully round, the default up to 4.0,
   * and `rectangular` has the provider's 4 px.
   * @default 'control'
   */
  readonly shape = input<ProviderButtonShape>('control');

  /**
   * Takes the full width of its container.
   * @default false
   */
  readonly fullWidth = input<boolean>(false);

  /**
   * Shows the provider mark only; set `label` for its accessible name.
   * @default false
   */
  readonly iconOnly = input<boolean>(false);

  /**
   * Busy: a spinner after the title (around the logo of an icon-only button), `aria-busy`,
   * and the button ignores activation, a form submit too, but keeps focus.
   * @default false
   */
  readonly loading = input<boolean>(false);

  /**
   * Natively disabled.
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * `type` of the button; `submit` submits its form.
   * @default 'button'
   */
  readonly type = input<ProviderButtonType>('button');

  /** Emitted on click while the button is neither disabled nor loading. */
  readonly clicked = output<void>();

  protected readonly logoSrc = computed(() => LOGOS[this.provider()]);

  protected readonly title = computed(
    () => this.label() || DEFAULT_TITLES[this.provider()][this.text()],
  );

  protected readonly classes = computed(() => {
    const classes = [
      'lc-provider-button',
      `lc-provider-button--${this.provider()}`,
      `lc-provider-button--${this.theme()}`,
      `lc-provider-button--${this.size()}`,
      `lc-provider-button--${this.shape()}`,
    ];
    if (this.fullWidth() && !this.iconOnly()) classes.push('lc-provider-button--full-width');
    if (this.iconOnly()) classes.push('lc-provider-button--icon-only');
    if (this.loading()) classes.push('lc-provider-button--loading');
    return classes.join(' ');
  });

  /**
   * While loading (and not natively disabled) the event is cancelled and stopped, so a
   * form isn't submitted and a `(click)` on the host doesn't fire.
   */
  protected handleClick(event: Event): void {
    if (this.disabled()) return;
    if (this.loading()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    this.clicked.emit();
  }
}
