import { resolve } from 'path';
import { compile } from 'sass';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableComponent, type TableColumn } from './table.component';

type Callback = () => void;

/** Since 3.65: `TableColumn.sticky` (the first column stays while the table scrolls). */
describe('TableComponent sticky first column', () => {
  let fixture: ComponentFixture<TableComponent>;
  const plain: TableColumn[] = [
    { key: 'line', label: 'Zeile' },
    { key: 'title', label: 'Titel', sortable: true },
  ];
  const sticky: TableColumn[] = [{ ...plain[0], sticky: 'start' }, plain[1]];
  const data = [
    { line: 1, title: 'Pflanzplan abstimmen' },
    { line: 2, title: 'Hochbeete bestellen' },
  ];

  function render(inputs: Record<string, unknown>): HTMLElement {
    fixture = TestBed.createComponent(TableComponent);
    fixture.componentRef.setInput('data', data);
    Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
    fixture.detectChanges();
    return fixture.nativeElement;
  }
  const cells = (host: HTMLElement) => Array.from(host.querySelectorAll<HTMLElement>('.lc-table__cell--sticky'));

  it('marks the first cell of every row and the wrapper', () => {
    const host = render({ columns: sticky, filterable: true, footerRow: { line: 2 } });
    expect(host.querySelector('.lc-table-wrapper--sticky')).not.toBeNull();
    // filter row, head, two rows, footer
    expect(cells(host).length).toBe(5);
    expect(cells(host).every((cell) => cell.parentElement?.firstElementChild === cell)).toBe(true);
  });

  it('takes the selection column with it', () => {
    const host = render({ columns: sticky, selectable: true });
    expect(cells(host).length).toBe(6);
    expect(cells(host).filter((cell) => cell.classList.contains('lc-table__select-cell')).length).toBe(3);
  });

  it('renders the default DOM without the option', () => {
    const host = render({ columns: plain, selectable: true, filterable: true, footerRow: { line: 2 } });
    expect(host.querySelectorAll('[class*="--sticky"]').length).toBe(0);
    expect(host.querySelector('.lc-table-wrapper')?.hasAttribute('style')).toBe(false);
    const stickyHost = render({ columns: sticky, selectable: true, filterable: true, footerRow: { line: 2 } });
    const strip = (html: string) =>
      html.replace(/ ?lc-table(__cell|-wrapper)--sticky/g, '').replace(/ class=""/g, '').replace(/(id|for|name|aria-labelledby|aria-controls)="[^"]*"/g, '');
    expect(strip(stickyHost.innerHTML)).toBe(strip(host.innerHTML));
  });

  it.each([
    ['on another column', { columns: [plain[0], { ...plain[1], sticky: 'start' }] }],
    ['with responsive=false', { columns: sticky, responsive: false }],
    ['in an empty table', { columns: sticky, data: [] }],
    ['without columns', { columns: [] }],
  ])('has no effect %s', (_name, inputs) => {
    expect(render(inputs).querySelectorAll('[class*="--sticky"]').length).toBe(0);
  });

  describe('measured', () => {
    const original = globalThis.ResizeObserver;
    let notify: Callback[];
    let observed: string[];
    let disconnected: number;
    beforeEach(() => {
      notify = [];
      observed = [];
      disconnected = 0;
      globalThis.ResizeObserver = class {
        constructor(callback: Callback) {
          notify.push(callback);
        }
        observe = (element: Element) => void observed.push(element.tagName);
        unobserve = jest.fn();
        disconnect = () => void disconnected++;
      } as unknown as typeof ResizeObserver;
    });
    afterEach(() => {
      globalThis.ResizeObserver = original;
    });

    function measure(host: HTMLElement, wrapper: number, widths: number[]) {
      const box = host.querySelector<HTMLElement>('.lc-table-wrapper') as HTMLElement;
      Object.defineProperty(box, 'clientWidth', { value: wrapper, configurable: true });
      host
        .querySelectorAll<HTMLElement>('thead tr:last-child > th')
        .forEach((cell, i) => Object.defineProperty(cell, 'offsetWidth', { value: widths[i] ?? 100, configurable: true }));
      notify[notify.length - 1]();
      fixture.detectChanges();
      return box;
    }

    it('scrolls a focused control clear of the sticky columns', () => {
      const host = render({ columns: sticky, selectable: true });
      const box = measure(host, 328, [44, 120]);
      expect(box.style.getPropertyValue('scroll-padding-inline-start')).toBe('164px');
      expect(cells(host).length).toBe(6);
    });

    it.each([
      ['partly beneath the sticky column', 'ltr', { left: 80, right: 180 }, 260],
      ['partly behind the end edge', 'ltr', { left: 250, right: 350 }, 322],
      ['fully visible', 'ltr', { left: 130, right: 230 }, 300],
      ['wider than the free room', 'ltr', { left: 130, right: 430 }, 310],
      ['partly beneath the sticky column in RTL', 'rtl', { left: 150, right: 250 }, 342],
    ])('a control reached by keyboard and %s', (_case, dir, box, scrollLeft) => {
      const host = render({ columns: sticky });
      const wrapper = measure(host, 328, [120]);
      wrapper.style.direction = dir;
      wrapper.scrollLeft = 300;
      wrapper.getBoundingClientRect = () => ({ left: 0, right: 328 }) as DOMRect;
      const head = host.querySelectorAll<HTMLElement>('thead th')[1];
      head.getBoundingClientRect = () => box as DOMRect;
      const matches = head.matches.bind(head);
      let keyboard = false;
      head.matches = ((selector: string) => (selector === ':focus-visible' ? keyboard : matches(selector))) as typeof head.matches;
      head.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      expect(wrapper.scrollLeft).toBe(300);
      keyboard = true;
      head.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      expect(wrapper.scrollLeft).toBe(scrollLeft);
    });

    it('lets a column above 60 % of the width scroll, and takes it back when there is room', () => {
      const host = render({ columns: sticky });
      const box = measure(host, 328, [200]);
      expect(cells(host).length).toBe(0);
      expect(box.classList.contains('lc-table-wrapper--sticky')).toBe(false);
      expect(box.style.getPropertyValue('scroll-padding-inline-start')).toBe('');
      measure(host, 800, [200]);
      expect(cells(host).length).toBe(3);
      expect(box.style.getPropertyValue('scroll-padding-inline-start')).toBe('200px');
    });

    it('stops observing with the option and with the table', () => {
      // Stated reason (4.1): a responsive table also watches whether it scrolls, with an
      // observer of its own that stays until the table goes. The one of the option is the second.
      render({ columns: sticky });
      expect(notify.length).toBe(2);
      fixture.componentRef.setInput('columns', plain);
      fixture.detectChanges();
      expect(disconnected).toBe(1);
      render({ columns: sticky });
      fixture.destroy();
      expect(disconnected).toBe(3);
    });

    it('observes no column without the option', () => {
      // Stated reason (4.1): the scroll area is watched in every responsive table, the columns only with the option.
      render({ columns: plain });
      expect(observed).toEqual(['DIV', 'TABLE']);
      observed.length = 0;
      render({ columns: plain, responsive: false });
      expect(observed).toEqual([]);
    });
  });

  describe('styles', () => {
    const css = compile(resolve(__dirname, 'table.component.scss')).css;
    const block = css.slice(css.indexOf('.lc-table-wrapper--sticky'), css.indexOf('.lc-table__bar-cell'));

    it('hangs every rule on the sticky class', () => {
      const selectors = block.replace(/\/\*[\s\S]*?\*\//g, '').match(/^[^\n{}@]*[{,]$/gm) ?? [];
      const tints = /^\.lc-table(--striped|--hoverable|--clickable)? (tbody|thead)/;
      expect(selectors.length).toBeGreaterThan(8);
      for (const selector of selectors) expect(selector.includes('--sticky') || tints.test(selector.trim())).toBe(true);
    });

    it('gives the cells an opaque ground and a divider', () => {
      expect(block).toContain('background-color: var(--lc-surface);');
      expect(block).toContain('background-clip: padding-box;');
      // 4.0: the hairline of the row borders; the divider marks no control.
      expect(block).toContain('border-inline-end: 1px solid var(--lc-hairline);');
      expect(block).toMatch(/forced-colors: active[\s\S]*background-color: Canvas;/);
    });

    it('drops the ground and the divider in the phone list', () => {
      const phone = css.slice(css.indexOf('@container lc-table (width < 560px)'));
      // The label of the sum row is a line of the list too (its cell is a `th`).
      // Stated reason (4.1): the cell that names a row may be a `th` in the body too.
      const both = (after = '') =>
        ['tbody tr :is\\(td, th\\)', 'tfoot tr th'].map((cell) => `\\.lc-table--phone-list ${cell}\\.lc-table__cell--sticky${after}`).join(',\\s*');
      expect(phone).toMatch(new RegExp(`${both()} \\{\\s*position: static;\\s*background: none;\\s*\\}`));
      expect(phone).toMatch(new RegExp(`${both('::after')} \\{\\s*content: none;\\s*\\}`));
    });
  });
});
