import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  input,
  computed,
  viewChild,
} from '@angular/core';

/**
 * Band colour of `lc-hero`. `aurora` (3.55, G-OP1): radial teal glows over a
 * #0f3e47 → #082328 band, dark in both themes; with `variant="light"` a
 * pastel aurora. Every other colour is a 135° gradient from a dark to a
 * lighter shade.
 */
export type HeroColor =
  | 'primary'
  | 'secondary'
  | 'neutral'
  | 'success'
  | 'info'
  | 'warning'
  | 'accent-orange'
  | 'accent-purple'
  | 'accent-violet'
  | 'aurora';

export type HeroSize = 'sm' | 'md' | 'lg';
export type HeroVariant = 'default' | 'slim' | 'light';

/** Bottom edge of `lc-hero` (3.55, G-OP4): `straight`, or a `curve` into the next section. */
export type HeroEdge = 'straight' | 'curve';

/**
 * Width of the hero's content box.
 * - `full`: the content runs to the hero's own padding (default, as before 3.4)
 * - `lg`: from 1024 px the content sits on the `lc-container` `lg` page column
 *   (1024 px minus its 48 px sides, so at most 928 px), centred, while the
 *   background stays full-bleed
 */
export type HeroContentWidth = 'full' | 'lg';

/** Heading level of `lc-hero`'s title (3.36): `h1`–`h6`, the same look at every level. */
export type HeroHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** Ids of the title and label, set by `focusTitle()` (module counter, only at the call). */
let nextHeroId = 0;

/**
 * Hero component for prominent page headers with gradient backgrounds.
 *
 * Features:
 * - Color gradient variants (primary, secondary, success, warning, info, neutral, accent-orange, accent-purple, accent-violet, aurora)
 * - 3 visual variants: default (dark gradient), slim (compact banner), light (pastel gradient with dark text)
 * - Size options (sm, md, lg)
 * - Optional label text above the title
 * - Configurable border radius
 * - Content projection for body and footer sections
 * - Footer slot for metadata, stats, or CTAs
 * - Media slot (`[hero-media]`) for a visual: below the text on small screens,
 *   beside it from 1024 px
 * - 3.37: components in the default slot keep full opacity (no `opacity` on
 *   the slot), and badges in a hero take the light palette in both themes;
 *   `fill` takes the height of a stretching grid or flex row
 * - 3.38: label, title and body are white at full strength on every default
 *   band (4.58:1 or more); five bands are darker at their light end
 * - Content width `lg`: a full-bleed band whose text lines up with the page column
 * - `headingLevel` (3.36): the title as `h1`–`h6`, the same look at every level
 * - `focusTitle()` (3.36): moves focus to the title (`tabindex="-1"`, out of the
 *   Tab order) after an action replaced the stage (WCAG 2.4.3)
 * - 3.55 (website one-pager, G-OP1, G-OP4): `color="aurora"` with an optional
 *   56 px line `grid`, and `edge="curve"`: the next surface rises into the
 *   band as a wide arc (`--lc-hero-edge-color`, default
 *   `var(--color-background)`). CSS only, so prerendered HTML is right before
 *   JavaScript runs. The host keeps no `title` attribute (no browser tooltip).
 * - Buttons in the body and in `[hero-footer]` break inside a word instead of
 *   leaving the band at 200 % text on a phone (3.56): the hero sets
 *   `--lc-btn-overflow-wrap: anywhere` there. To opt out, set
 *   `--lc-btn-overflow-wrap: break-word` on your action row. A row that
 *   doesn't wrap and is too narrow for its labels now also lets a one-word
 *   button shrink with its neighbours at 100 % text; give action rows
 *   `flex-wrap: wrap`.
 * - Focus rings follow the surface a button sits on (3.59): on the band (body,
 *   `[hero-footer]`) every non-inverse variant gets the band's ink over a white
 *   gap; inside `[hero-media]`, `lc-card`, `lc-next-step-card` or an element
 *   marked `[hero-surface]` (your own card that paints its own surface) a
 *   two-tone ring (#111827 over white) that holds on any ground. Inverse
 *   variants keep their own ring. At rest nothing changes.
 * - Page-ink content on the band (3.59): outline, ghost and link buttons and
 *   the texts of `lc-input`, `lc-textarea`, `lc-select`, `lc-checkbox`,
 *   `lc-radio` and their groups (labels, legends, help, errors, counter, `*`)
 *   take the band's ink (white on the dark bands, neutral-800 on
 *   `variant="light"`; at least 4.58:1), as do checked boxes and radios and
 *   their focus rings; the fields and boxes the light palette, pressed buttons
 *   the light pressed look; not inside the surfaces above. `--lc-button-*`
 *   hooks still win. The `lc-select` panel and other controls (`lc-switch`,
 *   `lc-datepicker`, `lc-combobox` …) keep the page palette: give them a
 *   surface (`[hero-surface]`, `lc-card`) on a band.
 * - CSS hooks: `--lc-hero-media-width` (23rem), `--lc-hero-edge-color`
 *   (`var(--color-background)`: the surface below the hero; set it to the next
 *   section's background when that isn't the page's).
 *
 * @example
 * ```html
 * <lc-hero label="MY APP" title="Welcome" color="primary" variant="slim">
 *   <p>Description text</p>
 *   <div hero-footer>Status: Active</div>
 * </lc-hero>
 *
 * <lc-hero title="Everything in view" borderRadius="none" contentWidth="lg">
 *   <p>Description text</p>
 *   <lc-card hero-media variant="elevated">…</lc-card>
 * </lc-hero>
 * ```
 */
@Component({
  selector: 'lc-hero',
  standalone: true,
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.lc-hero--fill]': 'fill()',
    // 3.55 (request 076, D-13, owner 2026-12-07): `title` is an input, so a static
    // `title="…"` stayed on the host as a browser tooltip over the whole band.
    '[attr.title]': 'null',
  },
})
export class HeroComponent {
  /**
   * Small uppercase label displayed above the title.
   */
  label = input<string | undefined>(undefined);

  /**
   * Main headline text. 3.55: the host keeps no `title` attribute, so a
   * static `title="…"` shows no browser tooltip over the band; the heading
   * holds the text.
   */
  title = input.required<string>();

  /**
   * Color theme for the gradient background.
   * @default 'primary'
   */
  color = input<HeroColor>('primary');

  /**
   * Size variant controlling padding and font sizes.
   * @default 'md'
   */
  size = input<HeroSize>('md');

  /**
   * Border radius of the hero container.
   * @default 'lg'
   */
  borderRadius = input<'none' | 'sm' | 'md' | 'lg'>('lg');

  /**
   * Visual variant.
   * - `default`: dark gradient with white text
   * - `slim`: compact single-line banner
   * - `light`: softer pastel gradient with dark text
   * @default 'default'
   */
  variant = input<HeroVariant>('default');

  /**
   * Width of the content box. `lg` keeps the background full-bleed and, from
   * 1024 px, puts the label, title, body, media and footer on the 1024 px page
   * column (the `lc-container` `lg` content box), never closer to the edge than
   * the size padding. Use it for a full-width band (`borderRadius="none"`) whose
   * text should line up with the page content below.
   * @default 'full'
   */
  contentWidth = input<HeroContentWidth>('full');

  /**
   * Element of the title (`h1`–`h6`), so the hero fits the page's outline
   * (3.36, cockpit row 1). Only the element changes: size, weight, line height
   * and spacing are the same at every level, `size`, `variant` and breakpoint.
   * Use 2 under an `lc-page-header`, which holds the page's `h1`.
   * @default 1
   */
  headingLevel = input<HeroHeadingLevel>(1);

  /**
   * Fill the height the container gives the hero (3.37, cockpit row 1): in a
   * grid or flex row that stretches its items, the band ends at the row's
   * bottom edge; the content stays at the top and `[hero-footer]` sits at the
   * bottom. Without it the hero is as tall as its content.
   * @default false
   */
  fill = input(false, { transform: booleanAttribute });

  /**
   * Draws a decorative 56 px line grid over the aurora band (3.55, G-OP1:
   * `color="aurora"`, variant `default` or `slim`), behind the content and
   * faded away from the top-end glow. Ignored on other colours and on
   * `variant="light"`. Not in the accessibility tree, never a pointer target.
   * @default false
   */
  grid = input(false, { transform: booleanAttribute });

  /**
   * Shape of the bottom edge (3.55, G-OP4). `curve`: the next surface rises
   * into the band as a wide arc, drawn in `--lc-hero-edge-color` (default
   * `var(--color-background)`; set it to the next section's background when
   * that isn't the page's). The hero keeps its height and its content keeps
   * its padding: the arc is the bottom padding less 8 px (8–56 px by size and
   * width). Best with `borderRadius="none"`. Flat in forced colours. CSS only,
   * so prerendered HTML has it.
   * @default 'straight'
   */
  edge = input<HeroEdge>('straight');

  private readonly titleEl = viewChild<ElementRef<HTMLElement>>('titleEl');
  private readonly labelEl = viewChild<ElementRef<HTMLElement>>('labelEl');

  /**
   * Moves the focus to the title (3.36, monatsstand row 1), e.g. after an
   * action replaced the stage and the button that was used is gone, so focus
   * doesn't fall back to the page (WCAG 2.4.3). Gives the title
   * `tabindex="-1"` first: it stays out of the Tab order. With a `label`, the
   * title is named "label title" (`aria-labelledby` on both, ids set at the
   * call), so the label is read before it. Call it after the new state has
   * rendered, e.g. `afterNextRender(() => this.hero().focusTitle(), { injector })`
   * with `hero = viewChild.required(HeroComponent)`, as
   * `lc-next-step-card.focusTitle()`. Without a call nothing changes.
   */
  focusTitle(): void {
    const title = this.titleEl()?.nativeElement;
    if (!title) return;
    const label = this.labelEl()?.nativeElement;
    if (label) {
      title.id ||= `lc-hero-title-${++nextHeroId}`;
      label.id ||= `lc-hero-label-${++nextHeroId}`;
      title.setAttribute('aria-labelledby', `${label.id} ${title.id}`);
    } else {
      title.removeAttribute('aria-labelledby');
    }
    title.setAttribute('tabindex', '-1');
    title.focus();
  }

  protected heroClasses = computed(() => {
    const classes = [
      'hero',
      `hero--${this.color()}`,
      `hero--${this.size()}`,
      `hero--radius-${this.borderRadius()}`,
      `hero--${this.variant()}`,
      `hero--content-${this.contentWidth()}`,
    ];
    // 3.55 (D-5): only when set, so the default class string stays as before.
    if (this.grid()) classes.push('hero--grid');
    if (this.edge() === 'curve') classes.push('hero--edge-curve');
    return classes.join(' ');
  });
}
