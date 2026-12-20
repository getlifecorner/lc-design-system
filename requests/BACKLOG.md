# Backlog

Open findings that don't need a request of their own: nits, known limits, wording and consistency (routing in [CLAUDE.md → Follow-ups](../CLAUDE.md#agent-pipeline)). The `release-manager` appends rows from *Open items* in `release.md`. The `spec-writer` folds the rows on the components a request touches into its spec and deletes them here. To take rows into the next bundle on purpose: `scripts/lc-request.sh --file requests/BACKLOG.md "<component or IDs>"`.

| ID | Component | Finding | Source |
|---|---|---|---|
| 088-n1 | lc-tabs, lc-notification-center, lc-kanban-board, lc-timeline | Sample content: in the stories (`tabs` 111–119, 289 · `notification-center` 9–18, 168, 183 · `kanban-board` 56 · `timeline` 87–90) the founder pushes commits and the landscape architect merges a pull request. Developer activity is generic, but the roles of the sample team (design §2) don't fit it. Give the activity to people whose role does, or to an invented developer outside the team | 088 review r2/r3, finding 10 |
| 088-n2 | CHANGELOG | The 3.16.0 intro reads "The parts for a page that connects accounts: …". It names no consumer, but it is the last trace of that flow. Neutral wording: "The parts for a settings page with amounts: a money display, …" | 088 review r3, finding 11 |
| 088-n3 | lc-combobox, neutral-content spec | `combobox.component.html:3` cites an internal test name in a comment that ships in the package ("(compat probe-330)"); `neutral-content.spec.ts:7` has one comment line of about 115 characters, where its neighbours are wrapped | 088 review r3, finding 12 |
