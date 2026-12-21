# Backlog

Open findings that don't need a request of their own: nits, known limits, wording and consistency (routing in [CLAUDE.md → Follow-ups](../CLAUDE.md#agent-pipeline)). The `release-manager` appends rows from *Open items* in `release.md`. The `spec-writer` folds the rows on the components a request touches into its spec and deletes them here. To take rows into the next bundle on purpose: `scripts/lc-request.sh --file requests/BACKLOG.md "<component or IDs>"`.

| ID | Component | Finding | Source |
|---|---|---|---|
| 089-n1 | lc-gauge, lc-diff-viewer, lc-markdown, lc-document-viewer, lc-error-display | Built-in texts without an input: gauge "of", diff-viewer "Diff too large…", markdown "Failed to load", document-viewer "No source or content provided" and "Failed to load image", error-display. None shows in the demo. Add label inputs with the English text as default | 089 review r3, B-10 and K-1 |
| 089-n2 | lc-rich-text-editor | A custom toolbar's `image` button does nothing in the rich mode. Add the `image` case (a URL dialog as for links, `linkPromptLabel` pattern) | 089 review r3, B-11 |
| 089-n3 | stories | Sample markup: icons without a name in 10 button and icon stories, 6 selects and 1 slider without a label (axe); radio *Sizes*, money *Sign Display* and header *App Shell Phone* are wider than 360 px | 089 review r3, B-12 |
| 089-n4 | lc-log-viewer | `terminal` variant: ANSI black fails axe color-contrast on one line of *ANSI gray on every line*. Use a lighter ANSI black in the terminal variant | 089 review r4, B-14 |
| 089-n5 | lc-header | Known limit: the logo can't be hidden from 1024 px for `navPlacement="full-height"` | 089 review r1, nit 11 |
| 089-n6 | lc-radar-chart, lc-calendar | Known limits: radar labels neither wrap nor shrink; calendar week titles are clipped at 360 px and events under 24 min are lower than 24 px | 089 review r2, K-1 |
