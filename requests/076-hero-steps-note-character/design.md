# Design 076: lc-hero aurora and curved edge, lc-steps, lc-note, lc-device-frame-notes, two Edu poses

- **Status:** ready
- **Spec:** [spec.md](spec.md) — AC-1 … AC-22 · target 3.55.0 (minor) · measured on main `5e9fac4` (3.54.0)
- **Baselines:** `tmp/story-shots/076/baseline/` (372 shots, 360/1024/1280 × L/D: 18 hero + 4 hero-hosting area-map/chip + 4 inverse button stories, 11 device-frame, 23 character, horizon *With Figure*, app-shell *Figure On The Horizon*; hero and frame rects in `baseline-{a,b}.log`).
- **Change note (owner decision 2026-12-07 16:14, log.md):** P-1 (a static `title` on `<lc-hero>` stays on the host as a native tooltip) ships in 3.55.0: **D-13** below, with its API row (§2), §6 and a §9 row. Nothing else changes.
- **Change note 2 (2026-12-07, review round 1 + item 6):** owner decisions of 16:27 (P-2) and 20:04 (item 6). **Part B** at the end adds D-14 (P-2: no host `title` on 11 more components) and D-15 … D-20 (item 6: `lc-header` loads its user menu lazily, AC-23 … 30). Part A (D-1 … D-13) is unchanged; the review of its build is `review.md` round 1. Extra baselines: `baseline/` + 342 header and app-shell shots (`baseline-hdr.log`, trigger and header rects), `baseline-p2/` (P-2 stories at 1280 light, host-title counts in `baseline-p2*.log`).
- **Change note 3 (2026-12-08, owner decision 01:11, review round 2):** F-2 and F-3 ship in 3.55.0. **Part C** at the end adds D-21 (F-2: Tab or Shift+Tab while an open is pending cancels it, also past the last tab stop; one cancel wording in all docs) and D-22 (F-3: the Storybook preview's router no longer reports `NG04002`). D-19 is amended by D-21; nothing else in Parts A and B changes. No new baselines: the round-2 references (`baseline/` 342 header/app-shell shots, `baseline-p2/`) stay the references.
- **Change note 4 (2026-12-08, review round 3, F-4):** D-21 was wrong to exclude **Alt**. Its premise ("the OS takes Alt+Tab") holds on Windows and Linux, where that Tab never reaches the page, but not on macOS: Option+Tab is how Safari (default settings) and Chrome reach every button and link, and Chromium moves the focus on Alt+Tab (review X6: focus past the last stop, menu opened 3 s later on item 1). D-21 now cancels on `Tab` **without `ctrlKey` or `metaKey`** (Shift and Alt allowed), the same rule by which Blink and WebKit move the focus (X5: Ctrl+Tab moves nothing). §C1 D-21 row, the code comment and §C3 are corrected; texts (§C2) unchanged.
- **Prototypes:** `tmp/story-shots/076/proto/` (`steps.js`, `notes.js`, `notes-hero.js`, `hero-base.js`, `poses.js`; every §3 value below comes from these runs).

## 1. Approach

| # | Decision | Reason |
|---|---|---|
| D-1 | **Aurora** is a 10th `HeroColor`, written as its own `.hero--aurora` rule **after** the `$hero-colors` loop (not in the map). Three layers: `radial-gradient(60% 80% at 85% 0%, primary-600 #1a6a79 0%, transparent 100%)`, `radial-gradient(55% 70% at 0% 110%, primary-700 #144f5b 0%, transparent 100%)`, `linear-gradient(160deg, #0f3e47 0%, #082328 100%)`; `--_lc-hero-band-from: #0f3e47`. | The 9 loop rules stay byte-identical (AC-1, AC-20), and `hero.contrast.spec`'s `rule('.hero--<color>')` keeps finding them. Brand teal only, so it stays calm. Every stop is a 6-digit hex and every layer fades into `transparent`, which interpolates premultiplied. So any composite is, channel by channel, at most the channel-wise maximum of the stops (#1a6a79), and white text gets **≥ 6.21:1** everywhere on the band (§5). A violet tail (accent-violet, as in the dark app sky) was computed and dropped: it gives 5.64, and only 4.73 under the grid. |
| D-2 | `variant="light"` + aurora = a **pastel aurora**: primary-200 #c1e3e9 / primary-100 #e0f1f4 glows over `linear-gradient(160deg, #f0f8fa, #e0f1f4)`. | Every colour has a pastel. Without one, the light variant's dark ink would sit on the dark aurora. On the darkest stop the light variant's own inks measure ≥ 4.72. |
| D-3 | **Grid:** new boolean input `grid`. It draws only on `.hero--aurora.hero--grid:not(.hero--light)`: a `::before` (`inset: 0`, `z-index: -1`, `pointer-events: none`) with two 1 px `rgba(255,255,255,.08)` line gradients, `background-size: 56px 56px`, `background-position: 50% 0`, faded by `mask-image: radial-gradient(90% 100% at 85% 0%, #000, transparent)`. That hero gets `isolation: isolate`. | A pseudo-element has no node in the accessibility tree and sits behind the content (AC-2). The prototype shows the grid at the glow and gone at the text. White on a grid line at the lightest point is 5.20. It stays 56 px at 200 % text because it is decoration. Other colours ignore it, so no other band's contrast changes. |
| D-4 | **Curve:** new input `edge: 'straight' \| 'curve'`. `curve` adds an `::after` ellipse in `var(--lc-hero-edge-color, var(--color-background))`: `inset-inline: -25%`, top `calc(100% - d)`, height `7.856·d`, `border-radius: 50%`. That is a circle-like arc (rx 75 % of the width, ry 3.928·d, centre 2.928·d below the edge) that rises d px into the band and meets both bottom corners. d = the band's **bottom padding − 8 px** (table §3). | The spec asks for an arc painted "in the colour of the page surface", and a painted ellipse has a crisp anti-aliased edge. A radial **mask** was rejected: its 1 px stop band is horizontal, so across the shallow arc the edge is 0.2 to 1.6 px soft or stepped. The hook lets a page whose next section isn't the page colour (`lc-section background="gray"`) match it. The arc stays in the padding, so the height is unchanged (prototype: 417.08 → 417.08 at 360, 381.36 → 381.36 at 1280) and it starts 8 px below the content box, which leaves room for a 2 + 2 px focus ring (AC-8). |
| D-5 | Classes `hero--grid` and `hero--edge-curve` are added **only** when set. Defaults add no class, no DOM and no rule. | The default class string and DOM stay byte-identical (AC-9, AC-20). |
| D-6 | **`lc-steps`** (new entry `steps`) renders `<ol role="list">` with one `li` per `StepsItem {label, description?}`, from a data input only. Orientation comes from a **length switch, not a query**: `--_lc-steps-h: clamp(0px, (100cqi - var(--lc-steps-breakpoint, 48rem)) * 10000 + 10000px, 10000px)` is 0 px below the breakpoint and 10000 px from it (host = `container-type: inline-size`). It drives `flex-basis` (li `max(0px, 100% - h)`, text `min(100%, h)`), connector border widths (`max(0px, 2px - h)` vertical, `min(2px, h)` horizontal) and the label's top padding. | A CSS hook can't feed `@container`/`@media`, but AC-11 asks for "a hook for the breakpoint". The switch gives a real length hook that a page may also set in its own media query. No JS, correct in prerendered HTML. The prototype is vertical at 360 and horizontal at 1024/1280 with 4 DE steps, `scrollWidth` = `clientWidth`. Gaps need no switch: the list's `gap: 1.5rem` is the row gap when vertical and the column gap when horizontal. `orientation` `vertical`/`horizontal` pins the switch to 0 / 10000 px. |
| D-7 | The step number is **visible text, exposed once** (no `aria-hidden`). `list-style: none`, so there is no `::marker`. | The page copy can say "Schritt 3", and a screen reader then hears the same number. Read once, never twice (AC-10). `role="list"` keeps the list in Safari/VoiceOver with `list-style: none`. |
| D-8 | **`lc-note`** (new entry `note`): host `display: block` → `div.lc-note` (column flex: optional chip, `p` title, `p` detail, default slot). It follows the theme. **In `lc-hero` it takes the light palette in both themes** through a separate rule `lc-hero lc-note { @include -light-theme-colors; }` in `_theme-light.scss`, placed after the chip list. | It is the `lc-hero lc-badge / lc-chip` pattern, so the note stays white on every band in both themes (AC-13), and white outside a band only in the light theme, like `lc-card`. It is its own block and is **not** appended to the badge/chip list: `theme-modes.spec` l.131/164 pin that list exactly. The extra full colour block costs about +115 B gzip (051: two blocks +231 B). The chip is an internal span, not `lc-chip`: in a hero, `lc-chip` reads the band's ink (white), which on a white card is invisible. |
| D-9 | `lc-note`'s `title` input; the host binding `'[attr.title]': 'null'` removes the static attribute. | Measured: `<lc-hero title="Primary">` keeps `title="Primary"` on the host (native tooltip over the band, P-1 below). The note shouldn't inherit that quirk. |
| D-10 | **Placement = new layout component `lc-device-frame-notes`** in the `device-frame` entry: default slot = one `lc-device-frame`, `[frame-notes]` = the notes list. The host is a flex-wrap row and an inline-size container. A second length switch `--_wide` compares `100cqi` with *frame width + notes width − overlap*. Wide: notes column `flex-basis: 16rem`, `margin-inline-start: -overlap`, `position: relative` (above the frame), centred on the frame. Narrow: basis 100 %, margin 0, below the frame, full width. Frame width, bezel and laptop overhang per size come from `:host:has(> lc-device-frame.lc-device-frame--<…>)` and follow `--lc-device-frame-width/-bezel/-overhang` when those are set on the wrapper or an ancestor. Overlap = overhang + bezel − 2 px (phone 4/6/8, laptop 16/22/32). | Placement needs a box wider than the frame (the notes are full width at 360), so neither a slot on the frame nor a host class on it can work. `lc-device-frame` is untouched (AC-16). Prototype: note ∩ screen = **0** in all 12 wide cases, **2 px** of bezel left between note and screen (end and start, phone sm/md, laptop sm/md). Stacked at 451 px, side by side at 452 px (phone sm). The Angular shim leaves `:has()` arguments unscoped, so the projected frame's classes match. They are host bindings, so they are in SSR HTML. |
| D-11 | **Poses** appended after `see-you`: `looks-ahead` ('Blickt nach vorn') and `peeks-around-corner` ('Schaut um die Ecke'), both *dark drawn*. Copy unchanged from life-os (main checkout = worktree, `cmp` equal). `scripts/generate-character-assets.mjs` gains the 2 POSES rows and **2 rule rows**: fill `#d5ecf0 → #173845`, stroke `#bfe0e7 → #24505e`. | The generator requires that the rule reproduce every drawn dark file byte for byte. Measured: peeks is reproduced as it is. looks-ahead throws (`fill #d5ecf0 is not in the rule`) and is reproduced exactly with these two rows (scratch run of the script's own rule). |
| D-12 | `HeroColor` and `CharacterPose` are **widened** (as the spec says). No new union. | Widening breaks only consumers that build an exhaustive `Record<…>` or `switch`. life-os uses both types only as values (grep: 6 files, return and field types). Recorded under *Compatibility*. |
| D-13 (owner, P-1) | `HeroComponent` gets the host binding `'[attr.title]': 'null'`. Expected DOM: `<lc-hero title="Willkommen" color="primary">` renders as `<lc-hero color="primary">` with `<h1 class="hero__title">Willkommen</h1>` unchanged. That holds for static `title="…"`, for `[title]` (which never wrote the attribute) and after the input changes, in the browser and in prerendered HTML. A consumer's own `[attr.title]` on the host is no longer supported (none in the kit, compat or life-os stories). | Measured on main: 65 hero hosts in 16 of the 26 baseline stories carry `title` = the heading text, a browser tooltip over the whole band that repeats the visible heading. Angular removes an attribute whose binding is `null` on the first change detection, so the static attribute is gone before SSR serialises. The `title` input, the class string, the inner DOM and every pixel stay as they are, so all 156 hero(-hosting) baseline shots must stay hash-identical. The same binding as `lc-note` (D-9). Out of scope (P-2, backlog check, not measured): 11 other components with a `title` input (accordion, alert, button, callout, card, chat, confirm-dialog, error-display, header, notification-center, page-header). |

**Brand check (AC-19): no violation.** Both files: 100 × 100, 1035 / 1463 B (≤ 30 KB), no script, style, text, href or animation. *looks-ahead*: Edu from behind, facing a rising horizon dome, arms open downward. No face, no mouth, nothing held. His ink spans y 34–86, so at 168 px the figure is about 87 px tall. *peeks-around-corner*: Edu's head and right side beside a wall, smiling mouth stroke, no speech. One arm rests on the wall's edge. That is contact with the scene, as in `in-his-corner`, not an object that he holds or reaches for. Two notes back to life-os (not blocking): the brand README's dark-rule table lacks the two horizon colours of D-11, and the drawing is mostly empty above Edu.

**Pins that change on purpose (AC-20 exception, reason AC-17):** `character.assets.spec.ts`. The pose list gets a third group `['looks-ahead','peeks-around-corner']`. The "post-only not shipped" line keeps only `amazed`. `DRAWN_DARK` +2. `darkTag` +2 rows (D-11). The colour sets gain `#bfe0e7 #d3e2e6 #d5ecf0 #e9f1f3` (light) and `#13222e #173845 #24505e` (dark). The generated header comment drops the two poses from "not shipped". If ts-jest flags `Record<HeroColor, …>` in `hero.contrast.spec.ts` (BANDS, DEFAULT, LIGHT), narrow the key type to the 9 listed colours: that is a type change, not a value change. Every other assertion stays as it is.

## 2. Public API

| Kind | Name | Type | Default | Description (JSDoc) |
|---|---|---|---|---|
| type | `HeroColor` | + `'aurora'` | — | `aurora` (3.55, G-OP1): radial teal glows over a #0f3e47 → #082328 band, dark in both themes. |
| input | `lc-hero` `grid` | `boolean` (booleanAttribute) | `false` | Draws a decorative 56 px line grid over the aurora band (`color="aurora"`, variant default or slim), behind the content and faded away from the top-end glow. Ignored on other colours and on `variant="light"`. |
| input | `lc-hero` `edge` | `HeroEdge` | `'straight'` | Shape of the bottom edge. `curve`: the next surface rises into the band as a wide arc, drawn in `--lc-hero-edge-color`. The hero keeps its height and its content keeps its padding (the arc is the bottom padding less 8 px: 8–56 px by size and width). Best with `borderRadius="none"`. Flat in forced colours. |
| host | `lc-hero` `title` attribute | — | removed | 3.55 (D-13): add to the `title` input's JSDoc: The host keeps no `title` attribute, so a static `title="…"` shows no browser tooltip over the band. |
| type | `HeroEdge` | `'straight' \| 'curve'` | — | Bottom edge of `lc-hero` (3.55, G-OP4). |
| CSS hook | `--lc-hero-edge-color` | colour | `var(--color-background)` | Colour of the curve: the surface below the hero. Set it to the next section's background when that isn't the page's. |
| component | `lc-steps` `StepsComponent` | — | — | A static numbered list of steps (3.55, G-OP8): an `ol` with 48 px numbered circles and dashed connectors, vertical below `--lc-steps-breakpoint` and horizontal from it, without JavaScript. No state, no buttons, nothing focusable (use `lc-stepper` for navigation, `lc-pipeline` for statuses). Takes its container's width (in a flex row give it `flex: 1`). |
| input | `steps` | `readonly StepsItem[]` (required) | — | The steps in order. Each is numbered from 1. |
| input | `orientation` | `StepsOrientation` | `'auto'` | `auto`: vertical while the host is narrower than `--lc-steps-breakpoint`, horizontal from it. `vertical` / `horizontal` fix the layout. |
| input | `headingLevel` | `StepsHeadingLevel \| undefined` | `undefined` | Renders each label as `h2`–`h6` with the same look. Without it, the labels are paragraphs and the component adds no headings. |
| type | `StepsItem` | `{ label: string; description?: string }` | — | One step: a short label and an optional sentence below it. |
| type | `StepsOrientation` · `StepsHeadingLevel` | `'auto' \| 'vertical' \| 'horizontal'` · `2 \| 3 \| 4 \| 5 \| 6` | — | — |
| CSS hook | `--lc-steps-breakpoint` | length | `48rem` | Host width from which `auto` steps lie horizontally. Set it on the host or an ancestor, also inside your own media query. `0` = always horizontal. |
| component | `lc-note` `NoteComponent` | — | — | An example note (3.55, G-OP11): title, detail and an optional example chip on a card with a large shadow. White on `lc-hero` bands in both themes, themed elsewhere. A plain block: put several in a `ul` (`role="list"`). |
| input | `title` | `string` (required) | — | The note's first line. A paragraph unless `headingLevel` is set. The host keeps no `title` attribute (no tooltip). |
| input | `detail` | `string` | `''` | The second line. Content projected into the note follows it. |
| input | `example` | `boolean` (booleanAttribute) | `false` | Shows the example chip (`exampleLabel`) above the title, read first. |
| input | `exampleLabel` | `string` | `'Example'` | Text of the example chip. German: `'Beispiel'`. |
| input | `headingLevel` | `NoteHeadingLevel \| undefined` | `undefined` | Renders the title as `h2`–`h6` with the same look. |
| slot | default | — | — | Rich detail (an amount, a link) below `detail`. Hidden when empty. |
| CSS hook | `--lc-note-bg` · `--lc-note-shadow` · `--lc-note-radius` | colour · shadow · length | `var(--color-surface-raised)` · `var(--elevation-4)` · `var(--border-radius-md)` | Card fill, shadow (`none` turns it off), corner radius. |
| type | `NoteHeadingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | — | — |
| component | `lc-device-frame-notes` `DeviceFrameNotesComponent` (entry `device-frame`) | — | — | One `lc-device-frame` with notes on its edge (3.55, G-OP11). Where there is room, the notes column overlaps the frame's side bezel and never its screen (2 px of bezel stay free). Narrower, the notes stack below the frame at full width. CSS only. |
| input | `side` | `DeviceFrameNotesSide` | `'end'` | Side of the frame the notes sit on when there is room (`start` = left in LTR). Stacked, they are always below. |
| slot | default · `[frame-notes]` | — | — | The frame · the notes container (a `ul role="list"` with `li` > `lc-note`). The kit resets its list style and stacks the items. |
| CSS hook | `--lc-device-frame-notes-width` · `--lc-device-frame-notes-overlap` · `--lc-device-frame-notes-gap` | length | `16rem` · overhang + bezel − 2 px · `var(--spacing-3)` | Notes column width beside the frame · overlap of the notes over the frame (keep it below the bezel, + overhang on a laptop) · gap between notes and between frame and notes. |
| type | `DeviceFrameNotesSide` | `'start' \| 'end'` | — | — |
| type | `CharacterPose` | + `'looks-ahead' \| 'peeks-around-corner'` | — | `CHARACTER_POSES` and `CHARACTER_SVG` hold 16. The `pose` JSDoc lists both. |

Default rendering unchanged: no existing rule, selector or class string changes (D-1, D-5). `lc-device-frame` is untouched (D-10). Character changes are additions to data and assets.

## 3. Anatomy and layout

### 360 px (hero `size="lg"`, `contentWidth="lg"`, `[hero-media]` = frame notes; steps in a 328 px section)

```
┌──────────── 360 ─────────────┐ lc-hero aurora · grid · edge=curve (pad 40/20)
│ LABEL               ░grid░░░ │ grid only near the top-end glow
│ Alles, was deine Familie     │ title 32/800/1.1, white ≥ 6.21:1
│ am Laufen hält.              │
│ Du siehst, was wichtig ist.  │ body 14/1.6
│ ──────────────────────────── │ media rule (existing)
│       ┌────────┐             │ lc-device-frame sm 200 × 431 (notch), centred
│       │ screen │             │ ← narrow: notes do not touch it
│       └────────┘             │ 12 gap
│ ┌──────────────────────────┐ │ lc-note 320 × 99.6, full width
│ │ (Beispiel)               │ │ chip 12/600, 24 high, radius 12
│ │ Kündigen bis 31. Januar  │ │ title 14/600/1.4
│ │ Fitnessstudio-Vertrag    │ │ detail 12/1.5
│ └──────────────────────────┘ │ 12 gap ×2 more notes
│ ╲___________________________╱│ arc: 32 deep (pad 40 − 8), meets both corners
└──────────────────────────────┘
 ① Warteliste                    lc-steps vertical: node 48, label x+64,
 ┆ Trag deine E-Mail ein …       label top +12.8 (centred on the node), li 81.2,
 ② Einladung                     row gap 24, dashed 2 px connector x+23,
 ┆ …                             from node+8 to next node−8
```

### From 1024 px (1280 shown; content column 928, hero media `--lc-hero-media-width: 34rem` = 544)

```
┌─────────────────────────────────── 1280 ──────────────────────────────────────┐
│ LABEL                                    ░░░░░░░░ 56 px grid ░░░░░░░░░░░░░░░░ │
│ Alles, was deine Familie                ┌──────┐┌──────────────┐  frame-notes │
│ am Laufen hält.          (text 1fr)     │phone ├┤ (Beispiel)   │  544 wide:   │
│ Du siehst, was wichtig ist.             │ sm   ││ Kündigen …   │  frame 200,  │
│                                         │      ├┤ …            │  notes 256 at│
│ [hero-footer]                           │      ││              │  −4 px, gap 2│
│                                         └──────┘└──────────────┘  to screen   │
│ ╲________________________________________________________________________╱    │ arc 56 deep
└───────────────────────────────────────────────────────────────────────────────┘
 ①- - - - - - - - - - - ②- - - - - - - - - - - ③- - - - - - - - - - - ④           lc-steps horizontal: 4 li
 Warteliste              Einladung              Bank verbinden         Erster …    of (W − 72)/4 (214 at 928),
 Trag deine E-Mail …     Wir laden dich …       Du meldest dich …      Deine …     text 12 below the node
```

| Element | Value | Token / source |
|---|---|---|
| Hero curve depth d (bottom padding − 8) | sm 16 / 24 / 32 · md 24 / 32 / 40 · lg 32 / 40 / 56 · slim 8 / 12 / 16 px at < 640 / 640–1023 / ≥ 1024 | private `--_lc-hero-edge-depth` per size block, slim after the sizes |
| Grid | 1 px lines every 56 px, symmetric around the centre | `rgba(255,255,255,.08)` |
| Steps node | 3rem circle, border 2 px, number 18/700 tabular | `--font-size-lg`, `--font-weight-bold` |
| Steps text | label 16/600/1.4, description 14/400/1.5, mt 4. Vertical: label padding-top `max(0px, (3rem − 1.4rem)/2 − h)` = 12.8 | `--font-size-base/-sm`, `--spacing-1` |
| Steps li | `display: flex; flex-wrap: wrap; align-content: flex-start` (**needed**: without it, stretched rows push short texts 10.5 px down in the horizontal state, measured), `gap: .75rem 1rem`, `min-inline-size: 0` | — |
| Steps connectors | `::before` vertical (start `1.5rem − 1px`, block `3rem + .5rem` … `−1.5rem + .5rem`), `::after` horizontal (top `1.5rem − 1px`, inline `3rem + .5rem` … `−1.5rem + .5rem`), `:not(:last-child)` | dashed `--color-border-strong` |
| Note | padding 12 / 16, border 1, radius 12, gap 4. Chip `align-self: flex-start`, mb 4, padding 2 / 8, border 1 transparent, radius `--border-radius-md` (half a one-line chip, so a wrapped label stays inside its corners). Title and detail stretch (break-word + `hyphens: auto` + `hyphenate-limit-chars: 12 4 3`) | `--spacing-3/-4/-1`, `--border-radius-md` |
| Frame notes | thresholds (side by side from): phone sm 452 / md 498 / lg 568, laptop sm 560 / md 714 / lg 864 px of host width | §1 D-10 |

## 4. States

| State | Hero | Steps | Note / frame notes |
|---|---|---|---|
| default | §3 | §3 | §3 |
| hover · focus-visible · active · disabled · loading | none new. The title ring and slot controls are unchanged. The arc stays 8 px below the content, so a footer button's ring (2 + 2 px) is never covered. | none: nothing interactive | none. A link projected into the note keeps its own ring. |
| empty | — | `steps = []` renders an empty `ol` (0 px). No placeholder text. | no `detail` and empty slot: title only (slot `:empty` hidden). No notes: the frame stays centred alone. |
| error | — | — | — |
| overflow | DE title hyphenates (existing). The curve never shortens the content box. | 8 steps horizontal at 1024 → li ≈ 95 px. Words hyphenate (`lang`) and never overflow (`min-inline-size: 0`). Set the breakpoint higher for many steps. 200 % text: node 96, breakpoint 1536 → vertical at 1280. | long DE compounds break with hyphens. The chip wraps inside its radius. Narrower host than notes width: basis shrinks (`flex-shrink: 1`). |

## 5. Theming (contrast: WCAG formula, 8-bit composites, floored)

| Element | Light | Dark | Contrast |
|---|---|---|---|
| Hero aurora text (label, title, body, body link, quiet chip ink) | white on ≤ #1a6a79 | same (band does not follow theme) | **≥ 6.21** (channel-max bound of all stops); on a grid line 5.20. Emphasis chip on band-from #0f3e47: 11.66 |
| Hero pastel aurora | ink #1f2937 on ≥ #c1e3e9 | same | title 10.78, body 75 % 5.40, label 70 % 4.72 |
| Curve | `--color-background` #ffffff | #0a121b | decorative band edge (vs #082328: 16.38 L / 1.14 D, not a UI boundary) |
| Steps number on node | `--color-on-primary-subtle` #144f5b on `--color-primary-subtle` #f0f8fa | #84c7d4 on rgba(32,132,151,.16) | 8.48 · D 8.46 (page) / 7.60 (surface) / 7.90 (#111827 gray section) |
| Steps circle border vs page | `--color-primary-500` #208497 | #84c7d4 | 4.36 (white) / 4.17 (neutral-50) · D 7.57–9.95 |
| Steps label / description | text-primary / text-secondary | same tokens | ≥ 16.97 / 7.23 · D ≥ 15.85 / 11.15 |
| Steps connector | `--color-border-strong` #a3d5df | rgba(132,199,212,.28) | decorative 1.59 / 1.85. Order is carried by the `ol` and the numbers |
| Note card | `--color-surface-raised` white, border #d7ebef, `--elevation-4` | #1a2c3a outside a hero. **White in a hero** (D-8) | title 17.73 / D 13.15, detail 7.55 / D 9.25, chip 8.48 / D 6.35. White card on the band 6.21–16.38 |

No new token. Forced colours: grid and curve `display: none` (explicit rule). The UA drops the aurora gradients (058: `background-image` none, text CanvasText). Steps circles and connectors are borders, so they become CanvasText. Note border and chip border (transparent → visible) become CanvasText, and the shadow is dropped.

## 6. Accessibility

- **Hero:** the grid and the curve are pseudo-elements, with no node and no pointer events. Heading and `focusTitle()` are unchanged. P-1 (pre-existing; fixed by D-13, owner 2026-12-07): a static `title="…"` on `<lc-hero>` stayed on the host as a native tooltip over the whole band. Now the host has no `title`. The heading's text, level and `focusTitle()` naming are unchanged.
- **Steps:** `ol role="list"` > `li` (node text, `p` or `hN` label, `p` description). No `button`, no `tabindex`, no `aria-*` on the items. Reading order: "1, Warteliste, Trag deine …". Nothing animates.
- **Note:** a generic block. The chip (when shown), title, detail and slot are read in that order. `headingLevel` gives a heading. Several notes: the consumer's `ul role="list" aria-label` (life-os R-077).
- **Frame notes:** DOM order frame (image `alt`) → notes in both layouts. With `side="start"` the visual order is reversed beside the frame. The notes are supplementary, so the reading sequence keeps its meaning (1.3.2). No focusable kit element. 44 px targets: nothing new is interactive (AC-21).

## 7. Texts

| Key / input | EN default | DE (checked at 360) |
|---|---|---|
| `lc-note` `exampleLabel` | `Example` | `Beispiel` |
| Story copy (all visible strings) | Waitlist · Invitation · Connect your bank · First overview, + life-os sentences. Notes: Cancel by 31 January / Gym contract · Electricity debit is higher / €89 instead of €74 a month · Fixed costs: €1,312 a month / 18 contracts, each with a source | Warteliste · Einladung · Bank verbinden · Erster Überblick (+ sentences, life-os draft §7). Stress label „Datenschutzerklärung“ (fits 232 px at 360). Notes as life-os §G-OP11 table. Hero: „Alles, was deine Familie am Laufen hält.“ / „Du siehst, was wichtig ist.“ |

## 8. Stories (DE stories set `lang="de"` on their wrapper; bind all args)

| Story | Expected ID | Args / content | Shows (AC) |
|---|---|---|---|
| Hero *Aurora* | `layout-hero--aurora` | aurora, lg, radius none, contentWidth lg, h1, a `lc-chip`, a body link | AC-1, AC-3, AC-6 |
| Hero *Aurora Grid* | `layout-hero--aurora-grid` | as *Aurora* + `grid` | AC-2 |
| Hero *Aurora Band* | `layout-hero--aurora-band` | md, radius lg, contentWidth lg, headingLevel 2, chips + `lc-character looks-ahead` dark at 168 (hook) | AC-6 (vision/waitlist band) |
| Hero *Aurora Slim* | `layout-hero--aurora-slim` | variant slim, radius lg, grid | AC-6 |
| Hero *Aurora Light* | `layout-hero--aurora-light` | variant light (pastel aurora); grid set, so it is ignored | D-2, AC-1 |
| Hero *Curved Edge* | `layout-hero--curved-edge` | DE, aurora, grid, edge curve, lg, radius none, footer with two `inverse` buttons, a following page block | AC-7, AC-8 |
| Hero *Curved Edge Colors* | `layout-hero--curved-edge-colors` | all 10 colours sm + slim + light with `edge="curve"`; last one before an `lc-section background="gray"` with `--lc-hero-edge-color` set to it | AC-7, AC-9, hook |
| Steps *Default* | `data-display-steps--default` | 4 EN steps | AC-10, AC-11 |
| Steps *German* | `data-display-steps--german` | 4 DE steps, step 4 label „Datenschutzerklärung“ | AC-11, AC-21 |
| Steps *Orientations* | `data-display-steps--orientations` | forced vertical, forced horizontal, and `--lc-steps-breakpoint: 30rem` in a 32rem box | AC-11 hook |
| Steps *With Headings* | `data-display-steps--with-headings` | headingLevel 3, labels only | AC-12 |
| Note *Default* | `components-note--default` | title + detail | AC-13 |
| Note *Example* | `components-note--example` | EN chip; DE chip `Beispiel`; projected detail; headingLevel 3, in a `ul role="list"` | AC-13, AC-14 |
| Note *On A Band* | `components-note--on-a-band` | 3 notes in an aurora hero | AC-13 (white in both themes) |
| Frame notes *Default* | `data-display-device-frame-notes--default` | phone sm and md, 3 DE notes, `side` end | AC-15 |
| Frame notes *Start* | `data-display-device-frame-notes--start` | phone md, `side="start"` | AC-15 |
| Frame notes *Laptop* | `data-display-device-frame-notes--laptop` | laptop sm and md in a 760 px box | AC-15 |
| Frame notes *In The Hero* | `data-display-device-frame-notes--in-the-hero` | the one-pager hero: aurora + grid + curve, lg, DE, `--lc-hero-media-width: 34rem`, phone sm notch + 3 notes, Edu 80 | AC-15, AC-22 look |
| Character *Looks Ahead* / *Peeks Around Corner* | `components-character--looks-ahead` / `--peeks-around-corner` | `poseStory()` | AC-17, AC-18 |
| Character *Website Poses* | `components-character--website-poses` | both `colorMode="dark"` on an aurora band, 168 / 120 via `--lc-character-size`, and the light pair at 120 | AC-18 |

*All Poses* (16) and *Static Files* change on purpose. All other baseline stories must be hash-identical (`--compare=tmp/story-shots/076/baseline`).

## 9. Verification

| AC | How | Expected |
|---|---|---|
| 1 | unit: class `hero--aurora`; CSS: `.hero--aurora` holds the 3 layers of D-1, the 9 loop rules unchanged. Shots *Aurora* 360/1280 L+D | band colours sampled at 5 points equal in L and D |
| 2 | unit: `grid` → `hero--grid`, none without; CSS `::before` has `pointer-events: none`, `z-index: -1`, `background-size: 56px 56px`. Measure: AX tree has no node for it | period 56.00 |
| 3 | hero spec: channel-max of all aurora stops vs white, + grid composite. Review samples the band pixels behind label, title, body, link and chip | ≥ 6.21 / 5.20 · pastel ≥ 4.72 |
| 4 | `--forced-colors` shots *Aurora Grid*, *Curved Edge*; spec reads the FC rule | `background-image` none, `::before`/`::after` display none, text CanvasText |
| 5 | spec: no `url(` in `hero.component.scss`; compat prerender | 0 |
| 6 | *Aurora*, *Aurora Band*, *Aurora Slim* at 360/1280 | white text, no clipping |
| 7, 8 | measure the hero height with `edge` toggled (updateStoryArgs) and the `::after` top vs `.hero__inner`/footer bottom, DE *Curved Edge* 360/1024/1280 | equal heights. Arc top = content bottom + 8 (lg 32/40/56 deep) |
| 9 | *Curved Edge Colors* L/D. Unchanged hero stories `--compare` | 0 differ |
| 10 | unit: `list`/`listitem` roles, 0 `button`, 0 `[tabindex]`, number text once per li. axe on steps stories | 0 violations |
| 11 | *German* + *Default* 360/1024/1280: li rects, `scrollWidth ≤ clientWidth`. Compat HTML has the `ol` | vertical at 360 (li 81.2, label x+64), horizontal at 1024 (4 li in one row) |
| 12 | contrast spec (§5 values). `--forced-colors` shot *Default* | ≥ 4.5 text, ≥ 3 circle |
| 13, 14 | unit: title `p` (or `hN`), chip text first, `exampleLabel`, no host `title`. *On A Band* L+D: card bg rgb(255,255,255) in both | §5 |
| 15, 16 | measure in *Default*, *Start*, *Laptop*, *In The Hero* at 360/1024/1280: note ∩ `.lc-device-frame__screen` area, note-to-screen gap, stacked notes x/width = host, document scroll | ∩ 0, gap 2.00 wide. Stacked at 360 (x = host x, w = host w), `scrollWidth` 360. Frame baselines identical |
| 17 | assets spec (+2 poses, drawn dark proven by the rule), generator run, files in the build output | 32 files |
| 18 | spec: `src` of both images per `colorMode`, `alt=""`/`aria-label`. *Website Poses* at 168/120 | dark file in `colorMode="dark"` |
| 19 | docs, README rows, manifest list 16. Brand check §1 | done (pass) |
| 20 | full suite; `--compare` baseline (372) | only *All Poses* and *Static Files* differ |
| 21 | lint, story argTypes with descriptions/defaults, DE stories at 360 | — |
| D-13 | unit (`hero.component.spec`, new `describe`): static `title="Willkommen"` → `host.hasAttribute('title')` false, `.hero__title` text `Willkommen`. Bound `[title]` → false, also after a change. Compat: new `EXPECT_IN_HTML` row on `home.html`'s `<lc-hero title="Weniger Papierkram." />`: the `<lc-hero` start tag has no `title=` and the `h1` holds the text. Review: measure `document.querySelectorAll('lc-hero[title]').length` over the 26 hero(-hosting) stories, then `--compare` with the baseline | 65 → **0** hosts; 156/156 shots identical. No existing assertion changes (the `hero.slot-fill` outerHTML pins compare two renders after the fix). |
| 22 | compat `EXPECT_IN_HTML`: `<ol class="lc-steps…" role="list">`, `class="lc-note"`, `hero--aurora`, `hero--edge-curve`, `lc-device-frame-notes`. Changelog names G-OP1/4/8/11/12 and the one-pager | — |

# Part B (round 2): P-2 and item 6

## B1. Approach

| # | Decision | Reason |
|---|---|---|
| D-14 (owner, P-2) | The 11 components with a `title` input get the host binding `'[attr.title]': 'null'` (as D-13): `lc-accordion`, `lc-alert`, `lc-button`, `lc-callout`, `lc-card`, `lc-chat`, `lc-confirm-dialog`, `lc-error-display`, `lc-header`, `lc-notification-center`, `lc-page-header`. `lc-button`'s inner `<button title>` (`effectiveTitle()`, its documented native tooltip) stays; only the host copy goes. | All 11 are element selectors without a host `title` binding, so Angular keeps a static `title="…"` on the host: a browser tooltip over the whole component that repeats its heading (measured: 50 `lc-header` hosts in 39 header/app-shell stories, more in the sweep, review.md F-1; compat `home.html` has 9 such hosts). No kit CSS reads `[title]` (grep), no consumer selects `lc-…[title]` (kit, compat, life-os grep), `a[lcButton]` has no `title` input and is untouched. |
| D-15 | **Item 6 mechanism: `@defer` in `lc-header`** around today's `<lc-menu>` block, unchanged inside (trigger, `[header]` slot, bindings). `lc-menu` is not touched. | Rejected: a lazy overlay inside `lc-menu` (menu's own 54 KiB stay eager, AC-23 fails, and it changes the menu for every user); a header-owned trigger with a deferred `lc-menu [anchor]` (moves the panel into a body-level CDK overlay: other Tab and flip behaviour, the header specs pin `.lc-menu__dropdown` in the header, AC-25/29). |
| D-16 | **Render condition `@defer (when userMenuWanted())`**, no `prefetch`, no `@loading`, no `minimum`. The header sets the private signal `userMenuWanted` (a) in an idle callback scheduled from `afterNextRender` (`requestIdleCallback`, `setTimeout(0)` where missing, as Angular's own `on idle`), skipped while `navigator.onLine === false` and then set on the next window `online` event; (b) on the first activation of the look-alike trigger (D-18) or a `toggleDropdown()` call. | Angular marks failed defer dependencies FAILED for the whole session (per template, `_debug_node-chunk.mjs` l. 13668), so a load started offline (plain `on idle`, or a hover prefetch) would kill the menu until a reload; the guard avoids that for the common case. Idle loading means the swap is over before a user reaches the trigger in nearly every session; an activation before that loads at once. On the server nothing fires: the HTML holds the look-alike. |
| D-17 | **`@placeholder` and `@error` = the look-alike trigger** (§B3) inside header-owned wrappers that rebuild `lc-menu`'s three boxes. | Prototype (`proto-hdr.log`, 9 stories × 360/1024/1280 × L/D): trigger and header rects equal to 0.01 px with the look-alike, 45/54 shots hash-identical; the 9 others are explained (6 *App Shell Phone*: its play opens the menu, which the prototype removed; 3 *Context Below* dark: Δ ≤ 2 on ≤ 103 px of the moved trigger, raster). |
| D-18 | **First use before the menu is there:** the look-alike's click (Enter, Space, pointer and tap all click a button) calls `toggleDropdown()` as today and sets `userMenuWanted`. `lc-menu` gets `[isOpen]="isDropdownOpen() && menuReady()"`; `menuReady` turns true in the first after-render pass in which the real trigger exists (string query `viewChild('userMenuTrigger')`), and false again when it is gone. In that pass, first: if the look-alike had focus when it was removed and `document.activeElement` is `body` or null, focus the real trigger (`preventScroll: true`); then `menuReady.set(true)`. | `lc-menu` takes no focus when it is open at its first evaluation (its `initialized` rule, menu l. 760–781). Gating `isOpen` one pass makes the first open the same code path as a click today: `openedFrom` = trigger, first item focused, `aria-expanded="true"`, Escape → trigger. `isDropdownOpen()` stays true right after `toggleDropdown()` (existing spec). |
| D-19 | **Cancel and failure.** While `isDropdownOpen() && !menuReady()`: Escape on the look-alike, a `focusout` to another element, or a `pointerdown` outside it (listener only while pending) call `closeDropdown()`, so a late chunk never opens a menu the user has left. Amended by D-21 (review r2 F-2): Tab and Shift+Tab also cancel, so leaving past the last tab stop does too; a window switch still keeps the open. `@error`: the look-alike with `aria-disabled="true"`; activation does nothing, a pending open is cancelled, focus is kept by the D-18 rule. | With an `@error` block Angular reports nothing (`handleUncaughtError` −750 only without one, l. 13669–13684): no uncaught error (AC-28). The menu returns after a reload (documented). |
| D-20 | **Imports and size gate.** `import { MenuComponent } from '@lifecorner/angular-ui-kit/menu'` alone, used only in `imports` and the `@defer` main block; `import type { MenuItem } from '…/menu'`. No value use of `MenuComponent` elsewhere (no `viewChild(MenuComponent)`). Gate in §B9. | ngtsc defers an import only when its whole declaration is deferrable; today's `import { MenuComponent, MenuItem }` would keep the static import. The built fesm (l. 11: `import { MenuComponent } from "@lifecorner/angular-ui-kit/menu"`) is what consumers bundle, so the gate reads the build. |

## B2. Public API

No change. Every `lc-header` input, output, `toggleDropdown()`, `closeDropdown()`, `isDropdownOpen()` and the `MenuItem` type keep names, types and defaults (AC-25). JSDoc additions: class comment, `showUserMenu`, `userMenuItems` (text §B7); each of the 11 `title` inputs of D-14: "3.55: the host keeps no `title` attribute, so a static `title="…"` shows no browser tooltip over the whole component." (button: "…; the inner button keeps it as its native tooltip."). New internal classes (not hooks): `lc-header__user-menu`, `-box`, `-trigger`, `lc-header__profile-trigger--pending`, `--unavailable`.

## B3. Anatomy (look-alike, `@placeholder` and `@error`)

```
div.lc-header__user-menu                      ← = lc-menu host (block flex item; root of the block)
  span.lc-header__user-menu-box               ← = .lc-menu: position: relative; display: inline-block
    span.lc-header__user-menu-trigger         ← = .lc-menu__trigger: display: inline-block
      button.lc-header__profile-trigger[ --avatar] type="button" aria-haspopup="menu"
             aria-expanded="false" [attr.aria-label] = today's expression (avatar / icon)
             [--pending while isDropdownOpen()] [@error: aria-disabled="true", --unavailable]
        lc-avatar (decorative, md) | lc-icon user sm + chevron-down xs   ← as today
```

Rules in `header.component.scss` (encapsulation None): `-box { position: relative; display: inline-block }`, `-trigger { display: inline-block }`, `--pending { cursor: progress }`, `--unavailable { cursor: not-allowed }`. Measured today (baseline, light): icon trigger 70 × 44, avatar trigger 48 × 48; `lc-menu`, `.lc-menu`, `.lc-menu__trigger` and the button share one rect in all 57 stories (no strut). The main block's trigger stays as today (a direct `[trigger]` child of `lc-menu`) and gets `#userMenuTrigger`; its `aria-expanded` binds `isDropdownOpen() && menuReady()`.

## B4. States

| State | Look-alike (before load) | Loaded (as 3.54) |
|---|---|---|
| default · hover · focus-visible · active | same classes → same pixels and rules (FC, density, dark, transparent) | unchanged |
| pending (activated, loading) | `cursor: progress`, `aria-expanded="false"` | — |
| swap | invisible (same boxes); focus moved to the real trigger if the look-alike had it | — |
| error | focusable, `aria-disabled="true"`, `cursor: not-allowed`, no other visual change | — |
| SSR / no JS | look-alike in the HTML, no text, no `lc-menu` | — |

## B5. Theming

No new colour or token: the look-alike uses `.lc-header__profile-trigger` (all header variants, density and forced-colours rules apply unchanged).

## B6. Accessibility

Same Tab stop, name, 48/44 px target and position before and after the swap. The look-alike adds `aria-haspopup="menu"` to the prerendered HTML (today only after `lc-menu`'s first render). A user on the trigger at swap time keeps focus (the reader may announce the button again). Error: "unavailable" is announced and the stop stays. Once open, keyboard and focus are `lc-menu`'s, untouched (existing menu specs).

## B7. Texts

No new strings. JSDoc and Storybook header docs (EN): "3.55: the user menu (`lc-menu` with the CDK overlay and `lc-tooltip`, about N kB gzip, see the changelog) is a separate chunk. It loads when the browser is first idle after the header renders (not while offline: then on the next `online` event), or at once when the trigger is used first. Until then a look-alike trigger with the same box, name and state is shown, also in prerendered HTML; its first activation opens the menu as soon as it is there and moves the focus to the first item. If the chunk can't load, the trigger stays with `aria-disabled` until the page is reloaded." `docs/bundle-size.mdx`: section *Header: the user menu loads on its own* with the same facts, plus: `lc-sidenav` still imports `lc-menu`, `lc-tooltip` and the CDK (rail menus), so defer it as shown in *Side navigation*.

## B8. Stories

None new (no input, slot or variant). Review surfaces: the 32 `navigation-header--*` and 25 `layout-app-shell--*` stories must stay hash-identical with `baseline/` (342 shots); the header docs page text (§B7). P-2: the stories in `baseline-p2/` stay hash-identical at 1280 light, and the D-13 hero shots stay as they are.

## B9. Verification

| AC | How | Expected |
|---|---|---|
| D-14 | One spec renders each of the 11 with static `title="Probe"` (and the button also bound): host `hasAttribute('title')` false, visible title text unchanged, `lc-button`'s inner `button[title="Probe"]`. Compat: no `<lc-(accordion\|alert\|button\|callout\|card\|chat\|confirm-dialog\|error-display\|header\|notification-center\|page-header)\b[^>]*\stitle=` in any prerendered page. Review: host-title sweep 0, `--compare` `baseline-p2/` and `baseline/` | counts of review F-1 → 0; shots identical |
| 23 | `tools/compat/check-entries.mjs` (CI step after the build) builds a header-only app (only `HeaderComponent`, `userMenuTrigger="avatar"`, `userMenuItems`, `userMenuAriaLabel`), production, `--stats-json`: no kit `menu`, `tooltip`, `internal/overlay` module and no `@angular/cdk` module in an initial chunk; kit `menu` in a lazy one; prints initial raw/gzip. A one-off `--header-before=3.54.0` run gives the before numbers for build.md | after ≈ before − 128 KiB raw (menu 53.9 + CDK 66.0 + tooltip 8.2) |
| 24 | (a) Jest `header.lazy-menu.spec.ts` on the sources: non-type imports from `/menu` = exactly `MenuComponent`; `MenuComponent` only there and in `imports`; no `/tooltip`, `/internal/overlay`, `@angular/cdk` import; every `<lc-menu` between `@defer` and its `@placeholder`. (b) `check-entries.mjs`: the static import closure of the packed `fesm2022/…-header.mjs` over kit fesm files holds none of those specifiers, and the file has `import("@lifecorner/angular-ui-kit/menu")`. Both shown failing on 3.54 (sources, 3.54.0 tarball) in build.md | fail on 3.54, pass now |
| 25 | existing header specs; only setup lines change (`deferBlockBehavior` or rendering the block `Complete` via `fixture.getDeferBlocks()`), listed per file in build.md; `header.component.d.ts` API diff vs 3.54 empty | 0 changed assertions |
| 26 | `--compare` of the 342 baseline shots (loaded state); review rebuilds the look-alike from the shipped classes in `--measure` (as `proto-hdr`) and reads trigger/header rects; compat row: the header's server HTML has `div.lc-header__user-menu` > `button.lc-header__profile-trigger…` with `aria-label`, `aria-haspopup="menu"`, `aria-expanded="false"`, the avatar, and no `<lc-menu`; the existing AS-33 row passes | identical; rects equal |
| 27 | Jest with the block held in placeholder (`DeferBlockBehavior.Manual`): focus + click the look-alike → no menu, `aria-expanded="false"`; render `Complete` → real trigger focused, then the first `menuitem`, `aria-expanded="true"`; Escape → trigger. Same for a click without focus (Safari): first item focused. Cancel: focus moves away before `Complete` → stays closed. Review: CDP Tab + Enter + Escape on *Default* (loaded path) | as listed |
| 28 | Jest: render `Error` → look-alike with `aria-disabled="true"`, `ErrorHandler` spy not called, pending open cancelled; `navigator.onLine = false` → `userMenuWanted` false after idle, true after an `online` event | as listed |
| 29, 30 | JSDoc, header docs, `bundle-size.mdx` (§B7); compat prerender without error or placeholder text; changelog (Changed/Fixed, Compatibility) with kit-gap-header-menu and the measured sizes; existing menu specs green | — |

# Part C (round 3): F-2 and F-3 (owner decision 2026-12-08 01:11)

## C1. Approach

| # | Decision | Why |
|---|---|---|
| D-21 (F-2) | **Tab cancels a pending open.** The D-19 effect that exists only while `isDropdownOpen() && !menuReady()` adds a second capture listener next to `pointerdown`: `document` `keydown`; `key === 'Tab'` without `ctrlKey` or `metaKey` (Shift and Alt allowed; rev. change note 4), or `key === 'Escape'` → `closeDropdown()`. No `preventDefault`: Tab moves on as usual. The look-alike's `(keydown.escape)` binding and `onLookAlikeEscape()` go (the listener covers it); `onLookAlikeFocusOut` stays (focus moved by script or assistive technology). | Review r2 X3: Tab past the **last** stop leaves with `relatedTarget` null, which D-19 treats like a window switch, so the late chunk opened the menu and focused item 1. The Tab keydown reaches the page before the focus leaves it, so it tells "the user moved on" apart from a window switch (Ctrl/Cmd+Tab move no focus in Blink or WebKit and are excluded; Alt/Option+Tab moves it on macOS and counts as Tab; Alt+Tab on Windows/Linux and Cmd+Tab never reach the page). A document listener also covers a click without focus (Safari: the look-alike never had focus, Tab starts after it) and Shift+Tab before the first stop. A window switch keeps the open as before (D-19, deviation 2): the menu is open with item 1 focused when the user comes back. |
| D-22 (F-3) | **Preview router:** `.storybook/preview.ts` `provideRouter([], withRouterConfig({ resolveNavigationPromiseOnError: true }))`, with a comment. No route, location strategy or initial navigation change. | The initial navigation to `/iframe.html` finds no route; its rejected promise goes to `_INTERNAL_APPLICATION_ERROR_HANDLER` (`@angular/router` 22.2.2, `_router-chunk.mjs` l. 4658–4662), which logs `ERROR RuntimeError: NG04002`. With the option the same failed navigation resolves `false` (l. 4084): `router.url` stays `/`, as today, so `lc-sidenav`'s router-path matching and every story render stay as they are. A `routerLink` click to an unknown path in a story also stops logging an uncaught error. Rejected: `withDisabledInitialNavigation()` (the token is single, so it would also stop the initial navigation of the tabs, sidenav and card stories that bring their own `provideRouter([...'**'...], withHashLocation())`); a global `'**'` or `iframe.html` route (the first wildcard would win over those stories' own, and a successful navigation changes `router.url`, which moves `lc-sidenav`'s current item). |

## C2. API, states, texts

- **API:** none. `onLookAlikeEscape()` (protected) is removed; the `d.ts` diff against 3.54.0 still shows private and protected members only (AC-25).
- **States (B4 row "pending"):** while pending, Tab, Shift+Tab, Escape, a press outside the trigger, or focus moved to another element closes it; the chunk then loads, swaps the trigger silently and opens nothing. Focus is wherever the user moved it.
- **Texts (one wording, EN):** "Tab, Shift+Tab, Escape or a press outside before then cancels it; a switch to another window doesn't." It goes after "…moves the focus to the first item" in the `HeaderComponent` class JSDoc (l. 146–154), the header docs bullet (`header.stories.ts` l. 214), `bundle-size.mdx` l. 162–163 (replaces "moving away before that cancels it") and the changelog draft in build.md (replaces "leaving first cancels"). D-22 needs no changelog line (docs site only); build.md names it.

## C3. Verification

| # | How | Expected |
|---|---|---|
| D-21 | `header.lazy-menu.spec.ts`, block held (`DeferBlockBehavior.Manual`): focus + click the look-alike → pending; `keydown` `Tab` dispatched on it (bubbles) → `isDropdownOpen()` false; render `Complete` → no `[role="menu"]`, real trigger `aria-expanded="false"`, no `menuitem` focused. Same for `Shift+Tab`; and for a `Tab` keydown on `document.body` after a click without focus. `Tab` with `altKey` (and Alt+Shift) cancels like Tab. Negative controls: `Tab` with `ctrlKey` or `metaKey` → still pending, `Complete` → menu open, item 1 focused; `Escape` on the look-alike still cancels (existing test, now via the listener). | as listed; old D-19 tests unchanged |
| D-21 | Review: `tmp/story-shots/076/r2-app.mjs <dir>` on the header-only app from `check-entries.mjs --keep --work=<dir>` (path in build.md) and `r2-keys.mjs` on *Default* | X3 `after`: `menu` false, `exp` "false", focus not in a menuitem; K, X1, X2, E1, E2 and A–E as in round 2; r3 (`r3-app.mjs`): X6 Alt+Tab `after` as X3, X5 Ctrl+Tab still opens on item 1, X4 and X7 as in round 3 |
| D-21 | Texts: grep the 4 places for the C2 sentence; "moving away" and "leaving first" gone | 4 hits, 0 old |
| D-22 | Review: `r2-keys.mjs` (7 sessions on *Default*, its docs page, *Bundle Size*) plus one `routerLink` click in a story without its own router (the developer names one in build.md) | `errors: []` in every session; `location.href` unchanged after the click |
| D-21, D-22 | Review: `--compare` of the 342 header/app-shell shots against `baseline/` and the P-2 stories against `baseline-p2/` | as round 2 (known flakes and chat clocks only) |
