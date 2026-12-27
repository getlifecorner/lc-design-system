import { ChangeDetectionStrategy, Component, isSignal, reflectComponentType, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { AppShellComponent } from './app-shell.component';
import { AppPageComponent } from './app-page.component';

@Component({
  imports: [AppShellComponent, AppPageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-app-shell>
      <header shell-header class="t-header">Header</header>
      @if (withNav()) {
        <nav shell-nav class="t-nav" aria-label="Hauptnavigation">Nav</nav>
      }
      <lc-app-page [asideLabelledBy]="asideLabelledBy()" [asideAriaLabel]="asideAriaLabel()" [contentMaxWidth]="contentMaxWidth()">
        <h1>Heute</h1>
        <p class="t-content">Inhalt</p>
        <section page-aside class="t-aside"><h2 id="members">Mitglieder</h2></section>
      </lc-app-page>
      @if (closing()) {
        <svg shell-end class="t-end"></svg>
      }
      <footer shell-footer class="t-footer">Footer</footer>
      <nav shell-bottom-nav class="t-bar" aria-label="Leiste">Bar</nav>
    </lc-app-shell>
  `,
})
class ShellHostComponent {
  readonly closing = signal(false);
  readonly withNav = signal(true);
  readonly asideLabelledBy = signal('');
  readonly asideAriaLabel = signal('');
  readonly contentMaxWidth = signal('880px');
}

/** A page with `loading` bound (AS-12); `ShellHostComponent` above leaves it unset. */
@Component({
  imports: [AppPageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-app-page mainId="shell-main" [loading]="busy()" asideAriaLabel="Mitglieder">
      <p class="t-content">Heute wird geladen …</p>
      <section page-aside>Mitglieder</section>
    </lc-app-page>
  `,
})
class BusyHostComponent {
  readonly busy = signal(false);
}

/** The element for `selector`; fails the test when it is missing. */
function q<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const node = root.querySelector<T & Element>(selector);
  if (!node) throw new Error(`${selector} not found`);
  return node;
}

/** Whether `b` comes after `a` in the document. */
const follows = (a: Node, b: Node) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

describe('AppShellComponent and AppPageComponent (AS-10, LK-6)', () => {
  const shellScss = readFileSync(resolve(__dirname, 'app-shell.component.scss'), 'utf-8');
  const pageScss = readFileSync(resolve(__dirname, 'app-page.component.scss'), 'utf-8');

  function render(setup?: (host: ShellHostComponent) => void) {
    const fixture = TestBed.createComponent(ShellHostComponent);
    setup?.(fixture.componentInstance);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ShellHostComponent] }).compileComponents();
  });

  describe('lc-app-shell slots', () => {
    it('places every slot in its region, in reading order', () => {
      const { el } = render();
      const order = [
        '.lc-app-shell__header .t-header',
        '.lc-app-shell__nav .t-nav',
        '.lc-app-shell__body .t-content',
        '.lc-app-shell__footer .t-footer',
        '.lc-app-shell__bottom-nav .t-bar',
      ].map((selector) => q(el, selector));
      for (let i = 1; i < order.length; i++) {
        expect(follows(order[i - 1], order[i])).toBe(true);
      }
    });

    it('has an empty closing block without `[shell-end]`, hidden from assistive technology', () => {
      const { el } = render();
      const end = q(el, '.lc-app-shell__end');
      expect(end.children).toHaveLength(0);
      expect(end.getAttribute('aria-hidden')).toBe('true');
    });

    it('closes the page with `[shell-end]`, after the page and before the footer', () => {
      const { el } = render((host) => host.closing.set(true));
      const end = q(el, '.lc-app-shell__end');
      expect(end.querySelector('.t-end')).not.toBeNull();
      expect(follows(q(el, '.lc-app-shell__body'), end)).toBe(true);
      expect(follows(end, q(el, '.lc-app-shell__footer'))).toBe(true);
    });

    it('leaves the nav region empty without a side navigation', () => {
      const { el } = render((host) => host.withNav.set(false));
      expect(el.querySelector('.lc-app-shell__nav')?.children).toHaveLength(0);
    });
  });

  describe('lc-app-shell layout (source contract)', () => {
    it('lets the document scroll: no overflow and no fixed height on the shell', () => {
      const shellRule = shellScss.match(/\n\.lc-app-shell \{([^}]*)\}/)?.[1] ?? '';
      expect(shellRule).not.toMatch(/overflow/);
      expect(shellRule).not.toMatch(/(^|\s)height:/);
      expect(shellRule).toMatch(/min-height: 100dvh/);
    });

    it('docks the side navigation from 1024 px in a 264 / 264 / 280 px column, sticky', () => {
      // 4.0: 240 / 248 px became 264 px, so three levels with a count fit; a collapsed nav gives its width back.
      // The column grows with the text (at 200 % the labels were cut to two letters), up to 36 % of the window.
      expect(shellScss).toMatch(/@media \(min-width: 1024px\) \{[^]*grid-template-columns: var\(--_nav-width\) minmax\(0, 1fr\)/);
      expect(shellScss).toMatch(/--_nav-width: var\(--lc-app-shell-nav-width, clamp\(264px, 16\.5rem, 36vw\)\)/);
      expect(shellScss).toMatch(/\.lc-app-shell:has\(> \.lc-app-shell__nav \.lc-sidenav--collapsed\) \{\s*--_nav-width: var\(--lc-app-shell-rail-width, 66px\);/);
      expect(shellScss).toMatch(/@media \(min-width: 1440px\) \{[^}]*--lc-app-shell-nav-width, clamp\(264px, 16\.5rem, 36vw\)/);
      expect(shellScss).toMatch(/@media \(min-width: 1920px\) \{[^}]*--lc-app-shell-nav-width, clamp\(280px, 17\.5rem, 36vw\)/);
      // 4.0: the header stays, so the nav stands below it, not under it.
      expect(shellScss).toMatch(/\.lc-app-shell__nav \{[^}]*position: sticky;[^}]*top: var\(--_head\);/s);
    });

    it('fills the window below the header, and ends above the footer on a short page (4.0)', () => {
      expect(shellScss).toMatch(/--_head: var\(--_lc-app-shell-header, var\(--_head-row, 0px\)\);/);
      for (const [size, row] of [['sm', 56], ['md', 64], ['lg', 80]]) {
        expect(shellScss).toContain(`&:has(> .lc-app-shell__header .lc-header--size-${size}) { --_head-row: ${row}px; }`);
      }
      // 4.1: the maximum keeps a nav taller than the window from making a short page higher.
      expect(shellScss).toMatch(/\.lc-app-shell__nav \{[^}]*grid-template-rows: minmax\(100%, auto\);[^}]*\sheight: min\(100%, calc\(100vh - var\(--_head\)\)\);\s*height: min\(100%, calc\(100dvh - var\(--_head\)\)\);[^}]*\smax-height: calc\(100vh - var\(--_head\)\);\s*max-height: calc\(100dvh - var\(--_head\)\);/s);
      // The free row of a short page belongs to the nav, unless a closing block runs across it.
      expect(shellScss).toMatch(/\.lc-app-shell:has\(> \.lc-app-shell__end:empty\) > \.lc-app-shell__nav \{\s*grid-row: nav-start \/ end-end;/);
    });

    it('counts a long nav in the height of its row, so a footer does not squeeze it (4.1)', () => {
      const nav = shellScss.match(/\n {2}\.lc-app-shell__nav \{([^&]*)&:empty/)?.[1] ?? '';
      expect(nav).toMatch(/\sheight: min\(100%, calc\(100dvh - var\(--_head\)\)\);/);
      // `height: 0` with a minimum takes it out: beside a short page the footer's height then comes out of the nav.
      expect(nav).not.toMatch(/\s(?:min-height:|height: 0)/);
    });

    it('hides the bottom bar from 1024 px and keeps its height free below', () => {
      expect(shellScss).toMatch(/@media \(min-width: 1024px\) \{[^]*\.lc-app-shell__bottom-nav \{\s*display: none;/);
      expect(shellScss).toMatch(/calc\(112px \+ env\(safe-area-inset-bottom, 0px\)\)/);
      expect(shellScss).toMatch(/:has\(> \.lc-app-shell__bottom-nav:not\(:empty\)\) \{\s*padding-bottom: var\(--_clearance\)/);
    });

    it('paints the page ground behind the whole frame, and an own picture through a hook (4.0: no default picture)', () => {
      expect(shellScss).toMatch(/background-color: var\(--lc-app-shell-bg, var\(--lc-sheet\)\)/);
      expect(shellScss).toMatch(/background-image: var\(--lc-app-shell-bg-image, none\)/);
    });

    it('paints the header as part of the frame, with the page as a sheet below it (4.0)', () => {
      // 3.x drew the right column's tint behind a transparent header. In 4.0 the
      // header is the frame, so the column starts below it with the page.
      expect(shellScss).not.toMatch(/:has\(\.lc-app-page__aside\)/);
      expect(shellScss).toMatch(/\.lc-app-shell__header \{[^}]*background-color: var\(--lc-frame\);/s);
      expect(shellScss).toMatch(/--_corner: var\(--lc-app-shell-sheet-radius, var\(--lc-radius-sheet\)\);/);
      // Without a header row the shell draws no sheet corner at all: the header is
      // hidden when it is empty, and so is its ::after.
      expect(shellScss).toMatch(/\.lc-app-shell__header:empty \{\s*display: none;/);
      expect(shellScss).toMatch(/\.lc-app-shell__header::after \{[^}]*pointer-events: none;/s);
      // Beside a side navigation only the corner where both parts meet is round.
      expect(shellScss).toMatch(/\.lc-app-shell:not\(:has\(> \.lc-app-shell__nav:empty\)\) \{[^]*> \.lc-app-shell__header \{\s*--_corner-end: 0px;/);
    });

    it('respects the safe areas (header top and sides, page sides)', () => {
      expect(shellScss).toMatch(/\.lc-app-shell__header \{[^}]*padding-top: env\(safe-area-inset-top, 0px\);[^}]*padding-left: env\(safe-area-inset-left, 0px\);[^}]*padding-right: env\(safe-area-inset-right, 0px\);/s);
      expect(shellScss).toMatch(/\.lc-app-shell__body \{[^}]*padding-left: env\(safe-area-inset-left, 0px\);/s);
    });
  });

  describe('lc-app-page', () => {
    it('renders the page in <main id="main">', () => {
      const { el } = render();
      const main = el.querySelector('main');
      expect(main?.id).toBe('main');
      expect(main?.querySelector('h1')?.textContent).toBe('Heute');
    });

    it('renders no aside without an accessible name', () => {
      const { el } = render();
      expect(el.querySelector('aside')).toBeNull();
      expect(el.querySelector('.lc-app-page')?.classList).not.toContain('lc-app-page--aside');
    });

    it('renders the right column after <main>, labelled by its heading', () => {
      const { el } = render((host) => host.asideLabelledBy.set('members'));
      const main = q(el, 'main');
      const aside = q(el, 'aside');
      expect(aside.getAttribute('aria-labelledby')).toBe('members');
      expect(aside.hasAttribute('aria-label')).toBe(false);
      expect(aside.querySelector('#members')).toBeTruthy();
      expect(main.contains(aside)).toBe(false);
      expect(follows(main, aside)).toBe(true);
      expect(el.querySelector('.lc-app-page')?.classList).toContain('lc-app-page--aside');
    });

    it('takes an aria-label when the column has no heading', () => {
      const { el } = render((host) => host.asideAriaLabel.set('Mitglieder'));
      const aside = q(el, 'aside');
      expect(aside.getAttribute('aria-label')).toBe('Mitglieder');
      expect(aside.hasAttribute('aria-labelledby')).toBe(false);
    });

    it('caps the content at contentMaxWidth (880 px by default)', () => {
      const { el, fixture } = render();
      const page = q(el, '.lc-app-page');
      expect(page.style.getPropertyValue('--lc-app-page-content-max-width')).toBe('880px');
      fixture.componentInstance.contentMaxWidth.set('none');
      fixture.detectChanges();
      expect(page.style.getPropertyValue('--lc-app-page-content-max-width')).toBe('none');
      expect(pageScss).toMatch(/max-width: var\(--lc-app-page-content-max-width, 880px\)/);
    });

    it('shows the right column from 1280 px at 360 / 400 / 460 px, hidden below', () => {
      expect(pageScss).toMatch(/\n\.lc-app-page__aside \{\s*display: none;/);
      expect(pageScss).toMatch(/@media \(min-width: 1280px\) \{[^]*grid-template-columns: minmax\(0, 1fr\) var\(--_aside-width\)/);
      expect(pageScss).toMatch(/--_aside-width: var\(--lc-app-page-aside-width, 360px\)/);
      expect(pageScss).toMatch(/@media \(min-width: 1440px\) \{[^}]*--lc-app-page-aside-width, 400px/);
      expect(pageScss).toMatch(/@media \(min-width: 1920px\) \{[^}]*--lc-app-page-aside-width, 460px/);
    });

    it('draws the column with a fading tint and a fading hairline', () => {
      expect(pageScss).toMatch(/background: linear-gradient\(180deg, var\(--lc-sunken\), transparent\)/);
      expect(pageScss).toMatch(/border-image: linear-gradient\(180deg, var\(--lc-hairline\) 60%, transparent\) 1/);
    });

    it('takes the side padding from the density (--lc-page-padding), the hook first', () => {
      expect(pageScss).toMatch(/--_pad-x: var\(--lc-app-page-padding-inline, var\(--lc-page-padding\)\);/);
    });
  });

  describe('lc-app-page loading (AS-12)', () => {
    const appPageTs = readFileSync(resolve(__dirname, 'app-page.component.ts'), 'utf-8');

    function renderBusy(busy: boolean) {
      const fixture = TestBed.createComponent(BusyHostComponent);
      fixture.componentInstance.busy.set(busy);
      fixture.detectChanges();
      return { fixture, main: q(fixture.nativeElement as HTMLElement, 'main') };
    }

    it('AC-1: is an optional boolean signal input named loading, false by default, documented with @default false', () => {
      const inputs = reflectComponentType(AppPageComponent)?.inputs ?? [];
      expect(inputs).toContainEqual(expect.objectContaining({ propName: 'loading', templateName: 'loading' }));
      const page = TestBed.createComponent(AppPageComponent).componentInstance;
      expect(isSignal(page.loading)).toBe(true);
      expect(page.loading()).toBe(false);
      expect(appPageTs).toMatch(/No visual change\.\s*\* @default false\s*\*\/\s*readonly loading = input\(false\);/);
    });

    it('AC-2: sets aria-busy="true" on <main> while loading', () => {
      const { main } = renderBusy(true);
      expect(main.getAttribute('aria-busy')).toBe('true');
      expect(main.id).toBe('shell-main');
    });

    it('AC-2: renders no aria-busy attribute when unset or false (never "false")', () => {
      const unset = render();
      expect(q(unset.el, 'main').hasAttribute('aria-busy')).toBe(false);
      const { main } = renderBusy(false);
      expect(main.hasAttribute('aria-busy')).toBe(false);
    });

    it('AC-2: follows true → false → true and changes nothing else in the DOM', () => {
      const idle = renderBusy(false);
      const idleHtml = (idle.fixture.nativeElement as HTMLElement).innerHTML;
      const { fixture, main } = renderBusy(true);
      const host = fixture.nativeElement as HTMLElement;
      expect(host.innerHTML).toBe(idleHtml.replace('id="shell-main">', 'id="shell-main" aria-busy="true">'));

      fixture.componentInstance.busy.set(false);
      fixture.detectChanges();
      expect(main.hasAttribute('aria-busy')).toBe(false);
      expect(host.innerHTML).toBe(idleHtml);

      fixture.componentInstance.busy.set(true);
      fixture.detectChanges();
      expect(main.getAttribute('aria-busy')).toBe('true');
      expect(q(host, 'aside').getAttribute('aria-label')).toBe('Mitglieder');
      expect(main.className).toBe('lc-app-page__main');
    });
  });
});
