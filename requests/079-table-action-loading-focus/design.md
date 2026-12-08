# Design 079: lc-table row action loading state and focus method

- **Status:** ready
- **Spec:** [spec.md](spec.md) — AC-1 … AC-16

## 1. Approach

Extend `lc-table`; `lc-button` stays untouched. The busy state is `lc-button`'s own `loading` (3.17: spinner, 50 %, `aria-disabled`/`aria-busy`, keeps focus, swallows click/Enter/Space), passed through like `disabled`/`ariaLabel` (functions of `(row, rowIndex)`). The focus method mirrors `lc-list.focusItem` (3.34): `afterNextRender` with the component injector, a second call replaces a pending one, silent no-op on any miss.

**Measured need for one table rule (AC-5).** `lc-button` puts its spinner *before* the default content, and the table projects icon and label as default content (not `slot="icon-before"`), so today a loading action grows (prototype on the 3.57 build, `tmp/079/proto2.log`, same at 360 and 1280 px):

| Action (label „Hochladen“) | xs | sm | lg |
|---|---|---|---|
| icon + label: rest → `lc-button` loading as is | 109.31 → 129.31 | 126.52 → 148.52 | 168.66 → 194.66 |
| label only | 81.31 → 101.31 | 98.52 → 120.52 | 140.66 → 166.66 |
| icon-only (fixed box) | 20 → 20, spinner + icon squeezed into the box | 30 → 30, same | 45.59 → 45.59, same |
| **this design** (spinner centred over the hidden content) | **109.31 / 81.31 / 20** | **126.52 / 98.52 / 30** | **168.66 / 140.66 / 45.59** |

Heights unchanged in every case; spinner centre offset ≤ 0.01 px. So: while loading, the action's content (icon + label) keeps its box but is hidden, and `lc-button`'s spinner sits centred over it. One rule for all three shapes; colours, opacity, ring and forced-colours look stay `lc-button`'s. This also matches the requester's wording ("shows the kit spinner … keeps its width … when `loading` ends the label returns"). No new token, no new CSS hook.

**Pre-existing defect folded in (D-1, needs the owner's nod via the dispatcher).** In tree mode (`role="treegrid"`), `onRowKeydown` only skips keys from an `INPUT`. Enter on any nested button (a row action, the group chevron) bubbles to the row: it emits `rowClick` and calls `preventDefault()`, which cancels the button's own click. Measured on `data-display-table--footer-row` (3.57): focused „Herkunft von Demo Netz“, synthetic Enter keydown → `defaultPrevented: true` (the row's Enter branch ran). So today Enter on a tree-row action emits `rowClick` instead of `actionClick`, and AC-3 ("Enter on a loading action emits no `rowClick`") cannot hold in tree mode. Fix K-1 (§6) is part of this design because AC-3 and AC-7 cover tree mode.

## 2. Public API

| Kind | Name | Type | Default | Description (JSDoc) |
|---|---|---|---|---|
| field | `TableAction.loading` | `boolean \| ((row: Record<string, unknown>, rowIndex: number) => boolean)` | `false` | Busy state of this action's button (3.58, finance-intelligence quellen row 1): `true`, or a function of the row like `disabled`. The button shows the kit spinner in place of its icon and label and keeps its width; it stays in the Tab order with `aria-disabled="true"` and `aria-busy="true"` (a focused button keeps the focus, also when a dialog returns it) and ignores click, Enter and Space: no `actionClick`, no `rowClick`. Its name stays `ariaLabel`. The table announces nothing; announce the run in your own live region. A function that reads signals updates by itself; set `idKey` so a row keeps its button (and the focus) when `data` gets new objects. `hidden` wins over it; if `disabled` is true too, the native `disabled` wins and the button leaves the Tab order. `@default false` |
| method | `focusAction(rowId: string, actionKey: string): void` | — | — | Moves the focus to the button of the action `actionKey` in the row whose `idKey` value is `rowId` (compared as text, like selection), after the next render (3.58), e.g. when the dialog that action opened closes (WCAG 2.4.3). Flat and tree mode, for a row that is rendered now (current page, passes the filters, not inside a collapsed group); it never changes the page, a filter or an expanded state. A loading action is focused. Does nothing, and doesn't throw, without `idKey`, for an empty or unknown `rowId`, a row that isn't rendered, an unknown action key, an action hidden in that row or natively disabled, or when the table is destroyed first. A second call before that render replaces the first. `@param rowId` The row's `idKey` value. `@param actionKey` The `TableAction.key`. |
| class JSDoc | feature list | — | — | Add: "- 3.58: `TableAction.loading` (spinner, keeps width and focus, no events) and `focusAction(rowId, actionKey)`". |

No output, slot, CSS hook or exported type is added; `ActionClickEvent` unchanged. Precedence per row and action: `hidden` → not rendered; `disabled` → native disabled (loading ignored by `lc-button`); `loading` → busy; else as today.

**Default rendering unchanged:** `[loading]` is bound to `false` for every action without the field, and `lc-button` already renders `aria-busy="false"`/`aria-disabled="false"` today, so its DOM is identical. The content wrapper (§3) exists only in the loading branch. Pinned by AC-14 (markup snapshot of a table without `loading` before/after, all existing specs, 216 baseline shots).

## 3. Anatomy and layout

DOM of a loading action (only the loading branch differs from today):

```
<lc-button [loading]="true" …>                       ← table template, as today plus [loading]
  <button class="btn btn-ghost btn-xs btn-loading" aria-disabled="true" aria-busy="true" aria-label="Hochladen: Plan">
    <span class="loading-spinner"></span>            ← lc-button's own; table CSS centres it absolutely
    <span class="lc-table__action-content">          ← NEW, projected only while loading
      <lc-icon name="upload" size="sm" decorative/> Hochladen
    </span>
  </button>
</lc-button>
```

Table SCSS (3 rules, no hook, no token):

| Selector (in `table.component.scss`) | Declarations | Why |
|---|---|---|
| `.lc-table__actions ::ng-deep .btn.btn-loading` | `position: relative` | containing block for the spinner |
| `.lc-table__actions ::ng-deep .btn.btn-loading > .loading-spinner` | `position: absolute; inset: 0; margin: auto` | spinner (1em: 12 / 14 / 18 px for xs / sm / lg) centred, out of flow; RTL-neutral |
| `.lc-table__action-content` | `display: inline-flex; align-items: center; gap: inherit; visibility: hidden` | keeps exactly the box icon + gap + label had as `.btn` flex items (`gap: inherit` = the button's `--spacing-2`) |

### 360 px — story `row-action-loading` (DE), canvas 328 px

```
┌ Quellen ─────────────────────────────────────────────┐  cell padding 16 | 16
│ QUELLE        STATUS          AKTIONEN (end)         │  est. 89.5 + 74 + 141.3 = 305 ≤ 328
│ Plan          Läuft           [  ◌  ]  109.31 × 30    │  ← loading: spinner 12 px centred, 50 %
│ Ist           Bereit          [⇪ Hochladen] 109.31×30 │
│ Prognose      Bereit          [⇪ Hochladen] 109.31×30 │
└──────────────────────────────────────────────────────┘
 8 px
[Ladelauf beenden] [Fokus auf „Hochladen“ (Plan)]   sm buttons, flex-wrap, gap 8
Ladelauf für Plan läuft.        ← <p role="status">, 14 px, --color-text-secondary
```

### From 1024 px (1280 identical, the table is 100 % wide)

```
│ QUELLE ………………………… STATUS ………………………… AKTIONEN │  actionsAlign="end": buttons at the right edge,
│ Plan                 Läuft                [  ◌  ]  │  Plan's button right edge = Ist's right edge
```

| Element | Size | Type | Token |
|---|---|---|---|
| action button xs (icon + label) | 109.31 × 30, padding 4 / 8 | 12 px semibold | `--spacing-1/2`, `--font-size-xs` |
| spinner | 1em (12 / 14 / 18 px), 2 px ring | — | `currentColor` (lc-button) |
| content gap | 8 px | — | inherited `--spacing-2` |

## 4. States

| State | Look / behaviour |
|---|---|
| default | as today |
| hover / active | `lc-button` suppresses both on `.btn-loading`; row hover tint (if `hoverable`) unchanged |
| focus-visible | `lc-button`'s loading ring: `--color-text-primary` outline at the button's 50 %: **3.39:1** light (17,24,39 over #fff), **4.85:1** dark (241,246,248 over 16,28,38) |
| loading | spinner centred, content hidden, width/height as at rest (§1 table), cursor `not-allowed`, 50 % |
| loading → rest | spinner removed, content back in the same box; the `<button>` node is the same, so focus stays (AC-4) |
| loading + disabled | `lc-button` 3.17: native `disabled` wins (out of the Tab order, no events); it still renders the spinner and `.btn-loading`, so the table rules keep the width here too |
| hidden | not rendered; `focusAction` no-op |
| empty / error | n/a (no data → no actions) |
| overflow | long labels: the hidden content keeps the box, so a wrapped label keeps its height; many loading rows: each is independent; icon-only: fixed box, spinner centred (fixes today's squeeze) |

## 5. Theming

| Element | Light | Dark | Contrast (computed, WCAG) |
|---|---|---|---|
| ghost action ink at rest | rgb(75,85,99) on #fff | rgb(196,210,217) on rgb(16,28,38) | 7.56 / 11.16 |
| spinner (ink at 50 %) | composite on #fff | composite on rgb(16,28,38) | 2.34 / 3.75 — inactive control (aria-disabled), exempt under 1.4.11; identical to `lc-button` loading |
| focus ring while loading | text-primary at 50 % | text-primary at 50 % | 3.39 / 4.85 ≥ 3:1 |

No new tokens or colours (AC-10). Measured in `tmp/079/contrast.log`, `tmp/079/ring.log`.

## 6. Accessibility

- **Semantics:** the `<button>` keeps its role and name (`ariaLabel`, e.g. „Hochladen: Plan“); `aria-busy="true"`, `aria-disabled="true"`, no native `disabled`, `tabindex` not set (AC-2, AC-12). The hidden content is `visibility: hidden`, so the name is only the `aria-label`.
- **Keyboard:** flat tables already leave nested keys to the control. **K-1 (fixes D-1):** in tree mode `onRowKeydown` returns early for Enter and Space whose `event.target` is not the row itself (`target !== currentTarget`), so a nested button (action or chevron) handles them; Arrow/Home/End from a nested control keep moving between rows as today. Then Enter on a loading action emits nothing (lc-button swallows it), Enter on an enabled action emits `actionClick` (today: `rowClick`), Enter on a chevron toggles the group.
- **Focus:** toggling `loading` never moves focus (same `<button>` node). `focusAction` per §2; it targets `<button>` inside the n-th visible action's `lc-button` of the rendered row (index among the actions not `hidden` for that row, in `actions()` order); skip when `button.disabled`. No data attribute is added (AC-14).
- **Targets:** unchanged sizes (xs 30 px high; `size: 'lg'` for touch, 3.37).
- **forced-colors:** `lc-button`'s rule (GrayText, Highlight ring when focused) — no table rule (AC-13).
- **reduced motion:** the global `_utilities.scss` rule stops the spin after one 0.01 ms turn — no table rule.
- **Announcements:** none by the table; the story shows a consumer `role="status"`.

## 7. Texts

No built-in text is added. Story texts:

| Where | EN | DE |
|---|---|---|
| action label / name | Upload / `Upload: Plan` | Hochladen / `Hochladen: Plan` |
| icon-only action (story 2) | Refresh / `Refresh: Plan` | — |
| story controls | — | „Ladelauf beenden“ / „Ladelauf starten“, „Fokus auf „Hochladen“ (Plan)“ |
| status line | — | „Ladelauf für Plan läuft.“ / „Ladelauf für Plan beendet.“ |

## 8. Stories

| Story (export) | Expected ID | Args / setup | Shows |
|---|---|---|---|
| `RowActionLoading` ('Row Action Loading') | `data-display-table--row-action-loading` | `lang="de"`, caption „Quellen“, `idKey="id"`, columns Quelle (`name`), Status (`status`); rows `{id:'plan',name:'Plan',status:'Läuft'}`, `{id:'ist',…,'Bereit'}`, `{id:'prognose',name:'Prognose',…,'Bereit'}`; action `{key:'upload',label:'Hochladen',icon:'upload',ariaLabel:(r)=>'Hochladen: '+r.name, loading:(r)=>busy().has(r.id)}` with `busy` a signal starting `{'plan'}`; `actionsLabel="Aktionen"`, `actionsAlign="end"`; `args: { actionClick: fn() }`. Below: sm secondary button toggling Plan's run, sm outline button calling `table.focusAction('plan','upload')`, `<p role="status">`. | AC-1…5, 10, 11 (DE), 12; description: loading = lc-button loading, keeps width/focus, no events, consumer announces, `idKey` for focus. |
| `RowActionLoadingIconOnly` ('Row Action Loading Icon Only') | `data-display-table--row-action-loading-icon-only` | `lang="en"`, caption „Sources“, `idKey="id"`, columns Source, Status (Running/Ready); rows Plan, Actuals, Forecast; actions `{key:'upload',label:'Upload',loading:(r)=>r.id==='plan'}` (label only) and `{key:'refresh',icon:'arrow-path',tooltip:'Refresh',ariaLabel:(r)=>'Refresh: '+r.name,loading:(r)=>r.id==='plan'}` | AC-5 label-only and icon-only, AC-11 (EN) |

## 9. Verification

| AC | How | Expected value |
|---|---|---|
| AC-1 | unit: two rows, `loading: (r) => r.id === 'a'`; and `loading: true` | row a's `lc-button` input `loading` true, row b and other actions false |
| AC-2 | unit: attributes + `tabIndex`; axe on both stories, 360/1280, light/dark | `aria-disabled="true"`, `aria-busy="true"`, `disabled` false, `tabIndex` 0, `.loading-spinner` present; axe 0 |
| AC-3 | unit: click, Enter, Space on the loading button — flat, flat `clickable`, tree (needs K-1) | `actionClick` and `rowClick` not emitted; plus K-1: tree Enter on an enabled action emits `actionClick` only |
| AC-4 | unit: focus button, toggle `loading` true → false via signal | `document.activeElement` same node throughout; label text present after |
| AC-5 | story measure 360 + 1280: Plan vs Ist button rect; story 2 Plan vs Actuals | widths equal ±0.5 (xs icon+label 109.31, label-only „Upload“ = Actuals', icon-only 20); heights equal; spinner centre offset ≤ 0.5 |
| AC-6 | unit: `loading` + `disabled` | `button.disabled` true, `aria-busy="true"`, `focus()` does not take it, `focusAction` no-op |
| AC-7 | unit: call before first render; with `idKey`; page 2 after paging; tree child of an expanded group; two calls → second wins | `activeElement` = that action's `<button>` |
| AC-8 | unit: each miss in §2 + after `fixture.destroy()` | no throw, focus unchanged; loading target is focused |
| AC-9 | `npm run test:tools` | passes; manifest shows `focusAction` JSDoc |
| AC-10 | story-shots both stories, 360/1024/1280, light/dark; Read ≤ 12 | spinner ink = button `color`, opacity 0.5; ring 3.39 / 4.85 |
| AC-11 | measure at 360 | page `scrollWidth` = `clientWidth` (360); story 1 wrapper `scrollWidth` ≤ `clientWidth` (est. 305 ≤ 328) |
| AC-12 | unit + story description | name = row's `ariaLabel`; no live region in the table |
| AC-13 | `--forced-colors` run of story 1; reduced-motion probe | spinner `color` GrayText; animation stops |
| AC-14 | full suite; `story-shots --compare=tmp/story-shots/079/baseline` (36 stories × 6 = 216 shots, 3.57 build) | 0 diffs except known-unstable (full-featured/filtering/pagination ≥ 1024); markup snapshot equal |
| AC-15 | compat: a probe table with `loading: true` on one row; `EXPECT_IN_HTML` regex on a `<button` with `aria-busy="true"` inside `lc-table__actions` | match in prerendered HTML |
| AC-16 | `check-angular-majors.mjs` | 21 and 22 pass |
