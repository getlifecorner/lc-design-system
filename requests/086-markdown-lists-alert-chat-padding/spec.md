# Spec 086: markdown lists, opaque floating alert, chat and aside padding, labelled description-list icon

- **Status:** ready
- **Type:** bundle of 4 items: bug fix (`lc-markdown`), extensions of `lc-alert`, `lc-chat`, `lc-app-page`, `lc-description-list`
- **Affected:** `lib/markdown/` (parser steps 8, 9, 15), `lib/alert/` (ts, scss, stories), `lib/chat/` (scss, stories), `lib/app-shell/app-page.component.{ts,scss}` (+ stories), `lib/description-list/` (ts, html, stories); CHANGELOG
- **Semver impact:** minor (highest): new input `lc-alert surface`, new item field `iconLabel`, new CSS hook `--lc-app-page-aside-padding-inline`; the rest are fixes. No API break, defaults render as 3.61.0 (except the parser fixes, the broken output they replace, and AC-14).
- **Backlog:** `requests/BACKLOG.md` has no rows; nothing to fold.

## Need

- **Item 1, owner (085-s1, 085-s2):** model answers in `lc-chat` and legal pages in `lc-markdown` break in two ways that predate 3.61 (listed under *Known* in the 3.61.0 changelog). A flat `- a` directly followed by `1. b` shows „1. b“ as text. A list right after a paragraph line, with no blank line, is `<ul><li>a</li><br><li>b</li></ul>` inside a `<p>`.
- **Item 2, finance-intelligence, row 10:** in the „Fragen“ window, below 1024 px, a running question shows an `lc-alert` in a bar above the bottom bar. Every variant is a translucent tint, so the page shows through and the bar reads as part of the page. Workaround today: a wrapper on `--color-floating-bar-surface` with `--shadow-floating-bar`.
- **Item 3, finance-intelligence, rows 11–13 (docked agent window, 1280 and 1440 px):** (11) `--lc-chat-messages-pad-inline` and `--lc-chat-input-area-pad` are declared on the inner `.lc-chat`, so a value set on `lc-chat` changes nothing and messages and input cannot stand on the 16 px edge of the window's head (workaround: −12 px margin and `overflow-x: hidden`). (12) With `showAvatars=false`, a message with a `status` still draws a grey connector line, though no avatar column stands. (13) The docked aside has a fixed 40 px inline padding, so the head of a tool window cannot keep 16 px.
- **Item 4, finance-intelligence, row 14:** a calculator icon before a computed value („von der KI berechnet“) is always `aria-hidden`; its meaning is only in a visually hidden line below the facts, not where it stands.

## What the kit has today

| Item | Today |
|---|---|
| 1 | Steps 8 and 9 wrap runs with `/((?:<li…>.*<\/li>\n?)+)/`: the `\n?` pulls the line break behind the last `</li>` into the `ul`/`ol`. Step 9's `^\d+\.` then cannot match „1. b“ (it follows `</ul>` on the same line), and `- a\n\npara` leaves „para“ as bare text after `</ul>` (no `<p>`; nested lists, parked as a placeholder, do give `<p>`). Step 15 turns every `\n` in a block that does not start with `<ul`/`<ol` into `<br>`, also those inside `<ul>…</ul>` after a paragraph line. Checked with a replica of steps 8, 9 and 15 (scratchpad), not the component: pin each case by a failing test first. The `UNCHANGED` table in `markdown.nested-lists.spec.ts` has no text after a flat list, so it is not affected. |
| 2 | Variant fills are `rgba()` (`--lc-alert-bg` etc. read with those as fallbacks, 3.43); no surface layer or shadow. Tokens `--color-floating-bar-surface` (#fff / #14222e) and `--shadow-floating-bar` exist and `lc-bottom-nav` uses them. |
| 3 | The `--lc-chat-*` block (lines 11–27 of `chat.component.scss`) is declared on `.lc-chat`, the template root inside the host, so nothing set on `lc-chat` or above wins (the `--lc-chat-content-h*` hooks are read, not declared). The connector is `.lc-chat__marker::before`; with `showAvatars=false` only status messages keep a marker (test „status marker even when showAvatars is false“ must stay green). The aside padding is `max(16px, calc(var(--_pad-top) - 32px)) 40px 40px` from 1280 px. `asideFill` clips at its scroll box, the 40 px keep focus rings inside. |
| 4 | `DescriptionListItem.icon` renders `<lc-icon aria-hidden="true" [decorative]="true">`. The host's static `aria-hidden` would hide a labelled svg too. `lc-icon` already supports `decorative=false` + `ariaLabel` (svg `role="img"`). A clickable row's button is named by `aria-labelledby` of the term and the `dd`. |

## Scope

- **In:** AC-1…AC-23. Changelog (Fixed: 085-s1, 085-s2; Added; Changed for AC-14) written by the release-manager; the 3.61 *Known* entry on lists is closed.
- **Not in:** a lazy continuation line (`- a\ntext`) is not changed in meaning; whether a whitespace `\n` precedes that text is not pinned. No new `lc-markdown` syntax. No `lc-alert` toast/outlet changes. `badgeIcon`, `statusTone` and the external-link icon stay decorative.

## Acceptance criteria

Always, unless stated: 360 px and 1024/1280/1440 px, light and dark, German (`lang="de"`) and English, `--compare` hashes against the design baselines, axe.

**Item 1: `lc-markdown` (owner, 085-s1, 085-s2)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-1 | `- a\n1. b` renders `<ul><li>a</li></ul>` then `<ol><li>b</li></ol>`; no text node „1. b“. Same for `* a\n1. b`, `- [ ] a\n1. b`, `- a\n1. b\n- c` (ul, ol, ul) and `1. a\n- b` (as today). | unit, exact HTML, `sanitize` true and false |
| AC-2 | `Intro:\n- a\n- b` and `Intro:\n1. a\n2. b` render `<p>Intro:</p>` followed by the list; every child of each `ul`/`ol` is an `li` (no `<br>`), no list inside a `<p>`, no empty `<p>`. Several paragraph lines (`l1\nl2\n- a`) give `<p>l1<br>l2</p>` + list. Also with a nested list (`Intro\n- a\n  - b`) and a task list after the paragraph line. | unit, DOM queries (`ul > :not(li)`, `p ul`, `p:empty` = 0), `sanitize` true and false |
| AC-3 | A paragraph after a flat list and a blank line is a `<p>` (`- a\n\npara` → `<ul>…</ul>` + `<p>para</p>`, as it already is after a nested list). Visible change: `p` margins; named in the changelog. | unit, story |
| AC-4 | The elements and their order for a list with no blank line equal those with a blank line, for AC-1 to AC-3 (whitespace between blocks ignored). `highlightChanges` still marks a changed `li` in such a text. | unit |
| AC-5 | Markdown without these cases renders byte-identical: the `UNCHANGED` table and every existing `markdown.*.spec.ts` stay unchanged and green. | unit |
| AC-6 | Story „Lists without blank lines“ (EN + DE, in a chat answer as well: `lc-markdown variant="chat"`): at 360 and 1280 px the gap between the paragraph and its list equals the gap in the blank-line version (measured), no `<br>` inside a list; axe (list, listitem) passes. | story + `--measure`, axe |

**Item 2: `lc-alert` opaque surface (finance-intelligence row 10)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-7 | `surface` input of `AlertSurface` = `'tint' \| 'solid'`, default `'tint'`; type exported from `@lifecorner/angular-ui-kit/alert`; JSDoc with `@default 'tint'`; set in the host/template so the prerendered HTML carries it. | unit (class or attribute in the serialised host), manifest |
| AC-8 | With `solid`, no page content shows through any variant: the alert's pixels at ≥ 6 sample points (clear of text) are identical over a black page, a white page and a striped page, and at two scroll offsets, in light and dark. With `tint` they differ (the baseline). | story + `--measure` / screenshot compare |
| AC-9 | With `solid` the fill is the variant tint laid over `--color-floating-bar-surface` and the box has `--shadow-floating-bar`; `tint` has no shadow. | unit on computed style, story |
| AC-10 | Contrast over that composited fill, all four variants, both themes (pre-check with the 3.61 tints: text ≥ 11.6, link ≥ 4.78, icon ≥ 4.78): title and message ≥ 4.5:1, action link ≥ 4.5:1, icon and × glyph ≥ 3:1, also in the × hover state. | contrast test (computed, like `theme-contrast.spec.ts`) |
| AC-11 | `--lc-alert-bg`, `-border`, `-fg`, `-icon` still apply with `solid`; a translucent `--lc-alert-bg` is laid over the opaque surface (nothing shows through), an opaque one shows as set. In forced colours the box keeps a system-colour border and readable text. | unit, story with the hooks, forced-colours shot |
| AC-12 | Default unchanged: without `surface` (or `'tint'`) the DOM and computed styles of every alert story equal 3.61.0; narrow, stacked and link-action layouts unchanged with `solid`. Story „Floating over a scrolling page“ (EN + DE; bar above a bottom bar at 360 px, light and dark) exists. | `--compare`, story |

**Item 3: `lc-chat` and `lc-app-page` (finance-intelligence rows 11–13)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-13 | `--lc-chat-messages-pad-inline` and `--lc-chat-input-area-pad` set on `lc-chat`, on an ancestor, or (as before) on the inner `.lc-chat`: at 16 px, `.lc-chat__messages` has 16 px inline padding and `.lc-chat__input-area` has 16 px on all sides. Unset: 12 px, as 3.61.0. | unit on computed style, story at 360 and 1280 px |
| AC-14 | With `showAvatars=false` no connector line is drawn from a status marker to its neighbours; the status icon stays at its position, with its halo, the screen-reader prefix and `role="alert"` / `aria-live`. With `showAvatars=true` (default) the line is drawn as in 3.61.0. Story: a cancelled or not-proven answer with its fixed German sentence, `showAvatars=false`. | unit (`::before` not drawn), `--compare`, story |
| AC-15 | `--lc-app-page-aside-padding-inline` on `lc-app-page` or an ancestor sets both inline paddings of `.lc-app-page__aside` (also with `asideFill`) at 1280, 1440 and 1920 px; block padding is unchanged. Unset: 40 px, computed style equals 3.61.0; below 1280 px nothing changes. Listed under the page's CSS hooks in the JSDoc. | unit, story, `--measure` |
| AC-16 | With `asideFill` and 16 px, a focused element on the inline edge shows its whole ring (not clipped by the scroll box), in light and dark and in forced colours; the JSDoc says how much room a ring needs. | story, shot, `--measure` |
| AC-17 | Story „Docked agent window“ (`lc-app-page asideFill`, `lc-chat`, hooks at 16 px, German text): at 1280 and 1440 px the head, the first message and the composer all start 16 px from the aside's inner edge; no horizontal overflow; keyboard order unchanged. | story + `--measure` |

**Item 4: `lc-description-list` `iconLabel` (finance-intelligence row 14)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-18 | `iconLabel?: string` on `DescriptionListItem` (JSDoc, `@default undefined`; listed in the manifest). With `icon` and a non-empty `iconLabel`, exactly one element with `role="img"` and `aria-label` = `iconLabel` stands before the value in that `dd`, and nothing above it has `aria-hidden`. It is in the prerendered HTML. | unit, manifest |
| AC-19 | A screen reader gets the label before the value: accessible name of the row's `dd` content, and of the clickable row's button (`aria-labelledby`), reads „term, von der KI berechnet, 12.345,00 €“. | `computeAccessibleName`, axe |
| AC-20 | Without `iconLabel`, with `''` or whitespace, the DOM (comment anchors too) equals 3.61.0 and the icon stays hidden. `iconLabel` without `icon`, with `statusTone` (replaces the icon), or on a `total` with `values` adds no element. With `badge` the labelled icon comes before the badge word. `badgeIcon` stays decorative. | unit |
| AC-21 | Nothing visible changes: shots of a row with and without `iconLabel` are identical at 360 and 1280 px (rows and stacked, sm and md, forced colours); axe passes (name for `role="img"`). Story „Icon with a label“ (German, calculator icon). | `--compare`, axe, story |

**All items**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-22 | MCP manifest: `surface` (alert), `iconLabel` (`DescriptionListItem`, declared in its own file) and their defaults show; `npm run test:tools` green. README lists need no change (no new component). | manifest, tools tests |
| AC-23 | No API break: existing specs change only where AC-3 and AC-14 say so, each with its reason in `build.md`. Full test suite, lint, library build and the Angular 21/22 compat check green. | gates |

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency, no API break; every new input, field and hook is optional with the 3.61.0 rendering as default.
- Names are fixed (finance-intelligence tests use them): `surface` / `'tint' | 'solid'`, `iconLabel`, `--lc-app-page-aside-padding-inline`, the two `--lc-chat-*` properties.
- Texts: no built-in text is added (`iconLabel` is the consumer's).

## Assumptions

- Assumption: item 3 row 12 is solved by no line when `showAvatars=false`, with no `statusRail` input. The gap offers both; the known consumer of `showAvatars=false` is finance-intelligence, which asks for exactly this, and an input is more API than needed. A line that stays by default for `showAvatars=true` keeps its default. The designer may argue for `statusRail` instead; AC-14 then holds for `statusRail=false` and the default of `showAvatars=false` is decided in `design.md`.
- Assumption: row 11 names only the two properties. The other `--lc-chat-*` properties of that block (thread gap, messages block padding, bubble font, line and paddings, header block padding, composer padding) have the same defect. The designer may fix them with the same mechanism; AC-13 is then run over them, and the changelog names them. `--lc-chat-content-width` stays driven by `contentWidth` and is not touched.
- Assumption: AC-3 (paragraph after a flat list becomes a `<p>`) is in scope: it has the same cause as 085-s1 (the line break swallowed behind `</li>`), and fixing only s1 would force the developer to keep this fault on purpose. It is a visible change (paragraph margins) and is named in the changelog.
- Assumption: the opaque layer of `solid` is `--color-floating-bar-surface` and its shadow `--shadow-floating-bar`, as the requester's workaround and `lc-bottom-nav` use them; a new alert hook for them is the designer's choice.
- Assumption: `statusTone` replaces `icon`, so `iconLabel` is ignored with it (as `icon` is today); an empty or whitespace `iconLabel` counts as absent.
- Assumption: no consumer depends on `<br>` inside a `ul` or on „1. b“ as text; both were reported as faults by the owner.

## Open questions

None for the owner.

## Resolution

Not applicable: none of the five gaps is covered by the kit today (checked by grep: no `iconLabel`, no alert surface, no host-readable chat padding, no aside padding hook).
