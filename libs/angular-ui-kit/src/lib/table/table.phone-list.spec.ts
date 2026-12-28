import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { audit, violations } from '../../testing/axe-jsdom';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { TableCellDirective } from './table-cell.directive';
import { TableRowLinkDirective } from './table-row-link.directive';
import { TableComponent, type TableColumn } from './table.component';

const PHONE: TableColumn[] = [
  { key: 'number', label: 'Number', phone: 'meta' },
  { key: 'subject', label: 'Subject', phone: 'title' },
  { key: 'status', label: 'Status', phone: 'detail' },
  { key: 'customer', label: 'Customer', hideBelow: 'md' },
];
const data = [
  { id: '1', number: '#2041', subject: 'Irrigation runs twice at night', status: 'In progress', customer: 'Hotel Morgenbucht' },
  { id: '2', number: '#2046', subject: 'Outdoor light flickers', status: 'Open', customer: 'Tannlicht Cinema' },
];

@Component({
  imports: [TableComponent, TableCellDirective, TableRowLinkDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-table caption="Tickets" idKey="id" [columns]="columns()" [data]="data" [selectable]="true" [framed]="framed()" [phoneSelect]="select()" [footerRow]="sum()">
      <ng-template lcTableCell="subject" let-row>
        <a lcTableRowLink [href]="'#' + row.id">{{ row.subject }}</a>
      </ng-template>
    </lc-table>
  `,
})
class HostComponent {
  readonly columns = signal<TableColumn[]>(PHONE);
  readonly data = data;
  readonly framed = signal(false);
  readonly select = signal(false);
  readonly sum = signal<Record<string, unknown> | undefined>(undefined);
}

/**
 * Since 4.0: `TableColumn.hideBelow` and `phone`, `framed`, `phoneSelect` and
 * `a[lcTableRowLink]`. jsdom has no layout: the classes and the compiled CSS are
 * pinned here, the widths are measured in the stories.
 */
describe('lc-table by its own width (4.0)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  const el = (): HTMLElement => fixture.nativeElement;
  const table = () => el().querySelector('table') as HTMLTableElement;
  const wrapper = () => el().querySelector('.lc-table-wrapper') as HTMLElement;
  const css = compile(resolve(__dirname, 'table.component.scss')).css;

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('puts each column in its place of the phone list; without a place it is left out', () => {
    expect(table().classList).toContain('lc-table--phone-list');
    const cells = [...table().querySelectorAll('tbody tr:first-child td:not(.lc-table__select-cell)')];
    expect(cells.map((cell) => [...cell.classList].filter((c) => c.includes('--phone-') || c.includes('--hide-')))).toEqual([
      ['lc-table__cell--phone-meta'],
      ['lc-table__cell--phone-title'],
      ['lc-table__cell--phone-detail'],
      ['lc-table__cell--hide-md', 'lc-table__cell--phone-hidden'],
    ]);
  });

  it('starts the title on the line of the details: in the list the row has the padding, not its first and last cell', () => {
    // Stated reason (4.1): the hook `--lc-table-edge-padding` stands in front of the same value.
    expect(css).toMatch(/:host\(\.lc-table-host--framed\) \{[^}]*--_lc-table-edge: var\(--lc-table-edge-padding, var\(--lc-card-padding\)\);/);
    expect(css).toMatch(/tr > :first-child:not\(\.lc-table__select-cell\) \{\s*padding-inline-start: var\(--_lc-table-edge\);/);
    const list = css.slice(css.indexOf('.lc-table--phone-list {', css.indexOf('@container lc-table (width < 560px)')));
    expect(list.slice(0, list.indexOf('}'))).toContain('--_lc-table-edge: 0px;');
  });

  it('starts every line of a row on one edge, also after a number column (4.1)', () => {
    const rules = rulesOf('table/table.component.scss').filter(({ selectors }) => selectors.some((selector) => selector.includes('> .lc-table__cell--end + ')));
    const places = ['title', 'detail', 'meta'].map((place) => `.lc-table__cell--phone-${place}`).join(', ');
    // Both rules weigh the same, so the one of the list stands after the one of the columns.
    expect(rules.map(({ at, selectors, body }) => [at, selectors, body])).toEqual([
      ['', ['.lc-table > * > tr > .lc-table__cell--end + :not(.lc-table__cell--end, .lc-table__actions-cell)'], { 'padding-inline-start': '1.375rem' }],
      ['@container lc-table (width < 560px)', [`.lc-table--phone-list > * > tr > .lc-table__cell--end + :is(${places})`], { 'padding-inline-start': '0' }],
    ]);
  });

  it('ends a number after another detail on the edge of the row, whatever the row holds beside it (4.2)', () => {
    const file = 'table/table.component.scss';
    const list = /^@container lc-table \(width < 560px\)$/;
    const detail = '.lc-table__cell--phone-detail';
    const number = `.lc-table--phone-list tbody tr ${detail} ~ ${detail}.lc-table__cell--end`;
    const cell = '.lc-table--phone-list tbody tr :is(td, th).lc-table__cell--phone';
    // Not the first detail: that one starts on the edge of the title, as every first part of a line.
    // Stated reason: the `auto` margin moved to the last number. On every number a middle one ended
    // 16 px before the edge in a row that wraps, and three numbers stood like stairs.
    expect(valuesOf(file, number, list)).toEqual({ order: '3', 'text-align': 'end' });
    // Between two numbers the distance of the details stays.
    expect(valuesOf(file, `${number}:not(:has(~ ${detail}.lc-table__cell--end))`, list)).toEqual({ 'margin-inline': 'auto 0' });
    expect(valuesOf(file, `${cell}-detail`, list)['margin-inline-end']).toBe('1rem');
    // After every other detail, and still before the break and the small print.
    const lines = [`${cell}-title`, `${cell}-detail`, number, '.lc-table--phone-list tbody tr::after', `${cell}-meta`];
    expect(lines.map((selector) => valuesOf(file, selector, list)['order'])).toEqual(['1', '2', '3', '4', '5']);
  });

  it('sends only the last of three numbers to the edge; the two before it follow the detail (4.2)', () => {
    const number = (key: string): TableColumn => ({ key, label: key, align: 'end', phone: 'detail' });
    host.columns.set([...PHONE, number('budget'), number('actual'), number('rest')]);
    fixture.detectChanges();
    const list = /^@container lc-table \(width < 560px\)$/;
    const atEdge = rulesOf('table/table.component.scss').filter(({ at, body }) => list.test(at) && /^auto\b/.test(body['margin-inline'] ?? body['margin-inline-start'] ?? ''));
    expect(atEdge).toHaveLength(1);
    const cells = [...table().querySelectorAll('tbody tr:first-child .lc-table__cell--phone-detail')];
    expect(cells).toHaveLength(4);
    expect(cells.map((cell) => atEdge[0].selectors.some((selector) => cell.matches(selector)))).toEqual([false, false, false, true]);
  });

  it('ends the sum row with the sum below those numbers, and leaves no gap for a template that renders nothing (4.2)', () => {
    const file = 'table/table.component.scss';
    const list = /^@container lc-table \(width < 560px\)$/;
    const row = '.lc-table--phone-list tfoot tr';
    const cells = (...parts: string[]) => parts.map((part) => `.lc-table__${part}`).join(', ');
    // Behind a number a value without an element has no box, and no text is no item of the line.
    const [rule, ...others] = rulesOf(file).filter(({ body }) => body['display'] === 'contents');
    expect(others).toEqual([]);
    expect(rule.at).toMatch(list);
    expect(rule.selectors).toEqual([`${row} .lc-table__cell--end ~ td:not(${cells('cell--phone-hidden', 'cell--blank', 'select-cell', 'actions-cell')}):not(:has(> :not(.lc-table__phone-label)))`]);
    expect(valuesOf(file, row, list)['text-align']).toBe('end');
    // What comes after the number stands behind the label; `order` needs a box.
    const [detail, meta] = ['.lc-table__cell--phone-detail', '.lc-table__cell--phone-meta'];
    const number = `${detail}.lc-table__cell--end`;
    const after = `${row} ${detail} ~ ${number} ~ :is(${detail}, ${meta}):not(.lc-table__cell--blank, ${number})`;
    expect(valuesOf(file, after, list)).toEqual({ display: 'block', order: '-1' });
    expect(valuesOf(file, `${row} th`, list)).toMatchObject({ order: '-1', flex: '1 1 auto' });
  });

  it('breaks a word longer than its line, in the rows, the sum row, an empty list and the caption (4.2)', () => {
    const rules = rulesOf('table/table.component.scss').filter(({ body }) => body['overflow-wrap'] === 'anywhere');
    const texts = ['cell--phone-title', 'cell--phone-detail', 'cell--phone-meta', 'empty'].map((part) => `.lc-table__${part}`).join(', ');
    // The caption's rule holds in every layout, so also in the list (it had one of its own there).
    expect(rules.map(({ at, selectors }) => [at, selectors])).toEqual([
      ['', ['.lc-table__caption']],
      ['@container lc-table (width < 560px)', [`.lc-table--phone-list > :is(tbody, tfoot) > tr > :is(${texts})`]],
    ]);
    // A hyphen at a place the browser guesses is no help in a list of names: only the caption has one.
    const hyphenated = rulesOf('table/table.component.scss').filter(({ body }) => 'hyphens' in body);
    expect(hyphenated.flatMap(({ selectors }) => selectors)).toEqual(['.lc-table__caption']);
  });

  it('cuts a title after two lines, and at enlarged text it shows all of them (4.2)', () => {
    const file = 'table/table.component.scss';
    const title = '.lc-table--phone-list tbody tr :is(td, th).lc-table__cell--phone-title';
    expect(valuesOf(file, title, /^@container lc-table \(width < 560px\)$/)).toMatchObject({ display: '-webkit-box', '-webkit-line-clamp': '2' });
    // `block`: a `-webkit-box` without a clamp puts each element of the title on a line of its own.
    expect(valuesOf(file, title, /--_lc-text-enlarged.*lc-table \(width < 560px\)$/)).toEqual({ display: 'block', '-webkit-line-clamp': 'none', 'line-clamp': 'none' });
  });

  it('keeps rows and cells for screen readers, and names the values, because the list has no head', () => {
    const row = table().querySelector('tbody tr') as HTMLElement;
    expect(row.getAttribute('role')).toBe('row');
    expect([...row.querySelectorAll('td')].every((cell) => cell.getAttribute('role') === 'cell')).toBe(true);
    expect([...row.querySelectorAll('.lc-table__phone-label')].map((label) => label.textContent)).toEqual(['Number: ', 'Status: ']);
  });

  it('the sum row is one line: its label, and the values with a place and their names', () => {
    host.columns.set(PHONE.map((column, i) => (i === 1 ? { ...column, key: 'title' } : column)));
    host.sum.set({ number: 'Total', status: '2 open', customer: '2' });
    fixture.detectChanges();
    const cells = [...table().querySelectorAll<HTMLElement>('tfoot tr > :not(.lc-table__select-cell)')];
    expect(cells.map((cell) => [cell.tagName, cell.textContent?.trim(), cell.classList.contains('lc-table__cell--blank')])).toEqual([
      ['TH', 'Total', false],
      ['TD', '', true],
      ['TD', 'Status:  2 open', false],
      ['TD', 'Customer:  2', false],
    ]);
    const list = css.slice(css.indexOf('@container lc-table (width < 560px)'));
    expect(list).toMatch(/\.lc-table--phone-list tfoot tr \{\s*display: flex;/);
    expect(list).toMatch(/\.lc-table--phone-list tfoot tr td\.lc-table__cell--blank,\s*\.lc-table--phone-list tfoot tr td\.lc-table__actions-cell \{\s*display: none;/);
    // The caption fills the line; as a table caption it was as narrow as its longest word.
    expect(list).toMatch(/\.lc-table--phone-list,[^{]*\.lc-table--phone-list \.lc-table__caption \{\s*display: block;/);
  });

  it('is a size container only when a column asks for it, and has no list roles then', () => {
    expect(wrapper().classList).toContain('lc-table-wrapper--adaptive');
    host.columns.set([{ key: 'number', label: 'Number' }, { key: 'subject', label: 'Subject' }]);
    fixture.detectChanges();
    expect(wrapper().classList).not.toContain('lc-table-wrapper--adaptive');
    expect(table().classList).not.toContain('lc-table--phone-list');
    expect(table().querySelector('tbody tr')?.hasAttribute('role')).toBe(false);
    expect(table().querySelector('.lc-table__phone-label')).toBeNull();
  });

  it('shows the checkboxes of the list only with phoneSelect', () => {
    expect(table().classList).not.toContain('lc-table--phone-select');
    host.select.set(true);
    fixture.detectChanges();
    expect(table().classList).toContain('lc-table--phone-select');
  });

  it('is a card with framed', () => {
    const element = el().querySelector('lc-table') as HTMLElement;
    expect(element.classList).not.toContain('lc-table-host--framed');
    host.framed.set(true);
    fixture.detectChanges();
    expect(element.classList).toContain('lc-table-host--framed');
    // `clip`, not `hidden`: a scroll container would keep the selection bar from sticking to the page.
    expect(css).toMatch(/:host\(\.lc-table-host--framed\) \{[^}]*overflow: clip;/);
  });

  it('a row link covers its row, and the controls of the row stay above it', () => {
    expect(el().querySelectorAll('tbody a.lc-table__row-link')).toHaveLength(2);
    expect(css).toMatch(/\.lc-table__row-link::after \{\s*content: "";\s*position: absolute;\s*inset: 0;/);
    expect(css).toMatch(/tr:has\(\.lc-table__row-link\) \.lc-table__actions-cell,\s*[^{]*\.lc-table__chevron-btn \{\s*z-index: 1;/);
    expect(css).toMatch(/tr:has\(\.lc-table__row-link:focus-visible\) \{\s*outline: 2px solid/);
  });

  it('hides columns below 560, 760 and 900 px of the table, not of the window', () => {
    for (const [size, width] of [['lg', 900], ['md', 760], ['sm', 560]]) {
      const start = css.indexOf(`@container lc-table (width < ${width}px)`);
      expect(css.slice(start, start + 400)).toContain(`.lc-table__cell--hide-${size}`);
    }
  });

  it('framed: the last visible column keeps the padding of the card when later ones are hidden', () => {
    const rules = css.split('\n').filter((line) => line.includes(':has(~') && line.includes('lc-table-host--framed'));
    expect(rules).toHaveLength(3);
    // The phone list pads its rows itself.
    expect(rules.filter((line) => line.includes(':not(.lc-table--phone-list)'))).toHaveLength(1);
    expect(css.match(/@container lc-table \(560px <= width < (900|760)px\)/g)).toHaveLength(2);
  });

  it('framed: the head of the last column ends where its values end, and the arrow keeps clear of the label', () => {
    // The sortable head outweighs the rule of the edge, so it reads the edge from the cell.
    expect(css).toMatch(/tr > :last-child \{\s*--_lc-table-end: var\(--_lc-table-edge\);\s*padding-inline-end: var\(--_lc-table-edge\);/);
    expect(css).toMatch(/th\.sortable\.lc-table__cell--end \{\s*padding-inline: calc\(var\(--lc-cell-padding\) \+ 0\.875rem\) var\(--_lc-table-end, var\(--lc-cell-padding\)\);/);
    expect(css).toMatch(/th\.sortable:not\(\.lc-table__cell--end\) \{\s*padding-inline-end: calc\(var\(--_lc-table-end, var\(--lc-cell-padding\)\) \+ 0\.875rem\);/);
    expect(css).toMatch(/th\.sortable:not\(\.lc-table__cell--end\) \.sort-indicator \{[^}]*inset-inline-end: var\(--_lc-table-end, var\(--lc-cell-padding\)\);/);
  });

  it('a tree disclosure takes 44 px on touch and stays above a row link', () => {
    expect(css).toMatch(/\(pointer: coarse\) \{\s*\.lc-table \.lc-table__chevron-btn::before \{\s*inset: -12px;/);
    expect(css).toMatch(/tr:has\(\.lc-table__row-link\) \.lc-table__chevron-btn \{\s*z-index: 1;/);
  });

  it('has no axe violations', async () => {
    expect(violations(await audit(el()))).toEqual([]);
  });

  it('is the only layout of a phone: the unused stack class of 3.x is gone (4.1)', () => {
    // No input ever set `lc-table-wrapper--stack`, no cell carried the `data-label` it printed, and
    // its columns were fixed to the right whatever the writing direction.
    expect(css).not.toContain('lc-table-wrapper--stack');
    expect(css).not.toContain('data-label');
  });
});
