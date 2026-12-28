import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { DescriptionListComponent, type DescriptionListItem } from './description-list.component';
import { rulesOf } from '../../testing/css-rules';

/**
 * 4.2: `valueNowrap`. Lines and widths are measured in the browser; this spec
 * pins the class, the unchanged default and the rule.
 */
describe('DescriptionListComponent valueNowrap (4.2)', () => {
  const ITEMS: DescriptionListItem[] = [
    { term: 'Pflegeverträge', value: '14.800,00 € · +12,4 %' },
    { term: 'Stand', value: 'Vorläufig', icon: 'clock' },
    { term: 'Bericht', value: 'Oktober 2026', href: 'https://farnholm.example/bericht', external: true },
    { term: 'Projektleitung', value: 'Ben Ito', action: 'Ändern' },
    { term: 'Summe', value: '62.450,00 €', total: true },
  ];
  let fixture: ComponentFixture<DescriptionListComponent>;
  const html = () => (fixture.nativeElement as HTMLElement).innerHTML;
  const values = () => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('dd.lc-dl__value'));

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DescriptionListComponent],
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(DescriptionListComponent);
    fixture.componentRef.setInput('items', ITEMS);
    fixture.detectChanges();
  });

  it('is off by default and marks nothing', () => {
    expect(fixture.componentInstance.valueNowrap()).toBe(false);
    expect(html()).not.toContain('nowrap');
  });

  it('marks every value in `rows` and changes nothing else', () => {
    const before = html();
    fixture.componentRef.setInput('valueNowrap', true);
    fixture.detectChanges();
    expect(values()).toHaveLength(ITEMS.length);
    for (const value of values()) expect(value.classList).toContain('lc-dl__value--nowrap');
    expect(html().replaceAll(' lc-dl__value--nowrap', '')).toBe(before);
  });

  it('leaves `stacked` as it is: a value has the whole width there', () => {
    fixture.componentRef.setInput('layout', 'stacked');
    fixture.detectChanges();
    const before = html();
    fixture.componentRef.setInput('valueNowrap', true);
    fixture.detectChanges();
    expect(html()).toBe(before);
  });

  it('takes the whole value as its basis, over icon, link and action, and may still break', () => {
    const rules = rulesOf('description-list/description-list.component.scss');
    const at = rules.findIndex((rule) => rule.selectors.some((selector) => selector.includes('value--nowrap')));
    // No `white-space: nowrap`: a value wider than the row would run out of it.
    expect(rules[at]).toMatchObject({
      at: '',
      selectors: ['.lc-dl--rows > .lc-dl__row > .lc-dl__value.lc-dl__value--nowrap.lc-dl__value--nowrap'],
      body: { 'flex-basis': 'max-content' },
    });
    expect(Object.keys(rules[at].body)).toEqual(['flex-basis']);
    // Five classes: no other basis of a value weighs more, and one of the same weight stands before it.
    const weight = (selector: string) => (selector.match(/\.[\w-]+/g) ?? []).length;
    rules.forEach((rule, index) => {
      if (!('flex-basis' in rule.body)) return;
      for (const selector of rule.selectors.filter((one) => /\.lc-dl__value/.test(one) && index !== at)) {
        expect(weight(selector) < 5 || index < at).toBe(true);
      }
    });
  });
});
