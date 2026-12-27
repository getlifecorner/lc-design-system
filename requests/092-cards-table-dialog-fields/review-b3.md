# Review 092, part b3: fields, file upload, accordion, assignment, note, chip

## Round 1 — 2026-12-26, commit `7ba49166` (joined as `073502eb`)

Storybook: `/private/tmp/claude-501/s/848252033318/scratchpad/fields-dev/storybook-7ba49166`. Shots: `tmp/story-shots/092/b3/r1/` (`new/`: 27 of the 29 new stories, 360 · 1280, light · dark, without the English twins of two German ones; `sheet-a…e.png`). Scripts: `tmp/092/b3/review/`. In this part's folders the joined code differs only in two lines of `accordion.stories.ts` and one spec, so this round counts for it too.

### The four deviations of `build-b3.md`: all accepted

| # | Deviation | Measured |
|---|---|---|
| 1 | `lc-assignment`: the select fills its place | Select = place in every slot (262 × 44/50 px at 320, 302 × 44/50/70 at 360, 805.7 × 36 at 1280); the default story has the boxes of 4.0.0 |
| 2 | `lc-combobox`: chips with `[wrap]="true"` | Choices that fit keep size and place ("Apple" 74.9 × 28). A long one is 121.1 × 44.3 px, × on the first line, the field stays 160 px |
| 3 | `lc-slider`: text 12 px below the track | That is 4 px below the thumb (8 at 200 %), and 4 px below the ends of the range. The design's 4 px count from the thumb |
| 4 | `lc-slider` in forced colours: track 4 px high | 360 px: the text is clear of the track. Stays under *Fixed* |

The three changed assertions follow AC-55 and AC-90: agreed.

### Acceptance criteria

| AC | Result | Evidence |
|---|---|---|
| 46 | pass | `<legend>`, weight 400, 13 px, `--lc-ink-3`, in three stories |
| 47, 48 | pass | No list from the kit; "Costs.xlsx" is refused by name; own texts in the zone, its name and the size message, EN and DE; ground, line and weight by hook in both themes. See R-B3-2, R-B3-3 |
| 49 | pass | No role, no live region, `aria-hidden="true"` |
| 50, 51 | pass | Nine accordions as wide as their place at 320, 360 (200 %, RTL), 1280 px; body and chevron 0 s with `animated=false`, else 0.15 s |
| 53, 54 | pass | Pool of 4 free: a filled slot offers 5, an empty one 4; "Element wählen" shown and in the alert; no cut text at 320 and 360 px, 100 and 200 % |
| 55 | pass | Nine stories: 12/18 px, 4 px below the field, `aria-describedby`; `aria-invalid` and alert only with an error |
| 56 | pass | `/`, `-` and `.` open the right day in US and German order |
| 57, 58 | pass | Six fields = column (160 px, 256 and 296 at 200 %); RTL panel 8/8 px from the edges at 320, 10/16 at 360, 948/16 at 1280 |
| 89, 90 | pass | Picture 56, tile 38, avatar 40 px, gap 12, text 218/236/234 px at 360, mirrored in RTL; 12 px corners on every chip, also wrapped and in the combobox |
| 1 | **fail** | R-B3-1. Everywhere else page = window at 320, 360 and 1280 px |
| 2, 3 | pass | Both themes looked at, forced colours on the slider; all new stories in forced colours by axe and text ≥ 5.41:1 (build-b3.md); nothing cut or overlapping at 200 % |
| 4, 5 | pass | New texts are inputs, with German stories; axe 0 violations (build-b3.md). Older texts and focus: R-B3-3, R-B3-4 |
| 6 | pass | 1,236 of 1,268 shots identical, 32 explained (build-b3.md); the list in the spec needs a line, see *Notes* |
| 8 | pass | Names, types, defaults and JSDoc as in design §2; argTypes with default; neutral content; changelog draft checked |
| 7, 9 | open | After the join of all parts |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| R-B3-1 | **must-fix** | `lc-rating` with `showValue`, as in 4.0.0: `form-rating--half-stars` 360 and 320 px, `--with-count` and `--with-help-and-error` 320 px, both themes | No star on the value, page and column keep their width (WCAG 1.4.10) | `half-stars` at 360: 63.9 px for five stars of 24 px, two of them on "4,5/5" (four at 320). `with-count` at 320: page 350 px. `with-help-and-error` at 320: 297.8 px in 288 |
| R-B3-2 | should-fix | `form-file-upload--reset-and-own-list`, 360 px, when the page calls `reset()` in its `filesSelect` handler | "Costs.xlsx: This file type is not accepted." stays (WCAG 3.3.1) | No message: it is set before the event, so `reset()` clears it. Natural use, as the selection adds up until `reset()` |
| R-B3-3 | should-fix | `form-file-upload--file-states`, 360 px, Enter on the × of a row, as in 4.0.0 | Focus on the × of the next row, else the one before, else the zone; `lc-notification-center` does it like this | Focus on `<body>`, nothing marked, in Chromium, WebKit and Firefox. The next Tab does land beside the removed row |
| R-B3-4 | should-fix | `lc-combobox` with `multiple`, page `lang="de"`, as in 4.0.0 | Each × names its choice in the page's language (WCAG 3.1.2, 2.4.6), like "Remove Roof garden" in `lc-tag-input` | "Remove chip" on every chip, and no input changes it |
| R-B3-5 | nit | `lc-assignment`, 200 % text, filled slot, as in 4.0.0 | Most of the width for the text | 152 px (`--_icons: 4.75rem`) go to × and arrow, 87 px stay, place 530 px high at 360 px. Nothing is cut. Backlog: reserve in px |

### R-B3-1: the rule

Template: stars and value go into `<div class="rating__field">` after the label. `ratingClasses()` adds `rating--many` when `max() > 5`.

```scss
.rating, .rating__field { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; max-inline-size: 100%; }
.rating__field, .rating__stars { min-inline-size: 0; }
.rating__value { white-space: normal; } // instead of nowrap
// More than five stars share the row, 24 px from one to the next at least (22 px and the 2 px gap).
.rating--many .rating__stars { display: inline-grid; grid-auto-flow: column; grid-auto-columns: minmax(22px, auto); }
.rating--many .rating__star { min-inline-size: 0; }
@media (max-width: 1023.98px) { // at the end of the block that is there; its gap 0 and 44 px boxes stay
  .rating--many:not(.rating--readonly):not(.rating--disabled) .rating__stars { grid-auto-columns: minmax(24px, 44px); }
  .rating--many:not(.rating--readonly):not(.rating--disabled) .rating__star { inline-size: auto; }
}
```

- `mix.enlarged-text` and `max-inline-size` in the media query are then covered and go; `density.large-text.spec.ts` lists ten components instead of eleven.
- **Tested as written:** this block, compiled inside the real sheet (`rating-sheet.mjs`), gives the measured boxes in 88 views of the 11 stories and in 294 narrow places (320 and 360 px, 200 % text, LTR and RTL).
- **What changes against 4.0.0:** 360 px `half-stars` (103.5 px high, label · stars of 44 px · value), `with-count` (55.5), `ten-stars` (73, stars 32.8 px instead of 29); 320 px also `default`, `large`, `required`, `with-help-and-error` (71.5) and ten stars of 28.8 px instead of 25. Nothing at 200 % text, at 768, 1024 or 1280 px.
- **New story** `form-rating--in-a-narrow-column` (German label, value and count, ten stars, plain `1fr`), and a spec for wrapper and class. Check at 320 and 360 px, 100 and 200 %, LTR and RTL: no star on the value, page = window, five stars 44 px, ten ≥ 24 px.
- *Ten Stars* and the SCSS comment say 29 px: now 32.8 px at 360, 28.8 at 320. Changelog: *Fixed* (value, page width), *Changed* (ten stars), *Compatibility* (`.rating__field`).
- Known limit: a `1fr` column narrower than its stars still grows (five need 220 px, ten 240).

### R-B3-2 to R-B3-4: the rules (2 and 3 tested in the browser)

- **2:** in `processFiles`, update `selectedFiles`, emit `filesSelect`, then `rejections.set(rejected)`. JSDoc of `reset()`: "Called in the handler of `filesSelect`, it keeps the messages of that selection." One unit test.
- **3:** in `removeFile`, before the update and only if the list holds the focus (the check in `reset()`): `const at = this.selectedFiles().indexOf(file); (buttons[at + 1] ?? buttons[at - 1] ?? zone)?.focus()`, with `buttons` = all `.file-upload__file-remove`. One unit test.
- **4:** `readonly removeAriaLabel = input('Remove chip')`, JSDoc: "Name of the × on a chosen chip (`multiple`, since 4.1). `{label}` is the choice: `Remove {label}`, German „{label} entfernen“." Bound to the chip's `removeAriaLabel`, filled with a function as in `lc-menu`. The default stays, so nothing breaks. argType, row in `internationalization.mdx`, set in `form-combobox--open-on-focus-off-de`, one unit test, *Added*.

### Notes

- **For the spec:** AC-6 gets `lc-rating` (R-B3-1), the error line of a bound form (AC-55), the list of a filled slot (AC-53), a long chip in `lc-combobox` (AC-57) and the slider's track in forced colours. R-B3-1 and the input of R-B3-4 become criteria.
- **Mistakes in `design-b3.md`:** the demo route is `/tasks/import`, not `/import`; "`lc-combobox` needs no change" was wrong (deviation 2).
- **Backlog, agreed:** the menu's viewport margin (in the three stories measured, panels keep ≥ 10.5 px to the window in LTR and RTL), tags of `lc-tag-input` without `--lc-chip-radius`, the row of `data-display-chip--sizes`; and R-B3-5.
- **Open until the joined state:** full Jest, `test:tools`, demo build and guard, compat check with prerendering, all stories against the baseline.

**Verdict:** changes requested
