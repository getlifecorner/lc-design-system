import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { ComboboxComponent, type ComboboxOption } from './combobox.component';

/** 4.3: ArrowUp goes to the last row of the list while none is highlighted; it went to the last but one. */
const PROJECTS = ['Harbour office', 'Library', 'School annex', 'Town hall', 'Warehouse'];

describe('lc-combobox: ArrowUp with nothing highlighted', () => {
  let fixture: ComponentFixture<ComboboxComponent<string | string[]>>;
  const input = () => (fixture.nativeElement as HTMLElement).querySelector('input') as HTMLInputElement;
  const rows = () => [...document.querySelectorAll<HTMLElement>('.lc-combobox__option')];
  const text = (row: Element | null) => row?.textContent?.trim() ?? null;
  /** The row a screen reader is on (`aria-activedescendant`). */
  const active = () => text(document.getElementById(input().getAttribute('aria-activedescendant') ?? ''));
  const key = (name: string) => {
    input().dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
    fixture.detectChanges();
  };
  const type = (value: string) => {
    input().value = value;
    input().dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };

  const open = (count: number, inputs: Record<string, unknown> = {}) => {
    fixture = TestBed.createComponent<ComboboxComponent<string | string[]>>(ComboboxComponent);
    const options: ComboboxOption[] = PROJECTS.slice(0, count).map((label, i) => ({ value: `p${i + 1}`, label }));
    fixture.componentRef.setInput('options', options);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    input().focus();
    fixture.detectChanges();
    expect(rows()).toHaveLength(count);
  };

  afterEach(() => fixture.destroy());

  it.each([1, 2, 5])('goes to the last of %i, then one back', (count) => {
    open(count);
    expect(active()).toBeNull();
    key('ArrowUp');
    expect(active()).toBe(PROJECTS[count - 1]);
    key('ArrowUp');
    expect(active()).toBe(PROJECTS[(2 * count - 2) % count]);
  });

  it('goes to the "Create" row, which is the last one while it is shown', () => {
    open(5, { allowCreate: true });
    type('Lib');
    expect(rows().map(text)).toEqual(['Library', 'Create "Lib"']);
    key('ArrowUp');
    expect(active()).toBe('Create "Lib"');
    key('ArrowUp');
    expect(active()).toBe('Library');
    // Alone in the list, too.
    type('Museum');
    key('ArrowUp');
    expect(active()).toBe('Create "Museum"');
  });

  it('goes to the choice with `showArrow`; without a choice to the last', () => {
    open(5, { showArrow: true, value: 'p2' });
    key('ArrowUp');
    expect(active()).toBe('Library');
    key('ArrowUp');
    expect(active()).toBe('Harbour office');
    fixture.destroy();
    open(5, { showArrow: true });
    key('ArrowUp');
    expect(active()).toBe('Warehouse');
  });

  it('leaves ArrowDown as it was: the first row, and from the last one the first again', () => {
    open(2);
    key('ArrowDown');
    expect(active()).toBe('Harbour office');
    key('ArrowDown');
    key('ArrowDown');
    expect(active()).toBe('Harbour office');
  });
});
