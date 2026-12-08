import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { audit, violations } from '../../testing/axe-jsdom';
import { TableComponent, type ActionClickEvent, type TableAction, type TableColumn } from './table.component';

/**
 * 3.58 (request 079, finance-intelligence quellen-2026-12-08 row 1):
 * `TableAction.loading` passes `lc-button`'s busy state through (spinner,
 * keeps width and focus, no events), `focusAction(rowId, actionKey)` focuses a
 * row's action after the next render, and K-1: in tree mode Enter and Space on
 * a nested button are the button's (no `rowClick`, no cancelled click).
 */
const columns: TableColumn[] = [
  { key: 'name', label: 'Quelle' },
  { key: 'status', label: 'Status' },
];
const flat = [
  { id: 'plan', name: 'Plan', status: 'Läuft' },
  { id: 'ist', name: 'Ist', status: 'Bereit' },
  { id: 'prognose', name: 'Prognose', status: 'Bereit' },
];
const tree = [
  { id: 'g', parentId: '', name: 'Gruppe', status: '' },
  { id: 'plan', parentId: 'g', name: 'Plan', status: 'Läuft' },
  { id: 'ist', parentId: 'g', name: 'Ist', status: 'Bereit' },
];
const upload = (extra: Partial<TableAction> = {}): TableAction => ({
  key: 'upload',
  label: 'Hochladen',
  icon: 'upload',
  ariaLabel: (row) => `Hochladen: ${row['name']}`,
  ...extra,
});

describe('lc-table — TableAction.loading and focusAction (3.58, request 079)', () => {
  let fixture: ComponentFixture<TableComponent>;
  let outside: HTMLButtonElement;
  let rowClicks: Record<string, unknown>[];
  let actionClicks: ActionClickEvent[];
  const busy = signal(new Set(['plan']));

  const el = () => fixture.nativeElement as HTMLElement;
  const rowOf = (name: string) =>
    [...el().querySelectorAll<HTMLTableRowElement>('tbody tr')].find((r) => r.textContent?.includes(name)) as HTMLTableRowElement;
  const buttonsOf = (name: string) => [...rowOf(name).querySelectorAll<HTMLButtonElement>('.lc-table__actions button')];
  const buttonOf = (name: string, index = 0) => buttonsOf(name)[index];
  const key = (target: Element, k: string) => {
    const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
  };

  async function create(inputs: Record<string, unknown>): Promise<void> {
    TestBed.configureTestingModule({ imports: [TableComponent] });
    fixture = TestBed.createComponent(TableComponent);
    fixture.componentRef.setInput('columns', columns);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    rowClicks = [];
    actionClicks = [];
    fixture.componentInstance.rowClick.subscribe((r) => rowClicks.push(r));
    fixture.componentInstance.actionClick.subscribe((e) => actionClicks.push(e));
    await render();
  }

  async function render(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  const treeInputs = (actions: TableAction[]) => ({
    data: tree,
    actions,
    idKey: 'id',
    parentKey: 'parentId',
    treeColumn: 'name',
    defaultExpanded: true,
  });

  beforeEach(() => {
    busy.set(new Set(['plan']));
    outside = document.createElement('button');
    outside.textContent = 'outside';
    document.body.appendChild(outside);
    outside.focus();
  });

  afterEach(() => {
    fixture?.destroy();
    outside.remove();
  });

  describe('AC-1: boolean or function of the row', () => {
    it('a function sets loading only on its row and only on that action', async () => {
      await create({
        data: flat,
        idKey: 'id',
        actions: [upload({ loading: (row) => busy().has(row['id'] as string) }), { key: 'details', label: 'Details' }],
      });
      const loading = fixture.debugElement
        .queryAll(By.directive(ButtonComponent))
        .map((d) => (d.componentInstance as ButtonComponent).loading());
      // rows Plan, Ist, Prognose × actions upload, details
      expect(loading).toEqual([true, false, false, false, false, false]);
      expect(buttonOf('Plan').classList.contains('btn-loading')).toBe(true);
      expect(buttonOf('Ist').classList.contains('btn-loading')).toBe(false);
    });

    it('true sets it on every row; the function receives (row, rowIndex)', async () => {
      const seen: [unknown, number][] = [];
      await create({
        data: flat,
        actions: [upload({ loading: true }), { key: 'x', label: 'X', loading: (row, i) => (seen.push([row['id'], i]), false) }],
      });
      expect(flat.map((r) => buttonOf(r.name).getAttribute('aria-busy'))).toEqual(['true', 'true', 'true']);
      // the template reads it twice per row (input and content wrapper)
      expect([...new Map(seen.map(([id, i]) => [id, i])).entries()]).toEqual([
        ['plan', 0],
        ['ist', 1],
        ['prognose', 2],
      ]);
    });

    it('the JSDoc names the field and its default', () => {
      const source = readFileSync(resolve(__dirname, 'table.component.ts'), 'utf8');
      const doc = source.slice(source.indexOf('Busy state of this action'), source.indexOf('loading?: boolean'));
      expect(doc).toContain('@default false');
      expect(doc).toMatch(/the native `disabled` wins and the button leaves the Tab order/);
    });
  });

  describe('AC-2, AC-12: attributes, Tab order, spinner, name', () => {
    beforeEach(() => create({ data: flat, idKey: 'id', actions: [upload({ loading: (row) => busy().has(row['id'] as string) })] }));

    it('aria-disabled and aria-busy, no native disabled, focusable, spinner shown', () => {
      const button = buttonOf('Plan');
      expect(button.getAttribute('aria-disabled')).toBe('true');
      expect(button.getAttribute('aria-busy')).toBe('true');
      expect(button.disabled).toBe(false);
      expect(button.hasAttribute('tabindex')).toBe(false);
      expect(button.tabIndex).toBe(0);
      expect(button.querySelector(':scope > .loading-spinner')).not.toBeNull();
    });

    it('the content is wrapped only while loading, the name stays the row’s ariaLabel', () => {
      const content = buttonOf('Plan').querySelector(':scope > .lc-table__action-content');
      expect(content?.querySelector('lc-icon')).not.toBeNull();
      expect(content?.textContent?.trim()).toBe('Hochladen');
      expect(buttonOf('Plan').getAttribute('aria-label')).toBe('Hochladen: Plan');
      expect(buttonOf('Ist').querySelector('.lc-table__action-content')).toBeNull();
      expect(buttonOf('Ist').getAttribute('aria-busy')).toBe('false');
    });

    it('the table adds no live region', () => {
      expect(el().querySelector('[role=status], [aria-live]')).toBeNull();
    });

    it('axe passes', async () => {
      expect(violations(await audit(el()))).toEqual([]);
    });
  });

  describe('AC-3: a loading action emits nothing', () => {
    const press = (button: HTMLButtonElement) => {
      const events = [key(button, 'Enter'), key(button, ' ')];
      button.click(); // what the browser does after Enter / Space on a button
      return events;
    };

    it('flat, clickable and tree mode: no actionClick, no rowClick', async () => {
      const loading = upload({ loading: (row) => row['id'] === 'plan' });
      for (const inputs of [
        { data: flat, actions: [loading] },
        { data: flat, actions: [loading], clickable: true },
        treeInputs([loading]),
      ]) {
        await create(inputs);
        buttonOf('Plan').focus();
        press(buttonOf('Plan'));
        expect([actionClicks, rowClicks]).toEqual([[], []]);
        fixture.destroy();
        TestBed.resetTestingModule();
      }
    });

    it('K-1: in tree mode Enter and Space on an enabled action are the button’s (actionClick, no rowClick)', async () => {
      await create({ ...treeInputs([upload()]), selectable: true });
      const button = buttonOf('Ist');
      button.focus();
      const [enter, space] = press(button);
      expect(enter.defaultPrevented).toBe(false);
      expect(space.defaultPrevented).toBe(false);
      expect(rowClicks).toEqual([]);
      expect(actionClicks.map((e) => [e.action, e.row['id']])).toEqual([['upload', 'ist']]);
      await render();
      expect(rowOf('Ist').getAttribute('aria-selected')).toBe('false');
    });

    it('K-1: Enter on the chevron is the chevron’s; Enter on the row still emits rowClick; arrows still move', async () => {
      await create(treeInputs([upload()]));
      const chevron = rowOf('Gruppe').querySelector('.lc-table__chevron-btn') as HTMLButtonElement;
      expect(key(chevron, 'Enter').defaultPrevented).toBe(false);
      expect(rowClicks).toEqual([]);
      expect(key(rowOf('Gruppe'), 'Enter').defaultPrevented).toBe(true);
      expect(rowClicks).toEqual([tree[0]]);
      expect(key(buttonOf('Plan'), 'ArrowDown').defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(rowOf('Ist'));
    });
  });

  describe('AC-4: toggling loading keeps the focus', () => {
    it('same button node, focused throughout; the label returns', async () => {
      await create({ data: flat, idKey: 'id', actions: [upload({ loading: (row) => busy().has(row['id'] as string) })] });
      const button = buttonOf('Ist');
      button.focus();
      busy.set(new Set(['plan', 'ist']));
      await render();
      expect(buttonOf('Ist')).toBe(button);
      expect(document.activeElement).toBe(button);
      expect(button.getAttribute('aria-busy')).toBe('true');
      busy.set(new Set());
      await render();
      expect(buttonOf('Ist')).toBe(button);
      expect(document.activeElement).toBe(button);
      expect(button.getAttribute('aria-busy')).toBe('false');
      expect(button.querySelector('.loading-spinner, .lc-table__action-content')).toBeNull();
      expect(button.textContent?.trim()).toBe('Hochladen');
    });
  });

  describe('AC-6: loading + disabled follows lc-button', () => {
    it('native disabled wins: out of the Tab order, focus() and focusAction do not take it', async () => {
      await create({ data: flat, idKey: 'id', actions: [upload({ loading: true, disabled: (row) => row['id'] === 'plan' })] });
      const button = buttonOf('Plan');
      expect(button.disabled).toBe(true);
      expect(button.getAttribute('aria-busy')).toBe('true');
      button.focus();
      expect(document.activeElement).toBe(outside);
      fixture.componentInstance.focusAction('plan', 'upload');
      await render();
      expect(document.activeElement).toBe(outside);
    });
  });

  describe('AC-7: focusAction focuses the named action', () => {
    const actions = [{ key: 'details', label: 'Details', hidden: (row: Record<string, unknown>) => row['id'] === 'ist' }, upload()];

    it('after the next render, in the row with that idKey value', async () => {
      await create({ data: flat, idKey: 'id', actions });
      fixture.componentInstance.focusAction('ist', 'upload');
      expect(document.activeElement).toBe(outside);
      await render();
      // `details` is hidden in Ist: the upload button is that row's first.
      expect(document.activeElement).toBe(buttonOf('Ist', 0));
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Hochladen: Ist');
      fixture.componentInstance.focusAction('prognose', 'details');
      await render();
      expect(document.activeElement).toBe(buttonOf('Prognose', 0));
    });

    it('called before the first render; ids compared as text', async () => {
      TestBed.configureTestingModule({ imports: [TableComponent] });
      fixture = TestBed.createComponent(TableComponent);
      fixture.componentRef.setInput('columns', columns);
      fixture.componentRef.setInput('data', [{ id: 7, name: 'Sieben' }, { id: 8, name: 'Acht' }]);
      fixture.componentRef.setInput('idKey', 'id');
      fixture.componentRef.setInput('actions', [upload()]);
      fixture.componentInstance.focusAction('8', 'upload');
      await render();
      expect(document.activeElement).toBe(buttonOf('Acht'));
    });

    it('a second call before the render replaces the first', async () => {
      await create({ data: flat, idKey: 'id', actions: [upload()] });
      fixture.componentInstance.focusAction('plan', 'upload');
      fixture.componentInstance.focusAction('prognose', 'upload');
      await render();
      expect(document.activeElement).toBe(buttonOf('Prognose'));
    });

    it('a loading action is focused', async () => {
      await create({ data: flat, idKey: 'id', actions: [upload({ loading: (row) => row['id'] === 'plan' })] });
      fixture.componentInstance.focusAction('plan', 'upload');
      await render();
      expect(document.activeElement).toBe(buttonOf('Plan'));
      expect(buttonOf('Plan').getAttribute('aria-busy')).toBe('true');
    });

    it('on a later page, for a row of the current page', async () => {
      await create({ data: flat, idKey: 'id', actions: [upload()], paginate: true, pageSize: 2 });
      (el().querySelector('button[aria-label="Next page"]') as HTMLButtonElement).click();
      await render();
      expect(rowOf('Prognose')).toBeDefined();
      fixture.componentInstance.focusAction('prognose', 'upload');
      await render();
      expect(document.activeElement).toBe(buttonOf('Prognose'));
    });

    it('in tree mode, a child of an expanded group', async () => {
      await create(treeInputs([upload()]));
      fixture.componentInstance.focusAction('ist', 'upload');
      await render();
      expect(document.activeElement).toBe(buttonOf('Ist'));
    });
  });

  describe('AC-8: focusAction misses do nothing and do not throw', () => {
    const hidden = upload({ hidden: (row) => row['id'] === 'ist' });

    it.each([
      ['no idKey', { data: flat, actions: [upload()] }, 'plan', 'upload'],
      ['empty rowId', { data: flat, idKey: 'id', actions: [upload()] }, '', 'upload'],
      ['unknown rowId', { data: flat, idKey: 'id', actions: [upload()] }, 'nope', 'upload'],
      ['unknown action key', { data: flat, idKey: 'id', actions: [upload()] }, 'plan', 'nope'],
      ['action hidden in that row', { data: flat, idKey: 'id', actions: [hidden] }, 'ist', 'upload'],
      ['row on another page', { data: flat, idKey: 'id', actions: [upload()], paginate: true, pageSize: 2 }, 'prognose', 'upload'],
      ['row filtered out', { data: flat, idKey: 'id', actions: [upload()], filterable: true }, 'ist', 'upload'],
      ['row inside a collapsed group', { ...treeInputs([upload()]), defaultExpanded: false }, 'ist', 'upload'],
    ] as [string, Record<string, unknown>, string, string][])('%s', async (_case, inputs, rowId, actionKey) => {
      await create(inputs);
      if (_case === 'row filtered out') {
        (fixture.componentInstance as unknown as { onFilterChange(k: string, v: string): void }).onFilterChange('name', 'Plan');
        await render();
        expect(rowOf('Ist')).toBeUndefined();
        outside.focus();
      }
      expect(() => fixture.componentInstance.focusAction(rowId, actionKey)).not.toThrow();
      await render();
      expect(document.activeElement).toBe(outside);
    });

    it('destroyed before the render: nothing happens', async () => {
      await create({ data: flat, idKey: 'id', actions: [upload()] });
      fixture.componentInstance.focusAction('plan', 'upload');
      fixture.destroy();
      await fixture.whenStable();
      expect(document.activeElement).toBe(outside);
    });
  });

  describe('AC-14: defaults render as before', () => {
    it('an action without loading: lc-button not loading, content projected bare', async () => {
      await create({ data: flat, actions: [upload(), { key: 'r', icon: 'arrow-path', tooltip: 'Refresh' }] });
      const [labelled, iconOnly] = buttonsOf('Plan');
      for (const button of [labelled, iconOnly]) {
        expect(button.className).not.toContain('btn-loading');
        expect(button.getAttribute('aria-busy')).toBe('false');
        expect(button.getAttribute('aria-disabled')).toBe('false');
        expect(button.querySelector('.loading-spinner, .lc-table__action-content')).toBeNull();
      }
      const children = (b: Element) => [...b.childNodes].filter((n) => n.nodeType !== Node.COMMENT_NODE);
      expect(children(labelled).map((n) => n.nodeName)).toEqual(['LC-ICON', '#text']);
      expect(children(labelled)[1].textContent).toBe(' Hochladen ');
      expect(children(iconOnly).map((n) => n.nodeName)).toEqual(['LC-ICON']);
    });
  });

  describe('design §3: the table rules', () => {
    const css = '\n' + compile(resolve(__dirname, 'table.component.scss')).css;
    const rule = (selector: string) => {
      const at = css.indexOf(`\n${selector} {`);
      expect([selector, at > -1]).toEqual([selector, true]);
      return css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at)).trim().replace(/\s+/g, ' ');
    };

    it('spinner centred over the hidden content; no colours, no hooks', () => {
      expect(rule('.lc-table__actions ::ng-deep .btn.btn-loading')).toBe('position: relative;');
      expect(rule('.lc-table__actions ::ng-deep .btn.btn-loading > .loading-spinner')).toBe('position: absolute; inset: 0; margin: auto;');
      expect(rule('.lc-table__action-content')).toBe('display: inline-flex; align-items: center; gap: inherit; visibility: hidden;');
    });
  });
});
