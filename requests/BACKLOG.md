# Backlog

Open findings that don't need a request of their own: nits, known limits, wording and consistency (routing in [CLAUDE.md → Follow-ups](../CLAUDE.md#agent-pipeline)). The `release-manager` appends rows from *Open items* in `release.md`. The `spec-writer` folds the rows on the components a request touches into its spec and deletes them here. To take rows into the next bundle on purpose: `scripts/lc-request.sh --file requests/BACKLOG.md "<component or IDs>"`.

| ID | Component | Finding | Source |
|---|---|---|---|
| 082-n1 | hero | On an `lc-hero` band the `lc-select` panel and other controls (`lc-switch`, `lc-datepicker`, `lc-combobox`, `lc-number-input`, `lc-search-input`) keep the page palette; only input, textarea, select field, checkbox and radio take the band's ink. Documented as Known in 3.59.0; give them a surface (`[hero-surface]`, `lc-card`) | 082 build.md O2a, changelog 3.59.0 |
| 082-n2 | stories | Raw colours left in stories after the 082 recolour: 13 named `white`/`black` fills or colours, 1 `#fafafa` fill, 8 coloured demo borders (axe 0, decoration); not measured in dark beyond the stories axe ran on | 082 build.md deviation 12, review round 6 N-5 |
