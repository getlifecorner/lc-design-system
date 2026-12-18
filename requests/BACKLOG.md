# Backlog

Open findings that don't need a request of their own: nits, known limits, wording and consistency (routing in [CLAUDE.md → Follow-ups](../CLAUDE.md#agent-pipeline)). The `release-manager` appends rows from *Open items* in `release.md`. The `spec-writer` folds the rows on the components a request touches into its spec and deletes them here. To take rows into the next bundle on purpose: `scripts/lc-request.sh --file requests/BACKLOG.md "<component or IDs>"`.

| ID | Component | Finding | Source |
|---|---|---|---|
| 086-n1 | lc-bottom-nav | Accepted limit: five items at 360 px (English, floating bar): "Household" and "Documents" sit 2.8 px apart (about one word space at 11 px; icons and pills separate the items). The label budget in the JSDoc and the changelog tells consumers to shorten the labels | 086 design §10/§11, review r3 |
| 086-n2 | lc-bottom-nav | Accepted limit: English five-item bar at 320 px without a hyphenation dictionary (no `lang`) breaks "Househol\|d" mid-word (legible, no overlap, bar 86 px) | 086 design §10/§11, review r3 |
| 086-n3 | lc-bottom-nav | Accepted limit: a raw compound without a soft hyphen that is wider than its column breaks anywhere the browser's dictionary lacks it; two such neighbours sit 2-4 px apart (lazy German raw labels 4.3 / 2.2 / 3.6 px), never overlapping. Soft hyphens (`'Haushalts­übersicht'`) are the documented remedy | 086 design §11, review r3 |
| 086-n4 | lc-bottom-nav | Accepted limit: in forced colours the UA drops `text-shadow`, so the current label is bold (700) again and its width may change there (a wrap or bar jump as in 3.61); measured only at 360 (*Floating*, *Five Destinations*: weight 700, shadow none) | 086 design §11 |
