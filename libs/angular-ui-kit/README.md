# @lifecorner/angular-ui-kit

Angular UI component library for the **LifeCorner Design System** — 111 accessible, themeable Angular standalone components (for apps on Angular 21 and 22) with signal-based inputs, OnPush change detection, light/dark themes, and a full density token system (`compact` / `cosy` / `comfortable`).

## Resources

| | |
|---|---|
| 📖 **Live documentation & Storybook** | https://design.lifecorner.de |
| 🧪 **Demo app** | https://design.lifecorner.de/demo/ (a sample company's workspace built from the kit) |
| 🤖 **MCP server for AI agents** | https://design.lifecorner.de/mcp |
| 📦 **npm package** | https://www.npmjs.com/package/@lifecorner/angular-ui-kit |
| 🐙 **Source code** | https://github.com/getlifecorner/lc-design-system |

> **Renamed in 3.3.0.** Up to 3.2.x this package was `@life-cockpit/angular-ui-kit` (now deprecated). Replace the import and `@use` paths with `@lifecorner/angular-ui-kit`; the `lc-` selectors, `LC_*` tokens and the API stay the same. Since 3.64 the docs site and the MCP endpoint are on `design.lifecorner.de`.

## Installation

```bash
npm install @lifecorner/angular-ui-kit
```

### Peer Dependencies

Make sure these are installed in your project:

```bash
npm install @angular/cdk @angular/common @angular/core @angular/forms @angular/platform-browser @angular/router rxjs
```

## Setup

Import the global styles in your `styles.scss`:

```scss
@use '@lifecorner/angular-ui-kit/styles';
```

Every built-in text is an input (English or German defaults), and components that
format dates take a `locale` — see **Internationalization** in the docs.

## Usage

Import components from their secondary entries, `@lifecorner/angular-ui-kit/<entry>`
(the component's folder name):

```typescript
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';

@Component({
  standalone: true,
  imports: [ButtonComponent, CardComponent],
  template: `
    <lc-card>
      <lc-button variant="primary">Click me</lc-button>
    </lc-card>
  `,
})
export class MyComponent {}
```

Since 3.5 every component (or small group, such as `app-shell` with `lc-app-page`)
is its own entry, so an app bundles only what it imports and lazy routes take kit
parts with them. `@lifecorner/angular-ui-kit` keeps working unchanged and
re-exports every entry. `mermaid` is needed only by the `markdown`, `chat` and
`document-viewer` entries and the primary entry. With a Trusted Types CSP, add
`lc-icon` to `trusted-types`. See **Installation** in the docs for the entry table
and the CSP notes.

## Components

### General

| Component | Selector | Description |
|-----------|----------|-------------|
| Accordion | `lc-accordion` | Expandable/collapsible panels with optional rich header template (`lcAccordionHeader`) and lazy/deferred body (`lcAccordionContent` + `[lazy]`/`[destroyOnClose]`) |
| Button | `lc-button` | Primary, secondary, and text buttons; `shortLabel` (a shorter visible label below 768 px, the name stays the full label) and `variant="inverse-ghost"` (a text link on dark bands) since 3.56; `fullWidth="mobile"` (full width below 481 px) and the flush-link height hook `--lc-btn-flush-min-height` since 3.60 |
| Button link | `a[lcButton]` | `lc-button` look on a native `<a href>` — native attributes pass through, works without JavaScript; `shortLabel` and `inverse-ghost` as on `lc-button` (since 3.56), `fullWidth="mobile"` (since 3.60) |
| Disclosure | `lc-disclosure`, `lc-disclosure-group` | A question and its answer on a native `<details>` / `<summary>`: opens and closes without JavaScript (click, Enter, Space; prerendered HTML too), the question as a heading inside the summary, `open` for the initial state, the look of `lc-accordion`; the group draws one frame with dividers, items stay independent, e.g. a website FAQ (since 3.59) |
| Card | `lc-card` | Content container with elevation; optional leading brand-tile header icon (`[icon]` / `[iconVariant]`); `focusTitle()` also focuses an untitled card that is the button (since 3.60) |
| Character | `lc-character` | Edu, the LifeCorner character, in 16 still poses with light and dark drawings (since 3.55: `looks-ahead`, `peeks-around-corner`); decorative by default, sized by CSS (`--lc-character-size`), prerenders as `<img>`. The files are in `src/assets/character/` (`@lifecorner/angular-ui-kit/assets/character/<pose>-<light\|dark>.svg`), the SVG strings in `@lifecorner/angular-ui-kit/character-svg`; `.lc-horizon__figure` puts him on the horizon line |
| Chat | `lc-chat` | Conversational UI with streaming, custom message templates |
| Icon | `lc-icon` | Tabler SVG icons; fail-loud on unknown names (dev warning + visible placeholder, optional `[strict]` throw); exports `ICON_NAMES` / `isValidIconName` / `ICON_ALIASES` (+ `icon-names.json`) for static checking; tree-shakable glyphs: `provideLcIcons([ICON_HOME, …])` with the constants of `@lifecorner/angular-ui-kit/icons` |
| Logo | `lc-logo` | LifeCorner logo: Edu, the emblem, and the LifeCorner lockup, with dark and small drawings |
| Markdown | `lc-markdown` | GFM renderer (tables with alignment, task lists, autolinks, code/mermaid) with in-place change highlighting |
| Note | `lc-note` | An example note: title, detail and an optional example chip on a card with a large shadow; a plain block for a `ul`, a white card in `lc-hero` in both themes (since 3.55) |
| Menu | `lc-menu` | Dropdown menu |
| Split button | `lc-split-button` | A face that runs the default action and a menu caret (`lc-menu`) in one outline; two real buttons, `aria-haspopup="menu"`, primary/secondary/outline, sm/md/lg (since 3.44) |
| Typography | `lc-typography` | Text with preset styles |

### Form

| Component | Selector | Description |
|-----------|----------|-------------|
| Assignment | `lc-assignment` | Assigns the items of a pool to named slots, such as the columns of a file to the fields of a form: by dragging, by tapping, by keyboard or with a select per slot; one item per slot, samples, search, blocked slots, errors per slot (since 3.65) |
| Checkbox | `lc-checkbox` | Checkbox input |
| Checkbox Group | `lc-checkbox-group` | `<fieldset>` with a legend, one help text and one error around `lc-checkbox`es; `size` for all, 44 px `lg` rows; the checked values as an array via `[(value)]` or a form control (since 3.41) |
| Combobox | `lc-combobox` | Async autocomplete with single/multiple selection |
| Copy Field | `lc-copy-field` | A value to copy (link, token, command): wraps, 48.5 px copy button, one polite announcement |
| Datepicker | `lc-datepicker` | Date selection |
| Email Input | `lc-email-input` | Email-specific input |
| Input | `lc-input` | Text input field |
| Password Input | `lc-password-input` | Password input with toggle |
| Provider Button | `lc-provider-button` | "Sign in with Google" drawn to Google's branding guidelines (light, dark, neutral; no Google script) |
| Radio | `lc-radio` | Radio button |
| Radio Group | `lc-radio-group` | `<fieldset>` with a legend, one help text and one error around `lc-radio`s; `[(value)]` or a form control |
| Select | `lc-select` | Dropdown select; `ariaDescribedBy` adds your own description to the trigger (since 3.65) |
| Switch | `lc-switch` | Toggle switch; `labelPosition` puts the label on its side, also in RTL (fixed in 3.60) |
| Textarea | `lc-textarea` | Multi-line text input |
| Verification Code | `lc-verification-code-input` | OTP/code input |

### Layout

| Component | Selector | Description |
|-----------|----------|-------------|
| App Shell | `lc-app-shell` | The app frame, phone first, with the document scrolling: header, docked side navigation from 1024 px, bottom bar below, footer, optional horizon (`horizonPlacement="top"` puts it at the page's start from 1024 px, since 3.65) |
| Action Bar | `lc-action-bar` | The buttons of a long form or a detail page, fixed at the lower edge of the window, with one line that says what is still open; focused fields and toasts stay above it, and on a phone the buttons fill the row (since 4.0) |
| App Page | `lc-app-page` | A page in the shell: `<main>` at a reading width and an optional right column docked to the window's edge from 1280 px; `columns` lays its sections out side by side from 1024 px (since 3.65) |
| Container | `lc-container` | Page container with max-width |
| Drawer | `lc-drawer` | Slide-in side panel |
| Page Header | `lc-page-header` | Page title with overline, subtitle and actions; `title`, `title-compact` (since 3.65), `display` and `auth` sizes; `focusTitle()` (since 3.60) |
| Section | `lc-section` | Content section |
| Spacer | `lc-spacer` | Spacing utility |
| Stack | `lc-stack` | Flex layout utility |

### Navigation

| Component | Selector | Description |
|-----------|----------|-------------|
| Bottom Nav | `lc-bottom-nav` | Bottom navigation bar for phones and tablets (links, `aria-current`), docked or floating |
| Breadcrumbs | `lc-breadcrumbs` | Breadcrumb navigation |
| Command Palette | `lc-command-palette` | A search field over grouped results in a top-anchored dialog: keyboard across groups, async groups (loading, error with retry, empty), highlighted matches, an optional `mod+k` shortcut; shows what the app passes, fetches nothing (since 3.45) |
| Footer | `lc-footer` | Site or app footer with labelled link sections |
| Header | `lc-header` | App shell or public-site header: plain `homeHref`, labelled `navItems`, `[slot='end']`, translatable labels; below 480 px 44 px end-slot buttons and 8 px gaps, nav hooks `--lc-header-nav-gap` and `--lc-header-nav-link-padding-x` (since 3.56) |
| Pagination | `lc-pagination` | Page navigation |
| Sidenav | `lc-sidenav` | Side navigation; docked, drawer, or transparent with pill items; `itemSize="sm"` for 36 px rows with a mouse and a slot at the bottom, `[sidenav-bottom]` (since 3.65) |
| Sidenav Placeholder | `lc-sidenav-placeholder` | Inert skeleton with the docked sidenav's boxes, the `@placeholder` of a deferred `lc-sidenav` (no layout shift; phones never load the sidenav) |
| Tabs | `lc-tabs` | Tab navigation |

### Data Display

| Component | Selector | Description |
|-----------|----------|-------------|
| Area Map | `lc-area-map` | Status groups of areas (a badge and wrapping chips each) with CSS-only lines into one layer bar with a figure, title and line; quieter groups under a divider; for a hero's media slot, no JS, no inline style (since 3.40) |
| Avatar | `lc-avatar` | User avatar; six member colours and a ring |
| Avatar Group | `lc-avatar-group` | Stacked avatars, e.g. a project team's member row |
| Badge | `lc-badge` | Status badge |
| Chip | `lc-chip` | Tag/label chip; `wrap` for long labels, `emphasis` / `quiet` variants and an on-band palette in `lc-hero` (since 3.40) |
| Description List | `lc-description-list` | Key/value metadata (`<dl>`) with rows/stacked layout, optional dotted leaders and per-row emphasis/links; muted `termLines` under a term (since 3.60) |
| Device Frame Notes | `lc-device-frame-notes` | Notes on the edge of an `lc-device-frame`: beside it over the bezel (never the screen) where there is room, stacked below on a phone; CSS only (since 3.55, entry `device-frame`) |
| Device Frame | `lc-device-frame` | A phone bezel (since 3.39) or a laptop (since 3.40) around projected media (app screenshots): sizes, optional notch, a 3:1 rim in both themes, CSS hooks |
| Empty State | `lc-empty-state` | Placeholder for empty content |
| Field Group | `lc-field-group` | Grouped form fields |
| Filter Bar | `lc-filter-bar` | Filter controls |
| List | `lc-list` | List display; `reserveChevron` keeps the chevron's room on plain rows (since 3.60) |
| Log Viewer | `lc-log-viewer` | Streaming log/terminal viewer with virtualization |
| Metric Card | `lc-metric-card` | KPI/metric display |
| Money | `lc-money` | An amount in minor units: locale, ISO 4217 minor units, U+2212 minus, tabular figures, spoken text; `formatMoney()` for formatters (since 3.16) |
| Picture | `lc-picture` | Responsive image: `<picture>` with AVIF/WebP sources, light/dark variants without JS, `srcset`/`sizes`, required `alt`, `width` and `height` (since 3.39) |
| Pipeline | `lc-pipeline` | Status timeline of connected process nodes; per-node status (complete/current/pending/warning/error) with captions, horizontal/vertical |
| Skeleton | `lc-skeleton` | Loading placeholder |
| Spinner | `lc-spinner` | Loading indicator |
| Steps | `lc-steps` | A static numbered list (`ol`) with 48 px circles and dashed connectors, vertical below `--lc-steps-breakpoint` and horizontal from it without JavaScript; nothing interactive (since 3.55) |
| Month Grid | `lc-month-grid` | The twelve months of a year at a glance: covered, missing or before tracking, as a shape and a word, 3 / 6 / 12 columns, one Tab stop with arrow keys (since 3.61) |
| State Strip | `lc-state-strip` | The states of the last runs at a glance: one segment per run, the state as a shape, a keyboard grid named with the counts per state (since 3.36) |
| Stepper | `lc-stepper` | Step-by-step progress |
| Table | `lc-table` | Data table with sorting, filtering, pagination, formatter callbacks, cell styling hooks and custom cell templates; sticky first columns, a `bar` column on one scale and content in the head (`lcTableHead`) since 3.65 |
| Sortable Head | `th[lcSortableHead]` | `lc-table`'s sortable header cell on an app's own `<th>`: the look, arrows, `aria-sort`, Enter/Space and translatable state text (since 3.45, entry `table`) |
| Bar List | `lc-bar-list` | How a total spreads over a few names: a name, a bar and the number per row, plain, as links or as the filter of a list (since 4.0) |
| Icon Tile | `lc-icon-tile` | An icon on a small square in one of the project's six area colours, in front of the name of a category, a list row or a table group; decorative (since 4.0) |
| Summary Band | `lc-summary-band` | The most important number or sentence of a page on one area in the brand colour, with a bar, up to four figures and slots for a button and a hint; the same in both themes (since 4.0) |
| Target Bar | `lc-target-bar` | A bullet chart in one line: the value as a solid bar, a striped forecast and a tick for the target, with a line under the track where the forecast passes it; spoken as one sentence (since 3.65) |
| Term Band | `lc-term-band` | A term on an axis of months, with open ends, an arrow where it runs on past the period, markers such as a notice date, and today, for a table column or a list; spoken as one sentence (since 3.65) |
| Term Scale | `lc-term-scale` | The axis of months for the head of a column of `lc-term-band`s (since 3.65, entry `term-band`) |
| Timeline | `lc-timeline` | Ordered list of events with times (`<time datetime>`); `focusItem(idOrIndex)` (since 3.60) |
| Toggle Group | `lc-toggle-group` | Segmented toggle |

### Feedback

| Component | Selector | Description |
|-----------|----------|-------------|
| Alert | `lc-alert` | Inline alert message |
| Callout | `lc-callout` | Highlighted note in running content |
| Confirm Dialog | `lc-confirm-dialog` | Confirmation dialog with text-match support |
| Error Display | `lc-error-display` | Error state display |
| Modal | `lc-modal` | Dialog/modal window; bottom sheet on phones (`placement`) |
| Next-Step Card | `lc-next-step-card` | The one next step with its actions; `soft` variant for the "Weite" look, `layout="row"` puts it in one line from 704 px (since 3.65) |
| Toast | `lc-toast` | Notification toast |
| Toast Outlet | `lc-toast-outlet` | Renders the `ToastService` queue per position inside persistent live regions — place it once in the app shell |
| Tooltip | `lcTooltip` | Tooltip directive |

### Services

| Service | Description |
|---------|-------------|
| `ConfirmService` | Imperative confirm/destructive/warning dialogs returning `Promise<boolean>` |
| `ThemeService` | Toggle light/dark theme; persists the choice (`localStorage` key `lc-theme`) and adopts a `dark`/`light`/`system` class already on `<html>` at startup (`system` follows the OS without a script) |
| `ToastService` | `show({ message, variant, … })` — rendered by `<lc-toast-outlet />` |

## Theming

The library supports light and dark themes:

```typescript
import { ThemeService } from '@lifecorner/angular-ui-kit';

@Component({ ... })
export class AppComponent {
  private themeService = inject(ThemeService);

  toggleTheme() {
    this.themeService.toggleTheme();
  }
}
```

`lc-header`'s theme button toggles the service itself (set `[autoToggleTheme]="false"`
to handle `(themeToggleClick)` in the app instead).

### Toasts

```html
<!-- once, e.g. in the app shell -->
<lc-toast-outlet />
```

```typescript
inject(ToastService).show({ message: 'Saved', variant: 'success' });
```

## Branding (custom logo)

`lc-logo`, `lc-header` and `lc-sidenav` accept custom logo URLs so you can drop your own brand into the shell:

```html
<lc-header
  title="Acme"
  [logoSrc]="'/assets/acme-logo.svg'"
  [logoEmblemSrc]="'/assets/acme-emblem.svg'"
  [logoDarkSrc]="'/assets/acme-logo-dark.svg'"
  logoAlt="Acme Inc."
/>
```

The built-in LifeCorner logos (`lifecorner-logo.svg`, `lifecorner-logo-on-dark.svg`, `lifecorner-emblem*.svg`) are loaded from `/assets/` by default. If your app serves static files from a different prefix, override the path via the `LC_LOGO_BASE_PATH` token:

```typescript
import { LC_LOGO_BASE_PATH } from '@lifecorner/angular-ui-kit';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: LC_LOGO_BASE_PATH, useValue: '/static/lc' },
  ],
});
```

Or copy the assets from `node_modules/@lifecorner/angular-ui-kit/src/assets/` to your app's public `/assets/` folder (e.g. via the `assets` array in `angular.json`).

## Chat with Rich Content

The Chat component supports custom message templates for embedding any component inside chat bubbles:

```typescript
import { ChatComponent, ChatMessage, DiffViewerComponent } from '@lifecorner/angular-ui-kit';

@Component({
  imports: [ChatComponent, DiffViewerComponent],
  template: `
    <lc-chat [messages]="messages" title="Assistant">
      <ng-template #messageTemplate let-msg>
        {{ msg.content }}
        @if (msg.data?.diff) {
          <lc-diff-viewer
            [oldText]="msg.data.oldText"
            [newText]="msg.data.newText"
            mode="inline"
          />
        }
      </ng-template>
    </lc-chat>
  `,
})
export class SpecAuthorComponent {
  messages: ChatMessage[] = [
    { id: '1', role: 'agent', content: 'Ziel ausgefüllt:', name: 'Agent',
      data: { diff: true, oldText: '## Ziel\n\n_TBD_', newText: '## Ziel\n\nOnboarding-Plattform' } },
  ];
}
```

## Design Tokens

Design tokens for colors, spacing, typography, elevation, and more are available as TypeScript constants:

```typescript
import { ColorTokens, SpacingTokens } from '@lifecorner/angular-ui-kit';
```

### Density

All components react to a density token cascade. Set the density on any ancestor element (or `<html>`) and every descendant component adapts paddings, gaps and font sizes:

```html
<div data-density="compact"> <!-- 'compact' | 'cosy' (default) | 'comfortable' -->
  <lc-card>...</lc-card>
</div>
```

See the *Design Tokens → Density* section on https://design.lifecorner.de for the full token reference.

## MCP Server for AI Agents

The design system ships with a hosted **Model Context Protocol** server that lets AI coding agents (Copilot, Claude, Cursor, etc.) discover components, props, variants and usage examples without hallucinating.

**Endpoint:** `https://design.lifecorner.de/mcp`

### VS Code / GitHub Copilot

Add to your `.vscode/mcp.json` (or workspace `settings.json`):

```json
{
  "servers": {
    "lc-design-sys": {
      "type": "http",
      "url": "https://design.lifecorner.de/mcp"
    }
  }
}
```

### Claude Desktop / Cursor

```json
{
  "mcpServers": {
    "lc-design-sys": {
      "url": "https://design.lifecorner.de/mcp"
    }
  }
}
```

### Available tools

| Tool | Description |
|---|---|
| `list-all-documentation` | Lists every component and docs page with its IDs |
| `search_component` | Finds a component by name and returns full docs in one call |
| `get-documentation` | Returns props, variants, usage examples and stories for a given ID |
| `get-documentation-for-story` | Retrieves docs for a specific Storybook story variant |
| `get_changelog` | Returns the changelog for the latest releases |

With the MCP server connected, your agent will *never invent props or variants* — it always grounds answers in the published component documentation.

## Development

```bash
# Run unit tests
nx test angular-ui-kit

# Build the library
nx build angular-ui-kit

# Run Storybook
nx storybook angular-ui-kit
```

## License

MIT
