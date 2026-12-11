---
name: feedback-build-pitfalls
description: Traps hit while building kit changes (default DOM, Jest/jsdom, Storybook, SCSS pins, encapsulation weight, CDK overlay, compat), each first looked like a kit regression
metadata:
  type: feedback
---

- **Default DOM:** prove identity with a temp spec (`tmp/068/zz-068-default-dom.spec.ts.txt`: old template via `git show main:…`, `overrideComponent`, compare `outerHTML` minus comments/`_ng*`/counter ids). Angular 22 gives every `@if/@else` branch its own anchor comment, after its content.
- **ts-jest doesn't type-check specs;** the Storybook build and compat app do. Jest runs without emulated encapsulation and without component CSS: prove scoping with `encapsulateStyle(compile(scss).css,'c1')` (`@angular/compiler`); count one `[_ngcontent]` per compound when comparing weights (`specificity()` in `hero.band-ink.spec.ts`).
- **Hero `:host ::ng-deep` rules** that tie a child's emulated rule lose (child sheet inserted later): add a type selector or a compound. CDK overlay panels render outside the hero: tag them (`lc-panel-on-band`, `internal/overlay/on-band.ts`).
- **Whitespace:** Angular drops whitespace-only text nodes; use `&ngsp;`. Edit/Write turn ` ` into the literal char (lint): use `String.fromCharCode(0xa0)`.
- **axe 4.14 label-in-name** joins text nodes without separators and drops parentheticals: a visible label must appear verbatim in `aria-label`.
- **Storybook:** args missing from `controls.include` arrive `undefined` in a custom `render`; an `lc-select` `value` attribute is not an input. Story descriptions in template literals need escaped backticks.
- **SCSS pins:** many specs pin rules, counts or whole-file hashes (dl `wrap` allow-list, table up to `.lc-table__sr-only`, button media count, chip on-band rule count, horizon `+ N px`, list chevron count): append new rules at the end, update a pin only with a reason comment and list it in build.md.
- **Higher-weight resets** (`:last-child`, hidden-at-rest opacity) beat new modifiers: match the weight.
- **CDK fit/push** narrows by both margins (vh − 16, vw − 16). Scroll events close anchored menus opened in the same tick; `afterNextRender` + signal lands in the same tick.
- **Entry graph:** new folder = stub + `index.ts` + `src/index.ts` + `entries.spec.ts` + `check-entries.mjs` counts.
- **Designer measures can be off** (083 D-9: bordered sm button 35.5 = link box + 2 px border; equal height = `calc(<box>rem + 2px)`, not a rounded rem): measure the real host first, record a deviation, ask the designer.
- **Play-opened CDK overlays** can be placed before Storybook's padded layout applies (root at 0,0 in some loads) and never follow the 16 px shift: give the story `layout: 'fullscreen'` + its own padding (083 F-3, time-de). Find such races by patching `getBoundingClientRect` in the play and logging.
- **Commit a WIP early** and amend; the session can die on API errors.

**Why:** none of these show in the code; each cost a debug round.
**How to apply:** check this list before debugging a spec, story or shot diff; add new traps compactly (one line each).

Related: [[reference-gates-and-measuring]]
