import type { Meta, StoryObj } from '@storybook/angular';
import { applicationConfig } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';
import { fn, expect, userEvent, within } from 'storybook/test';
import { FormsModule } from '@angular/forms';
import type { NavigationItem, NavigationItemActionEvent, NavigationRailItemEvent } from '@lifecorner/angular-ui-kit/models';
import { SidenavComponent } from './sidenav.component';
import { IconComponent } from '../icon/icon.component';
import { SidenavLabelDirective } from './sidenav-label.directive';
import { SidenavRailDirective } from './sidenav-rail.directive';
import { AppShellComponent } from '../app-shell/app-shell.component';
import { AppPageComponent } from '../app-shell/app-page.component';
import { HeaderComponent } from '../header/header.component';
import { MenuComponent, type MenuItem } from '../menu/menu.component';
import { SelectComponent, type SelectOption } from '../select/select.component';
import { SearchInputComponent } from '../search-input/search-input.component';

/** The sample company's mark (served for the stories only), for a header without `logo="full"`. */
const SAMPLE_MARK =
  'logoEmblemSrc="/sample/mark.svg" logoDarkEmblemSrc="/sample/mark-dark.svg" logoEmblemSrcWidth="64" logoEmblemSrcHeight="64"';
/** The sample company's lockup (served for the stories only), for `logo="full"` and an expanded sidenav. */
const SAMPLE_LOGO = 'logoSrc="/sample/logo.svg" logoDarkSrc="/sample/logo-dark.svg" logoSrcWidth="485" logoSrcHeight="100"';

/**
 * Sidenav provides a vertical navigation panel for application-level routing.
 * Supports docked (always visible) and drawer (overlay) modes with left/right
 * positioning. Automatically switches to drawer on narrow viewports.
 *
 * Items can have icons, nested children, section headlines, action buttons,
 * badges, active-route highlighting, and an integrated logo header for
 * sidebar-first layouts.
 */
const meta: Meta<SidenavComponent> = {
  title: 'Navigation/Sidenav',
  component: SidenavComponent,
  args: {
    closed: fn(),
    itemClick: fn(),
    itemActionClick: fn(),
  },
  argTypes: {
    closed: { action: 'closed', description: 'Emitted when the sidenav is closed (drawer mode)' },
    itemClick: { action: 'itemClick', description: 'Emitted with the NavigationItem when an item is clicked' },
    mode: {
      control: 'select',
      options: ['drawer', 'docked'],
      description: 'Docked stays visible, drawer overlays content',
      table: { defaultValue: { summary: 'drawer' } },
    },
    position: {
      control: 'select',
      options: ['left', 'right'],
      description: 'Which side of the viewport the nav appears on',
      table: { defaultValue: { summary: 'left' } },
    },
    open: { description: 'Whether the sidenav is currently visible', table: { defaultValue: { summary: 'false' } } },
    collapsed: { description: 'Collapse to the 66 px icon rail. Give every item of the first level an icon: the rail shows nothing else of it', table: { defaultValue: { summary: 'false' } } },
    activeRoute: {
      description:
        'The current route. Set: the first link whose `route` equals it is the current item (`aria-current="page"` and the current look), whatever the router matches. Empty: the link whose route equals the router URL\'s path, otherwise the longest route the path starts with (`/` only on `/`). Routes are compared as written, so give them as absolute paths (`\'/projects\'`)',
      table: { defaultValue: { summary: "''" } },
    },
    width: { description: 'Custom width (CSS value, e.g. "280px")', table: { defaultValue: { summary: '320px' } } },
    showLogo: { description: 'Show the logo at the top of the sidenav (for sidebar-first layouts)', table: { defaultValue: { summary: 'false' } } },
    logoSize: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description:
        'Size of the brand logo when `showLogo=true`. The logo area grows automatically so the logo is never clipped and never wider than the brand row: docked and expanded it scales down, keeping its ratio, to the room beside the collapse chevron; in the drawer, to the room beside the close button (since 3.57). Default is `md` (64px) which aligns with `<lc-header size="md">`. Use `lg`/`xl` for an extra-prominent brand block.',
      table: { defaultValue: { summary: 'md' } },
    },
    logoSrcWidth: {
      control: 'number',
      description:
        'Since 3.57: intrinsic width in px of your `logoSrc` file (and `logoDarkSrc`), forwarded to `lc-logo` `srcWidth` and written as the `<img>` `width`. Set it together with `logoSrcHeight` so the box is reserved before the file loads (no layout shift); `logoSize` still sets the rendered height.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    logoSrcHeight: {
      control: 'number',
      description: 'Since 3.57: intrinsic height in px of your `logoSrc` file (and `logoDarkSrc`). See `logoSrcWidth`.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    logoEmblemSrcWidth: {
      control: 'number',
      description:
        "Since 3.57: intrinsic width in px of your `logoEmblemSrc` file (and `logoDarkEmblemSrc`), forwarded to `lc-logo` `emblemSrcWidth`; set it together with `logoEmblemSrcHeight`. Same rules as `logoSrcWidth`; the built-in emblem keeps the size's px square.",
      table: { defaultValue: { summary: 'undefined' } },
    },
    logoEmblemSrcHeight: {
      control: 'number',
      description: 'Since 3.57: intrinsic height in px of your `logoEmblemSrc` file (and `logoDarkEmblemSrc`). See `logoEmblemSrcWidth`.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    mobileBreakpoint: {
      control: 'number',
      description: 'Viewport width (px) below which docked mode switches to drawer',
      table: { defaultValue: { summary: '768' } },
    },
    theme: {
      control: 'select',
      options: ['auto', 'light', 'dark'],
      description: 'Theme variant — sets internal tokens (--lc-sidenav-bg, --lc-sidenav-fg, etc.)',
      table: { defaultValue: { summary: 'auto' } },
    },
    variant: {
      control: 'select',
      options: ['default', 'transparent'],
      description:
        '`default`: the rail with background and border. `transparent`: no background or border when docked, items as 48 px pills (radius full, 16 px labels), the current one on `--lc-selected`; a drawer keeps its surface',
      table: { defaultValue: { summary: 'default' } },
    },
    itemSize: {
      control: 'select',
      options: ['md', 'sm'],
      description:
        "Height of the rows (since 3.65). `'md'`: the density's, 42 px. `'sm'`: 36 px with closer headings on the docked rail. Both from 1024 px window width with a mouse or trackpad; touch screens and smaller windows keep 44 px",
      table: { defaultValue: { summary: 'md' } },
    },
    items: {
      control: 'object',
      description:
        'Navigation items (`NavigationItem[]`): `id`, `icon`, `label`, `route`, `displayOrder`; optional `children` (collapsible group), `isSection` (section headline), `collapsible` (since 3.45, on a section: a disclosure heading, see `collapsedSections`), `badge { value, tone?, ariaLabel?, tooltip? }` (since 3.45: on the rail a value longer than 2 characters shows as a dot), `action { icon, ariaLabel? }` (emits `itemActionClick`), `requiredRole` (for the app\'s own filtering). Since 3.44: `kind` (`link` | `action`), `current`, `hasChildren`, `childrenLoading`, `hint`, `matchRoutes`, `iconUrl`, `muted`, and the row states `loading`, `disabled`, `disabledReason`, `tooltip`',
      table: { defaultValue: { summary: '[]' } },
    },
    collapsedSections: {
      control: 'object',
      description:
        'Since 3.45: ids of the folded `collapsible` sections (two-way). The heading holds a disclosure button (`aria-expanded`, `aria-controls`); the list is hidden while folded. The rail ignores folding; the current item moving into a folded section unfolds it',
      table: { defaultValue: { summary: '[]' } },
    },
    contextMenuOnLongPress: {
      control: 'boolean',
      description:
        'Since 3.45: a 500 ms touch hold on an item emits `itemContextMenu` (iOS fires no `contextmenu`). A 10 px move cancels it; the callout and the click after the hold are suppressed; Android\'s own `contextmenu` in the same press is not emitted twice',
      table: { defaultValue: { summary: 'false' } },
    },
    brandName: {
      control: 'text',
      description:
        'Product name shown as a text brand at the top: an icon tile and the name, one link to home. Replaces the image logo (`showLogo`). As high as the image logo (`logoSize`, 64 px for `md` = `lc-header size="md"`); the name wraps to two lines at most and stays the accessible name; collapsed, only the tile shows. Never toggles the rail. Empty: no text brand',
      table: { defaultValue: { summary: "''" } },
    },
    brandIcon: {
      control: 'text',
      description: '`lc-icon` name in the brand tile (decorative). Empty: the tile shows the name\'s first letter. Renders nothing without `brandName`',
      table: { defaultValue: { summary: "''" } },
    },
    brandHref: {
      control: 'text',
      description: 'Plain URL of the brand link (a native `<a href>`, no router). Empty: `routerLink="/"`, as `lc-header`\'s `brandHref`',
      table: { defaultValue: { summary: "''" } },
    },
    brandAriaLabel: {
      control: 'text',
      description: "Accessible name of the brand link. Empty: the brand name. Start it with the visible name, e.g. `'Farnholm Workspace – home'`",
      table: { defaultValue: { summary: "''" } },
    },
    showCollapseToggle: {
      control: 'boolean',
      description:
        'Docked mode: a button at the bottom of the rail collapses and expands it, on the icon column in both states. Independent of the brand. With `showLogo` the image logo toggles already, so use one of the two',
      table: { defaultValue: { summary: 'false' } },
    },
    expandAriaLabel: {
      control: 'text',
      description: 'Accessible name of the collapse button while the rail is collapsed. Expanded, it uses `collapseAriaLabel`',
      table: { defaultValue: { summary: "'Expand navigation'" } },
    },
    badgeAriaLabel: {
      control: 'text',
      description:
        "Text read after an item's label when it has a badge, at every level. On the collapsed rail, where labels are hidden, the label and this text name the item. `{value}` is replaced with the badge value, e.g. `'{value} offen'` → \"Stammdaten 1 offen\". The badge itself is hidden from screen readers. Empty: the badge isn't read. Since 3.44: `badge.ariaLabel` on an item wins",
      table: { defaultValue: { summary: "'{value}'" } },
    },
    loadingLabel: {
      control: 'text',
      description: 'Since 3.44: read after a `loading` item\'s text („Berichte Wird geladen“). German „Wird geladen“',
      table: { defaultValue: { summary: "'Loading'" } },
    },
    childrenLoadingLabel: {
      control: 'text',
      description: 'Since 3.44: text of the loading row of an open group whose children load (`childrenLoading`). German „Wird geladen …“',
      table: { defaultValue: { summary: "'Loading…'" } },
    },
    brandSubtitle: {
      control: 'text',
      description: 'Since 3.44: a second line under `brandName` (the name then keeps one line, with enlarged text as many as it needs); joins the link name. Hidden on the rail',
      table: { defaultValue: { summary: "''" } },
    },
    brandLetter: {
      control: 'text',
      description: 'Since 3.44: the brand tile\'s letter instead of the name\'s first one; `brandIcon` wins',
      table: { defaultValue: { summary: "''" } },
    },
    brandRoute: {
      control: 'text',
      description: 'Since 3.47: `routerLink` of the brand when `brandHref` is empty, e.g. `\'/start\'`',
      table: { defaultValue: { summary: "'/'" } },
    },
    brandLink: {
      control: 'boolean',
      description:
        'Since 3.47: `false` draws the brand as a plain block (a `<div>`, no link, no tab stop) with the same tile, name and subtitle; `brandHref`, `brandRoute` and `brandAriaLabel` are then ignored',
      table: { defaultValue: { summary: 'true' } },
    },
    brandLogoSrc: {
      control: 'text',
      description:
        'Since 3.47: an image in the brand tile (decorative, `alt=""`, 24 × 24 contained), over `brandIcon` and `brandLetter`. The CSS hook `--lc-sidenav-brand-logo-filter` (default `none`) filters it, e.g. `brightness(0) invert(1)` for a white silhouette; `--lc-sidenav-brand-tile-bg: transparent` drops the tile',
      table: { defaultValue: { summary: "''" } },
    },
    brandLogoFit: {
      control: 'inline-radio',
      options: ['tile', 'natural'],
      description:
        "Since 3.50: `'natural'` draws `brandLogoSrc` at its own aspect ratio, `--lc-sidenav-brand-logo-height` high (default 24 px; a 4:1 wordmark is 96 × 24), without the tile, at most the brand's width; the collapsed rail shows the tile with `brandIcon` or the letter. `'tile'`: 24 px in the 32 px tile, as before",
      table: { defaultValue: { summary: "'tile'" } },
    },
    brandLogoSrcWidth: {
      control: 'number',
      description:
        "Since 3.57: intrinsic width in px of your `brandLogoSrc` file, written as the `<img>` `width` when `brandLogoFit=\"natural\"`; set it with `brandLogoSrcHeight` so the brand name doesn't move when the file loads. `--lc-sidenav-brand-logo-height` still sets the rendered height.",
      table: { defaultValue: { summary: 'undefined' } },
    },
    brandLogoSrcHeight: {
      control: 'number',
      description: 'Since 3.57: intrinsic height in px of your `brandLogoSrc` file. See `brandLogoSrcWidth`.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    brandToggle: {
      control: 'boolean',
      description:
        'Since 3.50: docked, the brand is a `<button>` that collapses and expands the rail, whatever it shows; named „{brand}, {what a press does}“ (`collapseAriaLabel` / `expandAriaLabel`), at least 44 px high, the brand\'s focus ring, the focus stays on it. Drawer: as `brandLink` says',
      table: { defaultValue: { summary: 'false' } },
    },
    railItems: {
      control: 'object',
      description:
        'Since 3.50: `NavigationItem[] | null`, what the collapsed docked rail draws instead of `items`: one icon each, by `displayOrder` (`children`, `isSection`, `action` ignored), in the rail\'s look; current: the first with `current`, else by `route` / `matchRoutes`. A press emits `railItemClick` `{ item, event, element }` (and `itemClick`). A `kind: \'action\'` entry with `hasPopup` gets `aria-haspopup` / `aria-expanded` (from `expandedActionId`). The `[sidenav-rail-top]` slot shows on the same rail only. `null`: the rail draws `items`',
      table: { defaultValue: { summary: 'null' } },
    },
    railGroupMenu: {
      control: 'boolean',
      description:
        'Since 3.51: on the docked, collapsed rail a `railItems` entry with `children` (or `hasChildren`) is a menu button: a press, Enter, Space or the arrow towards the menu opens its children in an `lc-menu` beside the rail (8 px outside its edge, top aligned with the item, on the side away from the nearer viewport edge), named by the entry\'s label, at most `--lc-sidenav-rail-menu-max-width` wide (default `20rem`). Label, icon, disabled / reason, tooltip, busy, hint, badge, current and nested groups are kept; a link entry navigates with the router and emits `itemClick`. Escape closes and returns the focus to the rail item; `railItemClick` is still emitted. Not with `lcSidenavRail`. `false`: as before',
      table: { defaultValue: { summary: 'false' } },
    },
    groupLinks: {
      control: 'boolean',
      description:
        'Since 4.1: an item with `children` and a `route` is a link to its own page, beside a button that unfolds the children: two tab stops, the second named by `groupToggleAriaLabel`. `aria-current="page"` stands on the link; the group wins over a child with the same route and opens once when its page becomes current. With an empty `route` a group stays one button. Off, the route of a group is ignored. On the collapsed rail the icon is the link; with `railGroupMenu` the group\'s page is the first entry of its menu',
      table: { defaultValue: { summary: 'false' } },
    },
    groupToggleAriaLabel: {
      control: 'text',
      description:
        'Since 4.1: name of the button that unfolds a linked group (`groupLinks`). `{label}` is the group\'s label; `aria-expanded` says whether it is open. German „Unterseiten von {label}“',
      table: { defaultValue: { summary: "'Subpages of {label}'" } },
    },
    reserveIcon: {
      control: 'boolean',
      description:
        'Since 4.1: items of a section without an `icon` keep the icon column, so all labels start on one line. Inside a group the column is kept when another item of the group has an icon. Not on the collapsed rail',
      table: { defaultValue: { summary: 'false' } },
    },
    expandedGroups: {
      control: 'object',
      description:
        'Since 3.47: ids of the open groups at any depth (two-way). A value seeds and replaces the open set; every change (a toggle, the current item\'s groups opening, a write to `expandedItems`) is reported as the full list. Unknown ids stay and apply when the group arrives; opening by input emits no `expandRequest`. The first render (also prerendered) opens these ids and the current item\'s groups; later those open only when the current item changes, not on an `items` update',
      table: { defaultValue: { summary: '[]' } },
    },
    expandedActionId: {
      control: 'text',
      description:
        'Since 3.48: id of the item whose action popup is open: its action button (with `action.hasPopup: \'menu\' | \'dialog\'`, which renders `aria-haspopup` and `aria-expanded`, also prerendered) gets `aria-expanded="true"` and stays visible. `itemActionClick` is unchanged. Row actions always show on touch screens (`hover: none`)',
      table: { defaultValue: { summary: 'null' } },
    },
    highlight: {
      control: 'text',
      description:
        'Since 3.47: text marked in every label (case-insensitive, every match, trimmed) with `<mark class="lc-sidenav__mark">`: bold and underlined in the label\'s ink. Ignored with an `lcSidenavLabel` template (it gets the text in its context)',
      table: { defaultValue: { summary: "''" } },
    },
    itemActionClick: {
      action: 'itemActionClick',
      description:
        'Since 3.47: `{ item, event, element }` for every action button press (rows at any level, section headings); `element` is the button, to anchor a menu and to return the focus to. While the menu is open set `aria-haspopup="menu"` and `aria-expanded="true"` on `element` (`"false"` on close): a row action shows on hover, keyboard focus and `aria-expanded="true"`. In the drawer render the menu inside the panel (default slot)',
    },
    expandRequest: { action: 'expandRequest', description: 'Since 3.44: a `hasChildren` group was opened while it has no children: load them' },
    itemContextMenu: { action: 'itemContextMenu', description: 'Since 3.44: `{ item, event }` for a `contextmenu` event on an item (not prevented; not for disabled items)' },
    returnFocusTo: {
      control: false,
      description:
        'Since 3.35, drawer mode only: the element that gets the focus back after the drawer closed, instead of the one that had it at open. Set it to the trigger: WebKit (Safari, every iOS browser) does not focus a tapped button, so the captured element is `body`. Applied after the render that removes the panel, on every close (×, Escape, backdrop, an item or brand tap on a phone, `open` false) and when the sidenav is destroyed while open. An `<lc-button>` host hands the focus to its `<button>`. Ignored when the element is gone; `null` keeps the 3.34 behaviour.',
      table: { defaultValue: { summary: 'null' } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Sidenav component for application navigation sidebar.
Use for the sidebar navigation of an app from 1024 px; the destinations on a phone are \`lc-bottom-nav\`.

**Key Features:**
- **Drawer** (overlay) and **docked** (persistent) modes
- **Responsive mobile mode** — docked automatically switches to drawer below \`mobileBreakpoint\` (default 768px); auto-closes after navigation
- **Collapsed icon-rail** mode (66 px wide, icons only, the names as tooltips); clicking a collapsible parent auto-expands the sidebar
- **Integrated logo** area (\`showLogo\`) with full logo / emblem toggle and a dedicated collapse chevron in the brand row (docked + expanded). Click the logo or chevron to collapse/expand in sidebar-first layouts. Use \`logoSize\` (\`xs | sm | md | lg | xl\`) to scale the brand block — the area grows automatically to fit the logo.
- **Hierarchical navigation** with collapsible groups (since 3.47: nested to any depth, 26 px more indent per level; see *Deep Tree*); since 4.1 a group can be a link to its own page (\`groupLinks\`, see *Group Links*)
- **Section headlines** for item grouping with optional action buttons (\`item.action\`)
- **Action buttons** on any item — hover-reveal icon buttons that emit \`itemActionClick\`
- **Badges** on items (\`item.badge\`) for counts or status indicators with tones, read after the label with \`badgeAriaLabel\` (on the collapsed rail the label and the badge text name the item)
- **One current item** — the link for \`activeRoute\` (or, without it, the one the router's URL matches) gets \`aria-current="page"\` and the current look, every other link neither; the current item keeps its color on hover
- **Keyboard navigation** — Escape closes drawer mode
- Configurable **width** and **position** (left/right)
- Optional **backdrop overlay**
- **Theme** input (\`auto\` | \`light\` | \`dark\`) for a rail that differs from the page
- Accessible with ARIA \`navigation\` role; the current item has \`aria-current="page"\` and the selected tint's own ink (\`--lc-on-selected\`, AA)
- Items 42 px high with a mouse, 36 px inside a group, 44 px on a touch screen and below 1024 px window width
- \`variant="transparent"\` — the side navigation on the page: no rail, 48 px pill items

**Inputs:**
| Input | Type | Default | Description |
|---|---|---|---|
| \`open\` | \`boolean\` | \`false\` | Whether the sidenav is visible |
| \`mode\` | \`'drawer' \\| 'docked'\` | \`'drawer'\` | Overlay or persistent sidebar |
| \`position\` | \`'left' \\| 'right'\` | \`'left'\` | Side of viewport |
| \`width\` | \`string\` | \`'320px'\` | CSS width |
| \`collapsed\` | \`boolean\` | \`false\` | Icon-rail mode |
| \`showLogo\` | \`boolean\` | \`false\` | Show logo area at top |
| \`logoSize\` | \`'xs' \\| 'sm' \\| 'md' \\| 'lg' \\| 'xl'\` | \`'md'\` | Size of the brand logo (logo area grows automatically) |
| \`mobileBreakpoint\` | \`number\` | \`768\` | Viewport width (px) below which docked → drawer |
| \`items\` | \`NavigationItem[]\` | \`[]\` | Navigation items |
| \`activeRoute\` | \`string\` | \`''\` | The current route. Set: the first link (display order) whose \`route\` equals it is the current item — it alone gets \`aria-current="page"\` and the current look, whatever the router matches. Empty: the sidenav follows the router — the link whose route equals the URL's path, otherwise the one with the longest route the path starts with (\`/projects\` on \`/projects/members\`; \`/\` only on \`/\`). Routes are compared as written, so give them as absolute paths (\`'/projects'\`) |
| \`showBackdrop\` | \`boolean\` | \`true\` | Show backdrop in drawer mode |
| \`ariaLabel\` | \`string\` | \`'Side navigation'\` | ARIA label |
| \`theme\` | \`'auto' \\| 'light' \\| 'dark'\` | \`'auto'\` | Theme variant |
| \`variant\` | \`'default' \\| 'transparent'\` | \`'default'\` | Rail surface, or none with pill items (docked) |
| \`brandName\` | \`string\` | \`''\` | Text brand: icon tile + product name, one link to home (replaces the image logo) |
| \`brandIcon\` | \`string\` | \`''\` | Icon in the brand tile; empty: the name's first letter |
| \`brandHref\` | \`string\` | \`''\` | Plain URL of the brand link; empty: \`routerLink="/"\` |
| \`brandAriaLabel\` | \`string\` | \`''\` | Accessible name of the brand link; empty: the name |
| \`showCollapseToggle\` | \`boolean\` | \`false\` | Collapse button at the bottom of the docked rail |
| \`expandAriaLabel\` | \`string\` | \`'Expand navigation'\` | Name of that button while collapsed |
| \`badgeAriaLabel\` | \`string\` | \`'{value}'\` | Text read after a badged item's label; \`{value}\` is the badge value |
| \`brandRoute\` | \`string\` | \`'/'\` | 3.47: \`routerLink\` of the brand without \`brandHref\` |
| \`brandLink\` | \`boolean\` | \`true\` | 3.47: \`false\`: the brand is a plain block, no link |
| \`brandLogoSrc\` | \`string\` | \`''\` | 3.47: an image in the brand tile (decorative) |
| \`expandedGroups\` | \`readonly string[]\` | \`[]\` | 3.47: ids of the open groups, any depth (two-way) |
| \`highlight\` | \`string\` | \`''\` | 3.47: text marked in every label (\`<mark>\`) |
| \`railGroupMenu\` | \`boolean\` | \`false\` | 3.51: \`railItems\` groups open their children in an \`lc-menu\` beside the rail |
| \`groupLinks\` | \`boolean\` | \`false\` | 4.1: a group with a \`route\` is a link to its page, beside a button that unfolds it |
| \`groupToggleAriaLabel\` | \`string\` | \`'Subpages of {label}'\` | 4.1: name of that button; \`{label}\` is the group's label |
| \`reserveIcon\` | \`boolean\` | \`false\` | 4.1: items of a section without an \`icon\` keep the icon column |

**Slots:** the default slot below the items; 3.47 \`[sidenav-top]\` between the brand and the items (an area picker, a search), in the docked rail and the drawer, hidden on the collapsed rail, no box without content. 3.51 \`[sidenav-brand-mark]\`: the app's mark instead of the brand tile (32 × 32, decorative; the brand keeps its name). 3.65 \`[sidenav-bottom]\` stands at the panel's bottom edge. The panel is as tall as its box: in \`lc-app-shell\` the window below the header; elsewhere give the parent a height. **Rail template (since 3.51):** \`<ng-template lcSidenavRail let-entries let-current="current" let-railWidth="railWidth">\` (\`SidenavRailDirective\`) draws the docked, collapsed rail's navigation; \`lc-sidenav__rail-item\` gives a link or button the rail item's look. **Label template (since 3.47):** \`<ng-template lcSidenavLabel let-item let-level="level" let-highlight="highlight">\` (\`SidenavLabelDirective\`) replaces every label; it must show the label text (the link's name). A label cut by its ellipsis gets its full text as \`title\` when the pointer enters the item (not on the rail, not with a row tooltip).

**Outputs:**
| Output | Payload | Description |
|---|---|---|
| \`closed\` | \`void\` | Sidenav close requested (overlay click, Escape). Since 3.47: Escape only while the drawer is the top-most layer (no modal, command palette, menu, popover or tooltip above it) and not \`defaultPrevented\` |
| \`itemClick\` | \`NavigationItem\` | Item navigated |
| \`itemActionClick\` | \`NavigationItemActionEvent\` | Action button clicked. 3.47: \`{ item, event, element }\` of the press, to anchor a menu; set \`aria-haspopup="menu"\` and \`aria-expanded\` on \`element\` while it is open |

**NavigationItem shape:**
\`\`\`ts
interface NavigationItem {
  id: string;
  icon: string;
  label: string;
  route: string;
  displayOrder: number;
  isSection?: boolean;           // renders as section headline
  children?: NavigationItem[];   // nested items
  action?: { icon: string; ariaLabel?: string };  // hover-reveal button
  badge?: { value: string | number; tone?: Tone };  // count badge
}
\`\`\`

**Theming tokens:** \`--lc-sidenav-bg\`, \`--lc-sidenav-fg\`, \`--lc-sidenav-strong-fg\`, \`--lc-sidenav-border\`, \`--lc-sidenav-hover-bg\`, \`--lc-sidenav-section-fg\`

Dark mode adds: \`--lc-sidenav-active-bg\`, \`--lc-sidenav-active-fg\`, \`--lc-sidenav-active-icon\`; the collapsed rail's badge ring is \`--lc-sidenav-badge-ring\` (default: the rail's background).

Set them on \`lc-sidenav\` or any ancestor (since 3.15; until 3.14 only on the element): a value on the element wins over an ancestor's, and both win over \`theme="light"\` / \`"dark"\` (since 3.14), so a themed rail can be recoloured. A rule on a shared ancestor recolours \`lc-sidenav-placeholder\` the same way. Theme-stable hooks, read where used (set them on any ancestor): \`--lc-sidenav-active-indicator\` (a 2 px bar at the current item's start; since 4.0 \`transparent\` by default, because the tint marks the item), \`--lc-sidenav-brand-tile-bg\` (default \`var(--lc-fill)\`) and \`--lc-sidenav-brand-tile-fg\` (default \`var(--lc-on-fill)\`). 3.47, read where used too: \`--lc-sidenav-focus-ring\` (every focus ring of the rail; default \`--lc-focus\`), \`--lc-sidenav-muted-fg\` (\`muted\` items at rest; default \`--lc-sidenav-section-fg\`), \`--lc-sidenav-icon-size\` (item icons, images and spinners; default \`20px\`, the rail box 2 px more), \`--lc-sidenav-backdrop\` (the drawer's backdrop; default \`--lc-scrim\`), \`--lc-sidenav-brand-height\` (the brand block; default by \`logoSize\`: 56, 56, 64, 80, 112 px) and \`--lc-sidenav-brand-logo-filter\` (on \`brandLogoSrc\`; default \`none\`).

**Icon-column geometry:** \`--lc-sidenav-rail-width\` (66px), \`--lc-sidenav-nav-padding-inline\` (10px),
\`--lc-sidenav-item-padding-inline\` (13px). Expanded and collapsed share the gutters, so the icon
column sits at 33px in both states and the icons do not shift when toggling — which is what an
\`lc-header\` hamburger aligns to. When overriding, keep
\`nav-padding-x + item-padding-x + icon-size / 2 == rail-width / 2\` and set the header's
\`--lc-header-hamburger-slot\` to the same rail width.
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<SidenavComponent>;

const standardItems = [
  { id: '1', icon: 'home', label: 'Dashboard', route: '/dashboard', displayOrder: 1 },
  { id: '2', icon: 'folder', label: 'Projects', route: '/projects', displayOrder: 2 },
  { id: '3', icon: 'users', label: 'Team', route: '/team', displayOrder: 3 },
  { id: '4', icon: 'chart-bar', label: 'Analytics', route: '/analytics', displayOrder: 4 },
  { id: '5', icon: 'cog-6-tooth', label: 'Settings', route: '/settings', displayOrder: 5 },
];

export const Docked: Story = {
  name: 'Docked Mode',
  args: {
    open: true,
    mode: 'docked',
    items: standardItems,
    activeRoute: '/dashboard',
  },
};

export const DrawerMode: Story = {
  name: 'Drawer Mode',
  args: {
    open: true,
    mode: 'drawer',
    items: standardItems,
    activeRoute: '/projects',
  },
};

export const RightPosition: Story = {
  name: 'Right Position',
  args: {
    open: true,
    mode: 'docked',
    position: 'right',
    items: standardItems,
    activeRoute: '/team',
  },
};

export const WithNestedItems: Story = {
  name: 'With Nested Children',
  args: {
    open: true,
    mode: 'docked',
    items: [
      { id: '1', icon: 'home', label: 'Dashboard', route: '/dashboard', displayOrder: 1 },
      { id: '2', icon: 'folder', label: 'Projects', route: '/projects', displayOrder: 2, children: [
        { id: '2a', icon: 'document', label: 'Active', route: '/projects/active', displayOrder: 1 },
        { id: '2b', icon: 'archive-box', label: 'Archived', route: '/projects/archived', displayOrder: 2 },
      ]},
      { id: '3', icon: 'users', label: 'Team', route: '/team', displayOrder: 3, children: [
        { id: '3a', icon: 'user-plus', label: 'Members', route: '/team/members', displayOrder: 1 },
        { id: '3b', icon: 'shield-check', label: 'Roles', route: '/team/roles', displayOrder: 2 },
      ]},
      { id: '4', icon: 'cog-6-tooth', label: 'Settings', route: '/settings', displayOrder: 4 },
    ],
    activeRoute: '/projects/active',
  },
};

export const FullApplication: Story = {
  name: 'Full App Layout (Composition)',
  args: {
    open: true,
    mode: 'docked',
    items: [
      { id: '1', icon: 'home', label: 'Home', route: '/', displayOrder: 1 },
      { id: '2', icon: 'clipboard-document-list', label: 'Tasks', route: '/tasks', displayOrder: 2 },
      { id: '3', icon: 'calendar', label: 'Calendar', route: '/calendar', displayOrder: 3 },
      { id: '4', icon: 'chart-bar', label: 'Reports', route: '/reports', displayOrder: 4 },
      { id: '5', icon: 'bell', label: 'Notifications', route: '/notifications', displayOrder: 5 },
      { id: '6', icon: 'cog-6-tooth', label: 'Settings', route: '/settings', displayOrder: 6 },
    ],
    activeRoute: '/tasks',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; height: 400px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav [open]="open" [mode]="mode" [items]="items" [activeRoute]="activeRoute"></lc-sidenav>
        <div style="flex: 1; padding: 24px;">
          <h3 style="margin: 0 0 8px; font-weight: 600;">Tasks</h3>
          <p style="color: var(--lc-ink-2); font-size: 14px;">Main content area next to the sidenav.</p>
        </div>
      </div>`,
  }),
};

export const CollapsedIconRail: Story = {
  name: 'Collapsed Icon Rail',
  parameters: {
    docs: { description: { story: 'Collapsed mode shows only icons in a 66 px rail. Hover over an icon to see the label tooltip.' } },
  },
  args: {
    open: true,
    mode: 'docked',
    collapsed: true,
    items: standardItems,
    activeRoute: '/dashboard',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; height: 400px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav [open]="open" [mode]="mode" [collapsed]="collapsed" [items]="items" [activeRoute]="activeRoute"></lc-sidenav>
        <div style="flex: 1; padding: 24px;">
          <h3 style="margin: 0 0 8px; font-weight: 600;">Dashboard</h3>
          <p style="color: var(--lc-ink-2); font-size: 14px;">The sidenav is collapsed to a narrow icon rail. Hover icons for labels.</p>
        </div>
      </div>`,
  }),
};

export const CollapsedVsExpanded: Story = {
  name: 'Collapsed vs Expanded',
  parameters: {
    docs: { description: { story: 'Side-by-side comparison of collapsed icon rail and full expanded sidenav.' } },
  },
  render: () => ({
    template: `
      <div style="display: flex; gap: 24px;">
        <div style="display: flex; height: 400px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden; flex: 0 0 auto;">
          <lc-sidenav [open]="true" mode="docked" [collapsed]="true"
            [items]="[
              { id: '1', icon: 'home', label: 'Dashboard', route: '/dashboard', displayOrder: 1 },
              { id: '2', icon: 'folder', label: 'Projects', route: '/projects', displayOrder: 2 },
              { id: '3', icon: 'users', label: 'Team', route: '/team', displayOrder: 3 },
              { id: '4', icon: 'chart-bar', label: 'Analytics', route: '/analytics', displayOrder: 4 },
              { id: '5', icon: 'cog-6-tooth', label: 'Settings', route: '/settings', displayOrder: 5 }
            ]"
            activeRoute="/dashboard">
          </lc-sidenav>
          <div style="padding: 16px; font-size: 13px; color: var(--lc-ink-2);">Collapsed</div>
        </div>
        <div style="display: flex; height: 400px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden; flex: 1;">
          <lc-sidenav [open]="true" mode="docked" [collapsed]="false" width="240px"
            [items]="[
              { id: '1', icon: 'home', label: 'Dashboard', route: '/dashboard', displayOrder: 1 },
              { id: '2', icon: 'folder', label: 'Projects', route: '/projects', displayOrder: 2 },
              { id: '3', icon: 'users', label: 'Team', route: '/team', displayOrder: 3 },
              { id: '4', icon: 'chart-bar', label: 'Analytics', route: '/analytics', displayOrder: 4 },
              { id: '5', icon: 'cog-6-tooth', label: 'Settings', route: '/settings', displayOrder: 5 }
            ]"
            activeRoute="/dashboard">
          </lc-sidenav>
          <div style="padding: 16px; font-size: 13px; color: var(--lc-ink-2); flex: 1;">Expanded</div>
        </div>
      </div>`,
  }),
};

export const DarkTheme: Story = {
  name: 'Dark Theme',
  parameters: {
    docs: { description: { story: 'Sidenav with explicit dark theme via `[theme]="dark"`. Uses internal tokens for background, text, and hover colors.' } },
  },
  args: {
    open: true,
    mode: 'docked',
    theme: 'dark',
    items: standardItems,
    activeRoute: '/dashboard',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; height: 400px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav [open]="open" [mode]="mode" [theme]="theme" [items]="items" [activeRoute]="activeRoute"></lc-sidenav>
        <div style="flex: 1; padding: 24px; background: var(--lc-field);">
          <h3 style="margin: 0 0 8px; font-weight: 600;">Content Area</h3>
          <p style="color: var(--lc-ink-2); font-size: 14px;">The sidenav uses its own dark tokens, independent of the page theme.</p>
        </div>
      </div>`,
  }),
};

export const WithGroupsAndActions: Story = {
  name: 'Groups with Actions',
  parameters: {
    docs: { description: { story: 'Section headers and collapsible items can have action buttons (visible on hover). Useful for "Add project", context menus, etc.' } },
  },
  args: {
    open: true,
    mode: 'docked',
    theme: 'dark',
    items: [
      { id: '1', icon: 'chart-bar', label: 'Dashboard', route: '/dashboard', displayOrder: 1 },
      { id: '2', icon: 'check-circle', label: 'Tasks', route: '/tasks', displayOrder: 2 },
      {
        id: 'projects-section', icon: '', label: 'Projects', route: '', displayOrder: 3,
        isSection: true,
        action: { icon: 'plus', ariaLabel: 'Add project' },
        children: [
          {
            id: 'p1', icon: 'folder', label: 'Project Alpha', route: '/projects/alpha', displayOrder: 1,
            action: { icon: 'ellipsis-horizontal', ariaLabel: 'Project Alpha options' },
            children: [
              { id: 'p1a', icon: 'clipboard-document-list', label: 'Plans & Tasks', route: '/projects/alpha/plans', displayOrder: 1 },
              { id: 'p1b', icon: 'building-library', label: 'Contracts', route: '/projects/alpha/contracts', displayOrder: 2 },
              { id: 'p1c', icon: 'document-text', label: 'Documents', route: '/projects/alpha/documents', displayOrder: 3 },
              { id: 'p1d', icon: 'link', label: 'Linked folders', route: '/projects/alpha/folders', displayOrder: 4 },
              { id: 'p1e', icon: 'chart-bar-square', label: 'Metrics', route: '/projects/alpha/metrics', displayOrder: 5 },
            ],
          },
          {
            id: 'p2', icon: 'folder', label: 'Project Beta', route: '/projects/beta', displayOrder: 2,
            action: { icon: 'ellipsis-horizontal', ariaLabel: 'Project Beta options' },
            children: [
              { id: 'p2a', icon: 'clipboard-document-list', label: 'Plans & Tasks', route: '/projects/beta/plans', displayOrder: 1 },
            ],
          },
          {
            id: 'p3', icon: 'folder', label: 'Project Gamma', route: '/projects/gamma', displayOrder: 3,
            action: { icon: 'ellipsis-horizontal', ariaLabel: 'Project Gamma options' },
            children: [
              { id: 'p3a', icon: 'clipboard-document-list', label: 'Plans & Tasks', route: '/projects/gamma/plans', displayOrder: 1 },
            ],
          },
        ],
      },
      { id: '10', icon: 'cog-6-tooth', label: 'Org Settings', route: '/settings', displayOrder: 10 },
    ],
    activeRoute: '/projects/alpha/plans',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; height: 500px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav [open]="open" [mode]="mode" [theme]="theme" [items]="items" [activeRoute]="activeRoute" (itemActionClick)="itemActionClick($event)"></lc-sidenav>
        <div style="flex: 1; padding: 24px; background: var(--lc-field);">
          <h3 style="margin: 0 0 8px; font-weight: 600;">Plans &amp; Tasks</h3>
          <p style="color: var(--lc-ink-2); font-size: 14px;">Hover over section headers or items to see action buttons.</p>
        </div>
      </div>`,
  }),
};

export const WithBadges: Story = {
  name: 'With Badges',
  parameters: {
    docs: {
      description: {
        story:
          'Navigation items can display a badge with a count or label on the right side. Badges support all tones. Screen readers hear the label and then the badge through `badgeAriaLabel` (default `{value}`, since 3.31): "Tasks 12", "Messages New"; the badge itself is hidden from them.',
      },
    },
  },
  args: {
    open: true,
    mode: 'docked',
    items: [
      { id: '1', icon: 'home', label: 'Dashboard', route: '/dashboard', displayOrder: 1 },
      { id: '2', icon: 'clipboard-document-list', label: 'Tasks', route: '/tasks', displayOrder: 2, badge: { value: 12, tone: 'primary' } },
      { id: '3', icon: 'bell', label: 'Notifications', route: '/notifications', displayOrder: 3, badge: { value: 3, tone: 'danger' } },
      { id: '4', icon: 'envelope', label: 'Messages', route: '/messages', displayOrder: 4, badge: { value: 'New', tone: 'success' } },
      { id: '5', icon: 'users', label: 'Team', route: '/team', displayOrder: 5, children: [
        { id: '5a', icon: 'user-plus', label: 'Pending Invites', route: '/team/invites', displayOrder: 1, badge: { value: 2, tone: 'warning' } },
        { id: '5b', icon: 'shield-check', label: 'Roles', route: '/team/roles', displayOrder: 2 },
      ]},
      { id: '6', icon: 'cog-6-tooth', label: 'Settings', route: '/settings', displayOrder: 6 },
    ],
    activeRoute: '/tasks',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; height: 400px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav [open]="open" [mode]="mode" [items]="items" [activeRoute]="activeRoute"></lc-sidenav>
        <div style="flex: 1; padding: 24px;">
          <h3 style="margin: 0 0 8px; font-weight: 600;">Tasks</h3>
          <p style="color: var(--lc-ink-2); font-size: 14px;">Items can show badges for counts, status, or labels.</p>
        </div>
      </div>`,
  }),
};

export const CollapsedWithGroups: Story = {
  name: 'Collapsed with Groups & Actions',
  parameters: {
    docs: { description: { story: 'Collapsed icon rail with section groups, collapsible items, actions, and badges. Groups are separated by dividers, labels/chevrons/children are hidden.' } },
  },
  args: {
    open: true,
    mode: 'docked',
    collapsed: true,
    theme: 'dark',
    items: [
      { id: '1', icon: 'chart-bar', label: 'Dashboard', route: '/dashboard', displayOrder: 1 },
      { id: '2', icon: 'check-circle', label: 'Tasks', route: '/tasks', displayOrder: 2, badge: { value: 3, tone: 'primary' } },
      {
        id: 'projects-section', icon: '', label: 'Projects', route: '', displayOrder: 3,
        isSection: true,
        action: { icon: 'plus', ariaLabel: 'Add project' },
        children: [
          { id: 'p1', icon: 'folder', label: 'Project Alpha', route: '/projects/alpha', displayOrder: 1 },
          { id: 'p2', icon: 'folder', label: 'Project Beta', route: '/projects/beta', displayOrder: 2 },
          { id: 'p3', icon: 'folder', label: 'Project Gamma', route: '/projects/gamma', displayOrder: 3 },
        ],
      },
      { id: '10', icon: 'cog-6-tooth', label: 'Org Settings', route: '/settings', displayOrder: 10 },
    ],
    activeRoute: '/projects/alpha',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; height: 400px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav [open]="open" [mode]="mode" [collapsed]="collapsed" [theme]="theme" [items]="items" [activeRoute]="activeRoute" (itemActionClick)="itemActionClick($event)"></lc-sidenav>
        <div style="flex: 1; padding: 24px; background: var(--lc-field);">
          <h3 style="margin: 0 0 8px; font-weight: 600;">Project Alpha</h3>
          <p style="color: var(--lc-ink-2); font-size: 14px;">Collapsed sidenav with section groups. Hover icons for labels.</p>
        </div>
      </div>`,
  }),
};

export const CollapsedRailBadges: Story = {
  name: 'Collapsed Rail — Badges',
  parameters: {
    docs: {
      description: {
        story:
          'Badge rendering on the 66 px icon rail, across variants and value widths. ' +
          'The badge sits on the item\'s top-right corner as a compact count bubble ' +
          'and keeps an opaque backdrop plus a ring in the rail color, so it stays ' +
          'readable where a wider value ("99+") reaches over the icon. Shown on both ' +
          'themes because the ring follows `--lc-sidenav-bg`. The labels are hidden on ' +
          'the rail, so the badge text read to screen readers starts with the label ' +
          '(since 3.31): "One digit 3".',
      },
    },
  },
  args: {
    open: true,
    mode: 'docked',
    collapsed: true,
  },
  render: () => ({
    props: {
      items: [
        { id: '1', icon: 'home', label: 'One digit', route: '/a', displayOrder: 1, badge: { value: 3, tone: 'primary' } },
        { id: '2', icon: 'bell', label: 'Two digits', route: '/b', displayOrder: 2, badge: { value: 12, tone: 'danger' } },
        { id: '3', icon: 'mail', label: 'Overflow value', route: '/c', displayOrder: 3, badge: { value: '99+', tone: 'warning' } },
        { id: '4', icon: 'folder', label: 'Text value', route: '/d', displayOrder: 4, badge: { value: 'New', tone: 'success' } },
        { id: '5', icon: 'chart-bar', label: 'Default variant', route: '/e', displayOrder: 5, badge: { value: 7 } },
        { id: '6', icon: 'settings', label: 'No badge', route: '/f', displayOrder: 6 },
      ],
    },
    template: `
      <div style="display: flex; gap: 32px; align-items: flex-start;">
        <div>
          <p style="margin: 0 0 8px; font-size: var(--lc-text-sm); font-weight: 600; color: var(--lc-ink-2);">Dark (default)</p>
          <div style="height: 340px; border-radius: 8px; overflow: hidden;">
            <lc-sidenav [open]="true" mode="docked" [collapsed]="true" theme="dark" [items]="items" activeRoute="/b"></lc-sidenav>
          </div>
        </div>
        <div>
          <p style="margin: 0 0 8px; font-size: var(--lc-text-sm); font-weight: 600; color: var(--lc-ink-2);">Light</p>
          <div style="height: 340px; border-radius: 8px; overflow: hidden;">
            <lc-sidenav [open]="true" mode="docked" [collapsed]="true" theme="light" [items]="items" activeRoute="/b"></lc-sidenav>
          </div>
        </div>
      </div>`,
  }),
};

/** Every badge variant once, the warning one on the current item. */
const themedRailItems = [
  { id: 'dashboard', icon: 'home', label: 'Dashboard', route: '/dashboard', displayOrder: 1, badge: { value: 7 } },
  { id: 'tasks', icon: 'clipboard-document-list', label: 'Tasks', route: '/tasks', displayOrder: 2, badge: { value: 12, tone: 'primary' } },
  { id: 'messages', icon: 'envelope', label: 'Messages', route: '/messages', displayOrder: 3, badge: { value: 'New', tone: 'success' } },
  { id: 'approvals', icon: 'check', label: 'Approvals', route: '/approvals', displayOrder: 4, badge: { value: 3, tone: 'warning' } },
  { id: 'notifications', icon: 'bell', label: 'Notifications', route: '/notifications', displayOrder: 5, badge: { value: 2, tone: 'danger' } },
  { id: 'documents', icon: 'folder', label: 'Documents', route: '/documents', displayOrder: 6, badge: { value: 5, tone: 'info' } },
];

/** Since 3.32: a themed rail's badges take the rail's palette, on either page theme. */
export const ThemedRailBadges: Story = {
  name: 'Themed Rail Badges',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.32 (WCAG 1.4.3): with `theme="light"` or `"dark"` the badges take the rail\'s palette, not the page\'s, like the slot content of a themed `lc-header`. A light rail on a dark page shows the light badges (text at least 5.02:1), a dark rail on a light page the dark ones. On a page of the same theme nothing changes. A root-level token override does not reach a themed rail\'s badges. Switch the toolbar theme to see both pages.',
      },
    },
  },
  render: () => ({
    props: { items: themedRailItems },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px;">
        <div style="display: flex; gap: 16px;">
          <div style="display: flex; height: 320px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
            <lc-sidenav [open]="true" mode="docked" width="240px" [mobileBreakpoint]="0" theme="light" [items]="items" activeRoute="/approvals" ariaLabel="Light rail"></lc-sidenav>
          </div>
          <div style="display: flex; height: 320px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
            <lc-sidenav [open]="true" mode="docked" [collapsed]="true" [mobileBreakpoint]="0" theme="light" [items]="items" activeRoute="/approvals" ariaLabel="Light rail, collapsed"></lc-sidenav>
          </div>
        </div>
        <div style="display: flex; gap: 16px;">
          <div style="display: flex; height: 320px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
            <lc-sidenav [open]="true" mode="docked" width="240px" [mobileBreakpoint]="0" theme="dark" [items]="items" activeRoute="/approvals" ariaLabel="Dark rail"></lc-sidenav>
          </div>
          <div style="display: flex; height: 320px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
            <lc-sidenav [open]="true" mode="docked" [collapsed]="true" [mobileBreakpoint]="0" theme="dark" [items]="items" activeRoute="/approvals" ariaLabel="Dark rail, collapsed"></lc-sidenav>
          </div>
        </div>
      </div>`,
  }),
};

/** German badge names at every level: open assignments, expanded and on the rail. */
const badgeNameItems = [
  { id: 'overview', icon: 'presentation-chart-line', label: 'Übersicht', route: '/uebersicht', displayOrder: 1 },
  {
    id: 'assignments', icon: 'clipboard-document-list', label: 'Offene Zuordnungen', route: '/zuordnungen', displayOrder: 2,
    badge: { value: 12, tone: 'warning' },
  },
  {
    id: 'master-data', icon: 'folder', label: 'Stammdaten', route: '', displayOrder: 3, badge: { value: 1, variant: 'warning' },
    children: [
      { id: 'customers', icon: 'users', label: 'Kunden', route: '/stammdaten/kunden', displayOrder: 1, badge: { value: 1, variant: 'warning' } },
      { id: 'cost-centres', icon: 'calculator', label: 'Kostenstellen', route: '/stammdaten/kostenstellen', displayOrder: 2 },
    ],
  },
  {
    id: 'areas', icon: '', label: 'Bereiche', route: '', displayOrder: 4, isSection: true,
    children: [
      { id: 'invoices', icon: 'wallet', label: 'Rechnungen', route: '/rechnungen', displayOrder: 1, badge: { value: 3, variant: 'primary' } },
      {
        id: 'suppliers', icon: 'truck', label: 'Lieferanten', route: '', displayOrder: 2, badge: { value: 2, tone: 'danger' },
        children: [
          { id: 'statements', icon: 'document-text', label: 'Lieferscheine', route: '/lieferanten/lieferscheine', displayOrder: 1, badge: { value: 2, tone: 'danger' } },
        ],
      },
    ],
  },
];

/** Since 3.31: `badgeAriaLabel` at all six badge sites, expanded and on the collapsed rail. */
export const BadgeAccessibleNameGerman: Story = {
  name: 'Badge Accessible Name (German)',
  parameters: {
    docs: {
      description: {
        story:
          '`badgeAriaLabel="{value} offen"` (since 3.31): every badged item reads its badge after the label from a visually hidden text, at every level (open „Lieferanten“ for the third level); the badge itself is hidden from screen readers, so nothing is read twice and nothing moves. Left expanded: „Offene Zuordnungen 12 offen“. Right the collapsed rail, where the labels are hidden: the hidden text starts with the label, so the rail item is also named „Offene Zuordnungen 12 offen“ (until 3.30 only „12“). The default `{value}` reads „Offene Zuordnungen 12“.',
      },
    },
  },
  render: () => ({
    props: { items: badgeNameItems, activeRoute: '/stammdaten/kunden' },
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; gap: 24px;">
        ${brandRail('badgeAriaLabel="{value} offen" ariaLabel="Hauptnavigation"', '240px', 'overflow: visible; position: relative; z-index: 2;')}
        ${brandRail('[collapsed]="true" badgeAriaLabel="{value} offen" ariaLabel="Hauptnavigation"', '240px', 'overflow: visible; position: relative; z-index: 1;')}
      </div>`,
  }),
};

export const SidebarFirstLayout: Story = {
  name: 'Sidebar-First Layout',
  parameters: {
    docs: { description: { story: 'The sidenav takes full height beside the header. Logo is shown at the top with default `logoSize="md"` (64px brand block, aligned with `<lc-header size="md">`). In docked + expanded mode, the brand row also shows a dedicated chevron button to collapse quickly. For an extra-prominent brand, see *Sidebar-First Layout (Prominent Brand)* below. Since 3.57: the lockup scales down to the room beside the chevron (165 px at a 240 px rail, 181 at 256) and, in the drawer, beside the close button (196 px).' } },
    layout: 'fullscreen',
  },
  render: () => ({
    moduleMetadata: { imports: [HeaderComponent] },
    template: `
      <div style="display: flex; height: 500px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav ${SAMPLE_LOGO} ${SAMPLE_MARK}
          [open]="true"
          mode="docked"
          [showLogo]="true"
          theme="dark"
          width="240px"
          [items]="[
            { id: '1', icon: 'chart-bar', label: 'Dashboard', route: '/dashboard', displayOrder: 1 },
            { id: '2', icon: 'check-circle', label: 'Tasks', route: '/tasks', displayOrder: 2, badge: { value: 3, tone: 'primary' } },
            {
              id: 'projects', icon: '', label: 'Projects', route: '', displayOrder: 3,
              isSection: true,
              action: { icon: 'plus', ariaLabel: 'Add project' },
              children: [
                { id: 'p1', icon: 'folder', label: 'Project Alpha', route: '/projects/alpha', displayOrder: 1,
                  action: { icon: 'ellipsis-horizontal', ariaLabel: 'Options' },
                  children: [
                    { id: 'p1a', icon: 'clipboard-document-list', label: 'Plans & Tasks', route: '/projects/alpha/plans', displayOrder: 1 },
                    { id: 'p1b', icon: 'building-library', label: 'Contracts', route: '/projects/alpha/contracts', displayOrder: 2 },
                    { id: 'p1c', icon: 'document-text', label: 'Documents', route: '/projects/alpha/documents', displayOrder: 3 }
                  ]
                },
                { id: 'p2', icon: 'folder', label: 'Project Beta', route: '/projects/beta', displayOrder: 2,
                  action: { icon: 'ellipsis-horizontal', ariaLabel: 'Options' } },
                { id: 'p3', icon: 'folder', label: 'Project Gamma', route: '/projects/gamma', displayOrder: 3,
                  action: { icon: 'ellipsis-horizontal', ariaLabel: 'Options' } }
              ]
            },
            { id: '10', icon: 'cog-6-tooth', label: 'Org Settings', route: '/settings', displayOrder: 10 }
          ]"
          activeRoute="/projects/alpha/plans">
        </lc-sidenav>
        <div style="display: flex; flex-direction: column; flex: 1; min-width: 0;">
          <lc-header
            title="Farnholm"
            subtitle="Plans & Tasks"
            userName="Clara Bennett"
            userEmail="clara.bennett@example.com"
            contextName="Halmgrund Housing"
            contextLabel="Organization"
            [showThemeButton]="true"
            [showLogo]="false"
          ></lc-header>
          <main style="flex: 1; padding: 24px; overflow-y: auto; background: var(--lc-field);">
            <h2 style="margin: 0 0 12px; font-weight: 600; font-size: 1.25rem;">Plans & Tasks</h2>
            <p style="color: var(--lc-ink-2); font-size: 14px;">Content area with header above. The sidenav owns the full height and logo. Use the logo or the chevron in the brand row to toggle collapsed state.</p>
          </main>
        </div>
      </div>`,
  }),
};

export const SidebarFirstCollapsed: Story = {
  name: 'Sidebar-First Layout (Collapsed)',
  parameters: {
    docs: { description: { story: 'Same sidebar-first layout but with the sidenav collapsed to an icon rail. The logo switches to the emblem automatically.' } },
    layout: 'fullscreen',
  },
  render: () => ({
    moduleMetadata: { imports: [HeaderComponent] },
    template: `
      <div style="display: flex; height: 500px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav ${SAMPLE_LOGO} ${SAMPLE_MARK}
          [open]="true"
          mode="docked"
          [showLogo]="true"
          [collapsed]="true"
          theme="dark"
          [items]="[
            { id: '1', icon: 'chart-bar', label: 'Dashboard', route: '/dashboard', displayOrder: 1 },
            { id: '2', icon: 'check-circle', label: 'Tasks', route: '/tasks', displayOrder: 2, badge: { value: 3, tone: 'primary' } },
            {
              id: 'projects', icon: '', label: 'Projects', route: '', displayOrder: 3,
              isSection: true,
              children: [
                { id: 'p1', icon: 'folder', label: 'Project Alpha', route: '/projects/alpha', displayOrder: 1 },
                { id: 'p2', icon: 'folder', label: 'Project Beta', route: '/projects/beta', displayOrder: 2 },
                { id: 'p3', icon: 'folder', label: 'Project Gamma', route: '/projects/gamma', displayOrder: 3 }
              ]
            },
            { id: '10', icon: 'cog-6-tooth', label: 'Org Settings', route: '/settings', displayOrder: 10 }
          ]"
          activeRoute="/projects/alpha">
        </lc-sidenav>
        <div style="display: flex; flex-direction: column; flex: 1; min-width: 0;">
          <lc-header
            title="Farnholm"
            userName="Clara Bennett"
            userEmail="clara.bennett@example.com"
            contextName="Halmgrund Housing"
            contextLabel="Organization"
            [showThemeButton]="true"
            [showLogo]="false"
          ></lc-header>
          <main style="flex: 1; padding: 24px; overflow-y: auto; background: var(--lc-field);">
            <h2 style="margin: 0 0 12px; font-weight: 600; font-size: 1.25rem;">Project Alpha</h2>
            <p style="color: var(--lc-ink-2); font-size: 14px;">Collapsed sidebar with emblem logo. Click the emblem to expand. Header sits beside the sidenav.</p>
          </main>
        </div>
      </div>`,
  }),
};

export const ResponsiveMobile: Story = {
  name: 'Responsive (Mobile View)',
  parameters: {
    docs: { description: { story: 'On narrow screens (below 768px), the docked sidenav automatically switches to drawer mode with overlay. The hamburger button in the header toggles it. Resize the browser or use Storybook viewport controls to test.' } },
    layout: 'fullscreen',
    viewport: { defaultViewport: 'mobile1' },
  },
  render: () => ({
    moduleMetadata: { imports: [HeaderComponent] },
    props: {
      sidebarOpen: false,
      toggleSidebar() { this['sidebarOpen'] = !this['sidebarOpen']; },
    },
    template: `
      <div style="display: flex; height: 100vh; overflow: hidden;">
        <lc-sidenav ${SAMPLE_LOGO} ${SAMPLE_MARK}
          [open]="sidebarOpen"
          mode="docked"
          [mobileBreakpoint]="9999"
          [showLogo]="true"
          theme="dark"
          width="280px"
          [items]="[
            { id: '1', icon: 'chart-bar', label: 'Dashboard', route: '/dashboard', displayOrder: 1 },
            { id: '2', icon: 'check-circle', label: 'Tasks', route: '/tasks', displayOrder: 2, badge: { value: 3, tone: 'primary' } },
            {
              id: 'projects', icon: '', label: 'Projects', route: '', displayOrder: 3,
              isSection: true,
              action: { icon: 'plus', ariaLabel: 'Add project' },
              children: [
                { id: 'p1', icon: 'folder', label: 'Project Alpha', route: '/projects/alpha', displayOrder: 1 },
                { id: 'p2', icon: 'folder', label: 'Project Beta', route: '/projects/beta', displayOrder: 2 },
                { id: 'p3', icon: 'folder', label: 'Project Gamma', route: '/projects/gamma', displayOrder: 3 }
              ]
            },
            { id: '10', icon: 'cog-6-tooth', label: 'Settings', route: '/settings', displayOrder: 10 }
          ]"
          activeRoute="/dashboard"
          (closed)="sidebarOpen = false">
        </lc-sidenav>
        <div style="display: flex; flex-direction: column; flex: 1; min-width: 0;">
          <lc-header
            title="Farnholm"
            userName="Clara Bennett"
            userEmail="clara.bennett@example.com"
            [showHamburger]="true"
            [showLogo]="false"
            (hamburgerClick)="toggleSidebar()"
          ></lc-header>
          <main style="flex: 1; padding: 16px; overflow-y: auto; background: var(--lc-field);">
            <h2 style="margin: 0 0 12px; font-weight: 600; font-size: 1.25rem;">Dashboard</h2>
            <p style="color: var(--lc-ink-2); font-size: 14px;">On mobile, the sidenav becomes a drawer overlay. Use the hamburger menu to open it. Resize to desktop to see it dock.</p>
          </main>
        </div>
      </div>`,
  }),
};

export const SidebarFirstProminentBrand: Story = {
  name: 'Sidebar-First Layout (Prominent Brand)',
  parameters: {
    docs: {
      description: {
        story:
          'Extra-prominent brand block via `logoSize="lg"` (80px). Pair with `<lc-header size="lg">` so the header lines up with the taller brand area. The brand row keeps the dedicated chevron collapse button for quick toggling. The default `md` size (64px) is shown in *Sidebar-First Layout* above. Since 3.57: the lockup scales down to the room beside the chevron (165 px at a 240 px rail, 181 at 256) and, in the drawer, beside the close button (196 px).',
      },
    },
    layout: 'fullscreen',
  },
  render: () => ({
    moduleMetadata: { imports: [HeaderComponent] },
    template: `
      <div style="display: flex; height: 520px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav ${SAMPLE_LOGO} ${SAMPLE_MARK}
          [open]="true"
          mode="docked"
          [showLogo]="true"
          logoSize="lg"
          theme="dark"
          width="256px"
          [items]="[
            { id: '1', icon: 'chart-bar', label: 'Dashboard', route: '/dashboard', displayOrder: 1 },
            { id: '2', icon: 'check-circle', label: 'Tasks', route: '/tasks', displayOrder: 2, badge: { value: 3, tone: 'primary' } },
            {
              id: 'projects', icon: '', label: 'Projects', route: '', displayOrder: 3,
              isSection: true,
              action: { icon: 'plus', ariaLabel: 'Add project' },
              children: [
                { id: 'p1', icon: 'folder', label: 'Project Alpha', route: '/projects/alpha', displayOrder: 1 },
                { id: 'p2', icon: 'folder', label: 'Project Beta', route: '/projects/beta', displayOrder: 2 }
              ]
            },
            { id: '10', icon: 'cog-6-tooth', label: 'Org Settings', route: '/settings', displayOrder: 10 }
          ]"
          activeRoute="/dashboard">
        </lc-sidenav>
        <div style="display: flex; flex-direction: column; flex: 1; min-width: 0;">
          <lc-header
            userName="Clara Bennett"
            userEmail="clara.bennett@example.com"
            contextName="Farnholm"
            contextLabel="Organization"
            size="lg"
            [showHamburger]="true"
            [showLogo]="false"
          ></lc-header>
          <main style="flex: 1; padding: 24px; overflow-y: auto; background: var(--lc-field);">
            <h2 style="margin: 0 0 8px; font-weight: 700; font-size: 1.5rem;">Dashboard</h2>
            <p style="color: var(--lc-ink-2); font-size: 14px;">Overview of project activity, tasks, and key metrics.</p>
          </main>
        </div>
      </div>`,
  }),
};

/** The side navigation on the page: no rail, 48 px pills, the current one on the selected tint. */
export const TransparentOnThePage: Story = {
  parameters: { lang: 'de' },
  name: 'Transparent (on the page)',
  args: {
    open: true,
    mode: 'docked',
    variant: 'transparent',
    width: '248px',
    mobileBreakpoint: 0,
    ariaLabel: 'Hauptnavigation',
    items: [
      { id: 'overview', icon: 'sun', label: 'Übersicht', route: '/', displayOrder: 1 },
      { id: 'projects', icon: 'folder', label: 'Projekte', route: '/projects', displayOrder: 2 },
    ],
    activeRoute: '/',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; height: 320px; background: var(--lc-sheet); border: 1px solid var(--lc-hairline); border-radius: 12px; overflow: hidden;">
        <lc-sidenav [open]="open" [mode]="mode" [variant]="variant" [width]="width" [mobileBreakpoint]="mobileBreakpoint"
                    [ariaLabel]="ariaLabel" [items]="items" [activeRoute]="activeRoute" />
        <div style="flex: 1; padding: 48px 24px; color: var(--lc-ink-2);">Page</div>
      </div>`,
  }),
};

/** An empty routed page for the story's own router. */
@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class RouterMatchedPageComponent {}

/**
 * No `activeRoute`: the sidenav follows the router. The story has its own
 * router on the iframe's hash, so the links really navigate.
 */
export const RouterMatched: Story = {
  name: 'Router-matched current item',
  decorators: [
    applicationConfig({
      providers: [provideRouter([{ path: '**', component: RouterMatchedPageComponent }], withHashLocation())],
    }),
  ],
  args: {
    open: true,
    mode: 'docked',
    variant: 'transparent',
    width: '248px',
    mobileBreakpoint: 0,
    ariaLabel: 'Hauptnavigation',
    items: [
      { id: 'overview', icon: 'sun', label: 'Übersicht', route: '/', displayOrder: 1 },
      { id: 'projects', icon: 'folder', label: 'Projekte', route: '/projects', displayOrder: 2 },
      { id: 'members', icon: 'users', label: 'Mitglieder', route: '/projects/members', displayOrder: 3 },
      { id: 'settings', icon: 'settings', label: 'Einstellungen', route: '/settings', displayOrder: 4 },
    ],
  },
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Without `activeRoute` the sidenav follows the router: the link whose route equals the URL\'s path is the current item, otherwise the one with the longest route the path starts with (`/` only on `/`). Exactly one link is current, and it is both painted current and announced with `aria-current="page"`. Click *Mitglieder*: only it is current — 3.4 painted *Projekte* too.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; height: 360px; background: var(--lc-sheet); border: 1px solid var(--lc-hairline); border-radius: 12px; overflow: hidden;">
        <lc-sidenav [open]="open" [mode]="mode" [variant]="variant" [width]="width" [mobileBreakpoint]="mobileBreakpoint"
                    [ariaLabel]="ariaLabel" [items]="items" />
        <div style="flex: 1; padding: 48px 24px; color: var(--lc-ink-2);">Page</div>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('link', { name: 'Mitglieder' }));
    await new Promise((resolve) => setTimeout(resolve, 50));
    const current = canvasElement.querySelectorAll('a[aria-current="page"]');
    await expect(current).toHaveLength(1);
    await expect(current[0].textContent?.trim()).toBe('Mitglieder');
    const painted = canvasElement.querySelectorAll('.lc-sidenav__nav-item--active');
    await expect(painted).toHaveLength(1);
    await expect(painted[0]).toBe(current[0]);
    // Leave the current item without the click's focus ring, so the canvas shows its plain look.
    (current[0] as HTMLElement).blur();
  },
};

/** German destinations of the text-brand stories. */
const germanItems = [
  { id: 'overview', icon: 'home', label: 'Übersicht', route: '/', displayOrder: 1 },
  { id: 'costs', icon: 'banknotes', label: 'Kosten', route: '/kosten', displayOrder: 2 },
  { id: 'cost-centres', icon: 'calculator', label: 'Kostenstellen', route: '/kostenstellen', displayOrder: 3 },
  { id: 'contracts', icon: 'document-text', label: 'Verträge', route: '/vertraege', displayOrder: 4 },
  { id: 'reports', icon: 'chart-pie', label: 'Berichte', route: '/berichte', displayOrder: 5 },
  { id: 'settings', icon: 'cog-6-tooth', label: 'Einstellungen', route: '/einstellungen', displayOrder: 6 },
];

/**
 * A docked rail of 240 px (or `width`) in a 480 px frame: tall enough for the
 * brand, six items and the collapse button (the panel scrolls when shorter).
 * `frame` styles the frame: a collapsed rail's tooltips need `overflow: visible`
 * and a z-index above the frame to its right.
 */
const brandRail = (attrs: string, width = '240px', frame = 'overflow: hidden;') => `
  <div style="display: flex; height: 480px; border: 1px solid var(--lc-hairline); border-radius: 8px; ${frame} flex: 0 0 auto;">
    <lc-sidenav [open]="true" mode="docked" width="${width}" [mobileBreakpoint]="0" [items]="items" [activeRoute]="activeRoute"
                ${attrs} />
  </div>`;

/** Since 3.14: the text brand on the light and the dark rail. */
export const TextBrand: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`brandName="Farnholm Workspace" brandIcon="presentation-chart-line"`: one link to home (`routerLink="/"`, or a plain `brandHref`) with a 32 px tile on the icon column and the name. The block is as high as the image logo (`logoSize="md"`: 64 px, the height of `lc-header size="md"`). The tile takes `--lc-sidenav-brand-tile-bg` / `-fg` (defaults `--lc-fill` / `--lc-on-fill`, the same in both themes). Left `theme="light"`, right `theme="dark"`.',
      },
    },
  },
  render: () => ({
    props: { items: standardItems, activeRoute: '/dashboard' },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 24px;">
        ${brandRail('theme="light" brandName="Farnholm Workspace" brandIcon="presentation-chart-line" brandAriaLabel="Farnholm Workspace – home" ariaLabel="Main navigation"')}
        ${brandRail('theme="dark" brandName="Farnholm Workspace" brandIcon="presentation-chart-line" brandAriaLabel="Farnholm Workspace – home" ariaLabel="Main navigation"')}
      </div>`,
  }),
};

/** Since 3.14: the collapse button at the bottom of the rail; collapsed, the brand shows only its tile. */
export const TextBrandCollapsedVsExpanded: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`showCollapseToggle`: a 44 px button at the bottom of the rail, on the icon column in both states, collapses and expands it; the brand stays a link and never toggles. Collapsed, the brand shows only its tile (the name stays the accessible name and shows as a tooltip on hover and focus). Right: no `brandIcon`, so the tile shows the first letter.',
      },
    },
  },
  render: () => ({
    props: { items: standardItems, activeRoute: '/dashboard' },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 24px;">
        ${brandRail('brandName="Farnholm Workspace" brandIcon="presentation-chart-line" brandAriaLabel="Farnholm Workspace – home" [showCollapseToggle]="true" ariaLabel="Main navigation"', '240px', 'overflow: visible; position: relative; z-index: 3;')}
        ${brandRail('[collapsed]="true" brandName="Farnholm Workspace" brandIcon="presentation-chart-line" brandAriaLabel="Farnholm Workspace – home" [showCollapseToggle]="true" ariaLabel="Main navigation"', '240px', 'overflow: visible; position: relative; z-index: 2;')}
        ${brandRail('[collapsed]="true" brandName="Farnholm Workspace" brandAriaLabel="Farnholm Workspace – home" [showCollapseToggle]="true" ariaLabel="Main navigation"', '240px', 'overflow: visible; position: relative; z-index: 1;')}
      </div>`,
  }),
};

/** Since 3.14: long German brand names on the 240 px dark rail. */
export const TextBrandGerman: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`lang="de"`: "Farnholm Projektsteuerung" wraps to two lines at 240 px; "Projektteammitgliederverwaltung" is hyphenated (`hyphens: auto` needs the `lang`) and clamped at two lines. Neither overflows, and the full name stays the accessible name. The collapse button and the brand take German labels (`collapseAriaLabel`, `expandAriaLabel`, `brandAriaLabel`).',
      },
    },
  },
  render: () => ({
    props: { items: germanItems, activeRoute: '/kosten' },
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; gap: 24px;">
        ${brandRail('theme="dark" brandName="Farnholm Projektsteuerung" brandIcon="presentation-chart-line" brandAriaLabel="Farnholm Projektsteuerung – Startseite" [showCollapseToggle]="true" collapseAriaLabel="Navigation nach links einklappen" expandAriaLabel="Navigation ausklappen" ariaLabel="Hauptnavigation"')}
        ${brandRail('theme="dark" brandName="Projektteammitgliederverwaltung" brandIcon="users" ariaLabel="Hauptnavigation"')}
      </div>`,
  }),
};

/** Since 3.14: the text brand in the drawer, German, with the close button beside it. */
export const TextBrandDrawerGerman: Story = {
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'In the drawer the brand and the 40 px close button share the 64 px block (brand first in the DOM, then close, then the items; focus starts on close). A click on the brand closes the drawer on a phone, as the items do.',
      },
    },
  },
  render: () => ({
    props: { items: germanItems },
    template: `
      <div lang="de" style="min-height: 100vh;">
        <lc-sidenav [open]="true" mode="drawer" theme="dark" [items]="items" activeRoute="/kosten"
                    brandName="Farnholm Projektsteuerung" brandIcon="presentation-chart-line"
                    brandAriaLabel="Farnholm Projektsteuerung – Startseite"
                    closeAriaLabel="Navigation schließen" ariaLabel="Hauptnavigation" />
      </div>`,
  }),
};

/** The *Focus return (since 3.35)* destinations. */
const focusReturnItems = [
  { id: 'overview', icon: 'home', label: 'Übersicht', route: '/uebersicht', displayOrder: 1 },
  { id: 'month', icon: 'calendar', label: 'Monatsstand', route: '/monatsstand', displayOrder: 2 },
  { id: 'cost-centres', icon: 'folder', label: 'Kostenstellen', route: '/kostenstellen', displayOrder: 3 },
  { id: 'settings', icon: 'cog-6-tooth', label: 'Einstellungen', route: '/einstellungen', displayOrder: 4 },
];

/**
 * Since 3.35: the trigger is passed as `returnFocusTo`, so the focus returns to
 * it after the drawer closed, also in WebKit, where a tap doesn't focus a
 * button.
 */
export const ReturnFocusTo: Story = {
  name: 'Focus return (since 3.35)',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.35: drawer mode. The bar\'s icon button „Navigation öffnen“ is passed as `returnFocusTo`, so after „Navigation schließen“, Escape or the backdrop the focus is on the trigger\'s button again; on a phone an item or brand tap closes the drawer through `closed` and returns the focus the same way. Without it, a WebKit tap leaves `body` focused at open, and the focus falls to `body` on close. The trigger is the `<lc-button>` host (`$event.currentTarget` of its click); the sidenav hands the focus to the `<button>` inside it. Since 3.36 `lc-header`\'s `hamburgerClick` carries the hamburger\'s `<button>` to pass the same way (see *Navigation / Header / Hamburger Focus Return*).',
      },
      story: { inline: false, height: '480px' },
    },
  },
  render: () => ({
    props: { items: focusReturnItems, navOpen: false, navTrigger: null },
    template: `
      <div lang="de" style="min-height: 100vh;">
        <div style="display: flex; align-items: center; padding: 8px 16px; border-bottom: 1px solid var(--lc-hairline);">
          <lc-button variant="ghost" [iconOnly]="true" ariaLabel="Navigation öffnen"
            (click)="navTrigger = $any($event.currentTarget); navOpen = true">
            <lc-icon name="bars-3" size="sm" [decorative]="true"></lc-icon>
          </lc-button>
        </div>
        <lc-sidenav [open]="navOpen" mode="drawer" [items]="items" activeRoute="/monatsstand"
          ariaLabel="Hauptnavigation" closeAriaLabel="Navigation schließen"
          [returnFocusTo]="navTrigger" (closed)="navOpen = false" />
      </div>`,
  }),
};

/** Since 3.16: two finance entries in a section; `wallet` and `building-bank` are in the inline set. */
export const FinanceDestination: Story = {
  name: 'Finance Destination',
  parameters: {
    docs: {
      description: {
        story:
          'The section „Bereiche“ with Rechnungen (`wallet`, current) and Buchhaltung (`building-bank`). Both glyphs are in the inline set since 3.16, so they render without a request, in prerendered HTML too.',
      },
    },
  },
  render: () => ({
    props: {
      items: [
        {
          id: 'areas', icon: '', label: 'Bereiche', route: '', displayOrder: 1,
          isSection: true,
          children: [
            { id: 'invoices', icon: 'wallet', label: 'Rechnungen', route: '/rechnungen', displayOrder: 1 },
            { id: 'accounting', icon: 'building-bank', label: 'Buchhaltung', route: '/buchhaltung', displayOrder: 2 },
          ],
        },
      ],
      activeRoute: '/rechnungen',
    },
    template: `
      <div lang="de">
        ${brandRail('theme="light" ariaLabel="Hauptnavigation"')}
      </div>`,
  }),
};

// ── 3.44 ─────────────────────

/** A 20 px glyph as an image icon (`iconUrl`) for the stories. */
const IMAGE_ICON =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><rect x="2" y="2" width="16" height="16" rx="4" fill="#7c5cc4"/><path d="M6 10h8M10 6v8" stroke="#fff" stroke-width="2"/></svg>',
  );

/** The frame of the 3.44 stories: docked (a drawer below 768 px, open). */
const rowStatesFrame = (attrs: string, frame = 'overflow: hidden;') => `
  <div style="display: flex; height: 520px; border: 1px solid var(--lc-hairline); border-radius: 8px; ${frame}">
    <lc-sidenav [open]="true" mode="docked" width="280px" [items]="items" ${attrs} />
    <div style="flex: 1; padding: 24px; color: var(--lc-ink-2);">{{ status }}</div>
  </div>`;

/** Since 3.44: entries that start an action, one current, one busy. */
export const ActionItems: Story = {
  name: 'Action Items',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.44: `kind: \'action\'` items are buttons that emit `itemClick` only (pass `route: \'\'`); the app sets `current` („Fenster öffnen“ is current, `aria-current="page"`). „Berichte erzeugen“ is `loading`: the spinner replaces its icon, it has `aria-busy` and `aria-disabled`, keeps its place and focus, ignores click, Enter and Space, and reads „Berichte erzeugen Wird geladen“ (`loadingLabel`). Kostenstellen and Leistungsverrechnung are router links as before. Docked at 1024 px and wider, the open drawer at 360 px.',
      },
    },
  },
  render: () => ({
    props: {
      status: 'Arbeitsbereich',
      items: [
        { id: 'kst', icon: 'building-bank', label: 'Kostenstellen', route: '/kostenstellen', displayOrder: 1 },
        { id: 'lv', icon: 'arrow-path', label: 'Leistungsverrechnung', route: '/leistungsverrechnung', displayOrder: 2 },
        { id: 'open', icon: 'file', label: 'Fenster öffnen', route: '', kind: 'action', current: true, displayOrder: 3 },
        { id: 'reports', icon: 'chart-bar', label: 'Berichte erzeugen', route: '', kind: 'action', loading: true, displayOrder: 4 },
        { id: 'import', icon: 'arrow-down', label: 'Daten importieren', route: '', kind: 'action', displayOrder: 5 },
      ],
    },
    template: `<div lang="de">${rowStatesFrame('ariaLabel="Bereiche" loadingLabel="Wird geladen" closeAriaLabel="Navigation schließen" (itemClick)="status = $event.label"')}</div>`,
  }),
};

/** Since 3.44: the row states on the 66 px rail. */
export const CollapsedRailStates: Story = {
  name: 'Collapsed Rail States',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.44: on the collapsed rail the busy spinner sits in the 22 px icon box, a disabled item is dimmed (not its focus ring) and shows its reason as the kit tooltip below it on hover and focus (the label tooltip stays on the right), the hint is hidden (the name keeps it out, as on the rail today), and the badge „56/60“ is read as „Incidents 56 von 60 geladen“ (`badge.ariaLabel`). The frame is `overflow: visible` so the tooltips can leave it.',
      },
    },
  },
  render: () => ({
    props: {
      status: '',
      items: [
        { id: 'start', icon: 'home', label: 'Start', route: '/start', displayOrder: 1 },
        { id: 'reports', icon: 'chart-bar', label: 'Berichte', route: '/berichte', loading: true, displayOrder: 2 },
        { id: 'views', icon: 'eye', label: 'Darstellungen', route: '/darstellungen', disabled: true, disabledReason: 'Kein Recht für diesen Bereich', displayOrder: 3 },
        { id: 'kst', icon: 'building-bank', label: 'Kostenstellen', route: '/kostenstellen', hint: 'Desktop-App', displayOrder: 4 },
        { id: 'inc', icon: 'bell', label: 'Incidents', route: '/incidents', badge: { value: '56/60', tone: 'primary', ariaLabel: '56 von 60 geladen' }, displayOrder: 5 },
      ],
    },
    template: `
      <div lang="de" style="display: flex; height: 400px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: visible;">
        <lc-sidenav [open]="true" mode="docked" [collapsed]="true" [mobileBreakpoint]="0" [items]="items" ariaLabel="Bereiche"
                    loadingLabel="Wird geladen" expandAriaLabel="Navigation ausklappen" />
        <div style="flex: 1;"></div>
      </div>`,
  }),
};

/** The app side of children on demand (since 3.44): load on `expandRequest`. */
@Component({
  selector: 'lc-sidenav-lazy-children-demo',
  standalone: true,
  imports: [SidenavComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" style="display: flex; height: 480px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
      <lc-sidenav [open]="true" mode="docked" width="280px" [items]="items()" ariaLabel="Bereiche"
                  childrenLoadingLabel="Wird geladen …" closeAriaLabel="Navigation schließen" (expandRequest)="load($event)" />
      <p role="status" style="flex: 1; margin: 0; padding: 24px; color: var(--lc-ink-2);">{{ status() }}</p>
    </div>
  `,
})
class SidenavLazyChildrenDemoComponent {
  protected readonly status = signal('');
  protected readonly items = signal<NavigationItem[]>([
    { id: 'start', icon: 'home', label: 'Start', route: '/start', displayOrder: 1 },
    { id: 'contracts', icon: 'file', label: 'Verträge', route: '', hasChildren: true, displayOrder: 2 },
    { id: 'archive', icon: 'clipboard', label: 'Archiv', route: '', hasChildren: true, displayOrder: 3 },
  ]);

  protected load(item: NavigationItem): void {
    this.patch(item.id, { childrenLoading: true });
    // „Verträge“ stays loading (the story's open group); „Archiv“ loads after 600 ms.
    if (item.id !== 'archive') return;
    setTimeout(() => {
      this.patch(item.id, {
        childrenLoading: false,
        children: ['2024', '2025', '2026'].map((year, i) => ({ id: `archive-${year}`, icon: 'file', label: year, route: `/archiv/${year}`, displayOrder: i + 1 })),
      });
      this.status.set('Archiv: 3 Einträge geladen');
    }, 600);
  }

  private patch(id: string, change: Partial<NavigationItem>): void {
    this.items.update((items) => items.map((i) => (i.id === id ? { ...i, ...change } : i)));
  }
}

/** Since 3.44: groups whose children load on demand. */
export const LazyChildren: Story = {
  name: 'Lazy Children',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.44: `hasChildren` groups show the chevron before they have children. Opening one emits `expandRequest`; the app sets `childrenLoading` (a loading row „Wird geladen …“ and `aria-busy` on the children area) and then supplies `children`. „Verträge“ is open and still loading; open „Archiv“: its three children arrive after 600 ms, the focus stays on the group, and the app announces the result in its own `role="status"`.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SidenavLazyChildrenDemoComponent] },
    template: `<lc-sidenav-lazy-children-demo />`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const group = [...canvasElement.querySelectorAll<HTMLButtonElement>('.lc-sidenav__nav-item--parent')].find((b) => b.textContent?.includes('Verträge'));
    group?.click();
  },
};

/** Since 3.44: hints, disabled items with a reason and a muted item, German. */
export const HintsAndReasonsGerman: Story = {
  name: 'Hints And Reasons (German)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.44: a right-aligned `hint` beside the label (12 px, the section ink at rest, the item ink on hover and when current): „Desktop-App“ beside Kostenstellen and its badge; „Editor in der Desktop-App“ shrinks first with an ellipsis (full text in `title`) next to a badge and a chevron, which never move out. Two `disabled` items with a `disabledReason` stay in place, dimmed, focusable, and show „Kein Recht für diesen Bereich“ as the tooltip on hover and focus (`aria-describedby`). „Verträge“ is `muted`: quieter at rest, still a link. Open drawer at 360 px.',
      },
    },
  },
  render: () => ({
    props: {
      status: '',
      items: [
        { id: 'kst', icon: 'building-bank', label: 'Kostenstellen', route: '/kostenstellen', hint: 'Desktop-App', badge: { value: 3 }, displayOrder: 1 },
        {
          id: 'nav', icon: 'settings', label: 'Navigation', route: '', hint: 'Editor in der Desktop-App', badge: { value: 3 }, displayOrder: 2,
          children: [{ id: 'nav-1', icon: 'file', label: 'Menüs', route: '/navigation/menues', displayOrder: 1 }],
        },
        { id: 'lv', icon: 'arrow-path', label: 'Leistungsverrechnung', route: '/leistungsverrechnung', hint: 'kein Recht', disabled: true, disabledReason: 'Kein Recht für diesen Bereich', displayOrder: 3 },
        { id: 'views', icon: 'eye', label: 'Darstellungen', route: '/darstellungen', disabled: true, disabledReason: 'Kein Recht für diesen Bereich', displayOrder: 4 },
        { id: 'contracts', icon: 'file', label: 'Verträge', route: '/vertraege', muted: true, displayOrder: 5 },
        { id: 'reports', icon: 'chart-bar', label: 'Berichte', route: '/berichte', displayOrder: 6 },
      ],
    },
    template: `<div lang="de">${rowStatesFrame('ariaLabel="Bereiche" activeRoute="/kostenstellen" closeAriaLabel="Navigation schließen"')}</div>`,
  }),
};

/** Since 3.44: an area rail with a brand second line, a chosen letter, extra routes, tooltips and an image icon. */
export const AreaRailGerman: Story = {
  name: 'Area Rail (German)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.44: `theme="dark"`, `brandName="Farnholm"` with `brandSubtitle="Einstellungen"` (one line each; the link reads „Farnholm Einstellungen“) and `brandLetter="F"` in the tile. Sections „Arbeit“ and „Anpassung“. „Pflanzen“ is current through one of its `matchRoutes` (`activeRoute="/vorgang"`), the area owning several addresses. „Oberfläche“ has a `tooltip`; „Erweiterungen“ an `iconUrl` image (`alt=""`, 20 px).',
      },
    },
  },
  render: () => ({
    props: {
      status: '',
      items: [
        {
          id: 'work', icon: '', label: 'Arbeit', route: '', isSection: true, displayOrder: 1,
          children: [
            { id: 'inc', icon: 'bell', label: 'Incidents', route: '/incidents', displayOrder: 1 },
            { id: 'cls', icon: 'clipboard', label: 'Pflanzen', route: '/pflanzen', matchRoutes: ['/vorgang', '/fenster'], displayOrder: 2 },
          ],
        },
        {
          id: 'custom', icon: '', label: 'Anpassung', route: '', isSection: true, displayOrder: 2,
          children: [
            { id: 'ui', icon: 'device-desktop', label: 'Oberfläche', route: '/oberflaeche', tooltip: 'Masken, Menüs und Darstellungen', displayOrder: 1 },
            { id: 'ext', icon: '', iconUrl: IMAGE_ICON, label: 'Erweiterungen', route: '/erweiterungen', displayOrder: 2 },
          ],
        },
      ],
    },
    template: `<div lang="de">${rowStatesFrame('theme="dark" activeRoute="/vorgang" ariaLabel="Bereiche" brandName="Farnholm" brandSubtitle="Einstellungen" brandLetter="F" brandHref="/" closeAriaLabel="Navigation schließen"', 'overflow: visible;')}</div>`,
  }),
};

/** Since 3.44: a badge with two numbers and a tooltip; the context-menu hook. */
export const CountsAndContextMenu: Story = {
  name: 'Counts And Context Menu',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.44: the badge „56/60“ has its own `ariaLabel` („56 of 60 loaded“, read instead of `badgeAriaLabel`) and a `tooltip` that joins the item’s tooltip after „ · “. Right-click an item, or press Shift+F10 or the Menu key on it: `itemContextMenu` emits `{ item, event }` once and the kit prevents nothing (the line on the right shows the last one). iOS fires no `contextmenu`: pair it with the item’s `action` button.',
      },
    },
  },
  render: () => ({
    props: {
      status: 'Context menu: –',
      items: [
        { id: 'inc', icon: 'bell', label: 'Incidents', route: '/incidents', tooltip: 'Loaded today, 06:00', badge: { value: '56/60', tone: 'primary', ariaLabel: '56 of 60 loaded', tooltip: '4 still loading' }, displayOrder: 1 },
        { id: 'orders', icon: 'shopping-bag', label: 'Orders', route: '/orders', badge: { value: 12 }, action: { icon: 'dots', ariaLabel: 'Orders actions' }, displayOrder: 2 },
        { id: 'settings', icon: 'settings', label: 'Settings', route: '/settings', displayOrder: 3 },
      ],
    },
    template: `
      <div style="display: flex; flex-wrap: wrap; height: 400px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: visible;">
        <lc-sidenav [open]="true" mode="docked" width="260px" [mobileBreakpoint]="0" [items]="items" activeRoute="/orders"
                    (itemContextMenu)="status = 'Context menu: ' + $event.item.label" />
        <p role="status" style="flex: 1; margin: 0; padding: 24px; color: var(--lc-ink-2);">{{ status }}</p>
      </div>`,
  }),
};

/**
 * Since 3.45: foldable sections and the long press on touch. A second
 * collapsible level stays out (tree semantics; see `lc-tree-view`).
 */
export const FoldableSections: Story = {
  name: 'Foldable Sections',
  parameters: {
    docs: {
      description: {
        story:
          'Sections with `collapsible: true` get a disclosure button in their `h2` (`aria-expanded`, `aria-controls` → the list); „Auswertungen“ starts folded through `collapsedSections` (two-way). Navigating to an item in a folded section unfolds it; the rail ignores folding. With `contextMenuOnLongPress` a 500 ms touch hold on an item emits `itemContextMenu` (the line on the right shows the last one), suppresses the iOS callout and the click after it. Since 3.47: groups nest to any depth (*Deep Tree*) with the same disclosure buttons; the depth is not announced (tree semantics — `role="tree"`, `aria-level`, arrow keys — would change every sidenav’s screen-reader model; `lc-tree-view` covers a tree).',
      },
    },
    controls: { include: ['collapsedSections', 'contextMenuOnLongPress'] },
  },
  args: {
    collapsedSections: ['reports'],
    contextMenuOnLongPress: true,
  },
  render: (args) => ({
    props: {
      ...args,
      status: 'Kontextmenü: –',
      items: [
        {
          id: 'master', icon: '', label: 'Stammdaten', route: '', displayOrder: 1, isSection: true, collapsible: true,
          children: [
            { id: 'cc', icon: 'building-library', label: 'Kostenstellen', route: '/kostenstellen', displayOrder: 1 },
            { id: 'keys', icon: 'percent-badge', label: 'Leistungsverrechnungsschlüssel', route: '/schluessel', displayOrder: 2 },
          ],
        },
        {
          id: 'reports', icon: '', label: 'Auswertungen', route: '', displayOrder: 2, isSection: true, collapsible: true,
          children: [
            { id: 'monthly', icon: 'chart-bar', label: 'Monatsbericht', route: '/monat', displayOrder: 1 },
            { id: 'forecast', icon: 'presentation-chart-line', label: 'Prognose', route: '/prognose', displayOrder: 2 },
          ],
        },
        {
          id: 'admin', icon: '', label: 'Verwaltung', route: '', displayOrder: 3, isSection: true, collapsible: true,
          children: [
            { id: 'users', icon: 'users', label: 'Benutzer und Rollen', route: '/benutzer', displayOrder: 1 },
            { id: 'settings', icon: 'settings', label: 'Einstellungen', route: '/einstellungen', displayOrder: 2 },
          ],
        },
      ],
    },
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; height: 520px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: visible;">
        <lc-sidenav [open]="true" mode="docked" width="280px" [mobileBreakpoint]="0" [items]="items" activeRoute="/kostenstellen"
                    ariaLabel="Seitennavigation" [(collapsedSections)]="collapsedSections" [contextMenuOnLongPress]="contextMenuOnLongPress"
                    (itemContextMenu)="status = 'Kontextmenü: ' + $event.item.label" />
        <p role="status" style="flex: 1; min-width: 12rem; margin: 0; padding: 24px; color: var(--lc-ink-2);">{{ status }}</p>
      </div>`,
  }),
};

/** Since 3.47: an area picker and a search in the slot, the search marking the labels. */
@Component({
  selector: 'lc-sidenav-top-slot-demo',
  standalone: true,
  imports: [SidenavComponent, SelectComponent, SearchInputComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      lang="de"
      style="display: flex; flex-wrap: wrap; height: 560px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;
             --lc-sidenav-backdrop: color-mix(in srgb, var(--lc-fill-active) 60%, transparent);"
    >
      <lc-sidenav [open]="true" mode="docked" [items]="items" activeRoute="/rechnungseingang" [highlight]="query()"
                  brandName="Farnholm" brandSubtitle="Arbeitsbereich" brandRoute="/start"
                  ariaLabel="Hauptnavigation" closeAriaLabel="Navigation schließen">
        <lc-select sidenav-top ariaLabel="Bereich" [options]="areas" [clearable]="false" [(ngModel)]="area" />
        <lc-search-input sidenav-top ariaLabel="Navigation durchsuchen" placeholder="Navigation durchsuchen" clearAriaLabel="Suche leeren"
                         [debounceMs]="0" [(value)]="query" />
      </lc-sidenav>
      <p role="status" style="flex: 1; min-width: 12rem; margin: 0; padding: 24px; color: var(--lc-ink-2);">Suche: „{{ query() }}“</p>
    </div>
  `,
})
class SidenavTopSlotDemoComponent {
  protected readonly query = signal('rech');
  protected area = 'work';
  protected readonly areas: SelectOption[] = [
    { value: 'work', label: 'Arbeitsbereich' },
    { value: 'custom', label: 'Einstellungen' },
  ];
  protected readonly items: NavigationItem[] = [
    { id: 'start', icon: 'home', label: 'Start', route: '/start', displayOrder: 1 },
    {
      id: 'invoices', icon: 'file', label: 'Rechnungen', route: '', displayOrder: 2,
      children: [
        { id: 'in', icon: 'file', label: 'Rechnungseingangsprüfung Lieferantenstammdaten', route: '/rechnungseingang', displayOrder: 1 },
        { id: 'out', icon: 'file', label: 'Rechnungsausgang', route: '/rechnungsausgang', displayOrder: 2 },
      ],
    },
    { id: 'contracts', icon: 'clipboard', label: 'Verträge', route: '/vertraege', displayOrder: 3 },
    { id: 'reports', icon: 'chart-bar', label: 'Berichte und Abrechnungen', route: '/berichte', displayOrder: 4 },
    { id: 'settings', icon: 'settings', label: 'Einstellungen', route: '/einstellungen', displayOrder: 5 },
  ];
}

/** Since 3.47: the slot between the brand and the items. */
export const TopSlot: Story = {
  name: 'Top Slot',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.47: `[sidenav-top]` content sits between the brand and the items: an `lc-select` „Bereich“ and an `lc-search-input` „Navigation durchsuchen“, on the nav gutter (10 px), 8 px apart, 17 px above the items; it scrolls with the items, is hidden on the collapsed rail, and is inside the drawer (at 360 px: brand, ×, slot, items in this tab order). Without content nothing is drawn. The search is bound to `highlight`: every „rech“ in a label is marked (bold, underlined, in the label’s ink). The long label „Rechnungseingangsprüfung Lieferantenstammdaten“ ends in „…“ and gets its full text as `title` when the pointer enters it. The brand links to `brandRoute="/start"`. The drawer’s backdrop is `--lc-sidenav-backdrop: color-mix(in srgb, var(--lc-fill-active) 60%, transparent)`. Docked from 768 px, the open drawer below.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SidenavTopSlotDemoComponent] },
    template: `<lc-sidenav-top-slot-demo />`,
  }),
};

/** A coloured customer mark, drawn white on the petrol rail through `--lc-sidenav-brand-logo-filter`. */
const CUSTOMER_LOGO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="9" cy="12" r="7" fill="#e4572e"/><rect x="12" y="5" width="10" height="14" rx="2" fill="#2e86ab"/></svg>',
  );

/** Since 3.47: a customer's rail and the settings rail. */
export const BrandAndHooks: Story = {
  name: 'Brand And Hooks',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.47: left, „Wohnbau Halmgrund“: the petrol rail of *App Shell › Full Height Nav* (`theme="dark"`, `--lc-sidenav-bg: var(--lc-fill-active)`, `-hover-bg: var(--lc-fill-hover)`, `-active-bg: var(--lc-fill)`, `-active-fg` / `-active-icon` / `-active-indicator: var(--lc-on-fill)`) with the new hooks `--lc-sidenav-focus-ring: var(--lc-on-fill)` (9.35:1 on the rail, 6.21:1 on the current item), `--lc-sidenav-icon-size: 18px`, `--lc-sidenav-brand-height: 48px` and a customer logo (`brandLogoSrc`, a coloured data URI) drawn as a white silhouette by `--lc-sidenav-brand-logo-filter: brightness(0) invert(1)` on `--lc-sidenav-brand-tile-bg: transparent`. `[brandLink]="false"`: the brand is a plain block, no link, no tab stop. Right, „Farnholm / Einstellungen“: `--lc-sidenav-section-fg: var(--lc-ink-2)` for the headings and `--lc-sidenav-muted-fg: var(--lc-ink-3)` for the muted areas (Darstellungen, Pflanzen, Benutzer und Rollen), now two inks; an `lcSidenavLabel` template draws each area’s code before its label (tabular figures, the section ink), at every level.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SidenavLabelDirective] },
    props: {
      logo: CUSTOMER_LOGO,
      customerItems: [
        { id: 'overview', icon: 'home', label: 'Übersicht', route: '/uebersicht', displayOrder: 1 },
        { id: 'orders', icon: 'clipboard', label: 'Aufträge', route: '/auftraege', displayOrder: 2 },
        { id: 'invoices', icon: 'file', label: 'Rechnungen', route: '/rechnungen', displayOrder: 3 },
        { id: 'reports', icon: 'chart-bar', label: 'Berichte', route: '/berichte', displayOrder: 4 },
      ],
      settingsItems: [
        {
          id: 'C10', icon: '', label: 'Oberfläche', route: '', isSection: true, displayOrder: 1,
          children: [
            { id: 'C11', icon: 'device-desktop', label: 'Masken', route: '/masken', displayOrder: 1 },
            { id: 'C12', icon: 'file', label: 'Menüs', route: '/menues', displayOrder: 2 },
            { id: 'C13', icon: 'eye', label: 'Darstellungen', route: '/darstellungen', muted: true, displayOrder: 3 },
            { id: 'C14', icon: 'clipboard', label: 'Pflanzen', route: '/pflanzen', muted: true, displayOrder: 4 },
          ],
        },
        {
          id: 'C20', icon: '', label: 'System', route: '', isSection: true, displayOrder: 2,
          children: [
            { id: 'C21', icon: 'users', label: 'Benutzer und Rollen', route: '/benutzer', muted: true, displayOrder: 1 },
            { id: 'C22', icon: 'settings', label: 'Einstellungen', route: '/einstellungen', displayOrder: 2 },
          ],
        },
      ],
    },
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; gap: 16px;">
        <div style="display: flex; height: 440px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;
                    --lc-sidenav-bg: var(--lc-fill-active); --lc-sidenav-border: transparent;
                    --lc-sidenav-hover-bg: var(--lc-fill-hover); --lc-sidenav-active-bg: var(--lc-fill);
                    --lc-sidenav-active-fg: var(--lc-on-fill); --lc-sidenav-active-icon: var(--lc-on-fill);
                    --lc-sidenav-active-indicator: var(--lc-on-fill); --lc-sidenav-focus-ring: var(--lc-on-fill);
                    --lc-sidenav-icon-size: 18px; --lc-sidenav-brand-height: 48px; --lc-sidenav-brand-tile-bg: transparent;
                    --lc-sidenav-brand-logo-filter: brightness(0) invert(1);">
          <lc-sidenav [open]="true" mode="docked" width="280px" [mobileBreakpoint]="0" theme="dark" [items]="customerItems"
                      activeRoute="/auftraege" brandName="Wohnbau Halmgrund" [brandLink]="false" [brandLogoSrc]="logo" ariaLabel="Kundenbereich" />
        </div>
        <div style="display: flex; height: 440px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;
                    --lc-sidenav-section-fg: var(--lc-ink-2); --lc-sidenav-muted-fg: var(--lc-ink-3);">
          <lc-sidenav [open]="true" mode="docked" width="280px" [mobileBreakpoint]="0" [items]="settingsItems"
                      activeRoute="/masken" brandName="Farnholm" brandSubtitle="Einstellungen" brandLetter="F" ariaLabel="Einstellungen">
            <ng-template lcSidenavLabel let-item
              ><span style="font-variant-numeric: tabular-nums; color: var(--lc-sidenav-section-fg);">{{ item.id }}</span> {{ item.label }}</ng-template
            >
          </lc-sidenav>
        </div>
      </div>`,
  }),
};

/** Since 3.47: a deep tree, open groups from the backend, a menu at the action. */
@Component({
  selector: 'lc-sidenav-deep-tree-demo',
  standalone: true,
  imports: [SidenavComponent, MenuComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de">
      <!-- Since 3.48: the status line sits above the frame, so it shows at 360 px too -->
      <p role="status" style="margin: 0 0 12px; color: var(--lc-ink-2);">
        Offene Gruppen: {{ open().join(', ') }}<br />Letzte Aktion: {{ last() }}
      </p>
      <div style="display: flex; height: 560px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav [open]="true" mode="docked" width="280px" [mobileBreakpoint]="0" [items]="items()" activeRoute="/rechnungsfreigabe-4711"
                    ariaLabel="Arbeitsbereich" childrenLoadingLabel="Wird geladen …" [(expandedGroups)]="open"
                    [expandedActionId]="target()?.id ?? null"
                    (expandRequest)="load($event)" (itemActionClick)="openMenu($event)" />
      </div>
      <!-- Since 3.48: the menu opens in an overlay at the action button (\`anchor\`); the button's
           popup state comes from \`action.hasPopup\` and \`expandedActionId\`, the focus returns to it on close. -->
      <lc-menu [items]="menuItems" [open]="!!target()" [anchor]="target()?.element ?? null" position="bottom-right"
               [ariaLabel]="'Aktionen für ' + (target()?.label ?? '')" (itemClick)="pick($event)" (closed)="closeMenu()" />
    </div>
  `,
})
class SidenavDeepTreeDemoComponent {
  protected readonly open = signal<readonly string[]>(['outgoing']);
  protected readonly last = signal('–');
  protected readonly target = signal<NavigationActionTarget | null>(null);
  protected readonly menuItems: MenuItem[] = [
    { id: 'rename', label: 'Umbenennen', icon: 'pencil' },
    { id: 'move', label: 'Verschieben', icon: 'arrow-right' },
    { id: 'delete', label: 'Löschen', icon: 'trash', tone: 'danger' },
  ];
  protected readonly items = signal<NavigationItem[]>(deepTreeItems());

  protected openMenu(event: NavigationItemActionEvent): void {
    this.target.set({ id: event.item.id, label: event.item.label, element: event.element });
  }

  protected pick(item: MenuItem): void {
    this.last.set(`${item.label}: ${this.target()?.label ?? ''}`);
    this.closeMenu();
  }

  /** Closes the menu; the button's `aria-expanded` follows `expandedActionId`. */
  protected closeMenu(): void {
    this.target.set(null);
  }

  protected load(item: NavigationItem): void {
    if (item.id !== 'archive') return;
    this.items.set(deepTreeItems({ childrenLoading: true }));
    setTimeout(() => {
      this.items.set(
        deepTreeItems({
          children: ['2024', '2025', '2026'].map((year, i) => ({ id: `archive-${year}`, icon: 'file', label: `Archiv ${year}`, route: `/archiv/${year}`, displayOrder: i + 1 })),
        }),
      );
    }, 600);
  }
}

interface NavigationActionTarget {
  id: string;
  label: string;
  element: HTMLButtonElement;
}

/** The deep tree of *Deep Tree*; `archive` patches the lazy „Archiv“ group (level 4). */
function deepTreeItems(archive: Partial<NavigationItem> = {}): NavigationItem[] {
  return [
    { id: 'start', icon: 'home', label: 'Start', route: '/start', displayOrder: 1 },
    {
      id: 'workflows', icon: 'folder', label: 'Workflows', route: '', displayOrder: 2,
      children: [
        {
          id: 'incoming', icon: 'folder', label: 'Eingangsrechnungen', route: '', displayOrder: 1,
          children: [
            {
              id: 'review', icon: 'folder', label: 'Prüfung', route: '', displayOrder: 1, action: { icon: 'dots', ariaLabel: 'Aktionen für Prüfung', hasPopup: 'menu' },
              children: [
                {
                  id: 'approval', icon: 'folder', label: 'Freigabe', route: '', displayOrder: 1,
                  children: [
                    { id: 'approval-4711', icon: 'file', label: 'Rechnungsfreigabe Kostenstelle 4711', route: '/rechnungsfreigabe-4711', displayOrder: 1, action: { icon: 'dots', ariaLabel: 'Aktionen für Rechnungsfreigabe Kostenstelle 4711', hasPopup: 'menu' } },
                    { id: 'collective', icon: 'file', label: 'Freigabe Sammelrechnung', route: '/sammelrechnung', displayOrder: 2 },
                  ],
                },
                { id: 'archive', icon: 'folder', label: 'Archiv', route: '', displayOrder: 2, hasChildren: true, ...archive },
              ],
            },
          ],
        },
        {
          id: 'outgoing', icon: 'folder', label: 'Ausgangsrechnungen', route: '', displayOrder: 2,
          children: [
            { id: 'reminders', icon: 'file', label: 'Mahnungen', route: '/mahnungen', displayOrder: 1 },
            { id: 'credits', icon: 'file', label: 'Gutschriften', route: '/gutschriften', displayOrder: 2 },
          ],
        },
      ],
    },
  ];
}

/** Since 3.47: groups at any depth, open groups as a model, a menu anchored at the action. */
export const DeepTree: Story = {
  name: 'Deep Tree',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.47: `children` nest to any depth, drawn by one recursive template: Workflows › Eingangsrechnungen › Prüfung › Freigabe › „Rechnungsfreigabe Kostenstelle 4711“ (level 5, current; every group above it is open and marked). Each level indents 26 px more (the first step 30 px); each group folds on its own with the same disclosure button (`aria-expanded`). „Archiv“ (level 4) loads its children on demand: open it, „Wird geladen …“ shows, its three years arrive after 600 ms. „Ausgangsrechnungen“ starts open through `[(expandedGroups)]` (the backend’s open folders); the line on the right shows the open ids as the sidenav reports them. Folding „Prüfung“ keeps it folded when the archive loads (an `items` update). The `action` button („…“) now renders at every level, 44 × 44 px to hit: `itemActionClick` gives `{ item, event, element }`. Since 3.48: the story opens an `lc-menu` (Umbenennen, Verschieben, Löschen) in an overlay at `element` (`[anchor]`); `action.hasPopup: \'menu\'` renders `aria-haspopup="menu"` and `aria-expanded` on the button (also prerendered), and `[expandedActionId]` marks the open one `"true"` (it stays visible); the menu returns the focus to the button when it closes. A row action shows on hover, on keyboard focus, while `aria-expanded="true"` and always on touch screens (`hover: none`). The status line sits above the frame, so it shows at 360 px.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SidenavDeepTreeDemoComponent] },
    template: `<lc-sidenav-deep-tree-demo />`,
  }),
};

/** The settings rail (since 3.50): the full tree for the expanded sidenav and the drawer. */
const SETTINGS_ITEMS: NavigationItem[] = [
  { id: 'start', icon: 'home', label: 'Übersicht', route: '/start', displayOrder: 1 },
  {
    id: 'stamm', icon: 'folder', label: 'Stammdaten', route: '', displayOrder: 2,
    children: [
      { id: 'projektarten', icon: 'file', label: 'Projektarten', route: '/stamm/projektarten', displayOrder: 1 },
      { id: 'felder', icon: 'file', label: 'Felder', route: '/stamm/felder', displayOrder: 2 },
    ],
  },
  {
    id: 'pruef', icon: 'check-circle', label: 'Prüfungen', route: '', displayOrder: 3,
    children: [{ id: 'regeln', icon: 'file', label: 'Prüfregeln', route: '/pruef/regeln', displayOrder: 1 }],
  },
  { id: 'system', icon: 'settings', label: 'System', route: '/system', displayOrder: 4 },
];

/** What the collapsed rail draws instead: „Übersicht“ and one icon per area group. */
const SETTINGS_RAIL: NavigationItem[] = [
  { id: 'rail-start', icon: 'home', label: 'Übersicht', route: '/start', displayOrder: 1 },
  // An action entry is current only by `current` (as in `items`: routes never make an action current).
  { id: 'rail-stamm', icon: 'folder', label: 'Stammdaten', route: '', kind: 'action', hasPopup: 'menu', current: true, displayOrder: 2 },
  { id: 'rail-pruef', icon: 'check-circle', label: 'Prüfungen', route: '', kind: 'action', hasPopup: 'menu', badge: { value: 12, tone: 'warning' }, displayOrder: 3 },
  { id: 'rail-system', icon: 'settings', label: 'System', route: '/system', displayOrder: 4 },
];

/** The group menu beside the rail: sections to three levels, current, busy, a badge. */
const RAIL_GROUPS: MenuItem[] = [
  {
    id: 'g-stamm',
    label: 'Stammdaten',
    children: [
      {
        id: 'g-objekte',
        label: 'Objekte',
        children: [
          { id: 'g-projektarten', label: 'Projektarten', current: true },
          { id: 'g-felder', label: 'Felder', children: [{ id: 'g-feldgruppen', label: 'Feldgruppen' }] },
        ],
      },
      { id: 'g-zaehler', label: 'Zähler', loading: true },
      { id: 'g-pruefungen', label: 'Prüfungen', badgeTone: 'warning', metadata: { badge: '12' } },
    ],
  },
];

/** A 44 px icon button for the `[sidenav-rail-top]` slot (an area picker). */
const RAIL_TOP_BUTTON =
  'display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; padding: 0; border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-control); background: transparent; color: inherit; cursor: pointer;';

/** Since 3.50: the collapsed rail with its own top content, railItems and a group menu beside it. */
@Component({
  selector: 'lc-sidenav-rail-top-demo',
  standalone: true,
  imports: [SidenavComponent, MenuComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de">
      <p role="status" style="margin: 0 0 12px; color: var(--lc-ink-2);">Letzte Auswahl: {{ last() }}</p>
      <div style="display: flex; height: 520px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav [open]="true" mode="docked" width="280px" [(collapsed)]="collapsed" [items]="items" [railItems]="rail"
                    activeRoute="/stamm/projektarten" ariaLabel="Bereiche" brandName="Farnholm" brandSubtitle="Einstellungen" brandLetter="F"
                    [showCollapseToggle]="true" collapseAriaLabel="Navigation nach links einklappen" expandAriaLabel="Navigation ausklappen"
                    closeAriaLabel="Navigation schließen" [expandedActionId]="target()?.id ?? null" (railItemClick)="openGroup($event)">
          <div sidenav-top style="padding: 8px 12px; border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-control);">Bereich: Einstellungen</div>
          <button sidenav-rail-top type="button" aria-label="Bereich wählen: Einstellungen" style="${RAIL_TOP_BUTTON}">
            <lc-icon name="target" size="sm" [decorative]="true" />
          </button>
        </lc-sidenav>
        <div style="flex: 1; padding: 24px; color: var(--lc-ink-2);">Projektarten</div>
      </div>
      <!-- The group menu at a point 8 px beside the rail, level with the item; the focus returns to the rail item. -->
      <lc-menu [items]="groups" [open]="!!target()" [anchor]="target()?.point ?? null" [returnFocusTo]="target()?.element ?? null"
               [ariaLabel]="target()?.label ?? ''" loadingLabel="Wird geladen" (itemClick)="pick($event)" (closed)="target.set(null)" />
    </div>
  `,
})
class SidenavRailTopDemoComponent {
  protected readonly items = SETTINGS_ITEMS;
  protected readonly rail = SETTINGS_RAIL;
  protected readonly groups = RAIL_GROUPS;
  protected readonly collapsed = signal(true);
  protected readonly last = signal('–');
  protected readonly target = signal<{ id: string; label: string; element: HTMLElement; point: { x: number; y: number } } | null>(null);

  protected openGroup(event: NavigationRailItemEvent): void {
    if (event.item.kind !== 'action') return;
    // 8 px beside the rail's edge (not the item's), level with the item.
    const rail = (event.element.closest('.lc-sidenav') ?? event.element).getBoundingClientRect();
    const rect = event.element.getBoundingClientRect();
    this.target.set({ id: event.item.id, label: event.item.label, element: event.element, point: { x: rail.right + 8, y: rect.top } });
  }

  protected pick(item: MenuItem): void {
    this.last.set(item.label);
    this.target.set(null);
  }
}

export const CollapsedRailWithTopSlot: Story = {
  name: 'Collapsed Rail With Top Slot',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.50: the collapsed rail keeps content of its own. `[sidenav-rail-top]` (here the area picker as a 44 px icon button) shows only on the docked, collapsed rail, centred between the brand and the items (x 11 … 55 on the 66 px rail, the brand\'s column); expanded and in the drawer the full `[sidenav-top]` picker shows instead. `railItems` is what the rail draws instead of `items`: „Übersicht“, one icon per area group and „System“, in the rail\'s look (tooltip, badge dot, current bar); „Stammdaten“ is current by `current: true` (an action entry is never current by a route, as in `items`; a link entry would be by `route` / `matchRoutes`). „Stammdaten“ and „Prüfungen“ are `kind: \'action\'` with `hasPopup: \'menu\'` (`aria-haspopup`, `aria-expanded` from `expandedActionId`): a press emits `railItemClick` with the element, and the page opens an `lc-menu` at a point 8 px beside the rail\'s edge, level with the item (`x` = the rail\'s right + 8, not the item\'s; nested sections, a current, a busy item, a warning badge) with `returnFocusTo` = the rail item, so Escape, Tab or a choice give the focus back. Expand the rail with the button at the bottom. At 360 px the open drawer shows `items`.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SidenavRailTopDemoComponent] },
    template: `<lc-sidenav-rail-top-demo />`,
  }),
};

/** Since 3.50: the brand toggles the rail. */
export const BrandToggle: Story = {
  name: 'Brand Toggle',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.50: `brandToggle`: in docked mode the brand is one `<button>` that collapses and expands the rail, whatever it shows (here the letter „F“). Its name says the brand and what a press does: „Farnholm Einstellungen, Navigation nach links einklappen“ expanded, „Farnholm Einstellungen, Navigation ausklappen“ collapsed (`collapseAriaLabel` / `expandAriaLabel`). A target of at least 44 px, the brand\'s hover fill and focus ring, the name as a tooltip on the rail; the focus stays on the same button across both states. `showCollapseToggle` works beside it. In drawer mode the brand stays as `brandLink` says. Left expanded, right collapsed.',
      },
    },
  },
  render: () => ({
    props: { items: SETTINGS_ITEMS, activeRoute: '/stamm/projektarten' },
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; gap: 24px;">
        ${brandRail('brandName="Farnholm" brandSubtitle="Einstellungen" brandLetter="F" [brandToggle]="true" [showCollapseToggle]="true" collapseAriaLabel="Navigation nach links einklappen" expandAriaLabel="Navigation ausklappen" ariaLabel="Bereiche"', '240px', 'overflow: visible; position: relative; z-index: 2;')}
        ${brandRail('[collapsed]="true" brandName="Farnholm" brandSubtitle="Einstellungen" brandLetter="F" [brandToggle]="true" [showCollapseToggle]="true" collapseAriaLabel="Navigation nach links einklappen" expandAriaLabel="Navigation ausklappen" ariaLabel="Bereiche"', '240px', 'overflow: visible; position: relative; z-index: 1;')}
      </div>`,
  }),
};

/** A 4:1 wordmark (96 × 24 at the default height). */
const WORDMARK =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 24"><rect x="0" y="2" width="20" height="20" rx="5" fill="#208497"/><rect x="26" y="5" width="66" height="6" rx="3" fill="#208497"/><rect x="26" y="14" width="44" height="5" rx="2.5" fill="#7c5cc4"/></svg>',
  );

/** A square mark (24 × 24). */
const SQUARE_MARK =
  'data:image/svg+xml,' +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="9" cy="12" r="7" fill="#e4572e"/><rect x="12" y="5" width="10" height="14" rx="2" fill="#2e86ab"/></svg>');

/** Since 3.50: a wordmark at its own ratio. */
export const BrandLogoFit: Story = {
  name: 'Brand Logo Fit',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.50: `brandLogoFit="natural"` draws `brandLogoSrc` at its own aspect ratio, `--lc-sidenav-brand-logo-height` high (default 24 px), without the tile and at most as wide as the brand: the 4:1 wordmark is 96 × 24 px instead of being shrunk into the 24 px square, and a 1:1 mark is 24 × 24. The default `tile` keeps the 32 px tile (third rail). Collapsed (fourth rail), the rail shows the tile with the letter instead of the wordmark. Light and dark rails; `--lc-sidenav-brand-logo-filter` still applies.',
      },
    },
  },
  render: () => ({
    props: { items: SETTINGS_ITEMS, activeRoute: '/start', wordmark: WORDMARK, square: SQUARE_MARK },
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; gap: 24px;">
        ${brandRail('theme="light" brandName="Farnholm" [brandLogoSrc]="wordmark" brandLogoFit="natural" brandAriaLabel="Farnholm – Startseite" ariaLabel="Bereiche (4:1)"')}
        ${brandRail('theme="dark" brandName="Farnholm" [brandLogoSrc]="square" brandLogoFit="natural" brandAriaLabel="Farnholm – Startseite" ariaLabel="Bereiche (1:1)"')}
        ${brandRail('theme="dark" brandName="Farnholm" [brandLogoSrc]="square" brandAriaLabel="Farnholm – Startseite" ariaLabel="Bereiche (tile)"')}
        ${brandRail('theme="light" [collapsed]="true" brandName="Farnholm" brandLetter="F" [brandLogoSrc]="wordmark" brandLogoFit="natural" brandAriaLabel="Farnholm – Startseite" ariaLabel="Bereiche (eingeklappt)"', '240px', 'overflow: visible; position: relative;')}
      </div>`,
  }),
};

/** Since 3.50: a cut label with a kit tooltip shows its full text in the tooltip. */
export const CutLabelWithTooltip: Story = {
  name: 'Cut Label With Tooltip',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.50: a label cut by its ellipsis shows its full text. On a row with a kit `tooltip` (and a `disabledReason`) the tooltip reads „{label} · {tooltip}“ while the label is cut, checked when the pointer enters the row or the row takes the keyboard focus („Rechnungsfreigabe Kostenstelle 4711 · Wird in der Desktop-App bearbeitet“); a row without a tooltip keeps the `title` with the full label (since 3.47); a label that fits shows the tooltip alone. 240 px wide, German labels. Since 3.51: the row\'s description is the tooltip text alone („Wird in der Desktop-App bearbeitet“, the tooltip\'s `tooltipDescription`), so the label is heard once.',
      },
    },
  },
  render: () => ({
    props: {
      status: '',
      items: [
        { id: 'fit', icon: 'home', label: 'Übersicht', route: '/start', tooltip: 'Startseite des Bereichs', displayOrder: 1 },
        { id: 'cut-tip', icon: 'file', label: 'Rechnungsfreigabe Kostenstelle 4711', route: '/rechnungsfreigabe', tooltip: 'Wird in der Desktop-App bearbeitet', displayOrder: 2 },
        { id: 'cut-reason', icon: 'file', label: 'Lieferantenstammdatenpflege Nord', route: '/lieferanten', disabled: true, disabledReason: 'Kein Recht für diesen Bereich', displayOrder: 3 },
        { id: 'cut-plain', icon: 'file', label: 'Rechnungseingangsprüfung Lieferanten', route: '/eingang', displayOrder: 4 },
      ],
    },
    template: `
      <div lang="de" style="display: flex; height: 400px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav [open]="true" mode="docked" width="240px" [items]="items" activeRoute="/start" ariaLabel="Bereiche" closeAriaLabel="Navigation schließen" />
        <div style="flex: 1; padding: 24px; color: var(--lc-ink-2);">Lieferanten</div>
      </div>`,
  }),
};

/** An entry of a rail group's menu: no icon there (`icon: ''`). */
const groupEntry = (id: string, label: string, route: string, displayOrder: number, extra: Partial<NavigationItem> = {}): NavigationItem => ({
  id,
  icon: '',
  label,
  route,
  displayOrder,
  ...extra,
});

/** The rail of the group-menu stories (since 3.51): „Übersicht“, two groups and „System“ (German). */
const GROUP_RAIL_DE: NavigationItem[] = [
  { id: 'gm-start', icon: 'home', label: 'Übersicht', route: '/start', displayOrder: 1 },
  {
    id: 'gm-stamm', icon: 'folder', label: 'Stammdaten', route: '', displayOrder: 2,
    children: [
      groupEntry('gm-objekte', 'Objekte', '', 1, {
        children: [groupEntry('gm-projektarten', 'Projektarten', '/stamm/projektarten', 1), groupEntry('gm-felder', 'Felder', '/stamm/felder', 2)],
      }),
      groupEntry('gm-zaehler', 'Zähler', '/stamm/zaehler', 2, { loading: true }),
      groupEntry('gm-pruefungen', 'Prüfungen', '/stamm/pruefungen', 3, { badge: { value: 12, tone: 'warning' } }),
      groupEntry('gm-archiv', 'Archiv', '/stamm/archiv', 4, { disabled: true, disabledReason: 'Kein Recht für diesen Bereich' }),
    ],
  },
  {
    id: 'gm-pruef', icon: 'check-circle', label: 'Prüfungen', route: '', displayOrder: 3,
    children: [groupEntry('gm-regeln', 'Prüfregeln', '/pruef/regeln', 1), groupEntry('gm-laeufe', 'Prüfläufe', '/pruef/laeufe', 2)],
  },
  { id: 'gm-system', icon: 'settings', label: 'System', route: '/system', displayOrder: 4 },
];

/** The same rail in English (the RTL story). */
const GROUP_RAIL_EN: NavigationItem[] = [
  { id: 'gm-start', icon: 'home', label: 'Overview', route: '/start', displayOrder: 1 },
  {
    id: 'gm-stamm', icon: 'folder', label: 'Master data', route: '', displayOrder: 2,
    children: [
      groupEntry('gm-objekte', 'Objects', '', 1, {
        children: [groupEntry('gm-projektarten', 'Project types', '/stamm/projektarten', 1), groupEntry('gm-felder', 'Fields', '/stamm/felder', 2)],
      }),
      groupEntry('gm-zaehler', 'Counters', '/stamm/zaehler', 2, { loading: true }),
      groupEntry('gm-pruefungen', 'Checks', '/stamm/pruefungen', 3, { badge: { value: 12, tone: 'warning' } }),
      groupEntry('gm-archiv', 'Archive', '/stamm/archiv', 4, { disabled: true, disabledReason: 'No access to this area' }),
    ],
  },
  {
    id: 'gm-pruef', icon: 'check-circle', label: 'Checks', route: '', displayOrder: 3,
    children: [groupEntry('gm-regeln', 'Check rules', '/pruef/regeln', 1), groupEntry('gm-laeufe', 'Check runs', '/pruef/laeufe', 2)],
  },
  { id: 'gm-system', icon: 'settings', label: 'System', route: '/system', displayOrder: 4 },
];

/** Since 3.51: the rail's own group menu (`railGroupMenu`). */
@Component({
  selector: 'lc-sidenav-rail-group-menu-demo',
  standalone: true,
  imports: [SidenavComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (rtl()) {
      <div lang="en" dir="rtl">
        <!-- Since 3.53: itemClick fires for groups too, so the line names the last event, not a choice. -->
        <p role="status" style="margin: 0 0 12px; color: var(--lc-ink-2);">Last event: {{ last() }}</p>
        <div style="display: flex; height: 560px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
          <lc-sidenav [open]="true" mode="docked" position="right" width="280px" [(collapsed)]="collapsed" [items]="itemsEn" [railItems]="railEn" [railGroupMenu]="true"
                      activeRoute="/stamm/projektarten" ariaLabel="Areas" brandName="Farnholm" brandSubtitle="Settings" brandLetter="F" [showCollapseToggle]="true"
                      collapseAriaLabel="Collapse navigation to the right" loadingLabel="Loading" childrenLoadingLabel="Loading …" (itemClick)="last.set($event.label)" />
          <div style="flex: 1; padding: 24px; color: var(--lc-ink-2);">Project types</div>
        </div>
      </div>
    } @else {
      <div lang="de">
        <p role="status" style="margin: 0 0 12px; color: var(--lc-ink-2);">Letztes Ereignis: {{ last() }}</p>
        <div style="display: flex; height: 560px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
          <lc-sidenav [open]="true" mode="docked" width="280px" [(collapsed)]="collapsed" [items]="items" [railItems]="rail" [railGroupMenu]="true"
                      activeRoute="/stamm/projektarten" ariaLabel="Bereiche" brandName="Farnholm" brandSubtitle="Einstellungen" brandLetter="F" [showCollapseToggle]="true"
                      collapseAriaLabel="Navigation nach links einklappen" expandAriaLabel="Navigation ausklappen" closeAriaLabel="Navigation schließen"
                      loadingLabel="Wird geladen" childrenLoadingLabel="Wird geladen …" (itemClick)="last.set($event.label)" />
          <div style="flex: 1; padding: 24px; color: var(--lc-ink-2);">Projektarten</div>
        </div>
      </div>
    }
  `,
})
class SidenavRailGroupMenuDemoComponent {
  readonly rtl = input(false);
  protected readonly items = SETTINGS_ITEMS;
  protected readonly rail = GROUP_RAIL_DE;
  protected readonly itemsEn = SETTINGS_ITEMS;
  protected readonly railEn = GROUP_RAIL_EN;
  protected readonly collapsed = signal(true);
  protected readonly last = signal('–');
}

/** Opens the first rail group's menu (the shot shows it open; in the story view only). */
const openFirstRailGroup = async ({ canvasElement, viewMode }: { canvasElement: HTMLElement; viewMode?: string }) => {
  if (viewMode !== 'story') return;
  await new Promise((resolve) => setTimeout(resolve, 100));
  canvasElement.querySelector<HTMLButtonElement>('.lc-sidenav__nav-item--rail-group')?.click();
  await new Promise((resolve) => setTimeout(resolve, 300));
};

/** Since 3.51: a rail group opens its children in a menu beside the rail. */
export const RailGroupMenu: Story = {
  name: 'Rail Group Menu',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.51: `railGroupMenu` on the docked, collapsed rail: „Stammdaten“ and „Prüfungen“ are `railItems` entries with `children`, so they are menu buttons (`aria-haspopup="menu"`, `aria-expanded`). A press, Enter, Space or ArrowRight opens the children in an `lc-menu` beside the rail, 8 px outside its edge and level with the item (anchored to a hidden box over the rail\'s border box), named „Stammdaten“, at most `--lc-sidenav-rail-menu-max-width` (20rem) wide. The map keeps the nested group („Objekte“ as a section), the current link („Projektarten“ by `activeRoute`; the rail item gets `aria-current="true"` and the current look), busy („Zähler“), the warning badge („Prüfungen“ 12) and the disabled entry with its reason („Archiv“). A link entry navigates with the router and emits `itemClick` (the line above shows it); Escape closes and returns the focus to the rail item. The story opens „Stammdaten“. At 360 px the open drawer shows `items`. Since 3.53: `itemClick` fires for a group press too (contract of 3.50), so the line is „Letztes Ereignis“ (every event), not „Letzte Auswahl“.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SidenavRailGroupMenuDemoComponent] },
    template: `<lc-sidenav-rail-group-menu-demo />`,
  }),
  play: openFirstRailGroup,
};

/** Since 3.51: the rail on the right opens its menus to the left. */
export const RailGroupMenuRtl: Story = {
  name: 'Rail Group Menu RTL',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.51: the same rail in a `dir="rtl"` page with English labels: the rail sits at the right, so the menu opens on its left (`left-start`, 8 px outside the rail\'s edge, top aligned with the item; the side follows the rail\'s place: centre in the right half of the viewport) and ArrowLeft opens it. The story opens „Master data“.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SidenavRailGroupMenuDemoComponent] },
    template: `<lc-sidenav-rail-group-menu-demo [rtl]="true" />`,
  }),
  play: openFirstRailGroup,
};

/** An app mark drawn in the rail's ink (`currentColor`), 28 × 28 in the 32 px box. */
const BRAND_MARK_SVG =
  '<svg sidenav-brand-mark viewBox="0 0 32 32" width="28" height="28" focusable="false"><rect x="3" y="3" width="26" height="26" rx="7" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 17l4 4 8-10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** A docked rail with the app mark in `[sidenav-brand-mark]`. */
const markRail = (attrs: string, frame = 'overflow: hidden;') => `
  <div style="display: flex; height: 480px; border: 1px solid var(--lc-hairline); border-radius: 8px; ${frame} flex: 0 0 auto;">
    <lc-sidenav [open]="true" mode="docked" width="240px" [mobileBreakpoint]="0" [items]="items" activeRoute="/start" brandName="Farnholm" brandSubtitle="Einstellungen" ${attrs}>
      ${BRAND_MARK_SVG}
    </lc-sidenav>
  </div>`;

/** Since 3.51: the app's own mark in the brand. */
export const BrandMarkSlot: Story = {
  name: 'Brand Mark Slot',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.51: `[sidenav-brand-mark]` puts the app\'s mark (here an inline SVG in `currentColor`, so it follows the rail\'s ink) in place of the tile, centred in 32 × 32 px, in every state: expanded on the light and the dark rail, collapsed with `brandToggle` (the brand stays a 44 px button with its ring and tooltip), and beside a `brandLogoSrc` (the mark wins). The mark is decorative (its box is `aria-hidden`): the brand keeps `brandName` as its name. It is in the prerendered HTML. Without content nothing changes.',
      },
    },
  },
  render: () => ({
    props: { items: SETTINGS_ITEMS, square: SQUARE_MARK },
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; gap: 24px;">
        ${markRail('theme="light" ariaLabel="Bereiche (hell)"')}
        ${markRail('theme="dark" ariaLabel="Bereiche (dunkel)"')}
        ${markRail('[collapsed]="true" [brandToggle]="true" collapseAriaLabel="Navigation nach links einklappen" expandAriaLabel="Navigation ausklappen" ariaLabel="Bereiche (eingeklappt)"', 'overflow: visible; position: relative;')}
        ${markRail('[brandLogoSrc]="square" ariaLabel="Bereiche (mit Logo)"')}
      </div>`,
  }),
};

/** The template's three rail entries (initials; the name starts with them, WCAG 2.5.3). */
const RAIL_TEMPLATE_ENTRIES = [
  { id: 'em', initials: 'EM', label: 'Einkauf München', name: 'EM, Einkauf München' },
  { id: 'fb', initials: 'FB', label: 'Finanzbuchhaltung', name: 'FB, Finanzbuchhaltung' },
  { id: 'neu', initials: '+', label: 'Bereich hinzufügen', name: 'Bereich hinzufügen' },
];

/** Since 3.51: an app template draws the collapsed rail. */
export const RailTemplate: Story = {
  name: 'Rail Template',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.51: an `ng-template lcSidenavRail` draws the docked, collapsed rail\'s navigation instead of `railItems` (set here too: the template wins), inside the rail\'s `<nav>` „Bereiche“. Three app buttons carry `lc-sidenav__rail-item`: 44 × 44, centred on the brand and collapse column (10.5 px into the 66 px rail), 2 px apart, the rail\'s ink, hover fill, focus ring, the current look on „Einkauf München“ (`aria-current="page"`) and the label tooltip from `data-tooltip`. Their names start with the visible initials („EM, Einkauf München“, WCAG 2.5.3). The template gets the rail\'s entries, its current entry and the rail width (`let-railWidth`, the line beside the rail). Expanded and in the drawer (360 px) the `items` show as before.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [SidenavRailDirective] },
    props: { items: SETTINGS_ITEMS, rail: SETTINGS_RAIL, entries: RAIL_TEMPLATE_ENTRIES },
    template: `
      <div lang="de" style="display: flex; height: 480px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: visible;">
        <lc-sidenav [open]="true" mode="docked" width="280px" [collapsed]="true" [items]="items" [railItems]="rail" activeRoute="/start" ariaLabel="Bereiche"
                    brandName="Farnholm" brandSubtitle="Einstellungen" brandLetter="F" [showCollapseToggle]="true" expandAriaLabel="Navigation ausklappen" closeAriaLabel="Navigation schließen">
          <ng-template lcSidenavRail let-railWidth="railWidth">
            @for (entry of entries; track entry.id) {
              <button type="button" class="lc-sidenav__rail-item" [attr.aria-label]="entry.name" [attr.data-tooltip]="entry.label" [attr.aria-current]="entry.id === 'em' ? 'page' : null">{{ entry.initials }}</button>
            }
            <p class="lc-surface" style="position: absolute; inset-inline-start: calc(100% + 16px); inset-block-end: 16px; margin: 0; white-space: nowrap; color: var(--lc-ink-2); font-size: var(--lc-font-size-sm);">Schienenbreite: {{ railWidth }} px</p>
          </ng-template>
        </lc-sidenav>
        <div style="flex: 1; padding: 24px; color: var(--lc-ink-2);">Einkauf München</div>
      </div>`,
  }),
};

/** Since 3.57: your own logo files with their intrinsic size. */
export const CustomLogoWithSizes: Story = {
  name: 'Custom Logo With Sizes',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.57: your own files with their intrinsic size, so the browser reserves the box before they load and nothing beside the logo moves. (1) `[showLogo]="true"`, `logoSize="sm"`, `logoSrc` / `logoDarkSrc` (a 4.85:1 lockup) with `logoSrcWidth="485"` and `logoSrcHeight="100"`: 155 × 32, it fits beside the chevron. (2) Collapsed: the emblem files with `logoEmblemSrcWidth="64"` and `logoEmblemSrcHeight="64"`, 32 × 32. (3) `brandLogoFit="natural"` with `brandLogoSrcWidth="96"` and `brandLogoSrcHeight="24"`: the wordmark 96 × 24, the name beside it from the first paint. The files swap with the theme; both of a pair must have the same ratio.',
      },
    },
  },
  render: () => ({
    props: {
      items: standardItems,
      activeRoute: '/dashboard',
      wordmark: WORDMARK,
    },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 24px;">
        ${brandRail(`[showLogo]="true" logoSize="sm" ${SAMPLE_LOGO} logoAlt="Farnholm" ariaLabel="Farnholm (expanded)"`)}
        ${brandRail(`[showLogo]="true" [collapsed]="true" logoSize="sm" ${SAMPLE_LOGO} ${SAMPLE_MARK} logoAlt="Farnholm" ariaLabel="Farnholm (collapsed)"`, '240px', 'overflow: visible; position: relative;')}
        ${brandRail('brandName="Farnholm" [brandLogoSrc]="wordmark" brandLogoFit="natural" brandLogoSrcWidth="96" brandLogoSrcHeight="24" brandAriaLabel="Farnholm – home" ariaLabel="Farnholm (natural)"')}
      </div>`,
  }),
};

/** 40 areas, more than any window shows at once. */
const MANY_AREAS_DE: NavigationItem[] = Array.from({ length: 40 }, (_, i) => ({
  id: `area-${i + 1}`,
  icon: ['folder', 'calendar', 'users', 'chart-bar', 'check-circle'][i % 5],
  label: `${['Projekte', 'Termine', 'Kontakte', 'Auswertungen', 'Aufgaben'][i % 5]} ${Math.floor(i / 5) + 1}`,
  route: `/bereich-${i + 1}`,
  displayOrder: i + 1,
}));

const FEW_AREAS_DE = MANY_AREAS_DE.slice(0, 5);

/** An account button for the slot: 44 px high, the avatar first, so a collapsed rail shows just the avatar. */
const ACCOUNT_BUTTON = `
  <button sidenav-bottom type="button" class="story-account" aria-label="Konto von Marlene Lindqvist">
    <span class="story-account__avatar" data-initials="ML" aria-hidden="true"></span>
    <span class="story-account__name">Marlene Lindqvist</span>
  </button>`;

const ACCOUNT_STYLES = `
  .story-account { container-type: inline-size; display: flex; align-items: center; gap: 12px; inline-size: 100%; min-block-size: 44px; padding: 8px var(--lc-sidenav-item-padding-inline); border: 0; border-radius: var(--lc-radius-control); background: none; color: inherit; font: inherit; font-size: var(--lc-font-size-sm); text-align: start; cursor: pointer; }
  .story-account:hover { background: var(--lc-hover); }
  .story-account:focus-visible, .story-help:focus-visible { outline: 2px solid var(--lc-focus); outline-offset: 2px; }
  .story-account__avatar { flex: none; display: grid; place-items: center; inline-size: 28px; block-size: 28px; border-radius: 50%; background: var(--lc-member-1); color: var(--lc-on-member); font-size: 11px; font-weight: 600; }
  .story-account__avatar::before { content: attr(data-initials); }
  .story-account__name { min-inline-size: 0; overflow-wrap: anywhere; color: var(--lc-ink); }
  @container (inline-size < 100px) { .story-account__name { display: none; } }
  .story-help { display: inline-flex; align-items: center; justify-content: center; inline-size: 44px; block-size: 44px; padding: 0; border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-control); background: none; color: inherit; cursor: pointer; }
`;

const bottomRail = (attrs: string, content = ACCOUNT_BUTTON, caption = 'Projekte') => `
  <div style="display: flex; flex: 1 1 320px; height: 560px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
    <lc-sidenav [open]="true" mode="docked" width="240px" [mobileBreakpoint]="0" [items]="items" activeRoute="/bereich-1"
                brandName="Farnholm" brandLetter="F" closeAriaLabel="Navigation schließen"
                collapseAriaLabel="Navigation einklappen" expandAriaLabel="Navigation ausklappen" ${attrs}>${content}
    </lc-sidenav>
    <div style="flex: 1; padding: 24px; color: var(--lc-ink-2);">${caption}</div>
  </div>`;

/** Since 3.65: an account button at the bottom of a rail with 40 items. */
export const BottomSlot: Story = {
  name: 'Bottom Slot',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: `[sidenav-bottom]` content stands at the bottom edge of the rail, below the collapse button, with the inset of the items (since 4.0) and the line of the collapse button above it. The 40 items scroll above it: the last one can be scrolled fully clear of it, and a focused item is never covered. The tab order is brand, items, collapse button, slot. Without content nothing is drawn.',
      },
    },
  },
  render: () => ({
    props: { items: MANY_AREAS_DE },
    styles: [ACCOUNT_STYLES],
    template: `<div lang="de" style="display: flex; flex-wrap: wrap; gap: 24px;">${bottomRail('[showCollapseToggle]="true" ariaLabel="Hauptnavigation"')}</div>`,
  }),
};

/** Since 3.65: five items: the slot is still at the bottom, with and without the collapse button. */
export const BottomSlotFewItems: Story = {
  name: 'Bottom Slot Few Items',
  parameters: {
    docs: {
      description: {
        story: 'Since 3.65: with five items the slot still stands at the bottom edge: left with the collapse button above it, right without.',
      },
    },
  },
  render: () => ({
    props: { items: FEW_AREAS_DE },
    styles: [ACCOUNT_STYLES],
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; gap: 24px;">
        ${bottomRail('[showCollapseToggle]="true" ariaLabel="Hauptnavigation"')}
        ${bottomRail('ariaLabel="Hauptnavigation ohne Einklappen"')}
      </div>`,
  }),
};

/** Since 3.65: the collapsed rail with the slot itself, and with its companion. */
export const BottomSlotCollapsed: Story = {
  name: 'Bottom Slot Collapsed',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: on the collapsed rail the slot stays: its content is centred and at most 44 px wide, so an account button whose avatar comes first shows just the avatar (left; its `aria-label` keeps the name). Right: `[sidenav-rail-bottom]` replaces it on the collapsed rail, here with a help button above the avatar.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [IconComponent] },
    props: { items: MANY_AREAS_DE },
    styles: [ACCOUNT_STYLES],
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; gap: 24px;">
        ${bottomRail('[collapsed]="true" [showCollapseToggle]="true" ariaLabel="Hauptnavigation"')}
        ${bottomRail(
          '[collapsed]="true" [showCollapseToggle]="true" ariaLabel="Hauptnavigation mit eigenem Inhalt"',
          `${ACCOUNT_BUTTON}
           <button sidenav-rail-bottom type="button" class="story-help" aria-label="Hilfe"><lc-icon name="information-circle" size="sm" [decorative]="true" /></button>
           <button sidenav-rail-bottom type="button" class="story-account" aria-label="Konto von Marlene Lindqvist"><span class="story-account__avatar" data-initials="ML" aria-hidden="true"></span></button>`,
        )}
      </div>`,
  }),
};

/** Since 3.65: the slot in the drawer, German. */
export const BottomSlotDrawerDe: Story = {
  name: 'Bottom Slot Drawer De',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.65: in the drawer the slot is pinned to the bottom of the panel, above the phone\'s home indicator (`env(safe-area-inset-bottom)`), and the items scroll above it. The focus trap includes it: from the slot, Tab goes on to the brand.',
      },
    },
  },
  render: () => ({
    props: { items: MANY_AREAS_DE },
    styles: [ACCOUNT_STYLES],
    template: `
      <div lang="de" style="min-height: 100vh;">
        <lc-sidenav [open]="true" mode="drawer" [items]="items" activeRoute="/bereich-1"
                    brandName="Farnholm" brandLetter="F"
                    closeAriaLabel="Navigation schließen" ariaLabel="Hauptnavigation">${ACCOUNT_BUTTON}
        </lc-sidenav>
      </div>`,
  }),
};

/** Every kind of row and every row state, for `itemSize`. */
const ROW_KINDS: NavigationItem[] = [
  {
    id: 'planning', label: 'Planning', icon: '', route: '', displayOrder: 1, isSection: true,
    children: [
      { id: 'projects', label: 'Projects', icon: 'folder', route: '/projects', displayOrder: 1 },
      { id: 'tasks', label: 'Tasks', icon: 'check-circle', route: '/tasks', displayOrder: 2, badge: { value: 12, tone: 'primary' } },
      { id: 'calendar', label: 'Calendar', icon: 'calendar', route: '/calendar', displayOrder: 3, action: { icon: 'plus', ariaLabel: 'New appointment' } },
      { id: 'documents', label: 'Documents', icon: 'file-text', route: '/documents', displayOrder: 4, hint: '3 new' },
    ],
  },
  {
    id: 'admin', label: 'Administration', icon: '', route: '', displayOrder: 2, isSection: true, collapsible: true,
    children: [
      { id: 'import', label: 'Import delivery notes', icon: 'cloud-upload', route: '', displayOrder: 1, kind: 'action' },
      { id: 'invoices', label: 'Invoices', icon: 'wallet', route: '/invoices', displayOrder: 2, loading: true },
      { id: 'contracts', label: 'Contracts', icon: 'clipboard', route: '/contracts', displayOrder: 3, disabled: true, disabledReason: 'Only for administrators' },
      { id: 'archive', label: 'Archive', icon: 'folder', route: '/archive', displayOrder: 4, muted: true },
      { id: 'site', label: 'Farnholm', icon: '', iconUrl: '/sample/mark.svg', route: '/site', displayOrder: 5 },
    ],
  },
  {
    id: 'people', label: 'People', icon: 'users', route: '', displayOrder: 3,
    children: [
      { id: 'team', label: 'Team', icon: 'user', route: '/team', displayOrder: 1 },
      { id: 'timesheets', label: 'Timesheets', icon: 'clock', route: '/timesheets', displayOrder: 2 },
    ],
  },
];

const sizeRail = (caption: string, attrs: string, width = '240px') => `
  <figure style="margin: 0;">
    <div style="display: flex; height: 760px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
      <lc-sidenav [open]="true" mode="docked" width="${width}" [mobileBreakpoint]="0" [items]="items" activeRoute="/projects"
                  [expandedGroups]="['people']" [showCollapseToggle]="true" brandName="Farnholm" brandLetter="F"
                  ariaLabel="${caption}" ${attrs} />
    </div>
    <figcaption style="margin-top: 8px; font-size: 12px; color: var(--lc-ink-2);">${caption}</figcaption>
  </figure>`;

/** Since 3.65: 36 px rows on the docked rail. */
export const ItemSizeSm: Story = {
  name: 'Item Size Sm',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: `itemSize="sm"` beside the default. The rows, the foldable heading and the collapse button are 36 px high (42 px by default), headings stand 4 px below the row above, and the empty content slot takes no space. This holds on the docked rail from 1024 px window width with a mouse or trackpad (`(pointer: fine)`); on touch screens, in smaller windows and in the drawer everything keeps 44 px. Every row kind and state is drawn as before: badge, hint, action button (28 px), action item, busy, disabled, muted, image. The collapsed rail and `theme="light"` follow; `variant="transparent"` takes the height and keeps its own spacing. At 200 % text the rows grow.',
      },
    },
  },
  render: () => ({
    props: { items: ROW_KINDS },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 24px;">
        ${sizeRail('itemSize md (default)', '')}
        ${sizeRail('itemSize sm', 'itemSize="sm"')}
        ${sizeRail('itemSize sm, collapsed', 'itemSize="sm" [collapsed]="true"')}
        ${sizeRail('itemSize sm, transparent', 'itemSize="sm" variant="transparent"', '280px')}
        ${sizeRail('itemSize sm, theme light', 'itemSize="sm" theme="light"')}
      </div>`,
  }),
};

const AREA_ITEMS: NavigationItem[] = [
  { id: 'start', label: 'Start', icon: 'home', route: '/', displayOrder: 1 },
  {
    id: 'support',
    label: 'Support',
    icon: 'envelope',
    route: '',
    displayOrder: 2,
    accent: 2,
    children: [
      { id: 'open', label: 'Open', icon: 'bell', route: '/support/open', displayOrder: 1, badge: { value: 3 } },
      { id: 'reply', label: 'Waiting for a reply', icon: 'clock', route: '/support/waiting', displayOrder: 2, badge: { value: 1, tone: 'warning', ariaLabel: '1 waiting for you' } },
      { id: 'solved', label: 'Solved', icon: 'check', route: '/support/solved', displayOrder: 3, badge: { value: 2 } },
    ],
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: 'folder',
    route: '',
    displayOrder: 3,
    accent: 3,
    badge: { value: 5 },
    children: [{ id: 'all-projects', label: 'All projects', icon: 'folder', route: '/projects', displayOrder: 1 }],
  },
  { id: 'invoices', label: 'Invoices', icon: 'document-text', route: '/invoices', displayOrder: 4, accent: 4 },
];

/** Since 4.0: `NavigationItem.accent`, plain counts and the dot on the rail. */
export const AreaColours: Story = {
  name: 'Area Colours',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: `NavigationItem.accent` (1 to 6) gives an area its colour: the icon takes it, open and on the rail. A plain count is a number at the end of the row; only what waits for the reader (`variant: \'warning\'`) has a ground. The rail leaves the counts out and shows a dot on a group in which something waits, with the text of that badge for screen readers.',
      },
    },
  },
  render: () => ({
    props: { items: AREA_ITEMS },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 32px;">
        <div class="lc-frame" style="flex: none; width: 264px; height: 420px;"><lc-sidenav mode="docked" width="264px" [open]="true" [mobileBreakpoint]="0" [items]="items" activeRoute="/support/open" ariaLabel="Open" /></div>
        <div class="lc-frame" style="flex: none; width: 66px; height: 420px;"><lc-sidenav mode="docked" [open]="true" [mobileBreakpoint]="0" [items]="items" [collapsed]="true" activeRoute="/support/open" ariaLabel="Collapsed" /></div>
      </div>`,
  }),
};

const SECTION_ITEMS: NavigationItem[] = [
  { id: 'start', label: 'Start', icon: 'home', route: '/', displayOrder: 1 },
  { id: 'tasks', label: 'Tasks', icon: 'check', route: '/tasks', displayOrder: 2, badge: { value: 5 } },
  {
    id: 'work', label: 'Work', icon: '', route: '', displayOrder: 3, isSection: true,
    children: [
      { id: 'projects', label: 'Projects', icon: 'folder', route: '/projects', displayOrder: 1 },
      { id: 'invoices', label: 'Invoices', icon: 'document-text', route: '/invoices', displayOrder: 2 },
      { id: 'support', label: 'Support', icon: 'envelope', route: '/support', displayOrder: 3 },
    ],
  },
  {
    id: 'reports', label: 'Reports', icon: '', route: '', displayOrder: 4, isSection: true,
    children: [
      {
        id: 'costs', label: 'Costs', icon: 'chart-bar', route: '', displayOrder: 1,
        children: [
          { id: 'centres', label: 'Cost centres', icon: '', route: '/costs/centres', displayOrder: 1 },
          { id: 'forecast', label: 'Forecast', icon: '', route: '/costs/forecast', displayOrder: 2 },
        ],
      },
      { id: 'exports', label: 'Exports', icon: 'file', route: '/exports', displayOrder: 2 },
    ],
  },
];

/** Loose items, a section and a section with a group, docked and in the drawer's rows. */
export const SectionsAndLooseItems: Story = {
  name: 'Sections and Loose Items',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1 an item of a section looks like a loose one: the same font size, row height and gap (docked the rows touch; in the drawer they stand 4 px apart). A section with groups is a tree with its closer rows, and only what stands inside a group is a step smaller in the roomy density and on a touch screen.',
      },
    },
  },
  render: () => ({
    props: { items: SECTION_ITEMS, open: ['costs'] },
    template: `
      <div class="lc-frame" style="width: 264px; height: 560px;">
        <lc-sidenav mode="docked" width="264px" [open]="true" [mobileBreakpoint]="0" [items]="items" [expandedGroups]="open"
                    activeRoute="/projects" ariaLabel="Main navigation" />
      </div>`,
  }),
};

/**
 * Groups with a page of their own (since 4.1): „Projects“ with a group inside, „Customers“ with an
 * action, „Money“ without a page (`route: ''`), and one in a section.
 */
const LINKED_GROUPS: NavigationItem[] = [
  { id: 'overview', icon: 'home', label: 'Overview', route: '/overview', displayOrder: 1 },
  {
    id: 'projects', icon: 'folder', label: 'Projects', route: '/projects', displayOrder: 2,
    children: [
      { id: 'morgenbucht', icon: 'sun', label: 'Morgenbucht roof garden', route: '/projects/morgenbucht', displayOrder: 1 },
      {
        id: 'halmgrund', icon: 'home', label: 'Halmgrund green roof', route: '/projects/halmgrund', displayOrder: 2,
        action: { icon: 'plus', ariaLabel: 'New task for Halmgrund green roof' },
        children: [
          { id: 'plans', icon: 'pencil', label: 'Plans', route: '/projects/halmgrund/plans', displayOrder: 1 },
          { id: 'visits', icon: 'calendar', label: 'Visits', route: '/projects/halmgrund/visits', displayOrder: 2 },
        ],
      },
    ],
  },
  {
    id: 'customers', icon: 'users', label: 'Customers', route: '/customers', displayOrder: 3,
    action: { icon: 'plus', ariaLabel: 'New customer' },
    children: [
      { id: 'hotel', icon: 'user', label: 'Hotel Morgenbucht', route: '/customers/morgenbucht', displayOrder: 1 },
      { id: 'housing', icon: 'user', label: 'Halmgrund Housing', route: '/customers/halmgrund', displayOrder: 2 },
    ],
  },
  {
    id: 'money', icon: 'wallet', label: 'Money', route: '', displayOrder: 4,
    children: [
      { id: 'invoices', icon: 'document-text', label: 'Invoices', route: '/invoices', displayOrder: 1 },
      { id: 'costs', icon: 'chart-bar', label: 'Costs', route: '/costs', displayOrder: 2 },
    ],
  },
  {
    id: 'office', icon: '', label: 'Office', route: '', displayOrder: 5, isSection: true,
    children: [
      {
        id: 'support', icon: 'envelope', label: 'Support', route: '/support', displayOrder: 1, badge: { value: 3 },
        children: [
          { id: 'open', icon: 'bell', label: 'Open', route: '/support/open', displayOrder: 1 },
          { id: 'solved', icon: 'check', label: 'Solved', route: '/support/solved', displayOrder: 2 },
        ],
      },
      { id: 'team', icon: 'users', label: 'Team', route: '/team', displayOrder: 2 },
    ],
  },
];

type GroupLinksStory = StoryObj<SidenavComponent & { dir: 'ltr' | 'rtl' }>;

/** Since 4.1: a group is a link to its own page, and a button beside it unfolds its items. */
export const GroupLinks: GroupLinksStory = {
  name: 'Group Links',
  args: { groupLinks: true, groupToggleAriaLabel: 'Subpages of {label}', itemSize: 'md', dir: 'ltr' },
  argTypes: {
    dir: { control: 'inline-radio', options: ['ltr', 'rtl'], description: 'Direction of the story', table: { defaultValue: { summary: 'ltr' } } },
  },
  parameters: {
    controls: { include: ['groupLinks', 'groupToggleAriaLabel', 'itemSize', 'dir'] },
    docs: {
      description: {
        story:
          'Since 4.1: `[groupLinks]="true"`: „Projects“, „Halmgrund green roof“, „Customers“ and „Support“ have `children` and a `route`, so each is a link to its page and, at the end of the row, a button that unfolds its items. Tab reaches „Projects“ (link), then „Subpages of Projects“ (button, `aria-expanded`); a row action stands between them. The page of a group is current on its link, and the group opens once when that happens. „Money“ has no page (`route: \'\'`) and stays one button. The arrow stands where it stood; its hit area and that of the action are 44 px wide each and touch without overlapping. In the story a press on a link makes it the current page.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, items: LINKED_GROUPS, open: ['halmgrund'], route: '/projects' },
    template: `
      <div [attr.dir]="dir" style="display: flex; flex-wrap: wrap; height: 640px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav [open]="true" mode="docked" [position]="dir === 'rtl' ? 'right' : 'left'" width="280px" [mobileBreakpoint]="0" [items]="items"
                    [groupLinks]="groupLinks" [groupToggleAriaLabel]="groupToggleAriaLabel" [itemSize]="itemSize" [(expandedGroups)]="open"
                    [activeRoute]="route" ariaLabel="Main navigation" (itemClick)="route = $event.route" />
        <p role="status" style="flex: 1; min-width: 12rem; margin: 0; padding: 24px; color: var(--lc-ink-2);">Page: <bdi>{{ route }}</bdi></p>
      </div>`,
  }),
};

/** Since 4.1: linked groups in 36 px rows with long German labels. */
export const GroupLinksGerman: Story = {
  name: 'Group Links (German)',
  parameters: {
    lang: 'de',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: the same with `itemSize="sm"` (36 px rows) and `groupToggleAriaLabel="Unterseiten von {label}"`. A long label ends in „…“ before the action and the arrow and shows its full text as `title`; „Rechnungseingangsprüfung“ is the current page of its group.',
      },
    },
  },
  render: () => ({
    props: {
      open: ['stammdaten', 'pruefung'],
      items: [
        { id: 'start', icon: 'home', label: 'Übersicht', route: '/start', displayOrder: 1 },
        {
          id: 'pruefung', icon: 'check-circle', label: 'Rechnungseingangsprüfung', route: '/rechnungseingang', displayOrder: 2, badge: { value: 12, tone: 'warning', ariaLabel: '12 Rechnungen zu prüfen' },
          children: [
            { id: 'offen', icon: 'bell', label: 'Offene Rechnungen', route: '/rechnungseingang/offen', displayOrder: 1 },
            { id: 'freigabe', icon: 'check', label: 'Rechnungsfreigabe Kostenstelle 4711', route: '/rechnungseingang/freigabe', displayOrder: 2 },
          ],
        },
        {
          id: 'stammdaten', icon: 'folder', label: 'Lieferantenstammdaten und Verträge', route: '/stammdaten', displayOrder: 3,
          action: { icon: 'plus', ariaLabel: 'Lieferanten anlegen' },
          children: [
            {
              id: 'vertraege', icon: 'clipboard', label: 'Wartungs- und Pflegeverträge', route: '/stammdaten/vertraege', displayOrder: 1,
              action: { icon: 'plus', ariaLabel: 'Vertrag anlegen' },
              children: [{ id: 'fristen', icon: 'clock', label: 'Fristen', route: '/stammdaten/vertraege/fristen', displayOrder: 1 }],
            },
            { id: 'kostenstellen', icon: 'chart-bar', label: 'Kostenstellen', route: '/stammdaten/kostenstellen', displayOrder: 2 },
          ],
        },
        {
          id: 'auswertungen', icon: 'chart-pie', label: 'Auswertungen', route: '', displayOrder: 4,
          children: [{ id: 'monat', icon: 'chart-bar', label: 'Monatsbericht', route: '/auswertungen/monat', displayOrder: 1 }],
        },
      ] as NavigationItem[],
    },
    template: `
      <div lang="de" style="display: flex; flex-wrap: wrap; height: 520px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-sidenav [open]="true" mode="docked" width="264px" [mobileBreakpoint]="0" itemSize="sm" [items]="items" [(expandedGroups)]="open"
                    [groupLinks]="true" groupToggleAriaLabel="Unterseiten von {label}" activeRoute="/rechnungseingang" ariaLabel="Hauptnavigation" />
        <div style="flex: 1; min-width: 12rem; padding: 24px; color: var(--lc-ink-2);">Rechnungseingangsprüfung</div>
      </div>`,
  }),
};

/** Since 4.1: linked groups on the collapsed rail, with the group menu and without. */
export const RailGroupLinks: Story = {
  name: 'Rail Group Links',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `groupLinks` on the collapsed rail. Left with `railItems` and `railGroupMenu`: the page of a group is the first entry of its menu, with a line below it, instead of the menu\'s head; „Halmgrund green roof“, a group inside, starts its section the same way. „Money“ has no page and keeps its head. The current page is marked in the menu and on the rail. The story opens „Projects“; the arrow keys go through the entries, Escape closes the menu and returns to the rail. Right without `railItems`: the icon of a group is the link to its page, and the rail stays collapsed.',
      },
    },
  },
  render: () => ({
    props: { items: LINKED_GROUPS, rail: LINKED_GROUPS.filter((item) => !item.isSection), route: '/projects', folded: true, plainFolded: true },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 24px;">
        <div style="flex: 1 1 320px; max-width: 560px; display: flex; height: 440px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
          <lc-sidenav [open]="true" mode="docked" width="264px" [mobileBreakpoint]="0" [(collapsed)]="folded" [showCollapseToggle]="true" [items]="items" [railItems]="rail"
                      [railGroupMenu]="true" [groupLinks]="true" [activeRoute]="route" ariaLabel="Main navigation" (itemClick)="route = $event.route || route" />
          <p role="status" style="flex: 1; align-self: flex-end; margin: 0; padding: 24px; color: var(--lc-ink-2);">Page: {{ route }}</p>
        </div>
        <div style="flex: none; display: flex; height: 440px; border: 1px solid var(--lc-hairline); border-radius: 8px;">
          <lc-sidenav [open]="true" mode="docked" width="264px" [mobileBreakpoint]="0" [(collapsed)]="plainFolded" [showCollapseToggle]="true" [items]="items"
                      [groupLinks]="true" [activeRoute]="route" ariaLabel="Main navigation without rail entries" (itemClick)="route = $event.route || route" />
        </div>
      </div>`,
  }),
  play: openFirstRailGroup,
};

/** Items with and without an icon in one section (since 4.1). */
const MIXED_ICONS: NavigationItem[] = [
  {
    id: 'project', icon: '', label: 'Morgenbucht roof garden', route: '', displayOrder: 1, isSection: true,
    children: [
      { id: 'overview', icon: 'home', label: 'Overview', route: '/overview', displayOrder: 1 },
      { id: 'plan', icon: '', label: 'Planting plan', route: '/planting-plan', displayOrder: 2 },
      { id: 'visits', icon: 'calendar', label: 'Site visits', route: '/visits', displayOrder: 3 },
      {
        id: 'invoices', icon: '', label: 'Invoices', route: '', displayOrder: 4,
        children: [
          { id: 'due', icon: 'clock', label: 'Due', route: '/invoices/due', displayOrder: 1, badge: { value: 2 } },
          { id: 'paid', icon: '', label: 'Paid', route: '/invoices/paid', displayOrder: 2 },
        ],
      },
    ],
  },
  {
    id: 'more', icon: '', label: 'More', route: '', displayOrder: 2, isSection: true,
    children: [
      { id: 'team', icon: '', label: 'Team', route: '/team', displayOrder: 1 },
      { id: 'settings', icon: 'settings', label: 'Settings', route: '/settings', displayOrder: 2 },
    ],
  },
];

const iconRail = (caption: string, attrs: string, width = 'width: 264px;') => `
  <figure style="margin: 0;">
    <div class="lc-frame" style="${width} height: 470px;">
      <lc-sidenav mode="docked" width="264px" [open]="true" [mobileBreakpoint]="0" [items]="items" [expandedGroups]="['invoices']"
                  activeRoute="/planting-plan" ariaLabel="${caption}" ${attrs} />
    </div>
    <figcaption style="margin-top: 8px; font-size: 12px; color: var(--lc-ink-2);">${caption}</figcaption>
  </figure>`;

/** Since 4.1: items without an icon keep its column. */
export const ReserveIcon: Story = {
  name: 'Reserve Icon',
  args: { reserveIcon: true, mode: 'docked' },
  parameters: {
    controls: { include: ['reserveIcon', 'mode'] },
    docs: {
      description: {
        story:
          'Since 4.1: a section draws no icon for an item without one, so its label starts further left (the rail in the middle, the default). With `[reserveIcon]="true"` the item keeps the icon column, and all labels of the section start on one line, also inside the group „Invoices“, because „Due“ has an icon. The collapsed rail draws icons only and is the same with and without it: an item without an icon is an empty tile there. `mode="drawer"` shows the same in the drawer.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, items: MIXED_ICONS },
    template: `
      @if (mode === 'drawer') {
        <lc-sidenav mode="drawer" [open]="true" [items]="items" [expandedGroups]="['invoices']" [reserveIcon]="reserveIcon" activeRoute="/planting-plan" ariaLabel="Drawer" />
      } @else {
        <div style="display: flex; flex-wrap: wrap; gap: 24px;">
          ${iconRail('With reserveIcon', '[reserveIcon]="reserveIcon"')}
          ${iconRail('Default', '')}
          ${iconRail('Collapsed, with reserveIcon', '[reserveIcon]="reserveIcon" [collapsed]="true"', 'width: 66px;')}
        </div>
      }`,
  }),
};

/** 13 areas; the badge of the 11th has a text for screen readers. */
const SHELL_AREAS: NavigationItem[] = [
  ['home', 'Overview'], ['folder', 'Projects'], ['check-circle', 'Tasks'], ['calendar', 'Site visits'], ['users', 'Customers'], ['document-text', 'Invoices'], ['chart-bar', 'Costs'],
  ['clipboard', 'Contracts'], ['truck', 'Deliveries'], ['file', 'Files'], ['envelope', 'Support'], ['user', 'Team'], ['settings', 'Settings'],
].map(([icon, label], i) => ({
  id: `area-${i + 1}`,
  icon,
  label,
  route: `/area-${i + 1}`,
  displayOrder: i + 1,
  ...(i === 10 ? { badge: { value: 3, tone: 'warning', ariaLabel: '3 requests waiting for an answer' } } : {}),
}));

/** Since 4.1: the slot's place below a header, with few and with many items. */
export const BottomSlotBelowHeader: StoryObj<SidenavComponent & { entries: 3 | 13 }> = {
  name: 'Bottom Slot Below Header',
  args: { entries: 3 },
  argTypes: {
    entries: { control: 'inline-radio', options: [3, 13], description: 'Number of items in the story', table: { defaultValue: { summary: '3' } } },
  },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['entries'] },
    docs: {
      description: {
        story:
          '`[sidenav-bottom]` stands at the bottom edge of the panel, and the panel is as tall as its box. In the side column of `lc-app-shell` that box is the window below the header, so the slot stands at the lower edge of the window with three items as with 13 (`entries`). When the items need more room, only their list scrolls. Outside the shell give the parent of `lc-sidenav` a height. The side column shows from 1024 px window width.',
      },
    },
  },
  render: ({ entries }) => ({
    moduleMetadata: { imports: [AppShellComponent, AppPageComponent, HeaderComponent] },
    props: { items: SHELL_AREAS.slice(0, entries) },
    styles: [ACCOUNT_STYLES],
    template: `
      <lc-app-shell>
        <lc-header shell-header ${SAMPLE_MARK} [sticky]="false" title="Farnholm Workspace" titleTag="span" brandAriaLabel="Farnholm Workspace – home" />
        <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0" [items]="items" activeRoute="/area-1" ariaLabel="Main navigation">
          <button sidenav-bottom type="button" class="story-account" aria-label="Account of Marlene Lindqvist">
            <span class="story-account__avatar" data-initials="ML" aria-hidden="true"></span>
            <span class="story-account__name">Marlene Lindqvist</span>
          </button>
        </lc-sidenav>
        <lc-app-page>
          <h1 style="margin: 0; color: var(--lc-ink);">Overview</h1>
          <p style="margin: 0; color: var(--lc-ink-2);">Three projects are running, two site visits are planned for this week.</p>
        </lc-app-page>
      </lc-app-shell>`,
  }),
};

/** Three levels, a hint and one long name, for the drawer at enlarged text. */
const LARGE_TEXT_AREAS_DE: NavigationItem[] = [
  { id: 'overview', icon: 'home', label: 'Übersicht', route: '/uebersicht', displayOrder: 1 },
  {
    id: 'projects', icon: 'folder', label: 'Projekte', route: '', displayOrder: 2,
    children: [
      {
        id: 'ostkai', icon: 'folder', label: 'Innenhof Ostkai', route: '', displayOrder: 1,
        children: [
          { id: 'tasks', icon: 'check-circle', label: 'Aufgaben', route: '/projekte/ostkai/aufgaben', displayOrder: 1 },
          { id: 'members', icon: 'users', label: 'Projektteammitgliederverwaltung', route: '/projekte/ostkai/team', displayOrder: 2 },
        ],
      },
      { id: 'morgenbucht', icon: 'sun', label: 'Dachgarten Morgenbucht', route: '/projekte/morgenbucht', displayOrder: 2 },
    ],
  },
  { id: 'cost-centres', icon: 'chart-bar', label: 'Kostenstellen', route: '/kostenstellen', hint: 'Desktop-App', displayOrder: 3 },
  { id: 'settings', icon: 'cog-6-tooth', label: 'Einstellungen', route: '/einstellungen', displayOrder: 4 },
];

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';

/** Since 4.1 (WCAG 1.4.4): at enlarged text every name is whole and the close button stands beside the first row. */
export const DrawerLargeTextDe: StoryObj<SidenavComponent & { textSize: StoryTextSize }> = {
  name: 'Drawer at 200 % Text (phone, German)',
  args: { textSize: '200%' },
  argTypes: {
    textSize: {
      control: 'inline-radio',
      options: ['200%', '100%'],
      description:
        "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
      table: { defaultValue: { summary: "'200%'" } },
    },
  },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize'] },
    docs: {
      description: {
        story:
          'Since 4.1: from 125 % text size (a 20 px root) the drawer shows every name whole: the names of the items, the brand and its second line take as many lines as they need instead of ending in "…", with a hyphen where the language of the page has one (`lang`). A `hint` stands on the line under its name, and from the third level on the names get no further indent. On a phone the panel is up to 320 px wide instead of 280 and leaves 44 px of the page to tap (40 in a window of 320 px, as before). The close button keeps its 40 px, so it no longer grows over the first row of `[sidenav-top]`. Since 4.2 the docked rail shows every name whole too, and `lc-sidenav-placeholder` with it (its story „At 200 % Text“). At 100 % (`textSize`) nothing changes: one line, "…" and the tooltip. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: ({ textSize }) => ({
    props: { textSize, items: LARGE_TEXT_AREAS_DE, open: ['projects', 'ostkai'] },
    styles: [
      `.story-home { display: flex; align-items: center; gap: 10px; min-block-size: 44px; margin-inline-end: 52px; padding-inline: 13px 0; border-radius: var(--lc-radius-control); color: var(--lc-ink); font-weight: var(--lc-font-weight-semibold); text-decoration: none; }
       .story-home:focus-visible { outline: 2px solid var(--lc-focus); outline-offset: -2px; }`,
    ],
    template: `
      <div lang="de" [attr.data-lc-story-text]="textSize" style="min-height: 100vh;">
        <lc-sidenav [open]="true" mode="drawer" [items]="items" [(expandedGroups)]="open" activeRoute="/projekte/ostkai/team"
                    closeAriaLabel="Navigation schließen" ariaLabel="Hauptnavigation" style="--lc-sidenav-drawer-top: 0.875rem;">
          <a sidenav-top class="story-home" href="#uebersicht" aria-label="Farnholm – Startseite"><img src="/sample/mark.svg" width="28" height="28" alt="" />Farnholm</a>
        </lc-sidenav>
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};
