# Spec 076: lc-hero aurora and curved edge, lc-steps, lc-note, lc-character poses, lc-header lazy menu

> Change note 2026-12-07 (owner): item 6 (life-os, blocking, `kit-gap-header-menu.md`) folded in as AC-23…AC-30. AC-1…22 unchanged.

- **Status:** ready
- **Type:** bundle of 6: item 6 is a bundle-size fix of `lc-header`; items 1-5: 2 extensions of `lc-hero` (G-OP1, G-OP4), 2 new components (`lc-steps` G-OP8, `lc-note` G-OP11), 1 extension of `lc-character` (G-OP12)
- **Affected:** `lib/hero/`, new `lib/steps/`, new `lib/note/`, `lib/character/`, `lib/character-svg/` (pose union, data) and the pose assets, `lib/device-frame/` (placement, see AC-11), item 6: `lib/header/` (and `lib/menu/` if the design lazy-loads inside it), a size test, stories, `src/index.ts`, entry stubs `libs/angular-ui-kit/{steps,note}/ng-package.json`, both READMEs, CHANGELOG, `EXPECT_IN_HTML` (compat)
- **Semver impact:** minor: all inputs and components are additive, defaults unchanged. Highest of the six items (item 6 is also minor/patch: the header API and closed rendering stay).

## Need

The life-os website one-pager (concept `website-one-pager.md` §7, approved by the owner 2026-12-07, live only with this release, D-OP4) is built from the kit. Five things have no kit answer, and the page ships interim fallbacks today (`color="primary"`, straight edge, `lc-pipeline`, `lc-card` beside the screen, `shows-the-way` and `happy`). The page has no JavaScript, so everything must work in prerendered HTML. Widths: 360 (phone), 1024, 1280, 1440. Languages: DE and EN.

## What the kit has today

| Item | Closest | Why it is not enough |
|---|---|---|
| G-OP1 | `lc-hero color` (primary … 8 gradients) | No radial layers, no grid, no #0f3e47 → #082328 palette |
| G-OP4 | `lc-hero borderRadius`, `fill` | The bottom edge can only be straight or rounded as a whole |
| G-OP8 | `lc-stepper` (interactive), `lc-pipeline` (statuses, read as progress by a screen reader) | No static numbered list |
| G-OP11 | `lc-card variant="raised"` | No note anatomy (title, detail, example chip), no overlap placement on `lc-device-frame` |
| G-OP12 | `lc-character` 14 poses (`CharacterPose`) | `looks-ahead` and `peeks-around-corner` missing; the `--lc-character-size` hook already covers 104 to 168 px (not a gap) |

## Scope

- In: the five items below, stories, tests, docs, MCP manifest (read from JSDoc and stories), README rows.
- Not in: gradient text (G-OP3), glass chips, rings, a hamburger nav, a generic "badge on any component" overlay system, `amazed` pose (also in the brand set but not requested; list as follow-up), animation of Edu.

## Acceptance criteria

### G-OP1 aurora (requester life-os)

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-1 | `HeroColor` gains `'aurora'`: radial gradient layers over a #0f3e47 → #082328 base, drawn from tokens or documented stops (stops are 6-digit hex, as the other bands). Looks the same in light and dark theme (a dark band in both). All other colours render exactly as before. | unit test (class), story light and dark at 360 and 1280, pixel hash of `primary` unchanged |
| AC-2 | An optional 56 px grid overlay (new boolean input, default `false`; name decided in design) for aurora. It is purely decorative: `pointer-events: none`, not in the accessibility tree, behind the content. Without the input no grid is drawn. | unit test, story, measure: grid period 56 px |
| AC-3 | Contrast computed (not estimated) for title, label, body text, a `lc-chip` slot and a link in the body against the lightest point of the aurora layers: 4.5:1 for text, 3:1 for large text and UI boundaries, as for `primary`. | `theme-contrast.spec` style test or hero spec with computed ratios |
| AC-4 | `forced-colors: active`: flat `Canvas` background (no gradient, no grid), text `CanvasText`, content readable. `prefers-reduced-motion`: no animation is introduced. | story with emulated forced colours, hero spec for the CSS |
| AC-5 | The background is pure CSS in the component stylesheet, so the first paint is right in prerendered HTML, and no extra network request (no image file). | prerender check in compat, no `url(` in the stylesheet |
| AC-6 | `aurora` also holds with `borderRadius="none"`/`lg`, `variant="slim"`, `contentWidth="lg"`, `headingLevel` 2 (vision band, waitlist band). | one story per combination at 360 and 1280 |

### G-OP4 curved edge (life-os)

| ID | Criterion | Verified by |
|---|---|---|
| AC-7 | New optional input (concept proposes `edge="straight" \| "curve"`, default `straight`): `curve` shapes the bottom edge into a concave curve towards the next section, in the colour of the page surface, so it works in light and dark theme and on every `color`. | story both themes, 360 and 1280 |
| AC-8 | No layout shift and no extra request: the curve is CSS only (mask, clip-path or pseudo-element), the hero keeps its height; the layout is the same before and after hydration. The curve does not cut text or `hero-footer` (content keeps its padding, checked at DE length). | measure the hero box height with and without the curve, prerendered HTML, DE story |
| AC-9 | Forced colours: the edge is flat or a visible border, never an invisible cut. `edge="straight"` renders exactly as today. | story, hash |

### G-OP8 lc-steps (life-os)

| ID | Criterion | Verified by |
|---|---|---|
| AC-10 | New standalone `lc-steps` (own entry point, stub, `index.ts`, line in `src/index.ts`). It renders a semantic `<ol>` with one `<li>` per step: a 48 px numbered circle (number generated, aria-hidden or exposed once, never read twice) and dashed connectors between nodes. Data input: array of `{ label, description? }` (shape decided in design), or content projection of items. No state, no buttons, no status, no focusable elements, not in the Tab order. | unit test (roles `list`/`listitem`, no `button`, no `tabindex`), a11y test |
| AC-11 | Orientation: vertical below a breakpoint and horizontal above it, with no JavaScript (container or media query, documented, hook for the breakpoint). At 360 the DE text of 4 steps does not overflow or clip; horizontal at 1024 and 1280 holds with 4 steps. Prerendered HTML already has the correct structure. | story at 360/1024/1280, measure `scrollWidth <= clientWidth`, prerender check |
| AC-12 | Both themes and forced colours (connectors and circles remain visible with system colours). Number and label contrast computed (4.5:1, circle border 3:1). Optional `headingLevel` or none: the component adds no headings by itself. | contrast test, story |

### G-OP11 lc-note and device-frame placement (life-os)

| ID | Criterion | Verified by |
|---|---|---|
| AC-13 | New standalone `lc-note` (own entry point): `title`, `detail` (input or projected), optional example chip, shown by an input (`example`, default `false`) with a label input (`exampleLabel`, default `'Example'`, DE `'Beispiel'` verified). White card, large shadow token (no raw colour), radius token. Both themes: stays a light card on dark bands; text contrast computed. | unit test, stories light and dark |
| AC-14 | Semantics: the note is a plain block (`div`/`li`-compatible, so a page can put several in a `ul`); title is not a heading unless `headingLevel` is set. The chip text is part of the reading order. | unit test, screen reader check in review |
| AC-15 | Placement over `lc-device-frame`: a documented way (host class, slot or wrapper; decided in design) that places a note on the frame's edge at one of its sides, overlapping the bezel, and never over the screen's content area (measured: note box and screen box do not intersect, with the content area inset by the bezel). At 360 px the notes stack below the frame in normal flow, no overlap, full width, no horizontal scroll. Works with `phone` and `laptop`, `sm` and `md`. | story with `--measure` of bounding boxes at 360, 1024, 1280 |
| AC-16 | The overlap is CSS only (no JS, no resize observer), and the layout is correct in prerendered HTML. Existing `lc-device-frame` outputs are unchanged without the new hook. | prerender check, spec of device-frame unchanged |

### G-OP12 poses (life-os)

| ID | Criterion | Verified by |
|---|---|---|
| AC-17 | `CharacterPose` gains `'looks-ahead'` and `'peeks-around-corner'`, with `-light.svg` and `-dark.svg` files for both, copied unchanged from life-os `docs/brand/character` (both have a dark drawing, see the README table), same viewBox 100 x 100, each at most 30 KB (brand rule), no animation, no `<script>`, no external reference. Assets are in the package `assets/character/`. | unit test over the pose list and files, build output list |
| AC-18 | Rendering through `lc-character` and the inline `lc-character-svg` (whichever carries data) both work for the new poses; `colorMode="dark"` picks the dark file; decorative by default (`alt=""`), `ariaLabel` still works. Sizes up to 168 px (looks-ahead) and 120 px (peeks) through the existing `--lc-character-size` hook: no input change. | spec, story per pose and mode at 120 and 168 |
| AC-19 | The pose documentation, README, MCP manifest and the story pose table list 16 poses. Brand rules (never holds, never speaks, still) are checked by the designer against the two SVGs; a violation is reported back, not fixed locally. | review |

### Across the bundle

| ID | Criterion | Verified by |
|---|---|---|
| AC-20 | Unchanged defaults: no existing story, hero colour, `device-frame` or `character` output changes; no existing test assertion changes. Peer range unchanged, no runtime dependency. | full test suite, screenshot hash compare of existing hero stories |
| AC-21 | Every new input has JSDoc with `@default`, every new input, variant and slot a story with `title: '<Category>/<Name>'` and argType descriptions. Texts through inputs, EN default, DE verified (long German words at 360, e.g. "Datenschutzerklärung"). Touch targets and keyboard: nothing new is interactive. | lint, stories, review |
| AC-22 | The `tools/compat` consumer on Angular 21 and 22 renders `lc-steps`, `lc-note` and `lc-hero color="aurora" edge="curve"` in prerendered HTML (add to `EXPECT_IN_HTML`). Changelog entry names G-OP1, G-OP4, G-OP8, G-OP11, G-OP12 and the life-os page. | compat run, CHANGELOG |

### Item 6: lc-header lazy menu (life-os kit-gap-header-menu, blocking)

**Need.** The cockpit (life-os) initial JS is 195.3 kB gzip on 3.54, budget 180 kB (raw 763 kB, Angular error at 750 kB); the website relaunch cannot go live. Cause: `header.component.ts` imports `MenuComponent` statically, and since 3.48.0 `menu` imports `@angular/cdk/{overlay,scrolling,bidi}` and `tooltip` (`@angular/cdk/portal`). Measured raw, 3.40 to 3.54: menu 13.1 to 53.9 KiB, CDK 0 to 66.0 KiB, tooltip 0 to 8.2 KiB. The shell uses `userMenuTrigger="avatar"`, `userMenuItems`, `userMenuAriaLabel` and imports no menu itself.

**What the kit has.** Nothing lazy today: `header.component.html` renders `<lc-menu>` with the trigger button projected (`trigger` slot) and the avatar block as `header` slot; no `@defer` anywhere in kit templates. `MenuItem` is only a type (no runtime cost). Verified by grep.

**Scope.** In: `lc-header` no longer pulls `menu`, CDK overlay/scrolling/bidi/portal or `tooltip` into a consumer's initial chunk; mechanism is the designer's (`@defer` on interaction/hover/idle, or lazy overlay inside `lc-menu`). Not in: changing the header API, the menu's behaviour or visuals, other components' bundle weight (list as follow-up if the design finds more), changing `lc-menu` for standalone users.

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-23 | A consumer that imports only `HeaderComponent` and uses it with `userMenuTrigger="avatar"`, `userMenuItems`, `userMenuAriaLabel` has no `menu`, `tooltip` or `@angular/cdk/{overlay,scrolling,bidi,portal}` in its initial chunks (separate lazy chunk for them). Measured with an esbuild/Angular production build of a minimal app (metafile), numbers in build.md vs 3.54 baseline. | size test (script or Jest on the built fesm, or the compat template) |
| AC-24 | A kit test fails if a static import chain from `header` to `menu`, `tooltip` or `@angular/cdk/overlay` returns (e.g. scans `fesm2022/*-header.mjs` and the entry's static imports for those specifiers). Wired into a gate that CI runs. | the test itself, shown failing on 3.54 sources |
| AC-25 | API unchanged: all `lc-header` inputs and outputs, `userMenuItemClick`, and `MenuItem` re-use keep names, types and defaults; no existing header spec assertion changes (if `@defer` forces test setup changes, e.g. `DeferBlockBehavior`, only the setup changes, reported in build.md). | existing header specs, API diff |
| AC-26 | The closed header renders as before, also in prerendered HTML before JavaScript: the avatar or icon trigger button (class, `aria-label`, `aria-expanded="false"`, avatar, 44 px target) is in the HTML and pixel-identical at 360, 1024, 1280, light and dark; no layout shift when the lazy part loads (header box height and trigger box measured before and after). | story hash compare of existing header stories, prerender check in compat, measure |
| AC-27 | Keyboard on first use: Enter or Space on the focused trigger (before the lazy part has loaded) opens the menu and focuses its first item; the same for a click, and `Escape` returns focus to the trigger. The first open is not lost when the chunk is still loading. Tab order and `aria-expanded` correct throughout. A touch tap works the same. | unit/e2e-style test with the chunk loaded late (fake delay), story play or Playwright check |
| AC-28 | The lazy part is also fetched ahead of the first interaction without JavaScript cost at load: on idle, hover or focus of the trigger (design picks, documented), so the first open is not visibly slower on a normal connection. Offline or chunk failure: the trigger stays usable (no uncaught error), documented. | test, docs |
| AC-29 | Header docs (JSDoc and the Storybook page) state what loads lazily and when; the menu's own keyboard and focus behaviour once open is unchanged (existing menu specs green). SSR/prerender of the header without a defer trigger firing causes no error and no placeholder text. | docs review, prerender check |
| AC-30 | Changelog (Changed/Fixed, Compatibility) names life-os kit-gap-header-menu, the measured sizes before and after, and states no API break; `EXPECT_IN_HTML` keeps the header trigger. | CHANGELOG, compat run |

Assumption: AC-1…22 stay as they are; item 6 needs no `BACKLOG.md` fold-in (grep for header and menu rows below).
Assumption: the consumer budget (180 kB gzip) is life-os's; the kit's own gate is AC-23/24 (what the header drags in), not a global number.
Assumption: the choice between `@defer` in the header and a lazy overlay inside `lc-menu` is left to the designer; the lc-menu route also helps other consumers, the `@defer` route is smaller. Constraint: a header-only consumer must meet AC-23 either way.

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency, no API break.
- Names above are proposals from the concept; the designer may choose better ones if the lc-* conventions ask for it.
- The page uses no JavaScript: nothing here may need a script to lay out.

## Assumptions

- Assumption: no `BACKLOG.md` rows touch `lc-hero`, `lc-device-frame`, `lc-character`, `lc-steps` or `lc-note` (grep found none), so nothing is folded in.
- Assumption: the poses are copied as the brand files are, with the kit's own pose set mirrored in `character-svg` data (the designer/developer check whether that file is generated or hand-kept).
- Assumption: `amazed` (brand set, not requested) stays out; the requester can ask later.
- Assumption: the grid and the curve are new inputs on `lc-hero`, not new colours; the concept's names `color="aurora"` and `edge="curve"` are kept unless the design finds a conflict.
- Assumption: one 3.55.0 for all six, as the owner decided on 2026-12-07.

## Open questions

None.

## Resolution

Not applicable: none of the five is covered by the kit today. Parts of the concept that are already covered (Edu sizes 104 to 168 px through `--lc-character-size`) need no work.
