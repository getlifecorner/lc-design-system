import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { CalendarComponent, CalendarView } from './calendar.component';

describe('CalendarComponent', () => {
  let fixture: ComponentFixture<CalendarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CalendarComponent] }).compileComponents();
    fixture = TestBed.createComponent(CalendarComponent);
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render month view by default', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.lc-calendar__month')).toBeTruthy();
  });

  it('should render 7 weekday headers', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.lc-calendar__weekday').length).toBe(7);
  });

  it('should render 6 week rows', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.lc-calendar__week-row').length).toBe(6);
  });

  it('should render week view', () => {
    fixture.componentRef.setInput('view', 'week');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.lc-calendar__time-grid')).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('.lc-calendar__time-col-header').length).toBe(7);
  });

  it('should render day view', () => {
    fixture.componentRef.setInput('view', 'day');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.lc-calendar__time-grid--day')).toBeTruthy();
  });

  it('should display events in month view', () => {
    const today = new Date();
    fixture.componentRef.setInput('events', [
      { id: '1', title: 'Test Event', start: today, end: today },
    ]);
    fixture.detectChanges();
    const dots = fixture.nativeElement.querySelectorAll('.lc-calendar__event-dot');
    expect(dots.length).toBeGreaterThanOrEqual(1);
  });

  it('carries the area colour of an event, and none without it', () => {
    const today = new Date();
    fixture.componentRef.setInput('events', [
      { id: '1', title: 'Site visit', start: today, end: today, accent: 3 },
      { id: '2', title: 'Office day', start: today, end: today },
    ]);
    for (const [view, selector] of [['month', '.lc-calendar__event-dot'], ['week', '.lc-calendar__time-event'], ['day', '.lc-calendar__time-event']] as const) {
      fixture.componentRef.setInput('view', view);
      fixture.detectChanges();
      const accents = [...fixture.nativeElement.querySelectorAll(selector)].map((event: Element) => event.getAttribute('data-accent'));
      expect(accents).toEqual(['3', null]);
    }
  });

  it('should display view toggle buttons', () => {
    fixture.detectChanges();
    const buttons = fixture.nativeElement.querySelectorAll('.lc-calendar__view-toggle button');
    expect(buttons.length).toBe(3);
  });

  it('should navigate and update header title', () => {
    fixture.detectChanges();
    const title1 = fixture.nativeElement.querySelector('.lc-calendar__title').textContent;
    const nextBtn = fixture.nativeElement.querySelectorAll('.lc-calendar__nav-btn')[1];
    nextBtn.click();
    fixture.detectChanges();
    const title2 = fixture.nativeElement.querySelector('.lc-calendar__title').textContent;
    expect(title1).not.toBe(title2);
  });
});

describe('CalendarComponent accessibility', () => {
  let fixture: ComponentFixture<CalendarComponent>;

  const today = new Date();
  const at = (h: number, m = 0) => new Date(today.getFullYear(), today.getMonth(), today.getDate(), h, m);

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CalendarComponent] }).compileComponents();
    fixture = TestBed.createComponent(CalendarComponent);
    fixture.componentRef.setInput('events', [
      { id: '1', title: 'Placeholder event', start: at(9), end: at(10), tone: 'info' },
    ]);
  });

  it('should render month day cells as keyboard-activatable buttons with accessible names', () => {
    const dateClick = jest.fn();
    fixture.componentInstance.dateClick.subscribe(dateClick);
    fixture.detectChanges();

    const dayButtons = fixture.nativeElement.querySelectorAll('button.lc-calendar__day-number');
    expect(dayButtons.length).toBe(42);
    dayButtons.forEach((b: HTMLButtonElement) => {
      expect(b.getAttribute('type')).toBe('button');
      expect(b.getAttribute('aria-label')).toBeTruthy();
    });

    // Buttons are activated by Enter/Space through the native click; a click must emit exactly once
    // (the surrounding cell also listens for clicks).
    (dayButtons[10] as HTMLButtonElement).click();
    expect(dateClick).toHaveBeenCalledTimes(1);
    expect(dateClick.mock.calls[0][0]).toBeInstanceOf(Date);
  });

  it('should mark today with aria-current', () => {
    fixture.detectChanges();
    const current = fixture.nativeElement.querySelectorAll('button.lc-calendar__day-number[aria-current="date"]');
    expect(current.length).toBe(1);
  });

  it('should render events as buttons named after the event and emit eventClick only', () => {
    const dateClick = jest.fn();
    const eventClick = jest.fn();
    fixture.componentInstance.dateClick.subscribe(dateClick);
    fixture.componentInstance.eventClick.subscribe(eventClick);
    fixture.detectChanges();

    const evt = fixture.nativeElement.querySelector('button.lc-calendar__event-dot') as HTMLButtonElement;
    expect(evt).toBeTruthy();
    expect(evt.getAttribute('aria-label')).toContain('Placeholder event');
    evt.click();
    expect(eventClick).toHaveBeenCalledTimes(1);
    expect(eventClick.mock.calls[0][0].id).toBe('1');
    expect(dateClick).not.toHaveBeenCalled();
  });

  it('should render week/day view events and week column headers as buttons', () => {
    fixture.componentRef.setInput('view', 'week');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('button.lc-calendar__time-col-header').length).toBe(7);
    expect(fixture.nativeElement.querySelector('button.lc-calendar__time-event')).toBeTruthy();

    fixture.componentRef.setInput('view', 'day');
    fixture.detectChanges();
    const evt = fixture.nativeElement.querySelector('button.lc-calendar__time-event') as HTMLButtonElement;
    expect(evt).toBeTruthy();
    expect(evt.getAttribute('aria-label')).toContain('Placeholder event');
  });

  it('should label the navigation buttons and allow overriding UI strings', () => {
    fixture.detectChanges();
    const nav = fixture.nativeElement.querySelectorAll('.lc-calendar__nav-btn');
    expect(nav[0].getAttribute('aria-label')).toBe('Previous');
    expect(nav[1].getAttribute('aria-label')).toBe('Next');
    expect(fixture.nativeElement.querySelector('.lc-calendar__today-btn').textContent.trim()).toBe('Today');

    fixture.componentRef.setInput('labels', { previous: 'Previous', next: 'Next', today: 'Today', month: 'Month' });
    fixture.detectChanges();
    expect(nav[0].getAttribute('aria-label')).toBe('Previous');
    expect(nav[1].getAttribute('aria-label')).toBe('Next');
    expect(fixture.nativeElement.querySelector('.lc-calendar__today-btn').textContent.trim()).toBe('Today');
    const toggles = fixture.nativeElement.querySelectorAll('.lc-calendar__view-toggle button');
    expect(toggles[2].textContent.trim()).toBe('Month');
    expect(toggles[0].textContent.trim()).toBe('Day'); // untouched keys keep their default
  });

  it('should switch the view from the toggle and emit viewChange', () => {
    const viewChange = jest.fn();
    // `view` is a model(): its change notifications back the (viewChange) output.
    fixture.componentInstance.view.subscribe(viewChange);
    fixture.detectChanges();

    const toggles = fixture.nativeElement.querySelectorAll('.lc-calendar__view-toggle button');
    expect(toggles[2].getAttribute('aria-pressed')).toBe('true');
    (toggles[1] as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(viewChange).toHaveBeenCalledWith('week');
    expect(fixture.componentInstance.view()).toBe('week');
    expect(toggles[1].getAttribute('aria-pressed')).toBe('true');
    expect(fixture.nativeElement.querySelector('.lc-calendar__time-grid')).toBeTruthy();
  });

  it('should format the accessible day name in the given locale', () => {
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.detectChanges();
    const first = fixture.nativeElement.querySelector('button.lc-calendar__day-number') as HTMLButtonElement;
    expect(first.getAttribute('aria-label')).toMatch(/^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday), /);
  });
});

@Component({
  standalone: true,
  imports: [CalendarComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<lc-calendar [(view)]="view" (viewChange)="changes.push($event)" [labels]="{ today: 'Today' }" />`,
})
class CalendarHostComponent {
  readonly view = signal<CalendarView>('month');
  readonly changes: CalendarView[] = [];
}

describe('CalendarComponent view binding', () => {
  it('should support [(view)] and (viewChange) from a host', async () => {
    await TestBed.configureTestingModule({ imports: [CalendarHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(CalendarHostComponent);
    fixture.detectChanges();

    const toggles = fixture.nativeElement.querySelectorAll('.lc-calendar__view-toggle button');
    (toggles[0] as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.view()).toBe('day');
    expect(fixture.componentInstance.changes).toEqual(['day']);
    expect(fixture.nativeElement.querySelector('.lc-calendar__time-grid--day')).toBeTruthy();

    // Host-driven change flows back into the calendar.
    fixture.componentInstance.view.set('week');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.lc-calendar__time-col-header').length).toBe(7);
  });
});

describe('CalendarComponent fixed day (4.0)', () => {
  let fixture: ComponentFixture<CalendarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CalendarComponent] }).compileComponents();
    fixture = TestBed.createComponent(CalendarComponent);
  });


    it('shows the month of the date input', () => {
      fixture.componentRef.setInput('date', new Date(2026, 2, 15));
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.lc-calendar__title').textContent).toContain('2026');
      expect(fixture.componentInstance.date()?.getMonth()).toBe(2);
      expect(fixture.nativeElement.querySelector('.lc-calendar__title').textContent).toContain(
        new Date(2026, 2, 1).toLocaleString(undefined, { month: 'long' }),
      );
    });

    it('marks the given day as today', () => {
      fixture.componentRef.setInput('date', new Date(2026, 11, 1));
      fixture.componentRef.setInput('today', new Date(2026, 11, 24));
      fixture.detectChanges();
      const mark = fixture.nativeElement.querySelector('.lc-calendar__day-cell--today .lc-calendar__day-number');
      expect(mark?.textContent.trim()).toBe('24');
    });

    it('"Today" jumps to the today input', () => {
      fixture.componentRef.setInput('date', new Date(2025, 0, 10));
      fixture.componentRef.setInput('today', new Date(2026, 11, 24));
      fixture.detectChanges();
      fixture.nativeElement.querySelector('.lc-calendar__today-btn').click();
      fixture.detectChanges();
      const d = fixture.componentInstance.date();
      expect([d?.getFullYear(), d?.getMonth(), d?.getDate()]).toEqual([2026, 11, 24]);
    });

    it('emits dateChange when the arrows move the day', () => {
      @Component({
        imports: [CalendarComponent],
        changeDetection: ChangeDetectionStrategy.OnPush,
        template: `<lc-calendar [date]="day" (dateChange)="changes.push($event)" />`,
      })
      class DateHostComponent {
        readonly day = new Date(2026, 4, 5);
        readonly changes: Date[] = [];
      }
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({ imports: [DateHostComponent] });
      const host = TestBed.createComponent(DateHostComponent);
      host.detectChanges();
      host.nativeElement.querySelectorAll('.lc-calendar__nav-btn')[1].click();
      host.detectChanges();
      expect(host.componentInstance.changes.length).toBe(1);
      expect(host.componentInstance.changes[0].getMonth()).toBe(5);
    });

    it('without the inputs, starts on the visitor\'s own day', () => {
      fixture.detectChanges();
      expect(fixture.componentInstance.date()).toBeUndefined();
      const now = new Date();
      expect(fixture.nativeElement.querySelector('.lc-calendar__day-cell--today .lc-calendar__day-number')?.textContent.trim()).toBe(String(now.getDate()));
    });
});
