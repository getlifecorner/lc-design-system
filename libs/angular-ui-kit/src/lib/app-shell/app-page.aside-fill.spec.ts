import { ChangeDetectionStrategy, Component, isSignal, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { AppPageComponent } from './app-page.component';

/**
 * 3.61 (request 085 AC-8, AC-9, finance-intelligence fragen-2026-12-15 row
 * 2): `asideFill` keeps the named right column in view from 1280 px, with its
 * own scroll; CSS only, so it holds in prerendered HTML.
 */
@Component({
  imports: [AppPageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-app-page [asideLabelledby]="labelledby()" [reserveAside]="true" [asideFill]="fill()">
      <h1>Fragen</h1>
      <h2 page-aside id="agent">Agent</h2>
      <div page-aside class="t-chat">Chat</div>
    </lc-app-page>
  `,
})
class FillHostComponent {
  readonly labelledby = signal('agent');
  readonly fill = signal(false);
}

const markup = (el: Element) => el.outerHTML.replace(/ _ng(?:host|content)-[a-z0-9-]+=""/g, '');

describe('AppPageComponent asideFill (3.61, request 085)', () => {
  const source = readFileSync(resolve(__dirname, 'app-page.component.ts'), 'utf-8');
  const css = compile(resolve(__dirname, 'app-page.component.scss')).css;

  beforeEach(() => TestBed.configureTestingModule({ imports: [FillHostComponent] }));

  function render(setup?: (host: FillHostComponent) => void) {
    const fixture = TestBed.createComponent(FillHostComponent);
    setup?.(fixture.componentInstance);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el, page: el.querySelector('.lc-app-page') as HTMLElement };
  }

  it('is an optional signal input, false by default, documented with @default', () => {
    const page = TestBed.createComponent(AppPageComponent).componentInstance;
    expect(isSignal(page.asideFill)).toBe(true);
    expect(page.asideFill()).toBe(false);
    expect(source).toMatch(/@default false\s*\*\/\s*readonly asideFill = input\(false\);/);
  });

  it('adds one class with a named aside; the aside keeps its name and children', () => {
    const { page, el } = render((h) => h.fill.set(true));
    expect(page.classList.contains('lc-app-page--aside-fill')).toBe(true);
    const aside = el.querySelector('aside') as HTMLElement;
    expect(aside.getAttribute('aria-labelledby')).toBe('agent');
    expect([...aside.children].map((c) => c.tagName)).toEqual(['H2', 'DIV']);
  });

  it('does nothing without a named aside (reserved column only)', () => {
    const { page } = render((h) => {
      h.fill.set(true);
      h.labelledby.set('');
    });
    expect(page.classList.contains('lc-app-page--aside-fill')).toBe(false);
  });

  it('AC-8: default (false): the markup equals the page without the input, and toggling adds only the class', () => {
    const off = render();
    const offHtml = markup(off.page);
    expect(offHtml).not.toContain('aside-fill');
    off.fixture.componentInstance.fill.set(true);
    off.fixture.detectChanges();
    expect(markup(off.page)).toBe(offHtml.replace('class="lc-app-page lc-app-page--aside"', 'class="lc-app-page lc-app-page--aside lc-app-page--aside-fill"'));
  });

  it('AC-8, AC-9: sticky below the shell header at the rest of the viewport, own scroll, from 1280 px only', () => {
    const block = css.slice(css.lastIndexOf('@media (min-width: 1280px)'));
    expect(block).toMatch(/\.lc-app-page--aside-fill \{\s*--_aside-top: var\(--lc-app-page-aside-top, var\(--_lc-app-shell-header, 0px\)\);\s*\}/);
    const rule = block.match(/\.lc-app-page--aside-fill > \.lc-app-page__aside \{([^}]*)\}/)?.[1] ?? '';
    for (const decl of [
      'position: sticky',
      'top: var(--_aside-top)',
      'align-self: start',
      'display: flex',
      'flex-direction: column',
      'block-size: calc(100dvh - var(--_aside-top))',
      'overflow-y: auto',
      'overscroll-behavior: contain',
    ])
      expect(rule).toContain(decl);
    expect(block).toMatch(/:host ::ng-deep \.lc-app-page--aside-fill > \.lc-app-page__aside > :last-child \{\s*flex: 1 1 auto;\s*min-block-size: 0;/);
    // Nothing for the document, nothing below 1280 px.
    expect(css).not.toMatch(/(html|body)[^{]*\{[^}]*overflow/);
    expect(css.slice(0, css.lastIndexOf('@media (min-width: 1280px)'))).not.toContain('aside-fill');
  });
});
