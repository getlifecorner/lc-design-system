import { resolve } from 'path';
import { compile } from 'sass';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { valuesOf } from '../../testing/css-rules';
import { TableComponent, type TableColumn } from './table.component';
import { TableCellDirective } from './table-cell.directive';
import { TableHeadDirective } from './table-head.directive';

/** Since 3.65: `TableColumn.bar`, a bar beside a number, and `lcTableHead`. */
describe('TableComponent bar column', () => {
  const euro = (value: unknown) => `${Number(value).toLocaleString('de-DE')} €`;
  const signed = (value: number) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${euro(Math.abs(value))}`;
  const rows = [
    { id: 'a', name: 'Gartenpflege', variance: 2400 },
    { id: 'b', name: 'Planung', variance: 0 },
    { id: 'c', name: 'Bau', variance: 13500 },
    { id: 'd', name: 'Verwaltung', variance: -10200 },
  ];
  const columns = (bar: TableColumn['bar'], more: Partial<TableColumn> = {}): TableColumn[] => [
    { key: 'name', label: 'Kostenstelle' },
    { key: 'variance', label: 'Abweichung', sortable: true, bar, ...more },
  ];

  function render(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(TableComponent);
    fixture.componentRef.setInput('data', rows);
    Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }
  const cells = (host: HTMLElement, part = 'tbody') => Array.from(host.querySelectorAll<HTMLElement>(`${part} tr > :nth-child(2)`));
  const fill = (cell: HTMLElement) => cell.querySelector('.lc-table__bar-fill');
  const box = (cell: HTMLElement) => [fill(cell)?.getAttribute('x'), fill(cell)?.getAttribute('width')];
  const zero = (cell: HTMLElement) => cell.querySelector('.lc-table__bar-zero')?.getAttribute('x');

  it('renders the default DOM without the option', () => {
    const { host } = render({ columns: columns(undefined), footerRow: { variance: 5700 } });
    expect(host.querySelector('[class*="lc-table__bar"], svg')).toBeNull();
    expect(cells(host).map((cell) => cell.innerHTML.replace(/<!--[\s\S]*?-->/g, '').trim())).toEqual(['2400', '0', '13500', '-10200']);
  });

  it('draws from zero at the start edge; a negative number has no bar', () => {
    const { host } = render({ columns: columns(true) });
    expect(cells(host).map(box)).toEqual([['0%', '17.7778%'], ['0%', '0%'], ['0%', '100%'], ['0%', '0%']]);
    expect(cells(host).map(zero)).toEqual([undefined, undefined, undefined, undefined]);
    expect(cells(host).map((cell) => cell.textContent?.trim())).toEqual(['2400', '0', '13500', '-10200']);
  });

  it('diverging: one zero line, negative bars end there', () => {
    const { host } = render({ columns: columns({ diverging: true }) });
    // Scale −10200 … 13500: zero at 43.038 %.
    expect(new Set(cells(host).map(zero))).toEqual(new Set(['43.038%']));
    expect(cells(host).map(box)).toEqual([['43.038%', '10.1266%'], ['43.038%', '0%'], ['43.038%', '56.962%'], ['0%', '43.038%']]);
  });

  it('writes the amount through formatValue, else the cell text; the drawing is hidden', () => {
    const own = render({ columns: columns({ formatValue: signed }), footerRow: { name: 'Summe', variance: 5700 } }).host;
    expect(cells(own).map((cell) => cell.textContent?.trim())).toEqual(['+2.400 €', '0 €', '+13.500 €', '−10.200 €']);
    expect(cells(own, 'tfoot')[0].textContent?.trim()).toBe('+5.700 €');
    expect(cells(own, 'tfoot')[0].querySelector('svg')).toBeNull();
    expect(cells(own)[0].querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    const text = render({ columns: columns(true, { formatter: euro }) }).host;
    expect(cells(text)[2].querySelector('.lc-table__bar-text')?.textContent).toBe('13.500 €');
  });

  it('takes the longest amount of the column for every row', () => {
    const { host } = render({ columns: columns({ formatValue: signed }), paginate: true, pageSize: 2 });
    // „+13.500 €“ on page 2: seven full characters, a separator and a space.
    const units = cells(host).map((cell) => cell.querySelector<HTMLElement>('.lc-table__bar-cell')?.style.getPropertyValue('--_lc-bar-text'));
    expect(units).toEqual(['8', '8']);
  });

  describe('footer: true (4.0), on the box of the rows since 4.1', () => {
    const boxes = (host: HTMLElement) =>
      [...cells(host), ...cells(host, 'tfoot')].map((cell) => cell.querySelector<HTMLElement>('.lc-table__bar-cell')?.style.getPropertyValue('--_lc-bar-text'));
    const total = { name: 'Summe', variance: 5700 };

    it('the total has the bar of a row, on the same scale and zero line', () => {
      const { host } = render({ columns: columns({ diverging: true, formatValue: signed, footer: true }), footerRow: total });
      const [cell] = cells(host, 'tfoot');
      expect(zero(cell)).toBe('43.038%');
      expect(box(cell)).toEqual(['43.038%', '24.0506%']);
      expect(cell.querySelector('.lc-table__bar-text')?.textContent).toBe('+5.700 €');
      expect(cell.querySelector('.lc-table__bar-cell--over')).toBeNull();
      const far = render({ columns: columns({ footer: true }), footerRow: { variance: 90000 } }).host;
      expect(cells(far, 'tfoot')[0].querySelector('.lc-table__bar-cell--over')).not.toBeNull();
    });

    it('its amount counts for the width of the column, semibold and so 1.08 times as wide', () => {
      // „+13.500 €“ has 8 digits; „+5.700 €“ 7, semibold 7.56.
      expect(boxes(render({ columns: columns({ formatValue: signed, footer: true }), footerRow: total }).host)).toEqual(['8', '8', '8', '8', '8']);
      // „+113.500 €“ has 9, semibold 9.72, and the rows take it on.
      expect(boxes(render({ columns: columns({ formatValue: signed, footer: true }), footerRow: { variance: 113500 } }).host)).toEqual(Array(5).fill('9.72'));
    });

    it('without a bar in the footer the rows keep their width', () => {
      const long = { name: 'Summe', variance: 1113500 };
      expect(boxes(render({ columns: columns({ formatValue: signed }), footerRow: long }).host)).toEqual(['8', '8', '8', '8', undefined]);
      expect(boxes(render({ columns: columns({ formatValue: signed, footer: true }) }).host)).toEqual(['8', '8', '8', '8']);
      expect(boxes(render({ columns: columns({ formatValue: signed, footer: true }), footerRow: { variance: 'offen' } }).host)).toEqual(['8', '8', '8', '8', undefined]);
    });
  });

  it('tone: one, or a function of the row and the value', () => {
    const tone = jest.fn((row: Record<string, unknown>, value: number) => (value > 0 ? ('warning' as const) : row['id'] === 'd' ? ('success' as const) : ('neutral' as const)));
    const { host } = render({ columns: columns({ tone, diverging: true }) });
    expect(cells(host).map((cell) => fill(cell)?.getAttribute('class')?.split('--')[1])).toEqual(['warning', 'neutral', 'warning', 'success']);
    expect(tone).toHaveBeenCalledWith(rows[0], 2400);
    expect(fill(cells(render({ columns: columns(true) }).host)[0])?.getAttribute('class')).toContain('--primary');
  });

  it('draws nothing for empty, NaN and text cells', () => {
    const data = [{ variance: null }, {}, { variance: NaN }, { variance: 'offen' }, { variance: Infinity }, { variance: 10 }];
    const { host } = render({ columns: columns({ diverging: true }), data });
    expect(cells(host).map((cell) => !!cell.querySelector('svg'))).toEqual([false, false, false, false, false, true]);
    expect(cells(host)[3].textContent?.trim()).toBe('offen');
    expect(box(cells(host)[5])).toEqual(['0%', '100%']);
  });

  it('keeps the scale on the next page and takes the filtered rows', () => {
    const { fixture, host } = render({ columns: columns(true), paginate: true, pageSize: 2, filterable: true });
    expect(box(cells(host)[0])[1]).toBe('17.7778%');
    (fixture.componentInstance as unknown as { onFilterChange(key: string, value: string): void }).onFilterChange('variance', '2');
    fixture.detectChanges();
    // Only 2400 and −10200 are left.
    expect(box(cells(host)[0])[1]).toBe('100%');
  });

  it('tree: the scale of all rows, closed groups included', () => {
    const data = [{ id: 'p', parent: '', variance: 50 }, { id: 'q', parent: 'p', variance: 200 }];
    const { host } = render({ columns: columns(true), data, idKey: 'id', parentKey: 'parent', defaultExpanded: false });
    expect(cells(host).map(box)).toEqual([['0%', '25%']]);
  });

  it('sorts on the number and gives way to the edit input', () => {
    const { fixture, host } = render({ columns: columns({ formatValue: signed }), editable: true });
    host.querySelector<HTMLElement>('thead th.sortable')?.click();
    fixture.detectChanges();
    expect(cells(host).map((cell) => cell.textContent?.trim())).toEqual(['−10.200 €', '0 €', '+2.400 €', '+13.500 €']);
    expect(host.querySelector('thead th.sortable')?.getAttribute('aria-sort')).toBe('ascending');
    cells(host)[0].dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    fixture.detectChanges();
    expect(cells(host)[0].querySelector('svg')).toBeNull();
    expect(cells(host)[0].querySelector<HTMLInputElement>('input')?.value).toBe('-10200');
  });

  @Component({
    imports: [TableComponent, TableCellDirective, TableHeadDirective],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
      <lc-table [columns]="columns" [data]="data">
        <ng-template lcTableCell="variance" let-row><b>{{ row.variance }}</b></ng-template>
        @if (extra()) {
          <ng-template lcTableHead="variance" let-column><i aria-hidden="true">{{ column.key }}</i></ng-template>
        }
      </lc-table>`,
  })
  class HostComponent {
    readonly columns = columns(true);
    readonly data = rows;
    readonly extra = signal(true);
  }

  it('an lcTableCell template wins', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    expect(cells(fixture.nativeElement).map((cell) => cell.innerHTML.includes('<b>') && !cell.querySelector('svg'))).toEqual([true, true, true, true]);
  });

  it('lcTableHead: content under the label, for this column only', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const table = (fixture.nativeElement as HTMLElement).querySelector('table') as HTMLElement;
    expect(table.classList).toContain('lc-table--head-extra');
    const [name, variance] = Array.from(table.querySelectorAll('thead th'));
    expect(name.querySelector('.lc-table__head-extra')).toBeNull();
    expect(variance.lastElementChild?.className).toBe('lc-table__head-extra');
    expect(variance.lastElementChild?.textContent).toBe('variance');
    expect(variance.querySelector('.lc-table__sort-label')?.textContent?.trim()).toBe('Abweichung');

    fixture.componentInstance.extra.set(false);
    fixture.detectChanges();
    expect(table.className).toBe('lc-table lc-table--default lc-table--md');
    expect(table.querySelector('.lc-table__head-extra, .lc-table__sort-label')).toBeNull();
  });

  describe('styles', () => {
    const css = compile(resolve(__dirname, 'table.component.scss')).css;
    const rule = (selector: string) => css.slice(css.indexOf(`\n${selector} {`)).split('}')[0];

    it('the drawing gives way, the amount never', () => {
      expect(rule('.lc-table__bar')).toContain('min-inline-size: var(--lc-space-4);');
      expect(rule('.lc-table__bar-text')).toContain('flex: 0 0 calc(var(--_lc-bar-text, 8) * 1ch);');
      expect(rule('.lc-table__bar-text')).toContain('min-inline-size: max-content;');
    });

    it("gives the amounts of a phone list one width in every engine, the total's in regular digits (4.2)", () => {
      const file = 'table/table.component.scss';
      const list = /^@container lc-table \(width < 560px\)$/;
      // A width, not only the `flex-basis` above: WebKit and Firefox size the cell of the list without it.
      expect(valuesOf(file, '.lc-table--phone-list .lc-table__bar-text', list)).toEqual({ 'inline-size': 'calc(var(--_lc-bar-text, 8) * 1ch)' });
      expect(valuesOf(file, '.lc-table--phone-list tfoot tr > :not([style*=font-weight]) .lc-table__bar-text', list)).toEqual({ 'inline-size': 'var(--_lc-table-total-width)' });
      // In a table its column sets the width of the cell, as before.
      expect(rule('.lc-table__bar-text')).not.toContain('inline-size: calc(');
    });

    it("the total's amount is semibold in a box of regular digits, unless the cell has a weight of its own", () => {
      const cell = ".lc-table__footer tr > :not([style*=font-weight])";
      expect(css).toMatch(/@property --_lc-table-total-width \{\s*syntax: "<length>";\s*inherits: true;/);
      expect(rule(`${cell} .lc-table__bar-cell`)).toContain('--_lc-table-total-width: calc(var(--_lc-bar-text, 8) * 1ch);');
      expect(rule(`${cell} .lc-table__bar-cell`)).toContain('font-weight: var(--lc-font-weight-normal);');
      expect(rule(`${cell} .lc-table__bar-text`)).toContain('flex-basis: var(--_lc-table-total-width);');
      expect(rule(`${cell} .lc-table__bar-text`)).toContain('font-weight: var(--lc-font-weight-semibold);');
    });

    it('mirrors in RTL and uses system colours', () => {
      expect(rule('.lc-table__bar:dir(rtl)')).toContain('transform: scaleX(-1);');
      const block = css.slice(css.indexOf('.lc-table__bar-cell'));
      expect(block).toMatch(/forced-colors: active[\s\S]*\.lc-table__bar-fill--danger \{\s*color: Highlight;\s*fill: Highlight;/);
      expect(block).toMatch(/\.lc-table__bar-zero \{\s*fill: CanvasText;/);
    });
  });
});
