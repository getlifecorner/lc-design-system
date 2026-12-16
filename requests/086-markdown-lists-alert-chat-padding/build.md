# Build 086: markdown lists, opaque floating alert, chat and aside padding, labelled description-list icon

- **Branch:** `feat/3.62-markdown-lists-alert-chat-padding`
- **Commit:** `feat(markdown): request 086 — …` (one commit on the branch, amended in rounds 2–4; round 4 gates: see Gates)

## Files changed

| File | Change |
|---|---|
| `lib/markdown/markdown.component.ts` | steps 8/9: `wrapListRun` keeps the break before `1.` outside the `ul`, restores a blank line swallowed behind a list; step 15: a list after paragraph lines ends the `p` |
| `lib/alert/alert.component.{ts,scss}` | `AlertSurface`, `surface` input, host class `lc-alert--solid`; `$alert-tints` map (compiled variant rules byte-identical), solid rules, `--lc-alert-shadow`, forced-colours rule |
| `lib/chat/chat.component.{ts,html,scss}` | 10 spacing hooks read with the 3.61 value as fallback (no declaration); `lc-chat--no-avatars` hides `.lc-chat__marker::before`; JSDoc |
| `lib/app-shell/app-page.component.{ts,scss}` | `--lc-app-page-aside-padding-inline` (40px fallback) in the ≥ 1280 aside padding; JSDoc hook entry with the 4 px ring note |
| `lib/description-list/description-list.component.{ts,html}` | `DescriptionListItem.iconLabel`, `iconLabelOf()`, attribute bindings only on the item `lc-icon` (no new `@if`) |
| `*.stories.ts` (markdown, alert, chat, app-shell, description-list) | the 10 stories of design §8; argTypes `surface`, `showAvatars`, `asidePaddingInline`, `iconLabel` |
| new specs | `markdown.lists-no-blank-line`, `alert.solid-surface`, `chat.padding-hooks`, `app-page.aside-padding`, `description-list.icon-label`; `theme-contrast.spec.ts` + AC-10 block |
| `tools/compat/…` | `probe-362.ts`, `home.{ts,html}`, 3 `EXPECT_IN_HTML` rows (lists, solid alert, `iconLabel`) |

Rounds 1–3 changed no existing assertion (AC-23); round 4 changes two reach pins with a stated reason (§Round 4).

## Acceptance criteria

| AC | Covered by |
|---|---|
| 1–3 | `markdown.lists-no-blank-line.spec.ts`: exact HTML, `sanitize` true/false (20 cases); DOM queries `ul > :not(li)`, `p ul`, `p:empty` = 0 |
| 4 | same spec: tight = loose element shape (8 pairs), lazy continuation unchanged, `highlightChanges` marks one `LI` |
| 5 | `UNCHANGED` table and all `markdown.*` specs untouched and green; corpus proof: 41,370 generated texts (all sequences ≤ 4 of 14 line kinds) old vs new parser: 9,240 differ, every one an AC-1/2/3 case; 15 more are a paragraph whose table swallowed the blank line before a list (same AC-2 fix: list out of the `p`); 0 others (`tmp/086/expect.py`) |
| 6 | `tmp/086/m/md.log`: 360/1280, EN/DE, all 4 cards `P UL OL P P UL P UL`, p→list gap 16 px (default) / 6 px (chat) with and without blank lines, 0 `br` in lists; axe 0 |
| 7 | `alert.solid-surface.spec.ts` (default `tint`, host class in `outerHTML`), compat row, manifest `surface` |
| 8 | `tmp/086/m/solid.log`: interior hashes equal on black/white/stripes, every variant, 1280 L/D and 360 L/D except warning at 360 (26 px of the icon's antialiasing, Δ ≤ 14; fill identical); tint differs. `float.log`: solid alert hash equal at scroll 0/400/1000, L/D, EN/DE; tint differs |
| 9 | spec pins the two layers and the only `box-shadow` rule; computed (`fc.log`): `linear-gradient(...)` over `rgb(255,255,255)`, shadow `rgba(13,53,61,.28) 0 10px 30px -10px` |
| 10 | `theme-contrast.spec.ts` AC-10 block: text 13.66/11.63, link 4.78/7.93, link hover 7.03/9.31, icon 4.78/5.61, × hover 9.59/8.08, ring 3.36/6.70 (L/D) = design §5 |
| 11 | hooks panel shot; spec (no border/colour rule on solid, no hook declared); forced colours computed: image `none`, Canvas, CanvasText 1 px border, no shadow |
| 12 | `--compare` all 21 alert stories × 360/1024/1280 × L/D vs `baseline`: 0 differ |
| 13 | `chat.padding-hooks.spec.ts` (no declaration, every use with fallback); `chat.log`: 12/12 default, 16/16 on `lc-chat` and on an ancestor, input area 16 px all sides, 360 and 1280 |
| 14 | spec (class, icon, prefix, `role="alert"`, default root classes); `chat.log`/`chat2.log`: `::before` `none` on every marker with `false`, `block` with `true` (as *Semantic status*) |
| 15 | spec pins; `shell.log`: hook 16 px → padding 16/16, block 24/40, 40/40, 80/40 at 1280/1440/1920; unset (*Aside Fill With Chat DE*) 40/40; 1024 aside hidden; `baseline-shell` 280 shots: 270 identical, 10 known noise (below) |
| 16 | `shell.log`: focused full-width button `:focus-visible`, ring (2 + 2 px) ends 12 px inside the aside on both sides, `sw = cw`; JSDoc names the 4 px |
| 17 | `shell.log` *Docked Agent Window DE*: head text 16, first message 16/16, composer 16/16 at 1280/1440/1920; `sw = cw` (359/399/459) |
| 18–20 | `description-list.icon-label.spec.ts` (role/label/no `aria-hidden` above, trimmed, ignored cases, badge order, `badgeIcon` decorative); default DOM proof vs the 3.61 template, 4 layouts × 7 item sets × unset/''/'  ': identical (`tmp/086/zz-086-dl-old.spec.ts.txt`); compat row |
| 19 | Chrome `ariaSnapshot` (`name.log`): button „Abweichung zum Plan von der KI berechnet +12.345,00 €“, dd: img „von der KI berechnet“ + text; axe-jsdom names match |
| 21 | `dl.log`: full-page hash with and without the label equal, 360/1280, L/D, forced colours; 16 `role="img"` vs 16 `aria-hidden`; axe 0 |
| 22 | manifest: `surface` with JSDoc/default; `iconLabel?: string` in the `DescriptionListItem` type block (item fields carry no per-field docs, as `badgeIcon`); `--lc-alert-shadow`, `--lc-app-page-aside-padding-inline` in the docs; `npm run test:tools` 26/26 |
| 23 | gates below |

## Gates

Round 1 ran every gate on `417d66d` (Jest 470 suites / 8655 + 8 skipped, lint 0 errors / 159 warnings, build, Storybook, test:tools 26, compat 22 PASS with 183 checks; compare `after` 389/474 identical, rest chat timestamp noise). **Round 2: all gates on `a3634c6afb6a29435afa4ac0f95661d6974b4a75`** (later agents skip a gate while `git diff --quiet a3634c6afb6a29435afa4ac0f95661d6974b4a75 -- libs tools` holds).

**Round 4: all gates on `e2af72211f4c32a66c92f50fd82387d53375e80a`** (`tmp/086/r4/*.log`; skip a gate while `git diff --quiet e2af72211f4c32a66c92f50fd82387d53375e80a -- libs tools` holds): Jest 472 suites, 8665 passed + 8 skipped (+2 new tests; `header.axe` 32 and `menu.backlog-072` 27 hit the 5 s axe timeout under machine load (load ≈ 30) in the full run and pass alone); lint 0 errors / 159 warnings; build green; build-storybook green, no preview error; test:tools 26/26; compat Angular 22 PASS, 183 prerendered-HTML checks ok. Measures: §Round 4. **Round 3: all gates on `f010f0049c2ffb3a1ff9da88cdc578c826479fe0`** (`tmp/086/r3/*.log`; skip a gate while `git diff --quiet f010f0049c2ffb3a1ff9da88cdc578c826479fe0 -- libs tools` holds): Jest 472 suites, 8663 passed + 8 skipped (2 suites lost to the worker SIGSEGV, `hero.aurora-edge` 20 and `area-chart.component` 15, pass alone); lint 0 errors / 159 warnings; build green; build-storybook green, no preview error; test:tools 26/26; compat Angular 22 PASS, 183 checks. Shots: Round 3 section.

| Gate | Round 2 result (`tmp/086/r2/*.log`) |
|---|---|
| `npx nx run angular-ui-kit:test` | 471 suites, 8659 passed + 8 skipped (8667), green; 2 suites lost to a worker SIGSEGV in the full run (`transition-lists`, `page-header.padding-top`) pass alone (29 + 7) |
| `npx nx run angular-ui-kit:lint` | 0 errors, 159 warnings (baseline 159) |
| `npx nx run angular-ui-kit:build` | green |
| `npm run test:tools` | 26/26 (tools unchanged; run for the chat JSDoc) |
| `npx nx run angular-ui-kit:build-storybook` | green, no preview error |
| Story screenshots | `tmp/story-shots/086/r2-chat` vs `after`: 150 of 156 differ (every plain-text bubble, plus timestamps), 6 identical (no plain text); `r2-chatnew` vs `r1`: 12/12 differ (same); `r2-shell` *Docked Agent Window DE* vs `r1-shell`: 360/1024 identical, 1280/1440/1920 L/D differ (head surface) |
| `node tools/compat/check-angular-majors.mjs --only=22` | Angular 22: PASS, 183 prerendered-HTML checks ok (the chat template renders on the server); Angular 21 runs in CI |

## Deviations from the design

None. Notes: §8 *Lists* stories use the captions „Without/With blank lines“, „Chat, …“ (DE „Ohne/Mit Leerzeilen“) and the paragraph lines „Tasks:“/„Aufgaben:“ and „Details:“ for the task and nested lists (§7 lists no strings for them). axe reports `aria-prohibited-attr` as *incomplete* (not a violation) in the stories with several chats, as in the existing chat stories.

## Round 2 (review r1 findings, owner decision 2026-12-18)

| # | Change | Measured (`tmp/086/r2/`) |
|---|---|---|
| 1 | `chat.component.html`: the plain-text branch is `<ng-container>{{ msg.content }}</ng-container>`, so the text node is exactly `content` (Angular had kept one space before and after it, shown by `pre-wrap`). Stories *With Diff Viewer* and *With Markdown* fixed the same way in their `#messageTemplate`; its JSDoc names the trap. New `chat.plain-text-whitespace.spec.ts` (4 tests, all 4 fail on the 3.61 template) | `chat-ab.log`, 28 chat stories × 360/1280, 130 plain-text messages: first-line offset 3.8 → 0 px, one-line bubbles 7.5–7.6 px narrower, one bubble in *Padding Hooks DE* 1280 three → two lines (81 → 60 px); Markdown and custom-template messages unchanged; `role`/live regions untouched |
| 2 | **Not built: needs a design decision**, handed to the designer (see HANDOFF). A first try (2 px gutter per side in entries < 67 px, container query) was measured and reverted: without a hyphenation dictionary (EN story, no `lang`) it broke „Househol/d“, „Documen/ts“ mid-word and grew the bar 74 → 86 | `nav-ab.log`, `nav-opt.log` (options table in the HANDOFF task) |
| 3 | *Docked Agent Window DE*: the head (`page-aside` div) takes the chat's surface (`background: var(--color-surface)`, padding `16px 16px 8px`), so head, history and composer read as one window on the tinted column; story text says so. Story only, no API | 1280 L shot: one white window from the head to the composer; tint stays above (24 px) and below (40 px, the column's block padding, AC-15 unchanged) |

## Round 3 (review r2 #4 = design §10, bottom-nav labels in narrow columns)

| Change | File |
|---|---|
| `.lc-bottom-nav__entry`: `container: lc-bottom-nav-entry / inline-size`; at the end `@container lc-bottom-nav-entry (width < 67px) { .lc-bottom-nav__label { --_reach: clamp(-4px, 32px - 1.5rem, 0px); font-size: var(--font-size-2xs, 0.6875rem); } }`; label-budget comment above `.lc-bottom-nav__label` | `bottom-nav.component.scss` |
| Label-budget bullet in the class JSDoc; same sentence in the *Five Destinations* story description | `bottom-nav.component.ts`, `bottom-nav.stories.ts` |
| New `bottom-nav.narrow-label.spec.ts` (4 tests): container declaration, the one narrow rule after the base rule, base rule unchanged (12 px, reach 8), JSDoc sentence. No existing assertion changed | spec |

Measured (`tmp/086/r3/nav.log`, `nav-all.log`; gaps = ink between neighbouring labels, „outside“ = label box or ink past its column by > 0.5 px):

| Story | 320 | 360 | 375 |
|---|---|---|---|
| *Floating Over A Scrolling Page* EN | bar 86, Household/Documents 2 lines, gaps 12/3.4/4.8/7.8 | bar 74, one line, gaps **16.5/2.8/7.7/15.8** | bar 74, gaps 19.5/5.8/10.7/18.8 |
| *… DE* | bar 86, gaps ≥ 9.4 | bar 86 („Einstellun-gen“), gaps ≥ 7.4 | bar 86, gaps ≥ 10.4 |
| *Five Destinations* (61.6 columns) | bar 74, gaps ≥ 5.9 | same | same |
| *Overflow More* | bar 74, gaps ≥ 7 | same | same |

= design §10 table value for value. All 48 nav/shell stories at 320/360: 0 labels outside a column < 67 px; font 11 px in every column < 67 px, 12 px in every wider one (22/24 px at 200 % text); large-text bars min gap 5.4 (≥ 4, AS-31).

Compare (same build): `r3-nav` vs `baseline-nav` 114/144 identical; `r3-nav-shell` vs `baseline-nav-shell` 84/120 identical. Every differing shot has a bar with columns < 67 px (*Five Destinations*, *Overflow More* at all 4 widths: their frame pins the bar; both floating-alert stories, *Floating Large Text* 320/360, *Item Counts Large Text* 320; shell *Bottom Bar DE*, *Full Height Nav*, *Signed In Large Text* (+ *English*), *Toasts In The Shell* (+ *Large Text*), *Today Large Text*, *Wide Page*, *Wide Page With Right Column* at 320/360); every identical shot has none (`nav-all.log`). Crops `tmp/086/r3/nav-crops.png` (EN new/old, DE dark).

Observation (pre-existing): *Lazy Side Navigation German* overlapped by 4.0/4.7 px at 320/360 → fixed in round 4.

## Round 4 (review r3 #5/#6 = design §11)

| Change | File |
|---|---|
| Base `.lc-bottom-nav__label` reach `clamp(-4px, 32px - 1.5rem, 0px)` (was `8px`); the `@container (width < 67px)` block keeps only `font-size: var(--font-size-2xs, 0.6875rem)`; current label: no `font-weight`, `text-shadow: 0.03em 0 0 currentColor, -0.03em 0 0 currentColor`; new `@media (forced-colors: active)` block restores bold on the current label (end of file); comments per §11 | `bottom-nav.component.scss` |
| Label-budget and current-item JSDoc bullets (§11 sentence) | `bottom-nav.component.ts` |
| *Five Destinations* label budget, overview bullet „emphasised (painted, bold in forced colours)“ | `bottom-nav.stories.ts` |
| *Lazy Side Navigation (German)*: `[attr.lang]="lang"` on the shell (`'de'` only there; EN renders no `lang`), `'Haushalts\u00ADübersicht'`, `'Benachrichtigungs\u00ADeinstellungen'`, §11 sentence in its JSDoc description | `app-shell.stories.ts` |
| `bottom-nav.narrow-label.spec.ts`: base pins `0px`, narrow block pins font-size only, +2 tests (current label: no weight, the shadow; FC bold). **Changed assertions** (reason: design §11, the 8 px reach overlapped wrapped neighbours and hid the bold-width jump): this spec's base-rule test and `bottom-nav.component.spec.ts` „keeps the label inside its column …“ (`8px` → `0px`; `max-width`/`margin-inline` pins unchanged) | specs |

Measured (`tmp/086/r4/b/*.log`, `rule-measure.js`, 48 stories × 320/360/375/768 = 192 shots, 200 bars; `sum.txt`): **0 bars jump** for any choice of current item (`hs` one value everywhere); `out` max −0.2 px (≤ 0.5); min ink gap 2.8 px at 100 % (≥ 2.2), large-text bars ≥ 5.4; `font-weight` 500 and the shadow on every current label. All 188 non-lazy rows equal the §11 prototype (`v7.log` *after*) in `h`/`hs`/`out`/`min`: EN floating 360 bar 74, min 2.8; DE 86; *Five Destinations* / *Overflow More* 74, min 7; *Full Height Nav* 320 74. *Lazy Side Navigation (German)* = `v8.log`: bar 102/102/102, gaps 19.1/32.5/37.5 at 320/360/375 (74 at 768: one line); shot 360 „Haushalts-|übersicht“, „Benachrichti-|gungs-|einstellungen“. 1024 (`lazy1024b.log`, after the defer): sidenav labels `text-overflow: ellipsis`, clipped, as before (AC-11); EN `lang` absent. Forced colours 360 (`fc.log`): *Floating* „Today“ and *Five Destinations* „Finanzen“ current: `font-weight` 700, `text-shadow` none.

## Changelog draft

### Added

- **`lc-alert surface="solid"`** (`AlertSurface` = `'tint' | 'solid'`, default `'tint'`; finance-intelligence fragen row 10, ADR-0047): for an alert that floats over scrolling content, e.g. a bar above the bottom nav. The variant tint is laid over the opaque `--color-floating-bar-surface` with the floating bar's shadow (hook `--lc-alert-shadow`, `none` drops it), so nothing of the page shows through (pixels equal over a black, white and striped page and at any scroll offset). A translucent `--lc-alert-bg` is laid over the surface too. Contrast on the composite, all variants: text ≥ 11.63:1, link ≥ 4.78:1, icon ≥ 4.78:1, × on hover ≥ 8.08:1, focus ring ≥ 3.36:1. Forced colours: Canvas with the system border. Same geometry as `tint`.
- **`lc-chat` spacing hooks on the host** (fragen row 11): `--lc-chat-messages-pad-inline`, `--lc-chat-input-area-pad` and the other eight spacing hooks (`-thread-gap`, `-messages-pad-block`, `-bubble-font`, `-bubble-line`, `-bubble-pad-block`, `-bubble-pad-inline`, `-header-pad-block`, `-composer-pad`) now work on `lc-chat` or any ancestor (before, only on the inner `.lc-chat`); 16 px gives messages 16 px inline and the input area 16 px on all sides. Unset: as before. Use lengths with a unit (`0px`).
- **`--lc-app-page-aside-padding-inline`** (fragen row 13): both inline paddings of the right column from 1280 px, also with `asideFill` (default 40 px; block padding unchanged). Keep ≥ 4 px when a focusable element sits on the column's edge, or let it pad itself; with `0px`, a docked tool window's head, chat and composer can stand 16 px from the edge (story *Docked Agent Window DE*); give the head the chat's surface (`--color-surface`) so the window reads as one layer).
- **`DescriptionListItem.iconLabel`** (fragen row 14): names the item's `icon` („von der KI berechnet“): `role="img"` with that `aria-label` on the `lc-icon`, in the prerendered HTML, read before the value („Abweichung zum Plan von der KI berechnet +12.345,00 €“ for a clickable row). Unset, empty or blank: decorative as before, DOM unchanged. Nothing visible changes.

### Changed

- `lc-chat showAvatars=false`: a status message no longer draws a connector line (fragen row 12; no rail column stands). Icon, halo, the screen-reader prefix and `role="alert"`/`aria-live` stay. With avatars (default) as before.

- **`lc-bottom-nav`: the current label is emphasised by paint, not by a bold weight** (086 review): bold made „Dokumente“/„Documents“ 2.7 px wider (64.0 vs 61.3 px at 11 px) than its 61.6 px item, so selecting it re-wrapped the label and the bar jumped from 74 to 86 px. The label keeps the medium weight and gets a 0.03 em same-colour shadow (≈ semibold, same ink, same contrast); selecting any item no longer changes the bar height (0 of 200 measured bars). Forced colours (no shadows there) keep the bold label. Visible change on every current bottom-nav label; no API change.

### Fixed

- **`lc-markdown` lists without blank lines** (085-s1, 085-s2; chat answers and legal pages): `- a` directly followed by `1. b` opens a numbered list (was the text „1. b“); a list right after a paragraph line ends the paragraph (was `<br>` inside a `<ul>` inside the `<p>`), also nested and task lists; text after a list and a blank line is a paragraph (was bare text; now `p` margins, 16 px / chat 6 px). The result equals the blank-line version. Markdown without these cases renders byte-identical. Closes the 3.61 *Known* entry.

- **`lc-chat` plain-text messages start at the content edge** (086 review; older than 3.61): the template's whitespace around the text showed under `white-space: pre-wrap`, so the first line of every user message, agent message without Markdown and status message was indented 3.8 px, a space sat before the streaming cursor, and one-line bubbles were 7.6 px too wide. The text is now exactly `content` (its own spaces and line breaks kept). Markdown answers unchanged. A `#messageTemplate` has the same trap: write `<ng-container>{{ msg.content }}</ng-container>`.

- **`lc-bottom-nav` labels no longer overlap** (086 review; five floating items at 320–375 px, long German labels in three-item bars): a label now always stays inside its item (it used to reach 4 px into each neighbour: „Documents“ overlapped „Household“ by 1.9 px at 360 px, two wrapped German compounds by 4.0–5.4 px). In an item narrower than 67 px the label is 11 px. Measured over 48 stories at 320–768 px: ≥ 2.8 px of ink between labels (≥ 5.4 at 150/200 % text), English five-item bar at 360 px on one line, 74 px. Items 67 px or wider with short labels render as before. Label budget: in items under 67 px one line holds about 61 px (≈ 9 characters, „Dokumente“ 61.3); a longer label wraps (hyphenated by the page `lang`) and every item grows from 74 to 86 px. Keep labels to one short word and give a long compound a soft hyphen at the joint (`'Haushalts\u00ADübersicht'`).

### Compatibility

- No API breaks. Visual baselines change for Markdown with these list cases, for chats with `showAvatars=false` and a status message, and for every chat with plain-text messages (3.8 px further left, bubbles 7.6 px narrower; intended), for bottom navs with items under 67 px (11 px labels) or long wrapping labels, and for every current bottom-nav label (painted emphasis instead of bold).
