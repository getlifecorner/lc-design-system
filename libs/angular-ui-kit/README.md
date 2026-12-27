# @lifecorner/angular-ui-kit

More than 110 accessible Angular components for apps and websites, in one look: standalone, signals, `OnPush`,
Signal Forms, light and dark, compact or roomy, in your brand colour. For Angular 22.

| | |
|---|---|
| **Documentation and Storybook** | https://design.lifecorner.de |
| **Demo app** | https://design.lifecorner.de/demo/ (a sample company's workspace built from the kit) |
| **MCP server for AI agents** | https://design.lifecorner.de/mcp |
| **npm package** | https://www.npmjs.com/package/@lifecorner/angular-ui-kit |
| **Source code** | https://github.com/getlifecorner/lc-design-system |

**Coming from 3.x?** `ng update @lifecorner/angular-ui-kit@4` renames what has a new name and lists the rest. The guide
*Moving to 4.0* in the documentation says what changed. Apps on Angular 21 stay on 3.x.

## Installation

```bash
npm install @lifecorner/angular-ui-kit
```

Peer dependencies: `@angular/core`, `common`, `forms`, `router`, `platform-browser` and `cdk` 22, and `rxjs` 7.
`mermaid` is optional; only `lc-markdown`, `lc-chat` and `lc-document-viewer` load it, for diagrams.

## Setup

The global styles, once in `styles.scss`:

```scss
@use '@lifecorner/angular-ui-kit/styles';
```

The profile of your app, on the root element:

```html
<html class="system" lang="en" data-lc-frame="light" data-lc-density="roomy">
```

```css
:root {
  --lc-brand: #0b5d4b;
}
```

| Setting | Values | Default |
|---|---|---|
| Theme (class) | `light`, `dark`, `system` | `dark` |
| `data-lc-frame` | `brand`: header and navigation in the brand colour · `light` | `brand` |
| `data-lc-density` | `compact` for tools · `roomy` for websites; also on a part of a page; below 768 px `roomy` has the gaps and card paddings of `compact` | `compact` |
| `data-lc-top-layer` | `off`: dialogs, drawers and toasts stay on the page with a `z-index`, not in the browser's top layer (since 4.1) | on |
| `--lc-brand` | One colour. Shades, dark mode and contrast follow from it | `#1a6a79` |
| `--lc-radius` | The corner of the controls | `12px` |

## Usage

Import each component from its own entry, `@lifecorner/angular-ui-kit/<entry>`. An app then bundles only what it
imports, and lazy routes take their components with them.

```typescript
import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';

@Component({
  selector: 'app-project',
  imports: [FormField, ButtonComponent, CardComponent, InputComponent],
  template: `
    <lc-card title="New project">
      <lc-input label="Name" [formField]="project.name" />
      <lc-button variant="primary">Create</lc-button>
    </lc-card>
  `,
})
export class ProjectComponent {
  protected readonly project = form(signal({ name: '' }), (path) => required(path.name));
}
```

Reactive forms (`[formControl]`) and `[(ngModel)]` work on the same components.

**Three words come back everywhere:** `variant` is the form of a component, `tone` its meaning (`neutral`, `primary`,
`success`, `warning`, `danger`, `info`, `pending`), and `size` its size.

**Texts:** every built-in text is an input with an English default. Dates follow the `lang` of the page.

**Security:** with a Trusted Types policy, add `lc-icon` to `trusted-types`.

## Components

### Actions and basics

| Component | What it is for |
|---|---|
| `lc-button` | A button: `variant` is its form, `tone` its meaning, `shortLabel` a shorter label for phones |
| `a[lcButton]` | The same look on a native link |
| `lc-split-button` | A main action and a menu with its alternatives in one outline |
| `lc-menu` | A menu with icons, groups, submenus, radio and checkbox items |
| `lc-toggle-group` | A few options side by side, one is on |
| `lc-toolbar` | Tools in one row, one Tab stop with arrow keys |
| `lc-action-bar` | The buttons of a long form, fixed at the lower edge, with one line that says what is still open |
| `lc-copy-field` | A value to copy, such as a link or a command |
| `lc-icon`, `lc-icon-tile` | An icon from the Tabler set; an icon on a square in an area colour |
| `lc-typography` | Text in one of the kit's styles |
| `lc-logo` | The built-in logo or your own |
| `lc-provider-button` | “Sign in with Google” by Google's branding guidelines, without a Google script |

### Forms

| Component | What it is for |
|---|---|
| `lc-input`, `lc-textarea` | One line, several lines |
| `lc-number-input`, `lc-email-input`, `lc-password-input`, `lc-search-input`, `lc-verification-code-input` | A number with steps, an address, a password with a reveal button, a search, a code in boxes |
| `lc-select`, `lc-combobox`, `lc-tag-input` | One of a list, a search in a long or remote list, several words |
| `lc-checkbox`, `lc-checkbox-group`, `lc-switch` | On or off, alone or as a group with a legend |
| `lc-radio-group`, `lc-radio` | One of a few, all visible |
| `lc-datepicker`, `lc-date-range-picker` | A day, a span of days |
| `lc-slider`, `lc-rating`, `lc-color-picker` | A value on a track, stars, a colour |
| `lc-file-upload` | Files by dragging or choosing, with progress and errors |
| `lc-rich-text-editor` | Formatted text |
| `lc-filter-bar` | The filters above a list |
| `lc-assignment` | Assigns items to slots, such as the columns of a file to the fields of a form, in groups that count what is done |
| `lc-choice-prompt` | A question with a few prepared answers |

### Page and layout

| Component | What it is for |
|---|---|
| `lc-app-shell`, `lc-app-page` | The frame of an app: header, side navigation, bottom bar; a page in it with an optional column |
| `lc-page-header`, `lc-section`, `lc-container` | A page's title and actions, a part of a page, a maximum width |
| `lc-page-layout`, `lc-split-pane` | Full-height work views, two panes with a handle |
| `lc-stack`, `lc-spacer`, `lc-divider` | Distances and lines |
| `lc-hero`, `lc-steps`, `lc-note`, `lc-device-frame`, `lc-device-frame-notes` | The parts of a website: the opening, numbered steps, an example note, a phone or a laptop around a picture |
| `lc-picture`, `lc-gallery` | A responsive image with light and dark variants, several images with a large view |

### Navigation

| Component | What it is for |
|---|---|
| `lc-header`, `lc-footer` | The top and the end of an app or a website |
| `lc-sidenav`, `lc-sidenav-placeholder` | The side navigation with levels, where a group can have a page of its own, collapsible to icons; its placeholder while it loads |
| `lc-bottom-nav` | The bar at the lower edge of a phone |
| `lc-tabs`, `lc-breadcrumbs`, `lc-pagination` | Views of one thing, the way back, pages of a list |
| `lc-command-palette` | A search over pages and actions, by keyboard |
| `lc-stepper` | The steps of a form or a process |

### Content and data

| Component | What it is for |
|---|---|
| `lc-card`, `lc-summary-band`, `lc-next-step-card` | A card; the most important number of a page on a coloured area; the one next step |
| `lc-table`, `th[lcSortableHead]` | A table with sorting, selection, sticky and bar columns, own cells and loading on scroll; its head cell for a table of your own |
| `lc-list`, `lc-description-list`, `lc-tree-view` | Rows, terms with their values and an action, a hierarchy |
| `lc-accordion`, `lc-accordion-group` | Parts that open and close, without JavaScript too |
| `lc-badge`, `lc-chip`, `lc-status-dot`, `lc-state-strip`, `lc-stat-trend` | A state, a tag or filter, a state in one dot, the states of the last runs, a change |
| `lc-avatar`, `lc-avatar-group` | A person, several people |
| `lc-money` | An amount with its currency, spoken correctly |
| `lc-timeline`, `lc-pipeline` | Events in time, connected process steps |
| `lc-kanban-board`, `lc-calendar`, `lc-gantt-chart`, `lc-month-grid`, `lc-term-band`, `lc-term-scale` | Planning: cards in columns, appointments, tasks on a time axis, twelve months, a term with its axis |

### Charts

| Component | What it is for |
|---|---|
| `lc-bar-chart`, `lc-stacked-bar-chart`, `lc-bar-list` | Amounts side by side, in parts, as rows with a name |
| `lc-line-chart`, `lc-area-chart`, `lc-sparkline` | A course over time, large or in a line of text |
| `lc-donut-chart`, `lc-radar-chart`, `lc-scatter-plot`, `lc-heatmap`, `lc-funnel-chart`, `lc-waterfall-chart` | Shares, profiles, relations, density, losses per step, a sum with its parts |
| `lc-progress-bar`, `lc-progress-ring`, `lc-gauge`, `lc-target-bar` | How far, how much of a limit, a value against its target |

### Messages and dialogs

| Component | What it is for |
|---|---|
| `lc-alert` | A message in the page, or a hint in a text |
| `lc-toast`, `lc-toast-outlet` | A short message at the edge of the window, sent with `ToastService` |
| `lc-modal`, `lc-drawer`, `lc-confirm-dialog` | A dialog (a sheet from below on phones), a panel from the side, a question before an action |
| `lc-popover`, `[lcTooltip]` | More about one element, on a click or on hover and focus |
| `lc-empty-state`, `lc-skeleton`, `lc-spinner` | Nothing there yet, still loading |
| `lc-notification-center` | The list of messages behind a bell |

### Documents, code and chat

| Component | What it is for |
|---|---|
| `lc-chat` | A conversation with streaming, attachments and your own message templates |
| `lc-markdown`, `lc-document-viewer` | Formatted text with tables, code and diagrams; a document with its outline |
| `lc-code-block`, `lc-diff-viewer`, `lc-log-viewer` | Code, a comparison of two versions, a running log |
| `lc-dependency-viewer` | What depends on what, as a graph |

## Services

| Service | What it does |
|---|---|
| `ThemeService` | `setTheme('light' \| 'dark')`, `toggleTheme()`, `useSystemPreference()`. It remembers the choice and adopts a class that is already on `<html>` |
| `ToastService` | `show({ message: 'Saved', tone: 'success' })`, shown by one `<lc-toast-outlet />` in the app |
| `ConfirmService` | `confirm()` and `destructive()` open a dialog and return a `Promise<boolean>` |

## Your own styles

Use the kit's custom properties, and a part of yours follows theme, density and brand:

```scss
.usage {
  padding: var(--lc-card-padding);
  border: 1px solid var(--lc-hairline);
  border-radius: var(--lc-radius-card);
  background: var(--lc-surface);
  color: var(--lc-ink);
}
```

On a coloured ground of your own, put the class `lc-band` on the element: buttons, links, badges and lines inside
adapt to it. An amber or an orange also gets `lc-band--bright`: a bright band with dark text. The documentation lists all properties under *Design Tokens*.

A component of your own around `lc-card`, `lc-drawer`, `lc-modal` or `lc-popover` provides `provideSurface()` from `@lifecorner/angular-ui-kit/card`. A list, a table or a chart in it then leaves its own frame out.

## Your own logo

`lc-logo`, `lc-header` and `lc-sidenav` take the addresses of your own logo:

```html
<lc-header
  title="Farnholm"
  [logoSrc]="'/assets/farnholm-logo.svg'"
  [logoEmblemSrc]="'/assets/farnholm-emblem.svg'"
  [logoDarkSrc]="'/assets/farnholm-logo-dark.svg'"
  logoAlt="Farnholm"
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

## License

MIT
