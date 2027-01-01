# Backlog

Open findings that don't need a request of their own: nits, known limits, wording and consistency (routing in [CLAUDE.md → Follow-ups](../CLAUDE.md#agent-pipeline)). The `release-manager` appends rows from *Open items* in `release.md`. The `spec-writer` folds the rows on the components a request touches into its spec and deletes them here. To take rows into the next bundle on purpose: `scripts/lc-request.sh --file requests/BACKLOG.md "<component or IDs>"`.

| ID | Component | Finding | Source |
|---|---|---|---|
| 094-n1 | docs page *Surfaces* | The table of the corners makes the page 67 px wider than a 360 px window, as in 4.2.0; tables of the docs pages should scroll in a box of their own | 094 review-wp1.md R-1-8 |
| 094-n2 | `lc-tag-input`, `mix.field-label` | At 360 px and 200 % text a long label ("Schlagworte") ends 17 px outside its column, onto the next label; older than 4.3. `mix.field-label` has no break rule and twelve fields use it (`overflow-wrap: break-word` with `mix.hyphenate`, tried: two lines) | 094 review-wp3.md R-3-5 |
| 094-n3 | `lc-combobox loadOptions` with `startAtChoice` or `showArrow` | After emptying and leaving, the list opens with "No results" under a set choice; after typing, with the results of the text that is gone (as `showArrow` in 4.2.0) | 094 review-wp3.md R-3-6 |
| 094-n4 | `lc-combobox`, closed | ArrowUp and ArrowDown move a highlight nobody sees and Enter takes it; open the list, as `lc-select` does | 094 review-wp3.md R-3-7 |
| 094-n5 | `lc-sidenav showCollapseToggle`, `lc-sidenav-placeholder` | At 200 % text the button is 88 × 88 px on a rail of 66 px and its row 121 px high, as in 4.2.0; 44 px fixed in both together | 094 review-wp4.md R-4-3 |
| 094-n6 | `lc-pipeline`, comment of `PipelineOrientation` | It says `auto` stands upright where the line's nodes don't fit; it does so where a step has less than 2.75rem, as the JSDoc of `orientation` says (comment only) | 094 build.md |
| 094-n7 | `lc-pipeline` | Known limit: the story `narrow-de`, in 140 px at 100 % text, stands 12 px out in WebKit, as in 4.2.0 | 094 build-wp2.md |
