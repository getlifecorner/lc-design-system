import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { SidenavComponent } from './sidenav.component';

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (media: string) => ({ matches: false, media, addEventListener: () => undefined, removeEventListener: () => undefined }),
});

/**
 * 4.1: an item of a section has the font size and the gap of a loose one. Rows, gaps and
 * fonts in all three densities and in the drawer are measured in the browser.
 */
const SHEET = 'sidenav/sidenav.component.scss';
const PLACEHOLDER = 'sidenav-placeholder/sidenav-placeholder.component.scss';
const INSIDE_A_GROUP = '.lc-sidenav__nav-children .lc-sidenav__nav-item';

const ITEMS: NavigationItem[] = [
  { id: 'start', label: 'Start', icon: 'home', route: '/', displayOrder: 1 },
  {
    id: 'work', label: 'Work', icon: '', route: '', displayOrder: 2, isSection: true,
    children: [
      { id: 'projects', label: 'Projects', icon: 'folder', route: '/projects', displayOrder: 1 },
      { id: 'export', label: 'Export', icon: 'file', route: '', displayOrder: 2, kind: 'action' },
      {
        id: 'costs', label: 'Costs', icon: 'chart-bar', route: '', displayOrder: 3,
        children: [
          { id: 'centres', label: 'Cost centres', icon: '', route: '/centres', displayOrder: 1 },
          { id: 'years', label: 'Years', icon: '', route: '', displayOrder: 2, children: [{ id: '2026', label: '2026', icon: '', route: '/2026', displayOrder: 1 }] },
        ],
      },
    ],
  },
];

describe('lc-sidenav: items of a section', () => {
  describe('the font', () => {
    let fixture: ComponentFixture<SidenavComponent>;
    const item = (label: string) =>
      [...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.lc-sidenav__nav-item')].find(
        (row) => row.querySelector('.lc-sidenav__nav-label')?.textContent?.trim() === label,
      ) as HTMLElement;

    beforeEach(() => {
      TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(withXhr()), provideHttpClientTesting()] });
      fixture = TestBed.createComponent(SidenavComponent);
      for (const [name, value] of Object.entries({ items: ITEMS, open: true, mode: 'docked', mobileBreakpoint: 0, expandedGroups: ['costs', 'years'] })) {
        fixture.componentRef.setInput(name, value);
      }
      fixture.detectChanges();
    });

    it('is a step smaller only inside a group, a group row there included', () => {
      expect(valuesOf(SHEET, INSIDE_A_GROUP)['font-size']).toBe('var(--lc-font-size-sm)');
      for (const label of ['Start', 'Projects', 'Export', 'Costs']) expect([label, item(label).matches(INSIDE_A_GROUP)]).toEqual([label, false]);
      for (const label of ['Cost centres', 'Years', '2026']) expect([label, item(label).matches(INSIDE_A_GROUP)]).toEqual([label, true]);
    });

    it('comes from no other rule than the item, the group and the transparent rail', () => {
      const sized = rulesOf(SHEET)
        .filter((rule) => rule.body['font-size'])
        .flatMap((rule) => rule.selectors.map((selector) => [selector, rule.body['font-size']]))
        .filter(([selector]) => /\.lc-sidenav__nav-item(--\w+)?$/.test(selector));
      // the last one has the weight of the group's rule and stands after it
      expect(sized).toEqual([
        ['.lc-sidenav__nav-item', 'var(--lc-text)'],
        [INSIDE_A_GROUP, 'var(--lc-font-size-sm)'],
        ['.lc-sidenav--transparent .lc-sidenav__nav-item', 'var(--lc-font-size-base)'],
      ]);
    });
  });

  describe.each([SHEET, PLACEHOLDER])('the gap in %s', (sheet) => {
    it('is one value for the loose items and the items of a section', () => {
      expect(valuesOf(sheet, '.lc-sidenav__nav')).toMatchObject({ '--_lc-sidenav-item-gap': 'var(--lc-gap-xs)', gap: 'var(--_lc-sidenav-item-gap)' });
      expect(valuesOf(sheet, '.lc-sidenav__section-items')['gap']).toBe('var(--_lc-sidenav-item-gap)');
      // docked the rows touch
      const docked = valuesOf(sheet, '.lc-sidenav__nav--docked');
      expect(docked['--_lc-sidenav-item-gap']).toBe('0px');
      expect(docked['gap']).toBeUndefined();
    });

    it('a section with groups, the rail and the transparent rail keep their own', () => {
      const tree = '.lc-sidenav__section-items:has(> li > .lc-sidenav__nav-item-row > .lc-sidenav__nav-item--parent)';
      expect(valuesOf(sheet, tree)['gap']).toBe('1px');
      expect(valuesOf(sheet, '.lc-sidenav--collapsed .lc-sidenav__section-items')['gap']).toBe('0.125rem');
      expect(valuesOf(sheet, '.lc-sidenav--collapsed .lc-sidenav__nav')['gap']).toBe('0.125rem');
      expect(valuesOf(sheet, '.lc-sidenav--transparent .lc-sidenav__section-items')['gap']).toBe('var(--lc-space-1)');
      expect(valuesOf(sheet, '.lc-sidenav--transparent .lc-sidenav__nav--docked')['gap']).toBe('var(--lc-space-1)');
    });
  });
});
