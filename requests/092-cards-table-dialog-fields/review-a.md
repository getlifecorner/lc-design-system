# Review 092, Part A: Gaps found while moving to 4.0, and everything still open from 3.65

## Round 1 — 2026-12-26, commit c76b37b0

- **Reviewed:** the kept Storybook of Part A (1,586 stories, 23 new, none gone) and a copy of its demo, against 4.0.0 (`70d8b2aa`). Everything in Chromium; AC-10, 21, 28–30, 35, 36, 45, 52, 101 also in WebKit; AC-28, 30, 45 and stacked dialogs (AC-29) also in Firefox.
- **Screenshots, scripts, logs:** `tmp/story-shots/092/review-a/` (34 stories × 360 · 1024 · 1280, light · dark; 11 pictures opened, the rest measured).
- **Left for the joined state:** the 456 stories that only embed a touched component, demo guard, consumer check, `check-entries`, `test:tools`, MCP manifest.
- Points 1 and 2 of `build-a.md` are decided in `design-b5.md`. I see no fault in them.

| AC | Result | Evidence |
|---|---|---|
| 1 | pass | no page overflow in the 34 stories at 320, 360, 1024 and 1280 px |
| 2 | pass | ring of the table's scroll area and of a focused plain row 6.31:1 light, 6.88:1 dark; forced colours: solid, 2 px |
| 3 | **fail** (R-A2) | 360 px, 200 % text: 33 of 34 fit and nothing is cut; `data-display-table--focus-a-plain-row` widens the page by 52 px |
| 4 | pass | `regionLabel` (default `Table`) is an input; German and RTL stories |
| 5 | pass | axe: 204 shots, 0 violations. Touch targets ≥ 44 px, apart from the documented 28 px in a sidenav heading |
| 6 | pass | 482 stories, 1,928 shots: 1,582 identical, 346 differ, all in the 101 stories `build-a.md` lists. Header and footer in real shells: 64 cases identical |
| 7 | pass | `popover` is set by script only, the layouts stand in the CSS |
| 8 | pass | read: inputs, hooks, stories, argTypes, JSDoc |
| 9 | recorded | gates in `build-a.md`, not repeated. The changelog draft is neutral, its values match mine |
| 10, 101 | pass | card: every action fills the area (±0 px), 320 to 1280 px, roomy, RTL, 200 % text; labels ≤ 2 lines at 360, 3 at 320. Alert: fills it below 576 px, own width from there |
| 11, 12 | pass | corners 12 px (4 with `--lc-radius: 4px`); label to outline ≥ 5 px; pill round, `rectangular` 4 px |
| 20 | pass | logo = text = first link (±0 px): 17 (roomy 22) below 640 px, 24 (30) below 1024, 32 (40) up to 1920; hook 40 · 40 · 40; RTL, 200 % text |
| 21 | pass | rows 0 px off centre (≤ 0.2 at 200 % text), 320 to 1920 px, roomy, RTL; body ≤ 768 px; label = field |
| 24 | pass | font/row/gap of loose and section items 14/42/0 compact, 15/46/0 roomy, 15/44/0 touch; groups 14/36/1, 15/40/1, 15/44/1; placeholder equal |
| 28 | pass | modal and drawer over the sticky column at 320, 360, 1024, 1280 px: 25 of 25 points hit the dialog, all others the backdrop |
| 29 | pass | select, date, menu, popover, tooltip: 9 of 9 points, same place as with the layer off; Escape closes one layer at a time; the toast is on top and clickable. The drag copy of `lc-assignment` is not: R-A1 |
| 30 | pass | role, `aria-modal`, name, 28 of 28 Tab stops inside, scroll lock, focus back; the five specs unchanged |
| 33 | pass | first and last cell in line with the card's head (±0 px): 18 (23) px at 360 and 1280 px, LTR and RTL |
| 34 | pass | `tabindex="-1"`, ring 2 px, Tab and Shift+Tab reach the neighbours; no new stop otherwise |
| 35 | pass | `th` against `td`: 657 computed properties, 0 differences; `rowheader` in the phone list |
| 36 | pass, see R-A2 | where it scrolls: named region, tab stop, arrow keys 0 → 120 px, ring; no attribute elsewhere. In a grid or flex parent it never scrolls |
| 37 | pass | head and rows 34 compact, 48 roomy, 44 touch (`md`: 42, 56, 48) |
| 45 | pass | after two taps and arrow keys on a refused option the old one stays checked; one `change` per tap |
| 52 | pass | projected text has `hyphens: manual`; the file name keeps one line and its ellipsis (with `auto`, WebKit gives two lines and none) |
| Demo | pass | `/` in EN and DE, 360 to 1920 px: no overflow, one header row from 1024; row headers in `/projects` (5) and `/costs` (10) |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R-A1 | must-fix: a regression of this release, caused by AC-28 | `lc-assignment` in a dialog, while dragging: `form-assignment--default` in a box layered like `.lc-modal`, 1280 px, light | The copy under the pointer is above the dialog, as in 4.0.0 (3 of 3 points) and as its comment says | It lies beneath the dialog (0 of 3), because its CDK container isn't in the top layer. A drawer with a backdrop has the same layer (not measured). Drop, dashed origin, status text and targets still work |
| R-A2 | must-fix: AC-3 fails, AC-36 takes no effect (the cause is in 4.0.0 too) | `lc-table` wider than a grid, a flex row or a box that shrinks to its content, directly in it or with an element between; light | The table is as wide as its parent and scrolls in its named area | The page gets wider, no region, no tab stop. `data-display-table--focus-a-plain-row`, 360 px, 200 % text: +52 px. `data-display-table--scroll-region-de` in a plain grid, 360 px: table 655 px in 328, page +311 px. Same in WebKit and Firefox |

**Fix for R-A1** (tested by injection): in `showGhost()` (`assignment.component.ts`, l. 728 on the feature branch) raise the copy with `raiseToTopLayer` once it stands in the container, under the dialogs' conditions (`showPopover` exists, no `data-lc-top-layer="off"`). Not with `TopLayerService.raise`: the copy would count as a layer and lift the toasts on every drag. `popover-reset` doesn't fit either, it would take the item's padding, border and ground.

```scss
.lc-assignment__ghost { right: auto; bottom: auto; margin: 0; overflow: visible; } // undoes the browser's popover styles
```

Measured: 3 of 3 points, same place and size (487, 372.5, 174.3 × 32), no other computed property changes; without the rule the copy jumps to 1040, 807. Add a spec (`testing/top-layer.ts`) and a story of the component in a dialog.

**Fix for R-A2** (tested by injection): `table.component.scss`, beside `overflow-x: auto`.

```scss
.lc-table-wrapper--responsive { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; }
```

- Measured: 8 kinds of parent, directly and with an element between, LTR and RTL, 360 and 1280 px, in three browsers: 192 of 192 cases pass (as built 72). A narrow table keeps its width (146.4 px). `focus-a-plain-row` at 200 % text: page +0, region "Tasks".
- Neutral elsewhere: 140 cases with 168 tables, 54 of them also scrolled: no box moves.
- `align-content: start` is needed: in a wrapper of 820 px the rows would grow from 42 to 156 px. `min-width: 0` on the host isn't enough: with an element between, the page stays 311 px too wide.
- Add a spec, take the `minmax(0, 1fr)` out of one of the four table stories that work around it, and a line under *Fixed*: "`lc-table` in a CSS grid, a flex row or a box that shrinks to its content scrolls in its own area instead of widening the page". It counts as a listed change for AC-6.

### Points 3 to 8 of `build-a.md`, and the backlog

| | Answer | For the backlog (nits) |
|---|---|---|
| 3 | Agreed | JSDoc of `align`: a single field belongs in a `<form>` or `<fieldset>`; without one its label stands 106 px (360) to 330 px (1280) from the field's start |
| 4 | The rendering is right: the drawer with a backdrop lies on top | The story: `[showBackdrop]="false"` on the right drawer too, or one drawer; now the focus stands in a drawer under a backdrop |
| 5 | Keep 46 px (60 roomy, 52 touch) in 4.1; a gap in my design A3 | The sum row follows `size`, row + 4 px: `sm` 38, 52, 48; `lg` 60, 74, 66 (today lower than its rows). Its text in the phone list with `size="sm"`: 14 px instead of 12 |
| 6 | 44 px to touch is right | `design.md` l. 146 says 36: my error, corrected here only |
| 7 | Agreed: a bare `lc-header` follows AC-20 | `design.md` l. 348 says "identical to the baseline": my error, corrected here only |
| 8 | Agreed | – |
| – | Also seen | Centred hero text leaves one word on its last line ("Supportanfragen." at 1280, "account." in the demo at 360): `text-wrap: balance`, as the title has it |

The five backlog rows of `build-a.md` stay as they are.

**Verdict:** changes requested
