import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';

/** The device drawn around the media: `'phone'` (since 3.39) or `'laptop'` (since 3.40). */
export type DeviceFrameDevice = 'phone' | 'laptop' | 'browser';

/**
 * Width step of `lc-device-frame`: phone `sm` 200 px, `md` 248 px, `lg` 320 px
 * (since 3.39); laptop `sm` 320 px, `md` 480 px, `lg` 640 px (since 3.40).
 */
export type DeviceFrameSize = 'sm' | 'md' | 'lg';

/**
 * A phone bezel (since 3.39), a laptop (since 3.40) or a browser window (since 4.0) around projected media:
 * app screenshots on a website, a `<video>` of a flow, any element.
 *
 * Use for a screenshot in a device frame; with notes beside it, `lc-device-frame-notes`.
 *
 * Features:
 * - The host is the frame: dark glass in both themes (the grounds of the dark theme)
 *   inside a 1 px rim in `--lc-field-line`, which keeps the frame's edge
 *   at 3:1 or more against every page and surface in light and dark.
 * - The media fills the screen's width and keeps its own ratio (no crop, no
 *   stretch); the screen's concentric radius clips it. Give an `<img>` its
 *   `width`/`height` (or use `lc-picture`) and the box is reserved before it
 *   loads, also in prerendered HTML.
 * - `size` steps the width (never wider than the container); bezel and radius
 *   grow with it. `notch` draws a decorative camera pill in a deeper top bezel,
 *   never over the media.
 * - Not interactive: no role, no Tab stop, no name. Screen readers read only
 *   the projected media (the image's `alt`).
 * - CSS hooks (set them on the host or any ancestor):
 *   `--lc-device-frame-width` (the width of the size step),
 *   `--lc-device-frame-bezel` (the bezel including the rim; a bare `0` works),
 *   `--lc-device-frame-radius` (the screen gets the radius less the bezel),
 *   `--lc-device-frame-bezel-color` (`--lc-ground-0`),
 *   `--lc-device-frame-rim-color` (`--lc-field-line`; keep it at 3:1 to the page),
 *   `--lc-device-frame-notch-color` (`--lc-ground-line`),
 *   `--lc-device-frame-shadow` (none by default; `none` is the flat look),
 *   `--lc-device-frame-screen-bg` (`--lc-surface`, shows until the media has loaded).
 * - `device="laptop"` (since 3.40): a lid with the same rim, bezel and screen
 *   over a wider base with a hinge notch, drawn by the host's
 *   `::before`/`::after` (no extra DOM). More hooks: `--lc-device-frame-base-color`
 *   (`--lc-ground-line`), `--lc-device-frame-overhang` (the base's overhang per side)
 *   and `--lc-device-frame-base-height`; both lengths take a bare `0`.
 *   `notch` is phone only and ignored on a laptop.
 *
 * @example
 * ```html
 * <lc-device-frame notch>
 *   <lc-picture src="/shots/home-light.png" darkSrc="/shots/home-dark.png"
 *     alt="Startseite am Abend: Begrüßung und die Mitglieder" width="360" height="780" />
 * </lc-device-frame>
 * ```
 */
@Component({
  selector: 'lc-device-frame',
  standalone: true,
  templateUrl: './device-frame.component.html',
  styleUrls: ['./device-frame.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'lc-device-frame',
    '[class.lc-device-frame--phone]': "device() === 'phone'",
    '[class.lc-device-frame--laptop]': "device() === 'laptop'",
    '[class.lc-device-frame--browser]': "device() === 'browser'",
    '[class.lc-device-frame--sm]': "size() === 'sm'",
    '[class.lc-device-frame--md]': "size() === 'md'",
    '[class.lc-device-frame--lg]': "size() === 'lg'",
    '[class.lc-device-frame--notch]': "notch() && device() === 'phone'",
  },
})
export class DeviceFrameComponent {
  /**
   * The device drawn around the media. `'phone'`: a bezel with rounded corners.
   * `'browser'` (since 4.0): a light browser window with a window bar (three dots
   * and an address pill, see `address`) above the media, hairline and soft shadow.
   * `'laptop'` (since 3.40): a lid with bezel over a wider base with a hinge
   * notch; the media fills the screen the same way.
   * @default 'phone'
   */
  readonly device = input<DeviceFrameDevice>('phone');

  /**
   * Since 4.0: the address text in the browser's address pill (`device="browser"`).
   * Decorative: the window bar is hidden from assistive technology, so give the
   * page's own title or heading the meaning.
   * @default ''
   */
  readonly address = input<string>('');

  /**
   * Width step (never wider than the container). Phone: `sm` 200 px, `md`
   * 248 px, `lg` 320 px; the bezel (6 / 8 / 10 px) and the corner grow with it.
   * Laptop: `sm` 320 px, `md` 480 px, `lg` 640 px, the same bezels.
   * @default 'md'
   */
  readonly size = input<DeviceFrameSize>('md');

  /**
   * Draws a decorative camera pill in a deeper top bezel (three times the
   * bezel). It never covers the media and is hidden from assistive technology.
   * Phone only: ignored on `device="laptop"`.
   * @default false
   */
  readonly notch = input(false, { transform: booleanAttribute });
}
