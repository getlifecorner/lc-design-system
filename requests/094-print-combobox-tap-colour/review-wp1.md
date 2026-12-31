# Review 094, WP1: Print, selected text, tap

## Round 1 — 2027-01-01, commit `10afaf83`

Storybook `tmp/094/storybook-wp1`, contact sheets `tmp/094/sheets-wp1/`. Own prints, scripts and the trial of the rules below: `tmp/story-shots/094/review-wp1/` (Chromium, macOS renderer; `trial.css`, sheets `s1` to `s5.png`). Values that `build-wp1.md` has are not measured again.

| AC | Result | Evidence |
|---|---|---|
| 9 | pass | `ac9.png`: hero, summary band, dark footer and frame are white with a line, dark text, the logo for light grounds. `layout-app-shell--print` prints without header and navigation. Rules as in design §3.1 |
| 10 | pass | `ac10.png`: avatar, badge, button in all tones as an outline with the label in its tone; pagination and `emphasis` chip the same |
| 11 | pass | `ac10.png`: bars, tiles, Gantt bars and status dots with their colours. The same loss in more parts: R-1-2, R-1-3 |
| 12 | pass | `print.spec.ts` read; docs *On paper* at 360 and 1280 px complete and readable. Grows with R-1-1 to R-1-4 |
| 13 | pass | By `build-wp1.md`; no value contradicts the code |
| 14 | pass | Code as in design §3.2; values in `build-wp1.md` |
| 15, 16 | pass | `--lc-tap` on every part with roles of its own; docs section *Selected text and a tap* |

### The three deviations: agreed
1. **Docs snippet for a dark band** (`print-color-adjust`, `color-scheme: dark`, `--lc-surface`): shorter than mine, and every role inside follows (`snippet.png`: badges, bar, link, logo note). `design.md` §3.1 is corrected.
2. **`.lc-band` instead of `.lc-band.lc-band`, and the hover of the pagination:** yes. Order in the layer is enough.
3. **The changed assertions:** yes. Each pinned "a band keeps its colours on paper", which AC-9 ends.

### The four open points

| Point | Decision | Finding |
|---|---|---|
| 1 Blurred shadow | **Build now.** On `:root` alone it isn't enough: a theme part, a band, the frame and its surfaces declare the role again. Tried on dialog, menu and `lc-device-frame`: clean, and each keeps its hairline, so nothing floats without an edge | R-1-1 |
| 2 Small shapes | **Build now.** A checked box that prints empty is wrong information, not only a loss. A census of 496 stories found more of the same kind; all of them in one go | R-1-2, R-1-3 |
| 3 Avatar stack | **Build now.** White ground with `exact` costs no ink and covers the ring of the neighbour | R-1-4 |
| 4 Docs samples | **Build now.** Also whole sentences, not only code: *Colors* 12 words at 1.05:1, *Surfaces* 2 sentences and 4 words at 1.10:1. *Typography* and *Spacing* have none | R-1-5 |

### Findings

| ID | Severity | Where | Actual | What to build |
|---|---|---|---|---|
| R-1-1 | **should-fix** | `_foundation.scss`, print block at the end, after `on-paper` | Grey block of about a quarter of a page behind floating parts | Rule A. Pin in `print.spec.ts` that every selector which includes `roles.roles` is in it |
| R-1-2 | **should-fix** | 17 sheets, list B | State, tone or step is gone without graphics; white glyphs on nothing | `print-color-adjust: exact`, one line in the shape's own rule or in `@media print` (no effect on screens); rows in `SHAPES` |
| R-1-3 | **should-fix** | `slider`, `chat` | Slider: without graphics no track; **with** graphics the track is dark over its whole length at value 4 of 1 to 8 (also in 4.2.0: the transparent stop in macOS' renderer). Chat: the send button is a white arrow on nothing | Rules C and D |
| R-1-4 | **should-fix** | `avatar`, `avatar-group` | The ring of one avatar runs through the next (`zoom.png`); "+3" has no ring | Rule E; the assertion `background: none` in `print.spec.ts` changes with it (reason: this finding) |
| R-1-5 | **should-fix** (WCAG 1.4.3) | `.storybook/preview-head.html` | Storybook's light text colour in the light samples, 1.05 to 1.11:1 | Rule F. Tried: light at least 16.5:1, dark at least 10.1:1; the page around unchanged |
| R-1-6 | **should-fix** | `docs/colors.mdx`, changelog draft | They don't know R-1-1 to R-1-4 | *On paper*: a row "A shadow: left out, the line stays"; the row of the coloured shapes also names check box, radio, switch, slider, stepper, timeline and the icon tiles of card, alert and toast; "the send button of `lc-chat`" in the outline row; the avatar row stays. Changelog *Changed* (print) the same |

**A** (R-1-1), with the file's own placeholders:
```scss
:root, .lc-theme-light, .lc-theme-dark, .lc-band, #{$frame}, #{$surfaces} { --lc-shadow-float: 0 0 transparent; }
```
**B** (R-1-2) `exact` on: `.checkbox-box` · `.radio-circle` · `.lc-switch-track` · `.card__icon` · `.lc-next-step-card__icon` · `.lc-alert__icon` · `.lc-toast__icon` · `.lc-nc__item-tile` · `.lc-stepper__indicator`, `__connector`, `.lc-stepper__step::after` · `.timeline__dot` · `.lc-chat__dot` · `.lc-kanban__column-dot` · `.lc-log-viewer__level-dot`, `__live-dot` · `.color-picker__dot`, `__native` · `.lc-assignment__ring` · `.gallery__more` · `.slider__tick`. The property is inherited, so icons and thumbs inside come along.

**C to E** (R-1-3, R-1-4), all in `@media print`, each after the part's own rules and with at least their weight:
```scss
.slider__input {                                  // the whole range as a line, the value as a bar
  print-color-adjust: exact;
  background:
    linear-gradient(var(--lc-mark), var(--lc-mark)) var(--_start, left) / var(--fill-percent, 0%) 100% no-repeat,
    linear-gradient(var(--lc-mark), var(--lc-mark)) center / 100% 1px no-repeat;
  &:dir(rtl) { --_start: right; }
}
.lc-chat__send-btn { background: transparent; color: var(--lc-mark); border: 1px solid currentColor; }
.lc-avatar:not(:has(> .lc-avatar__image)) { background: var(--lc-surface); print-color-adjust: exact; }  // the rest as built
.avatar-group__overflow {
  background-color: var(--lc-surface); print-color-adjust: exact;
  outline: 1px solid var(--lc-field-line); outline-offset: -3px;                                       // just inside its white border
}
.avatar-group--ring .avatar-group__overflow { outline-offset: -1px; }
```
**F** (R-1-5):
```css
/* A sample of a theme keeps the text of that theme; Storybook colours paragraphs and code for its own dark page. */
#storybook-docs :is(.lc-theme-light, .lc-theme-dark) :is(p, li, :not(pre) > code) { color: var(--lc-ink); }
#storybook-docs :is(.lc-theme-light, .lc-theme-dark) :not(pre) > code { background: transparent; border-color: var(--lc-hairline); }
```

**Whose files:** all in WP1. Card, avatar-group, assignment and timeline belong to WP2, color-picker, log-viewer and stepper are open in WP3, gallery in WP4; it is one line or one block per file, away from their hunks. Join WP1 after a rebase, and tell the dispatcher if a hunk collides.

**Closed, nothing to build:** the grey block in `layout-hero--with-media` comes from a shadow in the story's own sample (`hero.stories.ts` line 415), and a change would alter the screens of five stories; soft grounds such as the "Example" chip of `lc-note` are left out as documented, their text is readable; the notch of `lc-device-frame`, the scrim of dialogs, the tooltip and the count of `lc-notification-center` say nothing that is lost.

**To check after the build** (samples, no sweep): prints without graphics of `form-checkbox--*`, `form-switch--*`, `navigation-stepper--default`, `form-slider--with-ticks` (also with graphics, and one in `dir="rtl"`), `data-display-avatar-group--default`, demo start page; screens by hash for the 19 components of B to E: all equal.

**Verdict:** changes requested (R-1-1 to R-1-6). AC-9 to AC-16 are approved and need no second look. Round 2 checks only the prints above and the docs page *Surfaces*.

## For the memory
- `tmp/093/pw.mjs` serves the build of 4.1.0 unless `SB_DIR` is set.
- A gradient with a `transparent` stop prints as a full bar in macOS' renderer; two opaque colours or a sized background print right.
- MDX wraps a text on lines of its own in `<p>`, and Storybook colours that paragraph: a sample's inherited colour doesn't reach it.
- An injected rule needs more weight than `[_ngcontent]`; a print that looks the same as before may only have lost the cascade (compare the sizes of the PDFs).

## Round 2 — 2027-01-01, commits `9b4f4da4` and `fce93150`

Looked at: the developer's sheets `tmp/094/sheets-wp1/r2-*.png`, the diff of the rules, and own prints of what the sheets leave open, from `tmp/094/storybook-wp1b` (`tmp/story-shots/094/review-wp1/r2/`, `sheet.png`; left without graphics, right with).

| Finding | Result | Evidence |
|---|---|---|
| R-1-1 | closed | `r2-start`, `r2-more`: no grey block, every floating part keeps its line |
| R-1-2 | closed | Check box (also read-only, disabled, partly), radio, stepper, icon tiles, timeline and dots are the same with and without graphics. Own prints: the switch that is off, disabled or in a card keeps its outline and its thumb |
| R-1-3 | closed | Slider with ticks, bar up to the thumb, from the right in `dir="rtl"`. Own prints: disabled, with help and in the error state (bar and line red) the same. Send button: arrow in a line |
| R-1-4 | closed | Each face covers the ring of the one before, "+2" has its own ring, also in `dir="rtl"` and in members' colours on the demo start page |
| R-1-5 | closed | *Surfaces*, 56 texts in the samples, at 1280 px light and dark and at 360 px: lowest 7.29:1; page around unchanged |
| R-1-6 | closed | *On paper* names the shadow, the shapes, the send button and the boxes to tick |

**Deviations, all three agreed:** (1) the square of the stop button (`r2-rest`, `chat--stop-active-de`): an empty box there would be my rule's fault. (2) `.lc-band--bright` in rule A: it declares the shadow again through `on-paper`, so the rule was incomplete without it. (3) The line in the tile's own rule in `lc-alert`: no effect on a screen. The two changed assertions are agreed too.

**`parts.tick-box` (`fce93150`): agreed, and already seen.** Printed `data-display-table--with-selection` with two rows selected: both ticks and the partly chosen box in the head are on paper without graphics, where only the tint of the row is left out. The task list is in `r2-rest`; `lc-select` has the same mixin and a pin. One place instead of two print blocks is better than what I asked for. No second look on the joined state is needed.

| ID | Severity | Where | Actual | Expected |
|---|---|---|---|---|
| R-1-7 | nit | Changelog draft in `build-wp1.md`, *Shapes that say something by their colour* | Names `lc-checkbox` to `lc-badge`, not the boxes `fce93150` adds | Add "the boxes to tick in `lc-table`, `lc-select` and `lc-markdown`", as *On paper* does. For whoever writes the changelog; no build |
| R-1-8 | nit (backlog) | Docs page *Surfaces* at 360 px | The table of the corners makes the page 67 px wider; the same in 4.2.0 | Tables of the docs pages scroll in a box of their own |

**Verdict: approved.** WP1 can be joined.
