import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { TableComponent, type TableColumn } from './table.component';

/**
 * 3.61 (request 085 AC-4…AC-7, finance-intelligence kosten-prove-2026-12-14
 * row 1): `currentRowKey` marks the row a jump landed on with
 * `aria-current="true"` and a 3 px bar at its start. Not selection.
 */
const columns: TableColumn[] = [
  { key: 'name', label: 'Lieferant', sortable: true },
  { key: 'amount', label: 'Ist', sortable: true },
];
const data = [
  { key: 100610, name: 'Bürobedarf Nord GmbH', amount: 300 },
  { key: 100620, name: 'Stadtwerke Beispielstadt', amount: 100 },
  { key: 100630, name: 'Cloud Hosting AG', amount: 200 },
  { key: 100640, name: 'Druckerei Süd KG', amount: 400 },
];

@Component({
  standalone: true,
  imports: [TableComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-table
      [columns]="columns"
      [data]="data()"
      [idKey]="idKey()"
      [parentKey]="parentKey()"
      [currentRowKey]="current()"
      [selectable]="selectable()"
      [filterable]="filterable()"
      [paginate]="paginate()"
      [pageSize]="2"
      variant="striped"
      [hoverable]="true"
    />
  `,
})
class HostComponent {
  columns = columns;
  readonly data = signal<Record<string, unknown>[]>(data);
  readonly idKey = signal<string | undefined>('key');
  readonly parentKey = signal<string | undefined>(undefined);
  readonly current = signal<string | number | null | undefined>('100620');
  readonly selectable = signal(false);
  readonly filterable = signal(false);
  readonly paginate = signal(false);
}

describe('TableComponent currentRowKey (3.61, request 085)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  const el = () => fixture.nativeElement as HTMLElement;
  const rows = () => [...el().querySelectorAll<HTMLTableRowElement>('tbody tr')];
  const marked = () => rows().filter((r) => r.hasAttribute('aria-current'));
  const name = (r: HTMLTableRowElement) => r.querySelector('td:not(.lc-table__select-cell)')?.textContent?.trim();
  const table = () => fixture.debugElement.children[0].componentInstance as TableComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('AC-4: exactly the row whose id equals the key (as text, number id) has aria-current="true"', () => {
    expect(marked()).toHaveLength(1);
    expect(marked()[0].getAttribute('aria-current')).toBe('true');
    expect(name(marked()[0])).toBe('Stadtwerke Beispielstadt');
    host.current.set(100640);
    fixture.detectChanges();
    expect(marked().map(name)).toEqual(['Druckerei Süd KG']);
  });

  it('AC-6: a new key moves the mark without recreating rows; selection and focus stay', () => {
    host.selectable.set(true);
    fixture.detectChanges();
    const before = rows();
    const box = before[0].querySelector<HTMLInputElement>('input[type="checkbox"]') as HTMLInputElement;
    box.click();
    fixture.detectChanges();
    box.focus();
    host.current.set('100630');
    fixture.detectChanges();
    const after = rows();
    expect(after).toHaveLength(before.length);
    after.forEach((r, i) => expect(r).toBe(before[i]));
    expect(name(marked()[0])).toBe('Cloud Hosting AG');
    expect(after[0].classList.contains('lc-table__row--selected')).toBe(true);
    expect(document.activeElement).toBe(box);
    // The bar's cell is the select cell when `selectable`.
    expect((marked()[0].firstElementChild as HTMLElement).classList.contains('lc-table__select-cell')).toBe(true);
  });

  it.each<[string, string | number | null | undefined]>([
    ['an unknown key', '999'],
    ['undefined', undefined],
    ['null', null],
    ["''", ''],
  ])('AC-6: %s marks nothing and throws nothing', (_label, key) => {
    host.current.set(key);
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(marked()).toEqual([]);
  });

  it('AC-6: without idKey nothing is marked', () => {
    host.idKey.set(undefined);
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(marked()).toEqual([]);
  });

  it('AC-6: sorting moves the mark with its row', () => {
    table().handleSort('amount');
    fixture.detectChanges();
    expect(rows().map(name)[0]).toBe('Stadtwerke Beispielstadt');
    expect(rows().indexOf(marked()[0])).toBe(0);
    table().handleSort('amount');
    fixture.detectChanges();
    expect(rows().indexOf(marked()[0])).toBe(3);
    expect(name(marked()[0])).toBe('Stadtwerke Beispielstadt');
  });

  it('AC-6: filtering out the row hides the mark; clearing it brings the mark back', () => {
    host.filterable.set(true);
    fixture.detectChanges();
    const t = table() as unknown as { onFilterChange(k: string, v: string): void };
    t.onFilterChange('name', 'Druckerei');
    fixture.detectChanges();
    expect(marked()).toEqual([]);
    t.onFilterChange('name', 'Stadt');
    fixture.detectChanges();
    expect(marked().map(name)).toEqual(['Stadtwerke Beispielstadt']);
  });

  it('AC-6: paging shows the mark only on the page of its row', () => {
    host.paginate.set(true);
    host.current.set('100630');
    fixture.detectChanges();
    expect(marked()).toEqual([]);
    const t = table() as unknown as { goToPage(p: number): void };
    t.goToPage(1); // zero-based: the second page
    fixture.detectChanges();
    expect(marked().map(name)).toEqual(['Cloud Hosting AG']);
  });

  it('AC-5: tree mode marks the row (role row) like a flat one', () => {
    host.parentKey.set('parent');
    host.data.set([
      { key: 'g1', name: 'Energie', amount: 0 },
      { key: '100620', parent: 'g1', name: 'Stadtwerke Beispielstadt', amount: 100 },
    ]);
    fixture.detectChanges();
    expect(marked()).toHaveLength(1);
    expect(marked()[0].getAttribute('role')).toBe('row');
    expect(marked()[0].textContent).toContain('Stadtwerke Beispielstadt');
  });

  it('AC-7: without the input no row has aria-current', () => {
    host.current.set(undefined);
    fixture.detectChanges();
    for (const r of rows()) expect(r.hasAttribute('aria-current')).toBe(false);
  });
});

describe('TableComponent current-row styles (3.61, AC-4, AC-5)', () => {
  const css = compile(resolve(__dirname, 'table.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] }).css;

  it('draws a 3 px primary-600 inset bar on the first cell, on the right in RTL', () => {
    expect(css).toMatch(/\.lc-table tbody tr\[aria-current=['"]?true['"]?\] > :first-child \{\s*box-shadow: inset 3px 0 0 var\(--color-primary-600\);\s*\}/);
    expect(css).toMatch(/\.lc-table tbody tr\[aria-current=['"]?true['"]?\] > :first-child:where\(:dir\(rtl\)\) \{\s*box-shadow: inset -3px 0 0 var\(--color-primary-600\);\s*\}/);
  });

  it('uses Highlight in forced colours (shadows are dropped there)', () => {
    expect(css).toMatch(/@media \(forced-colors: active\) \{\s*\.lc-table tbody tr\[aria-current=['"]?true['"]?\] > :first-child \{\s*border-inline-start: 3px solid Highlight;/);
  });

  it('changes no layout property of the row (only the shadow outside forced colours)', () => {
    const rules = css.match(/[^}]*aria-current[^{]*\{[^}]*\}/g) ?? [];
    const outsideFc = rules.filter((r) => !r.includes('Highlight'));
    for (const rule of outsideFc) expect(rule.replace(/^[^{]*\{/, '').trim()).toMatch(/^box-shadow:[^;]+;\s*\}$/);
  });
});
