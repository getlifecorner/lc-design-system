import { provideHttpClient, withXhr } from '@angular/common/http';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
import { computedName } from '../../testing/axe-jsdom';
import { valuesOf } from '../../testing/css-rules';
import { SidenavComponent } from './sidenav.component';

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (media: string) => ({ matches: false, media, addEventListener: () => undefined, removeEventListener: () => undefined }),
});

/**
 * 4.1: `reserveIcon`: the items of a section without an icon keep the icon column. The
 * line of the labels is measured on the story *Reserve Icon*.
 */
const item = (id: string, icon: string, displayOrder: number, extra: Partial<NavigationItem> = {}): NavigationItem => ({
  id,
  icon,
  label: id,
  route: `/${id}`,
  displayOrder,
  ...extra,
});

const ITEMS: NavigationItem[] = [
  item('loose', '', 1),
  {
    ...item('section', '', 2),
    isSection: true,
    children: [
      item('with icon', 'home', 1),
      item('without icon', '', 2),
      item('action', '', 3, { kind: 'action' }),
      item('busy', '', 4, { loading: true }),
      item('image', '', 5, { iconUrl: 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=' }),
      // some of its items have an icon, the group inside it has none at all
      item('mixed group', '', 6, {
        children: [item('mixed with', 'file', 1), item('mixed without', '', 2), item('plain group', '', 3, { children: [item('plain a', '', 1), item('plain b', '', 2)] })],
      }),
    ],
  },
];
const LABELS = ['loose', 'with icon', 'without icon', 'action', 'busy', 'image', 'mixed group', 'mixed with', 'mixed without', 'plain group', 'plain a', 'plain b'];

describe('lc-sidenav: reserveIcon', () => {
  let fixture: ComponentFixture<SidenavComponent>;
  const el = (): HTMLElement => fixture.nativeElement;
  const row = (label: string) =>
    [...el().querySelectorAll<HTMLElement>('.lc-sidenav__nav-item')].find((r) => r.querySelector('.lc-sidenav__nav-label')?.textContent?.trim() === label) as HTMLElement;
  /** What stands in the icon column of each row: `icon`, `image`, `spinner`, `empty` or nothing. */
  const columns = () =>
    LABELS.map((label) => {
      const boxes = [...row(label).querySelectorAll(':scope > .lc-sidenav__nav-icon')];
      const kinds = boxes.map((box) => {
        if (box.tagName === 'IMG') return 'image';
        if (box.tagName === 'LC-ICON') return 'icon';
        return box.childElementCount ? 'spinner' : 'empty';
      });
      return [label, ...kinds];
    });
  const render = (inputs: Record<string, unknown> = {}) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(withXhr())] });
    fixture = TestBed.createComponent(SidenavComponent);
    for (const [name, value] of Object.entries({ items: ITEMS, open: true, mode: 'docked', expandedGroups: ['mixed group', 'plain group'] })) {
      fixture.componentRef.setInput(name, value);
    }
  });

  const OFF = [
    ['loose', 'icon'],
    ['with icon', 'icon'],
    ['without icon'],
    ['action'],
    ['busy', 'spinner'],
    ['image', 'image'],
    ['mixed group'],
    ['mixed with', 'icon'],
    ['mixed without'],
    ['plain group'],
    ['plain a'],
    ['plain b'],
  ];

  it('off (the default): an item of a section without an icon starts with its label', () => {
    render();
    expect(columns()).toEqual(OFF);
  });

  const ON = [
    ['loose', 'icon'],
    ['with icon', 'icon'],
    ['without icon', 'empty'],
    ['action', 'empty'],
    ['busy', 'spinner'],
    ['image', 'image'],
    ['mixed group', 'empty'],
    ['mixed with', 'icon'],
    ['mixed without', 'empty'],
    ['plain group', 'empty'],
    // no item of this group has an icon
    ['plain a'],
    ['plain b'],
  ];

  it.each(['docked', 'drawer'])('on, %s: the column stays in a section, and in a group when one of its items has an icon', (mode) => {
    render({ mode, reserveIcon: true });
    expect(columns()).toEqual(ON);
  });

  it('the empty box says nothing and has the size of an icon', () => {
    render({ reserveIcon: true });
    const box = row('without icon').firstElementChild as HTMLElement;
    expect([box.className, box.getAttribute('aria-hidden'), box.childNodes.length]).toEqual(['lc-sidenav__nav-icon', 'true', 0]);
    expect(computedName(el(), row('without icon'))).toBe('without icon');
    expect(valuesOf('sidenav/sidenav.component.scss', '.lc-sidenav__nav-icon')).toMatchObject({
      width: 'var(--lc-sidenav-icon-size, 20px)',
      height: 'var(--lc-sidenav-icon-size, 20px)',
      'flex-shrink': '0',
    });
  });

  it('the collapsed rail is as without it', () => {
    render({ collapsed: true });
    const before = columns();
    render({ reserveIcon: true });
    expect(columns()).toEqual(before);
  });
});
