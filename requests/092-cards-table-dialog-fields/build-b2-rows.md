# Build 092, package "rows": AC-39…44, total and status dot of the description list (AC-94, 95, 102, 103)

- **Branch:** `feat/4.1-part-cards`, from `4ae4ea3a`; working copy `/private/tmp/claude-501/s/848252033318/scratchpad/wt/cards`
- **Joined** 22:38 into `feat/4.1-cards-table-dialog-fields` as **`073502eb..688d0119`** (11 commits, `tmp/092/join.md`). The hashes in the other sections are from before the rebase: `31fec659` = `5a5f468d` list, `467f4626` = `fba76bd4` avatar, `932e7da8` = `6f32036a`, `4a1a1037` = `b2a45607` description-list, `e8bcf22f` = `fce2ad10` demo, `68e10acc` = `9dd808fe`, `ffa3bc72` = `ddd46adb`, `c3a956ac` = `49c42826`, `8bd62eb5` = `4ff7402f` total, `2fbf702e` = `98bf622e` status dot; new is `688d0119` (glyph scan, below)
- **Commits before the rebase:** `31fec659` list → `467f4626` avatar → `932e7da8` → `4a1a1037` description-list → `e8bcf22f` demo → `68e10acc` → `ffa3bc72` → `c3a956ac` → `8bd62eb5` total → `2fbf702e` status dot
- **Total and status dot** are in this run without a message of their own: `design-b6.md` §1 and §4 are final and name this branch.
- **CHANGELOG.md, version and READMEs are unchanged.** The entries are at the end of this file.

## Files changed

Below `libs/angular-ui-kit/src/`, each with its specs and stories.

| Files | Change |
|---|---|
| `lib/list` | AC-39: `flush` |
| `lib/avatar`, `lib/avatar-group` | AC-43, 44: `--lc-avatar-size`, `--lc-avatar-font-size`, `xs-sm`, `lg-xl` |
| `lib/description-list` | AC-40…42: `action`, `actionIcon`, `actionHref`, `actionAriaLabel`, `avatar`, `avatarColor`, `(actionClick)`, `separator` in `stacked`, `showChevron` · AC-94, 95: look of `total`, `flush` · AC-102, 103: `statusEmphasis` |

**Shared files** (outside these four folders)

| File | Change |
|---|---|
| `styles/_parts.scss` | new mixin `in-body` with the five bodies `on-surface` had; `on-surface` calls it, the compiled CSS of the other 124 sheets is the same |
| `styles/only-roles.spec.ts` | `PASSED_ON` + `--lc-avatar-size` |
| `styles/density.large-text.spec.ts` | description-list among the readers of the switch |
| `styles/focus-indicators.spec.ts` | `NO_RING`: the link of a link row has its ring on `::after`; stand-ins 5 → 6 |
| `lib/kit-icons.spec.ts` | `NOT_ICONS`: `variant="link"` in the description list's template is no icon |
| `apps/demo/src/app/i18n/en.ts`, `de.ts`, `pages/project-detail/project-overview.ts` | key `detail.email`; action "Email" / „E-Mail“ beside the contact |
| `apps/demo/src/app/pages/settings/settings-page.html` | profile picture `lg` → `lg-xl` |

The rebase on part-fields had no conflict; both sides touched `styles/only-roles.spec.ts` and `project-overview.ts`, and the result holds both changes.

**Fixed while joining (`688d0119`):** `lib/kit-icons.spec.ts` was red on `073502eb` already: the glyph scan took a template variable `list` (assignment) and a template reference `list` (file-upload) of part-fields for the glyph `list`. Two rows in `NOT_ICONS`, as for menu and timeline.

**Title of *is read by eleven components*** in `styles/density.large-text.spec.ts`: true on the joined state (eleven files). Charts (log-viewer) and frame (hero) raised it from ten to eleven as well, and git merges that without a conflict: each corrects it after its own rebase, with both it has thirteen.

## Stories for the review

Static Storybook of `2fbf702e`: `/Users/eric/Documents/Projekte/life-cockpit/lc-design-system/tmp/092/storybook-rows`.

| | Stories |
|---|---|
| New (13) | `data-display-list--flush-in-a-card` · `data-display-avatar--` `in-between-sizes`, `fixed-size-large-text` · `components-description-list--` `row-actions`, `row-actions-de`, `row-avatars`, `stacked-dividers`, `chevron-rows`, `chevron-rows-rtl`, `total-beside-a-table`, `total-in-your-own-component`, `clickable-total`, `status-dot-only` |
| Changed (6) | `components-description-list--` `total-row`, `total-with-value-lines-de`, `in-a-labelled-card`, `item-icons`, `term-lines`, `icon-with-a-label` |

## Acceptance criteria

Measured on the Storybook build in Chromium, light and dark. "@200" = 200 % text.

| AC | Covered by | Measured |
|---|---|---|
| 39 | `list.flush.spec` | 360 px: ground 17…343 = inside of the card, texts 34…326 = heading; mirrored in RTL; 1280 px: 17…387; @200: 33…327; also with `padding="none"` and in a component of its own |
| 40 | `description-list.action.spec` | action 44 px high, rows 45.6 (`rows`), 62.6 (`stacked`); wraps under the value where it doesn't fit („Benachrichtigungen bearbeiten“: 98.5 at 360 px); term, value and action on one baseline, with an icon too; `actionClick` once, no `itemClick`; avatar 32 px, text +44, row 44; `sm` 24 px, +36 |
| 41 | `description-list.chevron.spec` | rows 71 / 71.6 with an action / last 70, `sm` 57 / 56, dashed for `divider`; 141 @200 |
| 42 | `description-list.chevron.spec` | link rows 44 px, two lines 65; chevron 0…20 px from the row's end, `scaleX(-1)` in RTL; every point of the row hits the link; ring round the row, `Highlight` in forced colours; without `clickable` none on `external` |
| 43 | `avatar.size-hooks.spec` | @200 every box 32 × 32 px, text 12, dot 10, group items 36 × 36; without the hooks 64 × 64 as before |
| 44 | `avatar.size-hooks.spec` | 28 px, text 12, dot 9 · 56 px, text 20, dot 16; members of a group 32 and 60 px with their ring |
| 94 | `description-list.total-look.spec`, `.total-clickable.spec` | beside a table at 360 and 1280 px: line 2 px solid mark, 0 below, ground, weight 600, tabular figures, 14 px and ink equal to `tfoot tr`; hover keeps the ground; all rings whole on four sides, also those of the row and of an action above; forced colours: line 2 px, ground `Canvas`. Text on the ground ≥ 4.72:1, line and ring 5.42 / 5.59. Markup and accessibility tree as in 4.0.0 |
| 95 | `description-list.total-look.spec` | ground 17…343 at 360 px directly in a card and with `flush`, 8 px past the texts without it in a component of its own, 16…344 on the page; also right in modal, drawer, popover, card with footer and accordion, LTR and RTL; texts ±0 px in all 5 stories at 320, 360, 1280, RTL and @200 |
| 102 | `description-list.status-emphasis.spec`, `status-dot-only` | with `dot` ink and weight of every word equal a plain value of its list (500), in `rows`, `stacked` and `sm`, at 360 and 1280 px; dot: same colour, 8 × 8 px and 8 px to its word, rows as high as before. In `rows` the dot follows its word, which is 0.6…1.5 px narrower at 500. Without the input the class list of 4.0.0 for all nine tones |
| 103 | the same | dot on page 4.01 / 5.41, card 4.25 / 4.25, hovered row 3.90 / 3.77 (lowest of nine tones, light / dark); forced colours: dot in its colour, word `CanvasText`, link `LinkText`; a link keeps its ink, a suffix its muted look, `emphasis` counts, `badge` and `total` win |
| 1, 3 | the thirteen new stories | no sideways overflow at 320, 360, 1024, 1280 px and at 360@200 |
| 2, 5 | specs, `--axe`, `--touch`, `--forced-colors` | 78 shots, 0 violations; every new control ≥ 44 × 44 px to touch; a link in a value outside a chevron row keeps the area of its text (17.5 px high, as in 4.0.0) |
| 4, 8 | stories, argTypes, manifest | `row-actions-de`, `total-beside-a-table` (German), `status-dot-only` (both languages), `chevron-rows-rtl`; every new input is in the manifest with its default, `actionClick` in its API text |
| 7 | CSS only | no script in any of the layouts; the consumer check runs after the join |

## Gates

All on `2fbf702e94b43ff50087749e3e9008886ddfca15` (Storybook and library built from it). The shots of the first twelve new stories and the comparisons below ran on `8bd62eb5`, unless a row names another commit; since then only the template line of `statusTone` changed.

| Gate | Result |
|---|---|
| Jest: the four folders, `src/styles`, `i18n-labels`, `touch-targets`, `kit-icons` | 72 suites, 1633 tests, all green |
| Jest: the ten kit-wide specs in `src/lib` (`neutral-content`, `entries`, …) | 274 tests, all green (three of the ten are also in the row above) |
| Lint | none of its errors in my files; the 7 in `drawer`, `modal` and `radio` specs come from `4ae4ea3a` and are fixed in `d652e88b` |
| Library build, `ngc --noEmit` of the demo against it | green |
| Storybook build, manifest | green |
| New stories | `/private/tmp/claude-501/s/848252033318/scratchpad/rows/shots/final-new` (12) and `/private/tmp/claude-501/s/848252033318/scratchpad/rows/shots/final-dot` (`status-dot-only`), each × 360/1024/1280 × light/dark |
| **Joined state** (`98bf622e`, then `688d0119`) | library build green · lint 0 errors (162 warnings) · demo types green · Jest (`src/styles`, the folders of both sides, all kit-wide specs): 101 of 103 suites, 2148 tests green at once; the other two on their own: `description-list.clickable` (its worker had crashed with SIGSEGV at a machine load of 50) green, `kit-icons` green with `688d0119` |
| Still to run once per version | full Jest run, `demo:build`, `demo:guard`, demo shots of `/projects/<slug>` and `/settings`, consumer check |

**Against 4.0.0** (360 and 1280 px, light and dark)

| Stories | Result |
|---|---|
| description-list with a `total`: `total-row`, `total-with-value-lines-de`, `in-a-labelled-card`, `item-icons`, `term-lines`, `icon-with-a-label` | 24 shots differ, as AC-94 asks: only the row of the total (`md` 41 → 39 px, `sm` 30 → 36, `stacked` 66 → 64), and the card ends 1 px below it instead of 25; no other row moves |
| description-list without a total: 18 stories | 72 of 72 identical |
| 8 stories of other components with a description list | 32 of 32 identical |
| the 4 stories that show a `statusTone` in a list (`status-tones-de`, drawer `default`, `german-heading`, `beside-page`), on `2fbf702e` | 16 of 16 identical |
| list 36, avatar 19, avatar-group 7, kanban-board 7, navigation-menu 24 stories, and one each of state-strip and accordion (on `c3a956ac`, before the total) | 380 of 380 identical |
| card, app-shell, header, hero, drawer, table where they draw one of the four (on `c3a956ac`) | 59 identical; the 5 others (`navigation-header--focus-context`, `feedback-drawer--left-position`) are Part A's, pixel-identical to its build |

## Round 2: R2-1, R2-2, N1, N2

Commit `66235b7e` on `feat/4.1-part-sidenav`, joined 00:54 (2026-12-27) with the side navigation, whose gates cover it too (`build-sidenav.md`). The SCSS is the design's, line by line; files: `description-list.component.scss`, `.component.ts` (JSDoc), `.stories.ts`, `.action.spec.ts` (two new tests, no assertion changed).

| # | Built | Result |
|---|---|---|
| R2-1 | no `auto` margin on the action, `justify-content: flex-end` on the row, `margin-inline-end: auto` on the term | value and action side by side at the row's end, 8 px between the boxes, 16 at 360@200 |
| R2-2 | `min-width: 0` on the leader beside an action, a person or a chevron, not with `showLeaders` | a row breaks only when its texts need it |
| N1 | `status-dot-only` | Ben Ito in both lists |
| N2 | JSDoc and argType of `showChevron` | "Without `clickable`, an `external` link keeps its own icon instead." |

Measured in 42 pages (`row-actions`, `row-actions-de`, `row-avatars`, `chevron-rows`, `chevron-rows-rtl`, `stacked-dividers` × 320, 360, 1280, 360@200, RTL, with `showLeaders` at 360 and 360@200): 532 rows, 19 lower, none higher, no overflow, every action box ≥ 44 px. Heights in px:

| Story | Row | Design | Measured |
|---|---|---|---|
| `row-actions` | 320 "Due" | 77.5 → 45.63 | 77.5 → 45.63 |
| `row-actions-de` | 360 „Ansprechpartnerin“ (RTL the same) | 66 → 45.63 | 66 → 45.63 |
| | 320 the same row | 77.5 → 66 | 77.5 → 66 |
| | 360@200 end of „Benachrichtigungen“ | 304.5 → 303 | 304.52 → 303: the word ends with the list; the empty inset of its touch area starts 1.5 px before the list |
| `row-avatars` | 360 "Landscape architect" · `sm` "Site manager" (RTL the same) | 59 → 44 · 75 → 62.5 | 59 → 44 · 75 → 62.5 |
| | 320 `sm`, two rows | 45 → 36 · 93 → 75 | 45 → 36 · 93 → 75 |
| | 1280 "Project lead" · `sm` "Landscape architect" | 77.5 → 45.63 · 45 → 36 | 77.5 → 45.63 · 45 → 36 |
| | 360@200 `sm` | 148 → 144 | 148 → 144 |
| `chevron-rows` | 1280 "Planting plan" | 58 → 37 | 58 → 37 |
| | 320 `sm` "Proposal" · "Planting plan" | 80 → 62 · 44 → 26 | 80 → 62 · 44 → 26 |
| `chevron-rows-rtl` | `sm`, first row at 360 · 360@200 | 62 → 44 · 89 → 53 | 62 → 44 · 89 → 53 |

Distance of value and action below the term, before → after: 28.67 → 8 (`row-avatars` 1280 `sm`), 22.67 → 8 (320 `sm`); at 360@200 37.67, 39.95, 25.92 and 17.72 → 16.

**The other stories** against `tmp/092/storybook-rows` (34 stories, 360 and 1280 px, light and dark, full page): 116 of 136 shots have the same hash. The 20 others are `row-actions-de`, `row-avatars`, `chevron-rows`, `chevron-rows-rtl` and `status-dot-only` (the name); `row-actions` changes only at 320 px and 360@200. On the joined state `3fd226e6` all 532 rows have the same boxes as measured here.

## Deviations from the design

| Where | What | Why |
|---|---|---|
| AC-43 | the values of dot and overlap stand as "px of px" in one table per sheet | notation only, the numbers are the design's |
| AC-40 | the icon of an action is `xs` (16 px), and an action with an icon has an empty line of text before it | the design names no size; without the line the word stood 3.1 px above the value |
| AC-40 | a blank `action` and an `avatar` of `null` count as none; an action with `actionHref` emits `actionClick` for a plain click only | as `linkClick` of `lc-list` does it |
| AC-42 | the link row follows the link that is really drawn; with `clickable` every row gets the chevron, one with an external link too | a chevron on a row without a link would promise a page |
| AC-94 | the rule that lifts the focused row is `.lc-dl__row:focus-within` in lists with a `total`, not `.lc-dl__row--clickable:focus-within` everywhere | `description-list.semantics.spec` forbids a focus rule on the clickable row; the assertion stays |
| AC-94 | the last item is found by its index, not with `.at(-1)` | the library compiles with `lib` ES2020 |
| AC-94 | `stacked` total 64 px high, not 72 | the design's mock still had the class of the lines; without lines a pair has no 12 px of padding |
| Stories | `flush-in-a-card` has a second card with `padding="none"`; `total-beside-a-table` has a box around each card | the case is supported; without the box `lc-card` fills the row of the grid and 72 px of card stand below the total |
| Stories | the argType of `items` names the tones that exist (`success`, `warning`, `danger`, …) | it still had names from before 4.0 |
| Demo | the address of the contact is made from the name | the sample data has none for customers |

**For the designer, no decision needed:**

- Where cards of one row are stretched to the same height (`total-row`, `item-icons` at 1280 px), the total stays under its rows and the card goes on below it, as in the variant "a stretched card" of the design.
- `status-dot-only` had the accountant Nora Castellan as project lead, as designed: Ben Ito since round 2.

## Changed assertions

| Spec | Change | Reason |
|---|---|---|
| `avatar.image`, `avatar.status-dot`, `styles/only-roles`, `styles/density.large-text`, `styles/focus-indicators` | values read the hook; one entry each | named in design-b2 §8 |
| `description-list.badge-total`, `.total-clickable`, `.external`, `.wrap` | the 2 px line and the ground instead of the drawn lines; new anchor; `:host` among the appended rules | named in design-b6 §1 |
| `description-list.wrap` | `hyphens` allowed for exactly one selector outside the narrow-row rules | not named: AC-41, a long word in a stacked term breaks |
| `kit-icons` | exception for `variant="link"` | not named: the spec read a button's variant as the name of an icon |

## For the backlog

- `lc-popover` at 360 px with 200 % text: its panel is at least 12rem (384 px) wide, so the page overflows by 32 px. The same in 4.0.0, with any content.
- `description-list` with `showLeaders`, an avatar and an action at 360@200: the leader can stand on a line of its own (nothing is cut).
- A link in a value without `showChevron` is 17.5 px high to touch (`sm` 15.5), as in 4.0.0. The rows are 38 px (`sm` 27) apart, so WCAG 2.5.8 is met by spacing, the 44 px of the kit are not. With `showChevron` the whole row is the target.
- A picture avatar adds 6 px to its line of text, and a group neither wraps nor shrinks at 200 % text (`--lc-avatar-size` in px helps). Both as in 4.0.0.
- A scroll box without padding inside a surface gets 8 px of sideways scroll from a total, as from the rows of `lc-list` (known limit of the design).
- `separator()` read from an instance of the component is `undefined` when it isn't set (was `'line'`), as the design types it. Templates see no difference.

## For the memory of this role

- Type check of specs and stories: `tsc -p` with a small tsconfig over the folders (6 s; ts-jest doesn't check types). Demo templates: `node apps/demo/scripts/link-kit.mjs && npx ngc -p apps/demo/tsconfig.json --noEmit` (8 s, after the library build).
- `story-shots.mjs` refuses a build older than `src`. A frozen copy of build, `src` and `tools` lets shots run while the source is being edited.
- Story args in the address change one item: `&args=items[3].total:!true`. `lc-card` fills its grid area (`height: 100%`); a box around it lets it end at its content.
- `story-shots.mjs` and `tmp/092/lib.mjs` ask for reduced motion, and every change is then a transition of 0.01 ms: wait a frame after a class change before you read a computed style.
- `toMatchObject({})` passes when `valuesOf` finds no rule: check first that the expected values aren't empty. A button that starts with an icon takes the icon's baseline.

## Changelog entries

The text has no hit of `neutral-content.spec`.

### Added

- **`lc-list flush`**: in a card, drawer, modal or popover the ground of a hovered or selected row and the dividers run to the side edges, while the texts stay in line with the heading. It works at any depth, so also for a list in a component of your own. On a page 360 px wide the rows of a list in a card run from 17 to 343 px instead of 26 to 334. Elsewhere it changes nothing.
- **`lc-avatar`, `lc-avatar-group`: `--lc-avatar-size` and `--lc-avatar-font-size`**: a box and a text size of your own, set on the avatar, the group or any parent. In px they don't grow with the text: with `32px` and `12px` the box stays 32 × 32 px at 200 % text, for a place that can't grow. The status dot, the square corner, the person symbol, the overlap of a group and its count follow the box.
- **`lc-avatar` and `lc-avatar-group`: the sizes `xs-sm` (28 px) and `lg-xl` (56 px)**, for a dense row and for the head of a profile.
- **`lc-description-list`: an action per item**: `action` is the text of a button at the end of the row, or of a link with `actionHref`; `actionIcon` puts an icon before it. A screen reader hears the action with its term ("Change: Project lead"), or your `actionAriaLabel`. `(actionClick)` gives the item and the click, and `itemClick` stays quiet. The target is 44 px high, the row grows to 46 px; an action that doesn't fit beside the value takes a line of its own below it.
- **`lc-description-list`: `avatar` and `avatarColor` per item**: a person before the term, 32 px (`sm` 24). The row is 44 px high. Give one to every item or to none, so the terms stand on one line.
- **`lc-description-list showChevron`**: a chevron at the end of every row that leads somewhere: a value with `href`, or each row with `clickable`. A link row takes the press on its whole area, at least 44 px high, and the focus ring runs around the row. The chevron is mirrored in RTL and not read aloud; without `clickable`, a link with `external` keeps its own icon.
- **`lc-description-list separator` in the `stacked` layout**: `line` or `divider` draws a line between the pairs, with 12 px (`sm` 8) above and below it. Without `separator` there is none, as before.
- **`lc-description-list flush`**: takes the ground of a `total` (see *Changed*) to the side edges of the card for a list in a component of your own. Directly in the body of a card, drawer, modal or popover it runs there by itself.
- **`lc-description-list statusEmphasis="dot"`**: a state (`statusTone`) shows as a coloured dot and a word that looks like the other values, for facts beside a table or a list that writes its states the same way. The dot reaches at least 4.01:1 on the page, 4.25:1 on a card and 3.77:1 on a hovered row, in both themes. Without the input the word keeps the ink of its tone at 600, as before.

### Changed

- **`lc-description-list`: a `total` looks like the total row of `lc-table`** (`footerRow`): a 2 px line in the mark colour above and the selected ground, instead of a thin line above and a double line below; term and value are semibold with tabular figures. In a card, drawer, modal or popover the ground runs to the side edges, and at the end of a card or popover it closes the lower corners; on the page it is as wide as the list. The texts stay in line with the other rows. Contrast on the ground: text at least 4.72:1, the line 5.42:1 (dark 5.59:1). The row is 39 px high instead of 41, with `size="sm"` 36 instead of 30. What a screen reader reads is unchanged.

### Fixed

- **`lc-description-list layout="stacked"`**: a long word in a term breaks instead of running out of the list.

### Compatibility

- No API breaks: every new input, field and hook is optional, and lists, avatars and groups without them look as before. Visual baselines move only for description lists with a `total`.
- A `Record<AvatarSize, …>` in your code needs the keys `xs-sm` and `lg-xl`.
- A stacked description list that already sets `separator`, so far without effect, gets its lines.
