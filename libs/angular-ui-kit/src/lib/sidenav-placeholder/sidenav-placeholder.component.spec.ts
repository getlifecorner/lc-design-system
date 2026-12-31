import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { compile } from 'sass';
import { resolve } from 'path';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
import { SidenavComponent } from '@lifecorner/angular-ui-kit/sidenav';
import { SidenavPlaceholderComponent } from './sidenav-placeholder.component';

// JSDOM has no matchMedia; lc-sidenav reads it for its mobile breakpoint.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

const flat: NavigationItem[] = [
  { id: 'today', icon: 'sun', label: 'Heute', route: '/', displayOrder: 1 },
  { id: 'household', icon: 'home', label: 'Haushaltsübersicht', route: '/household', displayOrder: 2 },
  { id: 'settings', icon: 'settings', label: 'Benachrichtigungseinstellungen', route: '/settings', displayOrder: 3 },
];

const nested: NavigationItem[] = [
  { id: 'today', icon: 'sun', label: 'Heute', route: '/', displayOrder: 1 },
  {
    id: 'money', icon: 'banknotes', label: 'Finanzen', route: '', displayOrder: 2,
    children: [
      { id: 'budget', icon: 'chart-bar', label: 'Budget', route: '/money/budget', displayOrder: 1 },
      { id: 'accounts', icon: 'building-library', label: 'Konten', route: '/money/accounts', displayOrder: 2 },
    ],
  },
  {
    id: 'section', icon: '', label: 'Haushalt', route: '', displayOrder: 3, isSection: true,
    children: [
      { id: 'members', icon: 'users', label: 'Mitglieder', route: '/members', displayOrder: 1 },
      {
        id: 'lists', icon: 'check', label: 'Listen', route: '', displayOrder: 2,
        children: [
          { id: 'shopping', icon: '', label: 'Einkauf', route: '/lists/shopping', displayOrder: 1 },
          { id: 'chores', icon: '', label: 'Aufgaben', route: '/lists/chores', displayOrder: 2 },
        ],
      },
    ],
  },
];

/** Groups three levels deep, groups that load, a group and foldable headings in sections, items with an action or no icon. */
const deep: NavigationItem[] = [
  { id: 'overview', icon: 'home', label: 'Overview', route: '/', displayOrder: 1, badge: { value: 4 } },
  {
    id: 'projects', icon: 'folder', label: 'Projects', route: '/projects', displayOrder: 2, action: { icon: 'plus' },
    children: [
      { id: 'harbour', icon: '', label: 'Harbour roof', route: '/projects/harbour', displayOrder: 1, action: { icon: 'plus' } },
      {
        id: 'school', icon: 'folder', label: 'School yard', route: '/projects/school', displayOrder: 2,
        children: [
          { id: 'plans', icon: 'document', label: 'Plans', route: '/projects/school/plans', displayOrder: 1 },
          {
            id: 'visits', icon: 'calendar', label: 'Visits', route: '', displayOrder: 2,
            children: [{ id: 'may', icon: '', label: 'May', route: '/projects/school/visits/may', displayOrder: 1 }],
          },
        ],
      },
      { id: 'archive', icon: 'archive-box', label: 'Archive', route: '', displayOrder: 3, hasChildren: true },
    ],
  },
  { id: 'customers', icon: 'users', label: 'Customers', route: '', displayOrder: 3, hasChildren: true, childrenLoading: true },
  {
    id: 'team', icon: '', label: 'Team', route: '', displayOrder: 4, isSection: true, collapsible: true, action: { icon: 'plus' },
    children: [
      { id: 'people', icon: 'users', label: 'People', route: '/people', displayOrder: 1 },
      { id: 'rota', icon: '', label: 'Rota', route: '/rota', displayOrder: 2, loading: true },
      { id: 'photo', icon: '', iconUrl: '/sample/mark.svg', label: 'Photo wall', route: '/photo', displayOrder: 3 },
    ],
  },
  {
    id: 'office', icon: '', label: 'Office', route: '', displayOrder: 5, isSection: true, collapsible: true,
    children: [
      { id: 'mail', icon: '', label: 'Mail', route: '/mail', displayOrder: 1 },
      {
        id: 'papers', icon: '', label: 'Papers', route: '/papers', displayOrder: 2,
        children: [
          { id: 'contracts', icon: 'document', label: 'Contracts', route: '/papers/contracts', displayOrder: 1 },
          { id: 'offers', icon: '', label: 'Offers', route: '/papers/offers', displayOrder: 2, action: { icon: 'plus' } },
        ],
      },
      {
        id: 'keys', icon: 'key', label: 'Keys', route: '', displayOrder: 3, childrenLoading: true,
        children: [{ id: 'gate', icon: '', label: 'Gate', route: '/keys/gate', displayOrder: 1 }],
      },
    ],
  },
  {
    id: 'plain', icon: '', label: 'Plain', route: '', displayOrder: 6, isSection: true,
    children: [{ id: 'help', icon: '', label: 'Help', route: '/help', displayOrder: 1 }],
  },
];

/** The same bindings on both, side by side. */
@Component({
  selector: 'lc-test-pair',
  imports: [SidenavComponent, SidenavPlaceholderComponent],
  template: `
    <lc-sidenav class="real" mode="docked" [mobileBreakpoint]="0" [open]="isOpen()" [collapsed]="collapsed()"
                [width]="width()" [variant]="variant()" [theme]="theme()" [position]="position()" [itemSize]="itemSize()"
                [showLogo]="showLogo()" [logoSize]="logoSize()" [items]="items()" [activeRoute]="activeRoute()"
                [expandedGroups]="expandedGroups()" [collapsedSections]="collapsedSections()"
                [groupLinks]="groupLinks()" [reserveIcon]="reserveIcon()" [railItems]="railItems()"
                [showCollapseToggle]="showCollapseToggle()">
      @if (topHeight()) {<input sidenav-top [style.height]="topHeight()" />}
      @if (railTopHeight()) {<button sidenav-rail-top type="button" [style.height]="railTopHeight()">A</button>}
      @if (bottomHeight() && !(companion() && collapsed())) {<button sidenav-bottom type="button" [style.height]="bottomHeight()">A</button>}
      @if (bottomHeight() && companion()) {<button sidenav-rail-bottom type="button" [style.height]="bottomHeight()">A</button>}
    </lc-sidenav>
    <lc-sidenav-placeholder class="placeholder" [open]="isOpen()" [collapsed]="collapsed()"
                [width]="width()" [variant]="variant()" [theme]="theme()" [position]="position()" [itemSize]="itemSize()"
                [showLogo]="showLogo()" [logoSize]="logoSize()" [items]="items()" [activeRoute]="activeRoute()"
                [expandedGroups]="expandedGroups()" [collapsedSections]="collapsedSections()"
                [groupLinks]="groupLinks()" [reserveIcon]="reserveIcon()" [topHeight]="topHeight()"
                [railItems]="railItems()" [railTopHeight]="railTopHeight()" [bottomHeight]="bottomHeight()"
                [showCollapseToggle]="showCollapseToggle()" />
  `,
})
class PairComponent {
  readonly isOpen = input(true);
  readonly collapsed = input(false);
  readonly width = input('320px');
  readonly variant = input<'default' | 'transparent'>('default');
  readonly theme = input<'light' | 'dark' | 'auto'>('auto');
  readonly position = input<'left' | 'right'>('left');
  readonly showLogo = input(false);
  readonly logoSize = input<'xs' | 'sm' | 'md' | 'lg' | 'xl'>('md');
  readonly items = input<NavigationItem[]>(flat);
  readonly activeRoute = input('');
  readonly itemSize = input<'md' | 'sm'>('md');
  readonly expandedGroups = input<readonly string[]>([]);
  readonly collapsedSections = input<readonly string[]>([]);
  readonly groupLinks = input(false);
  readonly reserveIcon = input(false);
  readonly topHeight = input('');
  readonly railItems = input<NavigationItem[] | null>(null);
  readonly railTopHeight = input('');
  readonly bottomHeight = input('');
  readonly showCollapseToggle = input(false);
  /** The app fills `[sidenav-rail-bottom]` too: on the rail it stands in for `[sidenav-bottom]`. */
  readonly companion = input(false);
}

describe('SidenavPlaceholderComponent (AS-18)', () => {
  let fixture: ComponentFixture<PairComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PairComponent],
      providers: [provideRouter([{ path: '**', children: [] }]), provideHttpClient(withXhr())],
    }).compileComponents();
    fixture = TestBed.createComponent(PairComponent);
  });

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  }

  const real = () => (fixture.nativeElement as HTMLElement).querySelector('lc-sidenav') as HTMLElement;
  const placeholder = () => (fixture.nativeElement as HTMLElement).querySelector('lc-sidenav-placeholder') as HTMLElement;

  /**
   * What decides the boxes: the classes of every element that carries one of the shared box classes, in document order.
   * Without what draws no box: a folded section's hidden list, and the box of a slot while it is empty. The two slots
   * at the bottom edge have the same rules, so they count as one.
   */
  function boxes(host: HTMLElement): string[] {
    const shared = /^lc-sidenav(__(logo(--size-\w+)?|top|rail-top|bottom|nav|nav--docked|section|section-header|section-title|section-title--foldable|section-toggle|section-items|nav-item-row|nav-item|nav-item--parent|nav-icon|nav-label|nav-children|nav-loading|content|content--docked|collapse-row|collapse-toggle)|--\w+)?$/;
    return [host, ...Array.from(host.querySelectorAll('*'))]
      .filter((el) => !el.closest('[hidden]') && !(el.matches('.lc-sidenav__top, .lc-sidenav__rail-top, .lc-sidenav__bottom, .lc-sidenav__rail-bottom') && el.children.length === 0))
      .map((el) => Array.from(el.classList).map((c) => (c === 'lc-sidenav__rail-bottom' ? 'lc-sidenav__bottom' : c)).filter((c) => shared.test(c) || c.startsWith('lc-sidenav-container')).sort().join(' '))
      .filter(Boolean);
  }
  const count = (host: HTMLElement, selector: string) => host.querySelectorAll(selector).length;

  describe.each([
    ['the inputs of 3.65', { items: nested, activeRoute: '/lists/shopping', showLogo: true }],
    ['open groups, foldable headings and the room of the top slot (4.1)', { items: deep, expandedGroups: ['projects', 'school', 'customers', 'papers', 'keys'], collapsedSections: ['team'], topHeight: '40px', groupLinks: true, activeRoute: '/projects' }],
  ])('AC-11: inert, hidden, no landmark, no tab stop: %s', (_label, inputs) => {
    beforeEach(() => set(inputs));

    it('is aria-hidden and inert at its root', () => {
      expect(placeholder().getAttribute('aria-hidden')).toBe('true');
      expect(placeholder().hasAttribute('inert')).toBe(true);
    });

    it('holds nothing focusable, no landmark, no link and no text', () => {
      const el = placeholder();
      expect(el.querySelectorAll('a, button, input, select, textarea, [tabindex], [contenteditable]')).toHaveLength(0);
      expect(el.querySelectorAll('nav, aside, main, header, footer, section, form, [role]')).toHaveLength(0);
      expect(el.textContent?.trim()).toBe('');
    });

    it('lc-sidenav keeps its landmark, aria-current and tab stops (3.5)', () => {
      expect(real().querySelectorAll('nav')).toHaveLength(1);
      expect(real().querySelectorAll('[aria-current="page"]')).toHaveLength(1);
      expect(real().querySelectorAll('a[href]').length).toBeGreaterThan(0);
    });
  });

  describe('AC-9: the same boxes as lc-sidenav', () => {
    it.each([
      ['flat, default', { items: flat }],
      ['nested, a group and a section sub-group expanded by activeRoute', { items: nested, activeRoute: '/lists/shopping' }],
      ['nested, a top-level group expanded', { items: nested, activeRoute: '/money/accounts' }],
      ['collapsed rail', { items: nested, collapsed: true, activeRoute: '/money/budget' }],
      ['transparent column', { items: flat, variant: 'transparent', width: '100%' }],
      ['logo block, xl, right, dark', { items: flat, showLogo: true, logoSize: 'xl', position: 'right', theme: 'dark' }],
      ['closed (0 px)', { items: flat, isOpen: false }],
      ['no items', { items: [] }],
    ])('%s', (_label, inputs) => {
      set(inputs);
      expect(boxes(placeholder())).toEqual(boxes(real()));
      const rail = (host: HTMLElement) => host.querySelector('.lc-sidenav') as HTMLElement;
      expect(rail(placeholder()).className).toBe(rail(real()).className);
      expect(placeholder().classList.contains('lc-frame')).toBe(real().classList.contains('lc-frame'));
      expect(rail(placeholder()).style.width).toBe(rail(real()).style.width);
    });

    const open = ['projects', 'school', 'visits', 'customers', 'papers', 'keys'];
    it.each([
      ['no group open', {}],
      ['groups open three levels deep, a loading group, groups in a section', { expandedGroups: open }],
      ['some of them, one below a closed group', { expandedGroups: ['visits', 'papers'] }],
      ['ids that are no open group: unknown, an item, a group whose children are not there yet', { expandedGroups: ['unknown', 'overview', 'archive'] }],
      ['the current item in a closed group', { expandedGroups: ['papers'], activeRoute: '/projects/school/visits/may' }],
      ['on the collapsed rail', { expandedGroups: open, collapsed: true }],
      ['36 px rows', { expandedGroups: open, itemSize: 'sm' }],
      ['the transparent column', { expandedGroups: open, variant: 'transparent', width: '100%' }],
      ['folded sections', { collapsedSections: ['team', 'office'] }],
      ['a folded section around the current item', { collapsedSections: ['team', 'office'], activeRoute: '/papers/offers' }],
      ['a section that cannot fold', { collapsedSections: ['plain'] }],
      ['folded sections on the collapsed rail', { collapsedSections: ['team', 'office'], collapsed: true }],
      ['the page of a group', { groupLinks: true, activeRoute: '/projects/school' }],
      ['the page of a group without groupLinks', { activeRoute: '/projects/school' }],
      ['the page of a group in a folded section', { groupLinks: true, activeRoute: '/papers', collapsedSections: ['office'] }],
      ['the icon column of a section', { reserveIcon: true, expandedGroups: open }],
      ['the icon column on the collapsed rail', { reserveIcon: true, expandedGroups: open, collapsed: true }],
      ['content in the top slot', { topHeight: '40px', expandedGroups: open }],
      ['everything at once', { topHeight: '2.5rem', expandedGroups: open, collapsedSections: ['team'], groupLinks: true, reserveIcon: true, itemSize: 'sm', activeRoute: '/mail', showLogo: true }],
    ])('4.1: %s', (_label, inputs) => {
      set({ items: deep, ...inputs });
      expect(boxes(placeholder())).toEqual(boxes(real()));
    });

    // The rail's entries: a group and a section among them are one icon each, an action has no button.
    const rail: NavigationItem[] = [
      { id: 'home', icon: 'home', label: 'Overview', route: '/', displayOrder: 2 },
      { ...deep[1], displayOrder: 1 },
      { ...deep[3], displayOrder: 3 },
      { id: 'bills', icon: '', label: 'Invoices', route: '/invoices', displayOrder: 4, badge: { value: 12 }, hint: 'new' },
    ];
    it.each([
      ['the rail with entries and slots of its own', { collapsed: true, railItems: rail, railTopHeight: '44px', bottomHeight: '44px' }],
      ['the same bindings, expanded', { railItems: rail, railTopHeight: '44px', bottomHeight: '44px' }],
      ['a rail without an entry', { collapsed: true, railItems: [] }],
      ['the rail draws `items`, with a slot at its top', { collapsed: true, railTopHeight: '96px' }],
      ['content of its own at the bottom of the rail', { collapsed: true, companion: true, bottomHeight: '96px' }],
      ['the same bindings, expanded, with open groups', { companion: true, bottomHeight: '96px', expandedGroups: open, topHeight: '40px' }],
      ['the bottom edge of the 36 px rows', { itemSize: 'sm', bottomHeight: '2.75rem' }],
      ['the bottom edge of the transparent column', { variant: 'transparent', width: '100%', bottomHeight: '44px' }],
    ])('4.2: %s', (_label, inputs) => {
      set({ items: deep, ...inputs });
      expect(boxes(placeholder())).toEqual(boxes(real()));
    });

    it.each([
      ['the row of the collapse button', {}],
      ['on the collapsed rail', { collapsed: true }],
      ['with content at the bottom edge', { bottomHeight: '44px', topHeight: '40px', expandedGroups: open }],
      ['on the collapsed rail, with content of its own at the bottom edge', { collapsed: true, companion: true, bottomHeight: '96px' }],
      ['of the 36 px rows', { itemSize: 'sm' }],
      ['of the transparent column', { variant: 'transparent', width: '100%' }],
      ['without items', { items: [] }],
    ])('4.3: %s', (_label, inputs) => {
      set({ items: deep, showCollapseToggle: true, ...inputs });
      expect(count(placeholder(), '.lc-sidenav__collapse-row > .lc-sidenav__collapse-toggle')).toBe(1);
      expect(boxes(placeholder())).toEqual(boxes(real()));
    });

    it('follows the inputs when they change', () => {
      set({ items: deep });
      expect(count(placeholder(), '.lc-sidenav__nav-children')).toBe(0);
      set({ expandedGroups: ['projects'], collapsedSections: ['office'] });
      expect(count(placeholder(), '.lc-sidenav__nav-children')).toBe(1);
      expect(boxes(placeholder())).toEqual(boxes(real()));
      set({ expandedGroups: ['projects', 'school'], collapsedSections: [] });
      expect(count(placeholder(), '.lc-sidenav__nav-children .lc-sidenav__nav-children')).toBe(1);
      expect(boxes(placeholder())).toEqual(boxes(real()));
    });

    it('follows the router when activeRoute is empty (3.5 rules)', async () => {
      set({ items: nested });
      await TestBed.inject(Router).navigateByUrl('/money/budget');
      fixture.detectChanges();
      expect(placeholder().querySelectorAll('.lc-sidenav__nav-children')).toHaveLength(1);
      expect(boxes(placeholder())).toEqual(boxes(real()));
    });

    it('works without a router', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({ imports: [SidenavPlaceholderComponent] });
      const solo = TestBed.createComponent(SidenavPlaceholderComponent);
      solo.componentRef.setInput('items', nested);
      solo.componentRef.setInput('open', true);
      solo.detectChanges();
      expect((solo.nativeElement as HTMLElement).querySelectorAll('.lc-sidenav__nav-item').length).toBe(4);
    });
  });

  describe('4.1: what the new inputs draw', () => {
    it('a foldable heading: the bar, then a square for the chevron; a folded section keeps only its heading', () => {
      set({ items: deep, collapsedSections: ['team'] });
      const [team, office, plain] = Array.from(placeholder().querySelectorAll('.lc-sidenav__section'));
      const shapes = (section: Element) =>
        Array.from(section.querySelectorAll('.lc-sidenav__section-header .lc-sidenav-placeholder__shape')).map((el) => el.className.split('__').pop());
      expect(shapes(team)).toEqual(['title', 'chevron']);
      expect(shapes(office)).toEqual(['title', 'chevron']);
      expect(shapes(plain)).toEqual(['title']);
      expect(team.querySelector('ul')).toBeNull();
      expect(count(office as HTMLElement, 'li')).toBe(3);
      expect(count(plain as HTMLElement, 'li')).toBe(1);
    });

    it('a loading row after the rows that are there: one icon, one label', () => {
      set({ items: deep, expandedGroups: ['customers', 'keys'] });
      const rows = Array.from(placeholder().querySelectorAll('.lc-sidenav__nav-children'))
        .map((group) => Array.from(group.children).map((row) => row.className.split('__').pop()));
      expect(rows).toEqual([['nav-loading'], ['nav-item', 'nav-loading']]);
      const loading = placeholder().querySelector('.lc-sidenav__nav-loading') as HTMLElement;
      expect(count(loading, '.lc-sidenav__nav-icon.lc-sidenav-placeholder__icon')).toBe(1);
      expect(count(loading, '.lc-sidenav__nav-label > .lc-sidenav-placeholder__label')).toBe(1);
    });

    it('the icon column of a section: a shape for an icon, an image or a spinner, room without a shape with reserveIcon', () => {
      set({ items: deep, expandedGroups: ['papers'] });
      const icons = () =>
        Array.from(placeholder().querySelectorAll('.lc-sidenav__section .lc-sidenav__nav-item')).map((row) => {
          const icon = row.querySelector('.lc-sidenav__nav-icon');
          return icon ? (icon.classList.contains('lc-sidenav-placeholder__shape') ? 'shape' : 'room') : '';
        });
      // people, rota (busy), photo (image) · mail, papers, contracts, offers, keys · help
      expect(icons()).toEqual(['shape', 'shape', 'shape', '', '', 'shape', '', 'shape', '']);
      set({ reserveIcon: true });
      expect(icons()).toEqual(['shape', 'shape', 'shape', 'room', 'room', 'shape', 'room', 'shape', 'room']);
      set({ collapsed: true });
      expect(icons()).toEqual(['shape', 'shape', 'shape', '', '', 'shape', '', 'shape', '']);
    });

    it('the room of the top slot: only with topHeight, of that height, before the rows', () => {
      set({ items: deep, showLogo: true });
      expect(placeholder().querySelector('.lc-sidenav__top')).toBeNull();
      set({ topHeight: '40px' });
      const top = placeholder().querySelector('.lc-sidenav__top') as HTMLElement;
      expect(top.children).toHaveLength(1);
      expect((top.firstElementChild as HTMLElement).style.height).toBe('40px');
      expect(top.previousElementSibling?.classList).toContain('lc-sidenav__logo');
      expect(top.nextElementSibling?.classList).toContain('lc-sidenav__nav');
      set({ topHeight: '2.5rem' });
      expect((top.firstElementChild as HTMLElement).style.height).toBe('2.5rem');
      set({ topHeight: '' });
      expect(placeholder().querySelector('.lc-sidenav__top')).toBeNull();
    });

    it('4.2: the room of the rail\'s top and of the bottom edge: a shape of that height each, 44 px wide on the rail', () => {
      const slot = (name: string) => placeholder().querySelector(`.lc-sidenav__${name}`);
      const shape = (name: string) => {
        const only = slot(name)?.firstElementChild as HTMLElement | null;
        return only && [slot(name)?.childNodes.length, only.style.height, only.classList.contains('lc-sidenav-placeholder__shape'), only.classList.contains('lc-sidenav-placeholder__top--rail')];
      };
      set({ items: deep, collapsed: true });
      expect([slot('rail-top'), slot('bottom')]).toEqual([null, null]);
      set({ railTopHeight: '44px', bottomHeight: '2.75rem' });
      expect([shape('rail-top'), shape('bottom')]).toEqual([[1, '44px', true, true], [1, '2.75rem', true, true]]);
      expect(slot('rail-top')?.nextElementSibling).toBe(slot('nav'));
      expect(slot('bottom')?.previousElementSibling).toBe(slot('content'));
      set({ collapsed: false });
      expect([slot('rail-top'), shape('bottom')]).toEqual([null, [1, '2.75rem', true, false]]);
      set({ bottomHeight: '' });
      expect(slot('bottom')).toBeNull();
    });

    it('4.3: the row of the collapse button: only with showCollapseToggle, one shape, before the bottom edge, no button', () => {
      const row = () => placeholder().querySelector('.lc-sidenav__collapse-row');
      set({ items: deep, bottomHeight: '44px' });
      expect(row()).toBeNull();
      set({ showCollapseToggle: true });
      expect(row()?.previousElementSibling?.classList).toContain('lc-sidenav__content');
      expect(row()?.nextElementSibling?.classList).toContain('lc-sidenav__bottom');
      expect(row()?.querySelectorAll('.lc-sidenav-placeholder__shape')).toHaveLength(1);
      expect(placeholder().querySelectorAll('button, [tabindex]')).toHaveLength(0);
      expect([placeholder().hasAttribute('inert'), placeholder().getAttribute('aria-hidden')]).toEqual([true, 'true']);
      set({ showCollapseToggle: false });
      expect(row()).toBeNull();
    });

    it('4.2: `railItems` only on the collapsed rail: one icon per entry, nothing of its children', () => {
      set({ items: deep, railItems: nested });
      const rows = () => count(placeholder(), '.lc-sidenav__nav-item');
      const expanded = rows();
      set({ railItems: null });
      expect(rows()).toBe(expanded);
      set({ railItems: nested, expandedGroups: ['money'], collapsed: true });
      expect([rows(), count(placeholder(), '.lc-sidenav-placeholder__icon'), count(placeholder(), '.lc-sidenav__section, .lc-sidenav__nav-children, .lc-sidenav__nav-chevron')]).toEqual([3, 3, 0]);
      set({ railItems: [] });
      expect([rows(), count(placeholder(), '.lc-sidenav__nav')]).toEqual([0, 1]);
    });

    it('4.2: the arrow of a group: a shape at the end of its row, for a linked one where its button stands', () => {
      set({ items: deep, groupLinks: true });
      const arrows = () =>
        Array.from(placeholder().querySelectorAll('.lc-sidenav__nav-chevron')).map((el) => {
          const item = el.parentElement as HTMLElement;
          expect(item.lastElementChild).toBe(el);
          expect(el.classList).toContain('lc-sidenav-placeholder__shape');
          return `${item.querySelector('[data-text]')?.getAttribute('data-text')}${el.classList.contains('lc-sidenav-placeholder__chevron--linked') ? ' (linked)' : ''}`;
        });
      expect(arrows()).toEqual(['Projects (linked)', 'Customers', 'Papers (linked)', 'Keys']);
      set({ groupLinks: false });
      expect(arrows()).toEqual(['Projects', 'Customers', 'Papers', 'Keys']);
    });

    it('without a new input: the elements of 4.0.0', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({ imports: [SidenavPlaceholderComponent] });
      const solo = TestBed.createComponent(SidenavPlaceholderComponent);
      solo.componentRef.setInput('items', nested);
      solo.componentRef.setInput('activeRoute', '/lists/shopping');
      solo.componentRef.setInput('open', true);
      solo.detectChanges();
      const shape = (name: string) => `span.lc-sidenav-placeholder__shape.lc-sidenav-placeholder__${name}`;
      // 4.2: `__more` draws no box below 125 % text (see "at enlarged text"), and `__text` has no rule there.
      const describe = (el: Element): string => {
        const name = `${el.tagName.toLowerCase()}.${Array.from(el.classList).filter((c) => !c.startsWith('lc-sidenav-placeholder__text')).join('.')}`;
        const inner = Array.from(el.children).filter((child) => !child.classList.contains('lc-sidenav-placeholder__more')).map(describe).join(' ');
        return inner ? `${name}(${inner})` : name;
      };
      const icon = 'span.lc-sidenav__nav-icon.lc-sidenav-placeholder__shape.lc-sidenav-placeholder__icon';
      const label = `span.lc-sidenav__nav-label(${shape('label')})`;
      const item = `div.lc-sidenav__nav-item(${icon} ${label})`;
      // 4.1 adds the class of a group (`--parent`), which gives it the sidenav's box; 4.2 the shape of its arrow.
      const arrow = 'span.lc-sidenav__nav-chevron.lc-sidenav-placeholder__shape.lc-sidenav-placeholder__chevron';
      const group = `div.lc-sidenav__nav-item.lc-sidenav__nav-item--parent(${icon} ${label} ${arrow})`;
      const row = (inner: string) => `div.lc-sidenav__nav-item-row(${inner})`;
      expect(Array.from((solo.nativeElement as HTMLElement).querySelectorAll('.lc-sidenav > *')).map(describe)).toEqual([
        `div.lc-sidenav__nav.lc-sidenav__nav--docked(${row(item)} ${row(group)} ` +
          `div.lc-sidenav__section(div.lc-sidenav__section-header(h2.lc-sidenav__section-title(${shape('title')})) ` +
          `ul.lc-sidenav__section-items(li.(${row(item)}) li.(${row(group)} ` +
          `div.lc-sidenav__nav-children(div.lc-sidenav__nav-item(${label}) div.lc-sidenav__nav-item(${label}))))))`,
        'div.lc-sidenav__content.lc-sidenav__content--docked',
      ]);
      const widths = Array.from((solo.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.lc-sidenav-placeholder__label')).map((el) => el.style.width);
      expect(widths).toEqual(['64%', '48%', '64%', '48%', '48%', '72%']);
    });
  });

  // From 125 % text on a name takes the lines it needs, in the sidenav and here: how many depends on the words, on their
  // weight and on what stands beside them. jsdom breaks no lines, so these compare what the rows hold.
  describe('4.2: at enlarged text a row takes the lines of its name', () => {
    const open = ['projects', 'school', 'visits', 'customers', 'papers', 'keys', 'billing'];
    const rich: NavigationItem[] = [
      ...deep,
      { id: 'inbox', icon: 'inbox', label: 'Inbox', route: '/inbox', displayOrder: 7, hint: '2 days', badge: { value: 12, tone: 'warning' }, action: { icon: 'plus' } },
      { id: 'late', icon: 'clock', label: 'Late invoices', route: '/late', displayOrder: 8, muted: true, badge: { value: 'New', tone: 'info' } },
      {
        id: 'billing', icon: 'banknotes', label: 'Billing', route: '/billing', displayOrder: 9, badge: { value: 3 }, action: { icon: 'plus' },
        children: [{ id: 'reminders', icon: '', label: 'Reminders', route: '/billing/reminders', displayOrder: 1, hint: 'from 14 days' }],
      },
    ];
    /**
     * What a row or a heading holds beside its icon, in document order: the kind of the part, and its text. Without the
     * placeholder's shape for the arrow of a linked group: it lies over the row's end and takes no room.
     */
    function parts(host: HTMLElement): string[] {
      const kinds: [string, string][] = [
        ['heading', '.lc-sidenav__section-title'], ['name', '.lc-sidenav__nav-item .lc-sidenav__nav-label'], ['hint', '.lc-sidenav__nav-hint'],
        ['badge', '.lc-sidenav__nav-badge'], ['arrow', '.lc-sidenav__nav-item > .lc-sidenav__nav-chevron:not(.lc-sidenav-placeholder__chevron--linked)'],
        ['unfold', '.lc-sidenav__disclosure'], ['action', '.lc-sidenav__action-btn'],
      ];
      const shown = Array.from(host.querySelectorAll<HTMLElement>(kinds.map(([, selector]) => selector).join())).filter((el) => !el.closest('[hidden]'));
      return shown.map((el) => {
        const kind = kinds.find(([, selector]) => el.matches(selector))?.[0] ?? '';
        const text = (host === placeholder() ? el.closest('[data-text]') ?? el.querySelector('[data-text]') : null)?.getAttribute('data-text');
        return `${kind} ${(text ?? el.textContent ?? '').trim()}`.trim();
      });
    }

    it.each([
      ['every group open', { expandedGroups: open }],
      ['linked groups', { expandedGroups: open, groupLinks: true }],
      ['folded sections, one with an action', { collapsedSections: ['team', 'office'] }],
      ['the transparent column', { expandedGroups: open, variant: 'transparent' }],
    ])('holds the names, headings, hints, counts and buttons of lc-sidenav, in its order: %s', (_label, inputs) => {
      set({ items: rich, ...inputs });
      const want = parts(real());
      expect(want).toEqual(expect.arrayContaining(['heading Team', 'name Late invoices', 'hint 2 days', 'badge 12', 'badge New', 'action']));
      expect(parts(placeholder())).toEqual(want);
      expect(placeholder().textContent?.trim()).toBe('');
    });

    it.each([
      ['the current item', { activeRoute: '/late' }, 'Late invoices', 'strong'],
      ['a muted item', {}, 'Late invoices', 'quiet'],
      ['a group around the current item', { activeRoute: '/projects/school/plans' }, 'Projects', 'strong'],
      ['any other item', {}, 'Inbox', null],
      ['a muted item of the transparent column', { variant: 'transparent' }, 'Late invoices', null],
      ['a group around the current item in the transparent column', { variant: 'transparent', activeRoute: '/projects/school/plans' }, 'Projects', null],
    ])('sets it in the weight it has in lc-sidenav: %s', (_label, inputs, name, weight) => {
      set({ items: rich, ...inputs });
      const label = placeholder().querySelector(`.lc-sidenav__nav-label[data-text="${name}"]`) as HTMLElement;
      expect(['strong', 'quiet'].filter((w) => label.classList.contains(`lc-sidenav-placeholder__text--${w}`))).toEqual(weight ? [weight] : []);
    });
  });

  describe('styles', () => {
    const css = (file: string) => compile(resolve(__dirname, file)).css.replace(/\/\*[\s\S]*?\*\//g, '');
    /** `selector → declarations` of every plain rule (outside @media), in order. */
    const rules = (text: string) =>
      [...text.matchAll(/(^|\n)([^{}@\n][^{}]*)\{([^{}]*)\}/g)].map(([, , selector, body]) => ({
        selector: selector.trim().replace(/\s+/g, ' '),
        declarations: body.split(';').map((d) => d.trim().replace(/\s+/g, ' ')).filter(Boolean),
      }));

    it("every box rule is lc-sidenav's own (the shared partial): same selector, same declarations", () => {
      const sidenav = rules(css('../sidenav/sidenav.component.scss'));
      const own = rules(css('sidenav-placeholder.component.scss')).filter((r) => !r.selector.includes('lc-sidenav-placeholder__'));
      expect(own.length).toBeGreaterThan(30);
      const foreign = own
        .filter((r) => !sidenav.some((s) => s.selector === r.selector && r.declarations.every((d) => s.declarations.includes(d))))
        .map((r) => r.selector);
      expect(foreign).toEqual([]);
    });

    it('4.1: the label bar takes one line of the text, so a row grows with the text as the sidenav\'s does', () => {
      const own = rules(css('sidenav-placeholder.component.scss'));
      const label = own.find((r) => r.selector === '.lc-sidenav-placeholder__label')?.declarations;
      expect(label).toEqual(expect.arrayContaining(['height: 10px', 'margin-block: calc((1lh - 10px) / 2)']));
      const sizes = own.filter((r) => r.declarations.some((d) => d.startsWith('font-size'))).map((r) => r.selector);
      expect(sizes).toEqual([
        '.lc-sidenav__section-title',
        '.lc-sidenav__nav-item',
        '.lc-sidenav__nav-children .lc-sidenav__nav-item',
        '.lc-sidenav--transparent .lc-sidenav__nav-item',
        '.lc-sidenav__nav-loading',
        // 4.2, at enlarged text only: these two have the size of theirs in lc-sidenav.
        '.lc-sidenav__nav-hint.lc-sidenav-placeholder__more',
        '.lc-sidenav-placeholder__badge::before',
      ]);
    });

    it('4.3: a shape on the rail is 44 px wide and stays inside its slot when the text is enlarged', () => {
      const shape = rules(css('sidenav-placeholder.component.scss')).find((r) => r.selector === '.lc-sidenav-placeholder__top--rail');
      expect(shape?.declarations).toEqual(['inline-size: var(--lc-touch)', 'max-inline-size: 100%']);
    });

    it('4.2: what stands beside a name has its box from 125 % text on, as wide as in lc-sidenav, and none below', () => {
      const own = rules(css('sidenav-placeholder.component.scss'));
      const value = (list: typeof own, selector: string, property: string) =>
        list.filter((r) => r.selector === selector).flatMap((r) => r.declarations).filter((d) => d.startsWith(`${property}: `)).pop()?.slice(property.length + 2);
      expect(value(own, '.lc-sidenav-placeholder__more', 'display')).toBe('none');
      const enlarged = css('sidenav-placeholder.component.scss').split('@container style(--_lc-text-enlarged: 1px) {');
      expect(enlarged).toHaveLength(2);
      expect(enlarged[0]).not.toMatch(/__text|__badge|data-text/);

      const sidenav = rules(css('../sidenav/sidenav.component.scss'));
      // The arrow is a shape at every text size (4.2), so its size stands on the shape.
      for (const [part, room] of [['.lc-sidenav__nav-chevron', '.lc-sidenav-placeholder__chevron'], ['.lc-sidenav__action-btn', '.lc-sidenav__action-btn.lc-sidenav-placeholder__more']]) {
        expect([part, value(own, room, 'width')]).toEqual([part, value(sidenav, part, 'width')]);
      }
      expect(value(own, '.lc-sidenav-placeholder__chevron', 'height')).toBe(value(sidenav, '.lc-sidenav__nav-chevron', 'height'));
      expect(own.find((r) => r.selector === '.lc-sidenav-placeholder__chevron--linked')?.declarations).toEqual(['position: absolute', 'inset-inline-end: var(--_row-end)']);
      const badge = rules(css('../badge/badge.component.scss'));
      for (const property of ['padding', 'min-width', 'height', 'font-size']) {
        expect([property, value(own, '.lc-sidenav-placeholder__badge::before', property)]).toEqual([property, value(badge, '.lc-badge--sm', property)]);
      }
      // An inline box on the line of the row's text, as the badge is one: the line can be 1 px higher.
      for (const property of ['display', 'align-items', 'line-height']) {
        expect([property, value(own, '.lc-sidenav-placeholder__badge::before', property)]).toEqual([property, value(badge, '.lc-badge', property)]);
      }
      expect(value(own, '.lc-sidenav__nav-hint.lc-sidenav-placeholder__more', 'font-size')).toBe(value(sidenav, '.lc-sidenav__nav-hint', 'font-size'));
    });

    it('fills the shapes through --lc-sidenav-placeholder-fill, GrayText in forced colours, no animation', () => {
      const text = css('sidenav-placeholder.component.scss');
      // 020: hooks are no longer declared on `:host`, so ancestor values reach
      // the rail; the fill reads the ink hook, then the theme's private value.
      expect(text).toMatch(
        /background-color: var\(--lc-sidenav-placeholder-fill, color-mix\(in srgb, var\(--lc-sidenav-fg, var\(--_lc-sidenav-t-fg\)\) 16%, transparent\)\)/,
      );
      expect(text).toMatch(/@media \(forced-colors: active\) \{\s*\.lc-sidenav-placeholder__shape \{\s*forced-color-adjust: none;\s*background-color: GrayText;/);
      const skeleton = text.slice(text.indexOf('.lc-sidenav-placeholder__shape'));
      expect(skeleton).not.toMatch(/animation|transition|@keyframes/);
    });
  });
});
