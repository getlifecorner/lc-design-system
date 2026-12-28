import {
  ChangeDetectionStrategy,
  Component,
  input,
  computed,
} from '@angular/core';
import { AvatarColor, AvatarComponent, AvatarSize } from '@lifecorner/angular-ui-kit/avatar';

export interface AvatarGroupItem {
  /** Image source URL */
  src?: string;
  /** Alt text */
  alt?: string;
  /** Full name for initials fallback */
  name?: string;
  /** Background of the initials: `default` or a member colour `member-1` … `member-6` (see `lc-avatar`). */
  color?: AvatarColor;
  /**
   * Since 3.48: the item's identity colour (any CSS colour or `var()`), set as
   * `--lc-avatar-bg` on that avatar, so presence wears the tone of the person's
   * chip. Wins over `color`'s disc (as in `lc-avatar` since 3.45). Pick a pair with
   * `fg` at 4.5:1 or more.
   */
  bg?: string;
  /** Since 3.48: the initials' colour, set as `--lc-avatar-fg` on that avatar. */
  fg?: string;
}

/**
 * Avatar group component for displaying multiple user avatars.
 *
 * Use for several people overlapping, with a maximum and an overflow count
 * (`maxItems`); one person is `lc-avatar`.
 *
 * Features:
 * - Overlapping avatar display with configurable max visible count
 * - Overflow indicator showing remaining count
 * - One size for all avatars and the count (xs, xs-sm, sm, md, lg, lg-xl, xl)
 * - Automatic truncation after `maxItems`
 * - Member colours per item (`color`), later avatars on top
 * - `showRing`: each avatar gets a ring in the page colour instead of the surface
 * border; with `overlap="4px"` it makes a compact member row
 *
 * With enlarged text at least two faces stay in a line. Beside a text in one row, let
 * the text break (`min-width: 0; overflow-wrap: anywhere`): a single long word makes
 * the row wider than a phone of 320 px otherwise.
 *
 * @example
 * ```html
 * <lc-avatar-group [avatars]="users" [maxItems]="5" size="md" />
 * <lc-avatar-group
 *   [avatars]="[{ name: 'Marlene Lindqvist', color: 'member-1' }, { name: 'Ben Ito', color: 'member-2' }]"
 *   [showRing]="true"
 *   overlap="4px"
 * />
 * ```
 */
@Component({
  selector: 'lc-avatar-group',
  standalone: true,
  imports: [AvatarComponent],
  templateUrl: './avatar-group.component.html',
  styleUrls: ['./avatar-group.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // For the least width at enlarged text (4.2): how many circles there are, and how far they overlap.
  host: {
    '[style.--_n]': 'visibleAvatars().length + (overflowCount() > 0 ? 1 : 0)',
    '[style.--lc-avatar-group-overlap]': 'overlap() || null',
  },
})
export class AvatarGroupComponent {
  /**
   * List of avatars to show. At enlarged text (from 125 %) a group wider than its place
   * takes a second line (since 4.2). Beside a longer text it keeps at least two faces a line.
   */
  avatars = input.required<AvatarGroupItem[]>();

  /**
   * Avatar size: xs, sm, md, lg or xl, and between them xs-sm and lg-xl (since 4.1).
   * `--lc-avatar-size` and `--lc-avatar-font-size` (see `lc-avatar`) reach every
   * avatar of the group, its overlap and its count.
   * @default 'md'
   */
  size = input<AvatarSize>('md');

  /**
   * Maximum visible avatars before showing the overflow count.
   * @default 5
   */
  maxItems = input<number>(5);

  /**
   * Separate the avatars with a ring in the page colour
   * (`--lc-avatar-ring-color`, default `--lc-sheet`) instead of the
   * 2 px surface border. Later avatars sit on top.
   * @default false
   */
  showRing = input<boolean>(false);

  /**
   * How far each avatar overlaps the previous one, as a CSS length (e.g.
   * `4px`). Empty keeps the size's default (2–12 px),
   * which leaves the initials readable.
   * @default ''
   */
  overlap = input<string>('');

  protected visibleAvatars = computed(() => {
    const all = this.avatars();
    const limit = this.maxItems();
    return all.slice(0, limit);
  });

  protected overflowCount = computed(() => {
    const all = this.avatars();
    const limit = this.maxItems();
    return Math.max(0, all.length - limit);
  });

  protected groupClasses = computed(() => {
    const classes = ['avatar-group', `avatar-group--${this.size()}`];
    if (this.showRing()) classes.push('avatar-group--ring');
    return classes.join(' ');
  });
}
