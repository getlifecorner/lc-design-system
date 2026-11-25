# Log 074: lc-select multiple count label and all backlog rows

## Owner decisions

2026-11-24 14:33: (from the bundle, item 2) everything in this bundle ships as one version together with the follow-up 073-F1; the about-8-items bundle limit does not apply, so do not split the bundle or return anything to the inbox. 054-n2 stays in the backlog if WebKit cannot check it here.

## Handoffs

Times come from `date '+%Y-%m-%d %H:%M'` when the row is written, never estimated.

| Time | From → to | Status | Reason | Task |
|---|---|---|---|---|
| 2026-11-24 14:34 | spec-writer → ui-ux-designer | done | The spec is ready and the work needs API and visual decisions before the build. | Design the API and visuals for AC-1…AC-15 in requests/074-select-count-backlog/spec.md. Name the select count-label input (a `{count}` placeholder), the combobox `required` and `requiredIndicator`, and the fixes for 072-n2, 072-n3, 073-n1 and 073-n2, with before/after baselines. |
| 2026-11-25 05:51 | ui-ux-designer → owner | blocked | The design run was cut off three times (2026-11-24 14:3x, overnight, 2026-11-25 04:35) by "API Error: Your computer went to sleep mid-response"; design.md is not written, libs/ and tools/ are untouched, and `caffeinate` needs an approval the headless run can't give. | Keep the Mac awake and resume: `caffeinate -i scripts/lc-request.sh --resume 074` (lid open or on power); the designer starts again from the spec-writer's handoff above. |
