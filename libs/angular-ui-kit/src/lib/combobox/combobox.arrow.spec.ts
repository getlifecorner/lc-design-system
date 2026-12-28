import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { valuesOf } from '../../testing/css-rules';
import { SelectComponent } from '@lifecorner/angular-ui-kit/select';
import { ComboboxComponent, type ComboboxOption } from './combobox.component';

/** 4.2: `showArrow` gives a single choice from a given list the arrow, the × and the clicks of lc-select. */
const COST_CENTRES: ComboboxOption[] = [
  { value: '4711', label: '4711 Administration' },
  { value: '4712', label: '4712 Sales' },
  { value: '4713', label: '4713 Construction' },
];

@Component({
  standalone: true,
  imports: [ComboboxComponent, SelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-combobox
      label="Cost centre"
      [options]="options"
      [showArrow]="showArrow()"
      [multiple]="multiple()"
      [disabled]="disabled()"
      [openOnFocus]="openOnFocus()"
      [value]="value()"
    />
    <lc-select label="Cost centre" [options]="options" value="4712" />
  `,
})
class Host {
  readonly options = COST_CENTRES;
  readonly showArrow = signal(true);
  readonly multiple = signal(false);
  readonly disabled = signal(false);
  readonly openOnFocus = signal(true);
  readonly value = signal<string | null>('4712');
}

describe('lc-combobox showArrow', () => {
  let fixture: ComponentFixture<Host>;
  const root = () => (fixture.nativeElement as HTMLElement).querySelector('lc-combobox') as HTMLElement;
  const input = () => root().querySelector('input') as HTMLInputElement;
  const arrow = () => root().querySelector<HTMLElement>('.lc-combobox__arrow');
  const clear = () => root().querySelector<HTMLButtonElement>('.lc-combobox__clear');
  const options = () => document.querySelectorAll('.lc-combobox__option').length;
  const expanded = () => input().getAttribute('aria-expanded');

  const create = (patch: Partial<Record<'showArrow' | 'multiple' | 'disabled' | 'openOnFocus', boolean>> & { value?: string | null } = {}) => {
    TestBed.configureTestingModule({ imports: [Host] });
    fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    for (const key of ['showArrow', 'multiple', 'disabled', 'openOnFocus'] as const) {
      if (patch[key] !== undefined) host[key].set(patch[key] as boolean);
    }
    if (patch.value !== undefined) host.value.set(patch.value);
    fixture.detectChanges();
  };
  /** A pointer press and click on `target`, as the browser sends them. */
  const press = (target: Element) => {
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    target.dispatchEvent(down);
    if (!down.defaultPrevented && target === input()) input().focus();
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  };
  const type = (text: string) => {
    input().value = text;
    input().dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };

  afterEach(() => {
    fixture?.destroy();
    (document.activeElement as HTMLElement | null)?.blur();
  });

  it('is off by default and has no effect with `multiple`', () => {
    create({ showArrow: false });
    expect(arrow()).toBeNull();
    expect(root().querySelector('.lc-combobox--arrow')).toBeNull();
    expect(clear()?.querySelector('lc-icon')).not.toBeNull();
    fixture.destroy();
    TestBed.resetTestingModule();
    create({ multiple: true });
    expect(arrow()).toBeNull();
    expect(root().querySelector('.lc-combobox--arrow')).toBeNull();
  });

  it('draws the arrow and the × of lc-select, the arrow last in the frame', () => {
    create();
    const select = (fixture.nativeElement as HTMLElement).querySelector('lc-select') as HTMLElement;
    const path = (el: Element | null | undefined) => el?.querySelector('path')?.getAttribute('d');
    expect(path(arrow())).toBe(path(select.querySelector('.lc-select__chevron')));
    expect(path(clear())).toBe(path(select.querySelector('.lc-select__clear')));
    expect(arrow()?.nextElementSibling).toBeNull();
    expect(clear()?.nextElementSibling).toBe(arrow());
  });

  it('is hidden from screen readers and takes no focus; the input keeps its role and name', () => {
    create();
    expect(arrow()?.getAttribute('aria-hidden')).toBe('true');
    expect(arrow()?.tagName).toBe('SPAN');
    expect(arrow()?.hasAttribute('tabindex')).toBe(false);
    expect(input().getAttribute('role')).toBe('combobox');
    expect(root().querySelector('label')?.htmlFor).toBe(input().id);
  });

  it('a click on the arrow opens the list, closes it and opens it again with the focus in the field', () => {
    create();
    press(arrow() as Element);
    expect(expanded()).toBe('true');
    expect(document.activeElement).toBe(input());
    press((arrow() as Element).querySelector('path') as Element);
    expect(expanded()).toBe('false');
    expect(document.activeElement).toBe(input());
    press(arrow() as Element);
    expect(expanded()).toBe('true');
  });

  it('the arrow listens itself, so a tap on it stays off the × beside it in Safari', () => {
    // Safari hands a tap to the nearest element with a listener. A click that doesn't bubble shows
    // that the arrow has one of its own; with the frame's alone the tap cleared the value.
    create();
    const click = () => {
      (arrow() as Element).dispatchEvent(new MouseEvent('click', { bubbles: false }));
      fixture.detectChanges();
    };
    click();
    expect(expanded()).toBe('true');
    expect(document.activeElement).toBe(input());
    click();
    expect(expanded()).toBe('false');
    expect(input().value).not.toBe('');
  });

  it('a click on the text opens the list again after Escape, and does not close it', () => {
    create();
    press(input());
    expect(expanded()).toBe('true');
    press(input());
    expect(expanded()).toBe('true');
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(expanded()).toBe('false');
    press(input());
    expect(expanded()).toBe('true');
  });

  it('opens on a click with `openOnFocus` off, not on focus alone', () => {
    create({ openOnFocus: false });
    input().focus();
    fixture.detectChanges();
    expect(expanded()).toBe('false');
    press(arrow() as Element);
    expect(expanded()).toBe('true');
  });

  it('shows every option until the user types; without the arrow the label of the choice filters', () => {
    create();
    press(arrow() as Element);
    expect(options()).toBe(3);
    type('4712 Sale');
    expect(options()).toBe(1);
    type('4712 Sales');
    expect(options()).toBe(3);
    fixture.destroy();
    TestBed.resetTestingModule();
    create({ showArrow: false });
    press(input());
    expect(options()).toBe(1);
  });

  describe('with a choice made', () => {
    const list = () => [...document.querySelectorAll<HTMLElement>('.lc-combobox__option')];
    const texts = (of: HTMLElement[]) => of.map((option) => option.textContent?.trim());
    const chosen = () => texts(list().filter((option) => option.getAttribute('aria-selected') === 'true'));
    const highlighted = () => list().find((option) => option.id === input().getAttribute('aria-activedescendant'))?.textContent?.trim();
    const key = (name: string) => {
      input().dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
      fixture.detectChanges();
    };
    // The browser sets the caret after the click, so the field selects its text in the next task.
    const selection = () => {
      jest.advanceTimersByTime(0);
      return input().value.slice(input().selectionStart ?? 0, input().selectionEnd ?? 0);
    };
    const leave = () => {
      input().blur();
      jest.advanceTimersByTime(200);
      fixture.detectChanges();
    };

    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('marks it in the open list as lc-select does, and highlights nothing on a click', () => {
      create();
      press(input());
      expect(chosen()).toEqual(['4712 Sales']);
      expect(texts(list().filter((option) => option.classList.contains('lc-combobox__option--selected')))).toEqual(['4712 Sales']);
      expect(list().map((option) => !!option.querySelector('svg.lc-combobox__check'))).toEqual([false, true, false]);
      // Tab takes the highlighted option, so a click must not highlight one.
      expect(highlighted()).toBeUndefined();
      expect(valuesOf('combobox/combobox.component.scss', '.lc-combobox__option--selected')).toEqual(
        valuesOf('select/select.component.scss', '.lc-select__option.lc-select__option--selected'),
      );
    });

    it('opens at it', () => {
      const scroll = jest.fn();
      const before = Element.prototype.scrollIntoView;
      Element.prototype.scrollIntoView = function (this: Element, how) {
        scroll(this.textContent?.trim(), how);
      };
      try {
        create();
        press(arrow() as Element);
        expect(scroll.mock.calls).toEqual([['4712 Sales', { block: 'nearest' }]]);
      } finally {
        Element.prototype.scrollIntoView = before;
      }
    });

    it.each(['ArrowDown', 'ArrowUp'])('the first %s starts at it', (name) => {
      create();
      press(input());
      key(name);
      expect(highlighted()).toBe('4712 Sales');
      key(name);
      expect(highlighted()).toBe(name === 'ArrowDown' ? '4713 Construction' : '4711 Administration');
      // The mark stays with the choice.
      expect(chosen()).toEqual(['4712 Sales']);
    });

    it('typing replaces its text after the press that opens the list, not after the next one', () => {
      create();
      press(input());
      expect(selection()).toBe('4712 Sales');
      input().setSelectionRange(4, 4);
      press(input());
      expect(selection()).toBe('');
      key('Escape');
      press(arrow() as Element);
      expect(selection()).toBe('4712 Sales');
      key('Escape');
      input().setSelectionRange(0, 0);
      key('ArrowDown');
      expect(selection()).toBe('4712 Sales');
      // What the user typed is not selected.
      type('47');
      key('Escape');
      input().setSelectionRange(2, 2);
      press(input());
      expect(selection()).toBe('');
      key('ArrowDown');
      expect(highlighted()).toBe('4711 Administration');
    });

    it('its text comes back when the focus leaves without a choice', () => {
      create();
      press(input());
      type('4712 SalesSa');
      expect(options()).toBe(0);
      leave();
      expect(input().value).toBe('4712 Sales');
      expect(expanded()).toBe('false');
      // So does the text of an emptied field: the value is still set, and the form would save a
      // choice the field no longer shows.
      input().focus();
      type('');
      leave();
      expect(input().value).toBe('4712 Sales');
      expect(clear()).not.toBeNull();
      // The × clears the value for good, and without a choice the typed text goes.
      press(clear() as Element);
      leave();
      expect(input().value).toBe('');
      expect(clear()).toBeNull();
      input().focus();
      type('Sa');
      leave();
      expect(input().value).toBe('');
    });

    it('what the user typed stays while only the window loses the focus', () => {
      create();
      press(input());
      type('Con');
      // The browser sends `blur`, but the field stays the active element of the page.
      input().dispatchEvent(new FocusEvent('blur'));
      jest.advanceTimersByTime(200);
      fixture.detectChanges();
      expect(document.activeElement).toBe(input());
      expect(input().value).toBe('Con');
    });

    it('without the arrow the list and the caret stay as they were', () => {
      create({ showArrow: false });
      press(input());
      expect(chosen()).toEqual([]);
      expect(document.querySelector('.lc-combobox__option--selected, .lc-combobox__check')).toBeNull();
      expect(selection()).toBe('');
      key('ArrowDown');
      expect(chosen()).toEqual(['4712 Sales']);
      type('4712 SalesSa');
      expect(input().value).toBe('4712 SalesSa');
      // 4.3: only the text comes back there too (`combobox.start-at-choice.spec.ts`).
    });
  });

  it('shows no × while disabled, as lc-select, and a click opens nothing', () => {
    create({ disabled: true });
    expect(clear()).toBeNull();
    press(arrow() as Element);
    expect(expanded()).toBe('false');
    fixture.destroy();
    TestBed.resetTestingModule();
    create({ disabled: true, showArrow: false });
    expect(clear()?.disabled).toBe(true);
  });

  describe('sheet', () => {
    const one = (selector: string, property: string) => valuesOf('combobox/combobox.component.scss', selector)[property];

    it('keeps the text on one line with an ellipsis and gives it the room of lc-select', () => {
      expect(one('.lc-combobox--arrow .lc-combobox__input-wrapper', 'flex-wrap')).toBe('nowrap');
      expect(one('.lc-combobox--arrow .lc-combobox__input-wrapper', 'padding-inline-end')).toBe('min(0.75rem, 12px)');
      expect(one('.lc-combobox--arrow .lc-combobox__input', 'min-width')).toBe('0');
      expect(one('.lc-combobox--arrow .lc-combobox__input', 'text-overflow')).toBe('ellipsis');
    });

    it('a long word in the label breaks as in lc-select, so it does not widen the field', () => {
      const select = valuesOf('select/select.component.scss', '.lc-select__label');
      expect(select['hyphens']).toBe('auto');
      for (const property of ['overflow-wrap', 'hyphens', 'hyphenate-limit-chars']) {
        expect(one('.lc-combobox__label', property)).toBe(select[property]);
      }
    });

    it('the arrow is 20 px and takes a press over the height of the field', () => {
      expect(one('.lc-combobox__arrow', 'inline-size')).toBe('min(1.25rem, 20px)');
      expect(one('.lc-combobox__arrow::before', 'inset-block')).toBe('min(0px, (100% - var(--_height)) / 2)');
    });
  });
});
