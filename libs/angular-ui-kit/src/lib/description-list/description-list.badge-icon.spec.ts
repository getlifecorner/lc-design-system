import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';
import { compile } from 'sass';
import { join } from 'path';
import { DescriptionListComponent, type DescriptionListItem } from './description-list.component';
import { BadgeComponent } from '../badge/badge.component';
import { IconComponent } from '../icon/icon.component';
import { audit, computedName, installFakeCanvas, violations } from '../../testing/axe-jsdom';

/**
 * 3.54 (request 075, finance-intelligence designsprache-2 row 3, AC-8):
 * `DescriptionListItem.badgeIcon` is the item badge's `icon`, in every branch
 * that renders the badge; the badge gets `lc-dl__badge--icon` (D-6). Ignored
 * without `badge`; items without it keep their DOM.
 */
const SEAL = 'rosette-discount-check';

describe('DescriptionListComponent — badgeIcon (3.54, request 075)', () => {
  let fixture: ComponentFixture<DescriptionListComponent>;
  let root: HTMLElement;
  let restoreCanvas: () => void;

  beforeAll(() => (restoreCanvas = installFakeCanvas()));
  afterAll(() => restoreCanvas());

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
  const dd = () => root.querySelector('dd') as HTMLElement;
  const badge = () => fixture.debugElement.query(By.directive(BadgeComponent));
  const badgeIcons = () => fixture.debugElement.queryAll(By.css('lc-badge lc-icon.lc-badge__icon'));

  const HERKUNFT: DescriptionListItem = {
    term: 'Herkunft',
    value: 'Monatsstand: Oktober 2026 · Fassung 1',
    badge: 'Freigegeben',
    badgeVariant: 'success',
    badgeIcon: SEAL,
  };

  describe('AC-8: the badge draws the icon in every branch that renders it', () => {
    it.each([
      ['badge only (value is the word)', { ...HERKUNFT, value: 'Freigegeben' }, {}, 'sm', false],
      ['value shown before the badge', HERKUNFT, {}, 'sm', true],
      ['with an item icon (icon row)', { ...HERKUNFT, icon: 'clock' }, {}, 'sm', true],
      ['icon row, badge only', { ...HERKUNFT, value: '', icon: 'clock' }, {}, 'sm', false],
      ['sm list: xs badge', HERKUNFT, { size: 'sm' }, 'xs', true],
      ['stacked layout', HERKUNFT, { layout: 'stacked' }, 'sm', true],
      ['clickable rows', HERKUNFT, { clickable: true }, 'sm', true],
    ] as const)('%s', (_kind, item, inputs, size, afterValue) => {
      render([item], inputs);
      const host = badge();
      const instance = host.componentInstance as BadgeComponent;
      expect([instance.icon(), instance.size(), instance.variant()]).toEqual([SEAL, size, 'success']);
      expect(host.nativeElement.classList).toContain('lc-dl__badge--icon');
      expect(host.nativeElement.classList.contains('lc-dl__badge--after-value')).toBe(afterValue);
      expect((host.nativeElement as HTMLElement).querySelector('.lc-badge--has-icon')).not.toBeNull();
      const icons = badgeIcons();
      expect(icons).toHaveLength(1);
      const icon = icons[0].componentInstance as IconComponent;
      expect([icon.name(), icon.decorative()]).toEqual([SEAL, true]);
      // The icon comes before the word, outside the label.
      expect((icons[0].nativeElement as HTMLElement).nextElementSibling?.className).toBe('lc-badge__label');
    });

    it('the badge text, the dd text and the row name stay „term, badge word“', () => {
      const name = (item: DescriptionListItem) => {
        render([item], { clickable: true });
        const out = [dd().textContent, computedName(root, root.querySelector('.lc-dl__action') as HTMLElement)];
        fixture.destroy();
        return out;
      };
      const plain = { ...HERKUNFT, value: 'Freigegeben', badgeIcon: undefined };
      expect(name({ ...plain, badgeIcon: SEAL })).toEqual(name(plain));
      expect(name({ ...plain, badgeIcon: SEAL })[1]).toBe('Herkunft Freigegeben');
      expect(name(HERKUNFT)).toEqual(name({ ...HERKUNFT, badgeIcon: undefined }));
    });

    it('without badge it is ignored: no lc-badge, no lc-icon, the dd of the same item without it', () => {
      const html = (item: DescriptionListItem) => {
        render([item]);
        const out = dd().outerHTML;
        fixture.destroy();
        return out;
      };
      const item: DescriptionListItem = { term: 'Ohne Badge', value: 'Monatsstand: Oktober 2026' };
      expect(html({ ...item, badgeIcon: SEAL })).toBe(html(item));
      render([{ ...item, badgeIcon: SEAL }]);
      expect(dd().querySelector('lc-badge, lc-icon')).toBeNull();
    });

    it('axe: no violations with icon badges in rows, stacked and clickable lists', async () => {
      const items: DescriptionListItem[] = [
        HERKUNFT,
        { term: 'Nächster Stand', value: 'Monatsstand: November 2026 · Fassung 1', badge: 'Entwurf', badgeVariant: 'warning', badgeIcon: 'pencil' },
        { term: 'Letzte Änderung', value: 'heute 06:00', datetime: '2026-10-31T06:00:00+01:00', icon: 'clock', badge: 'Entwurf', badgeVariant: 'warning', badgeIcon: 'pencil' },
      ];
      for (const inputs of [{}, { layout: 'stacked' }, { clickable: true }]) {
        render(items, inputs);
        document.body.appendChild(root);
        try {
          expect(violations(await audit(root))).toEqual([]);
        } finally {
          root.remove();
          fixture.destroy();
        }
      }
    });
  });

  describe('AC-9: items without badgeIcon keep their DOM', () => {
    it('a badge item: no icon class, no badge icon; badgeIcon undefined renders as no key', () => {
      const html = (item: DescriptionListItem) => {
        render([item]);
        const out = dd().outerHTML;
        fixture.destroy();
        return out;
      };
      const item = { ...HERKUNFT, badgeIcon: undefined };
      const withoutKey: DescriptionListItem = { term: item.term, value: item.value, badge: item.badge, badgeVariant: item.badgeVariant };
      expect(html(item)).toBe(html(withoutKey));
      render([withoutKey]);
      expect(badge().nativeElement.className).toBe('lc-dl__badge lc-dl__badge--after-value');
      expect(badgeIcons()).toHaveLength(0);
    });
  });

  describe('D-6: the rule (SCSS)', () => {
    const css = compile(join(__dirname, 'description-list.component.scss')).css;

    it('aligns an icon badge to the line top, after the badge rules and before the total rules', () => {
      expect(css).toMatch(/\n\.lc-dl__badge--icon \{\s*vertical-align: top;\s*\}/);
      const at = css.indexOf('\n.lc-dl__badge--icon {');
      // F-1 (D-7): the after-value margin rule is gone; the badge space rule took its place.
      expect(at).toBeGreaterThan(css.indexOf('\n.lc-dl__badge-space::before {'));
      expect(css.indexOf('\n.lc-dl__badge-space::before {')).toBeGreaterThan(0);
      expect(at).toBeLessThan(css.indexOf('\n.lc-dl .lc-dl__row--total {'));
      expect(css.match(/lc-dl__badge--icon/g)).toHaveLength(1);
    });
  });
});
