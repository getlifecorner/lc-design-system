import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { DescriptionListComponent, type DescriptionListItem } from './description-list.component';
import { audit, computedName, installFakeCanvas, violations } from '../../testing/axe-jsdom';

/**
 * 3.62 (request 086, finance-intelligence fragen row 14): `iconLabel` names an
 * item's `icon`: `role="img"` and `aria-label` on the `lc-icon` host, which is
 * no longer `aria-hidden`; read before the value. Unset, empty or whitespace,
 * the DOM is 3.61's (attribute bindings only, no new comment anchor).
 */
describe('DescriptionListComponent — iconLabel (3.62, request 086)', () => {
  let fixture: ComponentFixture<DescriptionListComponent>;
  let root: HTMLElement;
  const LABEL = 'von der KI berechnet';

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [DescriptionListComponent],
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
    })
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
  /** Markup without emulation attributes and the per-instance ids. */
  const html = (el: Element) =>
    el.outerHTML
      .replace(/\s_ng(?:content|host)-[\w-]+=""/g, '')
      .replace(/lc-dl-\d+/g, 'lc-dl-N')
      .replace(/root\d+/g, 'rootN');
  const item: DescriptionListItem = { term: 'Abweichung zum Plan', value: '+12.345,00 €', icon: 'calculator' };

  it('AC-18: with icon and iconLabel, one role="img" named by the label before the value, nothing above it hidden', () => {
    render([{ ...item, iconLabel: LABEL }]);
    const imgs = Array.from(dd().querySelectorAll('[role="img"]'));
    expect(imgs).toHaveLength(1);
    const icon = imgs[0] as HTMLElement;
    expect(icon.tagName).toBe('LC-ICON');
    expect(icon.classList).toContain('lc-dl__icon');
    expect(icon.getAttribute('aria-label')).toBe(LABEL);
    expect(icon.hasAttribute('aria-hidden')).toBe(false);
    expect(icon.closest('[aria-hidden]')).toBeNull();
    expect(icon.nextElementSibling?.className).toBe('lc-dl__icon-text');
    expect(icon.nextElementSibling?.textContent?.trim()).toBe('+12.345,00 €');
  });

  it('AC-18: the label is trimmed', () => {
    render([{ ...item, iconLabel: `  ${LABEL} ` }]);
    expect(dd().querySelector('[role="img"]')?.getAttribute('aria-label')).toBe(LABEL);
  });

  it('AC-19: the dd and a clickable row\'s button read the label before the value', () => {
    installFakeCanvas();
    render([{ ...item, iconLabel: LABEL }]);
    // The dd's content as a name (a probe labelled by the dd).
    dd().id = 'probe-dd';
    const probe = document.createElement('button');
    probe.setAttribute('aria-labelledby', 'probe-dd');
    root.appendChild(probe);
    expect(computedName(root, probe).replace(/\s+/g, ' ').trim()).toBe(`${LABEL} +12.345,00 €`);
    render([{ ...item, iconLabel: LABEL }], { clickable: true });
    const button = root.querySelector('button[aria-labelledby]') as HTMLElement;
    expect(computedName(root, button).replace(/\s+/g, ' ').trim()).toBe(`Abweichung zum Plan ${LABEL} +12.345,00 €`);
  });

  it('AC-20: unset, empty and whitespace render the same DOM, the icon hidden as in 3.61', () => {
    const unset = html(render([item]));
    const icon = root.querySelector('lc-icon.lc-dl__icon') as HTMLElement;
    // 3.61 attribute order (the static aria-hidden stays where it was; the
    // DOM against the 3.61 template, all branches and layouts: build.md).
    expect(html(icon).replace(/>[\s\S]*$/, '>')).toBe('<lc-icon size="xs" aria-hidden="true" class="lc-dl__icon">');
    expect(icon.hasAttribute('role')).toBe(false);
    expect(icon.hasAttribute('aria-label')).toBe(false);
    expect(html(render([{ ...item, iconLabel: '' }]))).toBe(unset);
    expect(html(render([{ ...item, iconLabel: ' \n ' }]))).toBe(unset);
    expect(html(render([{ ...item, iconLabel: undefined }]))).toBe(unset);
  });

  it('AC-20: no element without icon, with statusTone or on a total with values', () => {
    for (const items of [
      [{ term: 'Kostenstelle', value: '4711', iconLabel: LABEL }],
      [{ ...item, statusTone: 'warning', iconLabel: LABEL }],
      [{ term: 'Summe Abweichungen', value: '', total: true, icon: 'calculator', iconLabel: LABEL, values: [{ term: 'Plan', value: '1,00 €' }] }],
    ] as DescriptionListItem[][]) {
      const withLabel = html(render(items));
      expect(root.querySelector('[role="img"], [aria-label]')).toBeNull();
      expect(withLabel).toBe(html(render(items.map((i) => ({ ...i, iconLabel: undefined })))));
    }
  });

  it('AC-20: with a badge the labelled icon comes before the badge word; badgeIcon stays decorative', () => {
    render([{ term: 'Prognose Dezember', value: '48.000,00 €', icon: 'calculator', iconLabel: LABEL, badge: 'Schätzung', badgeIcon: 'sparkles' }]);
    const icon = dd().querySelector('[role="img"]') as HTMLElement;
    const badge = dd().querySelector('lc-badge') as HTMLElement;
    expect(icon.compareDocumentPosition(badge) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(dd().querySelectorAll('[role="img"]')).toHaveLength(1);
    expect(badge.querySelector('[role="img"]')).toBeNull();
  });

  it('AC-21: axe passes (role-img-alt), rows and stacked, clickable', async () => {
    installFakeCanvas();
    for (const inputs of [{}, { layout: 'stacked' }, { clickable: true }, { size: 'sm' }]) {
      render([{ ...item, iconLabel: LABEL }, { term: 'Ist-Kosten', value: '98.765,00 €', icon: 'calculator' }], inputs);
      expect(violations(await audit(root))).toEqual([]);
    }
  });
});
