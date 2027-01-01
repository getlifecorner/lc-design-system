# Request 095: Long names in the bar chart, the closed combobox, long field labels, and the whole backlog of 4.3

- **From:** bundle (owner)
- **Received:** 2027-01-01
- **Gap IDs:** backlog 094-n1 to 094-n7; the follow-up of 094 (AC-19) from the inbox
- **Referenced files:** the sources of the rows are in `/Users/eric/Documents/Projekte/life-cockpit/lc-design-system/requests/094-print-combobox-tap-colour/` (`review-wp1.md`, `review-wp3.md`, `review-wp4.md`, `build.md`, `build-wp2.md`)
- **Kit version at intake:** 4.3.0

## Requirement (verbatim)

**Bundle of 2 collected requirements**

Started by the owner on 2027-01-01 22:30: one request and one version for all items. Each item keeps its requester (from:), its directory (dir:) and its date.

### Item 1 (backlog of 4.3.0)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2027-01-01 22:30

Owner, 2027-01-01, in reply to the status of 4.3.0, which named what waits for the next bundle (the long names in the bar chart and the seven small rows of the backlog): "alles umsetzen". So every row of `requests/BACKLOG.md` belongs to this version:

| ID | Component | Finding | Source |
|---|---|---|---|
| 094-n1 | docs page *Surfaces* | The table of the corners makes the page 67 px wider than a 360 px window, as in 4.2.0; tables of the docs pages should scroll in a box of their own | 094 review-wp1.md R-1-8 |
| 094-n2 | `lc-tag-input`, `mix.field-label` | At 360 px and 200 % text a long label ("Schlagworte") ends 17 px outside its column, onto the next label; older than 4.3. `mix.field-label` has no break rule and twelve fields use it (`overflow-wrap: break-word` with `mix.hyphenate`, tried: two lines) | 094 review-wp3.md R-3-5 |
| 094-n3 | `lc-combobox loadOptions` with `startAtChoice` or `showArrow` | After emptying and leaving, the list opens with "No results" under a set choice; after typing, with the results of the text that is gone (as `showArrow` in 4.2.0) | 094 review-wp3.md R-3-6 |
| 094-n4 | `lc-combobox`, closed | ArrowUp and ArrowDown move a highlight nobody sees and Enter takes it; open the list, as `lc-select` does | 094 review-wp3.md R-3-7 |
| 094-n5 | `lc-sidenav showCollapseToggle`, `lc-sidenav-placeholder` | At 200 % text the button is 88 × 88 px on a rail of 66 px and its row 121 px high, as in 4.2.0; 44 px fixed in both together | 094 review-wp4.md R-4-3 |
| 094-n6 | `lc-pipeline`, comment of `PipelineOrientation` | It says `auto` stands upright where the line's nodes don't fit; it does so where a step has less than 2.75rem, as the JSDoc of `orientation` says (comment only) | 094 build.md |
| 094-n7 | `lc-pipeline` | Known limit: the story `narrow-de`, in 140 px at 100 % text, stands 12 px out in WebKit, as in 4.2.0 | 094 build-wp2.md |

### Item 2 (inbox)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2027-01-01 00:48

Follow-up of request 094 (AC-19 for the next chart): `lc-bar-chart` with twelve names of about 20 letters at normal text size lets neighbouring names touch: 58 pairs at 360 px, 22 at 768 px, 12 at 1280 px, as in 4.2.0. `lc-stacked-bar-chart` got the cure in 4.3 (names are shortened or thinned out, commit `2afe0ea5` before joining); do the same here, a chart in which nothing touches stays unchanged. Details in requests/094-print-combobox-tap-colour/build-wp2.md, row 19.
