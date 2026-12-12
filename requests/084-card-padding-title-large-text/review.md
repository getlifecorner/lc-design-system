# Review 084: card padding and container gutter at 200 % text on narrow screens

## Round 1 — 2026-12-12, commit ec542df (libs and tools = `342aad2`)

Evidence: `tmp/story-shots/084/webkit-fit.mjs` (log `tmp/084/review-fit.txt`), `page.mjs` + `jobs-*.mjs` (own measurements, Chromium and WebKit), the developer's shots `new/` (6 of 18 opened) and compare logs `tmp/084/shots-*.log`.

| AC | Result | Evidence |
|---|---|---|
| AC-1 | pass | 360 px, 200 %: column 246 (WebKit and Chromium) |
| AC-2 | pass | 320 px: 206, field card 219; card `scroll` 0, page scroll 0 |
| AC-3 | pass | "Nachricht gesendet" at 320 px ends 9.2 (WebKit) / 7.2 px (Chromium) inside the column; "Warteliste geschlossen" 0.6 px past it, 32.4 inside the border (as designed) |
| AC-4, 6 | pass | `density-paddings-large-text`: 16/12/8/4, 24/16/12/8, 32/24/16/12 and gutter 12/16/24 at 360 px 100 % = 200 % = 480 px 200 %; rem again at 481 px (doubled at 200 %) |
| AC-5 | pass | compare logs: the 14 listed stories differ, plus 3 sidenav shots by at most 4/255 (raster); all 481 and 1280 px shots identical |
| AC-7 | pass | 400 % at 320 and 360 px: page scroll 0 in Chromium; WebKit limit as in design §4; light and dark shots alike |
| AC-8 | pass | developer's focus probe and shot (`tmp/084/focus/`): card ring whole, 28 px to the next clipping edge |
| AC-9, 11 | pass | DE and EN in both use stories; 3 stories with argType descriptions and defaults; axe 0 |
| AC-10, 12 | pass | build.md (compat row, full Jest); no existing spec changed |
| AC-13 | pass | changelog draft; to be extended by §10 |
| D-4 | pass | build.md values match design §9 |
| D-5 | pass | 3 densities: page scroll 0; cosy context button x 4–356, text and brand at 16, nav link from 4; × ends 5 / 9 / 15 px inside the panel |
| D-7 | pass | `clickable-heading` 360 px: 142 px at 200 % with the badge below, 188.4 at 100 % beside it; 150 %: beside, 122 |

API (§2): no new input; JSDoc, `spacing.mdx` and density table as designed.

### The two questions

1. **D-5 selector: confirmed.** The only context button visible below 641 px with `contextPlacement="below"` is the `--row` copy (checked in `context-below` and `tab-order-on-two-rows`), so `.lc-header__context-info--row` gives the designed result, and the pinned specs stay.
2. **`layout-toolbar--compact`: it belongs in this version.** The reason in build.md is wrong: `wrap` is **on** (default `true`). The toolbar wraps its three groups, but a group never wraps or shrinks. `--default` scrolls by 91 px, and in `--inside-card` "Save" is cut by 41 px, which is lost content (WCAG 1.4.4). → F-1.

### Findings

All measured at 360 px and 200 % text unless stated; all were there before 084. My design missed F-2 to F-4; the fixes are designed and prototyped in **design.md §10** (0 of 1,404 stories move at 100 %).

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-1 | must-fix | `layout-toolbar--default`, `--compact`, `--inside-card` | start and end group wrap inside the toolbar, page scroll 0 (D-8) | controls 123 / 83 / 41 px past the toolbar; page scroll 91 / 51 / 0 (cut) |
| F-2 | should-fix | `page-card-large-text` 320 and 360 px; `field-large-text` 320 px | side padding stops at 24 px: „Zur / Startseite“, „Eintragen“ (D-9) | padding 48 px: „Startseit / e“, „Starts / eite“, „Eintrag / en“ — the button half of G-WP7 |
| F-3 | must-fix | `components-card--link-cards`, `--collapsible`, `--link-and-clickable` | the card's own title stays in the card and off the chevron (D-10) | "Service management" 40 px past the card, page scroll 8; „Zuordnung“ covers the chevron; "Clickable" 28 px past |
| F-4 | should-fix | `feedback-next-step-card--narrow-on-phone` | a long word in `[slot=meta]` breaks (D-11) | e-mail address 48 px past the card, page scroll 16 |
| F-5 | nit | six card demo grids at 320 and 360 px, 100 % text | one column on a phone (§10.2) | page scroll 14–296 px |
| F-6 | nit | `density-paddings-large-text`; toolbar `density-cascade` captions | number and unit together; captions wrap (D-12) | "12 / px"; captions scroll the page by 16 px |
| F-7 | nit | build.md, *Seen, not changed* | `wrap` is on; the groups don't wrap | "`wrap` off" |

### Open items of round 1 (both moved into this version by the owner, 2026-12-12 07:42 → design.md §11)

| # | Severity | Finding | Why not now |
|---|---|---|---|
| Q-1 | should-fix | `lc-card` head at 200 % text: a badge beside a title that isn't truncated ends 144 px past the card (`--footer-slot`); without `headerActionWrap` a header action lies on the title (`--collapsible`, third card) | every CSS that wraps this row moves five stories at 100 % text (measured); needs its own design |
| Q-2 | should-fix | `lc-stat-trend` in a card at 200 % text: value or change 8–143 px past the card (`charts-stat-trend--card-dashboard`, `--card-wrapped`, `--header-arrangement`, `--sentiment`, `--inside-a-clickable-card`) | another component, found by the whole-Storybook check |

**Verdict:** changes requested (F-1 to F-7).

## Round 2 — 2026-12-12, commit 7a432b3 (libs and tools = `969bea4`)

Evidence: `tmp/084/r2-review.txt` (own measurements, Chromium and WebKit, `comfortable` and `compact`, 62.5–200 % text), `tmp/084/q/` (`q12.mjs`: every story with a titled card or a stat trend, 70 stories), the developer's `r2-measure.txt`, compare logs and shots (2 of 16 opened).

| # | Result | Evidence |
|---|---|---|
| F-1, D-8 | fixed | 4 toolbar stories, 320 and 360 px, `comfortable` and `compact`, both engines: page scroll 0, 0 px past the padding edge; the same for two of them at 130 and 150 % |
| F-2, D-9 | fixed | 360 px: 246 × 140, two lines; 320 px: „Eintragen“ on one line; side padding 24 px |
| F-3, D-10 | fixed in `cosy` and `compact`, **not in `comfortable`** | → F-8 |
| F-4, D-11 | fixed | e-mail address 24.6 / 29.3 px inside the card |
| F-5, F-6, F-7 | fixed | six grids page scroll 0 at 100 %; 12 captions whole; note in build.md corrected |
| Unchanged stories | pass | 1,049 of 1,100 identical; the rest is the expected list, `layout-footer--links-large-text` (D-9, better) and 4 sidenav shots of raster noise |
| AC-1 … AC-13 | pass | as round 1; gates on `969bea4` still hold |

### The two questions

1. **D-10 `clamp`: confirmed.** The fault was in my design: below a 16 px root the term turns into a positive margin. WebKit and Chromium: margin 0 at 62.5, 87.5 and 100 %, the whole gap from 110 %. design.md §10 is corrected.
2. **WebKit notes.**
   - „Zur Start-/seite“ at 360 px: **acceptable.** It breaks at a syllable with a hyphen, on two lines, at the same height as in Chromium.
   - Title over the chevron at 320 px: **not acceptable**, and wider than noted. In `comfortable`, life-os's density, it is 47.5 px in WebKit and 14 px in Chromium too → F-8.

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-8 | must-fix | `components-card--collapsible`, `--link-cards`, 320 px, 200 %, `comfortable` | page scroll 0, title off the chevron (D-14) | page scroll 29 and 5 px; title 14 px (Chromium) / 47.5 px (WebKit) over the chevron |
| Q-1 | must-fix | card head with badge, action or icon (§11, D-13, D-14) | every part inside the head, no overlap | at 360 px badge up to 188 px past the card, action up to 52 px over the title; also at 1280 px (75 px) |
| Q-2 | must-fix | `lc-stat-trend` (D-13, D-15) | value and change inside the tile | at 360 px up to 143 px past the card; also at 1280 px (115 px) |
| F-9 | nit | `--section-cards`, `--with-badge`, `--header-action-wrap` | the stories' own markup wraps (D-16) | page scroll 2–61 px |

Q-1 is larger than round 1 said: `--status-badge-slot`, `--with-badge`, `--compact-icon`, `--header-action-wrap` and two description-list stories fail too. One design (§11) closes F-8, Q-1 and Q-2, and **the owner's condition holds**: 0 of 70 stories move at 100 % text, in Chromium, WebKit and Firefox. The exact SCSS of §11.2 was compiled, scoped as Angular does it and swept: 19 / 31 / 9 failing stories (360 px, 320 px `comfortable`, 1280 px) → 0.

**Verdict:** changes requested (F-8, Q-1, Q-2, F-9).

## Round 3 — 2026-12-12, commit e7a4c39 (libs and tools = `541e2ba`)

Evidence: own sweep with `q12.mjs` (the 70 stories and the two new ones, at 125, 150 and 200 % text), `tmp/084/r3-review/` (RTL, focus rings, prototypes), the developer's logs in `tmp/084/r3/`; 9 shots opened.

| # | Result | Evidence |
|---|---|---|
| F-8, Q-1, D-14 | fixed | 72 stories × 11 cases (320 `comfortable`, 360, 768, 1280 px; 125, 150, 200 %): 0 parts past their box, 0 overlaps, page scroll 0. The 70 stories had been swept only at 200 % before |
| Q-2, D-15 | fixed | same sweep; `--card-dashboard` and `--large-text`: the change sits under the value, nothing cut |
| F-9, D-16 | fixed | page scroll 0 in the three stories |
| D-13 switch | pass | developer's table: off up to 124 %, on from 125 %, three engines |
| 100 % text | pass, the owner's condition holds | 276 of 280 shots identical; the rest is *Card Titles* at 360 px (sets 200 % itself) and the known sidenav noise |
| Focus | pass | 200 %: the ring of a collapsible head is whole around the wrapped head (45–315 of 360 px); DOM order = visual order |
| RTL | pass | the two new stories with `dir="rtl"`, Chromium and WebKit: mirrored to the pixel, page scroll 0 |
| API, docs | pass | no new input; JSDoc and argTypes as §11.2; changelog draft matches the measured values |
| AC-1 … AC-13 | pass | as rounds 1 and 2; gates on `541e2ba` hold |

### The two questions

1. **Icon slot in „Einladen“ / "Invite": confirmed.** The fault was in my design: `lc-button` has no `iconLeft`. §11.4 is corrected.
2. **The dead `iconLeft` attributes: fixed in this version.** The MCP serves story templates as snippets, so consumers copy them. The shots of these stories change at 100 % text, a consumer's page doesn't. The owner's condition was about the component fixes and did not cover demo markup; I take that as an assumption, and `release.md` has to name it. A scan of the whole kit found more of the same kind (F-11, F-12).

### Findings

The components are approved. All findings are in stories and docs; the design is **design.md §12**.

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-10 | should-fix | `components-card--with-header-action` (3), `--section-cards` (2) | icon through `slot="icon-before"` (D-17) | dead `iconLeft`, no icon. At 320 px and 200 % "Delete" already ends 5 px past the padding edge (`comfortable`: 21) |
| F-11 | must-fix | `feedback-tooltip--on-icons` | four icon buttons with border, icon and name (D-18) | the story is **blank**: dead `iconBefore`, invalid variant; axe `button-name` × 4 (WCAG 4.1.2) |
| F-12 | should-fix | 13 tooltip buttons and `feedback-empty-state--error-state`; `typography.mdx` | `variant="outline"`, `"body1"` (D-18) | `"outlined"` and `"body"` don't exist; the buttons render as bare text |
| F-13 | nit | `--heads-large-text`, `--titles-large-text` | body text doubles too (D-19) | fixed at 14 px in a 200 % text story |

**Verdict:** changes requested (F-10 to F-13, story markup only).

## Round 4 — 2026-12-12, commit d42424a (libs and tools = `97cd95b`)

Evidence: both scan scripts run again, the shot folders compared by content, the developer's measurements and axe log in `tmp/084/r4/`, own jobs in `tmp/084/r4-review/`; 9 story shots opened.

| # | Result | Evidence |
|---|---|---|
| F-10, D-17 | fixed | five icons show; 100 and 200 %: page scroll 0, nothing past the padding edge; positions as §12.2 |
| F-11, D-18 | fixed | four 30 × 30 px buttons with border, icon and name; axe 0 (was `button-name` × 4) |
| F-12, D-18 | fixed | `story-values.mjs`: no row; `story-attrs.mjs`: no `lc-button` row |
| F-13, D-19 | fixed | body text 28 px at 200 %, inside the padding edge in three engines |
| Shots | pass | against `r3-after` and `r3-base` only the stories of §12.2 differ, plus `full-height-nav` 1280 dark (known noise) |
| Slot names | pass | new scan of 247 `slot="…"` uses against the parent's template: no dead slot (10 hits read, all docs text or helper constants) |
| AC-1 … AC-13 | pass | as rounds 1 to 3: no component file changed since `541e2ba` |

### The question

**`feedback-tooltip--with-delay` gets `flex-wrap` in this version: yes.** At 360 px "No delay" then stays on one line (100 × 42 px, was 75 × 62) and "800ms" takes the second; 1280 px doesn't move. At 200 % text the row scrolls the page by 137 px at 360 px, so the 18 px at 320 px were only the visible part. I therefore measured all 19 stories of the two files round 4 touched, at 320 and 360 px (100 and 200 %) and 1280 px (200 %), which gave F-14 to F-16.

### Findings

Design: **design.md §13**, prototyped.

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| F-14 | must-fix | `lc-empty-state`, heading and message (D-20) | a long word breaks inside the component at 200 % text (WCAG 1.4.4) | 360 px: „Zugriffsberechtigungsverwaltung“ ends 155 px past it and the page scrolls by 123 px (320 px: 175 and 143); an e-mail address in the message 175 px past it, and 7 px at 100 % |
| F-15 | should-fix | `feedback-tooltip--with-delay`, `--toolbar`, `--on-icons`, `--language` (D-21) | page scroll 0 | 200 %, 320 px: 177, 177, 28, 40 px; 360 px: 137, 137, 0, 0 |
| F-16 | should-fix | `feedback-empty-state--sizes` (D-21) | page scroll 0 | 320 px: 39 px at 100 %, 228 at 200 % |

F-14 is a fault of the component, older than this request, and `lc-empty-state` is not in the spec's scope. It comes in under the owner's fix-it-now rule and meets his condition: at 100 % text the 27 prototype pairs (nine stories, 320, 360 and 1280 px) match up to 1 of 255 levels on border pixels, except the heading that ran out at 320 px. `release.md` names this.

**Seen, no finding:** at 200 % text and 360 px the tooltip of the first `--on-icons` button opens to its right and ends 3 px past the screen. Its text is whole (24 px of padding). The overlay adds its 8 px offset after it has moved the panel onto the screen; a change there would move tooltips at 100 % text too.

**Verdict:** changes requested (F-14 to F-16). F-10 to F-13 are approved.

## Round 5 — 2026-12-12, commit 44afe24 (libs and tools = `21c0dbf`)

Since round 4 only `lc-empty-state` (SCSS, class doc), two story files and one spec changed. Evidence: own jobs in `tmp/084/r5-review/` (the CSS before D-20 as control), the shot folders compared by content, the developer's measurements and axe log in `tmp/084/r5/`; 7 shots opened.

| # | Result | Evidence |
|---|---|---|
| F-14, D-20 | fixed | new story, 200 %, 320, 360, 480, 481 and 1280 px: page scroll 0, no text past the component; heading / message `de` 3 / 5 lines at 320 and 360 px, `en` 3 / 5 and 2 / 5; WebKit and Firefox the same at 360 px. With the old CSS: page scroll 166 and 146, heading 155 and address 175 px past it at 360 px |
| D-20, wording | pass | „Zugriffsberech-tigungsverwal-tung“, "administra-tion": correct syllables with a hyphen; the address breaks without one |
| D-20, 100 % text | pass, the owner's condition holds | old against new CSS in 10 kinds of shrink-to-fit parents (grid, flex, inline, table, absolute, `min-content`, RTL) × 32 texts, two message sizes, 360 and 1280 px, three engines: 0 of 3,840 pairs move; the control in a 200 px parent moves only the long heading, as intended |
| `--state-page`, `layout-app-shell--state-page-aligned` | pass | 200 %: page scroll 0 (was 143 and 123 in the first, 0 in the second). 100 %: only the heading at 320 px moves, 1.4 px inside (was 10.4 past) |
| F-15, F-16, D-21 | fixed | positions and page scroll as §13.2; tooltips still open at their button in the wrapped rows, 100 and 200 % |
| Shots | pass | against `r4-after` and `r4-base` only `--sizes` and `--with-delay` at 360 px differ, plus two of `full-height-nav` (known noise) |
| axe | pass | developer's log: 0 in the six stories, both themes |
| API, docs | pass | no new input, slot or hook; class doc and argType as §13.1 |
| AC-1 … AC-13 | pass | as rounds 1 to 4: none of their files changed; gates on `21c0dbf` hold |

### The question

**Story padding `1rem`: confirmed.** The line counts of §13.2 were measured on the column of `--state-page` (256 and 296 px), and `1rem` gives exactly that column. §13.1 had left it open and now says so. The heading without a hyphen at 320 px and 100 % text is as designed.

### Findings

Nothing that 084 caused or made worse is open. Two nits are older than this request, so they don't go into this version (owner, 2026-12-12 13:41); one wording nit is for the release step.

| # | Severity | Where | Expected | Actual | Route |
|---|---|---|---|---|---|
| F-17 | nit | changelog draft, *Compatibility*, second bullet | names the heading of `lc-empty-state` beside card head and stat trend: its hyphens also start at a 20 px root and need the style query; an older browser breaks the word without a hyphen | names only card head and `lc-stat-trend` | release-manager, in the changelog |
| B-1 | nit, older | `lcTooltip`, first button of `feedback-tooltip--on-icons`, 360 px, 200 % | the tooltip ends on the screen | it ends 3.1 px past the right edge (the 8 px offset is added after the panel was moved onto the screen); its text is whole | backlog |
| B-2 | nit, older | `lc-empty-state iconTone="primary"`, 200 % | circle and icon keep their ratio | the circle doubles (48 → 96 px), the icon stays 24 px, because `lc-icon` sizes are px. Decorative, no WCAG failure | backlog |

**For the queue:** nothing. No older `must-fix` or `should-fix` was found in this round, and all of rounds 1 to 4 are closed.

**Verdict:** approved. F-14 to F-16 are closed, no `must-fix` or `should-fix` is open.
