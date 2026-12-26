import {
  ChangeDetectionStrategy,
  Component,
  input,
  computed,
} from '@angular/core';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_EXTERNAL_LINK } from '@lifecorner/angular-ui-kit/icons';

export interface FooterLink {
  /** Display label */
  label: string;
  /** URL or route */
  href: string;
  /**
   * Opens in a new tab (`target="_blank"`). Screen readers hear the
   * `externalLinkHint` after the label; `rel` defaults to
   * `noopener noreferrer`.
   */
  external?: boolean;
  /** Marks the page the visitor is on (`aria-current="page"`). */
  current?: boolean;
  /**
   * `rel` attribute, e.g. `me` for your own social profiles. Replaces the
   * `noopener noreferrer` default of external links.
   */
  rel?: string;
}

export interface FooterSection {
  /** Section heading */
  title: string;
  /** Links in this section */
  links: FooterLink[];
}

export type FooterVariant = 'default' | 'primary' | 'dark' | 'neutral';

/**
 * How the footer lays out its links (`layout`): a column per section with its
 * title, or the links of all sections in one wrapping row without titles.
 */
export type FooterLayout = 'columns' | 'row';

/** Width of `lc-footer`'s content (since 4.0): the footer's own, or the column of `lc-container` with this size. */
export type FooterContentWidth = 'full' | 'lg' | 'xl';

/** Heading level of the section titles (`headingLevel`). */
export type FooterHeadingLevel = 2 | 3 | 4 | 5 | 6;

/**
 * Footer component for the foot of a page: link groups in sections, a copyright
 * line, or one row of links as a legal footer.
 *
 * Use for the link sections and copyright line at the end of a website; the phone navigation of an app is lc-bottom-nav.
 *
 * Features:
 * - Multi-section navigation with link groups, inside a labelled `<nav>`
 *   (`navAriaLabel`)
 * - Section titles at a configurable heading level (`headingLevel`, default 4)
 * - Links: `current` page (`aria-current`), `rel`, `external` (new tab, with a
 *   text hint for screen readers — `externalLinkHint`); 44 px touch targets
 * - Copyright text display
 * - Compact single-row layout option (drops the sections)
 * - Row layout (`layout="row"`): the links in one wrapping row with the
 *   copyright, no section titles (a legal footer)
 * - Color variants (default, primary, dark, neutral)
 * - Optional top border
 * - The sides (since 4.1) are the edge of `lc-container` and `lc-header`, for the
 *   columns and the row, so the first link stands under the logo at every width.
 *   `--lc-content-padding-inline` on an ancestor moves all of them; in
 *   `lc-app-shell` the footer stands on the edge of the app's page. The compact
 *   footer is centred and keeps its own padding.
 * - CSS hook `--lc-footer-bg` (since 4.1), on the footer or any ancestor: the
 *   ground in every variant, a colour or a gradient. The text keeps the
 *   variant's colour, so take `primary` or `dark` on a dark ground, and
 *   `default` or `neutral` on a light ground that follows the theme.
 *
 * @example
 * ```html
 * <lc-footer [sections]="navSections" copyright="© 2026 Company" />
 * ```
 */
@Component({
  selector: 'lc-footer',
  standalone: true,
  imports: [IconComponent],
  viewProviders: [ɵprovideKitIcons([ICON_EXTERNAL_LINK])],
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  /**
   * Footer navigation sections
   * @default []
   */
  sections = input<FooterSection[]>([]);

  /**
   * Copyright text
   * @default undefined
   */
  copyright = input<string>();

  /**
   * Whether to show a top border
   * @default true
   */
  showBorder = input<boolean>(true);

  /**
   * Compact layout (single row): drops the `sections` and centres the bottom
   * line. Does not apply to `layout="row"`.
   * @default false
   */
  compact = input<boolean>(false);

  /**
   * How the links are laid out. `'columns'`: a column per section with its
   * title (as before). `'row'`: the links of all sections in one wrapping
   * row, without titles; the `<nav>` keeps `navAriaLabel`; the copyright
   * sits at the end of the row from 768 px and below the links on narrower
   * screens. `compact` does not apply to `'row'`.
   * @default 'columns'
   */
  layout = input<FooterLayout>('columns');

  /**
   * Width of the content (since 4.0). `lg` and `xl` put the links and the copyright on
   * the column of `lc-container` with the same size; the ground stays as wide as the
   * window. `lc-header` and `lc-hero` have the same input.
   * @default 'full'
   */
  readonly contentWidth = input<FooterContentWidth>('full');

  /**
   * Colour of the footer: `default`, `primary` (the brand band), `dark` (a dark
   * ground) or `neutral` (the sunken ground). `--lc-footer-bg` (since 4.1) gives
   * each of them a ground of your own; the text keeps the variant's colour.
   * @default 'default'
   */
  variant = input<FooterVariant>('default');

  /**
   * Heading level of the section titles. Pick the level that continues the
   * page's outline (a page with `h1` + `h2` sections usually wants `2`).
   *
   * @default 4
   */
  headingLevel = input<FooterHeadingLevel>(4);

  /**
   * Accessible name of the `<nav>` around the sections.
   * @default 'Footer'
   */
  navAriaLabel = input<string>('Footer');

  /**
   * Visually hidden text read after the label of an `external` link.
   * @default '(opens in a new tab)'
   */
  externalLinkHint = input<string>('(opens in a new tab)');

  protected footerClasses = computed(() => {
    const classes = ['footer', `footer--${this.variant()}`];
    // The coloured grounds are bands: links, lines and focus rings take their roles.
    if (this.variant() === 'primary' || this.variant() === 'dark') classes.push('lc-band');
    if (this.showBorder()) classes.push('footer--bordered');
    if (this.layout() === 'row') classes.push('footer--row');
    else if (this.compact()) classes.push('footer--compact');
    if (this.contentWidth() !== 'full') classes.push(`footer--content-${this.contentWidth()}`);
    return classes.join(' ');
  });

  /** The links of all sections in order, for `layout="row"`. */
  protected rowLinks = computed(() => this.sections().flatMap((section) => section.links));

  /** `rel` of a link: its own value, else `noopener noreferrer` for external links. */
  protected linkRel(link: FooterLink): string | null {
    return link.rel ?? (link.external ? 'noopener noreferrer' : null);
  }

  protected currentYear = new Date().getFullYear();
}
