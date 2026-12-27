# Build 092 — glyphs of the file types, list rows at enlarged text, a long navigation beside a footer ("lists")

- **Joined** on 2026-12-27, 03:58, as `67bfe3ac..555fa610` (3 commits, 21 files, +320 −35, fast-forward). Branch `feat/4.1-part-lists`, working copy `/private/tmp/claude-501/s/848252033318/scratchpad/wt/cards`. No API break: three new icon constants, no new input, no dependency.
- **Built:** the glyph of Markdown files (*Backlog* of `build-demo.md`), row 10 of [design-large-text.md](design-large-text.md), R-S7 (must-fix) and R-S8 of [review-sidenav.md](review-sidenav.md).
- **Storybook of the joined state** (`555fa610`), left in place: `/private/tmp/claude-501/s/848252033318/scratchpad/wt/cards/dist/storybook/angular-ui-kit`.

| Commit (before the rebase) | What |
|---|---|
| `3bed229e` (`bf9387b3`) | `lc-tree-view` draws the glyphs of Markdown and SVG files itself, without a request |
| `6a932ef0` (`ed9d1165`) | `lc-list`: a badge, a metadata text or an action goes below the text of its row at enlarged text |
| `555fa610` (`3af16f5a`) | `lc-app-shell`: a footer doesn't squeeze a long side navigation; story "Long Nav With Footer" |

## 1. The glyph of Markdown files

- **Cause:** the name `markdown` is right and in the catalog, but its glyph wasn't in the kit's inline set, so `lc-icon` fetched it from the app's Tabler folder. The demo serves none on purpose: a 404 and the "?" box in the row, once on each of the five project pages.
- **All 45 names** of `file-icons.ts` checked the same way: every one is in the catalog and has artwork (0 wrong). 10 were in the inline set, 35 were fetched.
- **Fix, in the kit:** `markdown` and `file-vector` (SVG, the same fault as soon as a visitor of the demo adds one) join the inline set, and the tree view registers them: 204 glyphs instead of 201, new constants `ICON_MARKDOWN`, `ICON_FILE_VECTOR`, `ICON_FILE_VECTOR_SOLID`. Price: 908 B (116 B gzipped) in the tree view's entry of 35.2 kB (6.6 kB).
- **The other 33** (source code and brands, tables, archives, media, fonts) are still fetched. All of them would cost every app with a tree 17.2 kB (3.4 kB gzipped): see *Open*.
- **Spec** `file-icons.spec.ts` (4 tests): fails when a file type names a glyph the catalog or the artwork doesn't have, and when one is fetched that doesn't stand in the list of the 33. `kit-icons.spec.ts`: `.md`, `.mdx` and `.svg` rows draw their glyph with no request.

| Measured on the built demo (`bf9387b3`) | Before | Now |
|---|---|---|
| `story-shots.mjs --demo --net`, five project pages × English, German × 360, 1280 px × light, dark | one 404 on each page | 40 pages, exit 0: status 200, no failed or foreign request, no console error |
| File tree of a project page, an added `plan.svg` | "?" box | every `.md` row and the SVG show their glyph, 0 requests for a Tabler file |

## 2. `lc-list`, row 10: block 10 of the design, unchanged

The gap of a row has one name now, `--_lc-list-gap` (7 px, 14 px in `lg`, the lead gap beside a picture), and `list.component.scss` has one `mix.enlarged-text` block. Measured in Chromium with touch, before the join and on the joined Storybook, with the same values.

| 200 % text | Before, 360 px | Now, 360 px | Now, 320 px |
|---|---|---|---|
| `german-labels` | text 17 to 133 px, 7 to 23 lines, rows 403 to 1,576 px | 235 to 245 px, 3 to 5 lines, rows 219 to 400 px | 195 to 205 px, 3 to 6 lines, rows 219 to 445 px |
| `rich-items` | 6 to 38 px, rows up to 1,921 px | 154 px, 2 to 3 lines, rows 394 to 488 px | 114 px, rows 439 to 533 px |
| `large-size` | 0 to 71 px, rows up to 1,182 px | 182 px, rows 307 to 308 px | 142 px, rows 352 to 386 px |
| `with-metadata` · `row-actions-with-names` · `contact-list` · `with-icon-tiles` | 48 to 76 · 36 · 51 · 26 to 105 px | 235 · 235 · 200 · 198 px | 195 · 195 · 160 · 158 px |
| End part | beside the text | 27 px from the row's end with a chevron, 0 without; chevron 0, 7 px after it | the same |

| Also checked | Result |
|---|---|
| 100 % text (AC-6), 37 stories at 360 px light and dark and 1280 px light, against `tmp/092/storybook-findings` | 111 of 111 shots pixel-equal on `555fa610` |
| 125 and 150 % text, `with-badges` | one line as before (text 210 to 227 and 198 to 218 px) |
| Rows without an end part, `lcListItem`, headings, `horizontal`, 200 %, 360 and 320 px | 180 rows, 0 changed |
| Right to left, 360 px · WebKit 27.2 and Firefox 157, 360 and 320 px, 200 % | the same values, mirrored · the same (before, the chevron stood 23 px outside the row in WebKit at 320 px) |
| Page overflow, a part outside its row | 0 in every story |
| Together with row 7 (initials) | "NC" in `contact-list` 23.2 px in the circle of 38 (without that rule 40.3), rows as before |

## 3. `lc-app-shell`: a long navigation beside a footer (R-S7, R-S8)

The review's rule, unchanged: height `min(100%, window below the header)` again, with the same length as maximum. Joined Storybook, 1280 px, `bottom-slot-below-header` with 13 items (list of 571 px); 4.0.0 from the review:

| Visible height of the list | 4.0.0 | `309d71c6` | Now |
|---|---|---|---|
| Footer 279 px, window 600 / 720 / 900 px | 443 / 563 / 571 | 164 / 284 / 464 | 443 / 563 / 571 (page 879 / 999 / 1007) |
| Footer 53 / 79 px, window 600 px | 443 / 443 | 390 / 364 | 443 / 443 (page 653 / 679) |
| No footer, window 600 px | 443, page 728 | 443, page 600 | 443, page 600 |

- **Story** `layout-app-shell--long-nav-with-footer`: 17 areas under six headings (951 px), a short page, `lc-footer` behind the control `footer`. In Chromium, WebKit 27.2 and Firefox 157 the navigation stands at 64…600 and 64…900 px in windows of 600 and 900 px, also with the page at its end; page 855 and 1155 px, without the footer 600 and 900. The wheel over the navigation moves only the navigation. 360 px: the bottom bar instead of the column. No sideways overflow.
- **Specs** in `app-shell.component.spec.ts`: the review's assertion, and "counts a long nav in the height of its row, so a footer does not squeeze it" (no `height: 0`, no `min-height`); both fail with the rule of `309d71c6`. jsdom has no layout, so the pixels above are the proof for the rest.

## Gates (on `555fa610`)

| Gate | Result |
|---|---|
| Lint · production library build · Storybook build | exit 0, 0 errors, 162 warnings as before · exit 0 · exit 0 |
| Specs of the folders both sides touch, kit-wide specs, i18n, touch targets | 158 suites, 3,777 tests green. One worker crashed under the machine's load (SIGSEGV, `sidenav.reserve-icon.spec.ts`; half an hour before in `list.link-rows.spec.ts`); each suite passes alone |
| axe | 0 violations in 33 shots: the new story at 360, 1024, 1280 px and nine list stories at 360 px with touch and 200 % text in both themes, the same nine at 100 % in light |
| Demo build, five project pages with `--net` | exit 0, on `bf9387b3`; the files of icon, icon set, tree view and demo are the same in `555fa610` |
| Changelog draft in `neutral-content.spec` | 39 of 39 |

**For AC-6, what changes at 100 % text:** `layout-app-shell--today-large-text` at 1024 px (page 818 → 800 px in a window of 800, 600 in one of 600; every box keeps its place; R-S2) · `components-icon--inline-set` and `--icon-constants` (a row more for the new glyphs). Otherwise equal: 42 shell stories at 360, 1024, 1280 px (123 of 126 shots; the others are the one named and two with raster noise, 5 and 25 pixels by 1 to 2 of 255 levels, which each build alone shows too), nine tree view stories (18 of 18).

**Changed assertions, none weakened:** counts and names of the inline set, 201 to 204 (`icons.spec.ts`, `icon.trusted-types.spec.ts`, `icon.arrow-up.spec.ts`), four entries in `NOT_ICONS` of `kit-icons.spec.ts`, because `markdown` is also a document type and an editor mode · `list.chevron.spec.ts`: two chevron rules as before, counted without the block for enlarged text, and two in it · `app-shell.component.spec.ts`: the nav's height rule, because R-S7 replaces the one of `309d71c6`.

**Deviations from the design:** none.

**Shared files:** `list.component.scss` holds the rule for the rows and the one for the initials (`37b7e27c`) in one block, each on its own selectors · `density.large-text.spec.ts`: still nineteen readers, only the reason in the comment grew; the drawer of `lc-sidenav` makes it twenty · `changelog-draft.md`: five sentences and its head.

## Open (in 4.0.0 too, not built)

1. **`queue`:** in an app without the Tabler folder the other 33 file types of `lc-tree-view` give a 404 and the "?" box. a) The row falls back to the plain file glyph, for which `lc-icon` needs a fallback name (recommended, no weight); b) the tree view brings all of them (3.4 kB gzipped in every app with a tree).
2. **`queue`:** the Storybook page "All Icons" (`components-icon--all-icons`) asks for about 5,000 files at once; Chromium refuses a part (`net::ERR_INSUFFICIENT_RESOURCES`), and those icons keep the "?" box: 910 of 5,094 in the Storybook of 4.0.0, up to 2,645 under load. Load a glyph when its tile comes into view.
3. **`backlog`:** at 200 % text a word of 7 to 11 letters breaks without a hyphen in the narrowest rows ("Integratio|n" in 154 px), because `hyphenate-limit-chars: 12 4 3` holds in the whole kit. A lower limit for enlarged text is one decision for all components.
4. **`backlog`:** `bundle-size.mdx`, *Glyphs the kit renders itself*: only the row of the tree view is up to date. Other rows and the sentence that `magnifying-glass`, `minus`, `bell`, … are fetched are older than the inline set of today.

## R-J1: the button of the demo's end band (joined review, log 06:47)

- **Joined** on 2026-12-27, 06:52, as `21134db6..1bb69250` (one commit, `apps/demo/src/app/pages/start/start-page.scss`, +3; `dfa6696f` before the rebase). The library isn't touched, so nothing goes into the changelog.
- **Built as written in the finding:** `@media (max-width: 639.98px) { lc-button { justify-self: center; } }` inside `.request`. The demo centres a kit component the same way on the project page (`lc-gauge` in `project-overview.scss`), so there was no other convention to follow.

Built demo, "before" is `tmp/092/demo-lt3` (the same demo sources as `a5e8b7cc`). Middle of the button / middle of the band:

| Window | Before, English · German | Now, both | Form height, before and now |
|---|---|---|---|
| 320 px | 129.9 · 130.8 / 160 | 160 / 160 | 127.5 px |
| 360 px | 129.9 · 130.8 / 180 | 180 / 180 | 127.5 px |
| 480 px | 129.9 · 130.8 / 240 | 240 / 240 | 127.5 px |
| 639 px | 142.9 · 143.8 / 319.5 | 319.5 / 319.5 | 127.5 px |
| 640, 1024, 1280 px | beside the field | every value the same | 69.5, 71, 71 px |
| 360 px, 200 % text | 180 / 180, the button fills the row | every value the same | 202 px |

- **Also centred, sizes as before:** 125 and 150 % text at 320, 360 and 480 px, dark with touch, the message for an empty field (form 151.5 px). Without JavaScript the same places. WebKit 27.2 and Firefox 157 at 320 to 640 px the same. No page wider than its window, no console error.
- **Gates:** library and demo build exit 0 on `1bb69250`, 16 prerendered routes, the measurement repeated there with the same values. `demo:guard` not run: my copy has no manifest. It belongs to the last run on the joined state.
