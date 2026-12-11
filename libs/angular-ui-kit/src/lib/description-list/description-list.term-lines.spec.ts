import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { compile } from 'sass';
import { readFileSync } from 'fs';
import { join } from 'path';
import { DescriptionListComponent, type DescriptionListItem } from './description-list.component';
import { audit, computedName, violations } from '../../testing/axe-jsdom';
import { tokenContrast } from '../../testing/theme-tokens';

/**
 * 3.60 (request 083, finance-intelligence datenlandkarte-build row 1,
 * AC-18 … AC-20, D-10): `termLines` render muted lines inside the `dt`, after
 * the term; items without them keep their DOM apart from the `@for` anchor.
 * The geometry (value on the term's first line, wrapping, no overflow) is
 * measured on the story *Term Lines*.
 */
describe('DescriptionListComponent — termLines (3.60, request 083)', () => {
  let fixture: ComponentFixture<DescriptionListComponent>;

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [DescriptionListComponent],
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
    }),
  );
  afterEach(() => fixture?.destroy());

  const render = (items: DescriptionListItem[], inputs: Record<string, unknown> = {}): HTMLElement => {
    fixture = TestBed.createComponent(DescriptionListComponent);
    fixture.componentRef.setInput('items', items);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };
  const strip = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/\s_ng(?:content|host)-[\w-]+=""/g, '');

  const SOURCE: DescriptionListItem = {
    term: 'Kontoauszug Sparkasse',
    termLines: ['Primärquelle für Umsätze', 'seit 01.03.2026'],
    value: '12.03.2026, 08:15',
    datetime: '2026-03-12T08:15:00+01:00',
  };

  it('renders each line as a span inside the dt, after the term, a space before each', () => {
    const el = render([SOURCE]);
    const dt = el.querySelector('dt') as HTMLElement;
    const lines = [...dt.querySelectorAll('.lc-dl__term-line')];
    expect(lines.map((l) => [l.tagName, l.textContent])).toEqual([
      ['SPAN', 'Primärquelle für Umsätze'],
      ['SPAN', 'seit 01.03.2026'],
    ]);
    expect(dt.textContent).toBe('Kontoauszug Sparkasse Primärquelle für Umsätze seit 01.03.2026');
  });

  it('reading order is term, lines, value; the dd and <time datetime> are intact (AC-19)', () => {
    const el = render([SOURCE]);
    const row = el.querySelector('.lc-dl__row') as HTMLElement;
    expect(row.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Kontoauszug Sparkasse Primärquelle für Umsätze seit 01.03.2026 12.03.2026, 08:15',
    );
    const time = el.querySelector('dd time') as HTMLElement;
    expect(time.getAttribute('datetime')).toBe('2026-03-12T08:15:00+01:00');
    expect(el.querySelector('dd .lc-dl__term-line')).toBeNull();
  });

  it('items without termLines, or with an empty array, render as 3.59 (comments aside: one @for anchor per dt)', () => {
    const items: DescriptionListItem[] = [
      { term: 'Betrag', value: '1.234,56 €' },
      { term: 'Status', value: 'aktiv', badge: 'aktiv', badgeVariant: 'success' },
      { term: 'Summe', value: '1.244,46 €', total: true },
    ];
    const before = strip(render(items, { totalAriaLabel: 'Summe' }).innerHTML);
    fixture.destroy();
    const empty = strip(render(items.map((i) => ({ ...i, termLines: [] })), { totalAriaLabel: 'Summe' }).innerHTML);
    expect(empty).toBe(before);
    expect(before).not.toContain('lc-dl__term-line');
    // The 3.59 dt markup: only the term text (and the total's sr-only prefix).
    const dts = [...(fixture.nativeElement as HTMLElement).querySelectorAll('dt')].map((d) => strip(d.innerHTML));
    expect(dts).toEqual(['Betrag', 'Status', '<span class="lc-dl__sr-only">Summe,</span> Summe']);
  });

  it.each([
    ['rows', 'md'],
    ['rows', 'sm'],
    ['stacked', 'md'],
    ['stacked', 'sm'],
  ])('%s / %s: one to three lines render', (layout, size) => {
    const el = render(
      [
        { term: 'A', termLines: ['eins'], value: '1' },
        { term: 'B', termLines: ['eins', 'zwei'], value: '2' },
        { term: 'C', termLines: ['eins', 'zwei', 'drei'], value: '3' },
      ],
      { layout, size },
    );
    expect([...el.querySelectorAll('dt')].map((d) => d.querySelectorAll('.lc-dl__term-line').length)).toEqual([1, 2, 3]);
  });

  it('a clickable row is named by term, lines and value; leaders and total still render (AC-20)', () => {
    const el = render(
      [
        SOURCE,
        { term: 'Gesamt', termLines: ['alle Quellen'], value: '3', total: true },
      ],
      { clickable: true, leaders: true, totalAriaLabel: 'Summe' },
    );
    const buttons = [...el.querySelectorAll<HTMLElement>('button.lc-dl__action')];
    expect(buttons).toHaveLength(2);
    expect(computedName(el, buttons[0])).toBe('Kontoauszug Sparkasse Primärquelle für Umsätze seit 01.03.2026 12.03.2026, 08:15');
    expect(el.querySelectorAll('.lc-dl__leader')).toHaveLength(2);
    expect(el.querySelector('.lc-dl__row--total dt .lc-dl__term-line')?.textContent).toBe('alle Quellen');
  });

  it('axe passes (rows, clickable, leaders)', async () => {
    const el = render([SOURCE, { term: 'Anteil', termLines: ['Sekundärquelle'], value: '12 %' }], { clickable: true, leaders: true });
    document.body.appendChild(el);
    expect(violations(await audit(el))).toEqual([]);
    el.remove();
  });

  it('CSS: block lines, 12/16 at 400, 2 px above, tertiary ink (before the icon rules)', () => {
    const css = '\n' + compile(join(__dirname, 'description-list.component.scss'), { loadPaths: [join(__dirname, '../../styles')] }).css;
    const start = css.indexOf('\n.lc-dl__term .lc-dl__term-line {');
    expect(start).toBeGreaterThan(-1);
    expect(css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim().replace(/\s+/g, ' ')).toBe(
      'display: block; margin-top: var(--spacing-0-5); font-size: var(--font-size-xs); line-height: 1rem; font-weight: var(--font-weight-normal); color: var(--color-text-tertiary);',
    );
    expect(start).toBeLessThan(css.indexOf('\n.lc-dl__icon-row {'));
  });

  it.each([
    ['light', '--color-surface', 5.8],
    ['light', '--color-surface-hover', 5.3],
    ['dark', '--color-background', 7.3],
    ['dark', '--color-surface-raised', 5.5],
  ] as const)('the tertiary ink keeps 4.5:1 or more (%s on %s ≥ %s)', (theme, bg, min) => {
    expect(tokenContrast(theme, '--color-text-tertiary', bg)).toBeGreaterThanOrEqual(min);
  });

  it('JSDoc documents termLines with @default', () => {
    const ts = readFileSync(join(__dirname, 'description-list.component.ts'), 'utf8');
    const at = ts.indexOf('termLines?: readonly string[];');
    const doc = ts.slice(ts.lastIndexOf('/**', at), at).replace(/\s*\n\s*\*\s?/g, ' ');
    expect(doc).toContain('The value stays on the term\'s first line');
    expect(doc).toContain('@default undefined');
  });
});
