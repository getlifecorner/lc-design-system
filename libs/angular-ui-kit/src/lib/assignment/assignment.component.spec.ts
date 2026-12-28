import { Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { join } from 'node:path';
import { compile } from 'sass';
import { audit, computedName, violations } from '../../testing/axe-jsdom';
import { AssignmentActionDirective } from './assignment-action.directive';
import {
  AssignmentComponent,
  type AssignmentItem,
  type AssignmentLabels,
  type AssignmentPoolShows,
  type AssignmentSize,
  type AssignmentSlot,
  type AssignmentValue,
} from './assignment.component';

const ITEMS: AssignmentItem[] = [
  { key: 'title', label: 'Title', sample: 'Order the raised beds' },
  { key: 'responsible', label: 'Responsible', sample: 'Ben Ito' },
  { key: 'due', label: 'Due on' },
];
const SLOTS: AssignmentSlot[] = [
  { key: 'task', label: 'Task', required: true, description: 'A short name' },
  { key: 'person', label: 'Person' },
  { key: 'date', label: 'Date' },
  { key: 'project', label: 'Project', disabled: true },
];

@Component({
  standalone: true,
  imports: [AssignmentComponent, AssignmentActionDirective],
  template: `
    <lc-assignment
      poolLabel="Columns"
      slotsLabel="Fields"
      [slots]="slots()"
      [items]="items()"
      [value]="value()"
      (valueChange)="onValue($event)"
      [invalidSlots]="invalid()"
      [labels]="labels()"
      [size]="size()"
      [searchFrom]="searchFrom()"
      [(poolShows)]="poolShows"
    >
      @if (action()) {
        <ng-template lcAssignmentAction let-slot let-item="item">
          <button type="button" class="test-action">{{ slot.label }}: {{ item?.label ?? 'none' }}</button>
        </ng-template>
      }
    </lc-assignment>
  `,
})
class HostComponent {
  readonly slots = signal(SLOTS);
  readonly items = signal(ITEMS);
  readonly value = signal<AssignmentValue>({});
  readonly invalid = signal<Record<string, string | true>>({});
  readonly labels = signal<Partial<AssignmentLabels>>({});
  readonly size = signal<AssignmentSize>('md');
  readonly searchFrom = signal(10);
  readonly poolShows = signal<AssignmentPoolShows>('free');
  readonly action = signal(false);
  readonly emitted: AssignmentValue[] = [];
  /** `true`: the page takes every change back. */
  refuse = false;

  onValue(value: AssignmentValue): void {
    this.emitted.push(value);
    this.value.set(this.refuse ? { ...this.value() } : value);
  }
}

describe('AssignmentComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let root: HTMLElement;

  const create = (setup: (host: HostComponent) => void = () => undefined) => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    setup(host);
    root = fixture.nativeElement as HTMLElement;
    document.body.append(root);
    fixture.detectChanges();
  };
  afterEach(async () => {
    root.remove();
    // The guard against the click that ends a drag goes with the next task.
    await new Promise((resolve) => setTimeout(resolve));
  });

  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const one = <T extends HTMLElement = HTMLElement>(selector: string, from: ParentNode = root) => from.querySelector<T>(selector);
  const all = (selector: string, from: ParentNode = root) => [...from.querySelectorAll<HTMLElement>(selector)];
  const text = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim() ?? null;
  const item = (key: string) => one(`[data-item-key="${key}"]`) as HTMLElement;
  const slot = (key: string) => one(`[data-slot-key="${key}"]`) as HTMLElement;
  const select = (key: string) => one('.lc-select', slot(key)) as HTMLElement;
  /** What the select says, and what the place shows over it. */
  const shown = (key: string) => text(one('.lc-select__value', slot(key)));
  const face = (key: string) => text(one('.lc-assignment__face', slot(key)));
  const pool = () => all('.lc-assignment__item').map((el) => el.dataset['itemKey']);
  const toggle = () => one('.lc-assignment__toggle button');
  const target = (key: string) => one('.lc-assignment__target', slot(key));
  const status = () => text(one('[role="status"]'));
  const key = (element: Element | null, name: string) => {
    const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true });
    element?.dispatchEvent(event);
    return event;
  };
  /** A pointer click (`detail` 1) or a keyboard click (0). */
  const click = async (element: Element | null, detail = 1) => {
    element?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }));
    await settle();
  };
  const pointer = (type: string, element: EventTarget, x: number, y: number, extra: Record<string, unknown> = {}) => {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, buttons: 1, clientX: x, clientY: y, ...extra });
    Object.defineProperties(event, { pointerType: { value: extra['pointerType'] ?? 'mouse' }, pointerId: { value: 1 } });
    element.dispatchEvent(event);
  };
  /** What the next pointer event is over. */
  const under = (element: Element | null) => {
    (document as unknown as { elementFromPoint: unknown }).elementFromPoint = () => element;
  };
  /** Presses `from` and moves 10 px, so the drag runs. */
  const startDrag = async (from: HTMLElement, extra: Record<string, unknown> = {}) => {
    under(null);
    pointer('pointerdown', from, 100, 100, extra);
    pointer('pointermove', document, 110, 100, extra);
    await settle();
  };
  const dropOn = async (element: Element | null) => {
    under(element);
    pointer('pointermove', document, 200, 200);
    await settle();
    pointer('pointerup', document, 200, 200, { buttons: 0 });
    await settle();
  };

  describe('structure', () => {
    it('names the pool, the slots and every select, and describes them', () => {
      create((h) => h.value.set({ task: 'title' }));
      const group = one('.lc-assignment__pool') as HTMLElement;
      expect(group.getAttribute('role')).toBe('group');
      expect(computedName(root, group)).toBe('Columns');
      expect(text(document.getElementById(group.getAttribute('aria-describedby') ?? ''))).toBe('Select an item, then a slot, or drag it with the mouse.');
      expect(all('ul').map((list) => [list.getAttribute('role'), computedName(root, list)])).toEqual([
        ['list', 'Columns'],
        ['list', 'Fields'],
      ]);
      expect(select('task').getAttribute('aria-label')).toBe('Task');
      const ids = (select('task').getAttribute('aria-describedby') ?? '').split(' ');
      expect(ids.map((id) => text(document.getElementById(id)))).toEqual(['Order the raised beds', 'Required', 'A short name']);
      expect(select('person').hasAttribute('aria-describedby')).toBe(false);
    });

    it('names an item by label, sample and use count', () => {
      create((h) => {
        h.value.set({ task: 'title', person: 'title', date: 'responsible' });
        h.poolShows.set('all');
      });
      expect(computedName(root, item('title'))).toBe('Title Order the raised beds, In use: 2');
      expect(text(one('.lc-assignment__count', item('title')))).toBe('2×');
      expect(computedName(root, item('responsible'))).toBe('Responsible Ben Ito, In use: 1');
      expect(one('.lc-assignment__count lc-icon', item('responsible'))).not.toBeNull();
      expect(one('.lc-assignment__count', item('due'))).toBeNull();
      expect(item('title').getAttribute('aria-pressed')).toBe('false');
    });

    it('marks filled, disabled and invalid slots and sizes the selects', () => {
      create((h) => {
        h.value.set({ task: 'title' });
        h.invalid.set({ person: 'Choose a person.', date: '' });
        h.size.set('lg');
      });
      expect(slot('task').className).toBe('lc-assignment__slot lc-assignment__slot--filled');
      expect(slot('project').className).toBe('lc-assignment__slot lc-assignment__slot--disabled');
      expect(slot('person').className).toBe('lc-assignment__slot lc-assignment__slot--invalid');
      expect(slot('date').className).toBe('lc-assignment__slot');
      expect(select('person').getAttribute('aria-invalid')).toBe('true');
      expect(text(document.getElementById(select('person').getAttribute('aria-describedby') ?? ''))).toBe('Choose a person.');
      expect(select('task').classList).toContain('lc-select--lg');
      expect(one('.lc-assignment')?.classList).toContain('lc-assignment--lg');
      expect(select('project').getAttribute('aria-disabled')).toBe('true');
      expect(shown('project')).toBe('Not assignable');
      expect(shown('date')).toBe('Drop or choose an item');
    });

    it('renders the values with the first change detection, so they are in prerendered HTML', () => {
      create((h) => h.value.set({ task: 'title' }));
      expect(shown('task')).toBe('Title');
      expect(face('task')).toBe('Title Order the raised beds');
    });

    it('shows the item in its place without repeating it to assistive technology', () => {
      create((h) => h.value.set({ task: 'title', project: 'due' }));
      expect(all('.lc-assignment__face').map((el) => el.getAttribute('aria-hidden'))).toEqual(['true', 'true', 'true', 'true']);
      expect(face('person')).toBe('Drop or choose an item');
      expect(face('project')).toBe('Due on');
      expect(one('.lc-assignment__face .lc-assignment__lock', slot('project'))).not.toBeNull();
    });

    it('shows a long sample in full', () => {
      const sample = 'x'.repeat(60);
      create((h) => {
        h.items.set([{ key: 'a', label: 'Customer', sample }]);
        h.value.set({ task: 'a' });
      });
      expect(face('task')).toBe(`Customer ${sample}`);
    });

    it('puts an error into the empty place, and below the item of a filled one', () => {
      create((h) => {
        h.value.set({ task: 'title' });
        h.invalid.set({ task: 'Choose another one.', person: 'Choose a person.' });
      });
      expect(one('.lc-assignment__face', slot('person'))).toBeNull();
      expect(text(one('[role="alert"]', slot('person')))).toBe('Choose a person.');
      expect(face('task')).toBe('Title Order the raised beds');
      expect(text(one('[role="alert"]', slot('task')))).toBe('Choose another one.');
    });

    it('`true` marks an empty slot with the short text and its name, until the slot is filled (4.1)', async () => {
      create((h) => {
        h.value.set({ task: 'title', person: 'gone' });
        h.invalid.set({ task: true, person: true, date: 'Choose a date.' });
      });
      const alert = (name: string) => one('[role="alert"]', slot(name));
      // A filled slot misses nothing.
      expect([slot('task').className, alert('task'), select('task').getAttribute('aria-invalid')]).toEqual([
        'lc-assignment__slot lc-assignment__slot--filled',
        null,
        null,
      ]);
      expect(slot('person').className).toBe('lc-assignment__slot lc-assignment__slot--invalid');
      expect(one('.lc-assignment__face', slot('person'))).toBeNull();
      // Announced with the slot's name, because the text is the same at every slot; seen without it.
      expect(text(alert('person'))).toBe('Person: Choose an item');
      expect(text(one('.lc-assignment__sr-only', alert('person') as HTMLElement))).toBe('Person:');
      expect(text(one('.lc-assignment__error-text', slot('person')))).toBe('Choose an item');
      expect(select('person').getAttribute('aria-invalid')).toBe('true');
      expect(select('person').getAttribute('aria-describedby')).toBe(alert('person')?.id);
      // A message of the page stays as it is.
      expect(text(alert('date'))).toBe('Choose a date.');

      host.labels.set({ missing: 'Element wählen' });
      await settle();
      expect(text(alert('person'))).toBe('Person: Element wählen');
      expect(violations(await audit(root))).toEqual([]);

      // `invalidSlots` still says `true`.
      host.value.set({ task: null, person: 'due' });
      await settle();
      expect([alert('person'), select('person').getAttribute('aria-invalid')]).toEqual([null, null]);
      expect(text(alert('task'))).toBe('Task: Element wählen');
    });

    it('shows the trailing action per slot with the slot and what it holds', () => {
      create((h) => {
        h.value.set({ task: 'title' });
        h.action.set(true);
      });
      expect(all('.lc-assignment__action').map(text)).toEqual(['Task: Title', 'Person: none', 'Date: none', 'Project: none']);
      expect(one('.lc-assignment__slots--action')).not.toBeNull();
    });

    // Below 36rem the action is painted in the line of the label; who tabs or listens meets it after the field.
    it('keeps label, field, action in the DOM, and one column for all groups only with a template', () => {
      create((h) => h.action.set(true));
      expect([...slot('task').children].map((child) => child.className.split(' ')[0])).toEqual(['lc-assignment__slot-text', 'lc-assignment__drop', 'lc-assignment__action']);
      expect(one('.lc-assignment__groups')?.classList).toContain('lc-assignment__groups--action');
      host.action.set(false);
      fixture.detectChanges();
      expect(one('.lc-assignment__groups')?.classList).not.toContain('lc-assignment__groups--action');
      expect(one('.lc-assignment__slots--action')).toBeNull();
    });

    it('has no axe violation at rest and while an item is picked', async () => {
      create((h) => {
        h.value.set({ task: 'title' });
        h.invalid.set({ person: 'Choose a person.' });
        h.searchFrom.set(3);
      });
      expect(violations(await audit(root))).toEqual([]);
      await click(item('due'));
      expect(violations(await audit(root))).toEqual([]);
    });
  });

  describe('rules', () => {
    it('keeps a key that is not in the items and shows an empty slot', async () => {
      create((h) => h.value.set({ task: 'gone', person: 'title' }));
      expect(shown('task')).toBe('Drop or choose an item');
      expect(slot('task').classList).not.toContain('lc-assignment__slot--filled');
      await click(one('.lc-select__clear', slot('person')));
      expect(host.emitted).toEqual([{ task: 'gone', person: null }]);
    });

    it('drops an item the page removes from pool, options and slot', () => {
      create((h) => h.value.set({ task: 'title' }));
      host.items.set(ITEMS.slice(1));
      fixture.detectChanges();
      expect(root.textContent).not.toContain('Order the raised beds');
      expect(shown('task')).toBe('Drop or choose an item');
    });

    it('keeps the key of an item the page removes, and shows the item again when it is back', async () => {
      create((h) => h.value.set({ task: 'title' }));
      host.items.set(ITEMS.slice(1));
      await settle();
      expect(host.emitted).toEqual([]);
      expect(host.value()).toEqual({ task: 'title' });
      host.items.set(ITEMS);
      await settle();
      expect(host.emitted).toEqual([]);
      expect(face('task')).toBe('Title Order the raised beds');
    });

    it('emits a new object for every change and leaves the old one alone', async () => {
      const before: AssignmentValue = { task: 'title' };
      create((h) => h.value.set(before));
      await click(item('due'));
      await click(target('person'));
      expect(host.emitted).toEqual([{ task: 'title', person: 'due' }]);
      expect(before).toEqual({ task: 'title' });
    });

    it('shows the old item again when the page takes a change back', async () => {
      create((h) => {
        h.value.set({ task: 'title' });
        h.refuse = true;
      });
      await click(one('.lc-select__clear', slot('task')));
      expect(host.emitted).toEqual([{ task: null }]);
      expect(face('task')).toBe('Title Order the raised beds');
    });

    it('renders empty lists and an empty pool without throwing', () => {
      create((h) => {
        h.items.set([]);
        h.slots.set([]);
      });
      expect(text(one('.lc-assignment__none'))).toBe('No items');
      expect(all('.lc-assignment__slot')).toHaveLength(0);
    });
  });

  describe('pool', () => {
    it('shows the items no slot holds, and the others with the button', async () => {
      create();
      expect(pool()).toEqual(['title', 'responsible', 'due']);
      expect(text(one('.lc-assignment__pool .lc-assignment__tally'))).toBe('3 free');
      // With nothing in use both views are the same.
      expect(toggle()).toBeNull();

      host.value.set({ task: 'title', person: 'title' });
      await settle();
      expect(pool()).toEqual(['responsible', 'due']);
      expect(text(one('.lc-assignment__pool .lc-assignment__tally'))).toBe('2 free');
      expect(text(toggle())).toBe('Show all 3');

      await click(toggle());
      expect(host.poolShows()).toBe('all');
      expect(pool()).toEqual(['title', 'responsible', 'due']);
      expect(item('title').classList).toContain('lc-assignment__item--used');
      expect(text(toggle())).toBe('Show free only');
      await click(toggle());
      expect(host.poolShows()).toBe('free');
      expect(pool()).toEqual(['responsible', 'due']);
    });

    it('says when every item is in a slot, and when there is none', async () => {
      create((h) => h.value.set({ task: 'title', person: 'responsible', date: 'due' }));
      expect(pool()).toEqual([]);
      expect(text(one('.lc-assignment__none'))).toBe('All items are assigned.');
      expect(one('.lc-assignment__none lc-icon')).not.toBeNull();
      expect(text(one('.lc-assignment__pool .lc-assignment__tally'))).toBe('0 free');

      host.items.set([]);
      await settle();
      expect(text(one('.lc-assignment__none'))).toBe('No items');
      expect(one('.lc-assignment__none lc-icon')).toBeNull();
      expect(one('.lc-assignment__pool .lc-assignment__tally')).toBeNull();
      expect(toggle()).toBeNull();
    });

    it('searches the free items only, and all of them while all are shown', async () => {
      create((h) => {
        h.searchFrom.set(3);
        h.value.set({ task: 'title' });
      });
      const search = one<HTMLInputElement>('.lc-assignment__search') as HTMLInputElement;
      search.value = 'title';
      search.dispatchEvent(new Event('input'));
      await settle();
      expect(pool()).toEqual([]);
      expect(text(one('.lc-assignment__none'))).toBe('No matching items');
      host.poolShows.set('all');
      await settle();
      expect(pool()).toEqual(['title']);
    });
  });

  describe('groups', () => {
    const GROUPED: AssignmentSlot[] = [
      { key: 'task', label: 'Task', required: true, group: 'Work' },
      { key: 'person', label: 'Person', group: 'Who' },
      { key: 'date', label: 'Date', required: true, group: 'Work' },
    ];
    const tally = () => all('.lc-assignment__main .lc-assignment__tally').map(text);

    it('counts the filled slots, with a ring until all are filled', async () => {
      create((h) => h.value.set({ task: 'title' }));
      expect(tally()).toEqual(['1 of 4 assigned']);
      expect((one('.lc-assignment__ring') as HTMLElement).style.getPropertyValue('--_share')).toBe('0.25');
      host.value.set({ task: 'title', person: 'title', date: 'due', project: 'due' });
      await settle();
      expect(tally()).toEqual(['4 of 4 assigned']);
      expect(one('.lc-assignment__ring')).toBeNull();
      expect(one('.lc-assignment__main .lc-assignment__done')).not.toBeNull();
    });

    it('puts slots with the same `group` under one heading, in the order of their first slot', () => {
      create((h) => {
        h.slots.set(GROUPED);
        h.value.set({ task: 'title', person: 'responsible' });
      });
      expect(all('.lc-assignment__group-label').map(text)).toEqual(['Work', 'Who']);
      expect(tally()).toEqual(['1 of 2 assigned', '1 of 1 assigned']);
      expect(all('.lc-assignment__slot').map((el) => el.dataset['slotKey'])).toEqual(['task', 'date', 'person']);
      expect(all('.lc-assignment__slots').map((list) => computedName(root, list))).toEqual(['Fields Work', 'Fields Who']);
      expect(one('.lc-assignment__groups--split')).not.toBeNull();
    });

    it('says "Required" once in the heading of a group of required slots, and still describes each select', () => {
      create((h) => h.slots.set(GROUPED));
      expect(all('.lc-assignment__required').map(text)).toEqual(['Required']);
      expect(text(one('.lc-assignment__title--group .lc-assignment__required'))).toBe('Required');
      for (const name of ['task', 'date']) {
        expect(text(document.getElementById(select(name).getAttribute('aria-describedby') ?? ''))).toBe('Required');
      }
      expect(select('person').hasAttribute('aria-describedby')).toBe(false);
    });

    it('does not repeat "Required" in a group that is called so', () => {
      create((h) => h.slots.set([{ key: 'task', label: 'Task', required: true, group: 'Required' }]));
      expect(one('.lc-assignment__required')).toBeNull();
      expect(text(document.getElementById(select('task').getAttribute('aria-describedby') ?? ''))).toBe('Required');
    });

    it('has no axe violation', async () => {
      create((h) => {
        h.slots.set(GROUPED);
        h.value.set({ task: 'title' });
        h.invalid.set({ date: 'Choose a date.' });
      });
      expect(violations(await audit(root))).toEqual([]);
    });
  });

  describe('select path', () => {
    const openList = async (name: string) => {
      select(name).click();
      await settle();
      return [...document.querySelectorAll<HTMLElement>('.lc-select__option')];
    };

    it('assigns, replaces and announces', async () => {
      create();
      (await openList('task'))[0].click();
      await settle();
      expect(host.emitted.at(-1)).toEqual({ task: 'title' });
      expect(status()).toBe('Title assigned to Task.');
      (await openList('task'))[2].click();
      await settle();
      expect(host.emitted.at(-1)).toEqual({ task: 'due' });
      expect(status()).toBe('Due on assigned to Task. Title replaced.');
    });

    const closeList = async (name: string) => {
      key(select(name), 'Escape');
      await settle();
    };

    it('offers the free items and the one the slot holds, in the order of the items; with the whole pool all (4.1)', async () => {
      create((h) => h.value.set({ task: 'title', person: 'due' }));
      const offered = async (name: string) => {
        const list = (await openList(name)).map((option) => [text(option), option.getAttribute('aria-selected')]);
        await closeList(name);
        return list;
      };
      expect(await offered('task')).toEqual([['Title Order the raised beds', 'true'], ['Responsible Ben Ito', 'false']]);
      expect(await offered('person')).toEqual([['Responsible Ben Ito', 'false'], ['Due on', 'true']]);
      expect(await offered('date')).toEqual([['Responsible Ben Ito', 'false']]);

      host.poolShows.set('all');
      await settle();
      expect((await offered('date')).map(([name]) => name)).toEqual(['Title Order the raised beds', 'Responsible Ben Ito', 'Due on']);
      expect(host.emitted).toEqual([]);
    });

    it('an item in two slots stays in both lists, and is free only when both are empty (4.1)', async () => {
      create((h) => h.value.set({ task: 'title', person: 'title' }));
      expect((await openList('person')).map(text)).toContain('Title Order the raised beds');
      await closeList('person');
      expect((await openList('date')).map(text)).toEqual(['Responsible Ben Ito', 'Due on']);
      await closeList('date');
      host.value.set({ person: 'title' });
      await settle();
      expect((await openList('task')).map(text)).toEqual(['Responsible Ben Ito', 'Due on']);
      await closeList('task');
      host.value.set({});
      await settle();
      expect((await openList('date')).map(text)).toHaveLength(3);
    });

    it('takes a free item by keyboard and by tap, and gives the old one back to the pool (4.1)', async () => {
      create((h) => h.value.set({ task: 'title' }));
      select('task').focus();
      key(select('task'), 'Enter');
      await settle();
      key(select('task'), 'End');
      key(select('task'), 'Enter');
      await settle();
      expect(host.value()).toEqual({ task: 'due' });
      expect(pool()).toEqual(['title', 'responsible']);
      expect(face('task')).toBe('Due on');

      await click((await openList('person'))[0]);
      expect(host.value()).toEqual({ task: 'due', person: 'title' });
      expect(pool()).toEqual(['responsible']);
    });

    it('says why a list is empty: nothing free, nothing found, no items; the search counts all items (4.1)', async () => {
      create((h) => {
        h.value.set({ task: 'title', person: 'responsible', project: 'due' });
        h.searchFrom.set(3);
      });
      expect((await openList('date')).map(text)).toEqual(['All items are assigned.']);
      await closeList('date');

      expect((await openList('task')).map(text)).toEqual(['Title Order the raised beds']);
      const search = document.querySelector<HTMLInputElement>('.lc-select__search-input') as HTMLInputElement;
      search.value = 'zzz';
      search.dispatchEvent(new Event('input'));
      await settle();
      expect([...document.querySelectorAll('.lc-select__option')].map(text)).toEqual(['No matching items']);
      key(search, 'Escape');
      await settle();

      host.items.set([]);
      await settle();
      expect((await openList('date')).map(text)).toEqual(['No items']);
    });

    it('empties a slot with ×, named by item and slot, and keeps the focus at the slot', async () => {
      create((h) => h.value.set({ task: 'title' }));
      const clear = one('.lc-select__clear', slot('task')) as HTMLElement;
      expect(clear.getAttribute('aria-label')).toBe('Remove Title from Task');
      clear.focus();
      await click(clear);
      expect(host.emitted).toEqual([{ task: null }]);
      expect(status()).toBe('Title removed from Task.');
      expect(document.activeElement).toBe(select('task'));
    });

    it.each(['Enter', ' '])('empties a slot with "%s" on the ×: the list stays closed, the focus goes to the select', async (name) => {
      create((h) => h.value.set({ task: 'title', person: 'due' }));
      const clear = one('.lc-select__clear', slot('task')) as HTMLElement;
      clear.focus();
      // A browser clicks the button unless a handler took the key.
      expect(key(clear, name).defaultPrevented).toBe(false);
      await click(clear, 0);
      expect(host.emitted).toEqual([{ task: null, person: 'due' }]);
      expect(status()).toBe('Title removed from Task.');
      expect(document.querySelector('.lc-select__option')).toBeNull();
      expect(document.activeElement).toBe(select('task'));
    });

    it.each(['Tab', 'b'])('"%s" on an open select moves into its search field, Escape closes and returns the focus', async (name) => {
      create((h) => h.items.set(Array.from({ length: 256 }, (_, n) => ({ key: `c${n}`, label: `Column ${n}`, sample: n === 7 ? 'Ben Ito' : undefined }))));
      select('task').focus();
      key(select('task'), 'Enter');
      await settle();
      key(select('task'), name);
      const search = document.querySelector<HTMLInputElement>('.lc-select__search-input') as HTMLInputElement;
      expect(document.activeElement).toBe(search);
      search.value = 'ben';
      search.dispatchEvent(new Event('input'));
      await settle();
      expect([...document.querySelectorAll('.lc-select__option')].map((el) => text(el))).toEqual(['Column 7 Ben Ito']);
      key(search, 'Escape');
      await settle();
      expect(document.querySelector('.lc-select__option')).toBeNull();
      expect(document.activeElement).toBe(select('task'));
      expect(host.emitted).toEqual([]);
    });

    it('searches from `searchFrom` items, in the pool and in the select', async () => {
      const items = Array.from({ length: 256 }, (_, n) => ({ key: `c${n}`, label: `Column ${n}`, sample: n === 7 ? 'Ben Ito' : undefined }));
      create((h) => h.items.set(items));
      const search = one<HTMLInputElement>('.lc-assignment__search') as HTMLInputElement;
      expect(search.getAttribute('aria-label')).toBe('Search items');
      search.value = 'ben';
      search.dispatchEvent(new Event('input'));
      await settle();
      expect(pool()).toEqual(['c7']);
      search.value = 'zzz';
      search.dispatchEvent(new Event('input'));
      await settle();
      expect(text(one('.lc-assignment__none'))).toBe('No matching items');
      expect(status()).toBe('No matching items');

      expect(await openList('task')).toHaveLength(256);
      const field = document.querySelector<HTMLInputElement>('.lc-select__search-input') as HTMLInputElement;
      expect(field.getAttribute('aria-label')).toBe('Search items');
      field.value = 'column 25';
      field.dispatchEvent(new Event('input'));
      await settle();
      expect(document.querySelectorAll('.lc-select__option')).toHaveLength(7);
    });

    it('offers no search below `searchFrom`', () => {
      create();
      expect(one('.lc-assignment__search')).toBeNull();
      host.searchFrom.set(3);
      fixture.detectChanges();
      expect(one('.lc-assignment__search')).not.toBeNull();
    });
  });

  describe('picking', () => {
    it('marks the item and every slot, and moves nothing', async () => {
      create((h) => {
        h.value.set({ task: 'title', person: 'due' });
        h.poolShows.set('all');
      });
      const rows = () => all('.lc-assignment__slot').length + all('.lc-assignment__entry').length;
      const before = rows();
      await click(item('title'));
      expect(item('title').getAttribute('aria-pressed')).toBe('true');
      expect(item('title').classList).toContain('lc-assignment__item--picked');
      expect(text(target('task'))).toBe('Place here');
      expect(text(target('person'))).toBe('Replace Due on');
      expect(text(target('date'))).toBe('Place here');
      expect(target('project')).toBeNull();
      expect(text(one('.lc-assignment__blocked', slot('project')))).toBe('Not assignable');
      expect(one('.lc-assignment__blocked lc-icon', slot('project'))).not.toBeNull();
      expect(computedName(root, target('person') as HTMLElement)).toBe('Replace Due on Person');
      expect(all('lc-select[inert]')).toHaveLength(4);
      expect(status()).toBe('Title selected. Choose a slot, or press Escape to cancel.');
      expect(text(one('.lc-assignment__hint > :last-child'))).toBe('Title selected. Now choose a slot.');
      expect(rows()).toBe(before);
    });

    it('assigns by tap once and focuses the select of the slot', async () => {
      create();
      item('title').focus();
      await click(item('title'));
      expect(document.activeElement).toBe(item('title'));
      await click(target('person'));
      expect(host.emitted).toEqual([{ person: 'title' }]);
      expect(all('.lc-assignment__target')).toHaveLength(0);
      expect(all('lc-select[inert]')).toHaveLength(0);
      expect(document.activeElement).toBe(select('person'));
    });

    it('switches to another item, and a second tap cancels', async () => {
      create();
      await click(item('title'));
      await click(item('due'));
      expect(all('[aria-pressed="true"]')).toEqual([item('due')]);
      await click(item('due'));
      expect(all('[aria-pressed="true"]')).toEqual([]);
      expect(status()).toBe('Selection cancelled.');
      expect(host.emitted).toEqual([]);
    });

    it('changes and announces nothing on the slot that holds the item already', async () => {
      create((h) => {
        h.value.set({ task: 'title' });
        h.poolShows.set('all');
      });
      await click(item('title'));
      const before = status();
      await click(target('task'));
      expect(host.emitted).toEqual([]);
      expect(status()).toBe(before);
      expect(all('.lc-assignment__target')).toHaveLength(0);
    });

    it('starts from a tap of touch or pen and never drags with them', async () => {
      create();
      for (const pointerType of ['touch', 'pen']) {
        await startDrag(item('title'), { pointerType });
        expect(document.querySelector('.lc-assignment__ghost')).toBeNull();
        pointer('pointerup', document, 110, 100, { pointerType, buttons: 0 });
      }
      await click(item('title'));
      expect(all('.lc-assignment__target')).toHaveLength(3);
    });
  });

  describe('keyboard', () => {
    it('has one tab stop in the pool and moves with the arrows, Home and End', () => {
      create();
      const stops = () => all('.lc-assignment__item').map((el) => el.tabIndex);
      expect(stops()).toEqual([0, -1, -1]);
      item('title').focus();
      expect(key(item('title'), 'ArrowRight').defaultPrevented).toBe(true);
      fixture.detectChanges();
      expect(document.activeElement).toBe(item('responsible'));
      expect(stops()).toEqual([-1, 0, -1]);
      key(item('responsible'), 'End');
      expect(document.activeElement).toBe(item('due'));
      key(item('due'), 'ArrowDown');
      expect(document.activeElement).toBe(item('due'));
      key(item('due'), 'ArrowUp');
      expect(document.activeElement).toBe(item('responsible'));
      key(item('responsible'), 'Home');
      expect(document.activeElement).toBe(item('title'));
      expect(key(item('title'), 'a').defaultPrevented).toBe(false);
    });

    it('mirrors the left and right arrows in RTL', () => {
      create();
      // jsdom doesn't inherit `direction`.
      (one('lc-assignment') as HTMLElement).style.direction = 'rtl';
      item('title').focus();
      key(item('title'), 'ArrowLeft');
      expect(document.activeElement).toBe(item('responsible'));
      key(item('responsible'), 'ArrowRight');
      expect(document.activeElement).toBe(item('title'));
    });

    it('goes to the first empty slot, moves between the slots that take the item, and then on to the next item', async () => {
      create((h) => h.value.set({ task: 'due' }));
      item('title').focus();
      await click(item('title'), 0);
      expect(document.activeElement).toBe(target('person'));
      expect(all('.lc-assignment__target').map((el) => el.tabIndex)).toEqual([-1, 0, -1]);
      key(target('person'), 'ArrowUp');
      expect(document.activeElement).toBe(target('task'));
      key(target('task'), 'End');
      expect(document.activeElement).toBe(target('date'));
      await click(target('date'), 0);
      expect(host.emitted).toEqual([{ task: 'due', date: 'title' }]);
      // The item is in use now and no longer among the free ones.
      expect(document.activeElement).toBe(item('responsible'));
    });

    it('returns to the item while the pool shows all, and goes to the slot after the last free one', async () => {
      create((h) => {
        h.value.set({ task: 'due', person: 'responsible' });
        h.poolShows.set('all');
      });
      await click(item('title'), 0);
      await click(target('date'), 0);
      expect(document.activeElement).toBe(item('title'));

      host.poolShows.set('free');
      host.value.set({ task: 'due', person: 'responsible' });
      await settle();
      expect(pool()).toEqual(['title']);
      await click(item('title'), 0);
      await click(target('date'), 0);
      expect(pool()).toEqual([]);
      expect(document.activeElement).toBe(select('date'));
    });

    it('goes to the first slot when none is empty', async () => {
      create((h) => h.value.set({ task: 'due', person: 'due', date: 'due' }));
      expect(pool()).toEqual(['title', 'responsible']);
      await click(item('title'), 0);
      expect(document.activeElement).toBe(target('task'));
    });

    it('cancels with Escape, returns to the item and closes no dialog around it', async () => {
      create();
      const outer = jest.fn();
      document.addEventListener('keydown', outer);
      await click(item('title'), 0);
      const event = key(document.activeElement, 'Escape');
      await settle();
      expect(event.defaultPrevented).toBe(true);
      expect(outer).not.toHaveBeenCalled();
      expect(status()).toBe('Selection cancelled.');
      expect(document.activeElement).toBe(item('title'));
      // Nothing picked: Escape belongs to the dialog again.
      expect(key(item('title'), 'Escape').defaultPrevented).toBe(false);
      expect(outer).toHaveBeenCalledTimes(1);
      document.removeEventListener('keydown', outer);
    });
  });

  describe('mouse drag', () => {
    it('becomes a drag after 6 px, shows a preview outside the page and assigns on the drop', async () => {
      create();
      under(null);
      pointer('pointerdown', item('title'), 100, 100);
      pointer('pointermove', document, 104, 100);
      await settle();
      expect(all('.lc-assignment__target')).toHaveLength(0);
      pointer('pointermove', document, 110, 100);
      await settle();
      const ghost = document.querySelector('.cdk-overlay-container .lc-assignment__ghost') as HTMLElement;
      expect(text(ghost)).toBe('Title Order the raised beds');
      expect(ghost.getAttribute('aria-hidden')).toBe('true');
      expect(all('.lc-assignment__target')).toHaveLength(3);
      expect(item('title').classList).toContain('lc-assignment__item--dragged');
      under(target('person'));
      pointer('pointermove', document, 200, 200);
      await settle();
      expect(all('.lc-assignment__target--over')).toEqual([target('person')]);
      pointer('pointerup', document, 200, 200, { buttons: 0 });
      await settle();
      expect(host.emitted).toEqual([{ person: 'title' }]);
      expect(status()).toBe('Title assigned to Person.');
      expect(document.querySelector('.lc-assignment__ghost')).toBeNull();
      expect(document.activeElement).toBe(select('person'));
    });

    it('swallows the click that ends a drag, and only that one', async () => {
      create();
      await startDrag(item('title'));
      await dropOn(null);
      await click(item('title'));
      expect(all('.lc-assignment__target')).toHaveLength(0);
      await new Promise((resolve) => setTimeout(resolve));
      await click(item('title'));
      expect(all('.lc-assignment__target')).toHaveLength(3);
    });

    it('takes a disabled slot and a place outside as a cancel', async () => {
      create();
      for (const place of [() => one('.lc-assignment__blocked', slot('project')), () => document.body, () => one('.lc-assignment__pool')]) {
        await startDrag(item('title'));
        await dropOn(place());
        expect(status()?.trim()).toBe('Selection cancelled.');
      }
      expect(host.emitted).toEqual([]);
    });

    it('moves an item from slot to slot', async () => {
      create((h) => h.value.set({ task: 'title', person: 'due' }));
      await startDrag(one('.lc-select__value', slot('task')) as HTMLElement);
      expect(one('.lc-assignment__pool')?.classList).toContain('lc-assignment__pool--target');
      await dropOn(target('person'));
      expect(host.emitted).toEqual([{ task: null, person: 'title' }]);
      expect(status()).toBe('Title moved from Task to Person. Due on replaced.');
    });

    it('names no replaced item when the other slot was empty', async () => {
      create((h) => h.value.set({ task: 'title' }));
      await startDrag(one('.lc-select__value', slot('task')) as HTMLElement);
      await dropOn(target('person'));
      expect(host.emitted).toEqual([{ task: null, person: 'title' }]);
      expect(status()).toBe('Title moved from Task to Person.');
    });

    it('empties a slot when its item is dropped on the pool', async () => {
      create((h) => h.value.set({ task: 'title' }));
      await startDrag(one('.lc-select__value', slot('task')) as HTMLElement);
      await dropOn(one('.lc-assignment__items'));
      expect(host.emitted).toEqual([{ task: null }]);
      expect(status()).toBe('Title removed from Task.');
      expect(document.activeElement).toBe(select('task'));
    });

    it('starts no drag on an empty or disabled slot, on × or with another button', async () => {
      create((h) => h.value.set({ task: 'title', project: 'due' }));
      for (const from of ['[data-slot-key="person"] .lc-select__value', '[data-slot-key="project"] .lc-select__value', '[data-slot-key="task"] .lc-select__clear']) {
        await startDrag(one(from) as HTMLElement);
        pointer('pointerup', document, 110, 100, { buttons: 0 });
      }
      await startDrag(item('responsible'), { button: 2 });
      expect(document.querySelector('.lc-assignment__ghost')).toBeNull();
    });

    it('cancels with Escape and ignores the release', async () => {
      create();
      await startDrag(item('title'));
      key(document.body, 'Escape');
      await settle();
      expect(document.querySelector('.lc-assignment__ghost')).toBeNull();
      await dropOn(select('person'));
      expect(host.emitted).toEqual([]);
      expect(status()).toBe('Selection cancelled.');
    });

    it('ends when the browser takes the pointer or the button went up outside the window', async () => {
      create();
      await startDrag(item('title'));
      pointer('pointercancel', document, 110, 100);
      await settle();
      expect(document.querySelector('.lc-assignment__ghost')).toBeNull();
      await startDrag(item('title'));
      pointer('pointermove', document, 120, 100, { buttons: 0 });
      await settle();
      expect(document.querySelector('.lc-assignment__ghost')).toBeNull();
      expect(status()?.trim()).toBe('Selection cancelled.');
    });

    it('leaves nothing behind when it is destroyed during a drag', async () => {
      create();
      await startDrag(item('title'));
      fixture.destroy();
      expect(document.querySelector('.lc-assignment__ghost')).toBeNull();
      expect(() => pointer('pointermove', document, 120, 100)).not.toThrow();
    });
  });

  describe('texts', () => {
    it('fills the placeholders literally and keeps English for missing or blank keys', async () => {
      create((h) => {
        h.items.set([{ key: 'a', label: '$& {slot}' }]);
        h.labels.set({ target: 'Hier ablegen', assigned: '{item} ist {slot} zugeordnet.', blocked: ' ' });
      });
      await click(item('a'));
      expect(text(target('task'))).toBe('Hier ablegen');
      expect(text(one('.lc-assignment__blocked'))).toBe('Not assignable');
      await click(target('task'));
      expect(status()).toBe('$& {slot} ist Task zugeordnet.');
    });

    it('has one polite status region from the start', () => {
      create();
      expect(all('[role="status"], [aria-live]')).toHaveLength(1);
      expect(status()).toBe('');
    });
  });
});

describe('assignment.component.scss', () => {
  const css = '\n' + compile(join(__dirname, 'assignment.component.scss')).css;
  const block = (start: string) => {
    const from = css.indexOf(start);
    expect(from).toBeGreaterThan(-1);
    let depth = 0;
    for (let i = css.indexOf('{', from); i < css.length; i++) {
      if (css[i] === '{') depth++;
      if (css[i] === '}' && --depth === 0) return css.slice(from, i + 1);
    }
    return '';
  };

  it('puts the label beside its place from 36rem of its own width, and two groups side by side from 60rem', () => {
    expect(block('@container lc-assignment (width >= 36rem)')).toMatch(/\.lc-assignment__slots \{\s*grid-template-columns: minmax\(0, 1fr\) minmax\(0, 2fr\);/);
    expect(block('@container lc-assignment (width >= 60rem)')).toMatch(/\.lc-assignment__groups--split \{\s*display: grid;\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
  });

  it('takes its heights from the control sizes, which are at least 44 px below 1024 px', () => {
    expect(css).toContain('--_field: var(--lc-control-height);');
    expect(css).toContain('--_item: var(--lc-control-height-sm);');
    expect(css).toMatch(/\.lc-assignment--sm \{\s*--_field: var\(--lc-control-height-sm\);\s*--_item: max\(28px, var\(--lc-control-height-xs\)\);/);
    expect(css).toMatch(/\.lc-assignment--lg \{\s*--_field: var\(--lc-control-height-lg\);\s*--_item: var\(--lc-control-height\);/);
  });

  it('keeps the sticky pool to 14rem or 40 % of the window, and off low windows', () => {
    expect(css).toContain('--_pool-max: var(--lc-assignment-pool-max-height, min(40dvh, 14rem))');
    expect(css).toContain('--_pool-top: var(--lc-assignment-pool-top, var(--_lc-app-shell-header, 0px))');
    expect(css.match(/position: sticky/g)).toHaveLength(1);
    expect(block('@media (min-height: 30rem)')).toContain('position: sticky');
    // `hidden` would make the card a scroll container, and the pool would stick to nothing.
    expect(css).toContain('overflow: clip');
  });

  it('gives the finger one row of tiles that scrolls sideways', () => {
    expect(block('@media (pointer: coarse)')).toMatch(/\.lc-assignment__items \{\s*flex-wrap: nowrap;/);
  });

  it('wraps the text on a slot while an item is picked, with room for two lines in the height of the row (4.1)', () => {
    const text = block('.lc-assignment__target-text {');
    expect(text).toMatch(/overflow-wrap: anywhere;\s*text-align: center;/);
    expect(text).not.toMatch(/ellipsis|nowrap|overflow: hidden/);
    expect(block('.lc-assignment__target,\n.lc-assignment__blocked {')).toContain('padding: 4px var(--lc-space-3);');
  });

  it('moves nothing and uses roles only', () => {
    expect(css).not.toMatch(/transition|animation/);
    // The mask's black is no colour on the page.
    expect(css.replace(/mask: [^;]+;/g, '')).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
  });
});
