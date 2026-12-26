import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { join } from 'path';
import { compile } from 'sass';
import { SidenavComponent, type SidenavMode } from './sidenav.component';
import type { NavigationItem } from '../models/navigation-item.interface';

// JSDOM has no matchMedia.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({ matches: false, media: query, addEventListener: jest.fn(), removeEventListener: jest.fn() })),
});

const ITEMS: NavigationItem[] = [
  { id: 'overview', label: 'Übersicht', icon: 'home', route: '/', displayOrder: 1 },
  { id: 'projects', label: 'Projekte', icon: 'folder', route: '/projects', displayOrder: 2 },
];

@Component({
  imports: [SidenavComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-sidenav [open]="true" [mode]="mode()" [mobileBreakpoint]="0" [items]="items" [showCollapseToggle]="true" [collapsed]="collapsed()">
      @if (account()) {
        <button sidenav-bottom type="button" id="account">Marlene Lindqvist</button>
      }
      @if (railAccount()) {
        <button sidenav-rail-bottom type="button" id="rail-account" aria-label="Marlene Lindqvist">ML</button>
      }
      <p class="default-slot">Hinweis</p>
    </lc-sidenav>
  `,
})
class HostComponent {
  readonly items = ITEMS;
  readonly mode = signal<SidenavMode>('docked');
  readonly collapsed = signal(false);
  readonly account = signal(true);
  readonly railAccount = signal(false);
}

/** Request 090 (3.65), AC-27…29: `[sidenav-bottom]` and `[sidenav-rail-bottom]`. */
describe('lc-sidenav bottom slots (3.65)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  const aside = () => (fixture.nativeElement as HTMLElement).querySelector('aside') as HTMLElement;
  const box = (name: string) => aside().querySelector<HTMLElement>(`:scope > .lc-sidenav__${name}`);
  const css = '\n' + compile(join(__dirname, 'sidenav.component.scss'), { loadPaths: [join(__dirname, '../../styles')] }).css;
  const rule = (selector: string) => {
    const start = css.indexOf(`\n${selector} {`);
    expect([selector, start > -1]).toEqual([selector, true]);
    return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim().replace(/\s+/g, ' ');
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideRouter([]), provideHttpClient(withXhr())] });
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('AC-27: projects the content into the last box of the rail, after the items and the collapse row', () => {
    expect([...aside().children].map((c) => c.classList[0])).toEqual([
      'lc-sidenav__top',
      'lc-sidenav__nav',
      'lc-sidenav__content',
      'lc-sidenav__collapse-row',
      'lc-sidenav__bottom',
    ]);
    expect(box('bottom')?.querySelector('#account')).not.toBeNull();
    expect(box('content')?.querySelector('#account')).toBeNull();
  });

  it('AC-29: the Tab order is items, collapse button, then the slot', () => {
    const order = [...aside().querySelectorAll('a, button')].map((n) => n.id || n.className.split(' ')[0]);
    expect(order.slice(-2)).toEqual(['lc-sidenav__collapse-toggle', 'account']);
    expect(order[0]).toBe('lc-sidenav__nav-item');
  });

  it('AC-27: draws no box without content', () => {
    TestBed.resetTestingModule();
    @Component({
      imports: [SidenavComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `<lc-sidenav [open]="true" mode="docked" [mobileBreakpoint]="0" [items]="items" [collapsed]="true" />`,
    })
    class PlainHostComponent {
      readonly items = ITEMS;
    }
    TestBed.configureTestingModule({ imports: [PlainHostComponent], providers: [provideRouter([]), provideHttpClient(withXhr())] });
    const plain = TestBed.createComponent(PlainHostComponent);
    plain.detectChanges();
    for (const name of ['bottom', 'rail-bottom']) {
      expect((plain.nativeElement as HTMLElement).querySelector(`.lc-sidenav__${name}`)?.childNodes).toHaveLength(0);
      expect(rule(`.lc-sidenav__bottom:empty,\n.lc-sidenav__rail-bottom:empty`)).toBe('display: none;');
    }
    plain.destroy();
  });

  it('AC-28: the collapsed rail keeps the slot; a companion is rendered on the docked, collapsed rail only', () => {
    host.railAccount.set(true);
    fixture.detectChanges();
    expect(box('rail-bottom')).toBeNull();

    host.collapsed.set(true);
    fixture.detectChanges();
    expect(box('bottom')?.querySelector('#account')).not.toBeNull();
    expect(box('rail-bottom')?.querySelector('#rail-account')).not.toBeNull();

    host.mode.set('drawer');
    fixture.detectChanges();
    expect(box('rail-bottom')).toBeNull();
    expect(box('bottom')?.querySelector('#account')).not.toBeNull();
  });

  it('CSS: at the bottom edge, the items scroll above it and keep 8 px to a focused item', () => {
    // 4.0: the items' inset on the sides (the account row lines up with them), 8 px above and below.
    expect(rule('.lc-sidenav__bottom,\n.lc-sidenav__rail-bottom')).toContain('margin-block-start: auto; padding: 8px var(--lc-sidenav-nav-padding-inline); border-block-start: 1px solid');
    expect(
      rule('.lc-sidenav:has(> .lc-sidenav__bottom:not(:empty)) > .lc-sidenav__nav,\n.lc-sidenav:has(> .lc-sidenav__rail-bottom:not(:empty)) > .lc-sidenav__nav'),
    ).toBe('min-block-size: 0; overflow: hidden auto; scroll-padding-block-end: 8px;');
    expect(rule('.lc-sidenav--drawer > .lc-sidenav__bottom')).toBe('padding-block-end: calc(8px + env(safe-area-inset-bottom, 0px));');
  });

  it('CSS: the collapsed rail centres it at 44 px at most, and a filled companion replaces it', () => {
    // 4.0: no `overflow: hidden` on the companion, so its popups open over the rail unclipped.
    expect(rule('.lc-sidenav--collapsed.lc-sidenav--docked > .lc-sidenav__bottom:not(:empty) > ::ng-deep *,\n.lc-sidenav__rail-bottom:not(:empty) > ::ng-deep *')).toBe(
      'max-inline-size: var(--lc-touch);',
    );
    expect(rule('.lc-sidenav--collapsed.lc-sidenav--docked:has(> .lc-sidenav__rail-bottom:not(:empty)) > .lc-sidenav__bottom')).toBe('display: none;');
  });
});
