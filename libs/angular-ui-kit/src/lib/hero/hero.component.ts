import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  input,
  computed,
  viewChild,
} from '@angular/core';
import type { IconTileAccent } from '@lifecorner/angular-ui-kit/icon-tile';

/**
 * Band colour of `lc-hero`. `primary` and `aurora` are computed from the brand colour;
 * `aurora` adds two soft glows. The others are fixed hues. A set `accent` wins over it.
 */
export type HeroColor = 'primary' | 'neutral' | 'success' | 'info' | 'warning' | 'aurora';

export type HeroSize = 'sm' | 'md' | 'lg';
export type HeroVariant = 'default' | 'slim' | 'light';

/** Bottom edge of `lc-hero` (since 3.55): `straight`, or a `curve` into the next section. */
export type HeroEdge = 'straight' | 'curve';

/** Where the text of `lc-hero` stands (since 4.1): at the `start` edge or in the `center`. */
export type HeroAlign = 'start' | 'center';

/**
 * How the elements in `[hero-media]` of `lc-hero` stand (since 4.1): one below the other
 * in the `flow`, or as an `overlap` of two device frames.
 */
export type HeroMediaLayout = 'flow' | 'overlap';

/**
 * Width of the hero's content box.
 * - `full`: the content runs to the hero's own padding (default, as before 3.4)
 * - `lg` and `xl` (since 4.0): the content sits on the column of `lc-container`
 *   with the same size (1024 or 1280 px with its sides), centred, while the
 *   background stays full-bleed
 */
export type HeroContentWidth = 'full' | 'lg' | 'xl';

/** Heading level of `lc-hero`'s title (since 3.36): `h1`–`h6`, the same look at every level. */
export type HeroHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** Ids of the title and label, set by `focusTitle()` (module counter, only at the call). */
let nextHeroId = 0;

/**
 * Coloured band for the start of a page or a section: label, title, text and actions,
 * with an optional visual beside them.
 *
 * Use for the start band of a website or a section; the one figure band of an app page is lc-summary-band.
 *
 * - The band looks the same in both themes and is computed from its colour (`color`, or
 * `accent`), so its text reaches 4.5:1. It is dark with white text; `color="warning"` and
 * the accents 2 and 4 are a bright amber or orange with dark text, because a dark shade
 * of these is a brown. `variant="light"` is a pastel band with dark text.
 * - Everything on the band reads the band's colours (`.lc-band`): `variant="primary"`
 * is a white button, outline, ghost and link buttons are white, fields have white
 * lines; on a bright band the same parts are dark. `lc-card`, `lc-next-step-card` and
 * elements with the class `lc-surface` keep the page's colours.
 * - `[hero-media]`: a visual below the text on small screens and beside it from
 * 1024 px; with enlarged text only while the hero has 54rem for both (since 4.1).
 * `[hero-footer]`: stats, metadata or actions.
 * - `mediaLayout="overlap"` (since 4.1): a laptop and a phone (`lc-device-frame`, the
 * phone with `size="sm"`), each with `hero-media`, the phone over the laptop's corner.
 * - `align="center"`: the text in the middle and the visual below it at every width,
 * for the closing band of a page.
 * - `titleHighlight` (since 4.1): one part of the title in a second colour.
 * - `contentWidth="lg"`: a full-bleed band whose text lines up with the page column.
 * - `color="aurora"` with `showGrid` and `edge="curve"` for the start of a website. CSS
 * only, so prerendered HTML is right before JavaScript runs.
 * - Buttons in the body and in `[hero-footer]` break inside a word at 200 % text on a
 * phone (`--lc-button-overflow-wrap: anywhere`): give a row of actions `flex-wrap:
 * wrap`, or set `--lc-button-overflow-wrap: break-word` on it to opt out.
 * - With enlarged text it needs a place with a width: in a box that shrinks to its
 * content (`fit-content`) it is 224 px wide.
 * - CSS hooks: `--lc-hero-media-width` (23rem), `--lc-hero-edge-color` (the page's
 * sheet: set it to the next section's ground when that is another one),
 * `--lc-band-color` (your own colour for the band), `--lc-hero-title-font-size` (since
 * 4.1; the step of `size`): size of the title at every width, e.g. `clamp(1.75rem,
 * 4.2vw, 2.875rem)`. Set it on the hero, not on the page: it is inherited. Use a
 * `clamp()`; a fixed large size takes many lines on a phone.
 *
 * @example
 * ```html
 * <lc-hero label="MY APP" title="Welcome" color="primary" variant="slim">
 * <p>Description text</p>
 *   <div hero-footer>Status: Active</div>
 * </lc-hero>
 *
 * <lc-hero title="Everything in view" borderRadius="none" contentWidth="lg">
 * <p>Description text</p>
 *   <lc-card hero-media variant="outlined">…</lc-card>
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
    '[class]': "'lc-hero--' + color() + (accent() ? ' lc-hero--accent-' + accent() : '')",
    '[class.lc-band]': "variant() !== 'light'",
    '[class.lc-band--bright]': 'bright()',
    '[class.lc-theme-light]': "variant() === 'light'",
    '[class.lc-hero--fill]': 'fill()',
    // Since 3.55: `title` is an input, so a static `title="…"` stayed on the host
    // as a browser tooltip over the whole band.
    '[attr.title]': 'null',
  },
})
export class HeroComponent {
  /**
   * Small label above the title.
   * @default undefined
   */
  label = input<string | undefined>(undefined);

  /**
   * Main headline text. Since 3.55: the host keeps no `title` attribute, so a
   * static `title="…"` shows no browser tooltip over the band; the heading
   * holds the text.
   */
  title = input.required<string>();

  /**
   * The part of `title` in a second colour (since 4.1), e.g. `for the roof.` of
   * "More green for the roof.". If it isn't part of the title nothing is coloured;
   * if it occurs more than once, the last one is. Colour only: the heading stays one
   * text.
   * @default ''
   */
  titleHighlight = input<string>('');

  /**
   * Colour of the band. `primary` and `aurora` are computed from the brand colour,
   * `neutral` is a slate, and `warning` is a bright amber with dark text.
   * @default 'primary'
   */
  color = input<HeroColor>('primary');

  /**
   * The project's area colour of the band, 1 to 6 (since 4.0), as on
   * `lc-icon-tile`, `lc-tabs` and `lc-bar-list`; 0 is none. The band takes the
   * area colour and the icons inside it keep their contrast. The orange and the
   * amber (2 and 4) are bright bands with dark text. A set accent wins over
   * `color`; the glows of `color="aurora"` take it, too.
   * @default 0
   */
  accent = input<IconTileAccent>(0);

  /**
   * Band padding and type size: `sm` (the most compact), `md` (default) or `lg`
   * (the most generous). The curved edge (`edge`) reaches deeper with each step.
   * @default 'md'
   */
  size = input<HeroSize>('md');

  /**
   * Corner of the band: `none`, `sm` (badge corner), `md` (control corner) or
   * `lg` (card corner).
   * @default 'lg'
   */
  borderRadius = input<'none' | 'sm' | 'md' | 'lg'>('lg');

  /**
   * Visual variant.
   * - `default`: gradient in the band's colour with white text (dark text on
   *   `warning` and the accents 2 and 4)
   * - `slim`: compact banner with less padding and smaller type
   * - `light`: softer pastel gradient with dark text
   * @default 'default'
   */
  variant = input<HeroVariant>('default');

  /**
   * Width of the content box. `lg` and `xl` (since 4.0) keep the background
   * full-bleed and put the label, title, body, media and footer on the column of
   * `lc-container` with the same size. Use it for a full-width band
   * (`borderRadius="none"`) whose text should line up with the page content below;
   * `lc-header` and `lc-footer` have the same input.
   * @default 'full'
   */
  contentWidth = input<HeroContentWidth>('full');

  /**
   * Element of the title, so the hero fits the page's outline
   * (since 3.36). Only the element changes: size, weight, line height and
   * spacing are the same at every level, `size`, `variant` and breakpoint. Use
   * 2 under an `lc-page-header`, which holds the page's `h1`.
   * @default 1
   */
  headingLevel = input<HeroHeadingLevel>(1);

  /**
   * Fill the height the container gives the hero (since 3.37): in a grid or
   * flex row that stretches its items, the band ends at the row's bottom edge;
   * the content stays at the top and `[hero-footer]` sits at the bottom.
   * Without it the hero is as tall as its content.
   * @default false
   */
  fill = input(false, { transform: booleanAttribute });

  /**
   * Draws a decorative 56 px line grid over the aurora band (since 3.55,
   * `color="aurora"`, variant `default` or `slim`), behind the content and
   * faded away from the top-end glow. Ignored on other colours and on
   * `variant="light"`. Not in the accessibility tree, never a pointer target.
   * Below 640 px a slim hero with a `titleHighlight` has no lines (since 4.1): the
   * second colour of its small title needs the plain band.
   * @default false
   */
  showGrid = input(false, { transform: booleanAttribute });

  /**
   * Shape of the bottom edge (since 3.55). `curve`: the next surface rises into
   * the band as a wide arc, drawn in `--lc-hero-edge-color` (default
   * the page's sheet; set it to the next section's ground when that is
   * another one). The hero keeps its height and its content keeps its
   * padding: the arc is the bottom padding less 8 px (8–56 px by size and
   * width). Best with `borderRadius="none"`. Flat in forced colours. CSS only,
   * so prerendered HTML has it.
   * @default 'straight'
   */
  edge = input<HeroEdge>('straight');

  /**
   * Where the text stands (since 4.1): at the `start` edge, or `center`: label,
   * title, body (at most 48rem) and the rows in it stand in the middle, and
   * `[hero-media]` follows below the text at every width. A form in the body
   * keeps its width and stands in the middle, too; its labels stay at their
   * fields. A single field belongs in a `<form>` or `<fieldset>`: without one its
   * label stands 106 px (at 360 px) to 330 px (at 1280 px) from the field's start.
   * A paragraph with a `max-width` of its own needs `margin-inline: auto` from you.
   * @default 'start'
   */
  align = input<HeroAlign>('start');

  /**
   * How the elements in `[hero-media]` stand (since 4.1): `flow` one below the other;
   * `overlap` for exactly two, a laptop and then a phone, the phone over the laptop's
   * lower start corner. The laptop takes 90 % of the media's width, the phone 10rem, at
   * least 27 % and at most 36 %; `--lc-device-frame-width` on a frame sets its own.
   * To make the pair smaller, set `--lc-hero-media-width`: two frames with small widths
   * of their own (15rem and 6rem) stand apart, 253 px at 1280 px.
   * @default 'flow'
   */
  mediaLayout = input<HeroMediaLayout>('flow');

  /** The title around its highlighted part; `null` where nothing is highlighted. */
  protected readonly titleParts = computed(() => {
    const title = this.title();
    const part = this.titleHighlight();
    const at = part ? title.lastIndexOf(part) : -1;
    return at < 0 ? null : { before: title.slice(0, at), part, after: title.slice(at + part.length) };
  });

  /** A dark shade of an orange or an amber is a brown: these bands are bright, with dark text. */
  protected readonly bright = computed(() => {
    if (this.variant() === 'light') return false;
    const accent = this.accent();
    return accent ? accent === 2 || accent === 4 : this.color() === 'warning';
  });

  private readonly titleEl = viewChild<ElementRef<HTMLElement>>('titleEl');
  private readonly labelEl = viewChild<ElementRef<HTMLElement>>('labelEl');

  /**
   * Moves the focus to the title (since 3.36), e.g. after an action replaced the
   * stage and the button that was used is gone, so focus doesn't fall back to the
   * page (WCAG 2.4.3). Gives the title `tabindex="-1"` first: it stays out of the
   * Tab order. With a `label`, the title is named "label title" (`aria-labelledby`
   * on both, ids set at the call), so the label is read before it. Call it after
   * the new state has rendered, e.g. `afterNextRender(() =>
   * this.hero().focusTitle(), { injector })` with `hero =
   * viewChild.required(HeroComponent)`, as `lc-next-step-card.focusTitle()`.
   * Without a call nothing changes.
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
    // Since 3.55: only when set, so the default class string stays as before.
    if (this.showGrid()) classes.push('hero--grid');
    if (this.edge() === 'curve') classes.push('hero--edge-curve');
    if (this.align() === 'center') classes.push('hero--align-center');
    if (this.mediaLayout() === 'overlap') classes.push('hero--media-overlap');
    return classes.join(' ');
  });
}
