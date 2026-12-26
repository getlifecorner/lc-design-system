import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { resolve } from 'node:path';
import { compile } from 'sass';
import { FooterComponent, FooterLayout, FooterSection } from './footer.component';
import { audit, violations } from '../../testing/axe-jsdom';
import { rulesOf } from '../../testing/css-rules';

/**
 * lc-footer `layout="row"` (3.59):
 * the links of all sections in one wrapping row, no titles, the copyright at
 * the end of the row from 768 px. The layout is CSS (measured in the story
 * `layout-footer--row`); jsdom applies no component CSS, so the rules are
 * pinned from the compiled stylesheet.
 */

const LEGAL: FooterSection[] = [
  {
    title: 'Rechtliches',
    links: [
      { label: 'Impressum', href: '/impressum' },
      { label: 'Datenschutz', href: '/datenschutz', current: true },
    ],
  },
  {
    title: 'Kontakt',
    links: [
      { label: 'Kontakt', href: '/kontakt' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/company/lifecorner', external: true, rel: 'me' },
    ],
  },
];

@Component({
  standalone: true,
  imports: [FooterComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    @if (layout) {
      <lc-footer
        [sections]="sections"
        copyright="© 2026 LifeCorner"
        variant="dark"
        [compact]="compact"
        [layout]="layout"
        navAriaLabel="Rechtliches und Kontakt"
        externalLinkHint="(öffnet in neuem Tab)"
      />
    } @else {
      <lc-footer [sections]="sections" copyright="© 2026 LifeCorner" [compact]="compact" />
    }
  `,
})
class RowHostComponent {
  sections: FooterSection[] = LEGAL;
  compact = false;
  layout: FooterLayout | null = 'row';
}

/** The class list, sorted: Angular's `[class]` binding writes classes in its own order in jsdom. */
function classes(el: Element): string[] {
  return Array.from(el.classList).sort();
}

function render(setup: Partial<RowHostComponent> = {}): HTMLElement {
  TestBed.configureTestingModule({ imports: [RowHostComponent], providers: [provideHttpClient(withXhr())] });
  const fixture = TestBed.createComponent(RowHostComponent);
  Object.assign(fixture.componentInstance, setup);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('lc-footer layout="row" (3.59, request 082 A)', () => {
  it('AC-1: one labelled <nav> with one row list holding every link of every section, in order', () => {
    const el = render();
    const navs = el.querySelectorAll('nav');
    expect(navs).toHaveLength(1);
    expect(navs[0].getAttribute('aria-label')).toBe('Rechtliches und Kontakt');
    expect(navs[0].className).toBe('footer__sections footer__sections--row');
    const lists = navs[0].querySelectorAll('ul');
    expect(lists).toHaveLength(1);
    expect(lists[0].className).toBe('footer__links footer__links--row');
    const labels = Array.from(lists[0].querySelectorAll('a.footer__link')).map((a) =>
      (a.firstChild?.textContent ?? '').trim(),
    );
    expect(labels).toEqual(['Impressum', 'Datenschutz', 'Kontakt', 'LinkedIn']);
  });

  it('AC-1: renders no section titles (no headings at all)', () => {
    const el = render();
    expect(el.querySelectorAll('h1, h2, h3, h4, h5, h6, .footer__section, .footer__section-title')).toHaveLength(0);
  });

  it('AC-1: adds no landmark besides the footer and its nav', () => {
    const el = render();
    expect(el.querySelectorAll('footer[role="contentinfo"]')).toHaveLength(1);
    expect(el.querySelectorAll('nav, aside, section, header, main, [role]:not(footer)')).toHaveLength(1);
  });

  it('AC-1: compact does not apply to the row (sections kept, no footer--compact)', () => {
    const el = render({ compact: true });
    expect(classes((el.querySelector('footer') as HTMLElement))).toEqual(['footer', 'footer--bordered', 'footer--dark', 'footer--row', 'lc-band']);
    expect(el.querySelectorAll('a.footer__link')).toHaveLength(4);
  });

  it('AC-4: current, rel, target, external hint and icon as in the columns layout', () => {
    const links = Array.from(render().querySelectorAll('a.footer__link')) as HTMLAnchorElement[];
    expect(links[1].getAttribute('aria-current')).toBe('page');
    expect(links[1].classList).toContain('footer__link--current');
    expect(links[0].getAttribute('target')).toBe('_self');
    expect(links[0].hasAttribute('rel')).toBe(false);
    expect(links[3].getAttribute('target')).toBe('_blank');
    expect(links[3].getAttribute('rel')).toBe('me');
    expect((links[3].querySelector('.footer__sr-only') as HTMLElement).textContent).toBe('(öffnet in neuem Tab)');
    expect(links[3].querySelector('lc-icon.footer__external-icon[aria-hidden="true"]')).not.toBeNull();
  });

  it('AC-1: without sections there is no <nav>, only the bottom line', () => {
    const el = render({ sections: [] });
    expect(el.querySelector('nav')).toBeNull();
    expect((el.querySelector('.footer__copyright') as HTMLElement).textContent).toBe('© 2026 LifeCorner');
  });

  it('passes axe (WCAG 2.2 AA)', async () => {
    const el = render();
    expect(violations(await audit(el))).toEqual([]);
  });

  describe('AC-6: the default (no layout input) renders as in 3.58', () => {
    it('keeps the class list, the column nav with its titles and no row classes', () => {
      const el = render({ layout: null });
      expect(classes((el.querySelector('footer') as HTMLElement))).toEqual(['footer', 'footer--bordered', 'footer--default']);
      const nav = (el.querySelector('nav') as HTMLElement);
      expect(nav.className).toBe('footer__sections');
      expect(nav.getAttribute('aria-label')).toBe('Footer');
      expect(Array.from(nav.querySelectorAll('h4')).map((h) => h.textContent)).toEqual(['Rechtliches', 'Kontakt']);
      expect(Array.from(nav.querySelectorAll('ul')).map((ul) => ul.className)).toEqual([
        'footer__links',
        'footer__links',
      ]);
      expect(el.querySelector('.footer--row, .footer__sections--row, .footer__links--row')).toBeNull();
    });

    it('keeps compact as before (sections dropped, footer--compact)', () => {
      const el = render({ layout: null, compact: true });
      expect(classes((el.querySelector('footer') as HTMLElement))).toEqual(['footer', 'footer--bordered', 'footer--compact', 'footer--default']);
      expect(el.querySelector('nav')).toBeNull();
    });
  });

  describe('stylesheet (AC-2, AC-3, AC-5, AC-7)', () => {
    const css = '\n' + compile(resolve(__dirname, 'footer.component.scss')).css;

    function rule(selector: string, from = 0): string {
      const start = css.indexOf(`\n${selector} {`, from);
      expect(start).toBeGreaterThan(-1);
      return css.slice(start, css.indexOf('}', start));
    }

    it('lays the footer out as a wrapping, centred flex row with the density gaps and paddings', () => {
      const row = rule('.footer--row');
      expect(row).toContain('display: flex;');
      expect(row).toContain('flex-wrap: wrap;');
      expect(row).toContain('align-items: center;');
      expect(row).toContain('column-gap: var(--lc-gap-xl);');
      expect(row).toContain('row-gap: var(--lc-gap-sm);');
      expect(row).toContain('padding-block: var(--lc-card-padding);');
    });

    // Stated reason (4.1): the row has no side padding of its own any more. It stands on the
    // edge of the footer, which is the one of `lc-container` and the header at every width
    // (4.0: `--lc-card-padding` up to 768 px, `-lg` above).
    it('AC-5: stands on the side edge of the footer, at every width', () => {
      const own = rulesOf('footer/footer.component.scss').filter((r) => r.selectors.includes('.footer--row'));
      expect(own.length).toBeGreaterThan(0);
      expect(own.flatMap((r) => Object.keys(r.body)).filter((name) => /^padding(?!-block)/.test(name))).toEqual([]);
      expect(rule('.footer')).toContain('padding: var(--lc-card-padding-xl) var(--_lc-app-shell-side-edge, var(--_side-edge)) var(--lc-card-padding-lg);');
    });

    it('drops the section grid and its margin on the row nav', () => {
      const nav = rule('.footer--row .footer__sections--row');
      expect(nav).toContain('display: block;');
      expect(nav).toContain('flex: 1 1 auto;');
      expect(nav).toContain('min-width: 0;');
      expect(nav).toContain('margin: 0;');
    });

    it('lays the links out in a wrapping row with a 24 px gap and no row gap', () => {
      const list = rule('.footer--row .footer__links--row');
      expect(list).toContain('flex-direction: row;');
      expect(list).toContain('flex-wrap: wrap;');
      expect(list).toContain('column-gap: var(--lc-gap-lg);');
      expect(list).toContain('row-gap: 0;');
    });

    it('AC-2: the copyright takes its own line below 768 px and the row end from 768 px', () => {
      expect(rule('.footer--row .footer__bottom')).toContain('flex: 1 0 100%;');
      expect(rule('.footer--row .footer__bottom:empty')).toContain('display: none;');
      const media = css.indexOf('\n@media (min-width: 768px) {');
      expect(media).toBeGreaterThan(-1);
      const wide = rule('  .footer--row .footer__bottom', media);
      expect(wide).toContain('flex: 0 1 auto;');
      expect(wide).toContain('margin-inline-start: auto;');
    });
  });
});
