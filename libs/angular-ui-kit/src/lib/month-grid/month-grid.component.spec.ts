import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import {
  DEFAULT_MONTH_GRID_LABELS,
  MonthGridComponent,
  type MonthGridClick,
  type MonthGridMonth,
  type MonthGridStateLabels,
} from './month-grid.component';
import { audit, computedName, installFakeCanvas, violations } from '../../testing/axe-jsdom';

/**
 * 3.61 (request 085, ST-2, AC-28 to AC-30): the twelve months of a year as
 * buttons with a state shape and word. jsdom has no layout: the 44 px cells,
 * the columns per width and the contrasts are measured in the stories.
 */
const GERMAN: MonthGridStateLabels = { covered: 'vorhanden', missing: 'fehlt', before: 'vor dem ersten Auszug' };
const YEAR: MonthGridMonth[] = [
  { state: 'before' },
  { state: 'missing' },
  { state: 'covered', label: '2 Auszüge' },
  ...Array.from({ length: 8 }, (): MonthGridMonth => ({ state: 'covered' })),
  { state: 'neutral' },
];

describe('MonthGridComponent (3.61, request 085)', () => {
  let fixture: ComponentFixture<MonthGridComponent>;
  let wrapper: HTMLElement | undefined;
  const host = () => fixture.nativeElement as HTMLElement;
  const cells = () => Array.from(host().querySelectorAll<HTMLButtonElement>('button.lc-month-grid__cell'));

  beforeEach(() => TestBed.configureTestingModule({ imports: [MonthGridComponent] }));
  afterEach(() => {
    fixture?.destroy();
    wrapper?.remove();
    wrapper = undefined;
  });

  /** Renders inside an optional wrapper with attributes (lang, dir), attached before the first change detection. */
  const render = (inputs: Record<string, unknown>, attrs: Record<string, string> = {}) => {
    fixture = TestBed.createComponent(MonthGridComponent);
    wrapper = document.createElement('div');
    for (const [name, value] of Object.entries(attrs)) wrapper.setAttribute(name, value);
    wrapper.appendChild(host());
    document.body.appendChild(wrapper);
    fixture.componentRef.setInput('year', 2026);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  const key = (target: HTMLElement, k: string) => {
    const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };
  const nameOf = (el: Element) => computedName(host(), el);
  const focused = () => cells().indexOf(document.activeElement as HTMLButtonElement);

  describe('AC-28: twelve buttons in a named group', () => {
    it('group › ol › 12 li › button type=button, the group named by the year by default', () => {
      render({ months: YEAR });
      const group = host().querySelector('[role=group]') as HTMLElement;
      expect(group.getAttribute('aria-label')).toBe('2026');
      expect(group.querySelector(':scope > ol.lc-month-grid__list')).not.toBeNull();
      expect(host().querySelectorAll('ol > li > button[type=button]')).toHaveLength(12);
      expect(host().classList).toContain('lc-month-grid');
    });

    it('ariaLabel names the group', () => {
      render({ months: YEAR, ariaLabel: 'Kontoauszüge 2026' });
      expect(host().querySelector('[role=group]')?.getAttribute('aria-label')).toBe('Kontoauszüge 2026');
    });

    it('state classes on the cell and the mark; the label under the month', () => {
      render({ months: YEAR });
      expect(cells().slice(0, 4).map((c) => c.className.match(/--(\w+)/)?.[1])).toEqual(['before', 'missing', 'covered', 'covered']);
      expect(cells()[11].classList).toContain('lc-month-grid__cell--neutral');
      expect(cells()[1].querySelector('.lc-month-grid__mark')?.classList).toContain('lc-month-grid__mark--missing');
      expect(cells()[1].querySelector('.lc-month-grid__mark')?.getAttribute('aria-hidden')).toBe('true');
      expect(cells()[2].querySelector('.lc-month-grid__label')?.textContent).toBe(', 2 Auszüge');
      expect(cells()[1].querySelector('.lc-month-grid__label')).toBeNull();
    });
  });

  describe('AC-29: the name says the state in words and contains the visible text', () => {
    it('English defaults: „Feb 2026, missing“, „Mar 2026, covered, 2 Auszüge“, „Dec 2026“', () => {
      render({ months: YEAR });
      expect(nameOf(cells()[0])).toBe('Jan 2026, not tracked yet');
      expect(nameOf(cells()[1])).toBe('Feb 2026, missing');
      expect(nameOf(cells()[2])).toBe('Mar 2026, covered, 2 Auszüge');
      expect(nameOf(cells()[11])).toBe('Dec 2026');
      expect(DEFAULT_MONTH_GRID_LABELS).toEqual({ covered: 'covered', missing: 'missing', before: 'not tracked yet' });
    });

    it('German: „März 2026, vorhanden, 2 Auszüge“ from locale and stateLabels; the visible month starts the name', () => {
      render({ months: YEAR, stateLabels: GERMAN, locale: 'de' });
      expect(nameOf(cells()[1])).toBe('Feb. 2026, fehlt');
      expect(nameOf(cells()[2])).toBe('März 2026, vorhanden, 2 Auszüge');
      expect(nameOf(cells()[0])).toBe('Jan. 2026, vor dem ersten Auszug');
      for (const cell of cells()) {
        expect(nameOf(cell).startsWith(cell.querySelector('.lc-month-grid__month')?.textContent ?? '?')).toBe(true);
      }
    });

    it('a blank or missing word keeps the English word', () => {
      render({ months: YEAR, stateLabels: { missing: '  ', covered: 'vorhanden' } });
      expect(nameOf(cells()[1])).toBe('Feb 2026, missing');
      expect(nameOf(cells()[3])).toBe('Apr 2026, vorhanden');
    });

    it('the legend lists the three marks with their words; legend=false removes it', () => {
      render({ months: YEAR, stateLabels: GERMAN });
      const items = Array.from(host().querySelectorAll('.lc-month-grid__legend > li'));
      expect(items.map((li) => li.textContent?.trim())).toEqual(['vorhanden', 'fehlt', 'vor dem ersten Auszug']);
      expect(items.map((li) => li.querySelector('.lc-month-grid__mark')?.className)).toEqual([
        'lc-month-grid__mark lc-month-grid__mark--covered',
        'lc-month-grid__mark lc-month-grid__mark--missing',
        'lc-month-grid__mark lc-month-grid__mark--before',
      ]);
      fixture.componentRef.setInput('legend', false);
      fixture.detectChanges();
      expect(host().querySelector('.lc-month-grid__legend')).toBeNull();
    });

    it('axe: group of named buttons, no violations', async () => {
      const restore = installFakeCanvas();
      try {
        render({ months: YEAR, stateLabels: GERMAN, locale: 'de', ariaLabel: 'Kontoauszüge 2026' });
        expect(violations(await audit(host()))).toEqual([]);
      } finally {
        restore();
      }
    });
  });

  describe('AC-30: short months, locale, click, keyboard', () => {
    it('no or short months and unknown states render neutral without throwing', () => {
      render({});
      expect(cells()).toHaveLength(12);
      expect(cells().every((c) => c.classList.contains('lc-month-grid__cell--neutral'))).toBe(true);
      fixture.componentRef.setInput('months', [{ state: 'covered' }, { state: 'bogus' }, null]);
      fixture.detectChanges();
      expect(cells().map((c) => c.className.match(/--(\w+)/)?.[1]).slice(0, 4)).toEqual(['covered', 'neutral', 'neutral', 'neutral']);
      expect(nameOf(cells()[5])).toBe('Jun 2026');
    });

    it('month names follow locale; empty locale uses the closest lang; an invalid locale falls back to English', () => {
      render({ months: YEAR }, { lang: 'de' });
      expect(cells().map((c) => c.querySelector('.lc-month-grid__month')?.textContent)).toEqual([
        'Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.',
      ]);
      fixture.componentRef.setInput('locale', 'en');
      fixture.detectChanges();
      expect(cells()[2].querySelector('.lc-month-grid__month')?.textContent).toBe('Mar');
      fixture.componentRef.setInput('locale', 'not a locale!');
      fixture.detectChanges();
      expect(cells()[2].querySelector('.lc-month-grid__month')?.textContent).toBe('Mar');
    });

    it('085 N-3: stand-alone names outside German (ru nominative, cs/ja words, not bare numbers); German de-AT keeps its format form', () => {
      const names = (locale: string) => {
        fixture.componentRef.setInput('locale', locale);
        fixture.detectChanges();
        return cells().map((c) => c.querySelector('.lc-month-grid__month')?.textContent ?? '');
      };
      render({ months: YEAR });
      expect(names('ru')[2]).toBe('март'); // format form: „мар.“ (genitive)
      expect(names('ca')[2]).toBe('març'); // format form: „de març“
      const czech = names('cs');
      expect(czech[0]).toBe('led'); // format form: „1“
      expect(czech.every((n) => !/^\d+$/.test(n))).toBe(true);
      expect(names('ja')[2]).toBe('3月'); // format form: „3“
      expect(names('de-AT').slice(0, 3)).toEqual(['Jän.', 'Feb.', 'März']);
      expect(names('de-CH')[8]).toBe('Sept.');
      expect(new Set(names('fi')).size).toBe(12);
    });

    it('monthClick emits month 1–12, the year and the state; the clicked month takes the Tab stop', () => {
      render({ months: YEAR });
      const clicks: MonthGridClick[] = [];
      fixture.componentInstance.monthClick.subscribe((c) => clicks.push(c));
      cells()[1].click();
      cells()[11].click();
      fixture.detectChanges();
      expect(clicks).toEqual([
        { month: 2, year: 2026, state: 'missing' },
        { month: 12, year: 2026, state: 'neutral' },
      ]);
      expect(cells().map((c) => c.getAttribute('tabindex')).filter((t) => t === '0')).toHaveLength(1);
      expect(cells()[11].getAttribute('tabindex')).toBe('0');
    });

    it('one Tab stop, January first; Left/Right by one, Home/End, no wrap past the ends', () => {
      render({ months: YEAR });
      expect(cells().map((c) => c.getAttribute('tabindex'))).toEqual(['0', ...Array(11).fill('-1')]);
      cells()[0].focus();
      expect(key(cells()[0], 'ArrowLeft').defaultPrevented).toBe(true);
      expect(focused()).toBe(0);
      key(cells()[0], 'ArrowRight');
      expect(focused()).toBe(1);
      expect(cells()[1].getAttribute('tabindex')).toBe('0');
      expect(cells()[0].getAttribute('tabindex')).toBe('-1');
      key(cells()[1], 'End');
      expect(focused()).toBe(11);
      key(cells()[11], 'ArrowRight');
      expect(focused()).toBe(11);
      key(cells()[11], 'Home');
      expect(focused()).toBe(0);
      expect(key(cells()[0], 'a').defaultPrevented).toBe(false);
    });

    it('Up/Down move by the rendered column count (3 by default, 6 when the grid has 6), not past the ends', () => {
      render({ months: YEAR });
      cells()[4].focus();
      key(cells()[4], 'ArrowDown');
      expect(focused()).toBe(7);
      key(cells()[7], 'ArrowUp');
      expect(focused()).toBe(4);
      (host().querySelector('.lc-month-grid__list') as HTMLElement).style.gridTemplateColumns = '50px 50px 50px 50px 50px 50px';
      key(cells()[4], 'ArrowDown');
      expect(focused()).toBe(10);
      key(cells()[10], 'ArrowDown');
      expect(focused()).toBe(10);
      key(cells()[10], 'ArrowUp');
      expect(focused()).toBe(4);
      key(cells()[4], 'ArrowUp');
      expect(focused()).toBe(4);
    });

    it('right-to-left mirrors Left and Right', () => {
      render({ months: YEAR }, { dir: 'rtl' });
      cells()[5].focus();
      key(cells()[5], 'ArrowLeft');
      expect(focused()).toBe(6);
      key(cells()[6], 'ArrowRight');
      expect(focused()).toBe(5);
    });

    it('Enter and Space are native button clicks (type=button, no own key handling)', () => {
      render({ months: YEAR });
      expect(key(cells()[0], 'Enter').defaultPrevented).toBe(false);
      expect(key(cells()[0], ' ').defaultPrevented).toBe(false);
    });
  });

  describe('AC-28, AC-29: styles', () => {
    const css = compile(resolve(__dirname, 'month-grid.component.scss')).css;
    const rule = (selector: string) => css.match(new RegExp(`\\n${selector.replace(/[.()[\]-]/g, '\\$&')} \\{([^}]*)\\}`))?.[1] ?? '';

    it('container columns 3 / 6 (30rem) / 12 (60rem); the host is the container', () => {
      expect(css).toMatch(/:host \{\s*display: block;\s*container-type: inline-size;\s*\}/);
      expect(rule('.lc-month-grid__list')).toContain('grid-template-columns: repeat(3, minmax(0, 1fr));');
      expect(css).toMatch(/@container \(min-width: 30rem\) \{\s*\.lc-month-grid__list \{\s*grid-template-columns: repeat\(6, minmax\(0, 1fr\)\);/);
      expect(css).toMatch(/@container \(min-width: 60rem\) \{\s*\.lc-month-grid__list \{\s*grid-template-columns: repeat\(12, minmax\(0, 1fr\)\);/);
    });

    it('cells: at least 44 px, 6/4 padding, border, radius md, surface; hover and focus ring', () => {
      const cell = rule('.lc-month-grid__cell');
      for (const decl of [
        'min-block-size: 44px;',
        'padding: 6px 4px;',
        'border: 1px solid var(--color-border);',
        'border-radius: var(--border-radius-md);',
        'background-color: var(--color-surface);',
      ]) {
        expect(cell).toContain(decl);
      }
      expect(rule('.lc-month-grid__cell:hover')).toMatch(/border-color: var\(--color-field-border\);\s*background-color: var\(--color-surface-hover\);/);
      expect(rule('.lc-month-grid__cell:focus-visible')).toMatch(/outline: 2px solid var\(--color-primary-500\);\s*outline-offset: 2px;/);
    });

    it('state shapes: covered a filled dot, missing a 2 px ring with a dashed cell border, before a 10 × 2 dash', () => {
      expect(rule('.lc-month-grid__mark')).toMatch(/inline-size: 10px;\s*block-size: 10px;/);
      expect(rule('.lc-month-grid__mark--covered')).toContain('background-color: var(--color-text-success);');
      expect(rule('.lc-month-grid__mark--missing')).toContain('border: 2px solid var(--color-text-warning);');
      expect(css).toMatch(/\.lc-month-grid__cell--missing,\s*\.lc-month-grid__cell--missing:hover \{\s*border-style: dashed;\s*border-color: var\(--color-field-border\);/);
      expect(rule('.lc-month-grid__mark--before::before')).toMatch(/block-size: 2px;\s*background-color: var\(--color-field-border\);/);
      expect(css).toMatch(/\.lc-month-grid__cell--before \.lc-month-grid__month,\s*\.lc-month-grid__cell--neutral \.lc-month-grid__month \{\s*color: var\(--color-text-secondary\);/);
    });

    it('forced colours: marks in CanvasText, cell borders ButtonText, focus Highlight; no motion', () => {
      const forced = css.match(/@media \(forced-colors: active\) \{([\s\S]*)\}\s*$/)?.[1] ?? '';
      expect(forced).toMatch(/\.lc-month-grid__mark--covered,\s*\.lc-month-grid__mark--before::before \{\s*forced-color-adjust: none;\s*background-color: CanvasText;/);
      expect(forced).toMatch(/\.lc-month-grid__mark--missing \{\s*border-color: CanvasText;/);
      expect(forced).toMatch(/\.lc-month-grid__cell \{\s*border-color: ButtonText;/);
      expect(forced).toMatch(/\.lc-month-grid__cell:focus-visible \{\s*outline-color: Highlight;/);
      expect(css).not.toMatch(/transition|animation|#[0-9a-f]{3,6}\b/i);
    });
  });
});
