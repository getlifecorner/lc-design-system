import {
  Component,
  InjectionToken,
  input,
  inject,
  computed,
  ChangeDetectionStrategy,
} from '@angular/core';
// Since 3.57: one coercion for lc-logo, lc-header and lc-sidenav.
import { type IntrinsicSize, intrinsicPair, toIntrinsicSize } from '@lifecorner/angular-ui-kit/internal/image';

/**
 * Injection token for the base path used to resolve the built-in
 * LifeCorner logo assets. Defaults to `'/assets'` so consuming apps
 * that copy the package's `assets/` folder to their public root keep
 * working out of the box.
 *
 * Override this token at the application root if your app serves
 * static files from a different prefix (e.g. `/static`, `/ui-kit`).
 *
 * @example
 * ```ts
 * providers: [
 *   { provide: LC_LOGO_BASE_PATH, useValue: '/static/lc' },
 * ]
 * ```
 */
export const LC_LOGO_BASE_PATH = new InjectionToken<string>('LC_LOGO_BASE_PATH', {
  providedIn: 'root',
  factory: () => '/assets',
});

/** Sizes at or below 32 px, which use the small emblem (heavier arms, filled points). */
const SMALL_EMBLEM_SIZES: ReadonlySet<string> = new Set(['xs', 'sm']);

/** The CSS height of each size in px, which is also the built-in emblem's square (since 3.11.2). */
const EMBLEM_PX: Readonly<Record<'xs' | 'sm' | 'md' | 'lg' | 'xl', number>> = { xs: 24, sm: 32, md: 48, lg: 64, xl: 96 };

/** The built-in lockup files' own size (viewBox and `width`/`height` of both SVGs). */
const LOCKUP_SIZE = { width: 485, height: 100 } as const;

/**
 * Logo component for displaying a brand identity.
 *
 * Defaults to the LifeCorner logo (the emblem and the LifeCorner
 * lockup) but accepts custom `src` / `emblemSrc` (and optional `darkSrc` /
 * `darkEmblemSrc`) so consuming apps can drop in their own brand assets
 * without forking the component.
 *
 * Features:
 * - Full lockup and emblem-only variants; the emblem switches to its small
 *   drawing at `xs` and `sm` (32 px and below)
 * - Multiple size options (xs, sm, md, lg, xl)
 * - Light and dark sources that follow the APP theme exactly as the theme
 *   stylesheets do: dark under `:root.dark`, under a root without a theme
 *   class (dark-first default), and under `:root.system` when the OS is dark;
 *   light under `:root.light`, under `:root.system` when the OS is light, and
 *   in print (since 4.2).
 *   Since 4.0 also by the ground: on a `.lc-band` and in the frame in the brand
 *   colour the dark source shows on a light page too, and on a bright band
 *   (`.lc-band--bright`) the light source on a dark page.
 *   `theme="light|dark"` pins one source.
 * - The built-in logo ships its own dark drawings; nothing is inverted or
 *   recoloured by CSS. A custom logo without a dark partner stays as it is.
 * - The logo is flat and fixed: never animated, posed or distorted.
 * - Every built-in `<img>` carries its file's intrinsic `width`/`height`
 *   (since 3.11.2), so the browser reserves the box before the file loads; for
 *   your own files set `srcWidth`/`srcHeight` and
 *   `emblemSrcWidth`/`emblemSrcHeight`.
 *
 * @example Default LifeCorner logo
 * ```html
 * <lc-logo variant="full" size="md"></lc-logo>
 * ```
 *
 * @example Custom brand logo
 * ```html
 * <lc-logo
 *   src="/assets/farnholm-logo.svg"
 *   emblemSrc="/assets/farnholm-emblem.svg"
 *   darkSrc="/assets/farnholm-logo-dark.svg"
 *   alt="Farnholm">
 * </lc-logo>
 * ```
 */
@Component({
  selector: 'lc-logo',
  standalone: true,
  imports: [],
  templateUrl: './logo.component.html',
  styleUrls: ['./logo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoComponent {
  /**
   * `full`: the lockup; `emblem`: the emblem alone.
   * @default 'full'
   */
  readonly variant = input<'full' | 'emblem'>('full');

  /**
   * Size of the logo
   * - 'xs': 24px height (small emblem)
   * - 'sm': 32px height (small emblem)
   * - 'md': 48px height (default)
   * - 'lg': 64px height
   * - 'xl': 96px height
   *
   * With the built-in files the `<img>` carries the file's intrinsic size as
   * `width`/`height`: the lockup 485 × 100 at every size, the emblem the
   * size's px squared (24 … 96). CSS still sets the rendered height.
   * @default 'md'
   */
  readonly size = input<'xs' | 'sm' | 'md' | 'lg' | 'xl'>('md');

  /**
   * Alt text. Set your brand name when you pass your own sources.
   * @default 'LifeCorner'
   */
  readonly alt = input('LifeCorner');

  /**
   * A pointer cursor and a hover that dims the logo (opacity 0.8), for a logo that
   * navigates. It adds no link and no role: wrap the logo in an `<a>` for the navigation.
   * @default false
   */
  readonly clickable = input(false);

  /**
   * `auto` follows the page theme, which prints light (since 4.2); `light` and `dark` force one.
   * @default 'auto'
   */
  readonly theme = input<'auto' | 'light' | 'dark'>('auto');

  /**
   * Own lockup URL, replaces the built-in lockup; empty uses the built-in one.
   * @default ''
   */
  readonly src = input<string>('');

  /**
   * Own emblem URL; empty uses the built-in emblem.
   * @default ''
   */
  readonly emblemSrc = input<string>('');

  /**
   * Own lockup URL for the dark theme.
   * @default ''
   */
  readonly darkSrc = input<string>('');

  /**
   * Own emblem URL for the dark theme.
   * @default ''
   */
  readonly darkEmblemSrc = input<string>('');

  /**
   * Intrinsic width in px of your `src` file (and `darkSrc`), written as the
   * `<img>` `width`. Set it together with `srcHeight` so the browser reserves
   * the logo's box before the file loads; `size` still sets the rendered
   * height. Without both, no size attributes are written.
   * @default undefined
   */
  readonly srcWidth = input<number | undefined, number | string | null | undefined>(undefined, {
    transform: toIntrinsicSize,
  });

  /**
   * Intrinsic height in px of your `src` file (and `darkSrc`). See `srcWidth`.
   * @default undefined
   */
  readonly srcHeight = input<number | undefined, number | string | null | undefined>(undefined, {
    transform: toIntrinsicSize,
  });

  /**
   * Intrinsic width in px of your `emblemSrc` file (and `darkEmblemSrc`),
   * written as the `<img>` `width`; set it together with `emblemSrcHeight`.
   * @default undefined
   */
  readonly emblemSrcWidth = input<number | undefined, number | string | null | undefined>(undefined, {
    transform: toIntrinsicSize,
  });

  /**
   * Intrinsic height in px of your `emblemSrc` file (and `darkEmblemSrc`).
   * See `emblemSrcWidth`.
   * @default undefined
   */
  readonly emblemSrcHeight = input<number | undefined, number | string | null | undefined>(undefined, {
    transform: toIntrinsicSize,
  });

  /** Whether the consumer supplied at least one custom source. */
  readonly hasCustomSrc = computed(
    () => !!this.src() || !!this.emblemSrc() || !!this.darkSrc() || !!this.darkEmblemSrc(),
  );

  private readonly basePath = inject(LC_LOGO_BASE_PATH);

  /** The built-in LifeCorner pair for the current variant and size. */
  private readonly builtIn = computed(() => {
    const base = this.basePath.replace(/\/$/, '');
    if (this.variant() === 'emblem') {
      const small = SMALL_EMBLEM_SIZES.has(this.size()) ? '-small' : '';
      return {
        light: `${base}/lifecorner-emblem${small}.svg`,
        dark: `${base}/lifecorner-emblem${small}-on-dark.svg`,
      };
    }
    return {
      light: `${base}/lifecorner-logo.svg`,
      dark: `${base}/lifecorner-logo-on-dark.svg`,
    };
  });

  /** Custom light source for the current variant, or empty string. */
  private readonly customSrc = computed(() =>
    this.variant() === 'emblem' ? this.emblemSrc() : this.src(),
  );

  readonly logoSrc = computed(() => this.customSrc() || this.builtIn().light);

  /**
   * Dark-theme source for the current variant: the custom dark source, else
   * the built-in dark drawing — unless a custom light logo is set without a
   * dark partner (the kit never recolours a brand), then empty string.
   */
  readonly logoDarkSrc = computed(() => {
    const customDark = this.variant() === 'emblem' ? this.darkEmblemSrc() : this.darkSrc();
    if (customDark) {
      return customDark;
    }
    return this.customSrc() ? '' : this.builtIn().dark;
  });

  /**
   * Which sources are in the DOM. Without a dark source there is only the one
   * image. With one, an explicit `theme` renders that side alone; `auto`
   * renders BOTH and lets the stylesheet show the one matching the root theme
   * class — that way the swap follows the app theme (also when it is toggled
   * without `ThemeService`, e.g. Storybook), needs no JS, and is right on the
   * first paint.
   */
  readonly showLightSrc = computed(() => !this.logoDarkSrc() || this.theme() !== 'dark');
  readonly showDarkSrc = computed(() => !!this.logoDarkSrc() && this.theme() !== 'light');

  /** The built-in file's own size: the lockup 485 × 100, the emblem the size's px squared. */
  private readonly builtInSize = computed<IntrinsicSize>(() => {
    if (this.variant() === 'emblem') {
      const px = EMBLEM_PX[this.size()];
      return { width: px, height: px };
    }
    return LOCKUP_SIZE;
  });

  /** The consumer's pair for the current variant (a dark file shares its light partner's pair). */
  private readonly customSize = computed<IntrinsicSize>(() =>
    this.variant() === 'emblem'
      ? intrinsicPair(this.emblemSrcWidth(), this.emblemSrcHeight())
      : intrinsicPair(this.srcWidth(), this.srcHeight()),
  );

  /** `width`/`height` of the light `<img>`: follows the file it shows. */
  protected readonly lightSize = computed<IntrinsicSize>(() =>
    this.customSrc() ? this.customSize() : this.builtInSize(),
  );

  /** `width`/`height` of the dark `<img>`: follows the file it shows. */
  protected readonly darkSize = computed<IntrinsicSize>(() => {
    const customDark = this.variant() === 'emblem' ? this.darkEmblemSrc() : this.darkSrc();
    return customDark ? this.customSize() : this.builtInSize();
  });

  readonly logoClasses = computed(() => {
    const classes = [`size-${this.size()}`];
    if (this.clickable()) {
      classes.push('clickable');
    }
    return classes.join(' ');
  });
}
