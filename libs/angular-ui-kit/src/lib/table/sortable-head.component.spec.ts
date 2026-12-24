import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { computeAccessibleName } from 'dom-accessibility-api';
import { SortableHeadComponent } from './sortable-head.component';
import type { SortEvent, TableSortDirection } from './table.component';
import { audit, violations } from '../../testing/axe-jsdom';

@Component({
  standalone: true,
  imports: [SortableHeadComponent],
  template: `
    <table>
      <thead>
        <tr>
          <th lcSortableHead="name" scope="col" [sortDirection]="dir('name')" (sortChange)="onSort($event)">Name</th>
          <th
            lcSortableHead="amount"
            scope="col"
            align="end"
            [sortDirection]="dir('amount')"
            sortedAscendingLabel="aufsteigend sortiert"
            sortedDescendingLabel="absteigend sortiert"
            (sortChange)="onSort($event)"
          >
            Betrag
          </th>
          <th lcSortableHead scope="col" [sortable]="false">Notiz</th>
        </tr>
      </thead>
      <tbody><tr><td>A</td><td>1</td><td>x</td></tr></tbody>
    </table>
  `,
})
class Host {
  readonly sort = signal<SortEvent | null>({ column: 'name', direction: 'asc' });
  readonly events: SortEvent[] = [];
  dir(column: string): TableSortDirection | null {
    const s = this.sort();
    return s && s.column === column ? s.direction : null;
  }
  onSort(event: SortEvent): void {
    this.events.push(event);
    this.sort.set(event);
  }
}

/** `th[lcSortableHead]` on a plain table, outside lc-table. */
describe('th[lcSortableHead] (3.45)', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const th = (i: number): HTMLTableCellElement => fixture.nativeElement.querySelectorAll('th')[i];

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Host] });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('a sorted column has aria-sort, a tab stop, the arrow and the state in its name', () => {
    expect(th(0).getAttribute('aria-sort')).toBe('ascending');
    expect(th(0).getAttribute('tabindex')).toBe('0');
    expect(th(0).querySelector('.sort-indicator')?.textContent).toBe('↑');
    expect(th(0).querySelector('.sort-indicator')?.getAttribute('aria-hidden')).toBe('true');
    expect(computeAccessibleName(th(0))).toBe('Name sorted ascending');
    expect(th(0).querySelector('[aria-label]')).toBeNull();
    expect(th(0).classList).toContain('lc-sortable-head--sorted');
  });

  it('an unsorted column has a tab stop but no aria-sort and no arrow', () => {
    expect(th(1).getAttribute('tabindex')).toBe('0');
    expect(th(1).hasAttribute('aria-sort')).toBe(false);
    expect(th(1).querySelector('.sort-indicator')).toBeNull();
    expect(computeAccessibleName(th(1))).toBe('Betrag');
  });

  it('click, Enter and Space emit the next direction; the app sets it', () => {
    th(0).click();
    fixture.detectChanges();
    expect(host.events.at(-1)).toEqual({ column: 'name', direction: 'desc' });
    expect(th(0).getAttribute('aria-sort')).toBe('descending');

    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    th(1).dispatchEvent(enter);
    fixture.detectChanges();
    expect(enter.defaultPrevented).toBe(true);
    expect(host.events.at(-1)).toEqual({ column: 'amount', direction: 'asc' });
    expect(th(0).hasAttribute('aria-sort')).toBe(false);
    expect(computeAccessibleName(th(1))).toBe('Betrag aufsteigend sortiert');

    const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    th(1).dispatchEvent(space);
    fixture.detectChanges();
    expect(space.defaultPrevented).toBe(true);
    expect(host.events.at(-1)).toEqual({ column: 'amount', direction: 'desc' });
  });

  it('sortable=false gives the look only', () => {
    expect(th(2).hasAttribute('tabindex')).toBe(false);
    expect(th(2).classList).not.toContain('lc-sortable-head--sortable');
    th(2).click();
    expect(host.events).toEqual([]);
    const tab = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    th(2).dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(false);
  });

  it('the end variant carries its class (arrow placed before the label in CSS)', () => {
    expect(th(1).classList).toContain('lc-sortable-head--end');
  });

  it('no axe violations', async () => {
    expect(violations(await audit(fixture.nativeElement))).toEqual([]);
  });

  describe('one look with lc-table', () => {
    const css = compile(resolve(__dirname, 'sortable-head.component.scss')).css;

    it('draws the lc-table header values on the host', () => {
      // The rule reads `--lc-sortable-head-border-bottom` over the same `1px solid var(--lc-field-line)` (the hook's fallback).
      expect(css).toMatch(/:host \{[^}]*font-weight: var\(--lc-font-weight-semibold\);[^}]*font-size: var\(--lc-text-sm\);[^}]*color: var\(--lc-ink-2\);[^}]*background-color: var\(--lc-field\);[^}]*border-bottom: var\(--lc-sortable-head-border-bottom, 1px solid var\(--lc-field-line\)\);/);
      // The reserve and the arrow are logical (the same 32 / 12 px in LTR, mirrored in RTL); the unsorted
      // reserve reads `--lc-sortable-head-unsorted-reserve` over the same 32 px.
      expect(css).toMatch(/:host\(\.lc-sortable-head--sortable\) \{[^}]*padding-inline-end: var\(--lc-sortable-head-unsorted-reserve, var\(--lc-space-8\)\);/);
      expect(css).toMatch(/\.sort-indicator \{[^}]*inset-inline-end: var\(--lc-space-3\);[^}]*font-size: var\(--lc-font-size-xs\);[^}]*color: var\(--lc-mark\);/);
    });

    it('has the look of lc-table\'s head: focus ring, hover, sorted fill and the arrow mark', () => {
      const table = compile(resolve(__dirname, 'table.component.scss')).css;
      // Both sheets draw the same rules from `_sortable-head.scss`.
      for (const sheet of [css, table]) {
        expect(sheet).toMatch(/outline: 2px solid var\(--lc-focus\);\s*outline-offset: -2px;/);
        expect(sheet).toMatch(/background-color: var\(--lc-hover\);\s*color: var\(--lc-ink\);/);
        expect(sheet).toMatch(/color: var\(--lc-mark\);/);
        // 4.0: the head is set as it is written, a long label wraps.
        expect(sheet).toMatch(/overflow-wrap: break-word;\s*text-wrap: balance;/);
        expect(sheet).not.toMatch(/text-transform/);
      }
    });
  });
});
