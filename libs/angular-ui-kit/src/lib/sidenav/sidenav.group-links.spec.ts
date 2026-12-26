import { provideHttpClient, withXhr } from '@angular/common/http';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
import { audit, computedName, violations } from '../../testing/axe-jsdom';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { SidenavComponent } from './sidenav.component';

// JSDOM has no matchMedia; `mobile` flips what the sidenav reads for its breakpoint.
let mobile = false;
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (media: string) => ({
    matches: mobile,
    media,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }),
});

/**
 * 4.1: `groupLinks`: a group with a route is a link to its own page, beside a button that
 * unfolds its items. Rows, hit areas and colours are measured on the stories *Group Links*,
 * *Group Links (German)* and *Rail Group Links*.
 */
const item = (id: string, label: string, route: string, displayOrder: number, extra: Partial<NavigationItem> = {}): NavigationItem => ({
  id,
  icon: 'file',
  label,
  route,
  displayOrder,
  ...extra,
});

const PROJECTS = item('projects', 'Projects', '/projects', 2, {
  icon: 'folder',
  children: [item('roof', 'Morgenbucht roof garden', '/projects/morgenbucht', 1), item('yard', 'Ostkai courtyard', '/projects/ostkai', 2)],
});
const CUSTOMERS = item('customers', 'Customers', '/customers', 3, {
  icon: 'users',
  action: { icon: 'plus', ariaLabel: 'New customer' },
  children: [item('housing', 'Halmgrund Housing', '/customers/halmgrund', 1)],
});
const REPORTS = item('reports', 'Reports', '', 4, { icon: 'chart-bar', children: [item('costs', 'Costs', '/reports/costs', 1)] });
const ITEMS: NavigationItem[] = [
  item('overview', 'Overview', '/', 1, { icon: 'home' }),
  PROJECTS,
  CUSTOMERS,
  REPORTS,
  {
    ...item('office', 'Office', '', 5, { icon: '' }),
    isSection: true,
    children: [
      item('invoices', 'Invoices', '/invoices', 1, {
        children: [item('open', 'Open', '/invoices/open', 1, { children: [item('reminders', 'Reminders', '/invoices/open/reminders', 1)] })],
      }),
    ],
  },
];

describe('lc-sidenav: linked groups', () => {
  let fixture: ComponentFixture<SidenavComponent>;
  let navigate: jest.SpyInstance;
  let clicked: string[];
  let requested: string[];
  let closed: number;
  const el = (): HTMLElement => fixture.nativeElement;

  const render = (inputs: Record<string, unknown> = {}) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  /** The row (link or button) with this label. */
  const row = (label: string) =>
    [...el().querySelectorAll<HTMLElement>('.lc-sidenav__nav-item')].find((r) => r.querySelector('.lc-sidenav__nav-label')?.textContent === label) as HTMLElement;
  /** The links and buttons of a group's row, in their order. */
  const stops = (label: string) => [...(row(label).parentElement as HTMLElement).querySelectorAll<HTMLElement>('a, button')];
  const toggle = (label: string) => (row(label).parentElement as HTMLElement).querySelector<HTMLButtonElement>('.lc-sidenav__disclosure') as HTMLButtonElement;
  const press = (element: HTMLElement) => {
    element.click();
    fixture.detectChanges();
  };

  beforeEach(() => {
    mobile = false;
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(withXhr())] });
    navigate = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(SidenavComponent);
    clicked = [];
    requested = [];
    closed = 0;
    fixture.componentInstance.itemClick.subscribe((clickedItem) => clicked.push(clickedItem.id));
    fixture.componentInstance.expandRequest.subscribe((group) => requested.push(group.id));
    fixture.componentInstance.closed.subscribe(() => closed++);
    document.body.appendChild(el());
    for (const [name, value] of Object.entries({ items: ITEMS, open: true, mode: 'docked', activeRoute: '/' })) fixture.componentRef.setInput(name, value);
  });

  afterEach(() => {
    fixture.destroy();
    el().remove();
  });

  describe('off (the default)', () => {
    it('a group with a route is the button of 4.0: one stop with its arrow inside, never the current page', () => {
      render({ activeRoute: '/projects' });
      expect(el().querySelector('.lc-sidenav__disclosure')).toBeNull();
      const group = row('Projects');
      expect([group.tagName, group.getAttribute('aria-expanded'), group.hasAttribute('href'), group.hasAttribute('aria-current')]).toEqual(['BUTTON', 'false', false, false]);
      expect(group.lastElementChild?.classList).toContain('lc-sidenav__nav-chevron');
      expect(stops('Projects')).toEqual([group]);
      expect(el().querySelector('[aria-current]')).toBeNull();
    });
  });

  describe('two stops', () => {
    it('a link to the page of the group and, after it, a button for its items', () => {
      render({ groupLinks: true });
      const [link, button, ...more] = stops('Projects');
      expect(more).toEqual([]);
      expect([link.tagName, link.getAttribute('href'), link.hasAttribute('aria-expanded')]).toEqual(['A', '/projects', false]);
      expect([button.tagName, button.getAttribute('type'), button.getAttribute('aria-expanded')]).toEqual(['BUTTON', 'button', 'false']);
      expect([computedName(el(), link), computedName(el(), button)]).toEqual(['Projects', 'Subpages of Projects']);
      // the arrow moves from the link into the button
      expect(link.querySelector('.lc-sidenav__nav-chevron')).toBeNull();
      expect(button.querySelector('lc-icon.lc-sidenav__nav-chevron')).not.toBeNull();
    });

    it('the action of the row stands between them', () => {
      render({ groupLinks: true });
      expect(stops('Customers').map((stop) => computedName(el(), stop))).toEqual(['Customers', 'New customer', 'Subpages of Customers']);
    });

    it('without a route, or as an action item, a group stays a button', () => {
      const action = { ...PROJECTS, id: 'more', label: 'More', kind: 'action' as const };
      render({ groupLinks: true, items: [REPORTS, action] });
      expect(['Reports', 'More'].map((label) => [stops(label).length, row(label).tagName, row(label).getAttribute('aria-expanded')])).toEqual([
        [1, 'BUTTON', 'false'],
        [1, 'BUTTON', 'false'],
      ]);
    });

    it('at any depth, in a section too', () => {
      render({ groupLinks: true, expandedGroups: ['invoices', 'open'] });
      for (const label of ['Invoices', 'Open']) expect([label, ...stops(label).map((stop) => stop.tagName)]).toEqual([label, 'A', 'BUTTON']);
      expect(row('Reminders').getAttribute('href')).toBe('/invoices/open/reminders');
    });

    it('the name of the button can be translated; the label is taken as it is', () => {
      render({ groupLinks: true, items: [{ ...PROJECTS, label: 'Pläne $& Projekte' }], groupToggleAriaLabel: 'Unterseiten von {label}' });
      expect(computedName(el(), stops('Pläne $& Projekte')[1])).toBe('Unterseiten von Pläne $& Projekte');
    });

    it('the link leads to its page and leaves the group as it is; the button folds and goes nowhere', () => {
      render({ groupLinks: true });
      press(row('Projects'));
      expect(clicked).toEqual(['projects']);
      expect(navigate).toHaveBeenCalledTimes(1);
      expect(toggle('Projects').getAttribute('aria-expanded')).toBe('false');
      press(toggle('Projects'));
      expect([toggle('Projects').getAttribute('aria-expanded'), row('Ostkai courtyard')?.tagName]).toEqual(['true', 'A']);
      expect(fixture.componentInstance.expandedGroups()).toEqual(['projects']);
      press(toggle('Projects'));
      expect([toggle('Projects').getAttribute('aria-expanded'), row('Ostkai courtyard')]).toEqual(['false', undefined]);
      expect([clicked, navigate.mock.calls.length]).toEqual([['projects'], 1]);
    });

    it('in the drawer of a phone the link closes it, the button does not', () => {
      mobile = true;
      render({ groupLinks: true });
      press(toggle('Projects'));
      expect([closed, row('Ostkai courtyard')?.tagName]).toEqual([0, 'A']);
      press(row('Projects'));
      expect(closed).toBe(1);
    });

    it('busy and disabled count for both', () => {
      const busy = { ...PROJECTS, loading: true };
      const locked = { ...CUSTOMERS, action: undefined, disabled: true };
      const reasoned = { ...locked, id: 'archive', label: 'Archive', displayOrder: 9, disabledReason: 'No access to this area' };
      render({ groupLinks: true, items: [busy, locked, reasoned] });
      const states = (label: string) => stops(label).map((stop) => [stop.getAttribute('aria-disabled'), stop.getAttribute('tabindex')]);
      expect(states('Projects')).toEqual([['true', null], ['true', null]]);
      expect(states('Customers')).toEqual([['true', '-1'], ['true', '-1']]);
      expect(states('Archive')).toEqual([['true', null], ['true', null]]);
      for (const label of ['Projects', 'Customers', 'Archive']) for (const stop of stops(label)) press(stop);
      expect([clicked, navigate.mock.calls.length, el().querySelectorAll('[aria-expanded="true"]').length]).toEqual([[], 0, 0]);
    });

    it('axe: no violations, docked and in the drawer', async () => {
      render({ groupLinks: true, activeRoute: '/projects', expandedGroups: ['customers', 'invoices'] });
      expect(violations(await audit(el()))).toEqual([]);
      render({ mode: 'drawer' });
      await settle();
      expect(violations(await audit(el()))).toEqual([]);
    });
  });

  describe('the current page', () => {
    const current = () => [...el().querySelectorAll<HTMLElement>('[aria-current="page"]')].map((link) => link.querySelector('.lc-sidenav__nav-label')?.textContent);

    it('is marked on the link, not on the button; a current child marks the link as its group', () => {
      render({ groupLinks: true, activeRoute: '/projects' });
      expect(current()).toEqual(['Projects']);
      expect([...row('Projects').classList]).toEqual(expect.arrayContaining(['lc-sidenav__nav-item--active', 'lc-sidenav__nav-item--expanded']));
      expect(row('Projects').classList).not.toContain('lc-sidenav__nav-item--has-active-child');
      render({ activeRoute: '/projects/ostkai' });
      expect(current()).toEqual(['Ostkai courtyard']);
      expect(row('Projects').classList).toContain('lc-sidenav__nav-item--has-active-child');
      expect(row('Projects').classList).not.toContain('lc-sidenav__nav-item--active');
    });

    it('is the group when its first child has the same route', () => {
      const [roof] = PROJECTS.children as NavigationItem[];
      render({ groupLinks: true, activeRoute: '/projects', items: [{ ...PROJECTS, children: [{ ...roof, label: 'All projects', route: '/projects' }] }] });
      expect(current()).toEqual(['Projects']);
    });

    it('opens its group once: folded by hand it stays folded until the page is current again', () => {
      render({ groupLinks: true, activeRoute: '/projects' });
      expect(toggle('Projects').getAttribute('aria-expanded')).toBe('true');
      press(toggle('Projects'));
      render({ items: ITEMS.map((entry) => ({ ...entry })) });
      expect([current(), toggle('Projects').getAttribute('aria-expanded')]).toEqual([['Projects'], 'false']);
      render({ activeRoute: '/' });
      render({ activeRoute: '/projects' });
      expect(toggle('Projects').getAttribute('aria-expanded')).toBe('true');
    });

    describe('of a group that loads its items on demand', () => {
      const ARCHIVE = item('archive', 'Archive', '/archive', 1, { hasChildren: true });

      it('asks for them when its page opens it, once', () => {
        render({ groupLinks: true, items: [ARCHIVE, REPORTS] });
        expect(requested).toEqual([]);
        render({ activeRoute: '/archive' });
        expect([requested, toggle('Archive').getAttribute('aria-expanded')]).toEqual([['archive'], 'true']);
        render({ items: [{ ...ARCHIVE, childrenLoading: true }, REPORTS] });
        render({ items: [{ ...ARCHIVE, children: [item('2025', '2025', '/archive/2025', 1)] }, REPORTS] });
        expect([requested, row('2025').tagName]).toEqual([['archive'], 'A']);
      });

      it('asks on the first page too, but not for a group the app has opened or is loading', () => {
        render({ groupLinks: true, items: [ARCHIVE], activeRoute: '/archive' });
        expect(requested).toEqual(['archive']);
        for (const inputs of [{ expandedGroups: ['archive'] }, { items: [{ ...ARCHIVE, childrenLoading: true }] }]) {
          const other = TestBed.createComponent(SidenavComponent);
          const asked: string[] = [];
          other.componentInstance.expandRequest.subscribe((group) => asked.push(group.id));
          for (const [name, value] of Object.entries({ items: [ARCHIVE], open: true, mode: 'docked', groupLinks: true, activeRoute: '/archive', ...inputs })) {
            other.componentRef.setInput(name, value);
          }
          other.detectChanges();
          expect([Object.keys(inputs), asked]).toEqual([Object.keys(inputs), []]);
          other.destroy();
        }
      });
    });
  });

  describe('the collapsed rail', () => {
    it('without rail entries: the icon is the link, and a press keeps the rail', () => {
      render({ groupLinks: true, collapsed: true });
      expect(stops('Projects').map((stop) => [stop.tagName, stop.getAttribute('data-tooltip')])).toEqual([['A', 'Projects']]);
      press(row('Projects'));
      expect([clicked, fixture.componentInstance.collapsed()]).toEqual([['projects'], true]);
      // a group without a page still unfolds the rail
      press(row('Reports'));
      expect([fixture.componentInstance.collapsed(), stops('Projects').length]).toEqual([false, 2]);
    });

    describe('with a menu for each group', () => {
      const RAIL: NavigationItem[] = [
        ITEMS[0],
        { ...PROJECTS, badge: { value: 3, tone: 'warning' }, tooltip: 'All running projects' },
        item('money', 'Money', '', 3, { icon: 'file', children: [item('invoices', 'Invoices', '/invoices', 1, { icon: '', children: [item('open', 'Open', '/invoices/open', 1, { icon: '' })] })] }),
      ];
      const railButton = (label: string) => el().querySelector<HTMLElement>(`.lc-sidenav__nav--rail-items [data-tooltip="${label}"]`) as HTMLElement;
      const overlay = () => document.querySelector('.cdk-overlay-container') as HTMLElement;
      const entries = () => [...overlay().querySelectorAll<HTMLElement>('.lc-menu__item')];
      const labels = () => entries().map((entry) => entry.querySelector('.lc-menu__item-label')?.textContent);
      const key = (name: string) => {
        (document.activeElement as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
        fixture.detectChanges();
      };
      const rail = { collapsed: true, railItems: RAIL, railGroupMenu: true, activeRoute: '/projects' };

      it('off: the menu has the group as its head and only its items', async () => {
        render(rail);
        railButton('Projects').click();
        await settle();
        expect([...overlay().querySelectorAll('.lc-sidenav__rail-menu-head > span')].map((part) => part.textContent)).toEqual(['Projects', '3']);
        expect(labels()).toEqual(['Morgenbucht roof garden', 'Ostkai courtyard']);
        expect(overlay().querySelector('.lc-menu__divider, [aria-current]')).toBeNull();
      });

      it('on: the page of the group is the first entry, with its icon, badge and mark, and a line below it', async () => {
        render({ ...rail, groupLinks: true });
        expect(railButton('Projects').getAttribute('aria-current')).toBe('page');
        railButton('Projects').click();
        await settle();
        expect(overlay().querySelector('.lc-sidenav__rail-menu-head')).toBeNull();
        expect(labels()).toEqual(['Projects', 'Morgenbucht roof garden', 'Ostkai courtyard']);
        const [page, first] = entries();
        expect([page.querySelector('lc-icon') !== null, page.querySelector('lc-badge')?.textContent?.trim(), page.getAttribute('aria-current')]).toEqual([true, '3', 'true']);
        const line = overlay().querySelectorAll('.lc-menu__divider');
        expect(line).toHaveLength(1);
        expect(page.compareDocumentPosition(line[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(first.compareDocumentPosition(line[0]) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
        expect(violations(await audit(overlay()))).toEqual([]);
      });

      it('the first entry leads to the page and closes the menu', async () => {
        render({ ...rail, groupLinks: true, activeRoute: '/' });
        railButton('Projects').click();
        await settle();
        entries()[0].click();
        await settle();
        expect(navigate).toHaveBeenCalledWith('/projects');
        // the press on the rail, then the page
        expect([clicked, overlay().querySelector('[role="menu"]')]).toEqual([['projects', 'projects'], null]);
        expect(document.activeElement).toBe(railButton('Projects'));
      });

      it('the keyboard reaches the page first: arrow right, then arrow down to the items, Escape back', async () => {
        render({ ...rail, groupLinks: true });
        railButton('Projects').focus();
        key('ArrowRight');
        await settle();
        expect(document.activeElement).toBe(entries()[0]);
        key('ArrowDown');
        expect(document.activeElement).toBe(entries()[1]);
        key('Escape');
        await settle();
        expect([overlay().querySelector('[role="menu"]'), document.activeElement === railButton('Projects')]).toEqual([null, true]);
      });

      it('a group with a page inside another group is the first entry of its section', async () => {
        render({ ...rail, groupLinks: true, activeRoute: '/invoices' });
        expect(railButton('Money').getAttribute('aria-current')).toBe('true');
        railButton('Money').click();
        await settle();
        // the head stays: this group has no page
        expect(overlay().querySelector('.lc-sidenav__rail-menu-head')?.textContent?.trim()).toBe('Money');
        const section = overlay().querySelector('.lc-menu__section') as HTMLElement;
        expect(section.querySelector('.lc-menu__section-heading')?.textContent).toBe('Invoices');
        expect(labels()).toEqual(['Invoices', 'Open']);
        expect(entries()[0].getAttribute('aria-current')).toBe('true');
        entries()[0].click();
        await settle();
        expect(navigate).toHaveBeenCalledWith('/invoices');
      });

      it('marks one entry of the rail: the longer route wins, also over the page of a group', () => {
        const plain = item('map', 'Site map', '/projects/map', 9, { icon: 'target' });
        render({ ...rail, groupLinks: true, activeRoute: '/projects/map', railItems: [...RAIL, plain] });
        expect([...el().querySelectorAll('.lc-sidenav__nav--rail-items [aria-current]')].map((entry) => entry.getAttribute('data-tooltip'))).toEqual(['Site map']);
        render({ activeRoute: '/projects/ostkai' });
        expect([...el().querySelectorAll('.lc-sidenav__nav--rail-items [aria-current]')].map((entry) => [entry.getAttribute('data-tooltip'), entry.getAttribute('aria-current')])).toEqual([
          ['Projects', 'true'],
        ]);
      });
    });
  });

  describe('the styles', () => {
    const SHEET = 'sidenav/sidenav.component.scss';
    const ROW = '.lc-sidenav:not(.lc-sidenav--collapsed) .lc-sidenav__nav-item-row:has(> .lc-sidenav__disclosure)';

    it('28 px buttons with 44 px layers that touch: −1 … 43 and 43 … 87 px from the end of the row', () => {
      // --_row-end is 11 px (13 px padding − 2) docked; the arrow of an unlinked group stands at the same place
      const disclosure = { ...valuesOf(SHEET, '.lc-sidenav__action-btn'), ...valuesOf(SHEET, `${ROW} > .lc-sidenav__nav-item--parent ~ .lc-sidenav__disclosure`) };
      expect(disclosure).toMatchObject({ 'inset-inline-end': 'calc(var(--_row-end) - 6px)', opacity: '1' });
      expect(valuesOf(SHEET, `${ROW} > .lc-sidenav__nav-item--parent ~ .lc-sidenav__disclosure::before`)).toEqual({ 'inset-inline': '-8px' });
      expect(valuesOf(SHEET, `${ROW} > .lc-sidenav__nav-item--parent + .lc-sidenav__action-btn:not(.lc-sidenav__disclosure)`)).toEqual({
        'inset-inline-end': 'calc(var(--_row-end) + 34px)',
      });
      expect(valuesOf(SHEET, `${ROW} > .lc-sidenav__nav-item--parent`)).toEqual({ 'padding-inline-end': 'calc(var(--_row-end) + 26px)' });
      expect(valuesOf(SHEET, `${ROW}:has(> .lc-sidenav__disclosure:nth-child(3)) > .lc-sidenav__nav-item--parent`)).toEqual({
        'padding-inline-end': 'calc(var(--_row-end) + 66px)',
      });
    });

    it('the arrow points down while open, and has the ink of the label', () => {
      expect(valuesOf(SHEET, ".lc-sidenav__disclosure[aria-expanded=true] > .lc-sidenav__nav-chevron")).toEqual({ transform: 'none' });
      const inks = rulesOf(SHEET)
        .filter((rule) => rule.body['color'] && rule.at === '' && rule.selectors.some((selector) => /~ \.lc-sidenav__disclosure$/.test(selector)))
        .map((rule) => rule.body['color'].replace(/^var\((--lc-sidenav-[\w-]+).*$/, '$1'));
      // rest, hover and current child, muted, current page: the later one wins
      expect(inks).toEqual(['--lc-sidenav-fg', '--lc-sidenav-strong-fg', '--lc-sidenav-muted-fg', '--lc-sidenav-active-fg']);
    });
  });
});
