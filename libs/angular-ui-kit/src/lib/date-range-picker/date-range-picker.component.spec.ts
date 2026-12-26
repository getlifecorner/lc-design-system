import { readFileSync } from 'fs';
import { resolve } from 'path';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { By } from '@angular/platform-browser';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CdkConnectedOverlay } from '@angular/cdk/overlay';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { valuesOf } from '../../testing/css-rules';
import { DateRangePickerComponent, DateRange } from './date-range-picker.component';

@Component({
  standalone: true,
  imports: [DateRangePickerComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<lc-date-range-picker
    [label]="label()"
    [placeholder]="placeholder()"
    [disabled]="disabled()"
    [minDate]="minDate()"
    [maxDate]="maxDate()"
    [locale]="locale()"
    (valueChange)="lastRange = $event"
  />`,
})
class TestHost {
  label = signal('');
  placeholder = signal('Select date range');
  disabled = signal(false);
  minDate = signal<Date | null>(null);
  maxDate = signal<Date | null>(null);
  locale = signal('de-DE');
  lastRange: DateRange | null = null;
}

@Component({
  standalone: true,
  imports: [DateRangePickerComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<lc-date-range-picker label="Period" [formControl]="control" />`,
})
class FormHost {
  control = new FormControl<DateRange | null>(null);
}

describe('DateRangePickerComponent', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    // Since 3.65 the panel renders in the overlay container, next to the fixture.
    el = document.body;
  });

  it('should create', () => {
    expect(el.querySelector('lc-date-range-picker')).toBeTruthy();
  });

  it('should show placeholder', () => {
    expect(el.querySelector('.lc-drp__value')?.textContent?.trim()).toBe('Select date range');
  });

  it('should open calendar on click', () => {
    expect(el.querySelector('.lc-drp__dropdown')).toBeFalsy();
    (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.lc-drp__dropdown')).toBeTruthy();
  });

  it('should render weekday headers', () => {
    (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
    fixture.detectChanges();
    const weekdays = el.querySelectorAll('.lc-drp__weekday');
    expect(weekdays.length).toBe(7);
    expect(weekdays[0].textContent?.trim()).toBe('Mo');
  });

  it('should render 42 calendar days', () => {
    (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.lc-drp__day').length).toBe(42);
  });

  it('should navigate months', () => {
    (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
    fixture.detectChanges();
    const label = el.querySelector('.lc-drp__month')?.textContent?.trim();
    const nextBtn = el.querySelectorAll('.lc-drp__nav')[1] as HTMLElement;
    nextBtn.click();
    fixture.detectChanges();
    const newLabel = el.querySelector('.lc-drp__month')?.textContent?.trim();
    expect(newLabel).not.toBe(label);
  });

  it('should select start date', () => {
    (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
    fixture.detectChanges();
    const inMonthDays = el.querySelectorAll('.lc-drp__day:not(.lc-drp__day--outside)');
    (inMonthDays[0] as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.lc-drp__day--start')).toBeTruthy();
  });

  it('should select full range', () => {
    (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
    fixture.detectChanges();
    const inMonthDays = el.querySelectorAll('.lc-drp__day:not(.lc-drp__day--outside)');
    (inMonthDays[4] as HTMLElement).click();
    fixture.detectChanges();
    (inMonthDays[10] as HTMLElement).click();
    fixture.detectChanges();
    expect(host.lastRange).toBeTruthy();
    expect(host.lastRange!.start).toBeTruthy();
    expect(host.lastRange!.end).toBeTruthy();
  });

  it('should close after selecting end date', () => {
    (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
    fixture.detectChanges();
    const inMonthDays = el.querySelectorAll('.lc-drp__day:not(.lc-drp__day--outside)');
    (inMonthDays[0] as HTMLElement).click();
    fixture.detectChanges();
    (inMonthDays[5] as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.lc-drp__dropdown')).toBeFalsy();
  });

  it('should show label when provided', () => {
    host.label.set('Period');
    fixture.detectChanges();
    expect(el.querySelector('.lc-drp__label')?.textContent?.trim()).toBe('Period');
  });

  it('should be disabled', () => {
    host.disabled.set(true);
    fixture.detectChanges();
    expect(el.querySelector('.lc-drp__trigger--disabled')).toBeTruthy();
  });

  it('should clear range', () => {
    (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
    fixture.detectChanges();
    const inMonthDays = el.querySelectorAll('.lc-drp__day:not(.lc-drp__day--outside)');
    (inMonthDays[0] as HTMLElement).click();
    fixture.detectChanges();
    (inMonthDays[5] as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.lc-drp__clear')).toBeTruthy();
    (el.querySelector('.lc-drp__clear') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.lc-drp__value--placeholder')).toBeTruthy();
  });

  it('should swap dates if end is before start', () => {
    (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
    fixture.detectChanges();
    const inMonthDays = el.querySelectorAll('.lc-drp__day:not(.lc-drp__day--outside)');
    (inMonthDays[10] as HTMLElement).click();
    fixture.detectChanges();
    (inMonthDays[2] as HTMLElement).click();
    fixture.detectChanges();
    expect(host.lastRange!.start!.getTime()).toBeLessThan(host.lastRange!.end!.getTime());
  });

  it('should show hint for selecting', () => {
    (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.lc-drp__hint')?.textContent?.trim()).toContain('start');
  });

  describe('min/max by calendar day', () => {
    const todayCell = (): HTMLButtonElement | null =>
      el.querySelector('.lc-drp__day--today:not(.lc-drp__day--outside)');

    it('should keep today enabled when minDate is `new Date()` (with time of day)', () => {
      host.minDate.set(new Date());
      fixture.detectChanges();
      (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
      fixture.detectChanges();
      const today = todayCell();
      expect(today).toBeTruthy();
      expect(today!.disabled).toBe(false);
      expect(today!.classList.contains('lc-drp__day--disabled')).toBe(false);
      // yesterday is still disabled
      const cells = Array.from(el.querySelectorAll<HTMLButtonElement>('.lc-drp__day'));
      const idx = cells.indexOf(today!);
      if (idx > 0) expect(cells[idx - 1].disabled).toBe(true);
    });

    it('should keep today enabled when maxDate is midnight today', () => {
      const now = new Date();
      host.maxDate.set(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
      fixture.detectChanges();
      (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
      fixture.detectChanges();
      const today = todayCell();
      expect(today!.disabled).toBe(false);
      const cells = Array.from(el.querySelectorAll<HTMLButtonElement>('.lc-drp__day'));
      const idx = cells.indexOf(today!);
      if (idx < cells.length - 1) expect(cells[idx + 1].disabled).toBe(true);
    });
  });

  describe('trigger, keyboard and ARIA', () => {
    it('should render the trigger as a real button with popup semantics', () => {
      host.label.set('Period');
      fixture.detectChanges();
      const trigger = el.querySelector('.lc-drp__trigger') as HTMLButtonElement;
      expect(trigger.tagName).toBe('BUTTON');
      expect(trigger.type).toBe('button');
      expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      const label = el.querySelector('label') as HTMLLabelElement;
      expect(label.htmlFor).toBe(trigger.id);
      expect(trigger.getAttribute('aria-labelledby')).toContain(label.id);

      trigger.focus();
      trigger.click();
      fixture.detectChanges();
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      const panel = el.querySelector('.lc-drp__dropdown') as HTMLElement;
      expect(panel.getAttribute('role')).toBe('dialog');
      expect(trigger.getAttribute('aria-controls')).toBe(panel.id);
      // clear button is a sibling of the trigger, never nested inside it
      expect(trigger.querySelector('button')).toBeNull();
      // focus moves onto a day cell (today) and returns to the trigger on close
      expect((document.activeElement as HTMLElement).classList.contains('lc-drp__day--today')).toBe(true);
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();
      expect(document.activeElement).toBe(trigger);
    });

    it('should label the month navigation buttons', () => {
      (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
      fixture.detectChanges();
      const navs = el.querySelectorAll('.lc-drp__nav');
      expect(navs[0].getAttribute('aria-label')).toBe('Previous month');
      expect(navs[1].getAttribute('aria-label')).toBe('Next month');
    });

    it('should close on Escape and stop propagation, and only when open', () => {
      const outer = jest.fn();
      document.addEventListener('keydown', outer);
      const trigger = el.querySelector('.lc-drp__trigger') as HTMLElement;

      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      expect(outer).toHaveBeenCalledTimes(1); // closed: not consumed

      trigger.click();
      fixture.detectChanges();
      expect(el.querySelector('.lc-drp__dropdown')).toBeTruthy();
      const nav = el.querySelector('.lc-drp__nav') as HTMLElement;
      nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      fixture.detectChanges();
      expect(el.querySelector('.lc-drp__dropdown')).toBeFalsy();
      expect(outer).toHaveBeenCalledTimes(1); // open: consumed
      document.removeEventListener('keydown', outer);
    });

    it('should close on outside click but not on inside click', () => {
      (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
      fixture.detectChanges();
      (el.querySelector('.lc-drp__month') as HTMLElement).click();
      fixture.detectChanges();
      expect(el.querySelector('.lc-drp__dropdown')).toBeTruthy();

      (el.querySelector('.cdk-overlay-backdrop') as HTMLElement).click();
      fixture.detectChanges();
      expect(el.querySelector('.lc-drp__dropdown')).toBeFalsy();
    });

    it('should format weekdays and month title in the given locale', () => {
      host.locale.set('en-US');
      fixture.detectChanges();
      (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
      fixture.detectChanges();
      const weekdays = el.querySelectorAll('.lc-drp__weekday');
      expect(weekdays[0].textContent?.trim()).toBe('Mon');
      expect(weekdays[6].textContent?.trim()).toBe('Sun');
      const monthLabel = el.querySelector('.lc-drp__month')?.textContent?.trim() ?? '';
      expect(monthLabel).toBe(new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
    });
  });
});

describe('DateRangePickerComponent with FormControl', () => {
  let fixture: ComponentFixture<FormHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FormHost] }).compileComponents();
    fixture = TestBed.createComponent(FormHost);
    fixture.detectChanges();
  });

  it('should implement setDisabledState (control.disable() disables the trigger)', () => {
    const el: HTMLElement = fixture.nativeElement;
    const trigger = el.querySelector('.lc-drp__trigger') as HTMLButtonElement;
    expect(trigger.disabled).toBe(false);

    fixture.componentInstance.control.disable();
    fixture.detectChanges();
    expect(trigger.disabled).toBe(true);
    expect(el.querySelector('.lc-drp__field--disabled')).toBeTruthy();
    trigger.click();
    fixture.detectChanges();
    expect(el.querySelector('.lc-drp__dropdown')).toBeFalsy();

    fixture.componentInstance.control.enable();
    fixture.detectChanges();
    expect(trigger.disabled).toBe(false);
  });

  it('should write the control value into the trigger and propagate a picked range', () => {
    const el: HTMLElement = document.body;
    const { control } = fixture.componentInstance;
    control.setValue({ start: new Date(2024, 0, 3), end: new Date(2024, 0, 9) });
    fixture.detectChanges();
    // Without a locale the field is English (4.0).
    expect(el.querySelector('.lc-drp__value')?.textContent).toContain('01/03/2024');

    (el.querySelector('.lc-drp__trigger') as HTMLElement).click();
    fixture.detectChanges();
    const days = el.querySelectorAll<HTMLButtonElement>('.lc-drp__day:not(.lc-drp__day--outside)');
    days[0].click();
    fixture.detectChanges();
    days[4].click();
    fixture.detectChanges();
    expect(control.value?.start?.getDate()).toBe(1);
    expect(control.value?.end?.getDate()).toBe(5);
  });
});

describe('date-range-picker.component 3.3: SI-8 field border', () => {
  it('draws the field boundary with --lc-field-line (≥ 3:1, WCAG 1.4.11)', () => {
    const scss = readFileSync(resolve(__dirname, 'date-range-picker.component.scss'), 'utf-8');
    const rule = scss.match(/&__field \{([^}]*)/m)?.[1] ?? '';
    expect(rule).toMatch(/border: 1px solid var\(--lc-field-line/);
  });

  it('never draws a field boundary with the decorative --lc-hairline', () => {
    const scss = readFileSync(resolve(__dirname, 'date-range-picker.component.scss'), 'utf-8');
    const rule = scss.match(/&__field \{([^}]*)/m)?.[1] ?? '';
    expect(rule).not.toMatch(/border(-color)?: (\dpx solid )?var\(--lc-hairline\)/);
  });
});

/**
 * 3.65 (request 090, AC-45, AC-46): the panel opens in the overlay layer, as
 * lc-datepicker's. The 3.64 shift (089 A-9, A-14), which kept it inside the box that
 * clips the field, is gone together with its tests: no box clips the panel any more.
 */
describe('date-range-picker.component 3.65: the panel in the overlay layer', () => {
  @Component({
    imports: [DateRangePickerComponent],
    template: `<div class="box" style="overflow: auto"><lc-date-range-picker label="Zeitraum" /></div>`,
  })
  class BoxHost {}

  const query = (selector: string) => document.querySelector<HTMLElement>(selector);
  let fixture: ComponentFixture<BoxHost>;
  let trigger: HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [BoxHost] }).compileComponents();
    fixture = TestBed.createComponent(BoxHost);
    fixture.detectChanges();
    trigger = query('.lc-drp__trigger') as HTMLButtonElement;
    trigger.focus();
    trigger.click();
    fixture.detectChanges();
  });

  it('renders the panel outside the scrolling box, under a transparent backdrop, without inline sizes', () => {
    const panel = query('.lc-drp__dropdown') as HTMLElement;
    expect(panel.closest('.cdk-overlay-container')).not.toBeNull();
    expect(query('.box')?.contains(panel)).toBe(false);
    expect(query('.cdk-overlay-backdrop')?.classList.contains('cdk-overlay-transparent-backdrop')).toBe(true);
    expect(panel.getAttribute('style')).toBeNull();
  });

  // Since 4.1 the margins lie in the geometry, as in lc-datepicker. The CDK checks from 0
  // whether the panel fits: in RTL at 320 px it began at 0 in spite of a viewport margin of 8.
  // The boxes are measured in the stories; jsdom has no layout.
  it('opens under the field, above it without room, pushed into the window without a margin of the CDK', () => {
    const origin = query('.lc-drp__overlay-origin') as HTMLElement;
    expect(origin.parentElement).toBe(query('.lc-drp__field'));
    expect([origin.nextElementSibling, origin.childNodes.length, origin.getAttribute('aria-hidden')]).toEqual([null, 0, 'true']);
    const overlay = fixture.debugElement.queryAllNodes(By.directive(CdkConnectedOverlay))[0].injector.get(CdkConnectedOverlay);
    expect(overlay.origin).toBe(origin);
    expect([overlay.push, overlay.viewportMargin]).toEqual([true, 0]);
    expect(overlay.positions).toEqual([
      { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
      { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' },
    ]);
  });

  it('keeps 4 px to the field and 8 px to the window: the origin gives what the margin of the panel takes', () => {
    const file = 'date-range-picker/date-range-picker.component.scss';
    // From the border of the field (1 px): 4 px shorter above and below, 8 px longer at the start.
    expect(valuesOf(file, '.lc-drp__overlay-origin')).toEqual({
      position: 'absolute',
      'inset-block': 'calc(var(--lc-space-1) - 1px)',
      'inset-inline': 'calc(-1 * (var(--lc-space-2) + 1px)) 0',
      visibility: 'hidden',
      'pointer-events': 'none',
    });
    expect(valuesOf(file, '.lc-drp__field')).toMatchObject({ position: 'relative', border: '1px solid var(--lc-field-line)' });
    const panel = valuesOf(file, '.lc-drp__dropdown');
    expect([panel['margin'], panel['margin-block']]).toEqual(['var(--lc-space-2)', undefined]);
  });

  it('moves the focus onto a day and keeps Tab inside (focus trap)', () => {
    const panel = query('.lc-drp__dropdown') as HTMLElement;
    expect(document.activeElement?.classList.contains('lc-drp__day')).toBe(true);
    expect(panel.contains(document.activeElement)).toBe(true);
    expect(panel.parentElement?.querySelectorAll('.cdk-focus-trap-anchor')).toHaveLength(2);
  });

  it('Escape in the panel closes only the panel and returns the focus to the trigger', () => {
    const outer = jest.fn();
    const keys = jest.fn();
    document.addEventListener('keydown', outer);
    query('.box')?.addEventListener('keydown', keys);
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.activeElement?.dispatchEvent(event);
    fixture.detectChanges();
    document.removeEventListener('keydown', outer);
    expect(query('.lc-drp__dropdown')).toBeNull();
    expect(event.defaultPrevented).toBe(true);
    expect(outer).not.toHaveBeenCalled();
    expect(keys).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(trigger);
  });

  it.each(['.lc-drp__month', '.lc-drp__weekday', '.lc-drp__dropdown'])('Escape after a click on %s closes only the panel and returns the focus', (place) => {
    // A press moves the focus to the nearest element that can take it, else to <body>.
    const focusable = query(place)?.closest<HTMLElement>('button, [tabindex]');
    expect(focusable).toBe(query('.lc-drp__dropdown'));
    focusable?.focus();
    expect(document.activeElement).toBe(focusable);
    const outer = jest.fn();
    document.addEventListener('keydown', outer);
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    document.removeEventListener('keydown', outer);
    expect(query('.lc-drp__dropdown')).toBeNull();
    expect(outer).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(trigger);
  });

  it('a press on the backdrop closes it and returns the focus, also when the press dropped it', () => {
    (document.activeElement as HTMLElement).blur();
    query('.cdk-overlay-backdrop')?.click();
    fixture.detectChanges();
    expect(query('.lc-drp__dropdown')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('is no wider than the window less 8 px a side, and scrolls itself in a low window', () => {
    const scss = readFileSync(resolve(__dirname, 'date-range-picker.component.scss'), 'utf-8');
    expect(scss).toContain('width: min(calc(100vw - 16px), 334px);');
    expect(scss).toMatch(/max-block-size: calc\(100dvh - 16px\);\s*overflow-y: auto;/);
    expect(scss).not.toMatch(/__dropdown \{[^}]*position: absolute/);
  });
});

/**
 * 3.65 (request 090, review finding 9): the clear button leaves the DOM with the value,
 * so the focus goes back to the trigger, as in lc-select and lc-datepicker (WCAG 2.4.3).
 */
describe('date-range-picker.component 3.65: the focus after the clear button', () => {
  const RANGE = `[ngModel]="range" (valueChange)="onChange($event)"`;

  @Component({
    imports: [DateRangePickerComponent, FormsModule],
    template: `<lc-date-range-picker label="Period" ${RANGE} /><button id="next" type="button">Next</button>`,
    changeDetection: ChangeDetectionStrategy.Eager,
  })
  class PlainHost {
    range: DateRange = { start: new Date(2026, 10, 9), end: new Date(2026, 10, 20) };
    onChange: (range: DateRange) => void = jest.fn();
  }

  @Component({
    imports: [DateRangePickerComponent, FormsModule, ModalComponent],
    template: `<lc-modal [open]="true" ariaLabel="Period"><lc-date-range-picker label="Period" ${RANGE} /></lc-modal>`,
    changeDetection: ChangeDetectionStrategy.Eager,
  })
  class DialogHost extends PlainHost {}

  @Component({
    imports: [DateRangePickerComponent, FormsModule, DrawerComponent],
    template: `<lc-drawer [open]="true" title="Filter"><lc-date-range-picker label="Period" ${RANGE} /></lc-drawer>`,
    changeDetection: ChangeDetectionStrategy.Eager,
  })
  class DrawerHost extends PlainHost {}

  const query = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector) as T;

  async function render(host: typeof PlainHost) {
    await TestBed.configureTestingModule({ imports: [host] }).compileComponents();
    const fixture = TestBed.createComponent(host);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it.each([
    ['on a page', PlainHost],
    ['in a dialog', DialogHost],
    ['in a drawer', DrawerHost],
  ])('%s: is on the trigger, with the button focused (key) or not (a press in Safari)', async (_, host) => {
    for (const byKey of [true, false]) {
      const fixture = await render(host);
      const clear = query<HTMLButtonElement>('.lc-drp__clear');
      if (byKey) clear.focus();
      else (document.activeElement as HTMLElement | null)?.blur();
      expect(document.activeElement).toBe(byKey ? clear : document.body);
      clear.click();
      fixture.detectChanges();
      expect(query('.lc-drp__clear')).toBeNull();
      expect(fixture.componentInstance.onChange).toHaveBeenCalledWith({ start: null, end: null });
      expect(document.activeElement).toBe(query('.lc-drp__trigger'));
      // The panel stays closed: only the focus moves.
      expect(query('.lc-drp__dropdown')).toBeNull();
      fixture.destroy();
      TestBed.resetTestingModule();
    }
  });

  it('stays where a valueChange handler put it', async () => {
    const fixture = await render(PlainHost);
    fixture.componentInstance.onChange = () => query('#next').focus();
    const clear = query('.lc-drp__clear');
    clear.focus();
    clear.click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(query('#next'));
  });
});
