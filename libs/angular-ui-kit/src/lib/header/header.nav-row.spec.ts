import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { resolve } from 'node:path';
import { compile } from 'sass';
import { HeaderComponent, type HeaderNavItem } from './header.component';
import { ThemeService } from '../theme/theme.service';
import { audit, computedName, violations } from '../../testing/axe-jsdom';

/**
 * 3.59 (request 082 C, life-os UX review 2026-12-08, WCAG 2.4.3): below
 * 1024 px the nav is its own row under the brand and the end group, so the
 * header renders it twice: `--inline` after the brand (shown from 1024 px) and
 * `--row` after the end group (shown below). CSS shows one copy per width; the
 * other is `display: none`, out of the focus order and the accessibility tree.
 * jsdom applies no component CSS: the DOM order of each copy is checked here,
 * the rules are pinned from the compiled stylesheet, and the story
 * `navigation-header--tab-order-on-two-rows` measures the tab order.
 */
@Component({
  imports: [HeaderComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-header
      [showUserMenu]="false"
      homeHref="/de/"
      homeAriaLabel="LifeCorner – Startseite"
      navAriaLabel="Hauptnavigation"
      [navItems]="navItems()"
      size="sm"
      [sticky]="false"
    >
      @if (middle()) {
        <button slot="middle" type="button" class="search">Suchen</button>
      }
      <a slot="end" href="/en/" hreflang="en" lang="en">EN</a>
      <a slot="end" href="#warteliste">Auf die Warteliste</a>
    </lc-header>
  `,
})
class NavRowHostComponent {
  readonly navItems = signal<readonly HeaderNavItem[]>([
    { label: 'So funktioniert’s', href: '#so', current: true },
    { label: 'Für wen', href: '#fuer-wen' },
    { label: 'Vertrauen', href: '#vertrauen' },
  ]);
  readonly middle = signal(false);
}

function render(setup?: (host: NavRowHostComponent) => void) {
  TestBed.configureTestingModule({
    imports: [NavRowHostComponent],
    providers: [provideHttpClient(withXhr()), { provide: ThemeService, useValue: { isDark: signal(false), toggleTheme: jest.fn() } }],
  });
  const fixture = TestBed.createComponent(NavRowHostComponent);
  setup?.(fixture.componentInstance);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  return { fixture, el, bar: el.querySelector('header.lc-header') as HTMLElement };
}

/** Names of the focusable elements in DOM order, without the copy that `hidden` names. */
function focusOrder(bar: HTMLElement, hidden: 'inline' | 'row'): string[] {
  return [...bar.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')]
    .filter((e) => !e.closest(`.lc-header__nav--${hidden}`))
    .map((e) => computedName(bar, e));
}

describe('lc-header nav on two rows (3.59, request 082 C)', () => {
  it('renders the nav twice: the inline copy after the brand, the row copy after the end group', () => {
    const { bar } = render();
    const children = [...bar.children].map((c) => c.className);
    expect(children).toEqual([
      'lc-header__brand',
      'lc-header__nav lc-header__nav--inline',
      'lc-header__spacer',
      'lc-header__end',
      'lc-header__nav lc-header__nav--row',
    ]);
  });

  it('AC-13: both copies carry the same label, the same links and the same aria-current', () => {
    const { bar } = render();
    const navs = [...bar.querySelectorAll('nav')];
    expect(navs.map((n) => n.getAttribute('aria-label'))).toEqual(['Hauptnavigation', 'Hauptnavigation']);
    const links = (nav: Element) =>
      [...nav.querySelectorAll('ul.lc-header__nav-list > li.lc-header__nav-item > a.lc-header__nav-link')].map((a) => [
        a.textContent,
        a.getAttribute('href'),
        a.getAttribute('aria-current'),
      ]);
    expect(links(navs[0])).toEqual(links(navs[1]));
    expect(links(navs[0])).toEqual([
      ['So funktioniert’s', '#so', 'page'],
      ['Für wen', '#fuer-wen', null],
      ['Vertrauen', '#vertrauen', null],
    ]);
  });

  it('AC-12: from 1024 px (row copy hidden) the focus order is logo, nav, end group, as before', () => {
    const { bar } = render();
    expect(focusOrder(bar, 'row')).toEqual([
      'LifeCorner – Startseite',
      'So funktioniert’s',
      'Für wen',
      'Vertrauen',
      'EN',
      'Auf die Warteliste',
    ]);
  });

  it('AC-12: below 1024 px (inline copy hidden) the focus order follows the rows: logo, end group, nav', () => {
    const { bar } = render();
    expect(focusOrder(bar, 'inline')).toEqual([
      'LifeCorner – Startseite',
      'EN',
      'Auf die Warteliste',
      'So funktioniert’s',
      'Für wen',
      'Vertrauen',
    ]);
  });

  it('AC-13: [slot=middle] stays right after the inline nav, and on row 1 before the end group below 1024 px', () => {
    const { bar } = render((h) => h.middle.set(true));
    expect(focusOrder(bar, 'row')).toEqual([
      'LifeCorner – Startseite',
      'So funktioniert’s',
      'Für wen',
      'Vertrauen',
      'Suchen',
      'EN',
      'Auf die Warteliste',
    ]);
    expect(focusOrder(bar, 'inline')).toEqual([
      'LifeCorner – Startseite',
      'Suchen',
      'EN',
      'Auf die Warteliste',
      'So funktioniert’s',
      'Für wen',
      'Vertrauen',
    ]);
  });

  it('AC-14: without navItems neither copy is rendered and the bar is as before', () => {
    const { bar } = render((h) => h.navItems.set([]));
    expect(bar.querySelector('nav')).toBeNull();
    expect([...bar.children].map((c) => c.className)).toEqual(['lc-header__brand', 'lc-header__spacer', 'lc-header__end']);
  });

  it('passes axe with the row copy hidden as below 1024 px (one nav landmark exposed)', async () => {
    const { bar } = render();
    (bar.querySelector('.lc-header__nav--inline') as HTMLElement).style.display = 'none';
    expect(violations(await audit(bar))).toEqual([]);
  });

  describe('stylesheet', () => {
    const css = '\n' + compile(resolve(__dirname, 'header.component.scss')).css;

    /** Declarations of the rule `selector` at or after `from`, whitespace collapsed. */
    function rule(selector: string, from = 0): string {
      const at = css.indexOf(`\n${selector} {`, from);
      expect([selector, at > -1]).toEqual([selector, true]);
      const open = css.indexOf('{', at + selector.length);
      return css.slice(open + 1, css.indexOf('}', open)).replace(/\s+/g, ' ').trim();
    }

    it('the row copy is hidden from 1024 px', () => {
      expect(rule('.lc-header__nav--row')).toBe('display: none;');
    });

    it('below 1024 px: the 3.10 row rule unchanged, the inline copy hidden, the row copy shown', () => {
      const media = css.indexOf('\n@media (max-width: 1023.98px) {');
      expect(media).toBeGreaterThan(-1);
      expect(rule('  .lc-header--has-nav .lc-header__nav', media)).toBe(
        'order: 1; flex-basis: 100%; margin-left: calc(-1 * var(--lc-header-nav-link-padding-x, var(--spacing-3)));',
      );
      expect(rule('  .lc-header--has-nav .lc-header__nav--inline', media)).toBe('display: none;');
      expect(rule('  .lc-header--has-nav .lc-header__nav--row', media)).toBe('display: flex;');
    });

    it('context below at 640 px and less: the nav row after the context row (order 3 after 2), as in the DOM', () => {
      const media = css.indexOf('\n@media (max-width: 640px) {');
      expect(rule('  .lc-header--context-below .lc-header__context-info', media)).toContain('order: 2;');
      expect(rule('  .lc-header--context-below .lc-header__nav--row', media)).toBe('order: 3;');
    });
  });
});
