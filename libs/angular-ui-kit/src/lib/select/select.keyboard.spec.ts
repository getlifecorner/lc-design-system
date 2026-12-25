import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { SelectComponent, type SelectOption, type SelectValue } from './select.component';

/**
 * 3.65 (request 090, review round 1, design §3.2): the clear button works with
 * Enter and Space, and the search field of an open list is one Tab or one
 * character away. The keys were taken by the select, so a value could not be
 * cleared, and the search was reached only after everything else on the page.
 */
@Component({
  standalone: true,
  imports: [SelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-select
      ariaLabel="Assignee"
      [searchable]="searchable()"
      [multiple]="multiple()"
      [options]="options"
      (valueChange)="onChange($event)"
      (opened)="events.push('opened')"
      (closed)="events.push('closed')"
    />
    <button type="button" id="elsewhere">Elsewhere</button>
  `,
  host: { '(keydown)': 'outer.push($event.key)' },
})
class Host {
  readonly searchable = signal(false);
  readonly multiple = signal(false);
  readonly options: SelectOption[] = [
    { value: 'ada', label: 'Ada Berg' },
    { value: 'ben', label: 'Ben Ito' },
    { value: 'cleo', label: 'Cleo Marsh' },
  ];
  readonly events: string[] = [];
  readonly outer: string[] = [];
  focusOnChange: HTMLElement | null = null;
  onChange(value: SelectValue): void {
    this.events.push(`change:${JSON.stringify(value)}`);
    this.focusOnChange?.focus();
  }
}

describe('lc-select — clear and search by keyboard (3.65)', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const el = () => fixture.nativeElement as HTMLElement;
  const trigger = () => el().querySelector('[role="combobox"]') as HTMLElement;
  const clearButton = () => el().querySelector<HTMLButtonElement>('.lc-select__clear');
  const panel = () => document.querySelector<HTMLElement>('.cdk-overlay-container .lc-select__dropdown');
  const search = () => panel()?.querySelector<HTMLInputElement>('.lc-select__search-input') as HTMLInputElement;
  const select = () => fixture.debugElement.query((d) => d.componentInstance instanceof SelectComponent).componentInstance as SelectComponent;

  /** Presses a key as a browser does: Enter and Space click the focused button unless a handler took the key. */
  const press = (key: string, init: KeyboardEventInit = {}): KeyboardEvent => {
    const target = document.activeElement as HTMLElement;
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    if ((key === 'Enter' || key === ' ') && target instanceof HTMLButtonElement && !event.defaultPrevented) target.click();
    fixture.detectChanges();
    return event;
  };
  const render = (set: (h: Host) => void = () => undefined, value: SelectValue = 'ben') => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    set(host);
    fixture.detectChanges();
    select().value.set(value);
    fixture.detectChanges();
    // Writing the model says `valueChange` too: the tests count what the keys do.
    host.events.length = 0;
  };

  afterEach(() => fixture?.destroy());

  describe('clear button', () => {
    it.each(['Enter', ' '])('"%s" clears, keeps the list closed and moves the focus to the select', (key) => {
      render();
      clearButton()?.focus();
      press(key);
      expect(host.events).toEqual(['change:null']);
      expect(panel()).toBeNull();
      expect(clearButton()).toBeNull();
      expect(document.activeElement).toBe(trigger());
    });

    it('takes no other key: arrows, Home and End open and move nothing', () => {
      render();
      clearButton()?.focus();
      for (const key of ['ArrowDown', 'ArrowUp', 'Home', 'End', 'a']) expect(press(key).defaultPrevented).toBe(false);
      expect(host.events).toEqual([]);
      expect(panel()).toBeNull();
    });

    it('closes an open list with Enter, and with Escape without the key going on', () => {
      render();
      trigger().click();
      fixture.detectChanges();
      clearButton()?.focus();
      host.outer.length = 0;
      press('Escape');
      expect(panel()).toBeNull();
      expect(host.outer).toEqual([]);
      trigger().click();
      fixture.detectChanges();
      clearButton()?.focus();
      press('Enter');
      expect(panel()).toBeNull();
      expect(host.events).toEqual(['opened', 'closed', 'opened', 'change:null', 'closed']);
      expect(document.activeElement).toBe(trigger());
    });

    it('moves the focus to the select after a press that left it on <body>', () => {
      render();
      clearButton()?.click();
      fixture.detectChanges();
      expect(document.activeElement).toBe(trigger());
    });

    it('never takes the focus from an element a valueChange handler focused', () => {
      render();
      const elsewhere = el().querySelector('#elsewhere') as HTMLElement;
      host.focusOnChange = elsewhere;
      clearButton()?.focus();
      press('Enter');
      expect(document.activeElement).toBe(elsewhere);
    });

    it('Enter and Space on the select itself still open the list', () => {
      render();
      trigger().focus();
      expect(press('Enter').defaultPrevented).toBe(true);
      expect(panel()).not.toBeNull();
      expect(host.events).toEqual(['opened']);
    });
  });

  describe('search field', () => {
    const open = (set: (h: Host) => void = () => undefined, value: SelectValue = null) => {
      render((h) => {
        h.searchable.set(true);
        set(h);
      }, value);
      trigger().focus();
      press('Enter');
      expect(document.activeElement).toBe(trigger());
    };

    it('Tab moves into it instead of the clear button or the next field', () => {
      open(undefined, 'ben');
      expect(press('Tab').defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(search());
    });

    it.each([
      ['b', {}],
      ['Ä', { shiftKey: true }],
      ['@', { ctrlKey: true, altKey: true }],
      ['@', { altKey: true }],
    ])('"%s" %o moves into it and is typed there', (key, init) => {
      open();
      // Not prevented: the browser types the character into the field that has the focus now.
      expect(press(key, init).defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(search());
    });

    it.each([
      ['Tab', { shiftKey: true }],
      ['f', { ctrlKey: true }],
      ['f', { metaKey: true }],
      ['Shift', { shiftKey: true }],
    ])('"%s" %o stays with the browser', (key, init) => {
      open();
      expect(press(key, init).defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(trigger());
    });

    it('filters, chooses with the arrows and Enter, and returns the focus', () => {
      open();
      press('c');
      search().value = 'c';
      search().dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect([...(panel()?.querySelectorAll('[role="option"]') ?? [])].map((o) => o.textContent?.trim())).toEqual(['Cleo Marsh']);
      press('ArrowDown');
      press('Enter');
      expect(host.events).toEqual(['opened', 'change:"cleo"', 'closed']);
      expect(document.activeElement).toBe(trigger());
    });

    it('Escape in it closes and returns the focus, and an enclosing dialog does not get the key', () => {
      open();
      press('Tab');
      host.outer.length = 0;
      press('Escape');
      expect(panel()).toBeNull();
      expect(host.outer).toEqual([]);
      expect(document.activeElement).toBe(trigger());
    });

    it('Space on the select still chooses the highlighted option', () => {
      open();
      press('ArrowDown');
      press(' ');
      expect(host.events).toEqual(['opened', 'change:"ada"', 'closed']);
    });

    it('works with several values too', () => {
      open((h) => h.multiple.set(true), ['ada']);
      press('Tab');
      expect(document.activeElement).toBe(search());
    });

    it('without `searchable` Tab and characters do nothing, as before', () => {
      render();
      trigger().focus();
      press('Enter');
      for (const key of ['Tab', 'b']) expect(press(key).defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(trigger());
      expect(host.events).toEqual(['opened']);
    });

    it('while the list is closed Tab and characters do nothing, as before', () => {
      render((h) => h.searchable.set(true));
      trigger().focus();
      for (const key of ['Tab', 'b']) expect(press(key).defaultPrevented).toBe(false);
      expect(panel()).toBeNull();
      expect(document.activeElement).toBe(trigger());
    });
  });
});
