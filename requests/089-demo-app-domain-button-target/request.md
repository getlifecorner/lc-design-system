# Request 089: Demo app, domain move to lifecorner.de, lc-button touch target, 087 follow-ups

- **From:** bundle (owner, finance-intelligence)
- **Received:** 2026-12-20
- **Gap IDs:** 087-s1, 087-s2; fragen-2026-12-15 row 20 (finance-intelligence)
- **Referenced files:** /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/047-agent/docs/ux/gaps/fragen-2026-12-15.md (row 20); requests/087-chart-axis-chat-stop-file-picker-steps/release.md (Open items); tmp/lc-request/bundles/20261220-221611.md
- **Kit version at intake:** 3.63.1

## Requirement (verbatim)

# Bundle of 3 collected requirements

Started by the owner on 2026-12-20 22:16: one request and one version for all items. Each item keeps its requester (from:), its directory (dir:) and its date.

## Item 1 (20261220-011901-087-follow-ups)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-12-20 01:19

Follow-ups 087-s1, 087-s2 of request 087: lc-pipeline story *All Statuses* at 360 px — „Complete“ and „Current“ are 2 px apart and read as one word; lc-chat with overflowing turns ends 16 px early because the clamped thread leaves the history's 16 px bottom padding out of the scroll range; details in requests/087-chart-axis-chat-stop-file-picker-steps/release.md Open items.

## Item 2 (20261220-130323-demo-app-domain-lifecorner)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-12-20 13:03

Demo app and domain move (owner, 2026-12-20). (1) A demo app next to Storybook: a small sample app of the neutral sample company from request 088 (libs/angular-ui-kit/src/docs/sample-data.mdx), not one page with every component. About five pages that together use nearly all components: a public start page (hero, features, footer), a dashboard (charts, stat trends, next-step cards), a project list (table, filter bar, pagination, kanban), a detail page (tabs, timeline, description list, file upload, assistant chat in the aside) and settings (forms, switches, datepicker, dialogs), plus an overview of which component appears where, linking to its story. Built like a consumer app (AOT, strictTemplates, prerender, both themes), so a release that breaks the API breaks the demo; it may start from tools/compat/template. It is deployed with the docs (deploy-docs.yml), and the pipeline gets a step that puts new components and variants into it. (2) Owner: "Nimm dort bitte noch hinzu, dass wir auch die Domain ändern auf *lifecorner.de": the docs, the MCP and the demo move from design.life-cockpit.de to lifecorner.de (ADR-0035 in tools/infra/lib/docs-stack.ts already plans design.lifecorner.de). Recommended hosts: design.lifecorner.de (Storybook, /mcp) and design.lifecorner.de/demo/ (same distribution, no extra certificate); alternative: demo.lifecorner.de. The old host redirects (301) for a transition, so consumers' MCP configurations and links keep working. Update every reference (READMEs, CLAUDE.md, release-manager, .claude/settings.json, MCP STORYBOOK_URL, code-block story, changelog note for consumers on the new MCP URL). Open for the owner in the spec: the exact hosts, whether lifecorner.de is registered and its DNS zone is in Route 53 (zone ID), and the ACM certificate in us-east-1 (agents can't run cdk or aws; the stack deploys through deploy-docs.yml on push to main).

## Item 3 (20261220-130506-41224)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence
date: 2026-12-20 13:05
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/047-agent/docs/ux/gaps/fragen-2026-12-15.md

row 20 only (fragen-2026-12-15): lc-button has no 44 x 44 px hit area for a visible sm or md below 1024 px, as lc-chat actionSize="touch" has for its own actions; function request, actions inside a chat message stand at lg or miss the target

## Dispatcher note

Public DNS on 2026-12-20: `lifecorner.de` is registered and delegated to Route 53 (NS ns-6.awsdns-00.com, ns-977.awsdns-58.net, ns-1038.awsdns-01.org, ns-1976.awsdns-55.co.uk); `design.lifecorner.de` has no record yet. `life-cockpit.de` is served by rzone.de name servers.
