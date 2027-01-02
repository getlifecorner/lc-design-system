# Backlog

Open findings that don't need a request of their own: nits, known limits, wording and consistency (routing in [CLAUDE.md → Follow-ups](../CLAUDE.md#agent-pipeline)). The `release-manager` appends rows from *Open items* in `release.md`. The `spec-writer` folds the rows on the components a request touches into its spec and deletes them here. To take rows into the next bundle on purpose: `scripts/lc-request.sh --file requests/BACKLOG.md "<component or IDs>"`.

| ID | Component | Finding | Source |
|---|---|---|---|
| 095-n1 | `lc-bar-chart`, `lc-stacked-bar-chart` | Two values of the step at the same height keep only 1 px beside each other ("114 €" and "115 €" 1.8 px apart); they could keep the space of `VALUE_SPACE` as added values do | 095 review.md R-4-3 |
| 095-n2 | docs page of `lc-table` | Paints only after 18 to 35 s, with some 90 tables of live stories, as in 4.3.0 | 095 review.md R-4-4 |
