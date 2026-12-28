import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { join } from 'path';
import { compile } from 'sass';
import { readFileSync } from 'fs';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
import { valuesOf } from '../../testing/css-rules';
import { SidenavComponent } from './sidenav.component';

const ITEMS: NavigationItem[] = [
  { id: 'start', label: 'Start', icon: 'home', route: '/start', displayOrder: 1 },
  {
    id: 'support',
    label: 'Support',
    icon: 'lifebuoy',
    route: '',
    displayOrder: 2,
    accent: 2,
    badge: { value: 8 },
    children: [
      { id: 'open', label: 'Open', icon: 'inbox', route: '/open', displayOrder: 1, badge: { value: 5 } },
      { id: 'waiting', label: 'Waiting', icon: 'clock', route: '/waiting', displayOrder: 2, badge: { value: 3, tone: 'warning', ariaLabel: '3 waiting for you' } },
    ],
  },
  { id: 'projects', label: 'Projects', icon: 'folder', route: '', displayOrder: 3, accent: 4, children: [{ id: 'all', label: 'All', icon: 'list', route: '/all', displayOrder: 1 }] },
];

@Component({
  imports: [SidenavComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<lc-sidenav [open]="true" [mobileBreakpoint]="0" mode="docked" [items]="items" [collapsed]="collapsed()" />`,
})
class HostComponent {
  readonly items = ITEMS;
  readonly collapsed = signal(false);
}

/** Since 4.0: `NavigationItem.accent`, plain counts and the rail's dot. */
describe('lc-sidenav area colours and counts (4.0)', () => {
  let fixture: ComponentFixture<HostComponent>;
  const el = (): HTMLElement => fixture.nativeElement;
  const item = (label: string) =>
    [...el().querySelectorAll<HTMLElement>('.lc-sidenav__nav-item')].find((i) => i.textContent?.includes(label)) as HTMLElement;
  const css = compile(join(__dirname, 'sidenav.component.scss'), { loadPaths: [join(__dirname, '../../styles')] }).css;

  beforeEach(() => {
    window.matchMedia = jest.fn(() => ({ matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() })) as unknown as typeof window.matchMedia;
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('colours the icon of an item with an accent, and only that', () => {
    const icon = (label: string) => item(label).querySelector('.lc-sidenav__nav-icon') as HTMLElement;
    expect(icon('Support').classList).toContain('lc-sidenav__nav-icon--accent');
    expect(icon('Support').style.getPropertyValue('--_lc-sidenav-accent')).toBe('var(--lc-area-2)');
    expect(icon('Start').classList).not.toContain('lc-sidenav__nav-icon--accent');
    expect(icon('Start').style.getPropertyValue('--_lc-sidenav-accent')).toBe('');
  });

  it('shows a plain count without a ground, a warning with one', () => {
    expect(item('Support').querySelector('.lc-sidenav__nav-badge')?.classList).toContain('lc-sidenav__nav-badge--count');
    expect(css).toMatch(/\.lc-sidenav:not\(\.lc-sidenav--collapsed\) \.lc-sidenav__nav-badge--count \{\s*--lc-badge-bg: transparent;/);
    expect(css).toMatch(/\.lc-sidenav--collapsed \.lc-sidenav__nav-badge--count \{\s*display: none;/);
  });

  it('the rail marks a group in which something waits, and says so', () => {
    expect(el().querySelector('.lc-sidenav__rail-dot')).toBeNull();
    fixture.componentInstance.collapsed.set(true);
    fixture.detectChanges();
    const dots = [...el().querySelectorAll<HTMLElement>('.lc-sidenav__rail-dot')];
    expect(dots).toHaveLength(1);
    const group = dots[0].closest('.lc-sidenav__nav-item') as HTMLElement;
    expect(dots[0].getAttribute('aria-hidden')).toBe('true');
    expect([...group.querySelectorAll('.lc-sidenav__sr-only')].map((text) => text.textContent)).toContain('Waiting 3 waiting for you');
  });

  it('a docked sidebar takes the line towards the page from the frame', () => {
    expect(css).toMatch(/border-inline-end: 1px solid var\(--lc-sidenav-edge, var\(--lc-sidenav-border, /);
    // The rail that is always docked shares the partial: no line there without the hook.
    const partial = readFileSync(join(__dirname, '_sidenav-docked.scss'), 'utf8');
    const lines = partial.split('\n').filter((line) => line.includes('border-inline-end: 1px solid'));
    expect(lines).toHaveLength(2);
    for (const line of lines) expect(line).toContain('var(--lc-sidenav-edge, var(--lc-sidenav-border, ');
  });

  it('the drawer and the current-item bar keep their hooks', () => {
    expect(css).toContain('padding-top: var(--lc-sidenav-drawer-top, 4rem);');
    expect(css).toContain('inset 2px 0 0 var(--lc-sidenav-active-indicator, transparent)');
  });

  it('the current-item bar stands where the line begins, from right to left at the right (4.2)', () => {
    const marked = ['.lc-sidenav__nav-item--active', ".lc-sidenav__nav-item[aria-current=page]", ".lc-sidenav__rail-item[aria-current=page]", ".lc-sidenav__rail-item[aria-current=true]"];
    const bar = (selector: string) => valuesOf('sidenav/sidenav.component.scss', selector)['box-shadow'];
    for (const item of marked) {
      const selector = item.includes('rail') ? `::ng-deep ${item}` : item;
      expect([item, bar(selector), bar(`${selector}:dir(rtl)`)]).toEqual([
        item,
        'inset 2px 0 0 var(--lc-sidenav-active-indicator, transparent)',
        'inset -2px 0 0 var(--lc-sidenav-active-indicator, transparent)',
      ]);
    }
  });
});
