import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { computedName } from '../../testing/axe-jsdom';
import { valuesOf } from '../../testing/css-rules';
import { BottomNavComponent, type BottomNavItem } from './bottom-nav.component';

/**
 * 3.62 (request 086, design §10/§11): in a bar with equal columns under 67 px a label is 11 px, and a
 * current label is as wide as any other (painted emphasis, underlined in forced colours since 3.63), so
 * selecting an item never re-wraps the bar.
 *
 * Stated reason for the rewrite (4.2): a column grows with its own label. The reach of 4.1 (a label up to
 * 4 px past its column, less the words beside it) is gone, and so are its cases. jsdom has no layout and
 * no container queries: the compiled rules and the numbers from the template are pinned here; the widths,
 * gaps and bar heights are measured in the stories.
 */
describe('lc-bottom-nav — labels in narrow columns', () => {
  const FILE = 'bottom-nav/bottom-nav.component.scss';
  const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;
  const css = compile(resolve(__dirname, 'bottom-nav.component.scss')).css;
  const rule = (selector: string, from = 0) => {
    const at = css.indexOf(`\n${selector} {`, from);
    expect([selector, at > -1]).toEqual([selector, true]);
    return css.slice(at, css.indexOf('}', at));
  };

  it('the bar is the query container, and an entry can grow with its content', () => {
    expect(valuesOf(FILE, '.lc-bottom-nav__list')['container-type']).toBe('inline-size');
    const entry = valuesOf(FILE, '.lc-bottom-nav__entry');
    expect(entry).toMatchObject({ flex: '1 1 0', 'min-width': 'auto', display: 'grid' });
    // An entry with a container of its own would give its content no width to grow by.
    expect(css).not.toMatch(/container: |container-name/);
  });

  it('two unseen copies of the label give the column its width, and count only when all labels fit the bar', () => {
    const copies = rule('.lc-bottom-nav__entry::before, .lc-bottom-nav__entry::after');
    expect(copies).toMatch(/height: 0;/);
    expect(copies).toMatch(/overflow: clip;/);
    expect(copies).toMatch(/white-space: pre;\s*visibility: hidden;/);
    const caps = {
      '::before': ['attr(data-label)', 'clamp(0px, (100cqi - var(--_labels) * 1em) * 1000, var(--_label) * 1em)'],
      '::after': ['attr(data-words)', 'clamp(0px, (100cqi - var(--_words) * 1em) * 1000, var(--_word) * 1em)'],
    };
    for (const [copy, [content, cap]] of Object.entries(caps)) {
      expect(valuesOf(FILE, `.lc-bottom-nav__entry${copy}`)).toMatchObject({ content, 'max-width': cap });
    }
  });

  it('nothing in the item asks for a width, so without the copies the columns are equal', () => {
    expect(valuesOf(FILE, '.lc-bottom-nav__item')['min-width']).toBe('0');
    expect(valuesOf(FILE, '.lc-bottom-nav__pill')['width']).toBe('min(56px, 100%)');
    const label = valuesOf(FILE, '.lc-bottom-nav__label');
    expect(label).toMatchObject({ 'max-width': '100%', 'overflow-wrap': 'anywhere', hyphens: 'auto', 'line-height': '1rem' });
    expect(Object.keys(label).filter((name) => /margin|^--/.test(name))).toEqual([]);
    expect(css).not.toMatch(/label::(?:before|after)/);
  });

  it('11 px where equal columns are under 67 px, else 12 px; the badge keeps its size', () => {
    const entry = valuesOf(FILE, '.lc-bottom-nav__entry');
    expect(entry['--_size']).toBe(
      'clamp( var(--lc-font-size-2xs), ((100cqi - var(--_pad, 0px)) / var(--_count) - 67px) * 1000 + var(--lc-font-size-xs), var(--lc-font-size-xs) )',
    );
    expect(entry['font-size']).toBeUndefined();
    expect(valuesOf(FILE, '.lc-bottom-nav__label')['font-size']).toBe('var(--_size)');
  });

  // 4.3: `letter-spacing`, so a first syllable with its hyphen fits the fifth of a floating bar at 320 px ("Über-" is
  // 57.2 px wide at 200 % text, the label 55.6 px).
  it('with enlarged text the bar gives its side padding to the columns, two labels keep a gap, the letters stand closer', () => {
    expect(valuesOf(FILE, '.lc-bottom-nav__list', ENLARGED)).toEqual({ 'padding-inline': '0', '--_pad': '16px' });
    expect(valuesOf(FILE, '.lc-bottom-nav__label', ENLARGED)).toEqual({ 'max-width': 'calc(100% - var(--_gutter))', 'letter-spacing': '-0.025em' });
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
    // Stated reason (4.2): a column grows with its label, so the budget is the sum of all labels.
    expect(src).toContain(
      'Label budget: a column is at least 44 px wide and grows with its label (since 4.2), so five labels stand on one line as long as they fit the bar together („Übersicht“, „Projekte“, „Dokumente“, „Rechnungen“ and „Mehr“ in the docked bar of a 320 px phone). Otherwise the columns are equal and a long label wraps (hyphenated by the page `lang`): every item grows from 74 to 86 px. A current label is as wide as before (its emphasis is painted), so selecting an item never re-wraps the bar. Keep labels to one short word; give a long compound a soft hyphen at the joint (`\'Bauprojekt\\u00ADübersicht\'`).',
    );
  });

  describe('what a column needs (4.2)', () => {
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
      const el = fixture.nativeElement as HTMLElement;
      const entries = () => [...el.querySelectorAll<HTMLElement>('.lc-bottom-nav__entry')];
      const list = () => (el.querySelector('.lc-bottom-nav__list') as HTMLElement).style;
      return {
        set,
        el,
        attr: (name: string) => entries().map((entry) => entry.getAttribute(name)),
        em: (name: string) => entries().map((entry) => Number(entry.style.getPropertyValue(name))),
        bar: () => ['--_count', '--_labels', '--_words'].map((name) => Number(list().getPropertyValue(name))),
      };
    }
    const sum = (values: number[]) => Math.round(values.reduce((total, value) => total + value, 0) * 100) / 100;

    it('is its label on one line, and word by word', () => {
      const { attr, em } = render({ items: [item('Übersicht'), item('Offene Rechnungen'), item('Material\u00ADübersicht')] });
      expect(attr('data-label')).toEqual(['Übersicht', 'Offene Rechnungen', 'Material\u00ADübersicht']);
      expect(attr('data-words')).toEqual(['Übersicht', 'Offene\nRechnungen', 'Material-\nübersicht']);
      const [labels, words] = [em('--_label'), em('--_word')];
      expect(words[0]).toBe(labels[0]);
      expect(words[1]).toBeLessThan(labels[1]);
      expect(words[2]).toBeLessThan(labels[2]);
    });

    it('is summed up for the bar, with the entries as shown: `items`, `maxItems` and `moreLabel`', () => {
      const { set, attr, em, bar } = render({ items: [item('Kunden', 2), item('Übersicht', 1)] });
      expect(attr('data-label')).toEqual(['Übersicht', 'Kunden']);
      expect(bar()).toEqual([2, sum(em('--_label')), sum(em('--_word'))]);
      // "Projekte" and "Rechnungen" go behind "More", so their words no longer count.
      set({ items, maxItems: 3, moreLabel: 'Mehr' });
      expect(attr('data-label')).toEqual(['Übersicht', 'Aufgaben', 'Mehr']);
      expect(bar()).toEqual([3, sum(em('--_label')), sum(em('--_word'))]);
      const before = bar()[1];
      set({ moreLabel: 'Weitere Seiten' });
      expect(attr('data-words')[2]).toBe('Weitere\nSeiten');
      expect(bar()[1]).toBeGreaterThan(before);
      expect(bar()[2]).toBeLessThan(bar()[1]);
    });

    // A cap under the text's width would cut the copy and let the label wrap in a bar that has the room.
    // Widest of three browser engines at 11 px, weight 500, in the system font; the column adds 3 px beside it.
    it.each<[string, number]>([
      ['Übersicht', 52.19],
      ['Projekte', 44.41],
      ['Dokumente', 61.3],
      ['Rechnungen', 66.66],
      ['Mehr', 27.41],
      ['Aufgaben', 51.42],
      ['Kunden', 40.47],
      ['Kalender', 47.59],
      ['Kosten', 36.95],
      ['Eingang', 43.03],
      ['Einstellungen', 72.17],
      ['Bauprojektübersicht', 108.67],
      ['Overview', 49.92],
      ['Projects', 44.1],
      ['Documents', 60.88],
      ['Customers', 58.1],
      ['Calendar', 48.1],
      ['Tasks', 30.33],
      ['More', 27.23],
      ['Inbox', 29.22],
    ])('the estimate for %s is at least its width of %d px and the gap of 3 px, and less than 1 em more', (label, width) => {
      const [em] = render({ items: [item(label)] }).em('--_label');
      expect(em * 11).toBeGreaterThanOrEqual(width + 3);
      if (em > 4) expect(em - (width + 3) / 11).toBeLessThan(1);
    });

    it('is never under 44 px, so every column stays a full touch target', () => {
      const { em } = render({ items: [item('Ja'), item('Mehr'), item('')] });
      expect(em('--_label')).toEqual([4, 4, 4]);
      expect(em('--_word')).toEqual([4, 4, 4]);
    });

    it('stands in attributes only: the text and the name of a link stay its own label', () => {
      const { el } = render({ items, showMore: true, moreLabel: 'Mehr' });
      expect([...el.querySelectorAll('.lc-bottom-nav__label')].map((label) => label.textContent)).toEqual(['Übersicht', 'Aufgaben', 'Projekte', 'Rechnungen', 'Mehr']);
      const links = [...el.querySelectorAll('.lc-bottom-nav__item')];
      expect(links.map((link) => computedName(el, link))).toEqual(['Übersicht', 'Aufgaben', 'Projekte', 'Rechnungen', 'Mehr']);
    });

    it('comes from the template, so the prerendered bar has its final height', () => {
      // The numbers are there after the first render, before any browser callback runs.
      const source = readFileSync(resolve(__dirname, 'bottom-nav.component.ts'), 'utf-8');
      expect(source).not.toMatch(/afterNextRender|afterRender|ResizeObserver|getBoundingClientRect|isPlatformBrowser/);
    });
  });
});
