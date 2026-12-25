import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HeaderComponent } from './header.component';
import { ThemeService } from '../theme/theme.service';
import { audit, violations } from '../../testing/axe-jsdom';

const LOCKUP = '/brand/acme-logo.svg';
const LOCKUP_DARK = '/brand/acme-logo-dark.svg';
const MARK = '/brand/acme-mark.svg';
const MARK_DARK = '/brand/acme-mark-dark.svg';

/** lc-header logo sizes for custom sources, AC-1 … AC-6, AC-10. */
describe('lc-header logo sizes (3.57)', () => {
  let fixture: ComponentFixture<HeaderComponent>;

  function render(inputs: Record<string, unknown>): HTMLElement {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withXhr()), { provide: ThemeService, useValue: { isDark: signal(false) } }],
    });
    fixture = TestBed.createComponent(HeaderComponent);
    for (const [name, value] of Object.entries({ showUserMenu: false, sticky: false, ...inputs })) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  afterEach(() => fixture?.destroy());

  const images = (el: HTMLElement) => [...el.querySelectorAll<HTMLImageElement>('.lc-header__logo img')];
  /** `[src, width, height]` of every brand image, `null` where an attribute is absent. */
  const sizes = (el: HTMLElement) => images(el).map((img) => [img.getAttribute('src'), img.getAttribute('width'), img.getAttribute('height')]);

  const NAMES = ['logoSrcWidth', 'logoSrcHeight', 'logoEmblemSrcWidth', 'logoEmblemSrcHeight'] as const;

  describe('AC-1: four inputs, default undefined, coerced like lc-logo', () => {
    it.each(NAMES)('%s defaults to undefined', (name) => {
      render({});
      expect(fixture.componentInstance[name]()).toBeUndefined();
    });

    it.each([
      ['400', 400],
      [400, 400],
      [79.6, 80],
      ['', undefined],
      [0, undefined],
      [-80, undefined],
      ['abc', undefined],
      [Number.NaN, undefined],
      [null, undefined],
    ] as const)('%p → %p', (value, expected) => {
      render(Object.fromEntries(NAMES.map((name) => [name, value])));
      for (const name of NAMES) expect(fixture.componentInstance[name]()).toBe(expected);
    });
  });

  describe('AC-2: the full lockup, light and dark, carries the pair', () => {
    const lockup = { logo: 'full', logoSrc: LOCKUP, logoDarkSrc: LOCKUP_DARK, logoSrcWidth: 400, logoSrcHeight: 80 };

    it('theme auto: both images 400 × 80', () => {
      expect(sizes(render(lockup))).toEqual([
        [LOCKUP, '400', '80'],
        [LOCKUP_DARK, '400', '80'],
      ]);
    });

    it.each([
      ['dark', LOCKUP_DARK],
      ['light', LOCKUP],
    ])('theme %s: the one image 400 × 80', (theme, src) => {
      expect(sizes(render({ ...lockup, theme }))).toEqual([[src, '400', '80']]);
    });

    it('string attributes from a template are coerced ("400", "80")', () => {
      expect(sizes(render({ ...lockup, logoSrcWidth: '400', logoSrcHeight: '80' }))).toEqual([
        [LOCKUP, '400', '80'],
        [LOCKUP_DARK, '400', '80'],
      ]);
    });

    it('the emblem pair does not size the lockup', () => {
      const el = render({ logo: 'full', logoSrc: LOCKUP, logoDarkSrc: LOCKUP_DARK, logoEmblemSrcWidth: 64, logoEmblemSrcHeight: 64 });
      expect(sizes(el)).toEqual([
        [LOCKUP, null, null],
        [LOCKUP_DARK, null, null],
      ]);
    });
  });

  describe('AC-3: the emblem (no `logo`), light and dark, carries the emblem pair', () => {
    it('both images 64 × 64; the lockup pair does not size the emblem', () => {
      const emblem = { logoEmblemSrc: MARK, logoDarkEmblemSrc: MARK_DARK };
      expect(sizes(render({ ...emblem, logoEmblemSrcWidth: 64, logoEmblemSrcHeight: 64 }))).toEqual([
        [MARK, '64', '64'],
        [MARK_DARK, '64', '64'],
      ]);
      fixture.destroy();
      expect(sizes(render({ ...emblem, logoSrcWidth: 400, logoSrcHeight: 80 }))).toEqual([
        [MARK, null, null],
        [MARK_DARK, null, null],
      ]);
    });
  });

  describe('AC-4: one value only (or none that coerces) writes no size attributes', () => {
    it.each([
      [{ logoSrcWidth: 400 }],
      [{ logoSrcHeight: 80 }],
      [{ logoSrcWidth: '', logoSrcHeight: 80 }],
      [{ logoSrcWidth: 0, logoSrcHeight: 80 }],
      [{ logoSrcWidth: 'abc', logoSrcHeight: 80 }],
    ])('%p', (pair) => {
      const el = render({ logo: 'full', logoSrc: LOCKUP, logoDarkSrc: LOCKUP_DARK, ...pair });
      expect(images(el)).toHaveLength(2);
      for (const img of images(el)) {
        expect(img.hasAttribute('width')).toBe(false);
        expect(img.hasAttribute('height')).toBe(false);
      }
    });

    it('"400" with "80" is the pair 400 × 80', () => {
      const el = render({ logo: 'full', logoSrc: LOCKUP, logoSrcWidth: '400', logoSrcHeight: '80' });
      expect(sizes(el)).toEqual([[LOCKUP, '400', '80']]);
    });
  });

  describe('AC-5: without the new inputs every image keeps the 3.56 attributes (4.0: sized by the header)', () => {
    // The markup of 3.56.0 (main 10fb402), comments and Angular's internal attributes
    // removed: the new inputs add no attribute. Since 4.0 a default header (md) shows its logo at `sm`, 32 px.
    const markup = (el: HTMLElement) =>
      images(el).map((img) => img.outerHTML.replace(/\s_ng\w+-[\w-]+=""/g, ''));

    it('built-in emblem (default): 32 × 32 in a default header, light and dark', () => {
      expect(markup(render({}))).toEqual([
        '<img class="lc-logo size-sm lc-logo--light-src" src="/assets/lifecorner-emblem-small.svg" alt="Logo" width="32" height="32">',
        '<img class="lc-logo size-sm lc-logo--dark-src" src="/assets/lifecorner-emblem-small-on-dark.svg" alt="Logo" width="32" height="32">',
      ]);
    });

    it('built-in lockup: 485 × 100, light and dark', () => {
      expect(sizes(render({ logo: 'full' }))).toEqual([
        ['/assets/lifecorner-logo.svg', '485', '100'],
        ['/assets/lifecorner-logo-on-dark.svg', '485', '100'],
      ]);
    });

    it('custom light only: one image, no size attributes', () => {
      expect(markup(render({ logo: 'full', logoSrc: LOCKUP, logoAlt: 'Acme' }))).toEqual([
        `<img class="lc-logo size-sm" src="${LOCKUP}" alt="Acme">`,
      ]);
    });

    it('custom light and dark: two images, no size attributes', () => {
      expect(markup(render({ logo: 'full', logoSrc: LOCKUP, logoDarkSrc: LOCKUP_DARK, logoAlt: 'Acme' }))).toEqual([
        `<img class="lc-logo size-sm lc-logo--light-src" src="${LOCKUP}" alt="Acme">`,
        `<img class="lc-logo size-sm lc-logo--dark-src" src="${LOCKUP_DARK}" alt="Acme">`,
      ]);
    });
  });

  describe('AC-6: the built-in logo ignores the pairs', () => {
    const all = { logoSrcWidth: 400, logoSrcHeight: 80, logoEmblemSrcWidth: 64, logoEmblemSrcHeight: 64 };

    it('lockup: 485 × 100', () => {
      expect(sizes(render({ logo: 'full', ...all }))).toEqual([
        ['/assets/lifecorner-logo.svg', '485', '100'],
        ['/assets/lifecorner-logo-on-dark.svg', '485', '100'],
      ]);
    });

    it.each([
      ['md', '48'],
      ['xs', '24'],
    ])('emblem %s: the size’s px square', (logoSize, px) => {
      for (const [, width, height] of sizes(render({ logoSize, ...all }))) {
        expect([width, height]).toEqual([px, px]);
      }
    });
  });

  describe('AC-10: names unchanged', () => {
    it('the alt and the home link name stay; axe: no violations', async () => {
      const el = render({
        logo: 'full',
        logoSrc: LOCKUP,
        logoDarkSrc: LOCKUP_DARK,
        logoSrcWidth: '400',
        logoSrcHeight: '80',
        logoAlt: 'Acme',
        brandHref: '#',
        brandAriaLabel: 'Acme – Home',
      });
      expect(images(el).map((img) => img.getAttribute('alt'))).toEqual(['Acme', 'Acme']);
      expect(el.querySelector('a.lc-header__logo')?.getAttribute('aria-label')).toBe('Acme – Home');
      expect(violations(await audit(el))).toEqual([]);
    });
  });
});
