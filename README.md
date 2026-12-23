# LifeCorner Design System

`@lifecorner/angular-ui-kit`: more than 110 accessible Angular components for apps and websites, built with Angular 22 for apps on Angular 22, styled with SCSS and custom properties. Apps on Angular 21 stay on version 3.

Docs and Storybook: https://design.lifecorner.de (MCP endpoint `/mcp`). Demo app: https://design.lifecorner.de/demo/, a sample company's workspace built from the kit's components (light and dark, English and German).

## Structure

| Project | Path | Description |
|---------|------|-------------|
| `ui-kit` | `libs/angular-ui-kit/` | Publishable Angular component library |
| `demo` | `apps/demo/` | Demo app of the kit's sample company, prerendered under `/demo/` (not published) |

## Quick Start

```sh
npm install

# Start Storybook
npx nx storybook angular-ui-kit

# Build the library for publishing
npx nx build angular-ui-kit
```

## Components

The list with one line per component is in [the package's README](libs/angular-ui-kit/README.md#components); Storybook shows each with its inputs.

Each folder of `libs/angular-ui-kit/src/lib/` is a secondary entry, `@lifecorner/angular-ui-kit/<folder>` (for example `import { IconComponent } from '@lifecorner/angular-ui-kit/icon'`), built from a one-line `ng-package.json` stub in `libs/angular-ui-kit/<folder>/`. Entries import each other by package path, never by a relative path; the primary entry `@lifecorner/angular-ui-kit` re-exports every public entry. `internal/` holds the kit's own shared helpers.

## Design tokens

The tokens are custom properties in three levels: base values and scales (`src/styles/_scales.scss`), roles and measures (`_roles.scss`, `_measures.scss`), and the hooks of single components (`--lc-<component>-<property>`, in the component's SCSS). A project sets one brand colour (`--lc-brand`), a frame, a density and a theme; the rest follows. Specs in `src/styles/` check the contrast of every role in both themes and refuse fixed colours, corners and font sizes in component styles.

## Moving a project from 3.x

`libs/angular-ui-kit/schematics/` holds the migration that `ng update` and `nx migrate` run. Its rules are data in `schematics/v4/api.js`; the tests are in `tools/migrate/`. Without either tool: `node node_modules/@lifecorner/angular-ui-kit/schematics/v4/cli.js [folder] [--dry-run]`.

## Requesting a change (agent pipeline)

A consuming project hands a requirement or gap to four Claude Code agents in this repository: spec, UI/UX design, development, release. They take it all the way to a staged npm release:

```sh
../lc-design-system/scripts/lc-request.sh "lc-hero needs a media slot beside the text"
```

In this repository: `/lc-request <requirement>`. How it works: [CLAUDE.md](CLAUDE.md#agent-pipeline) and [requests/](requests/README.md).

## Publishing

Releases go through `.github/workflows/publish-npm.yml`. It tests, builds and **stages** the package with npm trusted publishing (OIDC, no npm token, with provenance). There are two ways to start it:

- Pushing the annotated tag `v<version>` on the release commit, once it is on `main` and CI is green. This is the normal path: the `release-manager` agent pushes the tag and watches the run, because the agents' token can't dispatch workflows (see [CLAUDE.md](CLAUDE.md#agent-pipeline)). A failed run leaves the tag behind; that version is spent.
- `gh workflow run publish-npm.yml --ref main -f version=<version>` (the owner, by hand). It also checks the changelog and the existing tags, and tags the commit `v<version>` once staging succeeded.

In both cases `<version>` is the version in `libs/angular-ui-kit/package.json`. It becomes public only after a maintainer approves it with 2FA:

```sh
npm stage list @lifecorner/angular-ui-kit
npm stage approve <stage-id>   # asks for 2FA
```

## Tech stack

- **Angular** 22 (standalone components, signals, OnPush); peer range `^22.0.0`
- **SCSS** with custom properties, no CSS framework
- **Nx** 23 (Node.js 24), **ng-packagr** for the library, **Jest**, **Storybook** 10
