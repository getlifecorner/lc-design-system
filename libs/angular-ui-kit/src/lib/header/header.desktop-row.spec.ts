import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { resolve } from 'node:path';
import { compile } from 'sass';
import { HeaderComponent, type HeaderLinksAlign, type HeaderNavItem } from './header.component';
import { computedName } from '../../testing/axe-jsdom';

/**
 * 4.1: the header's row from 1024 px. `linksAlign` says where the links stand,
 * `showLogoOnDesktop` leaves the brand to a full-height side navigation, and the
 * spacer of a header with links gives one of its two gaps back.
 *
 * All three are CSS on classes: the DOM and the tab order stay. jsdom applies no
 * component CSS, so the rules are pinned from the compiled sheet; the stories
 * `navigation-header--links-at-the-end-de`, `layout-app-shell--header-links-at-the-end`
 * and `layout-app-shell--header-logo-on-phones-only` measure the positions.
 */
const css = '\n' + compile(resolve(__dirname, 'header.component.scss')).css;

/** The sheet's `min-width: 1024px` blocks as one text, and the sheet without them. */
function split(): { desktop: string; rest: string } {
  const head = '\n@media (min-width: 1024px) {';
  let desktop = '';
  let rest = css;
  for (let at = rest.indexOf(head); at >= 0; at = rest.indexOf(head)) {
    const end = rest.indexOf('\n}', at) + 2;
    desktop += rest.slice(at + head.length, end - 2);
    rest = rest.slice(0, at) + rest.slice(end);
  }
  return { desktop, rest };
}

/** Declarations of `selector` inside `text`, whitespace normalised. */
function decls(text: string, selector: string): string {
  const at = text.indexOf(`\n  ${selector} {`);
  expect(at).toBeGreaterThan(-1);
  return text.slice(text.indexOf('{', at) + 1, text.indexOf('}', at)).trim().replace(/\s+/g, ' ');
}

@Component({
  imports: [HeaderComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-header [title]="title()" titleTag="span" [showUserMenu]="false" brandHref="/" brandAriaLabel="Farnholm – home" navAriaLabel="Website"
               [navItems]="navItems()" [linksAlign]="linksAlign()" [showLogo]="showLogo()" [showLogoOnDesktop]="showLogoOnDesktop()">
      <button slot="middle" type="button">Search</button>
      <a slot="end" href="/de/" hreflang="de" lang="de">Deutsch</a>
    </lc-header>
    <lc-header id="untouched" title="Farnholm" titleTag="span" brandHref="/" [showUserMenu]="false" [navItems]="navItems()" />
  `,
})
class HostComponent {
  readonly title = signal('Workspace');
  readonly navItems = signal<readonly HeaderNavItem[]>([
    { label: 'Projects', href: '#projects', current: true },
    { label: 'Invoices', href: '#invoices' },
  ]);
  readonly linksAlign = signal<HeaderLinksAlign>('start');
  readonly showLogo = signal(true);
  readonly showLogoOnDesktop = signal(true);
}

function render() {
  TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideHttpClient(withXhr())] });
  const fixture = TestBed.createComponent(HostComponent);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const bar = el.querySelector('header.lc-header') as HTMLElement;
  const classes = () => [...bar.classList].filter((name) => /links-end|no-desktop-logo/.test(name));
  /** The bar without its own class attribute: what neither input may change. */
  const inner = () => bar.innerHTML;
  const names = () => [...bar.querySelectorAll<HTMLElement>('a[href], button')].map((e) => computedName(bar, e));
  return { fixture, host: fixture.componentInstance, el, bar, classes, inner, names };
}

describe('lc-header, the row from 1024 px (4.1)', () => {
  describe('linksAlign', () => {
    it('sets the class only with "end"; the DOM and the tab order stay', () => {
      const { fixture, host, el, classes, inner, names } = render();
      expect(classes()).toEqual([]);
      const before = { html: inner(), names: names() };
      expect(before.names).toEqual(['Farnholm – home', 'Projects', 'Invoices', 'Search', 'Deutsch', 'Projects', 'Invoices']);

      host.linksAlign.set('end');
      fixture.detectChanges();
      expect(classes()).toEqual(['lc-header--links-end']);
      expect({ html: inner(), names: names() }).toEqual(before);

      host.linksAlign.set('start');
      fixture.detectChanges();
      expect(classes()).toEqual([]);
      expect(el.querySelector('#untouched .lc-header')?.className).not.toMatch(/links-end|no-desktop-logo/);
    });

    it('gives the free room to the links from 1024 px and leaves none to the spacer', () => {
      const { desktop, rest } = split();
      expect(decls(desktop, '.lc-header--links-end .lc-header__nav--inline')).toBe('flex: 1 1 auto; justify-content: flex-end;');
      expect(decls(desktop, '.lc-header--links-end .lc-header__nav--inline .lc-header__nav-list')).toBe('justify-content: flex-end;');
      expect(decls(desktop, '.lc-header--links-end .lc-header__spacer')).toBe('flex: 0 0 0;');
      // The same weight as the rule of a header with links, so it has to come after it.
      expect(desktop.indexOf('.lc-header--links-end .lc-header__spacer {')).toBeGreaterThan(
        desktop.indexOf('.lc-header--has-nav .lc-header__spacer {'),
      );
      expect(rest).not.toContain('links-end');
    });
  });

  describe('the last link without an end group (4.2)', () => {
    const LAST = '.lc-header--links-end .lc-header__nav--inline:has(+ .lc-header__spacer + .lc-header__end:empty)';

    it('ends on the edge of the header, as far as the focus ring stays inside', () => {
      const { desktop, rest } = split();
      expect(decls(desktop, LAST)).toBe(
        'margin-inline-end: calc(-1 * min(var(--lc-header-nav-link-padding-inline, var(--lc-space-3)), max(0px, var(--_lc-header-padding-inline) - 4px)));',
      );
      expect(rest).not.toContain(':empty)');
    });

    it('and only there: not beside a middle or an end group', () => {
      const bars = ['', '<button slot="middle" type="button">Search</button>', '<a slot="end" href="/de/">Deutsch</a>'].map((slots) => {
        const template = `<lc-header title="Farnholm" titleTag="span" brandHref="/" [showUserMenu]="false" [navItems]="items" linksAlign="end">${slots}</lc-header>`;
        @Component({ imports: [HeaderComponent], template })
        class SlotsComponent {
          readonly items = [{ label: 'Projects', href: '#projects' }];
        }
        TestBed.resetTestingModule().configureTestingModule({ providers: [provideHttpClient(withXhr())] });
        const fixture = TestBed.createComponent(SlotsComponent);
        fixture.detectChanges();
        // The parts of LAST one by one: the selector engine of the tests finds nothing for the whole.
        const after = (fixture.nativeElement as HTMLElement).querySelector('.lc-header--links-end > .lc-header__nav--inline')?.nextElementSibling;
        return !!after?.matches('.lc-header__spacer') && !!after.nextElementSibling?.matches('.lc-header__end:empty');
      });
      expect(bars).toEqual([true, false, false]);
    });
  });

  it('the spacer of a header with links gives its second gap back, in both arrangements', () => {
    const { desktop, rest } = split();
    expect(decls(desktop, '.lc-header--has-nav .lc-header__spacer')).toBe(
      'flex: 1; margin-inline-start: calc(-1 * var(--_lc-header-gap));',
    );
    // Without links, and below 1024 px, it keeps both: the brand takes the free room there.
    expect(rest.slice(rest.indexOf('\n.lc-header__spacer {')).split('}')[0]).not.toContain('margin');
  });

  describe('showLogoOnDesktop', () => {
    it('sets the class only with false; the logo stays in the DOM for the phone', () => {
      const { fixture, host, bar, classes, inner } = render();
      expect(classes()).toEqual([]);
      const before = inner();

      host.showLogoOnDesktop.set(false);
      fixture.detectChanges();
      expect(classes()).toEqual(['lc-header--no-desktop-logo']);
      expect(inner()).toBe(before);
      expect(bar.querySelector('a.lc-header__logo')).not.toBeNull();
      expect(bar.querySelector('.lc-header__title')?.textContent).toBe('Workspace');
    });

    it('has nothing to hide when showLogo is off', () => {
      const { fixture, host, bar } = render();
      host.showLogo.set(false);
      host.showLogoOnDesktop.set(false);
      fixture.detectChanges();
      expect(bar.querySelector('.lc-header__logo')).toBeNull();
      expect(bar.querySelector('.lc-header__title')?.textContent).toBe('Workspace');
    });

    it('hides the logo from 1024 px only, and the brand with it when nothing else is in it', () => {
      const { desktop, rest } = split();
      expect(desktop.replace(/\s+/g, ' ')).toContain(
        '.lc-header--no-desktop-logo .lc-header__logo, .lc-header--no-desktop-logo .lc-header__brand:has(> .lc-header__logo:only-child) { display: none; }',
      );
      expect(rest).not.toContain('no-desktop-logo');
    });

    it('a logo without a title is the brand\'s only child, one with a title is not', () => {
      const { fixture, host, bar } = render();
      const alone = () => bar.querySelector('.lc-header__logo')?.matches(':only-child');
      expect(alone()).toBe(false);
      host.title.set('');
      fixture.detectChanges();
      expect(alone()).toBe(true);
    });
  });
});
