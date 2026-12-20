---
name: project-requesters-and-spec-traps
description: Who sends kit requests besides life-os (finance-intelligence/finligence, usm-x), where their gap files live, and checks that found wrong premises in requests
metadata:
  type: project
---

Requesters (as of 2026-12-16):

- **finance-intelligence / finligence** (IT finance controlling, Angular 22): gap files in `/Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/<spec>/docs/ux/gaps/<page>-<date>.md`, table with Gap / Proposal / Accepted when / Transition. Its "Accepted when" column is the AC source; names in it are fixed (its tests use them). It checks the kit through the MCP, often against an older installed version (3.55 while the kit was 3.60).
- **life-os**: gap files in `/Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/<spec>/docs/ux/gaps/`. Gaps come as ID rows (ST-1…ST-9) with a "Priority for the app" line.

**Why:** requests were wrong in small ways that a grep caught.

**How to apply:** before writing an AC from a gap row, grep the source for the premise:
- ST-6 claimed every remove button of `lc-file-upload` reads the same; the file name has been appended since 3.x (F-21). Only the word order was missing.
- "nothing changes by default" can clash with a default locale: `lc-chat` `locale` defaults to `de-DE`, so formatting the counter with it changes the default text. Decide it as an Assumption and name it in the changelog.
- The MCP manifest (`tools/components-manifest/extract-props.mjs`) prints only interfaces and types declared in the component's own file, so members inherited via `extends ItemRowState` never show (ST-4).
- "Enter still does not send" in a gap row: `lc-chat` sends on Enter while `isStreaming`; only `sendDisabled` blocks it.
- A parser or CSS premise can be checked without running the component: copy the few regex steps into a node file in the scratchpad (086: `lc-markdown` steps 8, 9, 15 showed the `\n?` in the `ul`/`ol` wrap swallows the break, which also leaves a paragraph after a flat list as bare text). Say in the spec that it is a replica and ask the developer to pin each case first.
- Custom properties named as public hooks may be declared on an inner root (`lc-chat`'s `.lc-chat` declares the whole `--lc-chat-*` block), so a value on the host never wins: the fix is "read, never declare" (the 3.43 `lc-alert` pattern). Grep where the property is declared before accepting a hook request.
- `lc-description-list` icons carry a static `aria-hidden="true"` on the `<lc-icon>` host in the template, which hides a labelled svg too.
- 087 traps: a named defect often sits in sibling components too (charts `line`, `area`, `waterfall`, `scatter-plot` share the fixed left band `PL`; put them behind a named cut line, not silently out). `lc-pipeline` (not `clickable`) is already a read-only step list but has no `aria-current`, no state words, one weight, so name it as a candidate for "read-only stepper" asks. `lc-file-upload` `filesSelected` is the cumulative selection (a one-shot opener needs pick-only semantics: decide it). `frameHeader` in the app-shell stories is already `[sticky]="false"`, so the recipe stories show header-scroll bugs without changes. A gap row's "Accepted when" often covers a recipe story as well as the component: write both.
- A bundle can carry 20+ gaps (085 had 23 with backlog). 083 and 064 shipped as one release at that size; name a cut line (the new component) instead of splitting.

Related: [[project-kit-consumers]], [[reference-life-os-sources]]
