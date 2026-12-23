# LifeCorner Design System

`@lifecorner/angular-ui-kit`: more than 100 standalone Angular components, built with Angular 22 for apps on Angular 22 (peer range `^22.0.0`; apps on Angular 21 stay on 3.x), styled with SCSS and CSS custom properties. The docs (Storybook), an MCP endpoint (`/mcp`) and a demo app (`/demo/`) run at `design.lifecorner.de`. Consuming projects such as life-os (the LifeCorner app and website) report what they miss as **gaps** with IDs from their UX concepts (G-13, LK-7, SI-8). The kit closes a gap; a consumer never rebuilds it locally.

Everything in this repository is written in English: code, docs, commits, changelog and the request documents.

## Commands

| What | Command |
|---|---|
| Unit tests (Jest) | `npx nx run angular-ui-kit:test` (one file: `--testFile=hero.component.spec.ts`) |
| Lint | `npx nx run angular-ui-kit:lint` |
| Build the library | `npx nx run angular-ui-kit:build` (production) → `dist/libs/angular-ui-kit` |
| Storybook | `npx nx run angular-ui-kit:storybook` (port 4400) · static: `npx nx run angular-ui-kit:build-storybook` → `dist/storybook/angular-ui-kit` |
| Story screenshots and measurements | `node tools/agents/story-shots.mjs --list=<filter>` · `--stories=<id>[,…] [--widths=360,1024,1280] [--themes=light,dark] [--full] [--measure='<JS>'] [--out=<dir>]` (after the static Storybook build) |
| Tool tests (MCP manifest extractor) | `npm run test:tools` |
| Consumer check on Angular 22.0 and the newest 22 (AOT, strictTemplates, prerender) | `node tools/compat/check-angular-majors.mjs [--only=22]` (after the library build; several minutes, needs the network) |
| Migration to a new major | `npm run test:tools` · by hand on a project: `node libs/angular-ui-kit/schematics/v4/cli.js <dir>` (what `ng update` runs) |
| Demo app | `npx nx run demo:build` (links the built library, prerenders under `/demo/` → `dist/demo`) · dev server: `npx nx run demo:serve` (port 4300) |
| Demo guard | `npx nx run demo:guard` (after build-storybook and `node tools/generate-components-manifest.mjs`: coverage, selectors, docs links, imports, styles, prerendered pages) |
| Demo screenshots and measurements | `node tools/agents/story-shots.mjs --demo [--routes=/,/overview,…] [--langs=en,de] [--net] [--axe] [--measure=…]` (after the demo build) |

Use the `npx nx run angular-ui-kit:<target>` form: the project settings allow exactly that.

## Layout

- `libs/angular-ui-kit/src/lib/<component>/`: `<name>.component.{ts,html,scss,spec.ts}`, `<name>.stories.ts`, and an `index.ts` that is the folder's public API. The theme service is in `lib/theme/`, and internal helpers are in `lib/internal/{overlay,chart,url}/`.
- **Entry points (since 3.5):** each folder is a secondary entry `@lifecorner/angular-ui-kit/<folder>` through a one-line stub `libs/angular-ui-kit/<folder>/ng-package.json`. Imports across folders use the package path, never a relative path; a relative path fails the build with TS6059. `src/index.ts` (the primary entry) only re-exports the public entries. A new folder therefore needs a stub, an `index.ts` and a line in `src/index.ts`.
- `libs/angular-ui-kit/src/styles/`: the foundation, in three levels. `_scales.scss` holds the base values (colour scales from `--lc-brand`, spaces, sizes), `_roles.scss` and `_measures.scss` give them a job for both themes, the frame and the density, and the components read only roles and their own hooks (`--lc-<component>-…`). `_tones.scss` maps a `tone` to its colours, `_mixins.scss` holds what several components share. The specs beside them check the whole kit at once: contrast in both themes (`role-contrast`, `component-pairs`), that components read only roles (`only-roles`), focus marks, touch targets, 200 % text.
- `libs/angular-ui-kit/schematics/`: the migration that `ng update` and `nx migrate` run for a major version. Its tables (`v4/api.js`, `v4/tokens.js`) are the list of what was renamed; a rename in the kit gets a row there and a test in `tools/migrate/`.
- `libs/angular-ui-kit/src/docs/*.mdx`: the token and guideline pages in Storybook.
- `libs/angular-ui-kit/CHANGELOG.md`: the consumers' changelog, also served by the MCP (`get_changelog`).
- `README.md` (root) and `libs/angular-ui-kit/README.md`: both list the components.
- `tools/compat/`: the consumer app (`template/`) and the expected prerendered HTML (`EXPECT_IN_HTML` in `check-angular-majors.mjs`).
- `tools/generate-components-manifest.mjs` and `tools/mcp-lambda/`: the MCP manifest and server. They read the inputs and their JSDoc from the component source and the descriptions from the stories.
- `apps/demo/`: the demo app (Nx project `demo`, not published): the sample company's workspace built from the kit by its package name, resolved to `dist/libs/angular-ui-kit`. `src/app/coverage.ts` places every manifest component on a page or excludes it with a reason; `scripts/guard.mjs` checks that. A kit gap found there goes to the inbox, never into the demo's CSS.
- `requests/`: one folder per request that goes through the agent pipeline (see below).

## Conventions

- **Angular:** standalone components, `ChangeDetectionStrategy.OnPush`, signal APIs (`input()`, `input.required()`, `model()`, `output()`, `computed()`), selector `lc-<name>`, class `<Name>Component`. Value sets are exported union types (`HeroSize`). Every input has JSDoc with `@default`, because the MCP shows it to consumers.
- **Styles:** use the foundation's roles, never raw colours or fixed sizes (`var(--lc-…)`; `only-roles.spec.ts` rejects a name that doesn't exist). `tone` says what something means (`primary`, `success`, `warning`, `danger`, `info`, `neutral`), `variant` says its form. Class names follow BEM (`hero__body`, `hero--lg`). A public CSS hook is named `--lc-<component>-<property>` and has a documented default. Both themes, `forced-colors` and `prefers-reduced-motion` must work. A layout should hold in prerendered HTML before JavaScript runs.
- **Accessibility:** WCAG 2.2 AA. Contrast is computed, not estimated (4.5:1 for text, 3:1 for large text and UI boundaries). Touch targets are at least 44 px, with `:focus-visible` and correct semantics.
- **Mobile first:** design at 360 px first, then check 1024 and 1280 px (and 1920 px for page-level layouts). German strings are long, so check them.
- **Texts:** every built-in text can be changed through a `locale` or label input, with English defaults and German verified.
- **Compatibility:** a minor or patch release has no API breaks. A new input is optional, and its default renders exactly as before. Add no runtime dependency and don't change the peer range unless the request says so and the owner agreed.
- **Neutral examples (owner decision 2026-12-20):** the kit serves any product, so its public texts name none of the owner's apps. Stories, the docs pages, JSDoc, both READMEs and the changelog take their sample content from the kit's fictional sample company (`libs/angular-ui-kit/src/docs/sample-data.mdx`). They never name a consuming project or its brand (life-os, the LifeCorner app or website, Finligance/finance-intelligence, LC Factory, life-cockpit), and they don't copy its flows (private finances such as bank accounts, IBANs, statement import and household sharing; the waitlist; Edu as a guide; the agent pipeline). Where a text says where a feature comes from, it gives only the version ("since 3.40"). The requester, the request number and the gap IDs stay in `requests/` and in the commit messages. The exceptions are the kit's own brand: the package name, the `lc-logo` component with its own stories, the Storybook brand and the docs domain `design.lifecorner.de`.
- **Stories:** `title: '<Category>/<Name>'`, and each argType has a `description` and a `table.defaultValue`. Every new input, slot or variant gets a story, because stories are what the design review looks at.
- **Tests:** a Jest spec sits next to the component. Change an existing assertion only for a stated reason; it describes behaviour consumers rely on.
- **Git:** linear `main`. Branches are named `feat/<major.minor>-<slug>` or `fix/<major.minor.patch>-<slug>`. Commit messages use Conventional Commits in English (`feat(hero): …`); the body says why, what changed and what was measured (widths, contrast, test counts). Release commits are `release: X.Y.Z — <summary>`, with an annotated tag `vX.Y.Z` and the message `vX.Y.Z – <summary>`. **Stage files by name, never `git add -A`**: the working tree often holds unrelated local files (`tools/infra/cdk-outputs.json`, drafts).
- **Changelog:** Keep a Changelog sections (Added, Changed, Fixed, Compatibility, Migration). Entries are written for consumers: what they can do now, the use case it serves (neutral, without the consumer, its page or its gap IDs; see *Neutral examples*), the measured values, and whether there is an API break.

## Releases

The version lives in `libs/angular-ui-kit/package.json`. Releases run only through `.github/workflows/publish-npm.yml`:

- **The normal path (release-manager):** push the release commit to `main` and wait for CI, then push the annotated tag `vX.Y.Z` (`vX.Y.Z – <summary>`) on it. The tag starts the workflow; the agents' token has only Actions read and can't dispatch it. Its *publish* job runs the tests and the production build, and `npm stage publish` through npm trusted publishing (OIDC, with provenance). A tag run doesn't check the version against the changelog and the existing tags, so the release-manager checks that before tagging. A failed run leaves its tag behind; that version is spent.
- **By hand (owner):** `gh workflow run publish-npm.yml --ref main -f version=X.Y.Z` also checks the version against `package.json`, the changelog section and the existing tags, and its *tag* job tags the commit only after staging succeeded.

The staged version becomes public once it is approved with 2FA (`npm stage approve <id>`). A push to `main` also runs CI and `deploy-docs.yml` (Storybook, the MCP and the demo on `design.lifecorner.de`). **Never run `npm publish` or `npm stage approve` locally, never push a release tag from an agent except the release-manager's one tag per release (step 2.4, never `--tags`, never moved), and never deploy the docs stack by hand.**

## Working economically (every agent)

Tokens are the pipeline's main cost. A request is done by doing what your role needs once, not by re-checking everyone else's work.

- **Read narrowly.** `Grep` first, then `Read` with `offset` and `limit`. Never read a whole concept file from a consuming project; grep the gap ID and read that section. Read only the request documents your role needs (see your agent file), and in those, the sections you work on.
- **Quiet commands.** Send long output to a log and print only the summary, for example `npx nx run angular-ui-kit:test > tmp/<NNN>/test.log 2>&1; tail -n 15 tmp/<NNN>/test.log`. Grep the log when something fails. Run single spec files (`--testFile=…`) while you work, and the full suite once at the end.
- **No repeated gates.** `build.md` records the commit each gate passed on. A later agent doesn't repeat a gate as long as `git diff --quiet <that commit> -- libs tools` holds. CI runs the tests, the build and the compat matrix again on `main` anyway.
- **Reuse the Storybook build.** `story-shots.mjs` refuses a build older than the source, so rebuild only when it says so.
- **Screenshots:** compare by hash (`--compare=<baseline dir>`); the script prints only shots that differ. Open (Read) only new or differing shots, at most 12 per round, and prefer `--measure` values to looking. Never build an old version for comparison: the baselines come from the design step.
- **Short documents.** Use tables, not prose, and refer (`AC-7`, `design.md §3`) instead of copying. Guide lengths: spec ≤ 150 lines, design ≤ 200, build, review and release ≤ 80 each.
- **Short replies.** Your reply goes to the dispatcher: at most 10 lines plus the HANDOFF. Everything else belongs in the documents.
- **Memory:** only durable facts that save the next run work, at most 40 lines per agent. Write it to the absolute path of `.claude/agent-memory/<agent>/` at the repository root; a relative path after a `cd` lands in the wrong folder.

## Agent pipeline

A requirement, usually from a consuming project, goes through four agents (`.claude/agents/`). The skill `/lc-request` dispatches between them, but the agents choose the route themselves: each one ends its reply with a handoff that names the next agent and gives it a task.

| Agent | Role | Writes |
|---|---|---|
| `spec-writer` | Takes the requirement, checks what the kit already has, and makes it testable | `spec.md` |
| `ui-ux-designer` | Designs the API, anatomy, states, tokens and accessibility. After the build, reviews the stories in the browser | `design.md`, `review.md` |
| `web-developer` | Implements on a branch until all gates are green, and drafts the changelog entry | code, `build.md` |
| `release-manager` | Sets the version, writes the changelog, runs all gates and makes the release commit. When everything is green, without asking: pushes `main`, waits for CI, pushes the release tag, which starts the publish pipeline, and watches it until the package is staged | `release.md` |

- **Collect, then bundle (owner decision 2026-11-03):** a requirement is collected, not run: `/lc-request <requirement or file> [--from <project>]` in this repository, or `<path>/lc-design-system/scripts/lc-request.sh "<requirement>"` from another project, puts it into the inbox `tmp/lc-request/inbox/` (`--list` shows it). Only the owner starts the bundle, with `scripts/lc-request.sh --batch` or `/lc-request --batch`: everything in the inbox then runs as one request and one version. `--now` runs one urgent requirement at once (a consumer is blocked). See `requests/README.md`. Release on its own: `/lc-release`.
- **One run at a time:** two runs in one working tree switch branches under each other and take the same version. The dispatching run holds `tmp/lc-request/lock`; `scripts/lc-request.sh` waits its turn in a queue (`tmp/lc-request/queue/`, first come, first served; `--no-wait` only reports), and an interactive `/lc-request` queues itself the same way while another run is active.
- **Request folder** `requests/<NNN>-<slug>/` holds `request.md` (the requirement verbatim), `spec.md`, `design.md`, `build.md`, `review.md`, `release.md` and `log.md` (every handoff). The templates are in `requests/_templates/`.
- **Handoff:** every agent ends its reply with exactly this block:

  ```
  HANDOFF
  status: done | changes-requested | blocked | needs-owner
  next: spec-writer | ui-ux-designer | web-developer | release-manager | owner | none
  task: <one or two sentences: what the next agent should do; for owner, the questions as a numbered list with options, recommended first>
  reason: <one sentence: why this route>
  ```

  `next: owner` is only for decisions agents may not make: a breaking change (major version), a new runtime dependency, a scope or brand decision the requester's documents don't settle, and failures of the npm or GitHub infrastructure. Everything else the agents decide themselves and record as assumptions. `next: none` ends the request, either because it was released or because the kit already covers it and the requester has the answer.
- **No release gate:** a request whose review is approved and whose gates are all green is released by the `release-manager` without asking anyone. The owner approves the npm stage with 2FA before the package is public.
- **Follow-ups (owner rule, 2026-11-02):** findings that need fixing go back into the pipeline without asking the owner, and one version may bundle several requests or findings. A measured WCAG 2.2 AA failure is at least `should-fix`, also when it was there before. The `release-manager` routes every finding still open in `release.md` → *Open items*:
  - `queue`: an open `must-fix` or `should-fix`. The dispatcher puts these into the inbox as one item for the next bundle (`.claude/skills/lc-request/SKILL.md` → *Finish*).
  - `backlog`: nits, known limits, wording and consistency. They go into `requests/BACKLOG.md`, and the `spec-writer` folds the rows on the components a request touches into its spec.

  Nothing runs on its own: follow-ups wait in the inbox until the owner starts the next bundle.
