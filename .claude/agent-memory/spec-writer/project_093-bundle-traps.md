---
name: project-093-bundle-traps
description: 093 (23 follow-ups + 42 backlog rows of 4.1.0, 134 points): method for a 100+ point spec, premises corrected by grep, build/design/close rule
metadata:
  type: project
---

Read 2026-12-28 against 4.1.0 (`6ba1a102`); re-check with grep before relying on them.

- **Method that worked for 134 points (spec 284 lines, 114 AC rows):** write rows in a plain text file in the scratchpad (`@KEY ::: B|D ::: point tokens ::: text ::: verified`, one block per package) plus static parts, and generate `spec.md` with a small node script: it numbers the rows, resolves `<<KEY>>` to `AC-n`, builds the scope table, the coverage list and the counts, and throws when a required ID has no row or is closed and built at once. A `|` inside a row breaks the table: check with `awk -F' \\| ' '/^\| AC-/ {if (NF!=3) print NR}'`.
- **Classification the dispatcher asked for:** `build` = a designer already tried the rule (injected, measured), also when a default changes (goes on the AC-6 list); `design` = look, API or behaviour open, or a visible default changes with no tried rule; `close` = on purpose / known limit / already done, with a reason; a measured text loss or WCAG failure is never closed. 22 design rows were put in one contiguous AC block at the end so the designer gets one range.
- **Corrected by grep:** the "demo header" theme button and avatar are the kit's own `lc-header` (fix in the kit); `brandLetter` exists only in `lc-sidenav`; `lc-markdown` is a fourth `replace('{url}', …)` site; `lc-gantt-chart` clamps were already released at enlarged text in 4.1 (`.lc-gantt--enlarged`, six lines): check each "look at the clamps" item before building. `hyphenate-limit-chars` is 31 declarations in 26 sheets (hero `10 4 3`), 13 specs pin it, and layer `lc.foundation` is below unlayered component rules: a kit-wide value needs a sweep by folder after the decision.
- **Packages without shared files:** by component folder (WP1 lists/tables/records, WP2 frame/nav, WP3 charts/viewers, WP4 fields, WP5 overlays/cards/actions, WP6 foundation/demo/docs/tools plus sweep-only folders); shared `styles/*.spec.ts` edited only inside the `describe` of the own component; design rows name the package that builds them.
- **Rule for the owner's "Alles erledigen":** closed points are listed in *Resolution* with a reason; the one row the owner keeps is C-5 (`CLAUDE.md` row for the type check).

Related: [[project-092-bundle-traps]]
