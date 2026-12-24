import { ComponentFixture, TestBed } from '@angular/core/testing';
import { estimateTextWidth } from '@lifecorner/angular-ui-kit/internal/chart';
import { RadarChartComponent } from './radar-chart.component';

describe('RadarChartComponent', () => {
  let fixture: ComponentFixture<RadarChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RadarChartComponent] }).compileComponents();
    fixture = TestBed.createComponent(RadarChartComponent);
  });

  it('should create', () => {
    fixture.componentRef.setInput('series', [{ label: 'A', data: [80, 60, 70, 90, 50] }]);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render grid rings', () => {
    fixture.componentRef.setInput('series', [{ label: 'A', data: [80, 60, 70] }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.lc-radar-chart__grid').length).toBe(4);
  });

  it('should render series polygon', () => {
    fixture.componentRef.setInput('series', [{ label: 'A', data: [80, 60, 70, 90, 50] }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.lc-radar-chart__polygon')).toBeTruthy();
  });

  it('should render multiple series', () => {
    fixture.componentRef.setInput('series', [
      { label: 'A', data: [80, 60, 70] },
      { label: 'B', data: [50, 80, 60] },
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.lc-radar-chart__polygon').length).toBe(2);
  });

  it('should render axis labels', () => {
    fixture.componentRef.setInput('series', [{ label: 'A', data: [80, 60, 70] }]);
    fixture.componentRef.setInput('axes', ['Speed', 'Power', 'Agility']);
    fixture.detectChanges();
    const labels = fixture.nativeElement.querySelectorAll('.lc-radar-chart__label');
    expect(labels.length).toBe(3);
  });

  it('shares its light wash between series over each other (4.0)', () => {
    const washes = () => [...fixture.nativeElement.querySelectorAll('.lc-radar-chart__polygon')].map((el) => (el as Element).getAttribute('fill-opacity'));
    const series = [
      { label: 'A', data: [1, 2, 3] },
      { label: 'B', data: [3, 2, 1] },
    ];
    fixture.componentRef.setInput('axes', ['X', 'Y', 'Z']);
    fixture.componentRef.setInput('series', series.slice(0, 1));
    fixture.detectChanges();
    expect(washes()).toEqual(['0.14']);
    fixture.componentRef.setInput('series', series);
    fixture.detectChanges();
    expect(washes()).toEqual(['0.07', '0.07']);
    fixture.componentRef.setInput('fillOpacity', 0.3);
    fixture.detectChanges();
    expect(washes()).toEqual(['0.3', '0.3']);
  });

  describe('names inside the chart (4.0)', () => {
    const NAMES = ['Planung', 'Dachbegrünung', 'Innenhöfe', 'Bewässerung', 'Beleuchtung', 'Gartenpflege'];
    const render = (inputs: Record<string, unknown> = {}, measured = 0) => {
      for (const [name, value] of Object.entries({ series: [{ label: 'A', data: [85, 60, 70, 55, 30, 75] }], axes: NAMES, ...inputs })) {
        fixture.componentRef.setInput(name, value);
      }
      fixture.detectChanges();
      if (measured) {
        (fixture.componentInstance as unknown as { _svgWidth: { set(width: number): void } })._svgWidth.set(measured);
        fixture.detectChanges();
      }
      const svg: SVGElement = fixture.nativeElement.querySelector('svg');
      const [x, y, width, height] = svg.getAttribute('viewBox')!.split(' ').map(Number);
      const names = Array.from(svg.querySelectorAll('.lc-radar-chart__label')).map((label) => {
        const at = Number(label.getAttribute('x'));
        const text = label.textContent!;
        const wide = estimateTextWidth(text, 11);
        const anchor = label.getAttribute('text-anchor');
        const start = anchor === 'start' ? at : anchor === 'end' ? at - wide : at - wide / 2;
        return { text, anchor, start, end: start + wide };
      });
      return { svg, x, y, width, height, names };
    };

    it('is as wide as its names need and keeps `size` as its height', () => {
      const { svg, x, width, height, names } = render();
      expect(height).toBe(280);
      expect(width).toBeGreaterThan(280);
      expect(svg.getAttribute('width')).toBe(String(width));
      expect(svg.getAttribute('height')).toBeNull();
      expect(names.map((name) => name.text)).toEqual(NAMES);
      for (const name of names) {
        expect(name.start).toBeGreaterThanOrEqual(x);
        expect(name.end).toBeLessThanOrEqual(x + width);
      }
    });

    it('is a square without names', () => {
      expect(render({ showLabels: false }).svg.getAttribute('viewBox')).toBe('0 0 280 280');
    });

    it('makes the web smaller in a narrow container, and all names stay whole', () => {
      const wide = render();
      const narrow = render({}, 300);
      expect(narrow.width).toBe(300);
      expect(narrow.height).toBeLessThan(wide.height);
      // The width it asks for stays the same, so measuring it can't go round in circles.
      expect(narrow.svg.getAttribute('width')).toBe(String(wide.width));
      expect(narrow.names.map((name) => name.text)).toEqual(NAMES);
      for (const name of narrow.names) {
        expect(name.start).toBeGreaterThanOrEqual(narrow.x);
        expect(name.end).toBeLessThanOrEqual(narrow.x + narrow.width);
      }
    });

    it('shortens a name once the web has its least size; the summary has it whole', () => {
      const { names, svg, x, width } = render({ axes: ['Oben', 'Dachbegrünung und Bewässerung', 'C', 'D', 'E', 'F'] }, 220);
      const cut = names[1];
      expect(cut.text).toMatch(/^Dach.*…$/);
      expect(cut.end).toBeLessThanOrEqual(x + width + 1);
      expect(svg.getAttribute('aria-label')).toContain('Dachbegrünung und Bewässerung 60');
    });

    it('starts the legend where the text of a card starts, when asked to', () => {
      render({ showLegend: true });
      expect(fixture.nativeElement.querySelector('.lc-radar-chart__legend--start')).toBeNull();
      render({ showLegend: true, legendAlign: 'start' });
      expect(fixture.nativeElement.querySelector('.lc-radar-chart__legend--start')).not.toBeNull();
    });
  });

  describe('accessibility and edge cases', () => {
    it('generates a summary with per-axis values and a <title>', () => {
      fixture.componentRef.setInput('series', [{ label: 'A', data: [80, 60] }]);
      fixture.componentRef.setInput('axes', ['Speed', 'Power']);
      fixture.detectChanges();
      const svg = fixture.nativeElement.querySelector('svg');
      expect(svg.getAttribute('aria-label')).toBe('Radar chart: A (Speed 80, Power 60)');
      expect(svg.querySelector('title').textContent).toBe('Radar chart: A (Speed 80, Power 60)');
    });

    it('honours ariaLabel and formatValue', () => {
      fixture.componentRef.setInput('series', [{ label: 'A', data: [0.5] }]);
      fixture.componentRef.setInput('formatValue', (v: number) => `${v * 100}%`);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('svg').getAttribute('aria-label')).toBe('Radar chart: A (Axis 1 50%)');
      fixture.componentRef.setInput('ariaLabel', 'Profile');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('svg').getAttribute('aria-label')).toBe('Profile');
    });

    it('renders nothing but no NaN for empty data, and clamps NaN / negative values', () => {
      fixture.componentRef.setInput('series', [{ label: 'A', data: [] }]);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('.lc-radar-chart__polygon').length).toBe(0);
      expect(fixture.nativeElement.querySelector('svg').getAttribute('aria-label')).toBe('Radar chart: no data');

      fixture.componentRef.setInput('series', [{ label: 'A', data: [NaN, -20, 50] }]);
      fixture.detectChanges();
      const points = fixture.nativeElement.querySelector('.lc-radar-chart__polygon').getAttribute('points') as string;
      expect(points).not.toMatch(/NaN/);
      // NaN and negative values sit at the centre.
      const [p0, p1] = points.split(' ');
      // The centre of the default 280 px chart (4.0; was 250).
      expect(p0).toBe('140,140');
      expect(p1.split(',').map(Number).every((n) => Math.abs(n - 140) < 1e-9)).toBe(true);
    });

    it('does not throw on duplicate series or axis labels', () => {
      fixture.componentRef.setInput('series', [{ label: 'X', data: [1, 2] }, { label: 'X', data: [2, 1] }]);
      fixture.componentRef.setInput('axes', ['Y', 'Y']);
      fixture.componentRef.setInput('showLegend', true);
      expect(() => fixture.detectChanges()).not.toThrow();
    });
  });
});
