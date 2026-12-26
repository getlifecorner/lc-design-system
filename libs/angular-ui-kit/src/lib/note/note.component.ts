import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';

/** Element of the note's title when set: `h2`–`h6`, the same look at every level. */
export type NoteHeadingLevel = 2 | 3 | 4 | 5 | 6;

/**
 * An example note (since 3.55): a title, a detail line and an optional example
 * chip on a card with a hairline, e.g. the notes beside the phone in a website
 * hero ("Angebot gilt bis 31. Januar · Dachgarten Hof Nord").
 *
 * Use for a short title with a detail line and an example chip, on a card with a hairline; a card with header and actions is lc-card.
 *
 * Features:
 * - A plain block (`div`), so a page can put several in a `ul role="list"`
 *   (one `li` each). The title is a paragraph unless `headingLevel` is set.
 * - `example` shows a chip (`exampleLabel`, default `'Example'`, German
 *   `'Beispiel'`) above the title, read first.
 * - `slot="start"`: a picture before the title and the detail line (since 4.1):
 *   an image with `width` and `height`, `lc-icon-tile` or `lc-avatar`. It keeps
 *   its size, and the text wraps beside it. The example chip stays above this
 *   row, projected content below it. Give an image an empty `alt`, unless it
 *   says something the text doesn't.
 * - Follows the theme. On a band (`lc-hero`, a `.lc-band`) it returns to the
 * page's theme, as a card does (the `lc-surface` class).
 * - The host keeps no `title` attribute, so the `title` input shows no
 * browser tooltip.
 * - Beside an `lc-device-frame`, use `lc-device-frame-notes`
 *   (`@lifecorner/angular-ui-kit/device-frame`): the notes overlap the
 *   frame's bezel where there is room and stack below it on a phone.
 * - CSS hooks: `--lc-note-bg` (`var(--lc-surface)`) and
 * `--lc-note-radius` (`var(--lc-radius-card)`).
 *
 * @example
 * ```html
 * <ul role="list" aria-label="Beispiele">
 * <li><lc-note title="Angebot gilt bis 31. Januar" detail="Dachgarten Hof Nord" example exampleLabel="Beispiel" /></li>
 * </ul>
 * ```
 */
@Component({
  selector: 'lc-note',
  standalone: true,
  templateUrl: './note.component.html',
  styleUrls: ['./note.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // `title` is an input: a static `title="…"` would stay on the host as a
    // browser tooltip.
    '[attr.title]': 'null',
  },
})
export class NoteComponent {
  /**
   * The note's first line. A paragraph unless `headingLevel` is set. The host
   * keeps no `title` attribute (no tooltip).
   */
  readonly title = input.required<string>();

  /**
   * The second line. Content projected into the note follows it.
   * @default ''
   */
  readonly detail = input<string>('');

  /**
   * Shows the example chip (`exampleLabel`) above the title, read first.
   * @default false
   */
  readonly example = input(false, { transform: booleanAttribute });

  /**
   * Text of the example chip. German: `'Beispiel'`.
   * @default 'Example'
   */
  readonly exampleLabel = input<string>('Example');

  /**
   * Renders the title as `h2`–`h6` with the same look. Without it the title
   * is a paragraph and the note adds no heading.
   * @default undefined
   */
  readonly headingLevel = input<NoteHeadingLevel | undefined>(undefined);
}
