import { ComponentFixture, TestBed } from '@angular/core/testing';
import { valuesOf } from '../../testing/css-rules';
import { Foundation } from '../../testing/foundation-tokens';
import { GanttChartComponent } from './gantt-chart.component';

describe('GanttChartComponent', () => {
  let fixture: ComponentFixture<GanttChartComponent>;

  const tasks = [
    { id: '1', title: 'Design', start: '2025-01-06', end: '2025-01-12', progress: 100, tone: 'primary' as const },
    { id: '2', title: 'Development', start: '2025-01-10', end: '2025-01-20', progress: 60, tone: 'info' as const },
    { id: '3', title: 'Testing', start: '2025-01-18', end: '2025-01-25', progress: 0, tone: 'warning' as const },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [GanttChartComponent] }).compileComponents();
    fixture = TestBed.createComponent(GanttChartComponent);
  });

  it('should create', () => {
    fixture.componentRef.setInput('tasks', tasks);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render task bars', () => {
    fixture.componentRef.setInput('tasks', tasks);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.lc-gantt__bar').length).toBe(3);
  });

  it('should render task labels', () => {
    fixture.componentRef.setInput('tasks', tasks);
    fixture.detectChanges();
    const labels = fixture.nativeElement.querySelectorAll('.lc-gantt__label-text');
    expect(labels.length).toBe(3);
    expect(labels[0].textContent).toContain('Design');
  });

  it('should render dependency lines', () => {
    fixture.componentRef.setInput('tasks', tasks);
    fixture.componentRef.setInput('dependencies', [{ from: '1', to: '2' }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.lc-gantt__dep-line')).toBeTruthy();
  });

  it('should render today marker', () => {
    const today = new Date();
    const start = new Date(today);
    start.setDate(start.getDate() - 5);
    const end = new Date(today);
    end.setDate(end.getDate() + 5);
    fixture.componentRef.setInput('tasks', [
      { id: '1', title: 'Ongoing', start, end },
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.lc-gantt__today')).toBeTruthy();
  });

  it('should show progress fill', () => {
    fixture.componentRef.setInput('tasks', [tasks[0]]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.lc-gantt__bar-progress')).toBeTruthy();
  });

  it('should render month headers', () => {
    fixture.componentRef.setInput('tasks', tasks);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.lc-gantt__month-cell').length).toBeGreaterThanOrEqual(1);
  });

  it('uses a per-instance arrowhead marker id shared by marker and lines', () => {
    fixture.componentRef.setInput('tasks', tasks);
    fixture.componentRef.setInput('dependencies', [{ from: '1', to: '2' }]);
    fixture.detectChanges();

    const other = TestBed.createComponent(GanttChartComponent);
    other.componentRef.setInput('tasks', tasks);
    other.componentRef.setInput('dependencies', [{ from: '1', to: '2' }]);
    other.detectChanges();

    const markerA = fixture.nativeElement.querySelector('marker') as SVGMarkerElement;
    const markerB = other.nativeElement.querySelector('marker') as SVGMarkerElement;
    expect(markerA.id).toMatch(/^lc-gantt-arrowhead-\d+$/);
    expect(markerA.id).not.toBe(markerB.id);
    const line = fixture.nativeElement.querySelector('.lc-gantt__dep-line') as SVGPathElement;
    expect(line.getAttribute('marker-end')).toBe(`url(#${markerA.id})`);
  });

  it('renders the label header and month labels from inputs (defaults: Tasks / en-US)', () => {
    fixture.componentRef.setInput('tasks', tasks);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.lc-gantt__labels-header').textContent.trim()).toBe('Tasks');
    expect(fixture.nativeElement.querySelector('.lc-gantt__month-cell').textContent).toContain('Jan 2025');

    fixture.componentRef.setInput('labelsHeader', 'Aufgaben');
    fixture.componentRef.setInput('locale', 'de-DE');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.lc-gantt__labels-header').textContent.trim()).toBe('Aufgaben');
    expect(fixture.nativeElement.querySelector('.lc-gantt__month-cell').textContent).toContain('Jan');
  });

  it('task bars are keyboard operable and emit taskClick on Enter / Space', () => {
    fixture.componentRef.setInput('tasks', tasks);
    fixture.detectChanges();
    const clicks: string[] = [];
    fixture.componentInstance.taskClick.subscribe(t => clicks.push(t.id));

    const bar = fixture.nativeElement.querySelector('.lc-gantt__bar') as HTMLElement;
    expect(bar.getAttribute('role')).toBe('button');
    expect(bar.getAttribute('tabindex')).toBe('0');
    expect(bar.getAttribute('aria-label')).toContain('Design');

    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    bar.dispatchEvent(enter);
    bar.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    bar.click();

    expect(enter.defaultPrevented).toBe(true);
    expect(clicks).toEqual(['1', '1', '1']);
  });

  it('shares spare room among the days, with `dayWidth` as the least width (4.0)', () => {
    const width = jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(0);
    const day = () => parseFloat((fixture.nativeElement.querySelector('.lc-gantt__day-cell') as HTMLElement).style.width);
    fixture.componentRef.setInput('tasks', tasks);
    fixture.detectChanges();
    expect(day()).toBe(36);
    const days = fixture.nativeElement.querySelectorAll('.lc-gantt__day-cell').length;
    width.mockReturnValue(days * 50);
    const wide = TestBed.createComponent(GanttChartComponent);
    wide.componentRef.setInput('tasks', tasks);
    wide.detectChanges();
    wide.detectChanges();
    expect(parseFloat((wide.nativeElement.querySelector('.lc-gantt__day-cell') as HTMLElement).style.width)).toBe(50);
    expect((wide.nativeElement.querySelector('.lc-gantt__grid') as HTMLElement).style.width).toBe(`${days * 50}px`);
    width.mockRestore();
  });

  it('marks the day of `today` (4.0)', () => {
    fixture.componentRef.setInput('tasks', [{ id: '1', title: 'Design', start: new Date(2026, 10, 10), end: new Date(2026, 10, 20) }]);
    fixture.componentRef.setInput('today', new Date(2026, 10, 17));
    fixture.detectChanges();
    const marked = [...fixture.nativeElement.querySelectorAll('.lc-gantt__day-cell--today')] as HTMLElement[];
    expect(marked.map((cell) => cell.textContent?.trim())).toEqual(['Today']);
    // The chart starts two days before its first task: 9 days to the 17th.
    expect(marked[0].style.left).toBe(`${9 * 36}px`);
  });

  it('puts a day without a time on its own column, before and after the clocks change (4.0)', () => {
    // From 29 September, two days before the first task, to 2 November are 34 days. The clocks change
    // on 25 October in Europe and on 1 November in North America.
    const place = (start: Date | string, end: Date | string) => {
      fixture.componentRef.setInput('tasks', [
        { id: '1', title: 'Design', start: '2026-10-01', end: '2026-10-03' },
        { id: '2', title: 'Build', start, end },
      ]);
      fixture.detectChanges();
      const { left, width } = (fixture.nativeElement.querySelectorAll('.lc-gantt__bar')[1] as HTMLElement).style;
      return { left, width };
    };
    const expected = { left: `${34 * 36}px`, width: `${4 * 36}px` };
    expect(place('2026-11-02', '2026-11-06')).toEqual(expected);
    expect(place(new Date(2026, 10, 2), new Date(2026, 10, 6))).toEqual(expected);
  });

  it.each([
    ['en', '', 'Design (100%)', 'Development (60%)', 'Testing (0%)'],
    ['de', 'de-DE', 'Design (100\u00a0%)', 'Development (60\u00a0%)', 'Testing (0\u00a0%)'],
  ])('writes the share in the name of a bar as %s does (4.2)', (_, locale, ...names) => {
    fixture.componentRef.setInput('tasks', tasks);
    fixture.componentRef.setInput('locale', locale);
    fixture.detectChanges();
    const bars = [...fixture.nativeElement.querySelectorAll('.lc-gantt__bar')] as HTMLElement[];
    expect(bars.map((bar) => bar.getAttribute('aria-label'))).toEqual(names);
    expect(bars.map((bar) => bar.title)).toEqual(names);
  });

  // The ground of a bar is quiet (1.14:1 on the card), so the rim alone shows where an unfinished task ends.
  describe('the rim of a bar (4.1)', () => {
    const file = 'gantt-chart/gantt-chart.component.scss';

    it('is the mark of its tone, and twice as wide under the pointer', () => {
      expect(valuesOf(file, '.lc-gantt__bar')['box-shadow']).toBe('inset 0 0 0 1px var(--_tone-mark)');
      expect(valuesOf(file, '.lc-gantt__bar:hover')['box-shadow']).toBe('inset 0 0 0 2px var(--_tone-mark)');
    });

    it.each(['light', 'dark'] as const)('has 3:1 on the card, on a weekend and on the ground of its bar (%s)', (theme) => {
      const page = new Foundation({ theme });
      const card = 'var(--lc-surface)';
      const weekend = valuesOf(file, '.lc-gantt__weekend-bg')['background'];
      const low = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'].flatMap((tone) => {
        const { '--_tone-mark': rim, '--_tone-soft': own } = valuesOf(file, `.lc-gantt__bar--${tone}`);
        return [card, weekend, own].map((ground) => [tone, ground, page.contrast(rim, ground, card)] as const);
      }).filter(([, , ratio]) => !(ratio >= 3));
      expect(low).toEqual([]);
    });
  });
});
