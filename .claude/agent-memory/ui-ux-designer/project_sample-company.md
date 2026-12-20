---
name: project-sample-company
description: The kit's fictional sample company (088) - where its names live and the traps when writing sample content
metadata:
  type: project
---

Sample content comes from **Farnholm** (roof gardens and green courtyards): `libs/angular-ui-kit/src/docs/sample-data.mdx`, source `requests/088-neutral-sample-content/sample-world.md`. Story-only logo, figure and portrait: `.storybook/sample/` → `/sample/*.svg`.

**Why:** owner decision 2026-12-20: the kit stays neutral; a demo app of the same company is queued.
**How to apply:** take names from the page, add a new one there first. Sample IDs must not look like a gap ID (`DS-12`, `T-001`, `(030) …` hit the guard): use `#2041`, `RE-2026-0412`. New German text at least as long as the old. Provenance is only `since X.Y`. Check invented names with `dig` (NXDOMAIN for .de and .com) and the Wikipedia search API; wait 4 s between API calls.
**Review (088 r1):** the guard only knows fixed names. Also sweep for a consumer's *pages and flows* in plain words ("Today's greeting", "the website FAQ", "Spec Author", "zur Factory", "Consumer apps (Cockpit, …)"), and check facts against the page: project lead, customer, budget (a remaining budget can't exceed it).
**Review (088 r2):** template comments (`*.component.html`) ship as text in `fesm2022/*.mjs` and the maps; component SCSS comments don't. Scan the built package, not only the source: `tmp/story-shots/088/r2/package-scan.mjs` (guard patterns over `dist/libs/angular-ui-kit`). The CHANGELOG is not in the package, only in the MCP. Short IDs the first guard missed: `(G2)`, `obs. 9`, `review r1`, `docs/ux/…`. Do this scan in round 1.
**Closed (088 r3):** the guard (`src/lib/neutral-content.spec.ts`) now covers templates too, so later text reviews only need the new lines, plus `package-scan.mjs` after a library build.
