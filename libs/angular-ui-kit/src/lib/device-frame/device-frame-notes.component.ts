import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Side of the frame the notes of `lc-device-frame-notes` sit on when there is room (`start` = left in LTR). */
export type DeviceFrameNotesSide = 'start' | 'end';

/**
 * One `lc-device-frame` with notes on its edge (since 3.55), such as example
 * notes beside the phone in a website hero.
 *
 * Use for a device frame with notes beside it; a frame without notes is `lc-device-frame`.
 *
 * Features:
 * - Where there is room, the notes column sits beside the frame and overlaps
 *   its side bezel (and a laptop's base overhang), never its screen: 2 px of
 *   bezel stay free. The column is centred on the frame and painted above it.
 * - Narrower than frame + notes − overlap (phone `sm` 452 px, `md` 498 px,
 *   `lg` 568 px; laptop `sm` 560 px, `md` 714 px, `lg` 864 px of host width
 *   by default), the notes stack below the frame at full width.
 * - CSS only (the host is an inline-size container and a wrapping flex row):
 *   no JavaScript, no resize observer, right in prerendered HTML.
 *   `lc-device-frame` itself is unchanged.
 * - Slots: the default slot takes the `lc-device-frame`, `[frame-notes]` the
 *   notes container, best a `ul role="list"` (with an `aria-label`) of `li` >
 *   `lc-note`. The kit resets its list style and stacks the items.
 * - The DOM order is frame, then notes, in both layouts; with `side="start"`
 *   the notes sit visually before the frame.
 * - Frame width, bezel and overhang per device and size follow
 *   `--lc-device-frame-width`, `--lc-device-frame-bezel` and
 *   `--lc-device-frame-overhang` when you set them on this element or an
 *   ancestor (not on the frame itself).
 * - CSS hooks: `--lc-device-frame-notes-width` (16rem, the notes column beside
 *   the frame), `--lc-device-frame-notes-overlap` (overhang + bezel − 2 px:
 *   phone 4 / 6 / 8 px, laptop 16 / 22 / 32 px; keep it below that) and
 * `--lc-device-frame-notes-gap` (`var(--lc-space-3)`, between the notes and
 *   between frame and stacked notes).
 *
 * @example
 * ```html
 * <lc-device-frame-notes>
 *   <lc-device-frame size="sm" notch>
 *     <lc-picture src="/shots/home.png" alt="Startseite" width="360" height="780" />
 *   </lc-device-frame>
 *   <ul frame-notes role="list" aria-label="Beispiele">
 *     <li><lc-note title="Kündigen bis 31. Januar" detail="Gewächshaus-Mietvertrag" example exampleLabel="Beispiel" /></li>
 *   </ul>
 * </lc-device-frame-notes>
 * ```
 */
@Component({
  selector: 'lc-device-frame-notes',
  standalone: true,
  templateUrl: './device-frame-notes.component.html',
  styleUrls: ['./device-frame-notes.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'lc-device-frame-notes',
    '[class.lc-device-frame-notes--start]': "side() === 'start'",
  },
})
export class DeviceFrameNotesComponent {
  /**
   * Side of the frame the notes sit on when there is room (`start` = left in
   * LTR, right in RTL). Stacked, they are always below the frame.
   * @default 'end'
   */
  readonly side = input<DeviceFrameNotesSide>('end');
}
