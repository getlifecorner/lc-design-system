import { Component, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColorPickerComponent } from './color-picker';
import { DatepickerComponent } from './datepicker';
import { GalleryComponent } from './gallery';
import { KanbanBoardComponent, KanbanMoveEvent } from './kanban-board';
import { MonthGridComponent } from './month-grid';
import { RatingComponent } from './rating';
import { SplitPaneComponent } from './split-pane';
import { StateStripComponent } from './state-strip';
import { TableComponent } from './table';
import { TabComponent, TabsComponent } from './tabs';
import { TimelineComponent } from './timeline';
import { ToggleGroupComponent } from './toggle-group';
import { ToolbarComponent } from './toolbar';
import { TreeViewComponent } from './tree-view';

/**
 * Where the text runs from right to left, the next item stands on the left. The
 * arrow keys follow what is seen (since 4.0): `ArrowLeft` goes on and opens,
 * `ArrowRight` goes back and closes.
 */
@Component({
  imports: [TabsComponent, TabComponent],
  template: `
    <lc-tabs ariaLabel="Project">
      <lc-tab label="Overview">1</lc-tab>
      <lc-tab label="Plan">2</lc-tab>
      <lc-tab label="Files">3</lc-tab>
    </lc-tabs>
  `,
})
class TabsHost {}

@Component({
  imports: [ToolbarComponent],
  template: `<lc-toolbar aria-label="Edit"><button>Cut</button><button>Copy</button><button>Paste</button></lc-toolbar>`,
})
class ToolbarHost {}

describe('arrow keys in a right-to-left page', () => {
  let fixture: ComponentFixture<unknown>;

  function render(component: Type<unknown>, dir: 'ltr' | 'rtl', inputs: Record<string, unknown> = {}): HTMLElement {
    fixture = TestBed.createComponent(component);
    const root = fixture.nativeElement as HTMLElement;
    root.setAttribute('dir', dir);
    document.body.append(root);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return root;
  }

  function press(target: EventTarget, key: string, init: KeyboardEventInit = {}): void {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }));
    fixture.detectChanges();
  }

  afterEach(() => fixture.destroy());

  const NEXT_ITEM: Array<[string, Type<unknown>, string, Record<string, unknown>]> = [
    ['lc-tabs', TabsHost, '[role=tab]', {}],
    ['lc-toolbar', ToolbarHost, 'button', {}],
    ['lc-toggle-group', ToggleGroupComponent, '[role=radio]', {
      options: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }],
      value: 'day',
    }],
    ['lc-color-picker', ColorPickerComponent, '.color-picker__swatch', { swatches: ['#ef4444', '#22c55e', '#1a6a79'], value: '#ef4444' }],
    ['lc-timeline', TimelineComponent, '.timeline__button', {
      items: [{ id: 'a', title: 'Offer' }, { id: 'b', title: 'Order' }, { id: 'c', title: 'Delivery' }],
      orientation: 'horizontal',
      selectable: true,
      selectedId: 'a',
    }],
    ['lc-month-grid', MonthGridComponent, 'button', { year: 2026 }],
  ];

  it.each(NEXT_ITEM)('%s: ArrowLeft goes to the next item, ArrowRight back', (_, component, selector, inputs) => {
    const root = render(component, 'rtl', inputs);
    const items = () => [...root.querySelectorAll<HTMLElement>(selector)];
    items()[0].focus();
    press(items()[0], 'ArrowLeft');
    expect(document.activeElement).toBe(items()[1]);
    press(items()[1], 'ArrowRight');
    expect(document.activeElement).toBe(items()[0]);
  });

  it.each(NEXT_ITEM)('%s: unchanged in a left-to-right page', (_, component, selector, inputs) => {
    const root = render(component, 'ltr', inputs);
    const items = () => [...root.querySelectorAll<HTMLElement>(selector)];
    items()[0].focus();
    press(items()[0], 'ArrowRight');
    expect(document.activeElement).toBe(items()[1]);
    press(items()[1], 'ArrowLeft');
    expect(document.activeElement).toBe(items()[0]);
  });

  it('lc-state-strip: ArrowRight goes back from the last cell', () => {
    const segments = ['1', '2', '3'].map((label) => ({ tone: 'success', label }));
    const root = render(StateStripComponent, 'rtl', { segments });
    const cells = [...root.querySelectorAll<HTMLElement>('[role=gridcell]')];
    cells[2].focus();
    press(cells[2], 'ArrowRight');
    expect(document.activeElement).toBe(cells[1]);
    press(cells[1], 'ArrowLeft');
    expect(document.activeElement).toBe(cells[2]);
  });

  it('lc-rating: ArrowLeft gives one star more, ArrowRight one less', () => {
    const root = render(RatingComponent, 'rtl', { value: 3 });
    const rating = fixture.componentInstance as RatingComponent;
    const stars = () => root.querySelector<HTMLElement>('[tabindex="0"]') ?? (root.querySelector('button, input') as HTMLElement);
    press(stars(), 'ArrowLeft');
    expect(rating.value()).toBe(4);
    press(stars(), 'ArrowRight');
    expect(rating.value()).toBe(3);
  });

  it('lc-tree-view: ArrowLeft opens a folder, ArrowRight closes it', () => {
    const root = render(TreeViewComponent, 'rtl', { nodes: [{ name: 'Plans', id: 'p', children: [{ name: 'Roof', id: 'r' }] }] });
    const rows = () => [...root.querySelectorAll<HTMLElement>('[role=treeitem]')];
    press(rows()[0], 'ArrowLeft');
    expect(rows()).toHaveLength(2);
    press(rows()[0], 'ArrowRight');
    expect(rows()).toHaveLength(1);
  });

  it('lc-table: ArrowRight closes an open group, ArrowLeft opens it', () => {
    const root = render(TableComponent, 'rtl', {
      columns: [{ key: 'title', header: 'Title' }],
      data: [{ id: 1, title: 'Roof garden' }, { id: 2, parentId: 1, title: 'Planting' }],
      idKey: 'id',
      parentKey: 'parentId',
      treeColumn: 'title',
    });
    const rows = () => [...root.querySelectorAll<HTMLElement>('tbody tr')];
    expect(rows()).toHaveLength(2);
    press(rows()[0], 'ArrowRight');
    expect(rows()).toHaveLength(1);
    press(rows()[0], 'ArrowLeft');
    expect(rows()).toHaveLength(2);
  });

  it('lc-kanban-board: Alt + ArrowLeft moves a card to the next column', () => {
    const root = render(KanbanBoardComponent, 'rtl', {
      columns: [
        { id: 'open', title: 'Open', cards: [{ id: 'c1', title: 'Order plants' }] },
        { id: 'done', title: 'Done', cards: [] },
      ],
    });
    const moves: KanbanMoveEvent[] = [];
    (fixture.componentInstance as KanbanBoardComponent).cardMove.subscribe((move) => moves.push(move));
    press(root.querySelector('[aria-keyshortcuts]') as HTMLElement, 'ArrowLeft', { altKey: true });
    expect(moves.map((move) => [move.fromColumnId, move.toColumnId])).toEqual([['open', 'done']]);
  });

  it('lc-split-pane: the first pane stands on the right, so ArrowLeft and a drag to the left widen it', () => {
    const root = render(SplitPaneComponent, 'rtl', { initialSize: 320, step: 20 });
    const separator = root.querySelector('[role=separator]') as HTMLElement;
    const width = () => parseFloat((root.querySelector('.lc-split-pane__pane--start') as HTMLElement).style.flexBasis);
    const before = width();
    press(separator, 'ArrowLeft');
    expect(width()).toBe(before + 20);
    press(separator, 'ArrowRight');
    expect(width()).toBe(before);

    const pointer = (type: string, clientX: number) => {
      const event = new MouseEvent(type, { bubbles: true, clientX });
      Object.defineProperty(event, 'pointerId', { value: 1 });
      separator.dispatchEvent(event);
      fixture.detectChanges();
    };
    pointer('pointerdown', 500);
    pointer('pointermove', 460);
    expect(width()).toBe(before + 40);
    pointer('pointerup', 460);
  });

  it('lc-datepicker: ArrowLeft goes to the next day', () => {
    const root = render(DatepickerComponent, 'rtl', { value: '2026-12-01' });
    const datepicker = fixture.componentInstance as DatepickerComponent;
    const field = root.querySelector('input') as HTMLInputElement;
    datepicker.open();
    fixture.detectChanges();
    press(field, 'ArrowLeft');
    expect(datepicker.selectedDate()?.getDate()).toBe(2);
    press(field, 'ArrowRight');
    expect(datepicker.selectedDate()?.getDate()).toBe(1);
  });

  it('lc-gallery: ArrowLeft shows the next image of the lightbox', () => {
    const items = ['1', '2', '3'].map((n) => ({ src: `/img/${n}.jpg`, alt: `Image ${n}` }));
    const root = render(GalleryComponent, 'rtl', { items });
    const shown = () => root.querySelector('.gallery__lightbox-image')?.getAttribute('src');
    (root.querySelector('.gallery__item') as HTMLElement).click();
    fixture.detectChanges();
    press(document, 'ArrowLeft');
    expect(shown()).toBe('/img/2.jpg');
    press(document, 'ArrowRight');
    expect(shown()).toBe('/img/1.jpg');
  });
});
