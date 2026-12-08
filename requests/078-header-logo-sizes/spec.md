# Spec 078: lc-header logo sizes for custom logo sources

- **Status:** ready
- **Type:** extension of `lc-header` (forwarding inputs to the existing `lc-logo` size inputs)
- **Affected:** `libs/angular-ui-kit/src/lib/header/header.component.{ts,html}`, `header.stories.ts`, new spec `header.logo-size.spec.ts`; CHANGELOG; docs for lc-header. `lc-logo` is unchanged.
- **Semver impact:** minor. New optional inputs, defaults render as before.

## Need

life-os website relaunch (T026): a page sets `logoDarkSrc` (and `logoSrc`) on `lc-header`. `lc-logo` writes `width`/`height` on a custom `<img>` only from `srcWidth`/`srcHeight` (full) or `emblemSrcWidth`/`emblemSrcHeight` (emblem), and `lc-header` has no way to pass them. The custom image therefore has no intrinsic size and the header shifts when the image loads (layout shift on every page that sets `logoDarkSrc`). The requester worked around it with the built-in dark lockup (485 x 100). Not blocking.

## What the kit has today

- `lc-logo` has `srcWidth`, `srcHeight`, `emblemSrcWidth`, `emblemSrcHeight` (numbers or numeric strings). A dark file shares its light partner's pair (`customSize`, `darkSize`). Built-in files always get their own size.
- `lc-header` forwards `src`, `emblemSrc`, `darkSrc`, `darkEmblemSrc`, `size`, `alt`, but none of the four size inputs (`brandLogo` template). So the gap is real; nothing to resolve.
- The request's second suggestion (falling back to the built-in size when only the dark source is custom) is rejected: the built-in 485 x 100 ratio would be wrong for a custom file and cause its own shift or distortion.
- No `requests/BACKLOG.md` rows exist for `lc-header` or `lc-logo` (checked).

## Scope

- In: four optional `lc-header` inputs forwarded unchanged to `lc-logo`: `logoSrcWidth`, `logoSrcHeight` (full lockup, light and dark), `logoEmblemSrcWidth`, `logoEmblemSrcHeight` (emblem, light and dark). Same type and coercion as in `lc-logo`. JSDoc with `@default` (undefined, meaning no attributes), a story, a docs line in the header JSDoc.
- Not in: changes to `lc-logo`; separate sizes for the dark file (it keeps sharing the light pair; recommended to document that a dark file must have the same ratio); other components that wrap `lc-logo` (sidenav, footer, app-shell): the designer notes whether they have the same gap, and any found go into the inbox as a follow-up rather than into this release unless trivial and identical.

## Acceptance criteria

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-1 | `lc-header` has `logoSrcWidth`, `logoSrcHeight`, `logoEmblemSrcWidth`, `logoEmblemSrcHeight`, each with JSDoc and `@default`, accepting `number \| string \| null \| undefined` like `lc-logo`. | unit test, MCP manifest check (`npm run test:tools`) |
| AC-2 | With `logo`/`logoSrc` = custom file, `logoDarkSrc` set and `logoSrcWidth=400`, `logoSrcHeight=80`: both the light and the dark `<img>` carry `width="400" height="80"`. | unit test on the rendered DOM |
| AC-3 | Same for the emblem (`logoEmblemSrc`, `logoDarkEmblemSrc`, emblem size pair) when no `logo` is set. | unit test |
| AC-4 | Only one of width/height set: no size attributes are written (as `lc-logo` today). | unit test |
| AC-5 | Without the new inputs, the rendered `<img>` attributes are identical to 3.56.0 for built-in, custom light-only and custom light+dark sources. Existing header specs pass unchanged. | unit tests (full suite) |
| AC-6 | Built-in logo is unaffected by the new inputs: it keeps 485 x 100 / the emblem px square. | unit test |
| AC-7 | Story "custom logo with sizes" shows a custom light+dark source: the logo box height is unchanged before and after the image loads (no layout shift, measured by the header's height and the logo's bounding box at load time) at 360 and 1280 px, light and dark. | story-shots with `--measure` |
| AC-8 | Rendered height stays the `logoSize` CSS height at xs to xl; a wide custom file does not push the title or the 360 px end slot (existing header 360 px and 200 % text specs remain green). | story + width measurement, `header.large-text.spec.ts`, `header.phone-end-slot.spec.ts` |
| AC-9 | The `width`/`height` attributes are present in the prerendered HTML (SSR) of the compat app, so the layout holds before JavaScript. | `EXPECT_IN_HTML` addition in `tools/compat` (or a unit test on server output if the compat page has no custom logo) |
| AC-10 | Screen reader and keyboard unchanged: `alt` / `logoDecorative` behaviour and the home link name are the same; axe spec stays green. | `header.axe.spec.ts`, `header.logo-decorative.spec.ts` |
| AC-11 | Texts: no new built-in text. English and German titles unaffected. | n/a, statement in build.md |
| AC-12 | CHANGELOG (Added, with the T026 reason and "no API break") and the lc-header docs mention the four inputs and the ratio rule for the dark file. | review of changelog and docs |

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency, no API break.
- Input names follow the existing header prefix `logo…`; the designer may rename but must keep them paired with the `lc-logo` inputs they forward.

## Assumptions

- Assumption: forwarding the existing `lc-logo` size inputs is sufficient; `lc-logo` needs no change.
- Assumption: the dark file shares the light file's size pair (already `lc-logo` behaviour), so no dark-specific inputs.
- Assumption: no backlog rows apply (none for header or logo).
- Assumption: the owner's rule to fix extra findings in the same bundle applies; findings on the header logo path found by the designer or developer are folded in.

## Open questions

None.

## Resolution

Not applicable.
