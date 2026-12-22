import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { join } from 'path';
import { compile } from 'sass';
import { SidenavPlaceholderComponent } from '../sidenav-placeholder/sidenav-placeholder.component';
import { SidenavComponent } from './sidenav.component';
import type { NavigationItem } from '../models/navigation-item.interface';

// JSDOM has no matchMedia.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({ matches: false, media: query, addEventListener: jest.fn(), removeEventListener: jest.fn() })),
});

const ITEMS: NavigationItem[] = [
  { id: 'overview', label: 'Übersicht', icon: 'home', route: '/', displayOrder: 1 },
  {
    id: 'planning', label: 'Planung', icon: '', route: '', displayOrder: 2, isSection: true, collapsible: true,
    children: [{ id: 'projects', label: 'Projekte', icon: 'folder', route: '/projects', displayOrder: 1 }],
  },
];

const compiled = (file: string) => compile(join(__dirname, file), { loadPaths: [join(__dirname, '../../styles')] }).css.replace(/\/\*[\s\S]*?\*\//g, '');

/** The body of every `(pointer: fine)` block, without nesting. */
function fineBlocks(css: string): string {
  let out = '';
  for (let at = css.indexOf('@media (min-width: 1024px) and (pointer: fine) {'); at > -1; at = css.indexOf('@media (min-width: 1024px) and (pointer: fine) {', at + 1)) {
    let depth = 0;
    for (let i = css.indexOf('{', at); i < css.length; i++) {
      if (css[i] === '{') depth++;
      if (css[i] === '}' && --depth === 0) {
        out += css.slice(css.indexOf('{', at) + 1, i);
        break;
      }
    }
  }
  return out;
}

const rulesOf = (css: string) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => `${selector.trim().replace(/\s+/g, ' ')} { ${body.trim().replace(/\s+/g, ' ')} }`);

/** Request 090 (3.65), AC-62…66: `itemSize`. */
describe('lc-sidenav itemSize (3.65)', () => {
  let fixture: ComponentFixture<SidenavComponent>;
  const aside = () => (fixture.nativeElement as HTMLElement).querySelector('aside') as HTMLElement;
  const classes = (el: HTMLElement) => [...el.classList].sort();
  const set = (inputs: Record<string, unknown>) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [SidenavComponent, SidenavPlaceholderComponent],
      providers: [provideRouter([]), provideHttpClient(withXhr())],
    });
    fixture = TestBed.createComponent(SidenavComponent);
    set({ items: ITEMS, isOpen: true, mode: 'docked', mobileBreakpoint: 0 });
  });

  afterEach(() => fixture.destroy());

  it("AC-62: 'md' is the default and adds no class", () => {
    expect(fixture.componentInstance.itemSize()).toBe('md');
    expect(classes(aside())).toEqual(['lc-sidenav', 'lc-sidenav--docked', 'lc-sidenav--left', 'lc-sidenav--open']);
  });

  it("AC-62: 'sm' adds one class and changes nothing else in the DOM", () => {
    const before = aside().innerHTML;
    set({ itemSize: 'sm' });
    expect(classes(aside())).toEqual(['lc-sidenav', 'lc-sidenav--docked', 'lc-sidenav--items-sm', 'lc-sidenav--left', 'lc-sidenav--open']);
    expect(aside().innerHTML).toBe(before);
  });

  it('AC-62: the content box has no text node, so `:empty` matches without content', () => {
    const content = aside().querySelector('.lc-sidenav__content') as HTMLElement;
    expect([...content.childNodes].filter((n) => n.nodeType !== Node.COMMENT_NODE)).toHaveLength(0);
  });

  it('the placeholder carries the same class', () => {
    const placeholder = TestBed.createComponent(SidenavPlaceholderComponent);
    for (const [name, value] of Object.entries({ items: ITEMS, isOpen: true, itemSize: 'sm', variant: 'transparent' })) {
      placeholder.componentRef.setInput(name, value);
    }
    placeholder.detectChanges();
    set({ itemSize: 'sm', variant: 'transparent' });
    const rail = (placeholder.nativeElement as HTMLElement).querySelector('.lc-sidenav') as HTMLElement;
    expect(classes(rail)).toEqual(classes(aside()));
    placeholder.destroy();
  });

  describe('styles (AC-63…66)', () => {
    const sidenav = compiled('sidenav.component.scss');
    const fine = rulesOf(fineBlocks(sidenav));
    const S = '.lc-sidenav--docked.lc-sidenav--items-sm';
    const expanded = `${S}:not(.lc-sidenav--transparent, .lc-sidenav--collapsed)`;

    it('every rule of the size sits in the 1024 px and (pointer: fine) query and is scoped to the docked rail', () => {
      expect(fine.length).toBeGreaterThan(12);
      expect(fine.filter((rule) => !rule.includes('lc-sidenav--docked.lc-sidenav--items-sm'))).toEqual([]);
      const outside = rulesOf(sidenav).filter((rule) => rule.includes('items-sm'));
      expect(outside).toHaveLength(fine.length);
    });

    it('36 px rows, foldable headings, collapse button and rail items; they grow with the text', () => {
      expect(fine).toContain(`${S} .lc-sidenav__nav-item { min-height: 36px; padding-block: 4px; }`);
      expect(fine).toContain(`${S} .lc-sidenav__nav-loading { min-height: 36px; padding-block: 4px; }`);
      expect(fine).toContain(`${S} .lc-sidenav__section-toggle { min-height: 36px; }`);
      expect(fine).toContain(`${S} .lc-sidenav__collapse-toggle { width: 36px; height: 36px; }`);
      expect(fine).toContain('::ng-deep :where(.lc-sidenav--docked.lc-sidenav--items-sm) .lc-sidenav__rail-item { block-size: 36px; }');
    });

    it('closer headings on the expanded rail only; the transparent rail keeps its own spacing', () => {
      expect(fine).toContain(`${S}:not(.lc-sidenav--transparent) .lc-sidenav__nav { padding-block: 8px; }`);
      expect(fine).toContain(`${expanded} .lc-sidenav__section:not(:first-child) { margin-top: 12px; padding-top: 0; }`);
      expect(fine).toContain(`${expanded} .lc-sidenav__section-header { margin-bottom: 0; }`);
      expect(fine).toContain(`${expanded} .lc-sidenav__section-title { margin-block: 0; }`);
      expect(fine).toContain(`${expanded} .lc-sidenav__content:empty { display: none; }`);
    });

    it('the row action reaches 36 px, not into the rows above and below', () => {
      expect(fine).toContain(`${S} .lc-sidenav__nav-item-row .lc-sidenav__action-btn::before { inset-block: -4px; }`);
    });

    it('AC-66: the size rules set no scroller and no slot', () => {
      expect(fine.filter((rule) => /overflow|scroll-padding|__(rail-)?bottom/.test(rule))).toEqual([]);
    });

    it("the placeholder takes the same box rules, each one lc-sidenav's own", () => {
      const placeholder = rulesOf(fineBlocks(compiled('../sidenav-placeholder/sidenav-placeholder.component.scss')));
      expect(placeholder.length).toBeGreaterThan(5);
      expect(placeholder.filter((rule) => !fine.includes(rule))).toEqual([]);
    });

    it('§3.7: the bottom slots take the text colour of the rail', () => {
      expect(sidenav).toMatch(/\.lc-sidenav__bottom,\s*\.lc-sidenav__rail-bottom \{[^}]*color: var\(--lc-sidenav-fg, var\(--_lc-sidenav-t-fg\)\);/);
    });
  });
});
