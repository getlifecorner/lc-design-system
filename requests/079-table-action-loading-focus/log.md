# Log 079: lc-table row action loading state and focus method

## Owner decisions

2026-12-08 10:45: (from the bundle) ships as one request and one version, 3.58.0.

(Dispatcher note, as in 074–078: for every gate that needs Node 24, prefix the command with `PATH=$HOME/.nvm/versions/node/v24.21.0/bin:$PATH`; this interactive session can approve it.)

2026-12-08 11:01: D-1 of design.md (pre-existing: in tree mode, Enter on a button inside a row emits rowClick and cancels the button's click) → fix K-1 ships in 3.58.0.

## Handoffs

Times come from `date '+%Y-%m-%d %H:%M'` when the row is written, never estimated.

| Time | From → to | Status | Reason | Task |
|---|---|---|---|---|
| 2026-12-08 10:46 | spec-writer → ui-ux-designer | done | The kit does not cover this (TableAction has no loading and lc-table has no focus method), so it needs design, then a build. | Design the API and visuals for AC-1…16 of request 079: the TableAction.loading field, the lc-table.focusAction(rowId, actionKey) signature and behaviour, and the German "Plan / Hochladen" loading story. Write the width and focus baselines. |
| 2026-12-08 10:55 | ui-ux-designer → web-developer | done | design.md ready; D-1 (pre-existing: tree-mode Enter on a nested button emits rowClick and cancels its click) is folded in as K-1 because AC-3/AC-7 cover tree mode; dispatcher to inform the owner. | Implement design.md (TableAction.loading, focusAction, the 3 table SCSS rules, K-1, two stories, specs, compat probe); baselines in tmp/story-shots/079/baseline (216 shots, 3.57 build). |
| 2026-12-08 11:13 | web-developer → ui-ux-designer | done | All gates green on bdc6e9d; 2 deviations (rule position, K-1 null guard) need the designer's nod. | Review request 079 (stories data-display-table--row-action-loading, --row-action-loading-icon-only); shots in tmp/story-shots/079/{new,focus,forced}. |
| 2026-12-08 11:17 | ui-ux-designer → release-manager | done | All 16 AC pass by measurement, D-1 and D-2 are accepted, nothing is open and nothing outside this request needs the owner. | Prepare the release for request 079 (3.58.0), using the changelog draft in build.md; there are no open findings. |
| 2026-12-08 11:29 | release-manager → none | done | All gates and CI are green, the tag run succeeded, and the docs are deployed. Only the owner's 2FA approval remains. | Request 079 is released as 3.58.0 and staged. The owner approves the npm stage with npm stage approve <id> (2FA). No queue items. |
