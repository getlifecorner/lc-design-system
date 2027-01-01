# Review 094, WP4: Frame and overlays

## Round 1 — 2027-01-01, commit `823316de`, Storybook `tmp/094/storybook-wp4`

Samples only; `build-wp4.md` is the evidence for the rest. "320@32" = 320 px wide, text at 200 %. Engines: C = Chromium, W = WebKit, F = Firefox.

| AC | Result | Evidence |
|---|---|---|
| 41 | pass | Code and `hyphenation.spec.ts` read; `sidenav-placeholder--collapse-toggle` at 1280@32: "Morgen-/bucht roof", "Halm-" with hyphens |
| 42 | pass | `with-captions`, Enter on Next to the last and on Previous to the first picture, C and W: focus on the dialog "Image lightbox", next Tab on "Zoom out" |
| 43 | pass | `five-labels-de` 320@32: "Über-/sicht", bar 149 px, page +0. `floating-large-text` at 320 px in C, W, F: the same breaks in all three |
| 44 | pass | `app-shell-phone`: avatar and target 48 × 48 px at 320, 360 and 1280@32, at least 8 px to both edges (320: 8 px below); 360@20: 40 px, 8.8 px; 100 %: 32 px avatar as before |
| 45 | pass | Markup read; measured by the developer |
| 46 | pass as written, see **R-4-1** | The input is inside the visible box in 16 runs in F and 8 each in C and W. Its message is not always |
| 47 | pass | Rule, class and spec read; motion measured by the developer |
| 48 | pass | 1280@16 and @32, open and rail: collapse row, button and bottom block at the same place and size as in `lc-sidenav`, ±0 px; `inert`, `aria-hidden`. API: `showCollapseToggle`, boolean, `false`, JSDoc and argType right |
| 49 | pass | Rule gone, spec guards it |
| 50 | pass | `at-the-window-edge`: three panels at x = 8 at 360×800, 360×560@32, 1280×560 in C, W, F; at least 16 px to the bottom |
| §3.1 gallery | pass, check again after joining | Print media from light and dark: active filter without a fill, text and edge `--lc-mark` (oklch 0.48), the same from both themes |

## Findings

| ID | Severity | What is wrong | What to build |
|---|---|---|---|
| R-4-1 | should-fix, **now** | `lc-accordion`, first wrong field: the input stands in view, but its **error message** can stay below the edge, and the field's focus ring is cut there. "Enter who has the key." is hidden by 24 px in the dialog at 360×640 (C, W), 86 px in the dialog and 47 px in the drawer at 320×500@32 (F). The reader sees a red box and not why. The JSDoc and the story promise "the whole field" | In `showFocusedField`: first `scrollIntoView({ block: 'nearest' })` on each element that the focused element names in `aria-describedby` **and** that lies in this section, then on the focused element, so the field wins when both don't fit. Tried on your build with an injected script, 3 engines, dialog and drawer, both sizes: the message is completely visible in 20 of 20 runs (12 in F) and the ring is whole; where the field stood right before, it can stand at another height, still in view. Spec: order of the calls; a description outside the section is left alone. JSDoc: "the whole field with its message" |
| R-4-2 | nit, in the same commit | `lc-sidenav-placeholder` on the rail at 200 % text: the shape for `bottomHeight` is `--lc-touch` = 88 px wide on a rail of 66 px and sticks out on both sides (the real block has 28 px). In 4.2.0 too, visible in the new story | `max-inline-size: 100%` on `.lc-sidenav-placeholder__top--rail` |
| R-4-3 | nit, backlog | `showCollapseToggle` at 200 % text: the button is 88 × 88 px on a rail of 66 px and its row 121 px high. As in 4.2.0; the placeholder follows it | 44 px fixed in `lc-sidenav` and the placeholder together |

## Decisions

1. **Letter spacing of the enlarged labels: approved at `-0.025em`** (the code's value; not -0.02em). In `floating-large-text` at 320 px -0.02em is enough in three engines, and without it Firefox breaks "Übe/rsicht"; in the demo -0.02em missed by a fraction (developer, `823316de`). The alternative, a smaller gap between two labels (4 px), would make neighbours run together. At 22 px it is close to the kit's titles (-0.02em); at 125 % (13.75 px, -0.34 px) the labels stay legible (`five-labels-de`, 360 px). A reader's own text spacing (WCAG 1.4.12) wins over it and loses no text.
2. **"lungen" 3 px from the bar's edge at 360 px: approved.** It is whole and inside its label, and that label is as far from the edge (3 px) as the first one on the left; the fourth line it saves is 32 px of a bar that covers the page.
3. **Hyphens in the side navigation (+42 px for one name): approved.** A syllable with a hyphen is worth a line.
4. **Assertions:** the changes in `bottom-nav.narrow-label.spec.ts`, `accordion.animated.spec.ts` and `labels.large-text.spec.ts` name the new rules and weaken nothing. Approved.
5. **AC-6 list:** the three additions are right and stand in `spec.md` (rows `lc-bottom-nav`, `lc-header`, `lc-sidenav`).

**Verdict:** changes requested, R-4-1 with R-4-2. No round 2 before joining: the developer measures the message in the two new stories in three engines, then WP4 can be joined; I look at both stories and at the gallery's print on the joined state.

## Joined state — 2027-01-01, code `90bcf01a`, Storybook `tmp/094/storybook-joined`

| Point | Result | Evidence |
|---|---|---|
| R-4-1 | **fixed** | 9 of 9 runs: the whole field, its message and its ring (2 px outline) are in view. Below the input at least 24 px are free. Dialog 360×640 in C and W: the message ends on the edge (0.2 px), 24 px of it were hidden before. Dialog and drawer 320×500@32 in F, two runs each: it ends 0.2 to 127 px inside (86 and 47 px outside before). Drawer 360×640 in C: 12 px inside. `behavior: 'instant'` is right: two smooth scrolls in a row stop each other (developer's measurement, code read) |
| R-4-2 | **fixed** | Rail at 1280@32, with a shape in both slots (`railTopHeight` 40 px, `bottomHeight` 44 px): 41 px wide, 12 and 13 px to the edges of the 66 px, no shape outside. At 100 %: 44 px as before |
| Gallery on paper (§3.1, with WP1's `.gallery__more`) | **pass** | `with-categories` with `maxItems: 5`, so the filters and "+7" stand on one A4 page; PDFs from a light and a dark page, each with and without background graphics. All four read. The active filter has no fill, its text and edge are petrol: 6.34:1 on white, 5.98:1 on the tinted ground of the dark preview. The other filters 7.72 and 7.28:1. "+7" keeps its veil in all four: white on it is at least 4.76:1, also over a white picture |

- The two print rules don't touch each other: only `.gallery__more` is `exact`, the filters stay `economy`.
- The tinted page in the PDF from the dark page with background graphics is Storybook's own preview (`preview-head.html`), not the kit.
- Nothing new found. R-4-3 stays for the backlog.

**Verdict:** approved. WP4 has no open point on the joined state.

## For the memory

- A focused field "in view" says nothing about its message and its ring: measure the element of `aria-describedby` too.
- Shapes sized with `--lc-touch` double at 200 % text and leave a 66 px rail.
