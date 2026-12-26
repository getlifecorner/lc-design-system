import type { Tone } from '@lifecorner/angular-ui-kit/tone';
import type { ItemRowState } from './item-row-state.interface';

/**
 * Kind of a sidenav item (since 3.44): `link` (a router link, as before) or
 * `action` (a button that emits `itemClick` only; the app sets `current`).
 */
export type NavigationItemKind = 'link' | 'action';

/**
 * NavigationItem interface for sidenav navigation
 *
 * Represents a navigation item with icon, label, route, and optional role requirement.
 * Can also represent a section header (group) when `isSection` is true.
 *
 * Since 3.44: the shared row states of `ItemRowState` (`loading`, `disabled`,
 * `disabledReason`, `tooltip`) and action items, an app-set `current`, children
 * on demand, a `hint`, `matchRoutes`, `iconUrl` and `muted`.
 */
export interface NavigationItem extends ItemRowState {
  /**
   * Unique identifier for the navigation item
   */
  id: string;

  /**
   * Icon name from lc-icons library (e.g., 'home', 'paint-brush')
   */
  icon: string;

  /**
   * Display label for the navigation item
   */
  label: string;

  /**
   * Angular route path (e.g., '/', '/tasks'). Ignored on `kind: 'action'`
   * (pass `''`). On an item with `children` it is used with `groupLinks`
   * (since 4.1).
   */
  route: string;

  /**
   * The role that a person needs for this item (e.g., 'accounting'), for the app's
   * own filter. The kit doesn't evaluate it: pass only the items to be shown.
   */
  requiredRole?: string;

  /**
   * Display order in sidebar (1 = first)
   */
  displayOrder: number;

  /**
   * Optional nested navigation items for multi-level navigation. In
   * `lc-sidenav` they nest to any depth (since 3.47): a child with children is
   * a group of its own.
   */
  children?: NavigationItem[];

  /**
   * When true, this item acts as a non-clickable section header/headline.
   * Children are displayed beneath it with the label as a group title.
   */
  isSection?: boolean;

  /**
   * On a section (`isSection`, since 3.45): its heading becomes a disclosure
   * button that folds the section's items (`lc-sidenav` `collapsedSections`).
   * The rail ignores folding.
   */
  collapsible?: boolean;

  /**
   * Optional action button displayed on the right side of the item.
   * Emits `itemActionClick` when clicked (e.g. to open a modal or context menu).
   */
  action?: {
    /** Icon name from lc-icons library (e.g., 'plus', 'ellipsis-horizontal') */
    icon: string;
    /** Accessible label for the action button */
    ariaLabel?: string;
    /**
     * Since 3.48: the action opens a popup: `aria-haspopup` on the button and
     * `aria-expanded` (`true` while `lc-sidenav` `expandedActionId` is this
     * item's id), also in prerendered HTML.
     */
    hasPopup?: 'menu' | 'dialog';
  };

  /**
   * Optional badge displayed on the right side of the item (e.g. count).
   * Rendered as a small pill badge.
   */
  badge?: {
    /** Text or number to display inside the badge */
    value: string | number;
    /** Tone of the badge; a `neutral` count is a plain number. @default 'neutral' */
    tone?: Tone;
    /**
     * Read after the label instead of the sidenav's `badgeAriaLabel`
     * (since 3.44), e.g. "56/60" → "56 von 60 geladen".
     */
    ariaLabel?: string;
    /** The badge's text in the row tooltip, after " · " (since 3.44). */
    tooltip?: string;
  };

  /**
   * `'action'` (since 3.44): a `<button>` that emits `itemClick` only;
   * `route` is ignored and routes never make it current (the app sets
   * `current`). Default `'link'`.
   */
  kind?: NavigationItemKind;

  /**
   * The current item (since 3.44): `aria-current="page"` and the current look.
   * The first such item in display order wins over `activeRoute` and the
   * router.
   */
  current?: boolean;

  /**
   * A group whose children load on demand (since 3.44): it shows the chevron
   * with no children yet, and opening it emits `expandRequest` while it has
   * none.
   */
  hasChildren?: boolean;

  /** The open group's children are loading (since 3.44): a loading row and `aria-busy`. */
  childrenLoading?: boolean;

  /**
   * Right-aligned text beside the label (since 3.44), e.g. where an editor
   * lives instead ("Desktop app"). In the item's accessible name; hidden on the
   * rail; ellipsis with the full text in `title`.
   */
  hint?: string;

  /**
   * Further routes the item is current for (since 3.44), matched like `route`
   * (exact, then the longest prefix), e.g. every address an area owns.
   */
  matchRoutes?: string[];

  /** An image URL instead of `icon` (since 3.44): `alt=""`, 20 px, 22 px on the rail. */
  iconUrl?: string;

  /** A quieter ink at rest (since 3.44); the item is still a link. */
  muted?: boolean;

  /**
   * The area this item belongs to (since 4.0): its icon takes the area colour
   * 1 to 6 (`--lc-area-1` … `--lc-area-6`), on the collapsed rail too. The
   * colour only helps to find the area; the label still names it. Without it
   * the icon has the ink of the text.
   */
  accent?: 1 | 2 | 3 | 4 | 5 | 6;

  /**
   * Since 3.50: a `kind: 'action'` item opens a popup (e.g. a group menu beside
   * the rail): `aria-haspopup` on its button and `aria-expanded` (`true` while
   * `lc-sidenav` `expandedActionId` is this item's id). Ignored on links.
   */
  hasPopup?: 'menu' | 'dialog';
}

/** Payload of `lc-sidenav`'s `railItemClick` (since 3.50). */
export interface NavigationRailItemEvent {
  /** The `railItems` entry that was pressed. */
  item: NavigationItem;
  /** The `click` event. */
  event: MouseEvent;
  /**
   * The rail item's link or button, to anchor a menu beside the rail and to
   * pass as the menu's `returnFocusTo`.
   */
  element: HTMLElement;
}

/** Payload of `lc-sidenav`'s `itemContextMenu` (since 3.44). */
export interface NavigationItemContextMenuEvent {
  /** The item the context menu was requested on. */
  item: NavigationItem;
  /**
   * The `contextmenu` event (the kit doesn't call `preventDefault`). For a long
   * press (`contextMenuOnLongPress`, since 3.45) the kit's own `contextmenu`
   * event at the press point.
   */
  event: MouseEvent;
}

/** Payload of `lc-sidenav`'s `itemActionClick` (since 3.47). */
export interface NavigationItemActionEvent {
  /** The item whose `action` button was pressed. */
  item: NavigationItem;
  /** The button's `click` event. */
  event: MouseEvent;
  /** The action button, to anchor a menu to it (and to return the focus to). */
  element: HTMLButtonElement;
}
