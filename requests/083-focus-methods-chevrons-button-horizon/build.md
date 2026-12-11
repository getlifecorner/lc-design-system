# Build 083: focus methods, chevrons, switch side, flush height, term lines, full width on mobile, horizon ring, band controls

- **Branch:** `feat/3.60-focus-methods-chevrons-button-horizon`
- **Commit:** the one `feat(hero): request 083 — …` commit on the branch (r2 gates on `eeef40c`, r1 on `bcd9734`, see Gates)

## Files changed

| Item | Files (`libs/angular-ui-kit/src/…`) |
|---|---|
| B1 band ink (D-1…D-3) | `lib/hero/hero.component.scss` (rules 6/8, 9, new 13, FC), `styles/_theme-light.scss` (field list + `.lc-panel-on-band`), new `lib/internal/overlay/on-band.ts` (+ index), select/combobox/datepicker `.ts/.html` (`lc-panel-on-band` on 4 panels) |
| B2 card head | `lib/card/card.component.scss` (2 rules, `.card-header-wrap.card-collapsible`) |
| B3 switch | `lib/switch/switch.component.scss` (`row`, `--_lc-switch-dir` for RTL, forced-colours block) |
| B4–B6 focus | `timeline.component.{ts,scss}` `focusItem()`, `page-header.component.{ts,html,scss}` `focusTitle()`, `card.component.ts` `focusTitle()` on an untitled clickable card |
| B7 list | `list.component.{ts,html,scss}` `reserveChevron` |
| B8, B10 button | `button.component.{ts,html,scss}`, `button-link.component.ts` (`ButtonFullWidth`, hook `--lc-btn-flush-min-height`) |
| B9 dl | `description-list.component.{ts,html,scss}` `termLines` |
| B11 horizon | `styles/_horizon.scss` (+ 47 px), `docs/horizon.stories.ts` text |
| AC-3 | 14 story files + `docs/density.stories.ts` tokenised; 14 kept with a `user-supplied colour` comment (logo, provider-button, alert, hero media) |
| Stories (§8) | hero, card (2), switch, timeline, page-header, list, button (2), description-list; argTypes `fullWidth`, `reserveChevron`, `labelPosition` |
| Specs | 8 new (`timeline.focus-item`, `page-header.focus-title`, `switch.label-side`, `list.reserve-chevron`, `button.full-width-mobile`, `description-list.term-lines`, `hero.band-controls`, `on-band`), extended `card.focus-title`, `card.header-wrap` |
| Docs / compat | `README.md` (lib) component rows; `tools/compat/template` new `probe-360.ts` + `home.{ts,html}`; 4 `EXPECT_IN_HTML` rows |

## Acceptance criteria

| AC | Covered by |
|---|---|
| 1 | `hero.band-controls.spec`, `hero.band-ink.spec`; measured `controls-on-the-band` 360/1280 L/D: band texts take the ink (`#fff` aurora, `rgb(31,41,55)` pastel; contrast values as 082's band ink, not re-measured), switch track `inset 0 0 0 1px` ink, switch focus ring ink (FC: `Highlight`); select, combobox (+ empty state), datepicker panels `lc-panel-on-band`, bg `#fff` in dark, every text ≥ 5.77:1 |
| 2 | spec (band vs card reach, FC block); compare: select, datepicker, combobox, number-input, search-input stories identical |
| 3 | `tmp/083/build/rawcolours.mjs`: raw 0, allowed 14 (each with the comment) |
| 4–5 | `card.header-wrap.spec`; measured 360/390/1280: chevron centre = action centre, chevron right = head right on all 3 cards, head 45–86 px; `header-action-wrap` identical |
| 6 | `switch.label-side.spec`; measured: right → label after track, left → before, RTL mirrored, thumb inside the track (12 of 12); FC: track border `CanvasText`, checked `Highlight` / `HighlightText` |
| 7–8, 13 | `timeline.focus-item.spec` (20); play: `H3` „Regel pausiert“ `tabindex=-1` focused (360/1280 L/D); manifest has `focusItem` |
| 9–10 | `page-header.focus-title.spec`; play: `H1` „Kosten“ focused |
| 11–12 | `card.focus-title.spec` (3.60 describe); play: card 2 `role=button` „Verträge: 3 von 5, Beleg öffnen“ focused |
| 14–15 | `list.reserve-chevron.spec`; measured amounts Δ 0 (both lists, 360/1280 L/D); list baselines identical |
| 16–17 | `button.flush.spec` (+ r2: the sm/md/lg equal-height values derived from the size tokens, the story's 3 rows); measured *Flush Link Height* 360/1280: row 1 button 35.5 / link 44, row 2 (`calc(2.09375rem + 2px)`) 35.5 = 35.5, row 3 (`0`) 35.5 / 33.5; at a 32 px root 69 = 69 (88, 67) (`tmp/083/r2/flush.log`) |
| 18–20 | `description-list.term-lines.spec` (15); measured 360/1024/1280: `scrollWidth − clientWidth` 0, 12 px, `rgb(92,102,114)` light / `rgb(147,164,173)` dark; dl baselines identical |
| 21–22 | `button.full-width-mobile.spec`; measured width/container: 328/328 (360), 448/448 (480), natural 199/198/221 at 481 and 1280 |
| 23–24 | measured ring top (sky height − r − 46) on 5 horizon stories × 360/1024/1280/1920: min 1 (`desktop` 360, `with-figure`), others 88.7–268.41 |
| 25–26 | axe 0 violations on all 10 new stories (40 shots, `tmp/083/gates/axe{1,2}.log`); compat probe-360 + 4 rows (button class + media rule, dl term line in the `dt`, reserved chevron + rule, card wrap + chevron rule) |

## Review round 1 fixes (r2)

| # | Fix |
|---|---|
| F-1 | Hook docs (both `flush` JSDocs, SCSS comment, story argType + text, changelog) name `0` (33.5, 2 px below a bordered button) and the equal-height values sm `calc(2.09375rem + 2px)`, md `calc(2.5rem + 2px)`, lg `calc(2.90625rem + 2px)`; story 3 rows (default, calc, `0`); 3 + 1 new `button.flush.spec` tests |
| F-2 | `SwitchComponent.labelPosition` JSDoc as design §2, `@default 'right'`; pinned in `switch.label-side.spec`; manifest shows it |
| F-3 | Cause (instrumented play, `tmp/083/r2/time-dbg2.log`): when the play pressed ArrowDown, the canvas' 16 px *padded* layout was not applied in 3 of 4 loads (body padding computed 0 although `sb-main-padded sb-show-main` were set, story root at 0,0). The time origin (field ± 8 px) then started at x −8, so the CDK's first position (start, below) left the viewport and the 4th (end, below) fitted; the overlay doesn't follow its origin without scroll or resize, so after the padding arrived the list sat 16 px up and left: x 64 y 71, over the field's edge and the helper. A user gets the end alignment only with the field within 8 px of the viewport's start edge, and then still below the field; the overlap needs a layout shift while the list is open (true of every CDK overlay). So the component stays; the story uses `layout: 'fullscreen'` with its own 1 rem padding. Measured 3 runs × 360/1280 × L/D: list x 16 y 87 (field bottom 83) 12/12, identical hashes per shot, = the good r1 shot |
| F-4 | `controls-on-the-band`: `placeholder="Datum wählen"`; diff vs r1 only the placeholder (103 × 14 px) |

## Gates

**Round 2:** Jest, lint, lib build, test:tools and Storybook on commit `eeef40c` (skip while `git diff --quiet eeef40c -- libs tools` holds); compat not rerun: no change to what renders on the server (JSDoc, story files, an SCSS comment).

| Gate (r2) | Result |
|---|---|
| test | 448 suites, 8378 passed, 8 skipped (r1 8373 + 5 new: 3 equal-height values, story rows, switch JSDoc), one full run, no SIGSEGV |
| lint | 0 errors, 159 warnings (baseline 159) |
| build | green |
| test:tools | 23 / 23 |
| build-storybook | green, no preview error |
| Shots `tmp/story-shots/083/r2/` | flush, hero *Controls on the Band*, time-de × 360/1280 × L/D, `--axe` 12 shots 0 violations; vs `new/`: hero placeholder only, flush rows 2–3 (expected) |

**Round 1:** all gates ran on commit `bcd973455a50b4fa762dcb7e522ebdfeac606f97` (Jest, lint and Storybook on `878c0b7`, whose `libs` are identical; the lib build ran on the same lib source before a story-text edit). Later agents skip a gate while `git diff --quiet bcd9734 -- libs tools` holds. Logs: `tmp/083/gates/`. **test** 448 suites, 8373 passed, 8 skipped (full run 445 + 3 SIGSEGV suites rerun alone: line-chart.legend-align 9, list.current 9, pipeline.component 9); **lint** 0 errors, 159 warnings (baseline 159); **build** green; **test:tools** 23 / 23; **build-storybook** green, no preview error; **shots** new: `tmp/story-shots/083/new/` (+ `new-fc/`, `horizon/`); compare vs baseline: `tmp/story-shots/083/after/`: all 1,740 baseline shots retaken, 1,572 identical, 163 different, 5 mixed between runs (`tmp/083/build/hashall.py`); **compat 22** Angular 22 PASS, 172 checks, 0 missing (`compat2.log`)

**Compare, differing stories** (all explained): D-4 labelled `form-switch--*`; D-12 `design-tokens-horizon--with-figure` (all), `--desktop` 360, `layout-app-shell--full-height-nav-horizon` 360 and `--today-large-text` (horizon on; 1280 dark only the sky fade); AC-3 recoloured: icon (3), logo custom-brand, avatar (2), drawer (2), popover (4), container (4), spacer, stack (7), menu (5), card flat (dark). Noise (max channel Δ 1 or identical on rerun): drawer `filter-panel` 360 L, `today-large-text` 1280 D, `wide-page` 360 D (1 px), `full-height-nav` 1280, `toasts-in-the-shell` 1280 D. **`form-datepicker--time-de`**: random placement, fixed in r2 (F-3).

## Deviations from the design

1. **D-9 / AC-16:** resolved in review r1 (design corrected, F-1): `calc(2.09375rem + 2px)` instead of `2.21875rem`, 3 story rows.
2. AC-3 reaches beyond the 22 listed: also `docs/density.stories.ts` and card *Flat* (`#f9fafb` → `--color-neutral-50`).
3. Updated pins, each with a reason comment: `list.chevron.spec` (reserved count), `button.flush.spec` (min-height with hook), `button.short-label.spec` (2 media rules), `description-list.wrap.spec` (allow-list), `horizon(.figure).spec` (+ 47), `hero.band-ink.spec` (34 text classes), `chip.on-band.spec` (10 rules), `card.focus-title.spec` (clickable untitled now focuses: the requested change B6), compat row *description list: badge value and total* (3.36) now allows comments before `</dt>`: D-10's one `@for` anchor per `dt`; text and order still pinned, tested on the 3.59 and 3.60 HTML and on tampered HTML.

## Changelog draft

### Added
- **`lc-timeline.focusItem(idOrIndex)`**, **`lc-page-header.focusTitle()`** (ADR-0009): move the focus to an item's or the page's title heading (`tabindex="-1"`, no tab stop) after the next render, e.g. after „Mehr anzeigen“ or „Erneut versuchen“; in a `selectable` timeline to the item's button.
- **`lc-list` input `reserveChevron`** (finance-intelligence services row 1): with `showChevron`, plain rows keep the chevron's room, so mixed link and plain rows end their amounts on one edge (measured Δ 0 at 360 and 1280 px; was 32 px). Default `false`.
- **`DescriptionListItem.termLines`** (finligence datenlandkarte-build row 1): muted 12/16 px lines under the term inside the `dt` (5.84:1 light, 7.31 dark); value and `<time>` unchanged.
- **`fullWidth="mobile"`** on `lc-button` and `a[lcButton]` (`ButtonFullWidth`; life-os G-WP1): full width below 481 px, natural from 481 px, CSS only (prerendered).
- **Hook `--lc-btn-flush-min-height`** (finligence services-prove row 2): the flush link's minimum height (default 44 px, floor 24 px). `0` → as high as its text and block padding (sm 33.5, md 40), 2 px below a bordered button; as high as that button: sm `calc(2.09375rem + 2px)` (35.5 px), md `calc(2.5rem + 2px)` (42), lg `calc(2.90625rem + 2px)` (48.5), exact at any root font size.

### Changed
- **`lc-card.focusTitle()`** also focuses an untitled clickable card that is itself the button (it did nothing).

### Fixed
- **`lc-switch` label side** (finligence services-prove row 1): `labelPosition="right"` (default) now draws the label after the track (it was before it; `"left"` keeps the 3.59 look), `"left"` before; RTL mirrors, the checked thumb stays in the track in RTL; forced colours show a `CanvasText` track and `Highlight` when checked. Check baselines of labelled switches.
- **Card head with `headerActionWrap` + `collapsible`** (finligence datenlandkarte-prove row 1): the chevron stays on the action's line at the inline end (never alone on a line).
- **`.lc-horizon` minimum height** (life-os G-WP3): land + r + 47 px (was + 22), so the sun's outer ring shows whole; blocks at the minimum grow 25 px.
- **Controls on `lc-hero` bands** (082-n1, WCAG 1.4.3 / 1.4.11): `lc-switch`, `lc-datepicker`, `lc-combobox`, `lc-number-input`, `lc-search-input` and the select, combobox and datepicker panels take the band ink and light palette as the 3.59 fields (texts at least 4.58:1 on dark bands, 10.57 on pastels; switch track 1 px ink ring).
- Docs (stories, 082-n2): raw colours use tokens, except where a story shows a user-supplied colour.

No API breaks.
