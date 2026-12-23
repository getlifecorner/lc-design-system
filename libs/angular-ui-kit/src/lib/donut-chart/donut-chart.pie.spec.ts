import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DonutChartComponent } from './donut-chart.component';

// `thickness="1"` is the pie form (no hole): the same segments, legend and summary.
describe('DonutChartComponent as a pie (thickness 1)', () => {
  let fixture: ComponentFixture<DonutChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DonutChartComponent] }).compileComponents();
    fixture = TestBed.createComponent(DonutChartComponent);
    fixture.componentRef.setInput('thickness', 1);
  });

  it('should render segment paths', () => {
    fixture.componentRef.setInput('segments', [{ value: 60, label: 'A' }, { value: 40, label: 'B' }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.lc-donut-chart__segment').length).toBe(2);
  });

  it('should show legend when enabled', () => {
    fixture.componentRef.setInput('segments', [{ value: 50, label: 'A' }, { value: 50, label: 'B' }]);
    fixture.componentRef.setInput('showLegend', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.lc-donut-chart__legend-item').length).toBe(2);
  });

  it('draws the segments to the centre, without a hole', () => {
    fixture.componentRef.setInput('segments', [{ value: 60, label: 'A' }, { value: 40, label: 'B' }]);
    fixture.detectChanges();
    const d = Array.from(fixture.nativeElement.querySelectorAll('.lc-donut-chart__segment') as NodeListOf<SVGPathElement>).map((p) => p.getAttribute('d')!);
    // Every wedge returns to the centre (140 / 2 = 70) before it closes.
    expect(d[0]).toContain('L70,70');
    expect(d[1]).toContain('L70,70');
    expect(d.join(' ')).not.toMatch(/NaN/);
  });

  it('draws a single segment as a full circle without NaN', () => {
    fixture.componentRef.setInput('segments', [{ value: 100, label: 'All' }]);
    fixture.detectChanges();
    const d = fixture.nativeElement.querySelector('.lc-donut-chart__segment').getAttribute('d') as string;
    // Two outer half-circles (radius 68 at size md); the zero-radius inner arcs add nothing.
    expect(d).toContain('A68,68 0 1 1 70,138');
    expect(d).not.toMatch(/NaN/);
  });

  it('treats NaN and negative values as zero', () => {
    fixture.componentRef.setInput('segments', [{ value: NaN, label: 'A' }, { value: -1, label: 'B' }, { value: 4, label: 'C' }]);
    fixture.componentRef.setInput('showLegend', true);
    fixture.detectChanges();
    const pcts = Array.from(fixture.nativeElement.querySelectorAll('.lc-donut-chart__legend-pct') as NodeListOf<HTMLElement>).map((e) => e.textContent!.trim());
    expect(pcts).toEqual(['0%', '0%', '100%']);
  });

  it('generates a "Pie chart" summary with shares, a <title>, and honours ariaLabel', () => {
    fixture.componentRef.setInput('segments', [{ value: 1, label: 'A' }, { value: 3, label: 'B' }]);
    fixture.detectChanges();
    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('aria-label')).toBe('Pie chart: A 25%, B 75%');
    expect(svg.querySelector('title').textContent).toBe('Pie chart: A 25%, B 75%');
    fixture.componentRef.setInput('ariaLabel', 'Votes');
    fixture.detectChanges();
    expect(svg.getAttribute('aria-label')).toBe('Votes');
  });
});
