import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { compile } from 'sass';
import { join } from 'path';
import { DescriptionListComponent, type DescriptionListItem } from './description-list.component';
import { audit, computedName, violations } from '../../testing/axe-jsdom';

/**
 * 3.53: value lines on a `total` item and `statusTone`. Items without
 * them keep their DOM (the plain, href, datetime and suffix dds with their
 * comment anchors: description-list.icon.spec pins those).
 */
describe('DescriptionListComponent — value lines and status tone (3.53)', () => {
  let fixture: ComponentFixture<DescriptionListComponent>;
  let root: HTMLElement;

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [DescriptionListComponent],
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
    }),
  );
  afterEach(() => fixture?.destroy());

  const render = (items: DescriptionListItem[], inputs: Record<string, unknown> = {}) => {
    fixture = TestBed.createComponent(DescriptionListComponent);
    fixture.componentRef.setInput('items', items);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    root = fixture.nativeElement as HTMLElement;
    return root;
  };
  const dds = () => Array.from(root.querySelectorAll<HTMLElement>('dd'));
  const html = (el: HTMLElement, comments = true) => {
    const out = el.outerHTML.replace(/\s_ng(?:content|host)-[\w-]+=""/g, '');
    return comments ? out : out.replace(/<!--[\s\S]*?-->/g, '');
  };
  const css = compile(join(__dirname, 'description-list.component.scss')).css;
  const ruleBody = (selector: string, last = false) => {
    const start = last ? css.lastIndexOf(`\n${selector} {`) : css.indexOf(`\n${selector} {`);
    expect([selector, start > -1]).toEqual([selector, true]);
    return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim().replace(/\s+/g, ' ');
  };

  const PLAN_IST = [
    { term: 'Plan', value: '395.000,00 €' },
    { term: 'Ist', value: '302.500,00 €' },
  ];
  const total = (extra: Partial<DescriptionListItem> = {}): DescriptionListItem => ({
    term: 'Werte je Monat',
    value: '395.000,00 € Plan, 302.500,00 € Ist',
    total: true,
    ...extra,
  });

  describe('value lines', () => {
    it('one block per line, each with its term and value, a space between them; the value is not shown', () => {
      render([total({ values: PLAN_IST })], { totalAriaLabel: 'Summe' });
      const dd = dds()[0];
      const lines = [...dd.querySelectorAll('.lc-dl__line')];
      expect(lines.map((l) => [l.querySelector('.lc-dl__line-term')?.textContent, l.querySelector('.lc-dl__line-value')?.textContent])).toEqual([
        ['Plan', '395.000,00 €'],
        ['Ist', '302.500,00 €'],
      ]);
      expect(dd.textContent).toBe('Plan 395.000,00 € Ist 302.500,00 €');
      // jsdom lists a `[class]` binding's classes sorted.
      expect(dd.className).toBe('lc-dl__value lc-dl__value--lines lc-dl__value--strong');
    });

    it('read once: the prefix, the term, then the lines', () => {
      render([total({ values: PLAN_IST })], { totalAriaLabel: 'Summe' });
      const row = root.querySelector('.lc-dl__row') as HTMLElement;
      expect(row.textContent?.replace(/\s+/g, ' ').trim()).toBe('Summe, Werte je Monat Plan 395.000,00 € Ist 302.500,00 €');
      expect(root.querySelectorAll('.lc-dl__sr-only')).toHaveLength(1);
    });

    it('ignored without total; empty values render the plain total', () => {
      render([{ term: 'A', value: 'Wert', values: PLAN_IST }, total({ values: [] }), total()]);
      expect(root.querySelector('.lc-dl__line')).toBeNull();
      expect(dds()[0].textContent).toBe('Wert');
      expect(html(dds()[1])).toBe(html(dds()[2]));
    });

    it('a total with only value keeps its DOM, comment anchors included', () => {
      render([total()]);
      expect(html(dds()[0])).toBe(
        `<dd class="lc-dl__value lc-dl__value--strong">${'<!--container-->'.repeat(3)}395.000,00 € Plan, 302.500,00 € Ist${'<!--container-->'.repeat(3)}</dd>`,
      );
    });

    it('a clickable total row is named by its term and the lines', () => {
      render([total({ values: PLAN_IST })], { clickable: true });
      const button = root.querySelector('.lc-dl__action') as HTMLElement;
      expect(computedName(root, button)).toBe('Werte je Monat Plan 395.000,00 € Ist 302.500,00 €');
    });

    it('rules: a block line that breaks only between a nowrap term and value; a small muted term', () => {
      expect(ruleBody('.lc-dl__row--total .lc-dl__line')).toBe('display: block; white-space: normal;');
      expect(ruleBody('.lc-dl__row--total .lc-dl__line-term')).toBe(
        'font-size: var(--lc-font-size-xs); font-weight: var(--lc-font-weight-normal); color: var(--lc-ink-2); white-space: nowrap;',
      );
      expect(ruleBody('.lc-dl__row--total .lc-dl__line-value')).toBe('white-space: nowrap;');
      // rows: the widest line is the value's basis (at (0,4,0), before the separator and the narrow rows).
      expect(ruleBody('.lc-dl--rows > .lc-dl__row > .lc-dl__value.lc-dl__value--lines')).toBe('flex-basis: max-content;');
      expect(css.indexOf('\n.lc-dl--rows > .lc-dl__row > .lc-dl__value.lc-dl__value--lines {')).toBeLessThan(css.indexOf('\n.lc-dl__sep {'));
    });
  });

  describe('status tone', () => {
    const tones = ['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'pending'] as const;

    it.each(tones)('%s: a decorative 8 px dot before the value in the icon row; the read text is the value', (tone) => {
      render([{ term: 'Status', value: 'Freigegeben', statusTone: tone }]);
      const dd = dds()[0];
      const row = dd.querySelector('.lc-dl__icon-row') as HTMLElement;
      expect(row.className.split(' ').sort()).toEqual(['lc-dl__icon-row', `lc-dl__icon-row--${tone}`]);
      const dot = row.firstElementChild as HTMLElement;
      expect(dot.tagName).toBe('LC-STATUS-DOT');
      expect(dot.classList).toContain('lc-dl__icon-dot');
      const inner = dot.querySelector('.lc-status-dot') as HTMLElement;
      expect(inner.className).toContain(`lc-status-dot--${tone}`);
      expect(inner.className).toContain('lc-status-dot--md');
      expect(inner.getAttribute('aria-hidden')).toBe('true');
      expect(dd.textContent).toBe('Freigegeben');
      expect(dd.className).toBe('lc-dl__value lc-dl__value--default lc-dl__value--icon');
    });

    it('badge wins, total wins, and it replaces an icon', () => {
      render([
        { term: 'Fassung', value: '1', statusTone: 'success', badge: 'Freigegeben' },
        { term: 'Summe', value: '10', statusTone: 'success', total: true },
        { term: 'Mit Icon', value: 'Läuft', statusTone: 'primary', icon: 'arrow-up' },
      ]);
      const [badge, sum, icon] = dds();
      expect(badge.querySelector('lc-status-dot')).toBeNull();
      expect(badge.querySelector('lc-badge')).not.toBeNull();
      expect(sum.querySelector('lc-status-dot')).toBeNull();
      expect(sum.textContent).toBe('10');
      expect(icon.querySelector('lc-status-dot')).not.toBeNull();
      expect(icon.querySelector('lc-icon.lc-dl__icon')).toBeNull();
    });

    it('a link keeps its element, a suffix shows once inside the row', () => {
      render([
        { term: 'Import', value: 'Läuft', statusTone: 'primary', href: '#import' },
        { term: 'Umsetzung', value: 'Blockiert', statusTone: 'danger', valueSuffix: 'seit 12.11.' },
      ]);
      const [link, suffix] = dds();
      expect(link.querySelector('.lc-dl__icon-text > a.lc-dl__link')?.textContent).toBe('Läuft');
      expect(suffix.querySelectorAll('.lc-dl__value-suffix')).toHaveLength(1);
      expect(suffix.querySelector('.lc-dl__icon-text .lc-dl__value-suffix')?.textContent).toBe('seit 12.11.');
      expect(suffix.textContent).toBe('Blockiert seit 12.11.');
    });

    it('a clickable row is named by term and value (no tone word)', () => {
      render([{ term: 'Prüfung', value: 'In Prüfung', statusTone: 'warning' }], { clickable: true });
      expect(computedName(root, root.querySelector('.lc-dl__action') as HTMLElement)).toBe('Prüfung In Prüfung');
    });

    it('axe: no violations with tones, lines and a clickable list', async () => {
      render(
        [
          { term: 'Freigabe', value: 'Freigegeben', statusTone: 'success' },
          { term: 'Import', value: 'Läuft', statusTone: 'primary', href: '#import' },
          total({ values: PLAN_IST }),
        ],
        { totalAriaLabel: 'Summe' },
      );
      expect(violations(await audit(root))).toEqual([]);
    });

    it('rules: weight 600 in the tone inks; the dot 8 px before line 1 (stacked: 4 px + the row gap)', () => {
      expect(css).toMatch(
        /\n\.lc-dl__icon-row--neutral \{\s*color: var\(--lc-ink-3\);\s*font-weight: var\(--lc-font-weight-semibold\);\s*\}/,
      );
      expect(
        // The last rule per tone: the weight rule shares the selector list.
        tones.map((t) => [t, ruleBody(`.lc-dl__icon-row--${t}`, true)]),
      ).toEqual([
        ['neutral', 'color: var(--lc-ink-3); font-weight: var(--lc-font-weight-semibold);'],
        ['primary', 'color: var(--lc-mark); font-weight: var(--lc-font-weight-semibold);'],
        ['success', 'color: var(--lc-tone-success); font-weight: var(--lc-font-weight-semibold);'],
        ['warning', 'color: var(--lc-tone-warning); font-weight: var(--lc-font-weight-semibold);'],
        ['danger', 'color: var(--lc-tone-danger); font-weight: var(--lc-font-weight-semibold);'],
        ['info', 'color: var(--lc-tone-info); font-weight: var(--lc-font-weight-semibold);'],
        ['pending', 'color: var(--lc-tone-pending); font-weight: var(--lc-font-weight-semibold);'],
      ]);
      expect(ruleBody('lc-status-dot.lc-dl__icon-dot')).toBe('flex-shrink: 0; height: 1lh; margin-inline-end: var(--lc-space-2); vertical-align: top;');
      expect(ruleBody('.lc-dl--stacked lc-status-dot.lc-dl__icon-dot')).toBe('align-self: flex-start; margin-inline-end: var(--lc-space-1);');
      // The colour rules sit before the icon rules (no colour between the icon row and the separator).
      expect(css.indexOf('\n.lc-dl__icon-row--pending {')).toBeLessThan(css.indexOf('\n.lc-dl__icon-row {'));
      expect(css.indexOf('\nlc-status-dot.lc-dl__icon-dot {')).toBeLessThan(css.indexOf('\n.lc-dl__sep {'));
    });
  });
});
