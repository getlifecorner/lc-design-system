import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { TableComponent } from './table.component';

/** One look of the head since 4.0: as written, and a long label wraps. */
describe('lc-table head', () => {
  const css = compile(resolve(__dirname, 'table.component.scss')).css;

  it('renders the label as written', () => {
    const fixture = TestBed.createComponent(TableComponent);
    fixture.componentRef.setInput('columns', [{ key: 'variance', label: 'Abweichung vom Budget in €', sortable: true, align: 'end' }]);
    fixture.componentRef.setInput('data', [{ variance: '−92.500' }]);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('table')?.className).toBe('lc-table lc-table--default lc-table--md');
    expect(el.querySelector('thead th .lc-table__sort-label')?.textContent?.trim()).toBe('Abweichung vom Budget in €');
  });

  // `text-wrap: balance` keeps a unit („in €“) with its word.
  it('no capitals; a long label wraps instead of widening its column', () => {
    const at = css.indexOf('.lc-table thead tr th {');
    expect(at).toBeGreaterThan(-1);
    const rule = css.slice(at, css.indexOf('}', at));
    expect(rule).toContain('overflow-wrap: break-word;');
    expect(rule).toContain('text-wrap: balance;');
    expect(rule).not.toMatch(/white-space: nowrap|text-transform|letter-spacing/);
    expect(css).not.toMatch(/text-transform: uppercase/);
  });
});
