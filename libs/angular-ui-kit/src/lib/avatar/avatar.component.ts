import { Component, ChangeDetectionStrategy, input, computed, linkedSignal } from '@angular/core';

/**
 * Size of an avatar, 24 to 64 px (1.5 … 4 rem). `xs-sm` (28 px, 1.75 rem) and
 * `lg-xl` (56 px, 3.5 rem) lie between the sizes in their names (since 4.1).
 */
export type AvatarSize = 'xs' | 'xs-sm' | 'sm' | 'md' | 'lg' | 'lg-xl' | 'xl';
export type AvatarStatus = 'online' | 'offline' | 'away' | 'busy';

/**
 * Since 3.59: the status words that follow the name in the avatar's accessible
 * name („David Park, online“).
 */
export type AvatarStatusLabels = Record<AvatarStatus, string>;

/** English status words of `lc-avatar`; pass `statusLabels` for another language. */
export const DEFAULT_AVATAR_STATUS_LABELS: Readonly<AvatarStatusLabels> = {
  online: 'online',
  offline: 'offline',
  away: 'away',
  busy: 'busy',
};

/**
 * How the browser loads the image (since 3.11.2).
 * - `eager`: no attribute, the browser default.
 * - `lazy`: `loading="lazy"`, for an avatar below the fold.
 */
export type AvatarLoading = 'eager' | 'lazy';

/** The box of each size in px at 100 % text, written as the `<img>` `width`/`height`. */
const AVATAR_PX: Readonly<Record<AvatarSize, number>> = { xs: 24, 'xs-sm': 28, sm: 32, md: 40, lg: 48, 'lg-xl': 56, xl: 64 };

/**
 * Background of the initials. `default` is the neutral kit avatar; `member-1`
 * … `member-6` are the member colours (`--lc-member-1` … `-6`: teal, rust,
 * violet, sage, berry, slate) with white initials, each at least 4.5:1.
 * Assign them per person in a stable order (e.g. join order) and always show
 * the name or initials beside the colour — colour is never the only cue.
 */
export type AvatarColor =
  | 'default'
  | 'member-1'
  | 'member-2'
  | 'member-3'
  | 'member-4'
  | 'member-5'
  | 'member-6';

/**
 * What `lc-avatar` shows with no image and no name (since 3.15).
 * - `initials`: "?"
 * - `person`: a person symbol on a neutral disc (`--lc-hairline`, glyph
 * `--lc-ink-2`; `color` is ignored while it shows)
 */
export type AvatarFallback = 'initials' | 'person';

/** Since 3.48: a round avatar (a person) or a rounded square (a thing). */
export type AvatarShape = 'circle' | 'square';

/** The six member colours in their order (`AvatarColor` without `default`). */
export const AVATAR_MEMBER_COLORS: readonly AvatarColor[] = [
  'member-1',
  'member-2',
  'member-3',
  'member-4',
  'member-5',
  'member-6',
];

/**
 * The kit's initials rule (since 3.45), used by `lc-avatar`, `lc-avatar-group`
 * and `lc-header`: the first letter of the first and of the last
 * whitespace-separated word, upper case (`'Lena Maria Brandt'` → `'LB'`); one
 * word → its first letter (`'Admin'` → `'A'`); empty or only spaces → `'?'`.
 * Use it wherever the app shows initials next to the kit's, so they match.
 */
export function avatarInitials(name: string | undefined): string {
  if (!name || name.trim() === '') {
    return '?';
  }

  const parts = name
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0);

  if (parts.length === 0) {
    return '?';
  }

  if (parts.length === 1) {
    return parts[0]?.[0]?.toUpperCase() ?? '?';
  }

  // First and last name initials
  const firstInitial = parts[0]?.[0];
  const lastInitial = parts[parts.length - 1]?.[0];

  if (firstInitial && lastInitial) {
    return (firstInitial + lastInitial).toUpperCase();
  }
  return '?';
}

/**
 * Avatar component for a person's photo or initials, round or square.
 *
 * Use for one person (a photo or initials); a category or an area is
 * `lc-icon-tile`, several people overlapping are `lc-avatar-group`.
 *
 * Features:
 * - Image display with fallback to initials
 * - Auto-generated initials from user name
 * - Status indicator (online, offline, busy, away)
 * - Seven sizes from 24 to 64 px (xs, xs-sm, sm, md, lg, lg-xl, xl), or a box and
 *   text size of your own (`--lc-avatar-size`, `--lc-avatar-font-size`)
 * - Member colours (`color`: `member-1` … `member-6`) with white initials
 * - `showRing`: a gap in the page colour around the avatar, for stacks and for
 *   avatars on images or tints
 * - Accessible with alt text support
 * - `fallback="person"`: a person symbol on a neutral disc instead of "?" when
 *   there is no name (since 3.15)
 *
 * @example
 * ```html
 * <lc-avatar src="https://example.com/avatar.jpg" alt="Marlene Lindqvist" />
 * <lc-avatar name="Marlene Lindqvist" status="online" size="lg" />
 * <lc-avatar name="Ben Ito" color="member-2" [showRing]="true" />
 * ```
 */
@Component({
  selector: 'lc-avatar',
  standalone: true,
  imports: [],
  templateUrl: './avatar.component.html',
  styleUrl: './avatar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarComponent {
  /**
   * Image source URL
   * @default undefined
   */
  src = input<string>();

  /**
   * Alt text for the image
   * @default undefined
   */
  alt = input<string>();

  /**
   * Full name for generating initials
   * @default undefined
   */
  name = input<string>();

  /**
   * Size of the avatar: xs 24, sm 32, md 40, lg 48, xl 64 px (1.5 … 4 rem), and
   * between them xs-sm 28 and lg-xl 56 px (since 4.1).
   * The `<img>` carries the size's px as `width`/`height`; CSS sizes the box,
   * so at 200 % text the box grows and the attributes only give the 1:1 ratio.
   *
   * `--lc-avatar-size` and `--lc-avatar-font-size` give a box and text size of
   * your own, e.g. `32px` and `12px` that don't grow with the text (since 4.1).
   * Set both, on the avatar or on its row, not on the page: they are inherited.
   * Dot, corner, person, group overlap and counter follow; `size` then only sets
   * their proportions.
   * @default 'md'
   */
  size = input<AvatarSize>('md');

  /**
   * How the browser loads the image. `lazy`: for an avatar below the fold;
   * writes `loading="lazy"`. `eager` writes no attribute. The initials still
   * replace an image that fails.
   * @default 'eager'
   */
  loading = input<AvatarLoading>('eager');

  /**
   * Status indicator. Shown as a dot with its own shape: online solid, away
   * crescent, busy bar, offline hollow. Since 3.59: the status word follows the
   * name in the accessible name („David Park, online“; words from
   * `statusLabels`). With `decorative`, put the status into the control's own
   * name.
   * @default undefined
   */
  status = input<AvatarStatus>();

  /**
   * Since 3.59: the status words that follow the name in the avatar's
   * accessible name („David Park, online“), over the English defaults
   * (`DEFAULT_AVATAR_STATUS_LABELS`: online, offline, away, busy). German: `{
   * online: 'online', offline: 'offline', away: 'abwesend', busy: 'beschäftigt'
   * }`. Only read with a `status`. A status left out, or given as `undefined`,
   * `''` or only spaces, keeps its English word.
   * @default {}
   */
  statusLabels = input<Partial<AvatarStatusLabels>>({});

  /**
   * Background of the initials: `default` (neutral) or a member colour
   * `member-1` … `member-6` with white initials. For an app's own identity
   * colours (since 3.45) set `--lc-avatar-bg` and `--lc-avatar-fg` on the
   * avatar or an ancestor; they replace the disc and initials colour of any
   * `color` (not of the `person` fallback). Defaults: neutral
   * `--lc-hairline` / `--lc-ink`, member
   * `--lc-member-N` / `--lc-on-member`. Pick a pair at 4.5:1 or more.
   * @default 'default'
   */
  color = input<AvatarColor>('default');

  /**
   * Draw a ring in the page colour around the avatar (3 px; 2 px up to size
   * `sm`), so stacked or overlapping avatars stay apart. The ring colour is
   * `--lc-avatar-ring-color` (default `--lc-sheet`); set it to the
   * surface the avatar sits on.
   *
   * @default false
   */
  showRing = input<boolean>(false);

  /**
   * Hide the avatar from assistive technology (no `img` role, no label), for
   * avatars inside a control that has its own accessible name — e.g. a menu
   * button labelled "Menu for Ben Ito".
   *
   * @default false
   */
  decorative = input<boolean>(false);

  /**
   * What shows with no image and no name: `'initials'` shows "?"; `'person'`
   * shows a person symbol on a neutral disc (`color` is ignored while it
   * shows). With a `name`, both show the initials. The accessible name stays
   * `alt`, then `name`, then "Avatar".
   * @default 'initials'
   */
  fallback = input<AvatarFallback>('initials');

  /**
   * Since 3.48: `'square'` draws a rounded square (radius
   * `--lc-avatar-square-radius`, default `25%`: 6 px at xs, 16 px at xl), for
   * a thing (a ticket, a CI) beside round person avatars; the image, the ring
   * and the person glyph's box follow it. Colours are unchanged.
   * @default 'circle'
   */
  shape = input<AvatarShape>('circle');

  /**
   * Since 3.50: letters shown instead of the name's initials, e.g. `'IN'` for
   * an incident or `'CRM'` on a square avatar; at most 3 characters (more are
   * cut), 3 at 0.75 em so they fit every size. The accessible name stays `alt`,
   * then `name`, then "Avatar". `''`: the initials of `name` as before.
   * @default ''
   */
  letters = input<string>('');

  /**
   * Computed initials from name
   */
  initials = computed(() => avatarInitials(this.name()));

  /** `letters` (trimmed, at most 3 characters), else the name's initials. */
  protected readonly shownLetters = computed(() => {
    const letters = this.letters()?.trim() ?? '';
    return letters ? Array.from(letters).slice(0, 3).join('') : this.initials();
  });

  /** Three letters take a smaller size (0.75 em) to fit the disc. */
  protected readonly threeLetters = computed(() => Array.from(this.shownLetters()).length === 3);

  /** The person symbol: `fallback="person"`, no image (or a broken one), no name and no `letters`. */
  protected readonly showPerson = computed(
    () => this.fallback() === 'person' && !this.showImage() && !this.name()?.trim() && !this.letters()?.trim(),
  );

  /**
   * Computed CSS classes for the avatar
   */
  avatarClasses = computed(() => {
    const classes = ['lc-avatar'];

    classes.push(`lc-avatar--${this.size()}`);

    if (this.status()) {
      classes.push('lc-avatar--with-status');
    }

    if (this.showPerson()) {
      classes.push('lc-avatar--person');
    } else if (this.color() !== 'default') {
      classes.push('lc-avatar--member', `lc-avatar--${this.color()}`);
    }

    if (this.showRing()) {
      classes.push('lc-avatar--ring');
    }

    if (this.shape() === 'square') {
      classes.push('lc-avatar--square');
    }

    return classes.join(' ');
  });

  /**
   * Get aria-label for accessibility
   */
  ariaLabel = computed(() => {
    return this.alt() || this.name() || 'Avatar';
  });

  /**
   * The box's accessible name: `ariaLabel()`, then the status word after a
   * comma when there is a `status` (the dot is hidden).
   */
  protected readonly accessibleName = computed(() => {
    const status = this.status();
    if (!status) {
      return this.ariaLabel();
    }
    // A missing or blank word keeps the English default.
    const given = this.statusLabels()?.[status];
    const word = typeof given === 'string' && given.trim() !== '' ? given : DEFAULT_AVATAR_STATUS_LABELS[status];
    return `${this.ariaLabel()}, ${word}`;
  });

  /** The size's px, written as the `<img>` `width` and `height`. */
  protected readonly imagePx = computed(() => AVATAR_PX[this.size()]);

  /**
   * Check if image should be displayed
   */
  showImage = computed(() => {
    return this.src() && !this.imageError();
  });

  /**
   * Track if image failed to load. Resets whenever `src` changes so a new
   * image gets a fresh attempt instead of staying stuck on the initials.
   */
  protected imageError = linkedSignal<string | undefined, boolean>({
    source: this.src,
    computation: () => false,
  });

  /**
   * Handle image load error
   */
  onImageError(): void {
    this.imageError.set(true);
  }
}
