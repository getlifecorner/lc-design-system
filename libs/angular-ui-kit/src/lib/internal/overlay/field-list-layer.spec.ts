import { ChangeDetectionStrategy, Component, signal, viewChild, type Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComboboxComponent } from '../../combobox';
import { DatepickerComponent } from '../../datepicker';
import { DateRangePickerComponent } from '../../date-range-picker';
import { DrawerComponent } from '../../drawer';
import { ModalComponent } from '../../modal';
import { PopoverComponent } from '../../popover';
import { SelectComponent } from '../../select';
import { fieldListLayer } from './field-list-layer';
import { OverlayStackService } from './overlay-stack.service';

@Component({
  selector: 'lc-test-fields',
  imports: [SelectComponent, ComboboxComponent, DatepickerComponent, DateRangePickerComponent],
  template: `
    <p class="inside">Show only</p>
    <lc-select label="Project" [options]="options" />
    <lc-combobox label="Cost centre" [options]="options" />
    <lc-datepicker label="From" />
    <lc-datepicker class="appointment" label="Appointment" mode="datetime" />
    <lc-date-range-picker label="Period" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FieldsComponent {
  readonly options = [
    { value: 'harbour', label: 'Harbour office' },
    { value: 'library', label: 'Library' },
  ];
}

@Component({
  imports: [FieldsComponent, PopoverComponent],
  template: `
    <p class="page">Beside</p>
    <lc-popover><button popover-trigger type="button">Filter</button><div popover-content><lc-test-fields /></div></lc-popover>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class InPopover {
  private readonly popover = viewChild.required(PopoverComponent);
  show(): void {
    this.popover().open();
  }
}

@Component({
  imports: [FieldsComponent, ModalComponent],
  template: `<lc-modal [open]="open()" (openChange)="open.set($event)"><div slot="body"><lc-test-fields /></div></lc-modal>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class InModal {
  readonly open = signal(false);
  show(): void {
    this.open.set(true);
  }
}

@Component({
  imports: [FieldsComponent, DrawerComponent],
  template: `<lc-drawer title="Filter" [open]="open()" (closed)="open.set(false)"><lc-test-fields /></lc-drawer>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class InDrawer {
  readonly open = signal(false);
  show(): void {
    this.open.set(true);
  }
}

/** Where the field stands: the page, what shows that it is there, and what a click beside it hits. */
const PLACES: [string, Type<{ show(): void }>, panel: string, beside: string][] = [
  ['lc-popover', InPopover, '.popover__panel', '.page'],
  ['lc-modal', InModal, '.lc-modal', '.lc-modal-backdrop'],
  ['lc-drawer', InDrawer, '.lc-drawer__panel--open', '.lc-drawer__overlay'],
];

/** The field, what opens its list with a click, and the list. */
const LISTS: [string, field: string, list: string][] = [
  ['lc-select', 'lc-select [role="combobox"]', '.lc-select__dropdown'],
  ['lc-combobox', 'lc-combobox input', '.lc-combobox__dropdown'],
  ['lc-datepicker', 'lc-datepicker input', '.lc-datepicker-calendar'],
  ['the times of lc-datepicker', '.appointment .lc-datepicker-time-wrapper input', '.lc-datepicker-times'],
  ['lc-date-range-picker', 'lc-date-range-picker button', '.lc-drp__dropdown'],
];

const wait = (ms = 0) => new Promise((done) => setTimeout(done, ms));

/** 4.3: the open list of a field is the top layer: one click beside closes one layer, as Escape does. */
describe.each(PLACES)('the list of a field in %s', (_, page, panel, besidePanel) => {
  let fixture: ComponentFixture<{ show(): void }>;
  const q = (selector: string) => document.querySelector<HTMLElement>(selector);
  const settle = async (ms = 0) => {
    fixture.detectChanges();
    await wait(ms);
    fixture.detectChanges();
  };
  /** What the pointer hits beside everything: the backdrop of an open list, else the place beside the panel. */
  const beside = () => {
    const backdrops = [...document.querySelectorAll<HTMLElement>('.cdk-overlay-backdrop')];
    return backdrops.find((el) => el.style.pointerEvents !== 'none') ?? (q(besidePanel) as HTMLElement);
  };
  /** One press as the browser sends it: the focus leaves the field with the button going down. */
  const press = async (target: HTMLElement, hold = 0) => {
    const send = (type: string, on: HTMLElement) => on.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, composed: true }));
    if (send('mousedown', target)) {
      if (target.matches('input, button, [tabindex]')) target.focus();
      else (document.activeElement as HTMLElement | null)?.blur();
    }
    await settle(hold);
    // A backdrop that has gone in the meantime no longer takes the pointer: the click goes to the page.
    const up = target.style.pointerEvents === 'none' ? document.body : target;
    send('mouseup', up);
    send('click', up);
    await settle();
  };
  const escape = async () => {
    const event = new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true, cancelable: true, composed: true });
    (document.activeElement ?? document.body).dispatchEvent(event);
    await settle();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(withXhr()), provideHttpClientTesting()] });
    fixture = TestBed.createComponent(page);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    fixture.componentInstance.show();
    await settle();
    expect(q(panel)).not.toBeNull();
  });

  afterEach(async () => {
    (document.activeElement as HTMLElement | null)?.blur();
    fixture.destroy();
    fixture.nativeElement.remove();
    await wait();
  });

  describe.each(LISTS)('%s', (__, field, list) => {
    const openList = async () => {
      (document.activeElement as HTMLElement | null)?.blur();
      await press(q(field) as HTMLElement);
      expect(q(list)).not.toBeNull();
    };
    beforeEach(openList);

    it('a click beside both closes only the list, the next one what is around the field', async () => {
      await press(beside());
      expect(q(list)).toBeNull();
      expect(q(panel)).not.toBeNull();
      await press(beside());
      expect(q(panel)).toBeNull();
    });

    it('so does a slow press, whose list goes with the focus before the click', async () => {
      await press(beside(), 260);
      expect(q(list)).toBeNull();
      expect(q(panel)).not.toBeNull();
      await press(beside());
      expect(q(panel)).toBeNull();
    });

    it('and Escape, also from outside the field', async () => {
      await escape();
      expect(q(list)).toBeNull();
      expect(q(panel)).not.toBeNull();
      await openList();
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true, cancelable: true }));
      await settle();
      expect(q(list)).toBeNull();
      expect(q(panel)).not.toBeNull();
      await escape();
      expect(q(panel)).toBeNull();
    });

    it('a click inside closes the list only', async () => {
      await press(beside().classList.contains('cdk-overlay-backdrop') ? beside() : (q('.inside') as HTMLElement));
      expect(q(list)).toBeNull();
      expect(q(panel)).not.toBeNull();
    });
  });
});

describe('fieldListLayer', () => {
  const click = () => document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const mouse = (type: string) => document.body.dispatchEvent(new MouseEvent(type, { bubbles: true }));
  let stack: OverlayStackService;
  let closed: string[];
  const off: (() => void)[] = [];
  /** A layer below that closes on a click it may claim. */
  const outer = () => {
    const listener = (event: Event) => {
      if (stack.claim('outer', event)) closed.push('outer');
    };
    document.addEventListener('click', listener);
    off.push(() => document.removeEventListener('click', listener));
  };
  /** A list that closes itself, and leaves the stack at once, on a click anywhere. */
  const field = () => {
    const open = signal(false);
    TestBed.runInInjectionContext(() => fieldListLayer(open));
    const listener = () => {
      if (!open()) return;
      open.set(false);
      closed.push('list');
      TestBed.tick();
    };
    document.addEventListener('click', listener);
    off.push(() => document.removeEventListener('click', listener));
    return (value: boolean) => {
      open.set(value);
      TestBed.tick();
    };
  };

  beforeEach(() => {
    stack = TestBed.inject(OverlayStackService);
    stack.push('outer');
    closed = [];
  });

  afterEach(() => off.splice(0).forEach((end) => end()));

  it.each(['the layer below', 'the field'])('one layer per click, with the document listener of %s first', (first) => {
    if (first === 'the layer below') outer();
    const set = field();
    if (first !== 'the layer below') outer();
    set(true);
    click();
    expect(closed).toEqual(['list']);
    click();
    expect(closed).toEqual(['list', 'outer']);
  });

  it('keeps its place for the click of a press during which the list closed', async () => {
    outer();
    const set = field();
    set(true);
    mouse('mousedown');
    set(false);
    expect(stack.isTop('outer')).toBe(false);
    mouse('mouseup');
    click();
    expect(closed).toEqual([]);
    await wait();
    expect(stack.isTop('outer')).toBe(true);
    click();
    expect(closed).toEqual(['outer']);
  });

  it('gives its place back when the press ends without a click, or a new one begins', async () => {
    const set = field();
    set(true);
    mouse('mousedown');
    set(false);
    mouse('dragend');
    await wait();
    expect(stack.isTop('outer')).toBe(true);
    set(true);
    mouse('mousedown');
    set(false);
    mouse('mousedown');
    expect(stack.isTop('outer')).toBe(true);
  });

  it('listens to the document only while the list is open, and leaves with the field', () => {
    const add = jest.spyOn(document, 'addEventListener');
    const open = signal(false);
    @Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
    class Field {
      constructor() {
        fieldListLayer(open);
      }
    }
    const fixture = TestBed.createComponent(Field);
    fixture.detectChanges();
    expect(add).not.toHaveBeenCalled();
    open.set(true);
    fixture.detectChanges();
    expect(add).toHaveBeenCalled();
    expect(stack.isTop('outer')).toBe(false);
    fixture.destroy();
    expect(stack.isTop('outer')).toBe(true);
    outer();
    click();
    expect(closed).toEqual(['outer']);
    add.mockRestore();
  });
});
