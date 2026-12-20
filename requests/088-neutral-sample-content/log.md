# Log 088: Neutral sample content across the kit's public texts

## Owner decisions

2026-12-20 12:58: Which neutral sample world? → One fictional company (projects, tasks, customers, invoices, support tickets), fixed names in German and English.
2026-12-20 12:58: What stays of the provenance in public texts (stories, JSDoc, docs)? → The version only ("since 3.40"); no consumer, request number or gap ID.
2026-12-20 12:58: Changelog? → Old and new entries neutral (no consumer names, consumer pages or gap IDs; content, measurements and API-break notes stay).
2026-12-20 12:58: When? → Now, as its own request; the 087 follow-up stays in the inbox.
2026-12-20 12:58: Process rule committed on main beforehand (9afa40a, CLAUDE.md → *Neutral examples*).
2026-12-20 16:17: The sample company's name "Farnholm" (the owner was told that only domains and Wikipedia were checked, and could still change it) → "Passt."

## Handoffs

Times come from `date '+%Y-%m-%d %H:%M'` when the row is written, never estimated.

| Time | From → to | Status | Reason | Task |
|---|---|---|---|---|
| 2026-12-20 13:08 | spec-writer → ui-ux-designer | done | The spec is ready and needs no owner decision. It has no major change, no new dependency, and no brand question the owner's documents leave open. | Design the sample world and the rewrite rules for AC-1…AC-21 of spec.md: the company's names in German and English, the sample-data.mdx layout, an old-to-new mapping of 40–60 rows, the N1–N5/P regexes and allowlists, one 'since X.Y' form, the story-only logo and figures (AC-6), the fixture table with character counts (AC-18), and the 3.63.0 baselines before any edit. |
| 2026-12-20 13:42 | ui-ux-designer → web-developer | done | The design covers AC-1 to AC-21, the baselines were taken before any edit, and no owner decision is open. | Implement design.md of request 088 in the order of §1: the sample page and assets, the provenance script, the fixed strings, the story content, the CHANGELOG and the guard spec. Then compare with the baselines of §9.2; don't rebuild 3.63.0. |
| 2026-12-20 16:17 | web-developer → ui-ux-designer | done | Every gate is green on one commit. AC-18 has seven line-count exceptions and AC-13 is a review step, so both need the designer. | Review request 088: the page *Sample Company* and the stories named in `build.md` → Deviations (1 to 8), and the 15 changelog entries of AC-13. |
| 2026-12-20 16:17 | web-developer → ui-ux-designer | done | All gates are green on one commit, but the deviations need the designer's agreement and AC-13 is a review step. | Review request 088: the page `sample-company--docs`, the stories named in build.md → Deviations (confirm or reject 1 to 8, above all the seven app-shell stories with one more line and the replaced §8 words), and the 15 changelog entries of AC-13 (`python3 tmp/088/cl-check.py --rank`). |
| 2026-12-20 16:32 | ui-ux-designer → web-developer | changes-requested | A broken image and consumer names in shipped texts contradict AC-4, AC-5 and AC-7, and both are small code fixes. | Fix findings 1 to 7 of `review.md` round 1 in request 088 (the broken figure in `area-map` *Light Hero*, the 21 leftover lines with the two new guard patterns, the project facts, the nits). Then rebuild Storybook, check that no image in the `area-map` stories is broken, repeat the layout comparison for `area-map`, `app-shell`, `card`, `input` and `table`, and run the gates and AC-15 again. |
| 2026-12-20 16:40 | web-developer → ui-ux-designer | done | All findings are fixed and every gate is green on one commit, so the design review can close the round. | Review request 088, round 2: check findings 1 to 7 of `review.md` against `build.md` → *Round 1 fixes* (stories `area-map` *Light Hero*, `app-shell` *Wide page*, `table` *With Cell Formatting*, `card` *With Header Action*, page `sample-company--docs`), and confirm the additions beyond the list ("Agent Runs" → "Tasks" in `sidenav`, the `card` texts). Decide whether the developer activity in the `tabs` story stays. |
| 2026-12-20 16:47 | ui-ux-designer → web-developer | changes-requested | Consumer names, gap IDs and a path into another repository still ship in the npm package and the served changelog, which contradicts AC-4, AC-9 and AC-11. | Fix findings 8 and 9 of `review.md` round 2 in request 088: reword the 24 listed lines, rewrite the text inside the template comments of the 29 `*.component.html` files (every comment stays in its place), and add `N4c`, `P4` and the templates to the guard. Then run the gates and AC-11, AC-12 and AC-15 again; after the library build, `node tmp/story-shots/088/r2/package-scan.mjs` must report 0 hits in the package and its source maps. |
