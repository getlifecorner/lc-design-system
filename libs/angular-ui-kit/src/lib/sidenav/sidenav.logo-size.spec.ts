import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { compile } from 'sass';
import { resolve } from 'path';
import { SidenavComponent } from './sidenav.component';
import { NavigationItem } from '../models/navigation-item.interface';

// JSDOM has no matchMedia (the sidenav reads its breakpoint; axe and the CDK call addListener).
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

const items: NavigationItem[] = [{ id: 'start', icon: 'home', label: 'Start', route: '/', displayOrder: 1 }];
const LOCKUP = '/brand/acme-logo.svg';
const LOCKUP_DARK = '/brand/acme-logo-dark.svg';
const MARK = '/brand/acme-mark.svg';
const MARK_DARK = '/brand/acme-mark-dark.svg';
const WORDMARK = '/brand/acme-wordmark.svg';

/** Request 078 (T026): the same logo-size gap in lc-sidenav, AC-13 and AC-14, and F-1's rules (AC-16). */
describe('lc-sidenav logo sizes (3.57, T026)', () => {
  let fixture: ComponentFixture<SidenavComponent>;
  let el: HTMLElement;

  const docked = { mode: 'docked', open: true, width: '240px', mobileBreakpoint: 0, items };

  function render(inputs: Record<string, unknown>): HTMLElement {
    for (const [name, value] of Object.entries({ ...docked, ...inputs })) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return el;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidenavComponent],
      providers: [provideRouter([]), provideHttpClient(withXhr())],
    }).compileComponents();
    fixture = TestBed.createComponent(SidenavComponent);
    el = fixture.nativeElement;
  });

  afterEach(() => fixture.destroy());

  /** `[src, width, height]` of every `lc-logo` image, `null` where an attribute is absent. */
  const logoSizes = () =>
    [...el.querySelectorAll('.lc-sidenav__logo-link lc-logo img')].map((img) => [img.getAttribute('src'), img.getAttribute('width'), img.getAttribute('height')]);

  const NAMES = ['logoSrcWidth', 'logoSrcHeight', 'logoEmblemSrcWidth', 'logoEmblemSrcHeight', 'brandLogoSrcWidth', 'brandLogoSrcHeight'] as const;

  describe('six inputs, default undefined, coerced like lc-logo', () => {
    it.each(NAMES)('%s defaults to undefined', (name) => {
      render({});
      expect(fixture.componentInstance[name]()).toBeUndefined();
    });

    it.each([
      ['96', 96],
      [23.5, 24],
      ['', undefined],
      [0, undefined],
      ['abc', undefined],
      [null, undefined],
    ] as const)('%p → %p', (value, expected) => {
      render(Object.fromEntries(NAMES.map((name) => [name, value])));
      for (const name of NAMES) expect(fixture.componentInstance[name]()).toBe(expected);
    });
  });

  describe('AC-13: showLogo forwards the pairs to lc-logo', () => {
    const lockup = { showLogo: true, logoSrc: LOCKUP, logoDarkSrc: LOCKUP_DARK, logoEmblemSrc: MARK, logoDarkEmblemSrc: MARK_DARK };

    it('expanded: both lockup images carry the lockup pair', () => {
      render({ ...lockup, logoSize: 'sm', logoSrcWidth: '400', logoSrcHeight: '80', logoEmblemSrcWidth: 64, logoEmblemSrcHeight: 64 });
      expect(logoSizes()).toEqual([
        [LOCKUP, '400', '80'],
        [LOCKUP_DARK, '400', '80'],
      ]);
    });

    it('collapsed: both emblem images carry the emblem pair', () => {
      render({ ...lockup, collapsed: true, logoSrcWidth: 400, logoSrcHeight: 80, logoEmblemSrcWidth: '64', logoEmblemSrcHeight: '64' });
      expect(logoSizes()).toEqual([
        [MARK, '64', '64'],
        [MARK_DARK, '64', '64'],
      ]);
    });

    it('one value only: no size attributes', () => {
      render({ ...lockup, logoSrcWidth: 400 });
      expect(logoSizes()).toEqual([
        [LOCKUP, null, null],
        [LOCKUP_DARK, null, null],
      ]);
    });

    it('defaults: custom files without a pair get no size attributes (as in 3.56.0)', () => {
      render(lockup);
      expect(logoSizes()).toEqual([
        [LOCKUP, null, null],
        [LOCKUP_DARK, null, null],
      ]);
    });

    it('the built-in logo ignores the pairs: lockup 485 × 100, collapsed emblem sm 32 × 32', () => {
      const pairs = { showLogo: true, logoSrcWidth: 400, logoSrcHeight: 80, logoEmblemSrcWidth: 64, logoEmblemSrcHeight: 64 };
      render(pairs);
      expect(logoSizes()).toEqual([
        ['/assets/lifecorner-logo.svg', '485', '100'],
        ['/assets/lifecorner-logo-on-dark.svg', '485', '100'],
      ]);
      render({ collapsed: true });
      expect(logoSizes()).toEqual([
        ['/assets/lifecorner-emblem-small.svg', '32', '32'],
        ['/assets/lifecorner-emblem-small-on-dark.svg', '32', '32'],
      ]);
    });
  });

  describe('AC-14: brandLogoSrcWidth / brandLogoSrcHeight on the natural image only', () => {
    const brand = { brandName: 'Acme', brandLogoSrc: WORDMARK };
    const natural = () => el.querySelector('img.lc-sidenav__brand-logo');
    const tile = () => el.querySelector('img.lc-sidenav__brand-img');

    it('natural + pair: width and height on the image', () => {
      render({ ...brand, brandLogoFit: 'natural', brandLogoSrcWidth: '96', brandLogoSrcHeight: '24' });
      expect([natural()?.getAttribute('width'), natural()?.getAttribute('height')]).toEqual(['96', '24']);
    });

    it('natural without a pair, or one value only: the 3.56.0 markup', () => {
      render({ ...brand, brandLogoFit: 'natural' });
      expect(natural()?.outerHTML.replace(/\s_ng\w+-[\w-]+=""/g, '')).toBe(`<img alt="" class="lc-sidenav__brand-logo" src="${WORDMARK}">`);
      render({ brandLogoSrcWidth: 96 });
      expect(natural()?.hasAttribute('width')).toBe(false);
      expect(natural()?.hasAttribute('height')).toBe(false);
    });

    it('tile + pair: the 24 × 24 tile image stays without attributes', () => {
      render({ ...brand, brandLogoSrcWidth: 96, brandLogoSrcHeight: 24 });
      expect(natural()).toBeNull();
      expect(tile()?.outerHTML.replace(/\s_ng\w+-[\w-]+=""/g, '')).toBe(`<img alt="" class="lc-sidenav__brand-img" src="${WORDMARK}">`);
    });

    it('natural on the collapsed rail: the tile, without attributes', () => {
      render({ ...brand, brandLogoFit: 'natural', brandLogoSrcWidth: 96, brandLogoSrcHeight: 24, collapsed: true });
      expect(natural()).toBeNull();
      expect(el.querySelectorAll('img[width], img[height]')).toHaveLength(0);
    });
  });

  describe('AC-16 (F-1): the rules that fit the image lockup into its brand row', () => {
    const css = (file: string) => compile(resolve(__dirname, file)).css;
    const sidenav = css('sidenav.component.scss');

    it('lc-sidenav caps the image of its own lc-logo only (min-width 0 on the host, max-width 100 % on the img)', () => {
      expect(sidenav).toMatch(/\n\.lc-sidenav__logo-link lc-logo \{\s*min-width: 0;\s*\}/);
      expect(sidenav).toMatch(/\n\.lc-sidenav__logo-link lc-logo ::ng-deep \.lc-logo \{\s*max-width: 100%;\s*\}/);
      expect(sidenav).not.toMatch(/--_lc-logo-max-width/);
    });

    it('the drawer’s image-logo row keeps 68 px for the close button (16 + 40 + gap 12) at the end of the line', () => {
      expect(sidenav).toMatch(
        /\n\.lc-sidenav--drawer:not\(\.lc-sidenav--collapsed\) \.lc-sidenav__logo:not\(\.lc-sidenav__logo--brand\) \{\s*padding-inline-end: calc\(var\(--lc-space-4\) \+ 2\.5rem \+ var\(--lc-space-3\)\);\s*\}/,
      );
    });

    it('lc-logo declares no max-width (as in 3.56: a consumer img reset keeps applying); lc-sidenav-placeholder sets none', () => {
      const logo = css('../logo/logo.component.scss');
      expect(logo).toMatch(/\.lc-logo \{\s*display: block;\s*object-fit: contain;\s*\}/);
      expect(logo).not.toMatch(/max-width|--_lc-logo-max-width/);
      expect(css('../sidenav-placeholder/sidenav-placeholder.component.scss')).not.toMatch(/max-width: 100%|--_lc-logo-max-width|padding-right: calc/);
    });
  });
});
