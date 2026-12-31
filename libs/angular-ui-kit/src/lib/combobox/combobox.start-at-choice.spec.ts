import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { NEVER, of, type Observable } from 'rxjs';
import { ComboboxComponent, type ComboboxOption } from './combobox.component';

/**
 * 4.3: `startAtChoice` opens the list at the choice, as `lc-select` does, without the arrow, and
 * the label comes back when the focus leaves the field. A plain field keeps the user's text.
 */
const COST_CENTRES: ComboboxOption[] = [
  { value: '4711', label: '4711 Administration' },
  { value: '4712', label: '4712 Sales' },
  { value: '4713', label: '4713 Construction' },
];

@Component({
  standalone: true,
  imports: [ComboboxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-combobox
      label="Cost centre"
      [options]="options()"
      [startAtChoice]="startAtChoice()"
      [showArrow]="showArrow()"
      [multiple]="multiple()"
      [openOnFocus]="openOnFocus()"
      [loadOptions]="loadOptions()"
      [(value)]="value"
      (valueChange)="values.push($event)"
      (queryChange)="search($event)"
      (touch)="showAll()"
    />
    <button type="button">Next</button>
  `,
})
class Host {
  readonly options = signal<ComboboxOption[]>(COST_CENTRES);
  readonly startAtChoice = signal(false);
  readonly showArrow = signal(false);
  readonly multiple = signal(false);
  readonly openOnFocus = signal(true);
  readonly loadOptions = signal<((query: string) => Observable<ComboboxOption[]>) | undefined>(undefined);
  readonly value = signal<string | string[] | null>('4713');
  readonly values: unknown[] = [];
  readonly queries: string[] = [];
  /** The page filters `options` itself, as one whose server searches does. */
  filters = false;

  search(query: string): void {
    this.queries.push(query);
    if (this.filters) this.options.set(COST_CENTRES.filter((option) => option.label.includes(query)));
  }

  showAll(): void {
    if (this.filters) this.options.set(COST_CENTRES);
  }
}

describe('lc-combobox startAtChoice', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const root = () => fixture.nativeElement as HTMLElement;
  const input = () => root().querySelector('input') as HTMLInputElement;
  const list = () => [...document.querySelectorAll<HTMLElement>('.lc-combobox__option')];
  const texts = (of: HTMLElement[]) => of.map((option) => option.textContent?.trim());
  const marked = () => texts(list().filter((option) => option.getAttribute('aria-selected') === 'true'));
  const highlighted = () => document.getElementById(input().getAttribute('aria-activedescendant') ?? '')?.textContent?.trim() ?? null;
  const expanded = () => input().getAttribute('aria-expanded') === 'true';
  const key = (name: string) => {
    input().dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
    fixture.detectChanges();
  };
  /** Press and click, as a browser sends them; a click on the label focuses the field and clicks it. */
  const press = (target: Element) => {
    target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    if (target === input() || target.matches('label')) input().focus();
    (target as HTMLElement).click();
    fixture.detectChanges();
  };
  const type = (text: string) => {
    input().value = text;
    input().dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };
  /** Types over the selected text, or at the caret. */
  const typeAtCaret = (text: string) => {
    const field = input();
    type(field.value.slice(0, field.selectionStart ?? 0) + text + field.value.slice(field.selectionEnd ?? 0));
  };
  const selected = () => {
    jest.advanceTimersByTime(0);
    return input().value.slice(input().selectionStart ?? 0, input().selectionEnd ?? 0);
  };
  const leave = () => {
    root().querySelector<HTMLButtonElement>('button[type=button]:not(.lc-combobox__clear)')?.focus();
    jest.advanceTimersByTime(200);
    fixture.detectChanges();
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

  describe.each(['startAtChoice', 'showArrow'] as const)('with `%s`', (name) => {
    const createWith = (patch: (host: Host) => void = () => undefined) =>
      create((h) => {
        h[name].set(true);
        patch(h);
      });

    it('the list shows every option with the choice marked', () => {
      createWith();
      press(input());
      expect(texts(list())).toEqual(COST_CENTRES.map((option) => option.label));
      expect(marked()).toEqual(['4713 Construction']);
      expect(list()[2].classList).toContain('lc-combobox__option--selected');
      expect(list()[2].querySelector('.lc-combobox__check')).not.toBeNull();
    });

    it.each(['ArrowDown', 'ArrowUp'])('the first %s goes to the choice', (arrow) => {
      createWith();
      press(input());
      key(arrow);
      expect(highlighted()).toBe('4713 Construction');
    });

    it('typing replaces the text after a click', () => {
      createWith();
      press(input());
      expect(selected()).toBe('4713 Construction');
      typeAtCaret('Sa');
      expect(input().value).toBe('Sa');
      expect(texts(list())).toEqual(['4712 Sales']);
      expect(host.queries).toEqual(['Sa']);
    });

    it('typing replaces the text after a click on the label', () => {
      createWith();
      press(root().querySelector('label') as Element);
      expect(expanded()).toBe(true);
      expect(selected()).toBe('4713 Construction');
    });

    it('typing replaces the text after ArrowDown and after `focus()` that open the list', () => {
      createWith((h) => h.openOnFocus.set(false));
      input().focus();
      fixture.detectChanges();
      expect([expanded(), selected()]).toEqual([false, '']);
      key('ArrowDown');
      expect([expanded(), selected()]).toEqual([true, '4713 Construction']);
      fixture.destroy();

      createWith();
      const field = fixture.debugElement.children[0].componentInstance as ComboboxComponent;
      field.focus();
      fixture.detectChanges();
      expect([expanded(), selected()]).toEqual([true, '4713 Construction']);
      // A second call leaves the caret where the user has set it.
      input().setSelectionRange(2, 2);
      field.focus();
      expect(selected()).toBe('');
    });

    it('a click opens the list again while the field has the focus', () => {
      createWith();
      press(input());
      key('Escape');
      expect(expanded()).toBe(false);
      press(input());
      expect(expanded()).toBe(true);
    });

    it('text without a choice goes, silently; so does it while no option is known for the value', () => {
      createWith((h) => h.value.set(null));
      input().focus();
      type('Sa');
      leave();
      expect([input().value, host.queries]).toEqual(['', ['Sa']]);
      host.value.set('4799');
      fixture.detectChanges();
      input().focus();
      type('Sa');
      leave();
      expect([input().value, host.queries, host.value()]).toEqual(['', ['Sa', 'Sa'], '4799']);
    });

    it.each(['', 'Sa', '4713 ConstructionSa'])('left with „%s“: the label is back, the value unchanged, no `queryChange`', (text) => {
      createWith();
      press(input());
      type(text);
      leave();
      expect(input().value).toBe('4713 Construction');
      expect(host.value()).toBe('4713');
      expect(host.values).toEqual([]);
      expect(host.queries).toEqual([text]);
    });

    it('left for its ×: the text stays until the focus is out of both', () => {
      createWith();
      press(input());
      type('Sa');
      root().querySelector<HTMLElement>('.lc-combobox__clear')?.focus();
      jest.advanceTimersByTime(200);
      fixture.detectChanges();
      expect(input().value).toBe('Sa');
      leave();
      expect(input().value).toBe('4713 Construction');
    });

    it.each([
      ['typing', () => type('Sa'), '4713 Construction'],
      ['emptying', () => (type('Sa'), type('')), '4713 Construction'],
      ['choosing', () => (type('Sa'), list()[0].click()), '4712 Sales'],
    ] as [string, () => void, string][])('a page that filters `options` itself shows all of them again after %s', (_name, act, label) => {
      createWith((h) => (h.filters = true));
      press(input());
      act();
      fixture.detectChanges();
      leave();
      expect(input().value).toBe(label);
      press(input());
      expect(texts(list())).toEqual(COST_CENTRES.map((option) => option.label));
      expect(marked()).toEqual([label]);
    });

    it('a choice from a loader comes back too', () => {
      createWith((h) => {
        h.options.set([]);
        h.value.set(null);
        h.loadOptions.set((query) => of(COST_CENTRES.filter((option) => option.label.includes(query))));
      });
      input().focus();
      type('Sales');
      jest.advanceTimersByTime(1000);
      fixture.detectChanges();
      list()[0].click();
      fixture.detectChanges();
      expect(host.value()).toBe('4712');
      type('Con');
      leave();
      expect([input().value, host.value(), host.queries]).toEqual(['4712 Sales', '4712', ['Sales', 'Con']]);
    });
  });

  it('is off by default: the label filters, nothing is marked, the caret stays', () => {
    create();
    press(input());
    expect(texts(list())).toEqual(['4713 Construction']);
    expect(marked()).toEqual([]);
    expect(document.querySelector('.lc-combobox__option--selected, .lc-combobox__check, .lc-combobox__arrow')).toBeNull();
    expect(selected()).toBe('');
    key('Escape');
    press(input());
    expect(expanded()).toBe(false);
  });

  it('draws no arrow, and has no effect with `multiple`', () => {
    create((h) => h.startAtChoice.set(true));
    expect(root().querySelector('.lc-combobox--arrow, .lc-combobox__arrow')).toBeNull();
    host.multiple.set(true);
    host.value.set(['4713']);
    fixture.detectChanges();
    press(input());
    expect(marked()).toEqual([]);
    key('ArrowDown');
    expect(highlighted()).toBe('4711 Administration');
    type('Sa');
    leave();
    expect([input().value, host.queries]).toEqual(['Sa', ['Sa']]);
  });

  it.each(['', 'Sa', '4713 Construction b'])('a plain field left with „%s“ keeps the text of the user, and `queryChange` has it', (text) => {
    create();
    press(input());
    type(text);
    leave();
    expect([input().value, host.value(), host.queries]).toEqual([text, '4713', [text]]);
  });

  it('a plain field keeps text without a choice, and text whose value no option is known for', () => {
    create((h) => h.value.set(null));
    input().focus();
    type('Sa');
    leave();
    expect([input().value, host.queries]).toEqual(['Sa', ['Sa']]);
    host.options.set([]);
    host.loadOptions.set(() => NEVER);
    host.value.set('4799');
    fixture.detectChanges();
    input().focus();
    type('Sa');
    leave();
    expect([input().value, host.queries, host.value()]).toEqual(['Sa', ['Sa', 'Sa'], '4799']);
  });

  it.each([
    ['a plain field', () => undefined],
    ['`startAtChoice`', (h: Host) => h.startAtChoice.set(true)],
    ['`showArrow`', (h: Host) => h.showArrow.set(true)],
  ] as [string, (host: Host) => void][])('%s: the × clears for good', (_name, patch) => {
    create(patch);
    press(root().querySelector('.lc-combobox__clear') as Element);
    leave();
    expect([input().value, host.value(), host.queries]).toEqual(['', null, []]);
  });
});
