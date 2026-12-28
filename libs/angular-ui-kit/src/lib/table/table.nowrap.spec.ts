import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableComponent, type TableColumn } from './table.component';
import { rulesOf, valuesOf } from '../../testing/css-rules';

/**
 * 4.2: `TableColumn.nowrap`.
 */
const COLUMNS: TableColumn[] = [
  { key: 'number', label: 'Rechnung', sticky: 'start' },
  { key: 'customer', label: 'Kunde', hideBelow: 'sm' },
  { key: 'state', label: 'Stand', nowrap: true, sortable: true, cellClass: 'state' },
  { key: 'amount', label: 'Betrag', align: 'end', nowrap: true, cellStyle: { whiteSpace: 'normal' } },
];
const DATA = [
  { number: 'RE-2026-0408', customer: 'Wohnbau Halmgrund', state: 'Überfällig', amount: '38.400,00 €' },
  { number: 'RE-2026-0409', customer: 'Tannlicht Lichtspiele', state: 'Offen', amount: '1.240,50 €' },
];

@Component({
  standalone: true,
  imports: [TableComponent],
  template: `<lc-table caption="Rechnungen" idKey="number" [columns]="columns()" [data]="data" [footerRow]="sum" />`,
})
class NowrapHost {
  readonly columns = signal(COLUMNS);
  readonly data = DATA;
  readonly sum = { number: 'Summe', amount: '39.640,50 €' };
}

describe('TableColumn.nowrap (4.2)', () => {
  let fixture: ComponentFixture<NowrapHost>;
  const cells = (row: string) => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(`${row} > :is(th, td)`));
  const marked = (row: string) => cells(row).map((cell) => cell.classList.contains('lc-table__cell--nowrap'));

  beforeEach(() => {
    fixture = TestBed.createComponent(NowrapHost);
    fixture.detectChanges();
  });

  it('marks the cells of the body and of the footer row, not the head', () => {
    expect(marked('tbody tr:first-child')).toEqual([false, false, true, true]);
    expect(marked('tfoot tr')).toEqual([false, false, true, true]);
    expect(marked('thead tr')).toEqual([false, false, false, false]);
  });

  it('stands beside the other classes of the cell, and `cellStyle` stays on it', () => {
    const [, , state, amount] = cells('tbody tr:first-child');
    expect(state.className.split(' ')).toEqual(expect.arrayContaining(['lc-table__cell--nowrap', 'state']));
    expect(amount.classList).toContain('lc-table__cell--end');
    expect(amount.style.whiteSpace).toBe('normal');
  });

  it('without it (or with `false`) every cell is as before', () => {
    const before = COLUMNS.map((column) => ({ ...column, nowrap: undefined }));
    fixture.componentInstance.columns.set(before);
    fixture.detectChanges();
    const html = (fixture.nativeElement as HTMLElement).innerHTML;
    expect(html).not.toContain('nowrap');
    fixture.componentInstance.columns.set(before.map((column) => ({ ...column, nowrap: false })));
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).innerHTML).toBe(html);
  });

  it('has no weight in the sheet, so a `cellClass` wins, and lets go in the phone list', () => {
    const sheet = 'table/table.component.scss';
    expect(valuesOf(sheet, ':where(.lc-table__cell--nowrap)')).toEqual({ 'white-space': 'nowrap' });
    const rules = rulesOf(sheet).filter((rule) => rule.selectors.some((selector) => selector.includes('cell--nowrap')));
    expect(rules.map((rule) => [rule.at, rule.selectors, rule.body])).toEqual([
      ['', [':where(.lc-table__cell--nowrap)'], { 'white-space': 'nowrap' }],
      ['@container lc-table (width < 560px)', [':where(.lc-table--phone-list .lc-table__cell--nowrap)'], { 'white-space': 'normal' }],
    ]);
  });
});
