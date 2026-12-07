# Build 075: lc-card focusTitle, lc-list template chevron, lc-description-list badge icon

- **Branch:** `feat/3.54-card-list-description-list` (from `main` `eae8e4d`, 3.53.0)
- **Commit:** one commit `feat(card,list,description-list): request 075 — …`. Round 0 gates ran on `7a2255e`; the r1 (F-1) gates ran on `19d9d68` (WIP subject, code complete), then amended with the docs only

## Files changed

| File | Change |
|---|---|
| `card/card.component.{ts,html,scss}` | `focusTitle()` (D-1/D-2): `#titleEl` on all 15 heading branches, `#cardEl` on the root; `viewChild`s; `.card__title:focus-visible` ring + forced `Highlight` (D-3); class overview line |
| `list/list-row-template.directive.ts` (new, kit-internal, not exported) | renders the row's `lcListItem` template and, with `chevron`, its own host template (the chevron) after it; one anchor (see Deviations DV-1) |
| `list/list.component.{ts,html,scss}` | `<lc-icon *lcListRowTemplate="tpl.template; item: item; chevron: hasChevron(item)" class="lc-list__chevron" …>` replaces the template branch's `ngTemplateOutlet`; `hasChevron()` (also used by the plain rows); `.lc-list__chevron { margin-inline-start: auto }`; `showChevron` JSDoc per design §2, overview line |
| `description-list/description-list.component.{ts,html,scss}` | `DescriptionListItem.badgeIcon` (JSDoc, `@default undefined`); `[icon]` + `[class.lc-dl__badge--icon]` on both `lc-badge` sites; `.lc-dl__badge--icon { vertical-align: top }` after the badge rules |
| `description-list/description-list.component.{html,scss}` (r1, F-1, D-7) | empty `<span class="lc-dl__badge-space"></span>` last in both `@if (badgeShowsValue(item))` blocks (no new anchor); `.lc-dl__badge-space::before { content: ' '; font-size: 0; word-spacing: var(--spacing-1-5) }` replaces the `.lc-dl__badge--after-value` margin rule (the class stays on the host). Specs: new `description-list.badge-space` (19); pins edited for F-1: `icon.spec` l.84 (dd literal gains the span) and l.207 (icon-text children gain it; `textContent` pin unchanged, DV-2); `badge-icon.spec` D-6 order check now refers to the space rule (the margin rule is gone); `badge-total.spec` l.81 comment only |
| 3 `*.stories.ts` | *Focus Title After Action* (demo `lc-card-focus-demo`, play, snippet), *Template Chevron Rows*, *Badge Icons (DE)*; docs only: card meta line, list meta line + `showChevron` argType + *Chevron Rows* text, dl `items` argType |
| new specs | `card.focus-title` 36, `list.template-chevron` 14, `description-list.badge-icon` 12 |
| `list/list.chevron.spec.ts` | the two pins design §1 names: l.110 reversed (template rows get the chevron), l.134 regex + `margin-inline-start: auto;` (count stays 2) |
| `tools/compat/template/src/app/probe-354.ts`, `home.{ts,html}`, `check-angular-majors.mjs` | probe (card `focusTitle()` in `afterNextRender`, template lists with `showChevron`, dl `badgeIcon: 'pencil'`) + 3 `EXPECT_IN_HTML` checks |

Not changed: READMEs, entry stubs, `index.ts` (no new public symbol), tokens, themes. Story content beyond §7: the receipt card holds „Betrag 49,90 €“ and „Buchungstag 31.10.2026“ before „Herkunft“.

## Acceptance criteria

Measure module `tmp/075/measure/m.mjs`, log `tmp/075/new.log`; shots `tmp/story-shots/075/new/` (12, axe 0 violations).

| AC | Covered by (measured) |
|---|---|
| 1 | `card.focus-title`: plain, `href`, `route`, `clickTarget="heading"`, `collapsible` × h2–h6 (25): `activeElement` = heading, `tabindex="-1"`, inner control not focused, no `cardClick`/`expandedChange`/navigation; collapsed card; title change |
| 2 | same spec: heading attributes before the call = `class` only; tabbables equal before/after; no title (plain, link card, clickable): no throw, focus stays, DOM unchanged; `role="button"` card focuses `.card`, heading has no tabindex; article role/name kept |
| 3 | story after the keyboard play, 360/1280 L/D: h2 active, `:focus-visible`, `solid 2px`, offset 2px, radius 10px, rgb(32,132,151) / rgb(132,199,212), 4.36 L / 9.12 D vs the card (floored; design 4.37/9.13 rounded); 2 lines at 360 (box 33…311), 1 at 1280; article `role="article"`, 1 tab stop. Click: CSS pin (only `:focus-visible`, no `.card__title:focus`) |
| 4 | `list.template-chevron` + `list.chevron`: one `lc-icon.lc-list__chevron[name=chevron-right][size=sm]`, svg `aria-hidden`, `lastElementChild`, after the template; clickable, href, disabled href yes; plain no. Measured 20 × 20, 5.83 L / 6.70 D |
| 5 | *Template Chevron Rows* 360/1280 L/D: row end − chevron end 16 (A, D) / 12 (B), centre −0.5…0, gap 12, A = D; B margin 49.9 (360) / 201.9 (1280) > 0; long row wraps (167 high at 360), chevron 20; page overflow 0 |
| 6 | spec: itemClick (row, chevron, Enter), linkClick via the chevron, row attributes equal with/without, chevron no tabindex/role; axe jsdom 0; story axe 0; rows ≥ 63 |
| 7 | literal 3.53.0 pins of clickable/href/plain template rows (captured on `eae8e4d` before the change, comments kept): unbound, bound `false`, plain with `true`; JSDoc text test. Temp proof `tmp/075/zz-075-default-dom.spec.ts.txt`: card (5 levels × 6 kinds + bare/no title/dashed), list (plain, clickable, chevron, card, columns, 4 template lists) and dl (10 item kinds × 3 layouts) **byte-identical incl. comment anchors** to main's templates |
| 8 | `description-list.badge-icon`: badge only, value shown, icon row (+ badge only), `sm` → `xs`, stacked, clickable: `icon`, `lc-badge--has-icon`, one decorative `lc-badge__icon` before the label, host `lc-dl__badge--icon`; dd text and row name equal with/without („Herkunft Freigegeben“); no `badge` → ignored (dd identical); axe 0 |
| 9 | full suite green, no existing assertion edited except the two of design §1; 324/324 baseline shots identical |
| 10 | *Badge Icons (DE)* 360/1280 L/D: page overflow 0, no dd overflow; icon 14/12, gap 5.59/4.8, centre 0; badges +19.59 (100.61 → 120.2) / +16.8 (86.22 → 103.02); rows `md` badge only 38, `sm` 27, stacked 62; same-line word vs value baseline 0 / −0.5; ink 6.24 / 9.97 / 5.55 D (success/default/warning); receipt row 79 (262 list) |
| F-1 (D-7) | `badge-space` spec: both sites × plain/`time`/link/external link: one empty span (`outerHTML` = the bare span), value → span → `--after-value` badge, outside the value; no span without a value or with the badge's word; spaces = after-value badges in rows/stacked/md/sm/clickable/leaders; row name „Fassung 1 Freigegeben“; badge-only dd literal (3.53, anchors kept); CSS pin (rule, no `--after-value` rule, no badge inline margin, order). Temp proof `tmp/075/r1/zz-075-badge-space-dom.spec.ts.txt`: 14 item kinds × 3 lists = 3.53.0 DOM + 21 spans, nothing else. Measure `tmp/075/r1/measure/f1.mjs` (log `measure2.log`), *Badge Icons (DE)* 360/1280 L/D, LTR and runtime `dir="rtl"`: every wrapped badge 0 from its line's aligned side (LTR 28/26, RTL 28/26 at 360/1280), every same-line gap 6 (10/12), stacked rows 83 / 83.5 (*Herkunft*, *Ohne Symbol*), page overflow 0; *Badge Values* and *External Links* also W 0 / S 6. Compare: 80/80 dl baseline shots identical (`r1-cmp`) |
| 11 | 3 stories (ids as design §8), argTypes keep description + default; changelog draft below |
| 12 | compat 22 and 21.0 PASS (Gates): AOT, strictTemplates, prerender with the `afterNextRender(() => card.focusTitle())` probe (no server crash), title without tabindex, template chevrons 2 + 1 (none on the plain row), `lc-dl__badge--icon` + `lc-badge__icon` and both new rules in the page CSS |

## Gates

r1 (F-1) gates ran on commit `19d9d68` (later agents skip a gate while `git diff --quiet 19d9d68 -- libs tools` holds); `tools/` is unchanged since round 0 (`7a2255e`), so test:tools and compat 21.0 carry over. Node 24.21.0. Logs `tmp/075/r1/`.

| Gate | Result |
|---|---|
| `npx nx run angular-ui-kit:test` | 418 suites, 7867 passed, 8 skipped (`--maxWorkers=4`, no crash; +19 = `badge-space`; round 0: 417 / 7848) |
| `npx nx run angular-ui-kit:lint` | 0 errors (`--quiet`); scoped `description-list`: 0 problems |
| `npx nx run angular-ui-kit:build` | 127 entry points built |
| `npm run test:tools` | 22/22 (round 0, `tools/` unchanged) |
| `npx nx run angular-ui-kit:build-storybook` | green, no `Failed to build the preview` |
| Story screenshots | F-1: `tmp/story-shots/075/r1-dev/` (*Badge Icons (DE)*, *Badge Values*, *External Links*, 360/1280 L/D `--full --axe`: 12, axe 0); compare vs `baseline`: dl 80/80 identical (`r1-cmp`, log `cmp.log`). Round 0: card/list 244/244 (`cmp-{1,2,3}`); card and list are unchanged since |
| `check-angular-majors.mjs --only=22` | PASS, Angular 22.3.2: 147 checks ok (`compat.log`); the prerendered page holds the probe's `span.lc-dl__badge-space` and its `::before` rule. 21.0: round 0 PASS (146), not re-run (template + CSS only) |

## Deviations from the design

| # | Design | Built | Why |
|---|---|---|---|
| DV-1 | D-4: the template-row chevron in a new first branch of the `rowContent` `@if` chain, "sharing the chain's single anchor" | an internal structural directive `*lcListRowTemplate` on the same `lc-icon` element, replacing the branch's `ngTemplateOutlet` | Angular 22 renders one anchor comment **per branch**, and the active branch's view sits before its own anchor: with the 3-branch chain every template row gained a leading `<!---->` and every plain row one more trailing one (the AC-7 pins failed: `tmp/075/t1.log` history). The directive holds one anchor, as the outlet did, so the default DOM is byte-identical (AC-7/9 proven), and the chevron is the same element, classes, place and CSS as designed. Agreed (review r1). |
| DV-2 (r1) | §9 F-1: the 3.53 pin `icon.spec` l.84 gains the span | also `icon.spec` l.207 (`.lc-dl__icon-text` children: value, **space**, badge) | The same F-1 change in the icon-row site; its `textContent` pin „1 Freigegeben“ stays as it was. |

## Changelog draft

### Added

- **`lc-card focusTitle()`** (finance-intelligence designsprache-2-prove-2026-12-07 row 1, snapshot and gap cards): after an action replaced a card's content, `afterNextRender(() => card().focusTitle(), { injector })` moves focus to the title's heading (`tabindex="-1"`, no Tab stop; WCAG 2.4.3), so pages no longer query kit markup. A link, heading-button or toggle title keeps its control (nothing activated, Tab reaches it next); a `clickable` card that is the button is focused itself; no `title`: nothing. Keyboard focus shows a 2 px `--color-primary-500` ring (offset 2 px; 4.37:1 light, 9.13:1 dark; `Highlight` in forced colours).
- **`lc-list showChevron` on `lcListItem` template rows** (row 2): `clickable` and `href` rows drawn by a template now end with the kit chevron after the template (20 px, `--color-text-tertiary`, decorative), at the row's end padding (16 px `md`, 12 px `sm`) and centred, also when the template doesn't fill the row. Plain rows get none.
- **`DescriptionListItem.badgeIcon`** (row 3, receipt „Herkunft“): a kit icon before the badge's word, as `lc-badge`'s `icon` (14 px in `md`, 12 px in `sm`, `--lc-badge-gap`), in every layout; decorative, read „Herkunft, Freigegeben“; ignored without `badge`. Rows stay as high as without the icon (38 px `md`, 27 px `sm`).

### Fixed

- **`lc-description-list`: a badge after a value that wraps onto its own line starts flush with the value's lines** (review F-1 of request 075, present since 3.36; seen in the receipt's „Herkunft“ row). The 6 px before the badge are now a space at the end of the value's line instead of the badge's margin, so a wrapped badge no longer starts 6 px in: offset 0 (was 6) in `stacked`, and in `rows` in RTL. On the value's line the gap stays 6 px; row heights, value lines and every badge that doesn't wrap are unchanged (80/80 description-list story shots identical). The DOM gains one empty `span.lc-dl__badge-space` before such a badge; text, names and the `lc-dl__badge--after-value` class are unchanged.

### Migration

- A list template that draws its own chevron and sets `showChevron` now shows two: drop the template's chevron.

### Compatibility

- No API breaks. Cards that never call `focusTitle()`, lists without `showChevron` and items without `badgeIcon` render the 3.53.0 DOM byte for byte (comment anchors included), except the empty `span.lc-dl__badge-space` before a badge that follows a value (Fixed above). An app style that set `margin-inline-start` on `.lc-dl__badge--after-value` now adds to the 6 px space.
