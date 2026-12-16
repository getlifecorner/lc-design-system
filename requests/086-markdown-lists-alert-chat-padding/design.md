# Design 086: markdown lists, opaque floating alert, chat and aside padding, labelled description-list icon

- **Status:** ready
- **Spec:** [spec.md](spec.md) — AC-1 … AC-23. Measured on main `29822a7` (3.61.0), Storybook rebuilt 2026-12-16.
- **Measured with:** `tmp/story-shots/086/design/` (`c1.log`: solid-surface contrast grid, both themes; `p1.log`: docked-window prototype at 1280/1440). Baselines: `tmp/story-shots/086/baseline` (alert, chat, markdown, description list; 360/1024/1280 L/D) and `baseline-shell` (all 28 app-shell stories; 360/1024/1280/1440/1920 L/D).

## 1. Approach

Four extensions, no new component, no new token. Rules:

| R | Rule |
|---|---|
| R-1 | **Default = 3.61.0.** A new input or hook unset renders the 3.61.0 DOM and computed styles. New CSS only matches a new class (`lc-alert--solid`, `lc-chat--no-avatars`) or reads a hook with the old value as fallback. No new `@if`/`@else` branch in the description-list template (every branch adds a comment anchor; AC-20 pins them): `iconLabel` is attribute bindings only. |
| R-2 | Names fixed by the requester are used as given (`surface`, `'tint' \| 'solid'`, `iconLabel`, `--lc-app-page-aside-padding-inline`, the `--lc-chat-*` names). |
| R-3 | Hooks follow the kit pattern "read, never declared": `var(--lc-x, <3.61 value>)` at the use site, so a value on the host or any ancestor wins (as `--lc-alert-bg`, 3.43, and `--lc-app-page-*`). |

**Decisions the dispatcher asked for**

| Question | Decision | Why |
|---|---|---|
| Solid look (AC-8/9) | Two background layers: the variant tint (or `--lc-alert-bg`) as a one-colour `linear-gradient` image over `background-color: var(--color-floating-bar-surface, var(--color-surface))`; `box-shadow: var(--lc-alert-shadow, var(--shadow-floating-bar))` | Exactly the requester's workaround and `lc-bottom-nav` floating (same tokens, same shadow hook pattern `--lc-bottom-nav-shadow`). Layering keeps the tint values in one place, so the four variants and a custom `--lc-alert-bg` all become opaque without new colours. In light the fill equals the 3.61 tint over a white page (the base is `#fff`), so the reviewed light values carry over. |
| Alert hook | **One** new hook `--lc-alert-shadow` (read only with `solid`). No surface hook | `none` drops the shadow when the alert sits in an already lifted box (the shell's `[shell-bottom-bar]`). A different opaque fill is already possible: an opaque `--lc-alert-bg` covers the surface (AC-11). |
| Chat padding (AC-13) | All 10 `--lc-chat-*` spacing hooks of the 3.61 block become read-with-fallback (spec assumption: same defect, same mechanism). `--lc-chat-content-width` stays declared (driven by `contentWidth`) | Fixing two of ten would leave the same trap for the next consumer; the change is invisible by default (same fallback values). |
| Connector (AC-14) | **No `statusRail` input**: with `showAvatars=false` the root gets `lc-chat--no-avatars` and `.lc-chat__marker::before` is not drawn | Without avatars there is no rail column: agent turns have no dot, so a status marker is the only one and its line runs into the next turn's text. An input would only ever be `false` together with `showAvatars=false`. |
| Docked window recipe (AC-17) | Aside hook `0px`, the window head pads itself 16 px, `lc-chat` borderless with both chat hooks at `16px` | Prototype (`p1.log`): head text, first message and composer all at 16 px from the aside's inner edge at 1280 and 1440, no overflow (sw = cw = 359/399). The alternative (aside 16 + chat 0) puts the history region's inset ring (−2 px) on the messages and the status halo 1–3 px into the scroll edge. AC-15/16 get their own story at 16 px (§8). |
| `iconLabel` markup (AC-18/19) | `role="img"` + `aria-label` on the existing `lc-icon` **host** (not the svg); `aria-hidden` removed there; the svg stays decorative | The host is in the prerendered HTML for every icon; a fetched icon (`calculator` is not in the inline set) has no svg on the server. `role="img"` makes the svg presentational. Chrome separates a child named by `aria-label` from the following text, so no glue node is needed (zero new DOM nodes). |

## 2. Public API

| Kind | Name | Type | Default | JSDoc (short) |
|---|---|---|---|---|
| type | `AlertSurface` | `'tint' \| 'solid'` | — | Fill of an `lc-alert`: `tint` lets the page show through; `solid` is opaque. Exported from `@lifecorner/angular-ui-kit/alert`. |
| input | `lc-alert` `surface` | `AlertSurface` | `'tint'` | Fill (3.62, finance-intelligence fragen row 10). `tint`: the variant's translucent tint, as before. `solid`: the same tint laid over the opaque `--color-floating-bar-surface`, with the floating bar's shadow (`--shadow-floating-bar`, hook `--lc-alert-shadow`), for an alert that floats over scrolling content, e.g. a bar above the bottom nav. Nothing of the page shows through; contrast stays AA in every variant and theme. `--lc-alert-bg` is laid over the surface too. `@default 'tint'` |
| host class | `lc-alert--solid` | — | absent | Set by `hostClasses()` when `surface === 'solid'` (in the prerendered HTML). |
| CSS hook | `--lc-alert-shadow` | `<shadow>` | `var(--shadow-floating-bar)` | Shadow of a `solid` alert; `none` drops it. Not read with `tint`. Add to the component JSDoc hook line beside `--lc-alert-bg`. |
| CSS hooks | `--lc-chat-thread-gap` `-messages-pad-block` `-messages-pad-inline` `-bubble-font` `-bubble-line` `-bubble-pad-block` `-bubble-pad-inline` `-header-pad-block` `-input-area-pad` `-composer-pad` | lengths (`-bubble-line` number) | 12px, 16px, 12px, 14px (`--font-size-sm`), 1.5, 8px, 12px, 8px, 12px, 8px (the 3.61 tokens) | 3.62 (fragen row 11): read on `lc-chat` or any ancestor (and on the inner `.lc-chat`, as before). List them with defaults in the class JSDoc. Note there: lengths with a unit (`0px`, not `0`): the thread gap is used in `calc()`. `-input-area-pad` and `-composer-pad` take a `padding` shorthand (`12px 0px`). |
| CSS hook | `--lc-app-page-aside-padding-inline` | `<length>` | `40px` | 3.62 (fragen row 13): both inline paddings of the right column from 1280 px (also with `asideFill`); block padding unchanged. With `asideFill` the column is a scroll box that clips at its padding edge: keep at least 4 px (the kit's 2 px ring + 2 px offset) when a focusable element sits on the column's edge, or let that element pad itself. Add to the "CSS hooks" list in the `AppPageComponent` JSDoc. |
| item field | `DescriptionListItem.iconLabel?` | `string` | `undefined` | Accessible name of `icon` (3.62, fragen row 14), e.g. „von der KI berechnet“: the icon is then announced before the value (`role="img"` with this `aria-label`, in the prerendered HTML) and in a clickable row's name. Unset, empty or whitespace: decorative as before. Ignored without `icon`, with `statusTone` (which replaces the icon) and on a `total` with `values`. The look doesn't change. `@default undefined` |
| internal | `lc-chat--no-avatars` | class on `.lc-chat` | absent | `[class.lc-chat--no-avatars]="!showAvatars()"`; not public API. |

**Default rendering unchanged:** no host class without `surface="solid"` (alert); hooks unset resolve to the literal 3.61 values (chat, app-page); `lc-chat--no-avatars` only with `showAvatars=false` (AC-14 allows that change); `iconLabel` unset binds `aria-hidden="true"` and no `role`/`aria-label`, so the icon host serialises as in 3.61 (check the attribute order with an `outerHTML` pin; keeping the static `aria-hidden="true"` and overriding it with `[attr.aria-hidden]` is one way to keep the order). Markdown output changes only in the AC-1…3 cases (§3.1).

## 3. Anatomy and layout

### 3.1 `lc-markdown` (AC-1…6)
The output of a run with no blank line equals the output with one: `Intro:\n- a\n1. b` → `<p>Intro:</p>` `<ul><li>a</li></ul>` `<ol><li>b</li></ol>`; `- a\n\npara` → `<ul>…</ul><p>para</p>`. Spacing then comes from the existing rules, nothing new: default/`compact` `p` margin `0 0 1em` / `0 0 0.5em`, lists `0 0 1em` / `0 0 0.5em`; `variant="chat"` block gap `var(--lc-chat-content-block-gap, 6px)`, no margin on the last child. A whitespace-only text node that moves from inside `</ul>` to between blocks is not rendered (AC-4: whitespace ignored).

### 3.2 `lc-alert surface="solid"` (AC-7…12)

```
360 px, story „Floating Over A Scrolling Page“ (layout fullscreen, viewport 360 × 900)
┌──────────────── 360 ────────────────┐
│ page (scrolls): h1, text, striped    │
│ figure, dark band, table             │
│16┌───────────── 328 ─────────────┐16 │ lc-alert surface="solid", variant info,
│  │16 (i)24 12 Frage läuft    ×  16│  │ radius --border-radius-md, border 1 px
│  │           Die Antwort wird …   │  │ (variant), shadow --shadow-floating-bar
│  │           [Abbrechen] (sm)     │  │ action row below the text (16–30rem rule, 3.35)
│  └────────────────────────────────┘  │
│   8 px gap                           │
│  ┌── lc-bottom-nav floating [fixed]="false", 328 × 74 ──┐
│  └──────────────────────────────────────────────────────┘
│   16 px + env(safe-area-inset-bottom)│
└──────────────────────────────────────┘
From 1024 px: the same stack, max-width 560 px, centred.
```
The stack is the requester's: `position: fixed; inset-inline: 16px; bottom: calc(16px + safe area); display: flex; flex-direction: column; gap: 8px`. Geometry of the alert is identical to `tint` (only colours and the shadow change): narrow (< 16rem), stacked and link-action layouts keep every rect (AC-12).

### 3.3 `lc-chat` (AC-13, AC-14)
Padding: `.lc-chat__messages` 16 px block / 12 px inline, `.lc-chat__input-area` 12 px, header 8 px / 16 px (fixed), composer 8 px. With both hooks at 16 px on the host: messages 16 px inline, input area 16 px on all sides; an agent message's text then starts 16 + 14 (marker) + 12 (gap) = 42 px from the chat's inner edge instead of 38, the composer 16 px instead of 12.
Status rail with `showAvatars=false`: the marker column (14 px) stays where it is (bubble x unchanged), status icon 16 × 16 with its 2 px surface halo, the 1.5 px connector (`::before`, from 8.8 px down to the next turn) is gone. `showAvatars=true`: line as 3.61.

### 3.4 Docked agent window and aside padding (AC-15…17)

```
1280 px: aside x 920, w 360, border-left 1 (1440: x 1040, w 400; 1920: w 460)
padding-top max(16, pad-top − 32) = 24 (1440: 40), bottom 40 — unchanged
┌│──────────────── 359 ────────────────┐
││16 Fragen (h2, 22 px)   [Neue Unterhaltung]16│  ← head pads itself 16 px
││┌ lc-chat [bordered]=false [showHeader]=false ┐
│││16 JB  Welche Monate …               16│ │  ← --lc-chat-messages-pad-inline: 16px
│││16 ●  Assistent  Für 2026 fehlen …   16│ │
│││──────────────────────────────────────│ │
│││16 ┌ composer ──────────────────┐   16│ │  ← --lc-chat-input-area-pad: 16px
││└───────────────────────────────────────┘ │
  --lc-app-page-aside-padding-inline: 0px on lc-app-page
```
Story „Aside Padding DE“: hook `16px`; a full-width `lc-button` sits flush on both inline edges; its ring (2 + 2 px) ends 12 px inside the aside's padding box.

### 3.5 `lc-description-list` `iconLabel` (AC-18…21)
No geometry change: the icon stays 1em (md 14, sm 12 px), 4 px before the value, in the value's ink. Markup of a labelled icon (rows and stacked alike):
`<span class="lc-dl__icon-row"><lc-icon class="lc-dl__icon" size="xs" role="img" aria-label="von der KI berechnet"><div …><svg aria-hidden="true">…</svg></div></lc-icon><span class="lc-dl__icon-text">12.345,00 €</span></span>`

## 4. States

| Component | States |
|---|---|
| Alert `solid` | Rest, × hover (variant hover tint over the opaque fill), × and link `:focus-visible` (2 px `--color-primary-500` ring, 3.36 min), dismissed (fade 0.15 s, off under reduced motion, as now), `alertdialog` host ring. Long German titles wrap as `tint` does; narrow layout below 16rem unchanged. Empty: no message → body as today. |
| Chat | Hooks change only spacing; long German words in bubbles break as before (`break-word`). Status error/warning/info/success all lose the line with `showAvatars=false`; streaming dot pulse unaffected (only with avatars). |
| App page | Hook unset: 40 px. Below 1280 px the aside is hidden as before (no effect). `asideFill` scroll box: rings inside when hook ≥ 4 px. Long German head („Rechenzentrumsdienstleistungen“) wraps inside the 16 px padding. |
| Description list | Clickable row hover/focus unchanged; label read in the row's name. Long values wrap as before; the icon never ends a line alone (D-1). |

## 5. Theming

`solid` fill = variant tint over `--color-floating-bar-surface` (light `#ffffff`, dark `#14222e`); shadow light `0 10px 30px -10px rgba(13,53,61,.28)`, dark `0 14px 36px -12px rgba(0,0,0,.6)`. Computed (`c1.log`, WCAG formula on the composited fill):

| Variant | Fill L / D | Text L / D | Link L / D | Link hover L / D | Icon L / D | × on hover tint L / D | Ring L / D |
|---|---|---|---|---|---|---|---|
| info | 224,230,236 / 26,45,60 | 14.13 / 13.01 | 4.95 / 8.87 | 7.28 / 10.41 | 8.09 / 8.73 | 10.59 / 10.95 | 3.48 / 7.49 |
| success | 241,244,238 / 35,50,55 | 16.00 / 12.25 | 5.60 / 8.35 | 8.24 / 9.80 | **4.78** / 6.49 | 13.88 / 9.11 | 3.94 / 7.05 |
| warning | 251,242,228 / 49,52,49 | 15.95 / **11.63** | 5.58 / 7.93 | 8.21 / 9.31 | 5.42 / 5.61 | 13.94 / **8.08** | 3.93 / 6.70 |
| error | 241,221,221 / 39,31,42 | **13.66** / 14.63 | **4.78** / 9.97 | **7.03** / 11.71 | 9.69 / 8.02 | 9.59 / 13.78 | **3.36** / 8.42 |

Minima: text 11.63, link 4.78, icon 4.78, × (glyph = text colour) 11.63 at rest / 8.08 on hover, ring 3.36. All ≥ AA. No new token.

```scss
// sketch — tint values live once in a SCSS map read by both rules
.lc-alert--solid { box-shadow: var(--lc-alert-shadow, var(--shadow-floating-bar)); }
.lc-alert--solid.lc-alert--#{$v} {            // (0,2,0) beats the variant rule
  background-color: var(--color-floating-bar-surface, var(--color-surface));
  background-image: linear-gradient(var(--lc-alert-bg, #{$tint}), var(--lc-alert-bg, #{$tint}));
}
@media (forced-colors: active) { .lc-alert--solid { background-image: none; } } // Canvas + CanvasText border
```
Chat, app page, description list: no colour change. Forced colours: the dl icon keeps the text colour; the alert border stays a system colour (1 px).

## 6. Accessibility

- **Alert:** semantics, roles (`alert`/`status`/`alertdialog`), × name and 44 px hit area unchanged. `solid` raises no contrast below AA (§5). The shadow is decoration; in forced colours the box is Canvas with a system-colour border.
- **Chat:** status messages keep the icon, the sr-only prefix, `role="alert"` (error) and `aria-live`; removing the line removes no information (decorative). Tab order: history region, composer field, buttons (unchanged).
- **App page:** focus rings of controls on the aside's edge stay whole with hook ≥ 4 px (AC-16), also in forced colours (outline → `Highlight`).
- **Description list:** `role="img"` + `aria-label` on the `lc-icon` host; nothing above it `aria-hidden`; svg inside presentational. Names (story item „Abweichung zum Plan“ = „+12.345,00 €“): `dd` content „von der KI berechnet +12.345,00 €“; clickable row button (`aria-labelledby` term + value) „Abweichung zum Plan von der KI berechnet +12.345,00 €“ (AC-19's commas stand for the pauses between the three parts; the computed name joins them with spaces). axe `role-img-alt` passes. If a name engine glues label and value („berechnet+12.345“), add a 0 px glue without a DOM node: `.lc-dl__icon[role='img'] + .lc-dl__icon-text::before { content: ' '; font-size: 0; white-space: nowrap; }` (nowrap on the space's own box: no break between icon and value in `rows`).
- No new motion; no new targets.

## 7. Texts

No built-in string is added. Story strings:

| Story | EN | DE |
|---|---|---|
| Floating alert | „Question in progress“ / „The answer is being written. You can keep reading the page.“ / „Cancel“; nav Today, Household, Documents, Finances, Settings | „Frage läuft“ / „Die Antwort wird geschrieben. Sie können die Seite weiter lesen.“ / „Abbrechen“; nav as `barDE` (app-shell stories) |
| Lists | „Next steps:“, „Export the bank CSV“, „Check the date range“, „Import the statement“, „Confirm the totals“, „A paragraph after the list.“ | „Offene Punkte:“, „Kontoauszug für März hochladen“, „Zeitraum prüfen“, „Auszug importieren“, „Summen bestätigen“, „Rechenzentrumsdienstleistungsvereinbarung prüfen“, „Ein Absatz nach der Liste.“ |
| Chat status | — | „Abgebrochen. Bis hierher belegt:“, „Diese Antwort konnte ich nicht mit Zahlen belegen.“, error „Die Verbindung ist abgebrochen. Bitte fragen Sie erneut.“ |
| dl | — | iconLabel „von der KI berechnet“; terms „Kostenstelle“, „Ist-Kosten“, „Abweichung zum Plan“, „Prognose Dezember“ (+ badge „Schätzung“), total „Summe Abweichungen“ |

## 8. Stories

| Story | Expected ID | Args / setup | Shows |
|---|---|---|---|
| Lists Without Blank Lines | `components-markdown--lists-without-blank-lines` | 4 cards (grid `minmax(300px, 1fr)`, gap 16): default variant without / with blank lines, `variant="chat"` without / with (chat card padding 12, surface) | AC-1…4, AC-6: pairs render the same; paragraph → list gap equal; a task list and a nested list after a paragraph line; a paragraph after a list |
| Lists Without Blank Lines DE | `…--lists-without-blank-lines-de` | same, `lang="de"`, German text with the long compound | AC-6 German at 360 |
| Floating Over A Scrolling Page / … DE | `feedback-alert--floating-over-a-scrolling-page`, `…-de` | `layout: 'fullscreen'`; page 2,000 px; fixed stack §3.2; argTypes `surface` (select, default in this story `solid`) | AC-8, AC-12; toggle to `tint` shows the problem |
| Solid Surface | `feedback-alert--solid-surface` | panels Black `#000` / White `#fff` / Stripes (`repeating-linear-gradient(45deg, var(--color-primary-700) 0 8px, var(--color-warning-default) 8px 16px)`), each 4 variants `solid`, padding 16, gap 8; a Stripes panel with `tint`; a Hooks panel (stripes): translucent `--lc-alert-bg: color-mix(in srgb, var(--color-primary-500) 14%, transparent)` + `--lc-alert-border: var(--color-primary-500)` + `--lc-alert-icon: var(--color-on-primary-subtle)`, and opaque `--lc-alert-bg: var(--color-surface-sunken)`, both `info` with title and message and no link action (`c2.log`: text 12.86 / 16.12 L, icon 6.62 / 9.23 L, ring 3.17 / 3.97 L, all ≥ 9 in dark; a link would be 4.50 on the 14 % tint); grid `minmax(300px,1fr)` | AC-8 (pixels equal across panels), AC-9, AC-10, AC-11 |
| Status Without Avatars DE | `components-chat--status-without-avatars-de` | `showAvatars` arg (default `false` here), user turn, info „Abgebrochen. Bis hierher belegt:“ + answer, user turn, info not-proven sentence, error turn; fixed dates | AC-14 |
| Padding Hooks DE | `components-chat--padding-hooks-de` | 3 chats 360 px high, grid `minmax(300px,1fr)`: default; hooks 16px on `lc-chat`; hooks 16px on an ancestor `div` (titles „Standard (12 px)“, „16 px am Element“, „16 px am Vorfahren“) | AC-13 |
| Docked Agent Window DE | `layout-app-shell--docked-agent-window-de` | as *Aside Fill With Chat DE* + §3.4 recipe, `asideLabelledby` on the h2, ghost `sm` button „Neue Unterhaltung“ | AC-17 |
| Aside Padding DE | `layout-app-shell--aside-padding-de` | `asideFill`, hook `16px`, h2 „Werkzeuge“, `lc-button fullWidth` „Neue Frage stellen“, a bordered chat | AC-15, AC-16 |
| Icon With A Label | `components-description-list--icon-with-a-label` | `lang="de"`; arg `iconLabel` (default „von der KI berechnet“) applied to the `calculator` items; cards rows·md, stacked·md, rows·sm, rows·md·clickable | AC-18…21 |

All new stories: argTypes with `description` and `table.defaultValue`; static dates; no `surface` in the alert meta `args` (argTypes only).

## 9. Verification

| AC | How | Expected |
|---|---|---|
| 1–5 | unit (developer), exact HTML / DOM queries, `sanitize` both | as spec; `UNCHANGED` table untouched |
| 6 | Lists stories at 360/1280 L/D, `--measure` p.bottom→list.top per pair, `ul > :not(li)`, `--axe` | pair gaps equal (default 1em = 16 px, chat 6 px); 0 non-`li`; axe 0 |
| 7, 9 | unit (host class, computed `box-shadow`, two background layers) + manifest | `lc-alert--solid` in serialised host |
| 8 | Solid Surface shot (`--full`) L/D: PNG pixels at 6 points per alert (±6 px inside each corner and edge midpoint, clear of text) equal across Black/White/Stripes; Floating story at `scrollY` 0 and 400: alert box pixels equal; `tint` panel differs | identical |
| 10 | contrast test like `theme-contrast.spec.ts` on the composites | ≥ §5 values |
| 11 | Hooks panel + `--forced-colors` shot | translucent hook opaque; FC border system colour, text readable |
| 12 | `--compare` all 21 alert stories vs `baseline`; class toggle on Narrow/Stacked/Link stories: all alert rects equal | 0 differ |
| 13 | Padding Hooks at 360/1280: computed paddings; `--compare` chat stories | 16/16 vs 12; others identical |
| 14 | unit (`getComputedStyle(marker, '::before').display`), story, `--compare` | `none` with `false`; default identical |
| 15, 16 | Aside Padding at 1280/1440/1920 L/D + FC: aside padding-inline, button ring rect vs aside padding box (focus) | 16 px; ring 12 px inside; unset 40 px (`baseline-shell` identical) |
| 17 | Docked window at 1280/1440: x of h2 text, first `.lc-chat__message`, composer vs aside inner edge; `scrollWidth = clientWidth` | 16 / 16 / 16; no overflow |
| 18–20 | unit (role/label/hidden, prerender, anchors), `computeAccessibleName` | §6 names |
| 21 | Icon With A Label default vs `iconLabel: ''` (`--measure` updateStoryArgs) at 360/1280 L/D + FC: hashes; `--axe` | identical; axe 0 |
| 22, 23 | manifest + tools tests; gates (developer) | green |

## 10. Change note 2026-12-18 (review r1 #2, owner: fix in 3.62.0): bottom-nav labels in narrow columns

Chosen from the developer's measured options (build.md §Round 2, `tmp/086/r2/nav-opt.log`, option C = "11 px inside its column"); plus a documented label budget. Overlap is the failure to remove: overlapping ink is unreadable, a wrapped or hyphenated label keeps every glyph. No API, no new token, no new story.

| Item | Rule |
|---|---|
| Container | `.lc-bottom-nav__entry { container: lc-bottom-nav-entry / inline-size; }` (entry is `flex: 1 1 0; min-width: 0`, its width never comes from content) |
| Narrow column | `@container lc-bottom-nav-entry (width < 67px)` → `.lc-bottom-nav__label { --_reach: clamp(-4px, 32px - 1.5rem, 0px); font-size: var(--font-size-2xs, 0.6875rem); }` = 11 px (same fallback form as `lc-pipeline`; no global token). Line height 1rem, weight, `overflow-wrap: anywhere`, `hyphens: auto` unchanged |
| Why `clamp(…, 0px)` | the label never reaches into a neighbour (reach 0 up to a 21.3 px root); the 150 %/200 % text gutter (−4 px from a 24 px root, AS-31) stays as today |
| Why 67 px | from 67 px the widest 12 px label in the stories („Dokumente“ 66.2) fits its own column; 4 floating items at 320 (68) and 5 docked items at 360 (68.8) keep today's rendering |
| Wide columns (≥ 67 px) | unchanged, byte-identical (all 2–4-item bars, 5 docked items from 360, every bar ≥ 1024 except stories that pin the bar width) |
| Docs | SCSS comment above `.lc-bottom-nav__label` and the component JSDoc: „In columns under 67 px (five items at 360 px) labels are 11 px and stay inside their column. One line holds about 60 px (≈ 9 characters, „Dokumente“ 61.3); a longer label wraps (hyphenated by the page `lang`) and every item grows from 74 to 86 px. Keep five-item labels to one short word.“ Same sentence in the *Five Destinations* story description |

Expected (nav-opt option C; reproduce with the label/column measure, gaps = ink between neighbouring label boxes):

| Story | 320 | 360 | 375 |
|---|---|---|---|
| *Floating Over A Scrolling Page* (EN) | bar 86, Household/Documents 2 lines, gaps ≥ 3.4 | bar 74, one line, gaps 16.5 / 2.8 / 7.7 / 15.8 | bar 74, gaps ≥ 5.8 |
| *… DE* | bar 86, gaps ≥ 9.4 | bar 86 („Einstellun-gen“ as in 3.61), gaps ≥ 7.4 | bar 86, gaps ≥ 10.4 |
| *Five Destinations* (61.6 px columns) | bar 74, gaps ≥ 5.9 | same | same |
| *Overflow More* | bar 74, gaps ≥ 7 | same | same |

Every label box inside its column (±0.5 px) wherever the column is < 67 px; `font-size` 11 px there, 12 px elsewhere. *Floating Large Text* / *Item Counts Large Text*: neighbouring label ink ≥ 4 px (AS-31, as today). Contrast unchanged (same inks, 11 px = normal text, label ≥ 7.56 L / 10.45 D floating).

Accepted limits (backlog, not findings): EN 360 Household↔Documents 2.8 px of ink (about one word space at 11 px; icons and pills separate the items); EN at 320 without a hyphenation dictionary breaks „Househol|d“ mid-word (legible, no overlap). A consumer with five long labels shortens them (budget above).

Verification: `--compare=tmp/story-shots/086/baseline-nav` (18 stories: 16 bottom-nav + 2 floating alert, 320/360/1024/1280 L/D, current build a3634c6) and `--compare=tmp/story-shots/086/baseline-nav-shell` (30 app-shell, 320/360 L/D). Expected to differ: only shots with a five-item bar whose columns are < 67 px (*Five Destinations*, *Overflow More*, the two floating-alert stories at 320/360, any shell story with such a bar); everything else identical (chat timestamps in shell stories = known noise). A unit spec pins the container declaration and the narrow-column rule in the compiled styles.

## 11. Change note 2026-12-18 (review r3 #5 = §10 error, r3 #6 = owner: lazy German overlap in 3.62.0)

§10 was incomplete: it budgeted the regular label but not the bold current one. 11 px bold „Dokumente“ is 64.0 px, „Documents“ 63.5 (regular 61.3 / 60.9) in a 61.6–62 px column, so with reach 0 it wraps („Dokumen-te“) and the bar grows 74 → 86 px whenever that item is current (`tmp/story-shots/086/r3-review/v6.log`; 3.61 kept it on one line by reaching into the neighbours). Any reach cut moves this band to other widths (12 px bold „Dokumente“ 69.2 in the 68–69 px columns of four floating items at 320 or five docked at 360). The lazy German overlap (−4.0 / −4.7 / −5.4 px at 320 / 360 / 375) is the reach itself: two wrapped labels each fill column + 8 px. Its story also has no `lang`, so nothing hyphenates („Haushaltsübersich|t“). Fix: two invariants, no thresholds. No API, no token, no new story.

| Item | Rule |
|---|---|
| 1. A label never leaves its column | base `.lc-bottom-nav__label { --_reach: clamp(-4px, 32px - 1.5rem, 0px); }` (was `…, 8px`): 0 at 100 %, the −4 px gutter from 150 % unchanged (AS-31). The `@container (width < 67px)` rule keeps only `font-size: var(--font-size-2xs, 0.6875rem)` (its reach line is now the base value) |
| 2. A label is as wide current as not current | `.lc-bottom-nav__item--current .lc-bottom-nav__label`: no `font-weight` change (stays `--font-weight-medium`); emphasis painted: `text-shadow: 0.03em 0 0 currentColor, -0.03em 0 0 currentColor` (0.33 px at 11 px, 0.36 at 12, 0.66 at 22; paint only, ≈ semibold). Ink colour unchanged (`--_current-fg`), so contrast unchanged |
| Forced colours | the UA drops `text-shadow`; `@media (forced-colors: active) { .lc-bottom-nav__item--current .lc-bottom-nav__label { font-weight: var(--font-weight-bold, 700); } }` keeps today's FC cue (width may change there, accepted) |
| Story *Lazy Side Navigation (German)* | `lang="de"` on `<lc-app-shell>` (EN story unchanged) and the recommended soft hyphens: `household: 'Haushalts­übersicht'`, `settings: 'Benachrichtigungs­einstellungen'`; one sentence in its description: „Long compounds carry a soft hyphen at the joint; browsers hyphenate only words in their dictionary.“ |
| Docs | SCSS comment above `.lc-bottom-nav__label` (replace the reach paragraph), class JSDoc and the *Five Destinations* description, label-budget sentence: „Labels never leave their column, so neighbours never overlap, and a current label is as wide as before (its emphasis is painted), so selecting an item never re-wraps the bar. In columns under 67 px (five items at 360 px) labels are 11 px; one line holds about 61 px (≈ 9 characters, „Dokumente“ 61.3). A longer label wraps (hyphenated by the page `lang`) and every item grows from 74 to 86 px. Keep labels to one short word; give a long compound a soft hyphen at the joint (`'Haushalts­übersicht'`).“ Current-item bullet (JSDoc l. 59–60, story l. 107, SCSS l. 173): „bold“ → „emphasised (painted, bold in forced colours)“ |
| Spec | `bottom-nav.narrow-label.spec.ts`: the base-rule test now pins `0px` (stated reason: §11), the narrow block pins font-size only; new assertions: current label has no `font-weight` but the `text-shadow`, FC block restores bold |

Expected (prototype by CSS injection on the current build, `r3-review/v7.log` sweep: 48 nav/shell/alert stories × 320/360/375/768; `v8.log` for the story change):

| Check | Expected |
|---|---|
| Bar height for every choice of current item (`rule-measure.js` → `hs`) | one value per bar everywhere (today 14 bar/width cases jump, e.g. *Five Destinations* 74/86, *Full Height Nav* 320 86/74, *Item Counts Large Text* 768 85/117) |
| Label rect outside its column (`out`) | ≤ 0.5 px in every bar at every width |
| Smallest ink gap between neighbours (`min`) | ≥ 2.2 px everywhere at 100 %; ≥ 5.4 at 150/200 % (AS-31 ≥ 4) |
| Bar heights for the stories' own current item | unchanged, except *Full Height Nav* 320 86 → 74 („Übersicht“ current no longer wraps) and *Lazy Side Navigation (German)* |
| *Lazy Side Navigation (German)* 320 / 360 / 375 | bar 102 / 102 / 102 (86 from 414), „Haushalts-|übersicht“, „Benachrichti-|gungs-|einstellungen“, gaps 19.1 / 32.5 / 37.5 (today −4.0 / −4.7 / −5.4) |
| Floating EN/DE, *Five Destinations*, *Overflow More* | as §10 table (EN 360 gaps 16.5 / 2.8 / 7.7 / 15.8, bar 74); *Five Destinations* min gap 5.9 → 7 |
| 1024 sidenav of the lazy stories | ellipsis as before (AC-11); soft hyphen invisible |

Hash compares against `tmp/story-shots/086/r3-nav` / `r3-nav-shell` (same Storybook, before §11) are expected to differ in every shot that shows a current bottom-nav label (painted emphasis), so verify by `rule-measure.js` instead; the EN lazy story and stories without a bar stay identical. FC: one run of *Floating* and *Five Destinations* at 360 with forced colours, current label `font-weight` 700.

Accepted limits (backlog, not findings): a raw compound without a soft hyphen that is wider than its column breaks anywhere when the browser's dictionary lacks it, and two such neighbours can sit 2–4 px apart (raw lazy labels: 4.3 / 2.2 / 3.6, never overlapping); EN 360 Household↔Documents 2.8 px; EN 320 „Househol|d“. Rule 1 makes all three overlap-free; the label budget and the soft-hyphen advice cover the rest.
