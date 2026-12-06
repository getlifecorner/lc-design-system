import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { TableComponent } from './table.component';

/**
 * 3.53 (request 074, finance-intelligence designsprache-2-2026-12-05 row 2,
 * AC-26): `headStyle` 'caps' (default, as before) | 'sentence'. The
 * sortable-head byte pin stays (the rule is appended after it).
 */
describe('lc-table headStyle (3.53, request 074)', () => {
  const css = compile(resolve(__dirname, 'table.component.scss')).css;

  const render = (headStyle?: string) => {
    const fixture = TestBed.createComponent(TableComponent);
    fixture.componentRef.setInput('columns', [{ key: 'variance', label: 'Abweichung vom Budget in €', sortable: true, align: 'end' }]);
    fixture.componentRef.setInput('data', [{ variance: '−92.500' }]);
    if (headStyle) fixture.componentRef.setInput('headStyle', headStyle);
    fixture.detectChanges();
    return fixture;
  };

  it("defaults to 'caps': the table classes are as before", () => {
    const fixture = render();
    expect(fixture.componentInstance.headStyle()).toBe('caps');
    expect((fixture.nativeElement as HTMLElement).querySelector('table')?.className).toBe('lc-table lc-table--default lc-table--md');
  });

  it("'sentence' adds one class; the label text is unchanged", () => {
    const el = render('sentence').nativeElement as HTMLElement;
    expect(el.querySelector('table')?.classList).toContain('lc-table--head-sentence');
    expect(el.querySelector('thead th .lc-table__sort-label')?.textContent?.trim()).toBe('Abweichung vom Budget in €');
  });

  // Review r1 F-2: `text-wrap: balance` keeps a unit („in €“) with its word.
  it('one rule after the pinned part: sentence case, normal spacing, balanced wrapping', () => {
    const at = css.indexOf('\n.lc-table--head-sentence thead tr th {');
    expect(at).toBeGreaterThan(css.search(/\n\.lc-table__sr-only \{/));
    expect(css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at)).trim().replace(/\s+/g, ' ')).toBe(
      'text-transform: none; letter-spacing: normal; white-space: normal; overflow-wrap: break-word; text-wrap: balance;',
    );
    expect(css.match(/lc-table--head-sentence/g)).toHaveLength(1);
  });
});
