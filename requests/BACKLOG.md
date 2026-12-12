# Backlog

Open findings that don't need a request of their own: nits, known limits, wording and consistency (routing in [CLAUDE.md → Follow-ups](../CLAUDE.md#agent-pipeline)). The `release-manager` appends rows from *Open items* in `release.md`. The `spec-writer` folds the rows on the components a request touches into its spec and deletes them here. To take rows into the next bundle on purpose: `scripts/lc-request.sh --file requests/BACKLOG.md "<component or IDs>"`.

| ID | Component | Finding | Source |
|---|---|---|---|
| 084-B1 | `lcTooltip` | First button of `feedback-tooltip--on-icons` at 360 px and 200 % text: the tooltip ends 3.1 px past the right edge (the 8 px offset is added after the panel was moved onto the screen); its text is whole. A change in the overlay would also move tooltips at 100 % text | [084](084-card-padding-title-large-text/) review round 5, B-1 |
| 084-B2 | `lc-empty-state` | `iconTone="primary"` at 200 % text: the circle doubles (48 to 96 px) while the icon stays 24 px, because `lc-icon` sizes are px. Decorative, no WCAG failure | [084](084-card-padding-title-large-text/) review round 5, B-2 |
| 084-B3 | package | `src/styles/*.spec.ts` (11 files, `density.large-text.spec.ts` 21 kB new in 3.60.1) are inside the published package, as in earlier releases; only the pack check's "no specs" rule flags them. Exclude them from the assets copy | [084](084-card-padding-title-large-text/) release 3.60.1 |
