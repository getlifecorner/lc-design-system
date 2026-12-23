import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { SidenavComponent } from './sidenav.component';
import { NavigationItem } from '../models/navigation-item.interface';

// JSDOM has no matchMedia; the sidenav reads it for its mobile breakpoint.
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

/**
 * The stylesheet as written, with each `@include docked.<name>;` replaced by
 * that mixin's body from _sidenav-docked.scss (3.6, AS-18: the docked boxes
 * moved there verbatim and are included back in place), so the source
 * checks below read the same rules as before.
 */
function withDockedIncludes(scss: string, partial: string): string {
  const bodies = new Map<string, string>();
  for (const m of partial.matchAll(/^@mixin ([\w-]+) \{\n/gm)) {
    let depth = 1;
    let i = (m.index ?? 0) + m[0].length;
    const start = i;
    for (; depth > 0 && i < partial.length; i++) {
      if (partial[i] === '{') depth++;
      else if (partial[i] === '}') depth--;
    }
    bodies.set(m[1], partial.slice(start, i - 1));
  }
  return scss.replace(/@include docked\.([\w-]+);/g, (_, name: string) => bodies.get(name) ?? `/* missing mixin ${name} */`);
}

const items: NavigationItem[] = [
  { id: 'today', icon: 'sun', label: 'Heute', route: '/', displayOrder: 1 },
  { id: 'household', icon: 'home', label: 'Haushalt', route: '/household', displayOrder: 2 },
];

/** The side navigation of the app shell: AS-4 (ink, 44 px, documented items) and LK-8 (transparent, pills). */
describe('SidenavComponent — app shell (AS-4, LK-8)', () => {
  let fixture: ComponentFixture<SidenavComponent>;
  let el: HTMLElement;
  const scss = withDockedIncludes(
    readFileSync(resolve(__dirname, 'sidenav.component.scss'), 'utf-8'),
    readFileSync(resolve(__dirname, '_sidenav-docked.scss'), 'utf-8'),
  );
  const source = readFileSync(resolve(__dirname, 'sidenav.component.ts'), 'utf-8');

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidenavComponent],
      providers: [provideRouter([]), provideHttpClient(withXhr())],
    }).compileComponents();
    fixture = TestBed.createComponent(SidenavComponent);
    el = fixture.nativeElement;
  });

  describe('AS-4', () => {
    it('(a) inks the current item with the selected tint’s own colour, not primary-500', () => {
      // 020: hooks are no longer declared on `:host`, so ancestor values reach
      // the rail. The auto default is the private host variable, and it is
      // still the selected tint's own colour; every read falls back to it.
      expect(scss).toMatch(/--_lc-sidenav-t-active-fg: var\(--lc-on-selected\);/);
      expect(scss).toMatch(/--_lc-sidenav-t-active-icon: var\(--lc-on-selected\);/);
      expect(scss).toMatch(/color: var\(--lc-sidenav-active-fg, var\(--_lc-sidenav-t-active-fg\)\);/);
      expect(scss).toMatch(/color: var\(--lc-sidenav-active-icon, var\(--_lc-sidenav-t-active-icon\)\);/);
      expect(scss).not.toMatch(/--lc-sidenav-active-fg: var\(--lc-mark\)/);
    });

    // 4.0: the height comes from the density (42/36 px compact, 46/40 px roomy);
    // on touch it is 44 px in both, which foundation.spec.ts asserts.
    it('(b) gives every item the item height of the density (--lc-nav-item-height)', () => {
      expect(scss).toMatch(/\.lc-sidenav__nav-item \{[^}]*min-height: var\(--_lc-sidenav-item-height, var\(--lc-nav-item-height\)\);/s);
    });

    it('(c) documents the NavigationItem shape on the items input', () => {
      const doc = source.match(/\/\*\*([^]*?)\*\/\s*readonly items = input<NavigationItem\[\]>/)?.[1] ?? '';
      for (const field of ['`id`', '`icon`', '`label`', '`route`', '`displayOrder`', '`children`', '`isSection`', '`badge`', '`action`']) {
        expect(doc).toContain(field);
      }
    });

    it('styles the aria-current item as current, not only the router-matched one', () => {
      expect(scss).toMatch(/&--active,\s*&\[aria-current='page'\] \{/);
    });

    it('marks the current item with aria-current="page"', () => {
      set({ items, activeRoute: '/household', isOpen: true, mode: 'docked' });
      const current = el.querySelectorAll('[aria-current="page"]');
      expect(current).toHaveLength(1);
      expect(current[0].textContent).toContain('Haushalt');
    });
  });

  describe('LK-8: variant="transparent"', () => {
    it('keeps the rail by default', () => {
      set({ items, isOpen: true, mode: 'docked' });
      expect(el.querySelector('.lc-sidenav')?.classList).not.toContain('lc-sidenav--transparent');
    });

    it('adds the transparent class', () => {
      set({ items, isOpen: true, mode: 'docked', variant: 'transparent' });
      const aside = el.querySelector('.lc-sidenav');
      expect(aside?.classList).toContain('lc-sidenav--transparent');
      expect(aside?.classList).toContain('lc-sidenav--docked');
    });

    it('drops background and border only when docked (a drawer keeps its surface)', () => {
      const block = scss.match(/\.lc-sidenav--transparent \{([^]*?)\n\}/)?.[1] ?? '';
      expect(block).toMatch(/&\.lc-sidenav--docked \{[^}]*--lc-sidenav-bg: transparent;[^}]*border-right: 0;/s);
    });

    it('draws 48 px pill items with 16 px labels and no inset bar on the current one', () => {
      const block = scss.match(/\.lc-sidenav--transparent \{([^]*?)\n\}/)?.[1] ?? '';
      expect(block).toMatch(/\.lc-sidenav__nav-item \{[^}]*min-height: 3rem;[^}]*border-radius: var\(--lc-radius-full\);[^}]*font-size: var\(--lc-font-size-base\);/s);
      // No bar on the current pill unless the hook sets one (the rule is the same as the rail's).
      expect(scss).toMatch(/box-shadow: inset 2px 0 0 var\(--lc-sidenav-active-indicator, transparent\);/);
    });
  });
});
