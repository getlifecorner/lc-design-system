# Design 084: card padding and container gutter at 200 % text on narrow screens

- **Status:** ready, with the additions of review round 1 (§10) round 2 (§11: card head and stat trend at large text) and round 3 (§12: story markup only)
- **Spec:** [spec.md](spec.md) — AC-1 … AC-13. Built on main `7c93721` (3.60.0).
- **Scope note:** the spec names card and container; D-1 acts on the shared token, so every component that pads with it follows at enlarged text below 481 px. The ACs are unchanged.
- **Measured with:** a CSS prototype injected into the 3.60.0 Storybook build (all 1,401 stories at 360 px in cosy, comfortable and compact, at 100 % and 200 % text; at 481 px in cosy; that is D-1 and D-4, while D-5 and D-7 ran on the header, dialog and card stories) and a static page from the kit's compiled SCSS in WebKit 2370 and Chromium 1248.

## 1. Approach

**Finding that changes the spec's assumption:** life-os runs `<html data-density="comfortable">`. Its insets are therefore 24 px (gutter) and 32 px (card `lg`) at 100 % text, not 16 and 24. 360 − 2·48 − 2·64 − 2 (border) = **134 px**, exactly what G-WP7 reports. The fixed px value must follow the density step; a flat "24 / 16" would change life-os at 100 % text.

| D | Decision | Why |
|---|---|---|
| D-1 | **Fix the token, not the two components.** In `styles/_density.scss`, `@media (max-width: 480.98px)` re-declares the five `--lc-density-padding-*` steps of `:root`, `compact`, `cosy` and `comfortable` as `min(<rem>, <same value in px>)`. `card.component.scss` padding rules and `container.component.scss` stay untouched. | One place; every density keeps its own step (AC-6). At a 16 px root both sides of `min()` are equal, so 100 % text can't change. A root below 16 px keeps the rem value. Consumer overrides of the token still win, e.g. life-os `.site-vision-frame > lc-container { --lc-density-padding-md: 0px }` and usm-x `:root.density-*`. |
| D-2 | **All card sizes** (xs, sm, md, lg), all four sides. | With only md and lg fixed, `sm` (24 px) would be wider than `md` (16 px) at 200 % text. |
| D-3 | **The gutter changes with it**, and so does every component that pads with the same token (header, footer, section, app page, page header, list, menu, modal, next-step card …). Gaps (`--lc-density-gap-*`, `-section-gap`) keep following the text. | Logo, content and footer share one left edge through this token. A px gutter in `lc-container` alone would move the content 16 px (24 in comfortable) away from the logo at 200 % text. |
| D-4 | Same cap where a component **re-declares the token in rem or pads with a rem literal**: `lc-page-header` `compact`/`secondary`/`comfortable`, `lc-toolbar` `density` (3), `lc-next-step-card` `soft` in the narrow layout. | Otherwise the order flips at 200 %: a `compact` page header would have 24 px, the `default` one 16. The soft next-step card would keep 48 px beside a 24 px card (G-WP7, card B). |
| D-5 | Same cap where a component **bleeds into that padding by a raw rem step**: header context row and nav row (`--spacing-3`), modal × (`--spacing-2`). | Found in the sweep: at 200 % text the context row (24 px bleed, 16 px padding) gave 8 px page scroll in four header stories, and the × ended 4 px past the screen in compact. With the cap: 0 in all three densities. |
| D-6 | **Page-header title: no own CSS for WebKit** (§3). | The px inset is enough. Of the variants tried, the ones that stop WebKit's overhang (`hyphens: manual`, `word-break: break-all`, `line-break: anywhere`) also drop or change hyphenation at 100 % text; `display: block`, `text-wrap` and `word-break: break-word` change nothing. |
| D-7 | **Fixed along the way (WCAG 1.4.4, was there before):** a `truncateTitle` card title shrinks to 24 px (cosy) or **0 px** (comfortable) beside its badge at 360 px and 200 % text. Below 481 px the badge wraps under the title once the text is enlarged. | A measured AA failure in this request's component; the owner wants findings fixed in the same version. CSS only, nothing moves at 100 %. |

**Rejected:** px values in `card.component.scss` / `container.component.scss` (ignores the life-os `0px` override, breaks the shared edge); typed division or `tan(atan2())` (not in the support range); a font-size cap for the title (text must reach 200 %, WCAG 1.4.4); a size container on the page header (it loses its intrinsic width in flex rows).

## 2. Public API

No new input, output, slot, hook or type. Patch release.

| Kind | Name | Change | JSDoc / docs wording |
|---|---|---|---|
| token | `--lc-density-padding-xs … -xl` | below 481 px viewport width `min(<rem>, <px>)`; same names, same values at 100 % text | `spacing.mdx`, after the padding table: "Below 481 px these steps stop at their px value, so a larger text size doesn't take the column's width. Gaps keep growing with the text. An override of your own is used as it is." |
| input | `lc-card` `padding` | none | add: "Below 481 px viewport width the padding doesn't grow with the text size (3.60.1)." |
| input | `lc-card` `truncateTitle` | none | add: "At large text on a phone the badge moves under the title (3.60.1)." |
| class doc | `lc-container` | none | add to the padding sentence: "below 481 px the gutter doesn't grow with the text size (3.60.1)" |

**Sass helper (internal, `styles/_mixins.scss`):** one function, so rem and px can't drift: `@function capped($rem) { @return min(#{$rem}, #{math.div($rem, 1rem) * 16px}); }` → `capped(1.5rem)` = `min(1.5rem, 24px)`.

**Rules** (all inside `@media (max-width: 480.98px)`, the `fullWidth="mobile"` breakpoint; each after the rules it overrides):

| File | Rule |
|---|---|
| `styles/_density.scss` (end of file) | `:root`, `[data-density='compact']`, `[data-density='cosy']`, `[data-density='comfortable']`, in this order: the five padding steps through `capped()` |
| `page-header.component.scss` | `--size-compact`, `--size-secondary`: `--lc-density-padding-md: capped(0.75rem)`; `--size-comfortable`: `capped(2.5rem)` |
| `toolbar.component.scss` | compact sm/md `capped(0.375rem)`/`capped(0.5rem)` · cosy `0.625`/`0.875` · comfortable `0.875`/`1.25` |
| `next-step-card.component.scss` | nested in the existing `@container … (width < 30rem)`: `.lc-next-step-card--soft { padding: capped(1.5rem) }` |
| `header.component.scss` | `.lc-header--context-below .lc-header__context-info, .lc-header--has-nav .lc-header__nav { --spacing-3: #{capped(0.75rem)} }` (bleed and inner padding read the same token, so the text stays on the brand's edge; the pinned rules stay as they are) |
| `modal.component.scss` | `.lc-modal__close { --spacing-2: #{capped(0.5rem)} }` |
| `card.component.scss` (after the `truncateTitle` block) | `.card-truncate-title .card__title-row { flex-wrap: wrap }` · `.card-truncate-title .card__title { flex: 1 1 0; min-width: min(100%, (1rem - 16px) * 6); max-width: max-content }` (at 100 % the minimum is 0: same width, same place for the badge; at 200 % it is 96 px, so the badge wraps) |

Without the kit's global styles the components keep their rem fallbacks, as today.

## 3. Anatomy and layout

### 360 px, 200 % text, `comfortable` (life-os)

```
before                                  after
|48|1|64|  134  |64|1|48|               |24|1|32|      246      |32|1|24|
         Nach-|ric|ht|ge-|sen-|det                Nach-|richt ge-|sendet
```

| Inset below 481 px, at any text size ≥ 100 % | compact | cosy | comfortable |
|---|---|---|---|
| gutter `lc-container` (`-md`) | 12 | 16 | 24 |
| card lg / md / sm / xs | 16 / 12 / 8 / 4 | 24 / 16 / 12 / 8 | 32 / 24 / 16 / 12 |

| Column at 200 % text (before → after) | compact | cosy | comfortable |
|---|---|---|---|
| card `lg` in container, 360 px | 246 → **302** | 198 → **278** | 134 → **246** |
| card `lg` in container, 320 px | 206 → **262** | 158 → **238** | 94 → **206** |
| next-step card `default`, 360 / 320 px | 259 → 307 / 219 → 267 | 227 → 291 / 187 → 251 | 163 → 259 / 123 → 219 |
| next-step card `soft`, 360 / 320 px | 216 → 288 / 176 → 248 | 200 → 280 / 160 → 240 | 168 → 264 / 128 → 224 |

At 100 % text every value equals today's (card column at 360 px: compact 302, cosy 278, comfortable 246).

**Title in WebKit, 200 % text (64 px), 24 German and English titles:**

| Column | Case | Past the text column | Past the card |
|---|---|---|---|
| 94 px | 320 px comfortable, before | 23 of 24, up to 144 px | yes (G-WP6: "Nach-" 13 px) |
| 206 px | 320 px comfortable, after | 6 of 24, at most 32 px | none (the card's own padding is 32 px) |
| ≥ 238 px | 320 px cosy, every density at 360 px | 0 | none |

"Nachricht gesendet" ends 9.2 px inside the 206 px column (AC-3); "Warteliste geschlossen" ends 0.6 px past it, 31 px before the border.

### From 481 px

Nothing changes at any text size: 0 of 1,401 stories differ at 481 px and 200 % text (the random log stream aside).

## 4. States

| State | Behaviour |
|---|---|
| hover, active, disabled, loading | unchanged |
| focus-visible | the card's and the title's ring need 4 px (2 + 2); the smallest inset is 4 px (compact xs), as at 100 % text today; `.card` doesn't clip |
| long words | title as above; a button's one-word label needs the existing hook `--lc-btn-overflow-wrap: anywhere` on the action block (life-os sets it). Without it "Startseite" `lg` is 19 px wider than the 206 px column |
| header at 200 % | more headers fit on one row, so a subtitle may end in "…" there, as designed (AS-31) |
| 400 % text, 360 px | Chromium: no page scroll. WebKit: German titles still run past the screen (107 px, was 275) because it never breaks inside a hyphenated syllable. Engine limit, outside WCAG 1.4.4 (200 %) and 1.4.10 |

## 5. Theming

No colour changes, no new colour token; light and dark are identical in geometry. Contrast: nothing to compute.

## 6. Accessibility

- Text still scales fully; only insets stop (WCAG 1.4.4). Reflow at 320 px (1.4.10) improves.
- Semantics, ARIA, focus order, announcements: unchanged. D-7 keeps the DOM order title → badge.
- Targets: this change brings no control under its 100 % height (checked on all stories at 200 % text); header nav links, context button and × keep their 44 px (2.75rem) minimum.
- `forced-colors`, `prefers-reduced-motion`: no rule touched. CSS only, so prerendered HTML is right before JavaScript.

## 7. Texts

No built-in text. Story strings (checked at 320 px):

| Use | DE | EN |
|---|---|---|
| contact sent | Nachricht gesendet · Wir haben deine Nachricht bekommen und melden uns so bald wie möglich. | Message sent · We have received your message and will answer as soon as we can. |
| closed | Warteliste geschlossen · Die Warteliste nimmt gerade keine neuen Anmeldungen an. | The waitlist is closed · The waitlist takes no new sign-ups right now. |
| action | Zur Startseite | Back to the start page |
| join form | Auf die Warteliste · Wir schreiben dir, sobald ein Platz frei ist. · E-Mail-Adresse · Eintragen | Join the waitlist · We will write to you when there is a place. · Email address · Sign up |

## 8. Stories

All three: `layout: 'fullscreen'`, the kit's large-text pattern (`textSize` arg `'200%' | '100%'`, `[attr.data-lc-story-text]` plus the `html:has(…)` style, as in *Long Words at 200 % Text*), a `density` arg (`[attr.data-density]` on the wrapper, default `'comfortable'`), both with `description` and `table.defaultValue`. The wrapper also sets `overflow-wrap: break-word` (page CSS; only used at 400 %). German block (`lang="de"`) first, then English (`lang="en"`). Open at 320 and 360 px.

| Export / name | Expected ID | Content |
|---|---|---|
| `PageCardLargeText` "Page Card at 200 % Text (phone)" | `components-card--page-card-large-text` | per language two `lc-container size="sm"` > `lc-card variant="outlined" borderRadius="lg" padding="lg"` > `lc-page-header size="title" [noPaddingX]="true" paddingTop="none"` (contact sent, then closed; the first is level 1, the others 2), `lc-typography variant="body1"`, and on "contact sent" an action block with `--lc-btn-overflow-wrap: anywhere` holding `lc-button variant="primary" size="lg" fullWidth="mobile"` |
| `DensityPaddingsLargeText` "Paddings per Density at 200 % Text (phone)" | `components-card--density-paddings-large-text` | no `density` arg: three blocks `compact`, `cosy`, `comfortable`, each one container with four outlined cards lg, md, sm, xs; the text names the step and its px, e.g. "comfortable · lg · 32 px" |
| `FieldLargeText` "Form Field at 200 % Text (phone)" | `feedback-next-step-card--field-large-text` | per language one container with `lc-next-step-card variant="default" tone="primary" icon="mail" titleTag="h2" [announce]="false"`, in `[slot='body']` an `lc-input type="email" size="lg"`, in `[slot='actions']` an `lc-button size="lg"` |

Also: in `docs/density.stories.ts` the overview table says `--lc-density-padding-sm` comfortable = 20 px; the token is 16 px. Correct it.

## 9. Verification

Review script (WebKit and Chromium, real builds): `node tmp/story-shots/084/webkit-fit.mjs --stories=<ids> [--widths=320,360] [--text=200]`. It prints per card `column`, `padding`, `over` (past the text column), `out` (past the card's border), `scroll`, the title's lines, and `gutter` and `pageScroll`.

| AC | How | Expected value |
|---|---|---|
| AC-1 | `webkit-fit` on `page-card-large-text`, 360 px | `column` 246 (cosy arg 278) |
| AC-2 | same, 320 px | `column` 206, `scroll` 0, `pageScroll` 0; `field-large-text` 219 |
| AC-3 | same, 320 px, WebKit and Chromium | contact sent `over` ≤ 0; every card `out` ≤ 0 |
| AC-4 | new `styles/density.large-text.spec.ts`: compile `_density.scss`; for 4 selectors × 5 steps the media value is `min(R, R × 16 px)` of the base value, the block comes after the base blocks, its query is `(max-width: 480.98px)`, no gap token in it. Plus `--text=100` vs `200` | `padding` 32px and `gutter` 24px at both |
| AC-5 | `story-shots --compare=tmp/story-shots/084/baseline` (§ Baselines); `--text=100` at 360 px in cosy | lg 24, md 16, gutter 16; only the stories listed below differ |
| AC-6 | `density-paddings-large-text` at 360 (200 %) and 1280 px (100 %) | the table in §3; at 1280 px the same card values |
| AC-7 | both themes; `--text=400` at 360 px | Chromium `pageScroll` 0 on `page-card-large-text`; WebKit limit see §4 |
| AC-8 | `components-card--clickable` and `--focus-title-after-action` at 360 px, 200 %, focused | ring fully visible, Tab order unchanged |
| AC-9 | both languages in each story | as AC-1 … AC-3 |
| AC-10 | compat: the built `styles.css` holds the media block; CSS only | found |
| AC-11 | three stories of §8 with argType descriptions | IDs as listed |
| AC-12 | full Jest run; specs of card, container, page-header, toolbar, header, modal, next-step-card unchanged | green |
| AC-13 | changelog: G-WP6, G-WP7, the column table (comfortable and cosy), "no API break", D-5 and D-7 under *Fixed* | present |
| D-4 | `layout-page-header--compact`, `--comfortable`, `layout-toolbar--compact`, `feedback-next-step-card--large-text`; 360 px, root set to 200 % in the measure | `padding-inline` 12, 40, 8; soft card 24 px |
| D-5 | `navigation-header--context-below`, `--tab-order-on-two-rows`, `--public-site-phone`, `feedback-modal--initial-focus`; 360 px, 200 %, three densities | page scroll 0; cosy: context button x 4–356, nav links from x 4, their texts and the brand at x 16; × inside the panel |
| D-7 | `components-card--clickable-heading`, 360 px, 200 % | title ≥ 142 px (cosy), ≥ 94 (comfortable), badge below; at 100 % 188 px, badge beside it |

**Baselines** (`tmp/story-shots/084/baseline`, main `7c93721`, 1,100 shots): card, container, page-header, toolbar, next-step-card, header and density stories at 360, 481, 1280 px in both themes; the other components that pad with the token at 360 px light. The argument files are `args-core.txt` and `args-wide.txt` beside it (`xargs node tools/agents/story-shots.mjs < args-core.txt`, with another `--out` and `--compare`).

**Expected to differ at 360 px** (they set 200 % text themselves): `feedback-alert--narrow-container`, `--narrow-layout`; `feedback-next-step-card--large-text`, `--equal-answers-at-200-text`; `navigation-header--signed-in-large-text`, `--signed-in-large-text-german`, `--signed-out-large-text`; `layout-app-shell--signed-in-large-text`, `--signed-in-large-text-english`, `--today-large-text`, `--toasts-in-the-shell-large-text`; `layout-footer--sections-large-text`, `--row-large-text`; `layout-page-header--large-text`. Anything else is a finding.

## 10. Additions from review round 1 (2026-12-12)

**Change note.** The review measured four more places where 200 % text breaks a component this request touches. They were there before 084, and they join this version under the owner's fix-it-now rule. All are CSS only, no API, and **neutral at 100 % text** (proof: rect comparison of every story, §10.3). `tmp/story-shots/084/r1-proto.mjs` holds the prototype.

### 10.1 Decisions

| D | Rule | Why |
|---|---|---|
| D-8 | `toolbar.component.scss`, in `&--wrap`: `> .lc-toolbar__start, > .lc-toolbar__end { flex: 0 1 auto; flex-wrap: wrap; overflow-wrap: break-word }` and, with no weight of its own so that a consumer's `max-width` wins, `:where(.lc-toolbar--wrap > .lc-toolbar__start, .lc-toolbar--wrap > .lc-toolbar__end) > * { max-width: 100% }` (every width). JSDoc of `wrap`: "… on small viewports. The start and end groups wrap inside too (3.60.1)" | `wrap` (default `true`) wraps the three groups, but a group itself never wraps and never shrinks. A group alone on its line and still too wide leaves the toolbar: 360 px / 200 %: `--default` 91 px page scroll, `--compact` 51; in `--inside-card` the footer's "Save" is cut by 41 px (content lost, WCAG 1.4.4). A group shares a line only when it fits, so nothing shrinks or wraps where it fits today. `__main` stays as it is: it shrinks today, so wrapping it would move layouts at 100 %. |
| D-9 | `button.component.scss`, a second `@media (max-width: 480.98px)` right after the `.btn-full-width-mobile` block: `.btn-xs/-sm/-md/-lg { padding-inline: min(var(--spacing-2 / -3 / -4 / -6), 8 / 12 / 16 / 24px) }` | G-WP7 names the button, and my §4 left it to the hook. Its side padding is the same rem inset: `lg` takes 96 of 246 px, so "Startseite" loses its last letter. The block padding stays in rem (height, 44 px). The place keeps `iconOnly`, `inline`, `flush`, `row`, split button as they are. `button.short-label.spec.ts` (l. 125–126) pins the number of width queries: extend both lists by one, with the reason in the comment, as 083 did. |
| D-10 | `card.component.scss`, in the existing 480.98 px block, before the truncate rules: `.card__title { overflow-wrap: break-word; max-width: max(100%, 3rem, 100vw - (1rem - 16px) * 100) }` · `.card__title > :is(.card__toggle, .card__link--button) { max-width: 100% }` · `.card__header-action:empty { margin-inline-start: clamp(-1 * var(--lc-density-gap-md, var(--spacing-4)), (16px - 1rem) * 100, 0px) }` (*round 2: `clamp` instead of `max`; my term became a positive margin below a 16 px root, 600 px at 62.5 %*). `.card-truncate-title .card__title` keeps `max-width: max-content` | `lc-card`'s own title does what G-WP6 reports for the page header: at 360 px / 200 % "Service management" ends 40 px past the card (8 px page scroll) and „Zuordnung“ lies on the chevron. The `100vw` and `(16px - 1rem) * 100` terms switch both rules off at 100 % text (a title may reach a few px into the gap there; breaking it would move layouts). The empty action wrapper costs a gap of 32 px at 200 %: the title column grows from 126 to 158 px. 3rem is a floor, so a column squeezed by an action doesn't get one letter per line. |
| D-11 | `next-step-card.component.scss`: `.lc-next-step-card__meta { overflow-wrap: break-word }` and `:host ::ng-deep :where(.lc-next-step-card__meta) > * { max-width: 100% }` | An e-mail address in `[slot=meta]` ends 48 px past the card at 360 px / 200 %. With `max-width` the automatic minimum stops at the row, so only a word wider than the whole row breaks. |
| D-12 | Stories: `hyphens: auto` beside the hook on the action block of `PageCardLargeText`; `{{ card.px }}&nbsp;px` in `DensityPaddingsLargeText`; `overflow-wrap: anywhere` on the captions of toolbar `DensityCascade`; phone-ready grids in six card stories (§10.2) | In comfortable at 320 px "Startseite" (159.3 px) is 3.3 px wider than the label room (156), so one break stays; with `hyphens` (inherits into the button, no kit change) it is „Startsei-/te“ instead of „Startseit/e“. |

### 10.2 Stories

| Export / name | Expected ID | Content |
|---|---|---|
| `ActionsLargeText` "Actions at 200 % Text (phone)" | `layout-toolbar--actions-large-text` | `textSize` arg as in §8; German block, then English: (1) `density="compact" background="surface" border="bottom"`, start "42 Einträge" / "42 items", end three `ghost sm` buttons Sortieren, Gruppieren, Filtern / Sort, Group, Filter; (2) `background="muted" border="top"` with only an end group: `secondary` Abbrechen / Cancel, `primary` Speichern / Save |
| `TitlesLargeText` "Card Titles at 200 % Text (phone)" | `components-card--titles-large-text` | `textSize` arg; `lang="de"`, then `lang="en"`: a link card (`href`, `icon`, `[headingLevel]="2"`) „Leistungsverrechnung“ / "Service management", and a `collapsible` card (`iconSize="sm"`) „Direkte Zuordnung“ / "Direct allocation" |

Six demo grids scroll the page at 320 and 360 px already at 100 % text (14–296 px). Replace `repeat(N, 1fr)` by `repeat(auto-fit, minmax(min(100%, M), 1fr))`, M = 14rem for `CompactIcon`, `StatusBadgeSlot`, `Variants`, `WithBadge`, 10rem for `Clickable`, 20rem for `SectionCards`. Measured: page scroll 0 at 320 and 360 px, 0 elements move at 1024 and 1280 px (except `StatusBadgeSlot`, whose two columns become equal, 312 px each).

### 10.3 Verification

| D | How | Expected |
|---|---|---|
| all | `r1-proto.mjs` injected into the round-1 build, 1,404 stories at 360 px / 100 % (the final D-10 values and the toolbar child rule on the 692 stories with cards, toolbars, forms, lists, charts) | **0 stories move at 100 %**; at 200 % none gets worse, and labels broken inside a word go from 80 to 32 at 360 px, 112 to 77 at 320 px |
| D-8 | `layout-toolbar--default`, `--compact`, `--inside-card`, new story; 320 and 360 px, 200 %, Chromium and WebKit | page scroll 0 (was 91 / 51 / 0 at 360 px), no control past its toolbar (was 123 / 83 / 41 px) |
| D-9 | `page-card-large-text`, `field-large-text` at 200 % | `padding-inline` 24 px; 360 px: „Zur / Startseite“, 246 × 140; 320 px: „Eintragen“ on one line, 219 × 95. At 100 % and from 481 px as before |
| D-10 | `components-card--link-cards`, `--collapsible`, `--link-and-clickable`, new story; 320 and 360 px, 200 % | page scroll 0; every title ≥ 11 px inside the card; „Direkte Zuordnung“ ends left of the chevron. `--clickable-heading`: badge below as in D-7, title wider than there (the gap) |
| D-11 | `feedback-next-step-card--narrow-on-phone`, 360 px, 200 % | page scroll 0 (was 16), meta inside the card (was 48 px past) |
| shots | `--compare` with `baseline` (as §9) and with `r1-base` (the 90 button, split-button, alert and empty-state stories at 360 and 1280 px light, taken from the round-1 build) | only stories that set 200 % text differ, plus the six grids of §10.2 at 360 px (and `status-badge-slot` from 481 px) |
| specs | in `density.large-text.spec.ts`: the rules of D-8 to D-11, and for each trick term its value at a 16 px root (no limit, no margin) and at 32 px | green |
| changelog | D-8 to D-11 under *Fixed*, each with its measured value; the button hint names `hyphens: auto` beside the hook, and "wider than the column" reads "wider than its label room" | present |

## 11. Additions from review round 2: card head and stat trend (Q-1, Q-2; owner decision 2026-12-12 07:42)

**Condition of the owner:** nothing changes at 100 % text. **Solved without exception:** the rules sit behind a switch that can't be on below a 20 px root. 0 elements move in the 70 stories with a titled card or a stat trend at 320, 360, 768 and 1280 px (Chromium; 360 px also in WebKit, Firefox, `comfortable` and at 87.5 and 112.5 %).

### 11.1 Decisions

| D | Decision | Why |
|---|---|---|
| D-13 | **A switch for enlarged text.** In `styles/_density.scss` a registered private length `--_lc-text-enlarged` (inherits, initial `0px`), set **on `body`**: 1 px from a 20 px root (125 %, Chrome's "Large"), else 0. In `styles/_mixins.scss` a mixin `enlarged-text` = `@container style(--_lc-text-enlarged: 1px)`. | `flex-wrap` can't be turned off by a length, and always on it moves layouts at 100 % (round 1). A style query needs no size containment, so no intrinsic width changes. 20 px leaves apps with a 17 or 18 px root alone (iOS body text is 17). On `:root` WebKit resolves `rem` to 0 px here; on `body` all three engines agree. |
| D-14 | **Card head (Q-1)** at enlarged text, every width: icon, title column, action and chevron wrap inside the head; the badge wraps under the title. The title column asks for 8rem, about the longest word that never hyphenates (11 letters). Below 481 px the head's column gap stops at 16 px. | Title, badge and action each get a line when they don't fit, as `headerActionWrap` does today. The chevron keeps its place at the end of the title's line, or of the action's line if there is one (3.60 rule). |
| D-15 | **Stat trend (Q-2)** at enlarged text, every width: the change pill wraps under the value; value, pill and label stay within the tile, the label hyphenates. | One rule set for tiles inside and outside a card. |
| D-16 | Stories only: `flex-wrap: wrap` on the member row in `SectionCards` and `WithBadge`, `overflow-wrap: anywhere` on the last card's text in `HeaderActionWrap`. | Their own markup scrolls the page by 2–61 px at 200 %. 0 elements move at 100 % (320, 360, 481 px). |

**Every width, not only phones:** at 1280 px and 200 % text nine stories fail today as well (trend 115 px, badge 75 px past the card). AC-5 stands: insets keep their rem values from 481 px.
**Browsers:** style queries work from Chrome 111, Safari 18 and Firefox 151. Older ones ignore the block and keep the layout of §10. D-7 and D-10 therefore stay.

### 11.2 Rules

```scss
// _density.scss                                    // _mixins.scss
@property --_lc-text-enlarged {                     @mixin enlarged-text {
  syntax: '<length>'; inherits: true;                 @container style(--_lc-text-enlarged: 1px) { @content; }
  initial-value: 0px;                               }
}
body { --_lc-text-enlarged: clamp(0px, (1rem - 20px) * 1000 + 1px, 1px); }

// card.component.scss, at the end of the file
$gap: var(--_lc-card-head-gap);
@include mix.enlarged-text {
  .card__header { --_lc-card-head-gap: var(--lc-density-gap-md, var(--spacing-4)); flex-wrap: wrap; gap: var(--spacing-3) $gap; }
  .card__header-left { flex: 1000000 1 min-content; min-width: min(100%, 8rem); }
  .card__title-row { flex-wrap: wrap; }
  .card__title { flex: 1 1 min-content; min-width: 0; max-width: max-content; overflow-wrap: break-word; }
  .card__title > :is(.card__toggle, .card__link--button), .card__badge-slot { max-width: 100%; }
  .card__subtitle { overflow-wrap: break-word; }
  .card__header-action:not(:empty) { flex: 1 1 auto; flex-wrap: wrap; min-width: 0; max-width: 100%; }
  .card__header-action:empty { margin-inline-start: calc(-1 * #{$gap}); }        // an empty slot never takes a line
  .card-truncate-title .card__header-left { flex-basis: 0; }
  .card-truncate-title .card__title { flex: 1 1 0; min-width: min(100%, (1rem - 16px) * 6); }   // D-7 at every width
  // Chevron: room in the end margin of the item before it. `.card` adds the weight to win over the 3.60 rules.
  .card.card-collapsible .card__header-left:has(+ .card__header-action:empty) { min-width: min(100% - #{$gap} - 20px, 8rem); max-width: calc(100% - #{$gap} - 20px); margin-inline-end: calc(#{$gap} + 20px); }
  .card.card-collapsible .card__header-action { max-width: calc(100% - #{$gap} - 20px); margin-inline-end: calc(#{$gap} + 20px); }
  .card.card-collapsible .card__header-action:empty { margin-inline-end: 0; }
  .card.card-collapsible .card__chevron { margin-inline-start: calc(-1 * (#{$gap} + 20px)); }
  @media (max-width: 480.98px) { .card__header { --_lc-card-head-gap: min(var(--lc-density-gap-md, var(--spacing-4)), 16px); } }
}

// stat-trend.component.scss, at the end of the file
@include mix.enlarged-text {
  .lc-stat-trend { max-inline-size: 100%; }
  .lc-stat-trend__row { flex-wrap: wrap; row-gap: 0.25rem; }
  .lc-stat-trend__value, .lc-stat-trend__change { min-inline-size: 0; max-inline-size: 100%; overflow-wrap: break-word; }
  .lc-stat-trend__label { min-inline-size: 0; overflow-wrap: break-word; hyphens: auto; }
}
```

Sass, esbuild (minified) and Angular's style scoping keep the query and the `:has()` (checked). No input, slot or public hook. JSDoc: `headerActionWrap` "From 125 % text size every head wraps like this where its parts don't fit (3.60.1)."; `lc-stat-trend` class doc "From 125 % text size the change moves under the value where both don't fit (3.60.1)."

### 11.3 Layout at 360 px, 200 % text

```
[icon]                     [icon]                     [icon]                    REVENUE          $
Datenquelle                Direkte                    Verteilung nach …         $42,350
(• Veraltet)               Zuordnung           ^      7 Regeln                  (↑ +12.5%)
Zuletzt vor 3 Tagen …      4 Regeln                   [+]                 ^     ~sparkline~
```

Row gaps: 24 px between the head's lines (`--spacing-3`), 16 px title to badge, 8 px value to pill; all follow the text. DOM order = visual order = focus order. The toggle's hit area still covers the whole head, the action stays above it. No colour, motion or ARIA change; logical properties only (RTL).
**Known limits:** a value wider than its tile breaks between two digits (last resort, nothing is lost): „1.482.350 €“ at 360 px. Consumers use a compact value („1,48 Mio. €“). At 320 px in `comfortable` a collapsible title column is 170 px, so „Zuordnung“ breaks once.

### 11.4 Stories

Both as in §8: `fullscreen`, `textSize` arg, `lang="de"` block, then `lang="en"`, page padding 16 px, cards `outlined` with default padding.

| Export / name | Expected ID | Content per language |
|---|---|---|
| `HeadsLargeText` "Card Heads at 200 % Text (phone)" | `components-card--heads-large-text` | (1) icon `database` `sm` `subtle`, „Datenquelle“, `[card-badge]` `lc-badge` warning, dot, rounded „Veraltet“, subtitle „Zuletzt vor 3 Tagen abgeglichen“ / "Data source", "Out of date", "Last synced 3 days ago" · (2) „Mitglieder“, `badge="12"`, subtitle „Personen mit Zugriff“, `[card-header-action]` `primary sm` with `<lc-icon slot="icon-before" name="plus" size="xs" [decorative]="true" />` „Einladen“ *(corrected in review round 3: this said `iconLeft="plus"`, an input `lc-button` doesn't have)* / "Members", "People with access", "Invite" · (3) `collapsible`, icon `file-text` `sm`, „Kostenstellen“, subtitle „7 Regeln“, icon-only `ghost` action „Regel hinzufügen“ / "Cost centres", "7 rules", "Add rule". Each with one line of body text |
| `LargeText` "KPI Cards at 200 % Text (phone)" | `charts-stat-trend--large-text` | two tiles in cards, with icon and sparkline: „Umsatz“ „482.350&nbsp;€“ „+12,5&nbsp;%“ · „Auftragseingang“ „48,2&nbsp;Mio.&nbsp;€“ „+3,1&nbsp;% zum Vormonat“, `sentiment="positive"` / "Revenue" "$482,350" "+12.5%" · "Order intake" "$48.2m" "+3.1% on last month" |

The text of *Card Titles at 200 % Text* changes: a title with an icon now gets its own line, so „Zuordnung“ and "management" stay whole at 360 px.

### 11.5 Verification

Script (real build, no `PROTO`): `CASES='360:200:,320:200:,320:200:comfortable,320:200:compact,481:200:,1280:200:' [BROWSER=webkit|firefox] node tmp/story-shots/084/q12.mjs tmp/084/q/b-0.jsonl 0/1 "$(cat tmp/084/q/filter.txt)"`, then `node tmp/story-shots/084/q-sum.mjs b`. It lists every head part or trend past its box and every overlap in a head.

| D | How | Expected (stories that fail today → then) |
|---|---|---|
| D-14, D-15 | script, Chromium | 360 px 19 → 0, 320 px 26 → 0, `comfortable` 31 → 0, `compact` 25 → 0, 481 px 15 → 0, 1280 px 9 → 0 |
| same | WebKit and Firefox, 360 px and 320 px `comfortable` | 18 / 32 → 0 and 19 / 31 → 0 |
| D-14 | `components-card--collapsible`, `--header-action-wrap`, 360 px | chevron x 242–262 of 262 on the title's line (cards 1, 2), on the action's line (card 3); „Feldgruppen“ 226–246 of 246 on the search's line |
| D-7 | `--clickable-heading`, 360 px | title on its own line under the icon, 176 px (cosy) / 160 (`comfortable`), badge beside it |
| D-16 | page scroll of the three stories, 320 and 360 px, 200 % | 0 (was up to 61) |
| **100 % text** | `story-shots.mjs --compare=tmp/story-shots/084/r2-base` (70 stories, 360 and 1280 px, both themes, taken from the round-2 build; arguments in `args-q-0.txt`, `args-q-1.txt`) | **0 of 280 differ** except `components-card--titles-large-text` at 360 and 1280 px (sets 200 % itself) |
| specs | `density.large-text.spec.ts`: the switch at a 10, 16, 18, 20 and 32 px root is 0, 0, 0, 1, 1 px and is declared on `body`; card and stat-trend keep every new rule inside the query. `card.header-wrap.spec.ts`, test "only a collapsible wrapping head gets the margins": read the CSS before `@container style(` (the test guards the 100 % layout, which stays) | green |
| compat | extend the AC-10 row: `@property --_lc-text-enlarged` and the `body` rule in the app's CSS, `@container style(--_lc-text-enlarged: 1px)` in the card's CSS | found |
| changelog | *Fixed*: card head and `lc-stat-trend`, with measured values. *Compatibility*: only from a 20 px root; browser versions of 11.1; an app whose own root is 20 px or more gets the wrapping at its normal size | present |

## 12. Additions from review round 3: story markup that does nothing (F-10 to F-13)

**Stories and one docs page only; no component file changes.** The owner's condition (nothing moves at 100 % text) was asked and answered for the component fixes Q-1 and Q-2, and it holds for them. The stories below **do** change at 100 % text, because their icons and borders show for the first time. Assumption of this review, to be named in `release.md`: a consumer's page doesn't change, so this needs no owner question.

**Why in this version:** the MCP serves each story's template as a code snippet, so consumers copy markup that does nothing. Scan of the static attributes of 3,186 `lc-*` elements in stories, docs and JSDoc against the built type declarations: 9 attributes that are no input (all on `lc-button`) and 15 values that the input's type doesn't have.

### 12.1 Decisions

| D | Where | Change |
|---|---|---|
| D-17 | `card.stories.ts`: `WithHeaderAction` (3), `SectionCards` (2) | `iconLeft="x"` → first child `<lc-icon slot="icon-before" name="x" size="xs" [decorative]="true" />` (`plus`, `pencil`, `trash`). In `WithHeaderAction` the project row gets `flex-wrap: wrap; gap: 8px 0` and its button group `flex-wrap: wrap`: each icon makes a button 24 px wider (32 at 200 %). Column gap 0, because at 360 px the row has 7 px to spare |
| D-18 | `tooltip.stories.ts`, 13 buttons in `Positions`, `WithDelay`, `OnIcons`, `LongContent`, `Description`; `empty-state.stories.ts` `ErrorState` | `variant="outlined"` → `"outline"` |
| | `OnIcons` (4) | `iconBefore="x"` → `<lc-icon slot="icon-before" name="x" size="sm" [decorative]="true" />` (`pencil`, `trash`, `share`, `arrow-down-tray`) and `ariaLabel` "Edit", "Delete", "Share", "Download": shorter than the tooltip, so the description doesn't repeat the name (as in `Toolbar`) |
| | `Positions` | `flex-wrap: wrap` on the row (page scroll 78 px at 360 px, 100 % text) |
| | `docs/typography.mdx` | `<lc-typography variant="body">` → `"body1"` |
| D-19 | body text of `HeadsLargeText` and `TitlesLargeText` (`fullHeadCards`, `longTitleCards`) | `font-size: 14px` → `var(--font-size-sm)` (14 px at 100 %); `longTitleCards` also `hyphens: auto; overflow-wrap: break-word` („Leistungsverrechnung“ would end 37 px past the padding edge at 320 px `comfortable`) |

Changelog, *Fixed*, one docs line: the card, tooltip and empty-state stories (and the snippets the MCP serves from them) used `iconLeft`, `iconBefore` and `variant="outlined"`, which `lc-button` doesn't have; icons go into `slot="icon-before"` or `"icon-after"`, the bordered button is `variant="outline"`.

### 12.2 Verification

| How | Expected |
|---|---|
| `node tmp/story-shots/084/story-attrs.mjs $PWD/libs/angular-ui-kit/src/ $PWD/dist/libs/angular-ui-kit` | no `lc-button` row (what stays: `…` placeholders and `i18n-closeAriaLabel`) |
| `node tmp/story-shots/084/story-values.mjs $PWD` | no row, only the `selectors` line |
| `--with-header-action`, prototype values | 100 %: 360 px "New project" x 188, "Edit" 166 on the text's line; 320 px "Edit" and "Delete" under the text; 1280 px "Edit" 438. 200 %, 320 and 360 px, `cosy` and `comfortable`: page scroll 0, nothing past the padding edge |
| `--section-cards` | 100 %: 360 px "Invite" x 232, "New project" 188; 200 %: page scroll 0 |
| `--on-icons` | four 30 × 30 px buttons with border and icon; axe 0 (today `button-name` × 4); `--positions` at 360 px page scroll 0 |
| `--titles-large-text`, `--heads-large-text`, 320 and 360 px, `comfortable` | body text 28 px, page scroll 0, inside the padding edge |
| Shots against `tmp/story-shots/084/r3-after` (280) and `r3-base` (76: all tooltip and empty-state stories, 360 and 1280 px, both themes, taken in this review) | only these differ: `--with-header-action`, `--section-cards`, `--titles-large-text`, the five tooltip stories of D-18 and `--error-state` (`full-height-nav`: known raster noise) |

## 13. Additions from review round 4: empty state at large text (F-14 to F-16)

Last addition. One component rule set (`lc-empty-state`) and five demo rows. The owner's condition from 2026-12-12 07:42 holds: at 100 % text nothing changes except where a word ran out of the component.

### 13.1 Decisions

| D | Where | Change | Why |
|---|---|---|---|
| D-20 | `empty-state.component.scss`, `&__heading` and `&__message` | `width: 100%; overflow-wrap: break-word` | Both are centred flex items, so their width never drops below the longest word. `width: 100%` gives the line the component's width; the text stays centred by `text-align`, and the 32rem cap of `messageSize="md"` stays as it is. No `max-width: min(100%, 32rem)`: a percentage drops the cap from the intrinsic width, so a grid `auto` column around the state page grows from 512 to 643 px at 100 % text (measured; with `width: 100%` it stays 512) |
| | same file, at the end (in place of the empty `// ── Dark mode` comment) | `@include mix.enlarged-text { .empty-state__heading { hyphens: auto; hyphenate-limit-chars: 12 4 3; } }`, with `@use '../../styles/mixins' as mix;` at the top | The card title's rule. Only at enlarged text, because `hyphens` moves line breaks at 100 % |
| | the message gets **no** `hyphens` | | All three engines hyphenate inside an e-mail address (WebKit and Firefox: „zugriffs-berechtigun-gen@beispielfir-ma.example“), and a message often names one. A false hyphen makes the address wrong; a break without one doesn't (as D-11) |
| D-21 | `tooltip.stories.ts`: `WithDelay`, `OnIcons`, `Toolbar`, `Language` | `flex-wrap: wrap` on the row that holds the buttons | Page scroll at 200 % text (and 18 px at 320 px, 100 %, in `WithDelay`). `WithDelay` at 360 px: "No delay" on one line, "800ms" on the second |
| | `empty-state.stories.ts` `Sizes` | `grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr))` | 39 px page scroll at 320 px, 100 % text; three squeezed columns at 360 px |

**New story** `feedback-empty-state--state-page-large-text`, name "State Page at 200 % Text (phone)", built like *KPI Cards at 200 % Text* (`textSize` arg, `[attr.data-lc-story-text]`, `layout: 'fullscreen'`), but with `padding: 1rem`, the column of `--state-page` (change note, review round 5: the padding was missing here), German, then English, each `iconTone="primary" messageSize="md" icon="user-x"` with the `lg` outline button of `StatePage`:

| `lang` | `heading` | `message` | Button |
|---|---|---|---|
| `de` | Zugriffsberechtigungsverwaltung | Schreib an zugriffsberechtigungen@beispielfirma.example, wenn dir eine Rolle fehlt. | Abmelden |
| `en` | Access rights administration | Write to access-administration@example-company.example if you need a role. | Sign out |

**Specs:** D-20 in `density.large-text.spec.ts` (base rules, enlarged rule, no `hyphens` on the message). Its test "only the card and the stat trend read the switch" gets `empty-state/empty-state.component.scss` as a third reader, with the reason in the comment. `empty-state.tone.spec.ts` stays unchanged.
**Docs:** class doc of `EmptyStateComponent`: "A word wider than the component breaks inside it; from 125 % text size a long heading hyphenates in the page's `lang` (3.60.1)." No new input, slot or hook.

Changelog, *Fixed*: **`lc-empty-state`** (WCAG 1.4.4): a word wider than the component breaks inside it, and from 125 % text size a long heading hyphenates in the page's `lang`. At 200 % text on a 360 px phone „Zugriffsberechtigungsverwaltung“ ended 155 px past it and scrolled the page by 123 px; an e-mail address in the message ended 175 px past it. The address breaks without a hyphen. The opening sentence of the entry names empty states too. *Compatibility*: at 100 % text only a word that ran out before moves (that heading at 320 px: 10 px).

### 13.2 Verification

Prototype values, Chromium (D-20 also WebKit; `--state-page` with an address also Firefox), jobs `tmp/084/r4-review/j3…j10.mjs`, run with `tmp/story-shots/084/page.mjs`.

| How | Expected |
|---|---|
| new story, 320 and 360 px, 200 % | page scroll 0 (today's CSS: 166 and 146); no ink past the component; lines heading / message: `de` 3 / 5 at both widths, `en` 3 / 5 at 320 and 2 / 5 at 360 px; no hyphen added to an address |
| `--state-page`, 320 and 360 px, 200 % | page scroll 0 (143 and 123), heading 3 lines |
| `--state-page`, 100 % | 360 and 1280 px unchanged; 320 px: the heading takes 2 lines (it ended 10 px past the component) |
| `--sizes` | 320 and 360 px: one column, 254 and 294 px wide inside, page scroll 0; 1280 px unchanged: x 33, 457, 881, 366 px wide |
| `--with-delay` | page scroll 0 at 320 and 360 px, 100 and 200 %; 360 px, 100 %: "No delay" 100 × 42 px, "800ms" at x 56, y 114; 1280 px unchanged |
| `--on-icons`, `--toolbar`, `--language` | 100 %: unchanged at 320, 360 and 1280 px; 200 %: page scroll 0 at 320 and 360 px (28; 177 and 137; 40) |
| axe, 360 px, both themes | 0 in the new story and the five changed ones |
| Shots against `tmp/story-shots/084/r4-after` (280) and `r4-base` (80: the 76 of §12.2 and `layout-app-shell--state-page-aligned`, taken in this review), 360 and 1280 px, both themes | only these may differ: `--with-delay` and `--sizes` at 360 px; border pixels of `lc-empty-state` stories by 1 of 255 levels; `full-height-nav` (known noise) |
