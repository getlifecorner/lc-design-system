# Spec 081: focus ring of a primary button on an lc-hero band (repeat of 080)

- **Status:** resolved (already in the kit)
- **Type:** docs only (no kit work)
- **Affected:** none (`lc-hero`, `lc-button` were fixed by request 080)
- **Semver impact:** none

## Need

life-os one-pager (`/de/`, `/en/`): a primary `a[lcButton] size="lg"` in `lc-hero color="aurora"` had a focus ring of 1.8:1 to 2.9:1 against the band and about 1.6:1 against the fill (needs 3:1, WCAG 1.4.11). Go-live is 2026-12-10. The requirement is word for word the one of request 080.

## What the kit has today

Request 080 is fixed and released as 3.58.1 (`release: 3.58.1`, tag `v3.58.1`, changelog section `[3.58.1]`, story `layout-hero--primary-action-focus`, `PrimaryActionFocus` in `hero.stories.ts`). It covers primary `lc-button` and `a[lcButton]` in every hero colour, light and dark, with `Highlight` in forced colours. No API change; defaults outside a hero are unchanged.

Why the requester still sees the problem: the life-os worktree has `@lifecorner/angular-ui-kit` 3.56.0 installed, and npm `latest` is still 3.58.0. 3.58.1 is staged by the release pipeline and becomes public once the owner approves the npm stage with 2FA (`npm stage approve <id>`). Until then no consumer can install it.

## Scope

- In: nothing to build.
- Not in: the known limits of 3.58.1 (secondary, outline, ghost and other variants on a band; a primary button directly on the band in `[hero-media]`; a primary button on a white card in the hero). They are open items 080-s1..s3 in `requests/080-hero-primary-focus-ring/release.md`, already routed to `queue`. They are not part of this request.

## Acceptance criteria

None (resolved). Check on the consumer side after the install: the CTA's `:focus-visible` ring is at least 3:1 against the band and the fill at 360 and 1280 px, light and dark.

## Constraints

- No release, no code change, no new version for this request.

## Assumptions

- Assumption: request 081 was filed again because 3.58.1 was not yet public (or not yet installed in the life-os worktree), not because the fix fails. The requester has not reported a measurement on 3.58.1.

## Open questions

None for the build. For the owner (not a decision about scope): 3.58.1 must be approved with `npm stage approve <id>` by 2026-12-09 evening, otherwise life-os ships `variant="inverse"` on the hero CTA.

## Resolution

Install 3.58.1 once it is public (`npm install @lifecorner/angular-ui-kit@3.58.1`), remove `variant="inverse"` or any local override from the hero CTA, and write nothing else:

```html
<lc-hero color="aurora" edge="curve" grid>
  <a lcButton variant="primary" size="lg" href="/de/start">Jetzt starten</a>
</lc-hero>
```

If the ring still measures below 3:1 on 3.58.1 on a page that matches this setup (primary button in the hero body, directly on the band), file a new request with the measured pair and the installed version; that would be a bug in 080's fix. A primary button on a white card inside the hero or in `[hero-media]` is the known limit above.
