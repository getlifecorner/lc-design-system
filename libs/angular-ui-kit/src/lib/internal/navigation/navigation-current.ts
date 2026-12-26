import type { Router } from '@angular/router';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';

/**
 * The side navigation's current-item rules (since 3.5), moved out of
 * `lc-sidenav` unchanged (since 3.6) so `lc-sidenav-placeholder` expands the
 * same groups before the sidenav has loaded.
 *
 * @internal
 */

/** The items sorted by `displayOrder`. */
export function sortNavigationItems(items: readonly NavigationItem[]): NavigationItem[] {
  return [...items].sort((a, b) => a.displayOrder - b.displayOrder);
}

/**
 * The rail's entries by `displayOrder` (since 4.0). Equal or missing values keep
 * the array order, so the rail needs no unique numbers.
 */
export function sortRailNavigationItems(items: readonly NavigationItem[]): NavigationItem[] {
  const order = (item: NavigationItem): number => (Number.isFinite(item.displayOrder) ? item.displayOrder : Number.POSITIVE_INFINITY);
  return [...items].sort((a, b) => {
    const diff = order(a) - order(b);
    return Number.isNaN(diff) ? 0 : diff;
  });
}

/**
 * Every item rendered as a link, in display order (depth first): simple items,
 * the children of a group, the children of a section, and the children of a
 * section's sub-group. Since 3.47: groups nest to any depth, so a group's child
 * with children is a group too (its children are the links); up to three levels
 * the list is the same as before. Since 4.1 (`groupLinks`): a group with a route
 * is a link too and comes before its children, so it wins over a child with the
 * same route.
 */
export function navigationLinks(sortedItems: readonly NavigationItem[], groupLinks = false): NavigationItem[] {
  const links: NavigationItem[] = [];
  const collect = (item: NavigationItem): void => {
    const group = isNavigationGroup(item);
    if (!group || isLinkedGroup(item, groupLinks)) links.push(item);
    if (group) for (const child of item.children ?? []) collect(child);
  };
  for (const item of sortedItems) {
    if (item.isSection) for (const child of item.children ?? []) collect(child);
    else collect(item);
  }
  return links;
}

/** The items from the top level down to `target`'s parent (since 3.47), or null when `target` isn't in the tree. */
function ancestorsOf(items: readonly NavigationItem[], target: NavigationItem, path: NavigationItem[]): NavigationItem[] | null {
  for (const item of items) {
    if (item === target) return path;
    if (item.children?.length) {
      const found = ancestorsOf(item.children, target, [...path, item]);
      if (found) return found;
    }
  }
  return null;
}

/**
 * Whether the item is a collapsible group: it has children, or (since 3.44)
 * loads them on demand (`hasChildren`), also while it has none yet.
 */
export function isNavigationGroup(item: NavigationItem): boolean {
  return !!item.children?.length || !!item.hasChildren;
}

/**
 * Whether a group is a link to its own page beside a button that unfolds it
 * (since 4.1): with `groupLinks`, a group with a `route`. A section and an action
 * item never are.
 */
export function isLinkedGroup(item: NavigationItem, groupLinks: boolean): boolean {
  return groupLinks && !item.isSection && item.kind !== 'action' && !!item.route && isNavigationGroup(item);
}

/** Whether `target` is below `item`, at any depth (in the placeholder too since 4.1). */
export function containsItem(item: NavigationItem, target: NavigationItem): boolean {
  return !!item.children?.some((child) => child === target || containsItem(child, target));
}

/** Whether an item of the group draws an icon (since 4.1, `reserveIcon`): the others then keep the icon column. */
export function hasIconColumn(group: NavigationItem): boolean {
  return !!group.children?.some((child) => !!child.icon || !!child.iconUrl);
}

/** The routes an item is current for (since 3.44): `route`, then `matchRoutes`. Action items have none. */
function routesOf(link: NavigationItem): string[] {
  if (link.kind === 'action') return [];
  return link.matchRoutes?.length ? [link.route, ...link.matchRoutes] : [link.route];
}

/** The router URL's path: primary outlet only, no query, fragment or matrix parameters. */
export function navigationPath(router: Pick<Router, 'parseUrl'>, url: string): string {
  const segments = router.parseUrl(url).root.children['primary']?.segments ?? [];
  return `/${segments.map((segment) => segment.path).join('/')}`;
}

/**
 * The one current link (or none). Since 3.44: the first link with `current`
 * wins. With `activeRoute` set: the first link whose route equals it. Without:
 * the router's path — the exact match wins, otherwise the longest link route
 * the path continues with a `/` (`/` matches only `/`); ties go to the first
 * link in display order. Since 3.44: a link's `matchRoutes` count as its
 * routes, and action items (`kind: 'action'`) are never matched by a route.
 */
export function currentNavigationItem(
  links: readonly NavigationItem[],
  activeRoute: string,
  path: string,
): NavigationItem | null {
  const flagged = links.find((link) => link.current);
  if (flagged) return flagged;
  if (activeRoute !== '') return links.find((link) => routesOf(link).includes(activeRoute)) ?? null;
  const exact = links.find((link) => routesOf(link).includes(path));
  if (exact) return exact;
  let best: NavigationItem | null = null;
  let bestLength = 0;
  for (const link of links) {
    for (const route of routesOf(link)) {
      if (!route || route === '/' || !path.startsWith(`${route}/`)) continue;
      if (!best || route.length > bestLength) {
        best = link;
        bestLength = route.length;
      }
    }
  }
  return best;
}

/**
 * Ids of the collapsible parents (top-level groups, section sub-groups) that
 * contain the current item. Since 3.47: every group above it, at any depth, top
 * down (sections are not groups). Since 4.1 (`groupLinks`): the current item itself
 * at the end when it is a group, so its own page opens it.
 */
export function currentItemParents(items: readonly NavigationItem[], current: NavigationItem | null): string[] {
  if (!current) return [];
  const above = ancestorsOf(items, current, []);
  if (!above) return [];
  const open = above.filter((item) => !item.isSection);
  return (isNavigationGroup(current) ? [...open, current] : open).map((item) => item.id);
}
