import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
import { containsItem, currentItemParents, currentNavigationItem, hasIconColumn, isLinkedGroup, navigationLinks, sortRailNavigationItems } from './navigation-current';

const item = (id: string, displayOrder: number): NavigationItem => ({ id, icon: 'home', label: id, route: `/${id}`, displayOrder });

describe('sortRailNavigationItems (4.0)', () => {
  it('sorts by displayOrder', () => {
    const sorted = sortRailNavigationItems([item('b', 2), item('a', 1), item('c', 3)]);
    expect(sorted.map((i) => i.id)).toEqual(['a', 'b', 'c']);
  });

  it('keeps the array order for equal displayOrder values', () => {
    const sorted = sortRailNavigationItems([item('x', 1), item('y', 1), item('z', 0)]);
    expect(sorted.map((i) => i.id)).toEqual(['z', 'x', 'y']);
  });

  it('keeps the array order for entries without a finite displayOrder', () => {
    const missing = { ...item('m', 0), displayOrder: undefined as unknown as number };
    const sorted = sortRailNavigationItems([item('p', 2), missing, item('q', 1), { ...item('n', 0), displayOrder: Number.NaN }]);
    expect(sorted.map((i) => i.id)).toEqual(['q', 'p', 'm', 'n']);
  });

  it('does not change the input', () => {
    const input = [item('b', 2), item('a', 1)];
    sortRailNavigationItems(input);
    expect(input.map((i) => i.id)).toEqual(['b', 'a']);
  });
});

describe('groups as links (4.1)', () => {
  const ids = (items: readonly NavigationItem[]) => items.map((i) => i.id);
  const month: NavigationItem = { ...item('month', 1), children: [item('week', 1)] };
  const plans: NavigationItem = { ...item('plans', 2), children: [month, item('year', 2)] };
  const section: NavigationItem = { ...item('section', 3), isSection: true, children: [plans] };
  const items = [item('start', 1), section];

  it('a group with a route is one, a section, an action item and a plain link are not', () => {
    expect(isLinkedGroup(plans, true)).toBe(true);
    expect(isLinkedGroup({ ...item('lazy', 1), hasChildren: true }, true)).toBe(true);
    expect([plans, section, item('start', 1), { ...plans, route: '' }, { ...plans, kind: 'action' as const }].map((i, n) => isLinkedGroup(i, n > 0))).toEqual([false, false, false, false, false]);
  });

  it('off: only the items without children are links; on: a group stands before its items', () => {
    expect(ids(navigationLinks(items))).toEqual(['start', 'week', 'year']);
    expect(ids(navigationLinks(items, true))).toEqual(['start', 'plans', 'month', 'week', 'year']);
  });

  it('the current group wins over an item of its own with the same route, and is open itself', () => {
    const same = { ...plans, children: [{ ...item('all', 1), route: '/plans' }] };
    expect(currentNavigationItem(navigationLinks([same], true), '/plans', '')).toBe(same);
    expect(currentItemParents(items, month)).toEqual(['plans', 'month']);
    expect(currentItemParents(items, month.children?.[0] ?? null)).toEqual(['plans', 'month']);
    // an item that is not in the list opens nothing
    expect(currentItemParents(items, { ...plans })).toEqual([]);
  });

  it('knows what a group holds', () => {
    expect([containsItem(section, month), containsItem(plans, plans), containsItem(month, plans)]).toEqual([true, false, false]);
    expect(hasIconColumn(plans)).toBe(true);
    expect(hasIconColumn({ ...plans, children: [{ ...item('a', 1), icon: '' }] })).toBe(false);
    expect(hasIconColumn({ ...plans, children: [{ ...item('a', 1), icon: '', iconUrl: '/a.svg' }] })).toBe(true);
  });
});
