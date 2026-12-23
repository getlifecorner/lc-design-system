import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
import { sortRailNavigationItems } from './navigation-current';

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
