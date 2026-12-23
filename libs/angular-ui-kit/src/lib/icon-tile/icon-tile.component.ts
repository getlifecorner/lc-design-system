import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';

/** Size of `lc-icon-tile`: `'md'` (38 px, a card or a list row) or `'sm'` (26 px, a table row). */
export type IconTileSize = 'sm' | 'md';

/** Area colour of `lc-icon-tile`: 1 to 6 as on navigation items and tabs, 0 is neutral. */
export type IconTileAccent = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Icon tile (since 4.0): an icon on a small square in an area colour, in front
 * of the name of a category, a list row or a table group.
 *
 * The colour is one of the project's six area colours, the same number as on the
 * navigation item it belongs to. The tile is decorative and hidden from
 * assistive technology: always write the name beside it, colour and icon alone
 * say nothing.
 *
 * @example
 * ```html
 * <lc-icon-tile name="folder" [accent]="2" /> Projects
 * ```
 */
@Component({
  selector: 'lc-icon-tile',
  standalone: true,
  imports: [IconComponent],
  template: `<lc-icon [name]="name()" [size]="size() === 'sm' ? 'xs' : 'sm'" [decorative]="true" />`,
  styleUrl: './icon-tile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'lc-icon-tile',
    'aria-hidden': 'true',
    '[class.lc-icon-tile--sm]': "size() === 'sm'",
    '[attr.data-accent]': 'accent()',
  },
})
export class IconTileComponent {
  /** Name of the icon (as on `lc-icon`). */
  readonly name = input.required<string>();

  /**
   * Area colour, 1 to 6; 0 is neutral.
   * @default 0
   */
  readonly accent = input<IconTileAccent>(0);

  /**
   * `md` (38 px) for cards and list rows, `sm` (26 px) for table rows.
   * @default 'md'
   */
  readonly size = input<IconTileSize>('md');
}
