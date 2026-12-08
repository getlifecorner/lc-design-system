# Backlog

Open findings that don't need a request of their own: nits, known limits, wording and consistency (routing in [CLAUDE.md → Follow-ups](../CLAUDE.md#agent-pipeline)). The `release-manager` appends rows from *Open items* in `release.md`. The `spec-writer` folds the rows on the components a request touches into its spec and deletes them here. To take rows into the next bundle on purpose: `scripts/lc-request.sh --file requests/BACKLOG.md "<component or IDs>"`.

| ID | Component | Finding | Source |
|---|---|---|---|
| 054-n2 | modal, confirm-dialog | AC-6: WebKit not automated; manual Safari/iOS check of the *Focus return (3.34)* stories (`document.activeElement` = the trigger's `<button>` after close). Still open after 055, 056, 057, 065 AC-24, 068, 071, 072 AC-19 (2026-11-21): WebKit not installed here, no Playwright library in the session. Still open after 072. 2026-12-06: still no WebKit driver in the agents' environment (074; no Playwright package, `npx playwright` needs an approval); 074 adds the *initial focus* stories to the same check (modal, confirm-dialog, Chromium only). | 054 build.md, Deviations; 074 build.md |
| 080-n1 | button, hero | Contrast values are quoted two ways: design §5 rounded (5.21, 13.18, 14.68, 7.56, 8.87), spec, story and changelog floored (5.20, 13.17, 14.67, 7.55, 8.86); minimums equal. Keep the floored ones | 080 review finding 4 |
