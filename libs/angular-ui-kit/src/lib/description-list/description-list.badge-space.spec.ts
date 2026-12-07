import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { compile } from 'sass';
import { join } from 'path';
import { DescriptionListComponent, type DescriptionListItem } from './description-list.component';
import { computedName } from '../../testing/axe-jsdom';

/**
 * 3.54 (request 075, review F-1, design D-7): the 6 px between a value and its
 * badge are a collapsible space, generated in an empty `span.lc-dl__badge-space`
 * right before the badge, no longer the badge's `margin-inline-start` (3.36).
 * A space hangs at the end of the value's line, so a badge that wraps onto its
 * own line starts flush with the value's lines (stacked LTR, rows RTL). One
 * space per badge after a value, in both badge sites and every value kind;
 * none where the badge stands alone.
 */
describe('DescriptionListComponent — badge space (3.54, request 075, F-1)', () => {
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
  const dds = () => [...root.querySelectorAll('dd')] as HTMLElement[];
  const spaces = (el: ParentNode) => [...el.querySelectorAll('.lc-dl__badge-space')] as HTMLElement[];
  const afterValueBadges = (el: ParentNode) => [...el.querySelectorAll('lc-badge.lc-dl__badge--after-value')] as HTMLElement[];

  const FASSUNG: DescriptionListItem = { term: 'Fassung', value: '1', badge: 'Freigegeben', badgeVariant: 'success' };
  const KINDS = [
    ['plain', {}, 'span.lc-dl__badge-value'],
    ['time', { datetime: '2026-10-31T06:00:00+01:00' }, 'time'],
    ['link', { href: '#fassung' }, 'a.lc-dl__link'],
    ['external link', { href: 'https://example.com/fassung', external: true }, 'a.lc-dl__link'],
  ] as const;
  const SITES = [
    ['badge site', {}],
    ['icon row', { icon: 'clock' }],
  ] as const;
  const CASES = SITES.flatMap(([site, siteFields]) =>
    KINDS.map(([kind, fields, value]) => [`${site} · ${kind}`, { ...siteFields, ...fields } as Partial<DescriptionListItem>, value] as const),
  );

  describe('one empty space between a value and its badge', () => {
    it.each(CASES)('%s: value, space, badge are siblings in that order', (_name, fields, valueSelector) => {
      render([{ ...FASSUNG, ...fields }]);
      const dd = dds()[0];
      expect(spaces(dd)).toHaveLength(1);
      const [space] = spaces(dd);
      // Empty: no child node and no attribute but its class, so textContent and names keep their single spaces.
      expect(space.outerHTML).toBe('<span class="lc-dl__badge-space"></span>');
      expect(space.childNodes).toHaveLength(0);
      expect(space.previousElementSibling?.matches(valueSelector)).toBe(true);
      expect(space.nextElementSibling?.matches('lc-badge.lc-dl__badge.lc-dl__badge--after-value')).toBe(true);
      // Outside the value: a link's ring and underline don't grow.
      expect(space.closest('a, time, .lc-dl__badge-value')).toBeNull();
      expect(dd.textContent?.replace(/\s+/g, ' ').trim()).toMatch(/^1 .*Freigegeben$/);
    });

    it.each(SITES)('%s: no value, or the value is the badge word: the badge stands alone, no space', (_site, siteFields) => {
      render([
        { ...FASSUNG, ...siteFields, value: '' },
        { ...FASSUNG, ...siteFields, term: 'Gleich', value: 'Freigegeben' },
        { ...FASSUNG, ...siteFields, term: 'Gleich, andere Schreibung', value: ' freigegeben ' },
      ]);
      expect(root.querySelectorAll('lc-badge')).toHaveLength(3);
      expect(afterValueBadges(root)).toHaveLength(0);
      expect(spaces(root)).toHaveLength(0);
    });

    it.each([
      ['rows · md', {}],
      ['stacked · md', { layout: 'stacked' }],
      ['rows · sm', { size: 'sm' }],
      ['stacked · sm', { layout: 'stacked', size: 'sm' }],
      ['clickable rows', { clickable: true }],
      ['leaders', { leaders: true }],
    ])('%s: one space per badge after a value, none in other items', (_name, inputs) => {
      render(
        [
          { term: 'Plain', value: 'Wert' },
          { term: 'Link', value: 'Monatsstand', href: '#m' },
          { term: 'Icon', value: '6,7 %', icon: 'arrow-up' },
          { term: 'Tone', value: 'Offen', statusTone: 'open' },
          { term: 'Summe', value: '3 €', total: true, values: [{ term: 'Plan', value: '4 €' }] },
          { term: 'Badge only', value: '', badge: 'Entwurf' },
          { ...FASSUNG, badgeIcon: 'rosette-discount-check' },
          { ...FASSUNG, term: 'Link badge', href: '#f', valueSuffix: 'offen' },
          { ...FASSUNG, term: 'Icon badge', icon: 'clock', datetime: '2026-10-31' },
          { ...FASSUNG, term: 'Icon badge only', icon: 'clock', value: '' },
        ],
        inputs,
      );
      const badges = afterValueBadges(root);
      expect(badges).toHaveLength(3);
      expect(spaces(root)).toHaveLength(3);
      expect(spaces(root).map((s) => s.nextElementSibling)).toEqual(badges);
      expect(dds().map((dd) => spaces(dd).length)).toEqual([0, 0, 0, 0, 0, 0, 1, 1, 1, 0]);
    });

    it('the clickable row keeps its name „term value badge“', () => {
      render([FASSUNG], { clickable: true });
      expect(computedName(root, root.querySelector('.lc-dl__action') as HTMLElement)).toBe('Fassung 1 Freigegeben');
    });
  });

  describe('unchanged without a value before the badge', () => {
    it('a badge-only item renders the 3.53 dd, comment anchors included', () => {
      render([{ term: 'Zustand', value: 'Geladen', badge: 'Geladen', badgeVariant: 'success' }]);
      expect(dds()[0].outerHTML.replace(/\s_ng(?:content|host)-[\w-]+(?:="")?/g, '')).toBe(
        '<dd class="lc-dl__value lc-dl__value--default"><!--container--><!--container--><!--container--><!--container--><lc-badge class="lc-dl__badge"><span class="lc-badge lc-badge--rounded lc-badge--sm lc-badge--success"><!--container--><span class="lc-badge__label">Geladen</span></span></lc-badge><!--container--><!--container--><!--container--><!--container--><!--container--><!--container--><!--container--></dd>',
      );
    });
  });

  describe('D-7: the rule (SCSS)', () => {
    const css = compile(join(__dirname, 'description-list.component.scss')).css;

    it('a 0 px space with 6 px word spacing before the badge; the badge has no inline margin', () => {
      expect(css).toMatch(/\n\.lc-dl__badge-space::before \{\s*content: " ";\s*font-size: 0;\s*word-spacing: var\(--spacing-1-5\);\s*\}/);
      expect(css.match(/lc-dl__badge-space/g)).toHaveLength(1);
      // The 3.36 margin rule is gone (the class stays on the host, as a hook).
      expect(css).not.toMatch(/lc-dl__badge--after-value/);
      expect(css).not.toMatch(/lc-dl__badge[^{]*\{[^}]*margin-inline/);
      // In the badge section: after the badge's block margins, before the icon badge rule.
      const at = css.indexOf('\n.lc-dl__badge-space::before {');
      expect(at).toBeGreaterThan(css.indexOf('\n.lc-dl--sm lc-badge.lc-dl__badge {'));
      expect(at).toBeLessThan(css.indexOf('\n.lc-dl__badge--icon {'));
    });
  });
});
