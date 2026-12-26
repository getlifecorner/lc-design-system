import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { computedName } from '../../testing/axe-jsdom';
import { BottomNavComponent, type BottomNavItem } from './bottom-nav.component';

/**
 * 3.62 (request 086, review r2 #4 and r3 #5/#6, design §10/§11): in a column
 * under 67 px a label is 11 px, and a current label is as wide as any other
 * (painted emphasis, underlined in forced colours since 3.63), so selecting an
 * item never re-wraps the bar. A label stays in its column, and since 4.1
 * (request 092, FI4-10, AC-109/110) it may reach 4 px a side beside short
 * labels: the sheet takes the width of the neighbours' words off the reach.
 * jsdom has no layout and no container queries: the compiled rules are pinned
 * here, the gaps and bar heights are measured in the stories (build.md 086,
 * build-frame.md 092).
 */
describe('lc-bottom-nav — labels in narrow columns (3.62, 086)', () => {
  const css = compile(resolve(__dirname, 'bottom-nav.component.scss')).css;
  const rule = (selector: string, from = 0) => {
    const at = css.indexOf(`\n${selector} {`, from);
    expect([selector, at > -1]).toEqual([selector, true]);
    return css.slice(at, css.indexOf('}', at));
  };
  const query = '@container lc-bottom-nav-entry (width < 67px) {';

  it('every entry is a named inline-size query container', () => {
    expect(rule('.lc-bottom-nav__entry')).toMatch(
      /display: flex;\s*flex: 1 1 0;\s*min-width: 0;\s*container: lc-bottom-nav-entry ?\/ ?inline-size;/,
    );
  });

  // §11: the reach line moved to the base rule; the block keeps the size only.
  it('under 67 px the label is 11 px (the 2xs step)', () => {
    const at = css.indexOf(query);
    expect(at).toBeGreaterThan(-1);
    const block = css.slice(at, css.indexOf('}\n}', at) + 3);
    expect(block).toMatch(/\.lc-bottom-nav__label \{\s*font-size: var\(--lc-font-size-2xs\);\s*\}\s*\}$/);
    // One container rule, after the base label rule (same weight: it must come later to win).
    expect(css.split('@container').length - 1).toBe(1);
    expect(at).toBeGreaterThan(css.indexOf('\n.lc-bottom-nav__label {'));
  });

  // Stated reason (design §11, review r3 #5/#6): the 8 px reach let two wrapped
  // neighbours overlap (lazy German −4.0/−4.7/−5.4 px at 320/360/375) and only
  // the reach kept bold current labels on one line; reach was 0 at 100 %.
  // Stated reason (FI4-10, 4.1): with no reach a label 1.4 px too wide grew the
  // bar from 74 to 86 px. The 8 px are back as an upper bound, and the copies
  // below take back what the neighbours need, so two long labels wrap as before.
  it('the base label rule: 12 px, up to 4 px of reach a side at 100 %, 4 px gutter from 150 % (AS-31)', () => {
    const base = rule('.lc-bottom-nav__label');
    expect(base).toMatch(/--_reach: clamp\(-4px, 32px - 1\.5rem, 8px\);/);
    expect(base).toMatch(/max-width: calc\(100% \+ var\(--_reach\)\);\s*margin-inline: calc\(var\(--_reach\) \/ -2\);/);
    expect(base).toMatch(/font-size: var\(--lc-font-size-xs\);/);
    expect(base).toMatch(/line-height: 1rem;/);
    expect(base).toMatch(/overflow-wrap: anywhere;\s*hyphens: auto;/);
  });

  it('two unseen copies of the words beside a label take their width off its reach', () => {
    const base = rule('.lc-bottom-nav__label');
    expect(base).toMatch(/--_side: calc\(max\(var\(--_reach\), 0px\) \/ 2\);\s*--_room: calc\(100cqi - 8px - 2 \* var\(--_side\)\);/);
    expect(base).toMatch(/display: flex;\s*justify-content: center;/);
    const copies = rule('.lc-bottom-nav__label::before, .lc-bottom-nav__label::after');
    expect(copies).toMatch(/content: attr\(data-beside\);/);
    // Both bounds: a short neighbour costs nothing, and a long one never more than the reach.
    expect(copies).toMatch(/min-width: var\(--_room\);\s*max-width: calc\(var\(--_room\) \+ var\(--_side\)\);/);
    expect(copies).toMatch(/margin-inline-start: calc\(-1 \* var\(--_room\)\);/);
    // Neither seen nor read, and without a height of their own.
    expect(copies).toMatch(/height: 0;/);
    expect(copies).toMatch(/overflow: hidden;\s*white-space: pre;\s*visibility: hidden;/);
  });

  it('the current label keeps the regular weight and paints its emphasis', () => {
    const current = rule('.lc-bottom-nav__item--current .lc-bottom-nav__label');
    expect(current).not.toMatch(/font-weight/);
    expect(current).toMatch(/text-shadow: 0\.03em 0 0 currentColor, -0\.03em 0 0 currentColor;/);
    // No other rule outside forced colours makes a current label heavier.
    const outsideForced = css.slice(0, css.indexOf('@media (forced-colors: active)'));
    expect(outsideForced).not.toMatch(/--current[^{]*\.lc-bottom-nav__label \{[^}]*font-weight/);
  });

  // Stated reason (087 design §1, AC-3, 086-n4): the bold current label
  // re-wrapped „Dokumente“ in forced colours (bar 74 → 86 px); the underline
  // marks it without changing its width, and the weight stays regular.
  it('forced colours (no text-shadow) underline the current label without a heavier weight', () => {
    expect(css).toMatch(
      /@media \(forced-colors: active\) \{\s*\.lc-bottom-nav__item--current \.lc-bottom-nav__label \{\s*text-decoration: underline 2px;\s*text-underline-offset: 3px;\s*\}\s*\}/,
    );
    expect(css).not.toMatch(/--current[^{]*\.lc-bottom-nav__label \{[^}]*font-weight/);
  });

  it('documents the label budget in the JSDoc', () => {
    const src = readFileSync(resolve(__dirname, 'bottom-nav.component.ts'), 'utf-8').replace(/\s*\n\s*\*\s*/g, ' ');
    // 3.63.1: neutral sample compound in the JSDoc, so the example changed.
    // Stated reason (FI4-10, 4.1): the budget now depends on the words beside a label.
    expect(src).toContain(
      'Label budget: on a 360 px phone five columns are 64 px wide with 11 px labels (in columns under 67 px), so „Dokumente“ (61.3 px, 9 characters) fits beside any label. A longer word may reach up to 4 px past its column on each side where the labels beside it are short („Rechnungen“, 66.7 px, between „Projekte“ and „Mehr“; since 4.1), and keeps at least 4 px to them. Otherwise it wraps (hyphenated by the page `lang`) and every item grows from 74 to 86 px. A current label is as wide as before (its emphasis is painted), so selecting an item never re-wraps the bar. Keep labels to one short word; give a long compound a soft hyphen at the joint (`\'Bauprojekt\\u00ADübersicht\'`).',
    );
  });

  describe('the words beside a label (4.1)', () => {
    const item = (label: string, displayOrder?: number): BottomNavItem => ({ id: label, label, icon: 'folder', route: `/${label}`, displayOrder });
    const items = ['Übersicht', 'Aufgaben', 'Projekte', 'Rechnungen'].map((label) => item(label));

    function render(inputs: Record<string, unknown>) {
      TestBed.configureTestingModule({ imports: [BottomNavComponent], providers: [provideRouter([]), provideHttpClient(withXhr())] });
      const fixture = TestBed.createComponent(BottomNavComponent);
      const set = (values: Record<string, unknown>) => {
        for (const [name, value] of Object.entries(values)) fixture.componentRef.setInput(name, value);
        fixture.detectChanges();
      };
      set(inputs);
      const labels = () => [...(fixture.nativeElement as HTMLElement).querySelectorAll('.lc-bottom-nav__label')];
      return { set, labels, beside: () => labels().map((label) => label.getAttribute('data-beside')), el: fixture.nativeElement as HTMLElement };
    }

    it('are the labels of the entries before and after, "More" included', () => {
      const { beside } = render({ items, showMore: true, moreLabel: 'Mehr' });
      expect(beside()).toEqual(['Aufgaben', 'Übersicht\nProjekte', 'Aufgaben\nRechnungen', 'Projekte\nMehr', 'Rechnungen']);
    });

    it('follow the order shown, a hidden destination and a changed label', () => {
      const { set, beside } = render({ items: [item('Kunden', 2), item('Übersicht', 1)] });
      expect(beside()).toEqual(['Kunden', 'Übersicht']);
      // "Rechnungen" goes behind "More", so its word no longer counts.
      set({ items, maxItems: 3, moreLabel: 'Mehr' });
      expect(beside()).toEqual(['Aufgaben', 'Übersicht\nMehr', 'Aufgaben']);
      set({ moreLabel: 'Weitere' });
      expect(beside()).toEqual(['Aufgaben', 'Übersicht\nWeitere', 'Aufgaben']);
      set({ items: items.slice(0, 1) });
      expect(beside()).toEqual(['']);
    });

    it('stand in an attribute only: the text and the name of a link stay its own label', () => {
      const { labels, el } = render({ items, showMore: true, moreLabel: 'Mehr' });
      expect(labels().map((label) => label.textContent)).toEqual(['Übersicht', 'Aufgaben', 'Projekte', 'Rechnungen', 'Mehr']);
      const links = [...el.querySelectorAll('.lc-bottom-nav__item')];
      expect(links.map((link) => computedName(el, link))).toEqual(['Übersicht', 'Aufgaben', 'Projekte', 'Rechnungen', 'Mehr']);
    });

    it('come from the template, so the prerendered bar has its final height', () => {
      // The attribute is there after the first render, before any browser callback runs.
      const source = readFileSync(resolve(__dirname, 'bottom-nav.component.ts'), 'utf-8');
      expect(source).not.toMatch(/afterNextRender|afterRender|ResizeObserver|getBoundingClientRect|isPlatformBrowser/);
      expect(readFileSync(resolve(__dirname, 'bottom-nav.component.html'), 'utf-8')).toContain('[attr.data-beside]="entry.beside"');
    });
  });
});
