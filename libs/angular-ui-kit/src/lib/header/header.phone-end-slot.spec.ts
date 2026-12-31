import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DeferBlockState, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { resolve } from 'path';
import { compile } from 'sass';
import { HeaderComponent, type HeaderNavItem } from './header.component';
import { ButtonComponent } from '../button/button.component';
import { ButtonLinkComponent } from '../button/button-link.component';
import { computedName } from '../../testing/axe-jsdom';
import { rulesOf } from '../../testing/css-rules';

/**
 * 3.56 (request 077): the phone end slot below 480 px (G-OP17, AC-7 … AC-11,
 * design D-4, D-5), the nav spacing hooks (G-OP22, AC-23 … AC-28, D-7) and the
 * focus order with short labels (AC-13). Geometry is measured in the stories
 * (build.md); here the stylesheet contract and the selector scope.
 */
const css = '\n' + compile(resolve(__dirname, 'header.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] }).css;
const PHONE = '@media (max-width: 479.98px) {';
const SIZED =
  '.lc-header__end > a.btn[slot=end]:not(.btn-link, .btn-icon-only, .btn-inline, .btn-row),\n' +
  '  .lc-header__end > lc-button[slot=end] > .btn:not(.btn-link, .btn-icon-only, .btn-inline, .btn-row)';

/** The body of the media block that starts with `head`. */
function block(head: string): string {
  const at = css.indexOf(`\n${head}`);
  expect(at).toBeGreaterThan(-1);
  return css.slice(at + head.length + 1, css.indexOf('\n}', at));
}

/** Declarations of `selector` inside `text`, whitespace normalised. */
function decls(text: string, selector: string): string {
  const at = text.indexOf(`${selector} {`);
  expect(at).toBeGreaterThan(-1);
  return text.slice(text.indexOf('{', at) + 1, text.indexOf('}', at)).trim().replace(/\s+/g, ' ');
}

const NAV: readonly HeaderNavItem[] = [
  { label: 'Fragen', href: '#fragen' },
  { label: "So funktioniert's", href: '#so-gehts', current: true },
  { label: 'Für wen', href: '#fuer-wen' },
  { label: 'Vertrauen', href: '#vertrauen' },
  { label: 'Start', href: '#start' },
];

@Component({
  standalone: true,
  imports: [HeaderComponent, ButtonComponent, ButtonLinkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-header id="site" size="sm" logoSize="xs" [sticky]="false" [showUserMenu]="false" brandHref="#start"
               brandAriaLabel="LifeCorner – Startseite" navAriaLabel="Hauptnavigation" [navItems]="nav">
      <a id="lang" slot="end" lcButton variant="ghost" size="lg" href="/en/" hreflang="en" lang="en"
         shortLabel="EN" aria-label="Open this page in English, EN">English</a>
      <a id="cta" slot="end" lcButton variant="primary" size="lg" href="#warteliste" shortLabel="Warteliste">Auf die Warteliste</a>
      <lc-button id="cta-b" slot="end" variant="primary" size="lg" shortLabel="Warteliste">Auf die Warteliste</lc-button>
      <a id="text" slot="end" lcButton variant="link" href="#hilfe">Hilfe</a>
      <lc-button id="icon" slot="end" variant="ghost" [iconOnly]="true" ariaLabel="Suchen"><span>?</span></lc-button>
    </lc-header>
    <lc-header id="shell" title="Sample Co" [showUserMenu]="false" />
  `,
})
class Host {
  readonly nav = NAV;
}

@Component({
  imports: [HeaderComponent],
  template: `
    <lc-header id="both" title="Farnholm" userMenuTrigger="avatar" [showThemeButton]="true" userName="Mara Voss" />
    <lc-header id="alone" title="Farnholm" userMenuTrigger="avatar" userName="Mara Voss" />
  `,
})
class AvatarHost {}

describe('lc-header phone end slot and nav hooks (3.56, request 077)', () => {
  describe('stylesheet (AC-7, AC-8, AC-10, D-4, D-5)', () => {
    it('reads the row gap once and uses it in the five places that compensate it', () => {
      expect(decls(css, '\n.lc-header')).toContain('--_lc-header-gap: var(--lc-gap);');
      expect(css.match(/--lc-gap(?![-\w])/g)).toHaveLength(1);
      // 4.1: one place more. From 1024 px the spacer of a header with links gives its second gap back.
      expect(css.match(/var\(--_lc-header-gap\)/g)).toHaveLength(5);
      // 4.0: the icon actions stand 4 px apart, not in the header gap.
      expect(decls(css, '\n.lc-header__end')).toContain('gap: 0 var(--lc-space-1);');
    });

    it('below 480 px: 8 px gaps for a header with end-slot content, 44 px touch buttons in the slot', () => {
      const phone = block(PHONE);
      expect(decls(phone, '.lc-header:has(> .lc-header__end > [slot=end])')).toBe('--_lc-header-gap: var(--lc-space-2);');
      expect(decls(phone, SIZED)).toBe(
        'min-height: var(--lc-touch); min-width: var(--lc-touch); padding: var(--lc-space-2-5) var(--lc-space-3); font-size: var(--lc-font-size-base);',
      );
      // Nothing else in the block, and no other 479.98 px query.
      expect(phone.match(/\{/g)).toHaveLength(2);
      expect(css.match(/479\.98px/g)).toHaveLength(1);
    });
  });

  describe('selector scope in the rendered header (AC-8, AC-10)', () => {
    function render() {
      TestBed.configureTestingModule({ imports: [Host], providers: [provideRouter([]), provideHttpClient(withXhr())] });
      const fixture = TestBed.createComponent(Host);
      fixture.detectChanges();
      return { fixture, el: fixture.nativeElement as HTMLElement };
    }

    it('sizes the two pill buttons only, not the link, the icon-only button or anything outside the slot', () => {
      const { fixture, el } = render();
      const hit = [...el.querySelectorAll(SIZED.replace(/\n\s*/g, ' '))].map((n) => n.id || n.closest('[id]')?.id);
      expect(hit).toEqual(['lang', 'cta', 'cta-b']);
      fixture.destroy();
    });

    it('narrows the gap only in a header with end-slot content', () => {
      const { fixture, el } = render();
      const headers = [...el.querySelectorAll('.lc-header:has(> .lc-header__end > [slot=end])')];
      expect(headers.map((h) => h.closest('lc-header')?.id)).toEqual(['site']);
      fixture.destroy();
    });

    it('AC-13: focus order logo, nav, language link, CTA; each name read once', () => {
      const { fixture, el } = render();
      const site = el.querySelector('#site') as HTMLElement;
      // 3.59 (request 082 C, AC-12/13): the nav exists twice; the row copy (shown below 1024 px) follows the end group.
      // From 1024 px (inline copy shown, row copy display: none) the order is as before.
      const focusable = [...site.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter((f) => !f.closest('.lc-header__nav--row'));
      expect(focusable.map((f) => computedName(site, f))).toEqual([
        'LifeCorner – Startseite',
        'Fragen',
        "So funktioniert's",
        'Für wen',
        'Vertrauen',
        'Start',
        'Open this page in English, EN',
        'Auf die Warteliste',
        'Auf die Warteliste',
        'Hilfe',
        'Suchen',
      ]);
      fixture.destroy();
    });
  });

  describe('the avatar beside another button (4.2)', () => {
    const AVATAR = '.lc-header__end > :not(:first-child) .lc-header__profile-trigger--avatar::before';

    it('starts its 44 px layer at its own box, so the button before it keeps all of its own', () => {
      // 36 px boxes, 4 px apart, each with a layer 4 px wider on both sides: two layers over 4 px.
      expect(decls(css, `\n${AVATAR}`)).toBe('inset-inline: 0 max(-1 * var(--_lc-header-padding-inline), min(0px, 100% - 44px));');
      // The centred layer of `touch-area` has the weight of one class; this one wins wherever it stands.
      expect(css).toMatch(/\.lc-header__profile-trigger::before \{\s*content: "";\s*position: absolute;\s*inset: min\(0px, \(100% - 44px\) \/ 2\);/);
    });

    it('leaves an avatar that stands alone as it was', () => {
      TestBed.configureTestingModule({ imports: [AvatarHost], providers: [provideRouter([]), provideHttpClient(withXhr())] });
      const fixture = TestBed.createComponent(AvatarHost);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const hit = [...el.querySelectorAll(AVATAR.replace('::before', ''))].map((n) => n.closest('lc-header')?.id);
      expect(el.querySelectorAll('.lc-header__profile-trigger--avatar')).toHaveLength(2);
      expect(hit).toEqual(['both']);
      fixture.destroy();
    });
  });

  describe('the avatar at enlarged text (4.3)', () => {
    const ENLARGED = '@container style(--_lc-text-enlarged: 1px)';
    const rules = rulesOf('header/header.component.scss').filter((rule) => rule.at === ENLARGED && rule.selectors.some((s) => s.includes('__profile-trigger')));

    it('keeps 8 px to both edges of the bar: never higher than the bar less 16 px, but 1.5rem for two initials', () => {
      // A size from the app's own `--lc-avatar-size` counts, on any ancestor.
      const box = 'min(var(--lc-avatar-size, 2rem), max(1.5rem, var(--lc-header-row-height, 64px) - 16px))';
      expect(rules.map(({ at, selectors, body }) => [at, selectors, body])).toEqual([
        [ENLARGED, ['.lc-header__profile-trigger--avatar'], { 'margin-block': '8px calc(8px - var(--_lc-header-border-width, 1px))' }],
        [ENLARGED, ['.lc-header__profile-trigger--avatar > lc-avatar'], { display: 'flex' }],
        [ENLARGED, ['.lc-header__profile-trigger--avatar > lc-avatar .lc-avatar'], { width: box, height: box }],
      ]);
    });

    it('reaches the avatar before the menu has loaded and after', async () => {
      TestBed.configureTestingModule({ imports: [AvatarHost], providers: [provideRouter([]), provideHttpClient(withXhr())] });
      const fixture = TestBed.createComponent(AvatarHost);
      fixture.detectChanges();
      // The sheet's own selector: the header has no encapsulation, so a `::ng-deep` would make the rule invalid.
      const sized = () => (fixture.nativeElement as HTMLElement).querySelectorAll(rules[2].selectors[0]).length;
      expect(sized()).toBe(2);
      for (const block of await fixture.getDeferBlocks()) await block.render(DeferBlockState.Complete);
      fixture.detectChanges();
      expect(sized()).toBe(2);
      fixture.destroy();
    });
  });

  it('has no rule for a menu header it does not draw (4.3)', () => {
    expect(css).not.toContain('.lc-menu__header');
  });

  describe('nav spacing hooks (AC-23, AC-25, AC-26, D-7)', () => {
    it('links: padding from --lc-header-nav-link-padding-inline (12 px), at least 44 × 44, label centred', () => {
      const link = decls(css, '\n.lc-header__nav-link');
      expect(link).toContain('justify-content: center;');
      expect(link).toContain('min-height: var(--lc-touch);');
      expect(link).toContain('min-width: var(--lc-touch);');
      expect(link).toContain('padding: 0 var(--lc-header-nav-link-padding-inline, var(--lc-space-3));');
    });

    it('gap from --lc-header-nav-gap (4 px), unchanged', () => {
      expect(decls(css, '\n.lc-header__nav-list')).toContain('gap: 0 var(--lc-header-nav-gap, var(--lc-space-1));');
    });

    it('below 1024 px the nav row offset follows the link padding, so the first label lines up with the brand', () => {
      expect(decls(block('@media (max-width: 1023.98px) {'), '.lc-header--has-nav .lc-header__nav')).toBe(
        'order: 1; flex-basis: 100%; margin-inline-start: calc(-1 * var(--lc-header-nav-link-padding-inline, var(--lc-space-3)));',
      );
    });
  });
});
