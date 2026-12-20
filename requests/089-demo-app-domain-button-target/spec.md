# Spec 089: Demo app, docs and MCP on lifecorner.de, lc-button hit area, 087 follow-ups

- **Status:** ready (the docs deploy waits for two owner answers, see *Open questions*; design and build do not)
- **Type:** extension of `lc-button`, bug fix (`lc-pipeline` story, `lc-chat`), new tooling (demo app), infrastructure (domain move), pipeline docs
- **Affected:** `button` (`lc-button`, `a[lcButton]`), `pipeline` story (and maybe component CSS), `chat` CSS, new demo app (outside the package), `tools/infra/lib/docs-stack.ts`, `tools/mcp-lambda/src/index.ts`, `.github/workflows/{ci,deploy-docs}.yml`, `tools/compat/template` (probe), both READMEs, `CLAUDE.md`, `.claude/{settings.json,agents/*}`, `requests/_templates`, CHANGELOG
- **Semver impact:** minor (3.64.0): one new optional input on two components. The demo is not in the package, the old docs host keeps answering, no API break.

## Need

Three items, one version. **Owner / 087 (087-s1, 087-s2):** the *All Statuses* story of `lc-pipeline` at 360 px shows "Complete" (ends at 81.2 px) and "Current" (starts at 83.2 px) 2 px apart, read as one word. `lc-chat` with overflowing turns ends 16 px early: the thread is clamped (`min-height: 0`), so the history's 16 px bottom padding is not in the scroll range (*Default* at 360 px: scroll height 581 = 16 + 565, no bottom padding). **finance-intelligence (fragen-2026-12-15 row 20):** below 1024 px a visible `sm` (35.5 px) or `md` (42 px) `lc-button` has only its visual box as hit area; to reach 44 × 44 px the page must use `lg` (48.5 px, 18 px text). `lc-chat actionSize="touch"` has the hit area for its own actions, but actions a page puts into a chat message (16 px answer text) stand too large or miss the target. **Owner (2026-12-20):** a demo app of the sample company Farnholm next to Storybook, built like a consumer app so an API break breaks it; and docs, MCP and demo move from `design.life-cockpit.de` to `lifecorner.de`.

## What the kit has today

- **Hit area:** `lc-chat` widens send/attach/stop with a `::before` inset (`chat.component.scss` 734–756), at every width; `lc-button` has it only for `flush` links (`min-height: 44px`) and `shape="row"`. No input on `lc-button` does it for a bordered button (grep `hitArea`: none).
- **Pipeline:** horizontal steps are `flex: 1 1 0`; a label wider than its step overflows into the gap (`.lc-pipeline__text` has 12 px right padding, no wrap rule outside `activeStep` mode).
- **Domain:** `docs-stack.ts` has one distribution, alias `design.life-cockpit.de`, an imported us-east-1 certificate for it and a Route 53 zone lookup for `life-cockpit.de`; ADR-0035 (comment only) plans `design.lifecorner.de`. Public DNS 2026-12-20: `design.life-cockpit.de` is a CNAME to `d3k656iqx24u8q.cloudfront.net` and `life-cockpit.de` is served by `rzone.de` name servers, so the old name is **not** managed by the stack's Route 53 zone. `lifecorner.de` is delegated to Route 53 and its apex already answers from CloudFront (65.9.130.x), so the docs cannot take the apex; `design.lifecorner.de` has no record yet.
- **Deploy:** `deploy-docs.yml` runs `aws s3 sync … --delete` of Storybook to the bucket root: a demo under `demo/` would be deleted by it. The distribution answers 404 with `/index.html` and status 200: an unknown demo path would show Storybook's shell.
- **Demo:** `tools/compat/template` is a test fixture (probe pages, consumer flows in its names), not a showcase. The root has no `@angular/ssr` or `@angular/platform-server`. The sample company is in `src/docs/sample-data.mdx` (DE and EN for every name; five app destinations).

## Scope

- In: items 1 to 3; the folded backlog rows (AC-41 to AC-43); the demo's pipeline step (AC-38).
- Not in (non-goals): a new `lc-chat` input (the chat is already covered by `actionSize`); a changed default size or hit area of any button; a demo of every variant (stories stay the reference); a backend, login or analytics in the demo; the apex `lifecorner.de`; an end date for the old host; managing the DNS of `life-cockpit.de`; a major version.

## Acceptance criteria

**087 follow-ups (owner: 087-s1, 087-s2)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-1 | 087-s1: *All Statuses* at 360 px: the text boxes of every two neighbouring labels are at least 8 px apart or on different lines (was 2.0 px) | story at 360 px, `--measure` with a text `Range` per label |
| AC-2 | The other horizontal pipeline stories (*Progress*, German labels, `sm`) hold the same rule at 360 px; at 768, 1024 and 1280 px every pipeline story is hash-identical to its baseline, or the diff is named in `design.md`. A component change is pinned by a spec | `story-shots --compare`, Jest |
| AC-3 | 087-s2: *Default* at 360 px, history scrolled to the end: `scrollHeight - scrollTop - clientHeight = 0` and the last turn ends `--lc-chat-messages-pad-block` (16 px) above the history's edge (scroll height 597 = 16 + 565 + 16, was 581). Same in *Streaming*, *Stop Active DE*, *Message Status* at 360 and 1280 px | `--measure` |
| AC-4 | The hook set to `0px` ends flush with the edge. A chat that does not overflow is hash-identical to its baseline (bottom anchor). The 8 specs of `chat.follow-resize.spec` stay green unchanged, a reader at the end stays there when the last turn grows by 120 px (356 of 356 in 087) | Jest, `--measure`, hash |
| AC-5 | The history's inset focus ring, its tab stop, forced colours and the thread's stacking under the ring are unchanged | story at 360, light and dark, forced colours |

**lc-button hit area (finance-intelligence, row 20; the names `hitArea` and `touch` are fixed, they are in its tests)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-6 | `lc-button` and `a[lcButton]` have an input `hitArea` with the value `touch` and a default that renders as before; JSDoc with `@default` and "since 3.64"; story argType with `description` and `table.defaultValue`; the MCP manifest lists it | spec, story, manifest test |
| AC-7 | At 360 px with `hitArea="touch"`, `sm` (35.5 px), `md` (42 px) and the icon-only `sm` (30) and `md` (36): the hit box is at least 44 × 44 px and centred on the visual box; `elementFromPoint` 4 px (sm) and 1 px (md) outside the visual top and bottom edge returns the button | story, `--measure` (`elementFromPoint`) |
| AC-8 | The visual box, text size, the row's height and every sibling position are equal with and without the input (bounding rects identical, screenshots hash-identical at rest); the focus ring still follows the visual box | `--measure`, hash |
| AC-9 | Neighbours at a gap of 8 px: hit boxes overlap by `max(0, 44 - (visual size + gap))` on the shared axis and by no more. For the requester's case (`sm` and `md` with labels at least 44 px wide, side by side) that is 0; stacked `sm` 0.5 px, `xs` and icon-only `sm` more. The JSDoc states the rule and the later sibling winning the overlap | story with two `sm`, two `md`, `xs`, icon-only; `--measure` |
| AC-10 | From 1024 px the hit box equals the visual box (below 1024 px only, see Assumptions); `lg` is unchanged at every width | `--measure` at 1024 and 1280 |
| AC-11 | The flush link, `shape="row"` and `inline` are unchanged with the input; `disabled` and `loading` keep their tooltip, `aria-disabled` and the ignored clicks, also on the extended area | specs of both components |
| AC-12 | Unchanged defaults: every existing button story is hash-identical at 360 and 1280 px, light and dark; no new `position` on `.btn` without the input; all existing button specs pass unchanged | `--compare`, Jest |
| AC-13 | A story in `lc-chat`'s `#messageFooter` (sample content, DE labels, 16 px answer text): two actions with `hitArea="touch"` at 360 px, 44 px hit boxes, row height as without the input | story, `--measure` |
| AC-14 | Keyboard and screen reader: no new tab stop, accessible name unchanged, 0 axe violations on the new stories in both themes; forced colours paint nothing extra. The JSDoc says an ancestor with `overflow: hidden` clips the extension | axe, story |
| AC-15 | Prerendered HTML: a probe page in `tools/compat/template` renders `lc-button` and `a[lcButton]` with the input; `EXPECT_IN_HTML` checks the class before JavaScript | `check-angular-majors.mjs --only=22` |

**Domain move to lifecorner.de (owner)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-16 | `https://design.lifecorner.de/index.json` lists the new story IDs, `/mcp` answers and `/demo/` serves the demo | `curl -fsS` in the release step |
| AC-17 | MCP on the new host: `initialize` and `tools/list` return 200 with the same tool names as before; `get_documentation` for `lc-button` returns the manifest from the new host. `STORYBOOK_URL` (lambda default and stack environment) is `https://design.lifecorner.de` | `curl`, synth test |
| AC-18 | Old host, pages: `/`, `/iframe.html?id=…&viewMode=story`, `/index.json` and `/demo/` answer `301` with `Location` = `https://design.lifecorner.de` plus the same path and query | `curl -sI` |
| AC-19 | Old host, `/mcp`: answers as in AC-17 with no redirect (see Assumptions) | `curl -X POST` |
| AC-20 | The existing distribution (`d3k656iqx24u8q.cloudfront.net`), bucket and MCP function keep their construct IDs and CloudFormation logical IDs and are updated in place (the CNAME at `rzone.de` must keep working). A synth test without AWS access (`aws-cdk-lib/assertions`, fake account, zone and certificate) asserts: those IDs, the new alias and certificate, the redirect on the old host, `/mcp` on both, the index rewrite for `/demo/` | test in `npm run test:tools` or CI; no `cdk`, no `aws` |
| AC-21 | `deploy-docs.yml` builds the library and the demo, syncs Storybook with `--exclude "demo/*"`, syncs the demo to `demo/` with `--delete`, invalidates `/*`. After a deploy that changes only Storybook, `/demo/` still answers 200 | workflow review, `curl` after *Deploy Docs* |
| AC-22 | On the new host `/demo/` and each demo route (with and without trailing slash) return their own prerendered page (200, `text/html`); an unknown path under `/demo/` returns the demo's not-found page, never Storybook's `index.html` | `curl` on every route, one unknown path |
| AC-23 | References: `git grep -i 'design.life-cockpit.de'` hits only the CHANGELOG (history and AC-24), `requests/`, the redirect and its test, and the old-host curl lines of the allowlist. Both READMEs (MCP snippets), `CLAUDE.md` (docs domain and exceptions), `release-manager.md` step 7, `.claude/settings.json` (curl for the new host), `requests/_templates/release.md`, `docs-stack.ts`, the lambda default name the new host. `neutral-content.spec.ts` allows the old host in `CHANGELOG.md` only, and passes for the new one | `git grep`, Jest |
| AC-24 | CHANGELOG *Changed* and *Migration*: the new docs and MCP URL, one old → new table, the redirect (pages) and `/mcp` on both hosts, no end date; written neutrally; earlier entries are unchanged | review of the entry |

**Demo app (owner; sample company Farnholm)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-25 | The demo lives outside `libs/angular-ui-kit` (not in the package; `npm pack --dry-run` file count unchanged except the changed files) and imports the kit only by package path (`@lifecorner/angular-ui-kit`, `/<entry>`, `@use '@lifecorner/angular-ui-kit/styles'`), resolved to the built package; no path into `libs/angular-ui-kit/src` | test greps sources, tsconfig, SCSS |
| AC-26 | AOT, `strictTemplates`, static prerender, base `/demo/`, Angular 22. `ci.yml` builds the library and then the demo in its own job; `deploy-docs.yml` too. A renamed input in a local trial fails the demo build (shown once in `build.md`). New root devDependencies for prerendering are listed in `build.md`; none in the package | CI, local trial |
| AC-27 | Routes and content: start page (`lc-hero`, features, `lc-footer`); dashboard (charts, `lc-stat-trend`, `lc-next-step-card`); project list (`lc-table`, `lc-filter-bar`, `lc-pagination`, `lc-kanban-board`); project detail for each of the five sample projects (`lc-tabs`, `lc-timeline`, `lc-description-list`, `lc-file-upload`, `lc-chat` in the `lc-app-page` aside with `asideFill`); settings (forms, `lc-switch`, `lc-datepicker`, `lc-modal` and `lc-confirm-dialog`); overview. One `<h1>`, one `<main>`, a title per route | test lists the selectors per page template |
| AC-28 | Coverage and overview: at least 90 % of the kit's public components (the `components.json` names) appear in a page template. The rest are in a list with one reason each. A guard test fails for a component in neither, and for an overview link whose story ID is not in Storybook's `index.json`. The overview lists per component the pages it appears on and links to its docs story | guard test |
| AC-29 | Content only from `sample-data.mdx` (names, projects, tasks, invoices, tickets, DE and EN); the neutral-content guard covers the demo sources and passes; the sample logo and figures are copied into the demo's assets (no dependency on Storybook's `/sample/`) | Jest, `git grep` |
| AC-30 | Layout: at 360, 1024, 1280 and 1920 px no page scrolls horizontally (`scrollWidth <= clientWidth`) and touch targets are at least 44 px below 1024 px; the app shell, aside chat and kanban work at 360 px | script with `--measure`, 6 routes |
| AC-31 | Light and dark with a theme switch (kit `ThemeService`, default = system); 0 axe violations (serious and critical) on each route, both themes, 360 and 1280 px; forced colours and reduced motion work | axe script, screenshots |
| AC-32 | Prerendered HTML before JavaScript: each route has its `<h1>`, landmarks and its key component markup (table rows, kanban columns, hero) in the file `dist/…/<route>/index.html` | grep of the built files, like `EXPECT_IN_HTML` |
| AC-33 | Keyboard and screen reader: a skip link, focus to the main region after a route change, dialogs trap and return focus, the chat is reachable and its answers announced; walk-through recorded per page in `review.md` | designer review |
| AC-34 | English and German at 360 px: a language switch (no reload, `<html lang>` follows, kit `locale` inputs follow); the German texts come from the sample page. Prerender is English | story-shots on the demo in both languages |
| AC-35 | Runs offline from its origin: no request to another origin, no 4xx or 5xx and no console error on any route; icons come from `provideLcIcons` (no icon file fetched); the chat answers with scripted replies; file upload only lists files | network and console log of the script |
| AC-36 | No workaround hides a kit defect: no `::ng-deep`, no `!important` and no `.lc-*` inner class selectors in the demo's styles. A gap found while building goes to the inbox, not into local CSS | `git grep`, `build.md` list |
| AC-37 | The designer can review it: `story-shots.mjs` (or a sibling script) takes screenshots and measurements of demo routes at given widths, themes and language; the permission line is in `.claude/settings.json` | one run in `design.md` |
| AC-38 | The pipeline step: `ui-ux-designer.md` names the demo placement of a new component or variant in `design.md`; `web-developer.md` adds it to the demo and the overview and runs the demo build and the guard as a gate; `release-manager.md` runs them and `curl`s `/demo/` after *Deploy Docs*; the templates of `design.md` and `build.md` have a *Demo* line | review of the agent files, templates |
| AC-39 | Both READMEs and `getting-started.mdx` link the demo; the demo's initial JavaScript (gzip) is measured and recorded in `build.md` (no budget) | README, `build.md` |
| AC-40 | `CLAUDE.md` names the demo, its commands and the new docs host (Layout, Commands, Releases); the neutral rule's exception reads `design.lifecorner.de` | review |

**Folded backlog rows (deleted from `BACKLOG.md`)**

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-41 | 088-n1 (review 088 r2/r3, 10): in the stories of `tabs` (111–119, 289), `notification-center` (9–18, 168, 183), `kanban-board` (56) and `timeline` (87–90) the commit and pull-request activity goes to a person whose role fits it, or to an invented developer outside the team; the demo's activity uses the same text | `git grep`, review |
| AC-42 | 088-n2 (review 088 r3, 11): the 3.16.0 intro reads "The parts for a settings page with amounts: a money display, …" | CHANGELOG |
| AC-43 | 088-n3 (review 088 r3, 12): `combobox.component.html:3` no longer cites the internal test name; the long comment line at `neutral-content.spec.ts:7` is wrapped like its neighbours | `git grep`, lint |

Always covered (unless stated above): 360 px and desktop widths · light and dark · keyboard and screen reader · EN and DE · prerendered HTML · unchanged defaults.

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency of the package, no API break. The demo is built against the built package, not the source.
- Agents can't run `cdk` or `aws`. The stack deploys only through `deploy-docs.yml` on `main`; the infrastructure is verified by a synth test and by `curl` after the deploy.
- `.claude/settings.json` is a permission file: the developer's edit (AC-23, AC-37) may need the owner's approval. If it is refused, the developer lists the exact lines in `build.md` for the owner.
- Neutral examples apply to the demo, the new stories and the changelog entry (CLAUDE.md).

## Assumptions

- Assumption: hosts are `design.lifecorner.de` (Storybook, `/mcp`) and `design.lifecorner.de/demo/` (the same distribution, no extra certificate or DNS name). The apex is taken, and ADR-0035 plans this host.
- Assumption: the old host redirects pages with 301 and keeps answering `/mcp` itself. A 301 turns a POST into a GET in most clients, so redirecting `/mcp` would break the MCP configurations the owner wants to keep working. No end date for the old host.
- Assumption (infra shape, the developer may change it if AC-16 to AC-22 hold): a second distribution for `design.lifecorner.de` with its own certificate, the same bucket and MCP function; the existing distribution keeps its alias, certificate and CloudFront name and gets a viewer-request function (301 for everything except `/mcp`). One distribution with two aliases would need a certificate with both names and a validation record at `rzone.de`. A CloudFront function on the new distribution maps `/demo/…` to the prerendered `index.html`.
- Assumption: `hitArea` extends the hit area below 1024 px (`max-width: 1023.98px`, as `lc-chat`'s `touch`), not above: the gap says "below 1024 px" and "phone rule", and a desktop toolbar has neighbours closer than 44 px. The second value's name and the default's name are the designer's.
- Assumption: `a[lcButton]` gets the input too (it already mirrors `flush`, `shortLabel`, `fullWidth`); `xs` and `lg` are included ("any size").
- Assumption: the demo is built and deployed on Angular 22 only; Angular 21 stays covered by `tools/compat/template`. It starts from that template's configuration, not its pages.
- Assumption: AC-34 (language switch) is the cut line: if the bundle overruns, it moves to the inbox. The domain move, the demo's pages and the three fixes ship regardless.
- Assumption: 087-s1 may be fixed in the story (fewer or shorter labels, `size="sm"`) or in the component (a minimum gap or wrapping); the designer decides and AC-2 guards the rest.

## Open questions

Needed before the release pushes `main` (the docs deploy), not before design or build. The dispatcher puts them to the owner now.

1. **The Route 53 zone of `lifecorner.de`:** its zone ID, and is it in the AWS account of the docs stack (066452446040)? Options: (a) same account, the owner gives the ID and the stack writes the alias record [recommended]; (b) another account: the owner creates the alias record by hand and the stack skips it. Also: does the GitHub deploy role (`AWS_ROLE_ARN`) have rights to create a CloudFront function and a second distribution (the stack already creates one), and does another distribution of the account hold a `*.lifecorner.de` alias?
2. **The certificate for `design.lifecorner.de` (CloudFront needs us-east-1, the stack is in eu-central-1):** (a) the owner requests it in ACM us-east-1 (DNS validation, "Create records in Route 53") and gives the ARN, as for the current one [recommended; agents can't run `aws`]; (b) the stack requests it through a us-east-1 helper stack (needs a CDK bootstrap in us-east-1 and role rights nobody has verified).

## Resolution

Not applicable: nothing of the three items is covered by the kit today.
