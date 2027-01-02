import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Observable, Subject } from 'rxjs';
import { ComboboxComponent, type ComboboxOption } from './combobox.component';

/**
 * 4.3.1: what the keys do while the list is closed, and what a loader's field with `startAtChoice`
 * shows once the text of the choice is back.
 */
const PROJECTS: ComboboxOption[] = ['Harbour office', 'Library', 'School annex', 'Town hall'].map((label, i) => ({ value: `p${i + 1}`, label }));

@Component({
  standalone: true,
  imports: [ComboboxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-combobox
      label="Project"
      [options]="options()"
      [startAtChoice]="startAtChoice()"
      [showArrow]="showArrow()"
      [multiple]="multiple()"
      [openOnFocus]="openOnFocus()"
      [allowCreate]="allowCreate()"
      [minChars]="minChars()"
      [loadOptions]="loadOptions()"
      [(value)]="value"
      (valueChange)="values.push($event)"
      (optionCreate)="created.push($event)"
      (queryChange)="queries.push($event)"
    />
    <button type="button">Next</button>
  `,
})
class Host {
  readonly options = signal<ComboboxOption[]>(PROJECTS);
  readonly startAtChoice = signal(false);
  readonly showArrow = signal(false);
  readonly multiple = signal(false);
  readonly openOnFocus = signal(true);
  readonly allowCreate = signal(false);
  readonly minChars = signal(1);
  readonly loadOptions = signal<((query: string) => Observable<ComboboxOption[]>) | undefined>(undefined);
  readonly value = signal<string | string[] | null>(null);
  readonly values: unknown[] = [];
  readonly created: string[] = [];
  readonly queries: string[] = [];
  readonly field = viewChild.required(ComboboxComponent);
}

describe('lc-combobox: the closed list', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const root = () => fixture.nativeElement as HTMLElement;
  const input = () => root().querySelector('input') as HTMLInputElement;
  const rows = () => [...document.querySelectorAll<HTMLElement>('.lc-combobox__option')].map((row) => row.textContent?.trim());
  const marked = () => document.querySelector('.lc-combobox__option--selected')?.textContent?.trim() ?? null;
  const active = () => document.getElementById(input().getAttribute('aria-activedescendant') ?? '')?.textContent?.trim() ?? null;
  const expanded = () => input().getAttribute('aria-expanded') === 'true';
  const key = (name: string) => {
    const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true });
    input().dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };
  const press = (target: Element = input()) => {
    target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    if (target === input()) input().focus();
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  };
  const type = (text: string) => {
    input().value = text;
    input().dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };
  const wait = (ms: number) => {
    jest.advanceTimersByTime(ms);
    fixture.detectChanges();
  };
  const selected = () => {
    wait(0);
    return input().value.slice(input().selectionStart ?? 0, input().selectionEnd ?? 0);
  };
  const leave = () => {
    [...root().querySelectorAll('button')].at(-1)?.focus();
    wait(200);
  };
  const create = (patch: (host: Host) => void = () => undefined) => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    patch(host);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
  };

  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    fixture.destroy();
    jest.useRealTimers();
  });

  describe('ArrowUp opens it, as ArrowDown does', () => {
    it('after Escape: the last row is highlighted, and the next press goes one back', () => {
      create();
      press();
      key('Escape');
      expect(expanded()).toBe(false);
      expect(key('ArrowUp').defaultPrevented).toBe(true);
      expect(expanded()).toBe(true);
      expect(rows()).toHaveLength(4);
      expect(active()).toBe('Town hall');
      key('ArrowUp');
      expect(active()).toBe('School annex');
    });

    it('with `openOnFocus` off, and with `multiple`', () => {
      for (const multiple of [false, true]) {
        create((h) => {
          h.openOnFocus.set(false);
          h.multiple.set(multiple);
          h.value.set(multiple ? ['p4'] : null);
        });
        input().focus();
        expect(expanded()).toBe(false);
        key('ArrowUp');
        expect(expanded()).toBe(true);
        expect(active()).toBe(multiple ? 'School annex' : 'Town hall');
        fixture.destroy();
      }
      create();
    });

    it.each(['startAtChoice', 'showArrow'] as const)('with `%s` it starts at the choice, and its text is selected', (name) => {
      create((h) => {
        h[name].set(true);
        h.value.set('p2');
      });
      press();
      key('Escape');
      input().setSelectionRange(0, 0);
      key('ArrowUp');
      expect(active()).toBe('Library');
      expect(selected()).toBe('Library');
      key('ArrowUp');
      expect(active()).toBe('Harbour office');
    });

    it('starts anew where a click outside closed the list', () => {
      create();
      press();
      key('ArrowDown');
      key('ArrowDown');
      document.body.click();
      fixture.detectChanges();
      expect(expanded()).toBe(false);
      key('ArrowUp');
      expect(active()).toBe('Town hall');
    });
  });

  describe('Enter never takes a row that nobody sees', () => {
    it.each([
      ['a click outside', () => document.body.click()],
      ['a blur', () => leave()],
    ])('after %s closed the list', (_, close) => {
      create((h) => h.openOnFocus.set(false));
      press();
      key('ArrowDown');
      close();
      fixture.detectChanges();
      input().focus();
      expect(expanded()).toBe(false);
      expect(key('Enter').defaultPrevented).toBe(true);
      expect(host.values).toEqual([]);
      expect(input().value).toBe('');
      // Opened again, the highlighted row is the one that Enter takes.
      key('ArrowDown');
      const row = active();
      key('Enter');
      expect(input().value).toBe(row);
      expect(host.values).toHaveLength(1);
    });

    it('creates from the typed text, as before', () => {
      create((h) => h.allowCreate.set(true));
      type('Museum');
      key('Escape');
      key('Enter');
      expect(host.created).toEqual(['Museum']);
      expect(host.values).toEqual(['Museum']);
    });
  });

  describe.each(['startAtChoice', 'showArrow'] as const)('a loader with `%s`', (name) => {
    /** The loader's calls, each answered by the test. */
    let calls: { query: string; answer: Subject<ComboboxOption[]> }[];
    const matches = (query: string) => PROJECTS.filter(({ label }) => label.toLowerCase().includes(query.toLowerCase()));
    const createLoader = (patch: (host: Host) => void = () => undefined) => {
      calls = [];
      create((h) => {
        h[name].set(true);
        h.value.set('p2');
        h.loadOptions.set((query) => {
          const answer = new Subject<ComboboxOption[]>();
          calls.push({ query, answer });
          return answer;
        });
        patch(h);
      });
    };
    const answer = (call = calls.at(-1)) => {
      call?.answer.next(matches(call.query));
      call?.answer.complete();
      fixture.detectChanges();
    };
    const load = (text: string) => {
      type(text);
      wait(250);
      answer();
    };
    /** Every way to open the list; each leaves the field again. */
    const openings = (): boolean[] => {
      const ways: (() => void)[] = [
        () => input().focus(),
        () => host.field().focus(),
        () => press(),
        () => press(root().querySelector('.lc-combobox__input-wrapper') as Element),
        () => key('ArrowDown'),
        () => key('ArrowUp'),
        ...(name === 'showArrow' ? [() => press(root().querySelector('.lc-combobox__arrow') as Element)] : []),
      ];
      return ways.map((open) => {
        open();
        fixture.detectChanges();
        const opened = expanded();
        expect(opened || active() === null).toBe(true);
        leave();
        return opened;
      });
    };

    it.each(['sch', ''])('after "%s" was typed and left, nothing opens the results of that text', (text) => {
      createLoader();
      press();
      load('sch');
      expect(rows()).toEqual(['School annex']);
      if (!text) {
        type('');
        wait(250);
      }
      leave();
      expect(input().value).toBe('Library');
      const { length } = calls;
      expect(new Set(openings())).toEqual(new Set([false]));
      expect(calls).toHaveLength(length);
      expect(host.queries).toEqual(text ? ['sch'] : ['sch', '']);
      expect(host.values).toEqual([]);
      // Typing loads and opens as ever.
      press();
      load('town');
      expect(expanded()).toBe(true);
      expect(rows()).toEqual(['Town hall']);
    });

    it('results that held the choice go with their text, too', () => {
      createLoader();
      press();
      load('l');
      expect(rows()).toContain('Library');
      leave();
      expect(new Set(openings())).toEqual(new Set([false]));
    });

    it('a late answer to the dropped text changes nothing', () => {
      createLoader();
      press();
      type('sch');
      wait(250);
      leave();
      input().focus();
      answer();
      expect(expanded()).toBe(false);
      key('ArrowDown');
      expect(expanded()).toBe(false);
      expect(root().querySelector('lc-spinner')).toBeNull();
      expect(input().value).toBe('Library');
    });

    it('a value of the page that was never typed has no "No results"', () => {
      createLoader();
      expect(new Set(openings())).toEqual(new Set([false]));
      expect(calls).toEqual([]);
      expect(host.queries).toEqual([]);
    });

    it('the field without a list still selects the text of the choice, so typing replaces it; the second click sets the caret', () => {
      createLoader();
      host.field().focus();
      expect(selected()).toBe('Library');
      leave();
      press();
      expect(selected()).toBe('Library');
      input().setSelectionRange(3, 3);
      press();
      expect(selected()).toBe('');
      key('ArrowDown');
      expect(selected()).toBe('Library');
    });

    it('results that hold the choice are shown with it marked: just picked, and still after other text was dropped', () => {
      createLoader();
      press();
      load('l');
      key('ArrowUp');
      key('ArrowUp');
      const all = rows();
      const row = active();
      key('Enter');
      expect(input().value).toBe(row);
      for (const text of [null, 'xyz']) {
        // Left before the answer: the results are still those of the choice.
        if (text) type(text);
        leave();
        wait(250);
        press();
        expect(expanded()).toBe(true);
        expect(rows()).toEqual(all);
        expect(marked()).toBe(row);
      }
    });

    it('with `minChars` 0 an emptied field has every option, and they stay', () => {
      createLoader((h) => h.minChars.set(0));
      press();
      load('');
      expect(rows()).toHaveLength(4);
      leave();
      expect(input().value).toBe('Library');
      press();
      expect(rows()).toHaveLength(4);
      expect(marked()).toBe('Library');
    });

    it.each([
      ['left', () => leave()],
      ['left, and answered late', () => { leave(); calls.at(-1)?.answer.next(matches('sch')); }],
      ['cleared by the page', () => host.field().clear()],
      ['reset with its form', () => host.field().reset()],
    ] as const)('without a choice yet, the emptied field shows nothing of the text it had: %s', (way, empty) => {
      createLoader((h) => h.value.set(null));
      press();
      type('sch');
      wait(250);
      if (!way.includes('late')) answer();
      expect(rows()).toEqual(way.includes('late') ? [] : ['School annex']);
      empty();
      wait(250);
      expect(input().value).toBe('');
      const { length } = calls;
      key('ArrowDown');
      expect(rows()).toEqual([]);
      expect(active()).toBeNull();
      expect(calls).toHaveLength(length);
      load('town');
      expect(rows()).toEqual(['Town hall']);
    });

    it('a choice that is cleared takes the results with it that it was picked from', () => {
      createLoader((h) => h.value.set(null));
      press();
      load('sch');
      key('ArrowDown');
      key('Enter');
      expect(input().value).toBe('School annex');
      press(root().querySelector('.lc-combobox__clear') as Element);
      expect(host.value()).toBeNull();
      key('ArrowDown');
      expect(rows()).toEqual([]);
      // With the value taken back by the page they go once the focus leaves the field.
      load('town');
      key('ArrowDown');
      key('Enter');
      host.value.set(null);
      fixture.detectChanges();
      leave();
      key('ArrowDown');
      expect(rows()).toEqual([]);
    });

    it('with `minChars` 0 an emptied field without a choice keeps every option', () => {
      createLoader((h) => {
        h.minChars.set(0);
        h.value.set(null);
      });
      press();
      load('');
      leave();
      press();
      expect(rows()).toHaveLength(4);
      key('ArrowDown');
      key('Enter');
      press(root().querySelector('.lc-combobox__clear') as Element);
      key('ArrowDown');
      expect(rows()).toHaveLength(4);
    });

    it('without a choice it opens as before', () => {
      createLoader((h) => h.value.set(null));
      input().focus();
      expect(expanded()).toBe(false);
      key('ArrowDown');
      expect(expanded()).toBe(true);
      load('sch');
      expect(rows()).toEqual(['School annex']);
    });
  });

  it('a loader without `startAtChoice` keeps the text and its results, and opens with them', () => {
    const answers = new Subject<ComboboxOption[]>();
    create((h) => {
      h.value.set('p2');
      h.loadOptions.set(() => answers);
    });
    press();
    expect(expanded()).toBe(true);
    expect(rows()).toEqual([]);
    type('sch');
    wait(250);
    leave();
    answers.next([PROJECTS[2]]);
    expect(input().value).toBe('sch');
    press();
    expect(rows()).toEqual(['School annex']);
  });
});
