import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { audit, violations } from '../../testing/axe-jsdom';
import { TableSelectionBarDirective } from './table-selection-bar.directive';
import { TableComponent, type SelectionChangeEvent, type TableColumn } from './table.component';

const columns: TableColumn[] = [
  { key: 'number', label: 'Number' },
  { key: 'subject', label: 'Subject' },
];
const data = [
  { number: '#2041', subject: 'Irrigation runs twice at night' },
  { number: '#2042', subject: 'Loose paving slab at the entrance' },
  { number: '#2045', subject: 'Raised bed 3 does not drain' },
];

@Component({
  imports: [TableComponent, TableSelectionBarDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-table
      caption="Tickets"
      idKey="number"
      [columns]="columns"
      [data]="data"
      [selectable]="true"
      [selectRowAriaLabel]="rowLabel()"
      [selectionLabel]="countLabel"
      selectionSkipLabel="To the actions"
      (selectionChange)="selection = $event"
    >
      @if (bar()) {
        <ng-template lcTableSelectionBar let-rows let-clear="clear">
          <button type="button" class="assign" (click)="assigned = rows">Assign</button>
          <button type="button" class="clear" (click)="clear()">Clear</button>
        </ng-template>
      }
    </lc-table>
    <button type="button" class="outside">Outside</button>
  `,
})
class HostComponent {
  readonly columns = columns;
  readonly data = data;
  readonly bar = signal(true);
  readonly rowLabel = signal<string | ((row: Record<string, unknown>, index: number) => string)>((row) => `Select ${row['number']}`);
  readonly countLabel = (count: number): string => (count === 1 ? '1 ticket' : `${count} tickets`);
  selection: SelectionChangeEvent | null = null;
  assigned: Record<string, unknown>[] = [];
}

/** Since 4.0: `lcTableSelectionBar`, the actions for the selected rows. */
describe('lc-table selection bar (4.0)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  const el = (): HTMLElement => fixture.nativeElement;
  const boxes = () => [...el().querySelectorAll<HTMLInputElement>('tbody .lc-table__checkbox')];
  const bar = () => el().querySelector<HTMLElement>('.lc-table__selection');
  const button = (name: string) => el().querySelector<HTMLButtonElement>(`button.${name}`) as HTMLButtonElement;
  const toggle = (index: number) => {
    boxes()[index].click();
    fixture.detectChanges();
  };
  const settle = async () => {
    await new Promise((done) => setTimeout(done));
    fixture.detectChanges();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    // jsdom has no layout
    Element.prototype.scrollIntoView = jest.fn();
    fixture.detectChanges();
  });
  afterEach(() => fixture.nativeElement.remove());

  it('is empty until a row is selected; the status element is there before, so the change is announced', () => {
    expect(bar()?.classList).not.toContain('lc-table__selection--open');
    expect(bar()?.querySelector('[role="status"]')?.textContent).toBe('');
    expect(bar()?.querySelector('button')).toBeNull();

    toggle(2);
    expect(bar()?.classList).toContain('lc-table__selection--open');
    expect(bar()?.querySelector('[role="status"]')?.textContent).toBe('1 ticket');
  });

  it('gives the template the selected rows in data order and a function to clear them', () => {
    toggle(2);
    toggle(0);
    button('assign').click();
    expect(host.assigned.map((row) => row['number'])).toEqual(['#2041', '#2045']);

    button('clear').click();
    fixture.detectChanges();
    expect(host.selection).toEqual({ selected: [], allSelected: false });
    expect(boxes().some((box) => box.checked)).toBe(false);
    expect(bar()?.classList).not.toContain('lc-table__selection--open');
  });

  it('names a row checkbox by a function, or by a text and the row number as before', () => {
    expect(boxes().map((box) => box.getAttribute('aria-label'))).toEqual(['Select #2041', 'Select #2042', 'Select #2045']);
    host.rowLabel.set('Select row');
    fixture.detectChanges();
    expect(boxes().map((box) => box.getAttribute('aria-label'))).toEqual(['Select row 1', 'Select row 2', 'Select row 3']);
  });

  it('gives every selected row a short way to the first action', () => {
    const skips = () => [...el().querySelectorAll<HTMLButtonElement>('.lc-table__to-actions')];
    expect(skips()).toHaveLength(0);
    toggle(1);
    expect(skips().map((skip) => [skip.textContent, skip.closest('tr')?.rowIndex])).toEqual([['To the actions', 2]]);
    skips()[0].click();
    expect(document.activeElement).toBe(button('assign'));

    host.bar.set(false);
    fixture.detectChanges();
    expect(skips()).toHaveLength(0);
    expect(bar()).toBeNull();
  });

  it('keeps the focus in the table when the bar goes away with the last selected row', async () => {
    toggle(0);
    button('clear').focus();
    button('clear').click();
    fixture.detectChanges();
    await settle();
    expect(document.activeElement).toBe(el().querySelector('thead .lc-table__checkbox'));
  });

  it('leaves a focus alone that is somewhere else', async () => {
    toggle(0);
    button('clear').focus();
    button('outside').focus();
    toggle(0);
    await settle();
    expect(document.activeElement).toBe(button('outside'));
  });

  it('has no axe violations with an open bar', async () => {
    toggle(0);
    expect(violations(await audit(el()))).toEqual([]);
  });

  describe('styles', () => {
    const css = compile(resolve(__dirname, 'table.component.scss')).css;
    const body = (selector: string) => css.slice(css.indexOf(`\n${selector} {`)).match(/\{([^}]*)\}/)?.[1].replace(/\s+/g, ' ');

    it('sticks to the lower edge, above a fixed bar by the public hook', () => {
      expect(body('.lc-table__selection')).toMatch(/position: sticky; inset-block-end: var\(--lc-table-selection-inset, 0\);/);
    });

    it('a focused control of a row scrolls clear of the bar (WCAG 2.4.11)', () => {
      expect(css).toMatch(/\.lc-table-wrapper:has\(\+ \.lc-table__selection--open\)[^{]*\{\s*scroll-margin-block-end: calc\(var\(--lc-table-selection-inset, 0px\) \+ 4\.5rem\);/);
    });

    it('the short way is out of sight while it has no focus', () => {
      expect(css).toMatch(/\.lc-table__to-actions:not\(:focus, :active\) \{[^}]*clip-path: inset\(50%\);/);
    });
  });
});
