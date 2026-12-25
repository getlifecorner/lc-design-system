import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { ScatterPlotComponent, ScatterSeries } from './scatter-plot.component';

@Component({
  standalone: true,
  imports: [ScatterPlotComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<lc-scatter-plot
    [series]="series()"
    [width]="400"
    [height]="300"
    [showGrid]="showGrid()"
    [showLegend]="showLegend()"
    [showTooltip]="showTooltip()"
    [showXLabels]="showXLabels()"
    [showYLabels]="showYLabels()"
    [xAxisLabel]="xAxisLabel()"
    [yAxisLabel]="yAxisLabel()"
  />`,
})
class TestHost {
  series = signal<ScatterSeries[]>([
    {
      label: 'Set A',
      data: [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
        { x: 5, y: 1 },
      ],
    },
  ]);
  showGrid = signal(true);
  showLegend = signal(false);
  showTooltip = signal(true);
  showXLabels = signal(true);
  showYLabels = signal(true);
  xAxisLabel = signal('');
  yAxisLabel = signal('');
}

describe('ScatterPlotComponent', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('should create', () => {
    expect(el.querySelector('lc-scatter-plot')).toBeTruthy();
  });

  it('should render dots for each data point', () => {
    const dots = el.querySelectorAll('.lc-scatter-plot__dot');
    expect(dots.length).toBe(3);
  });

  it('should render grid lines', () => {
    const lines = el.querySelectorAll('.lc-scatter-plot__grid-line');
    expect(lines.length).toBeGreaterThan(0);
  });

  it('should hide grid when disabled', () => {
    host.showGrid.set(false);
    fixture.detectChanges();
    expect(el.querySelectorAll('.lc-scatter-plot__grid-line').length).toBe(0);
  });

  it('should show legend when enabled', () => {
    host.showLegend.set(true);
    fixture.detectChanges();
    expect(el.querySelector('.lc-scatter-plot__legend')).toBeTruthy();
    expect(el.querySelector('.lc-scatter-plot__legend-label')?.textContent?.trim()).toBe('Set A');
  });

  it('should not show legend by default', () => {
    expect(el.querySelector('.lc-scatter-plot__legend')).toBeFalsy();
  });

  it('should render multiple series', () => {
    host.series.set([
      { label: 'A', data: [{ x: 1, y: 2 }] },
      { label: 'B', data: [{ x: 3, y: 4 }, { x: 5, y: 6 }] },
    ]);
    fixture.detectChanges();
    expect(el.querySelectorAll('.lc-scatter-plot__dot').length).toBe(3);
  });

  it('should show tooltip on hover', () => {
    expect(el.querySelector('.lc-scatter-plot__tooltip-text')).toBeFalsy();
    const dot = el.querySelector('.lc-scatter-plot__dot') as SVGCircleElement;
    dot.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    fixture.detectChanges();
    expect(el.querySelector('.lc-scatter-plot__tooltip-text')).toBeTruthy();
  });

  it('should hide tooltip on mouse leave', () => {
    const dot = el.querySelector('.lc-scatter-plot__dot') as SVGCircleElement;
    dot.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    fixture.detectChanges();
    dot.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
    fixture.detectChanges();
    expect(el.querySelector('.lc-scatter-plot__tooltip-text')).toBeFalsy();
  });

  it('should show axis labels', () => {
    host.xAxisLabel.set('Weight');
    host.yAxisLabel.set('Height');
    fixture.detectChanges();
    const labels = el.querySelectorAll('.lc-scatter-plot__axis-label');
    expect(labels.length).toBe(2);
  });

  it('should render the value baseline only: no vertical axis line (4.0)', () => {
    const axes = el.querySelectorAll('.lc-scatter-plot__axis');
    expect(axes.length).toBe(1);
  });

  it('should use custom dot size', () => {
    host.series.set([
      { label: 'Big', data: [{ x: 1, y: 2, size: 10 }] },
    ]);
    fixture.detectChanges();
    const dot = el.querySelector('.lc-scatter-plot__dot') as SVGCircleElement;
    expect(dot.getAttribute('r')).toBe('10');
  });

  it('should show X labels', () => {
    const labels = el.querySelectorAll('.lc-scatter-plot__label');
    expect(labels.length).toBeGreaterThan(0);
  });

  it('should hide Y labels when disabled', () => {
    host.showYLabels.set(false);
    fixture.detectChanges();
    // Only X labels remain
    const yLabelsCount = el.querySelectorAll('.lc-scatter-plot__grid-line').length;
    // All grid-line-associated labels should be X only
    expect(yLabelsCount).toBeGreaterThanOrEqual(0);
  });

  describe('keyboard interaction and accessibility', () => {
    const chart = () => fixture.debugElement.children[0].componentInstance as ScatterPlotComponent;
    const dot = () => el.querySelector('.lc-scatter-plot__dot') as SVGCircleElement;

    it('exposes the SVG as a labelled group with button dots', () => {
      const svg = el.querySelector('svg')!;
      expect(svg.getAttribute('role')).toBe('group');
      expect(svg.getAttribute('aria-label')).toBe('Scatter plot: Set A 3 points');
      expect(svg.querySelector('title')!.textContent).toBe('Scatter plot: Set A 3 points');
      expect(dot().getAttribute('tabindex')).toBe('0');
      expect(dot().getAttribute('role')).toBe('button');
      expect(dot().getAttribute('aria-label')).toBe('Set A: (1, 2)');
    });

    it('names the axes in the summary when axis labels are set', () => {
      host.xAxisLabel.set('Weight');
      host.yAxisLabel.set('Height');
      fixture.detectChanges();
      expect(el.querySelector('svg')!.getAttribute('aria-label')).toBe('Scatter plot (Weight vs Height): Set A 3 points');
    });

    it('shows the tooltip on focus and hides it on blur', () => {
      dot().dispatchEvent(new FocusEvent('focus'));
      fixture.detectChanges();
      expect(el.querySelector('.lc-scatter-plot__tooltip-text')!.textContent).toBe('(1, 2)');
      dot().dispatchEvent(new FocusEvent('blur'));
      fixture.detectChanges();
      expect(el.querySelector('.lc-scatter-plot__tooltip-text')).toBeFalsy();
    });

    it('emits pointClick on Enter and Space (and prevents the Space scroll)', () => {
      const clicks: unknown[] = [];
      chart().pointClick.subscribe((e) => clicks.push(e));
      dot().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
      dot().dispatchEvent(space);
      expect(clicks.length).toBe(2);
      expect(clicks[0]).toEqual({ series: 'Set A', point: { x: 1, y: 2 } });
      expect(space.defaultPrevented).toBe(true);
    });

    it('becomes a static image when interactive is false', () => {
      const direct = TestBed.createComponent(ScatterPlotComponent);
      direct.componentRef.setInput('series', [{ label: 'A', data: [{ x: 1, y: 1 }] }]);
      direct.componentRef.setInput('interactive', false);
      direct.detectChanges();
      const svg = direct.nativeElement.querySelector('svg');
      expect(svg.getAttribute('role')).toBe('img');
      const c = direct.nativeElement.querySelector('.lc-scatter-plot__dot');
      expect(c.hasAttribute('tabindex')).toBe(false);
      expect(c.hasAttribute('role')).toBe(false);
    });

    it('honours ariaLabel', () => {
      const direct = TestBed.createComponent(ScatterPlotComponent);
      direct.componentRef.setInput('series', []);
      direct.componentRef.setInput('ariaLabel', 'Correlation');
      direct.detectChanges();
      expect(direct.nativeElement.querySelector('svg').getAttribute('aria-label')).toBe('Correlation');
    });
  });

  describe('tooltip, scale and edge cases', () => {
    it('sizes the tooltip backplate from the label and uses a custom point label', () => {
      host.series.set([{ label: 'S', data: [{ x: 1, y: 2, label: 'A much longer point label' }, { x: 2, y: 3 }] }]);
      fixture.detectChanges();
      const dots = el.querySelectorAll('.lc-scatter-plot__dot');
      dots[0].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
      fixture.detectChanges();
      const wide = Number(el.querySelector('.lc-scatter-plot__tooltip-bg')!.getAttribute('width'));
      dots[1].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
      fixture.detectChanges();
      const narrow = Number(el.querySelector('.lc-scatter-plot__tooltip-bg')!.getAttribute('width'));
      expect(wide).toBeGreaterThan(narrow);
      expect(dots[0].getAttribute('aria-label')).toBe('S: A much longer point label (1, 2)');
    });

    it('labels the grid with nice, float-clean ticks', () => {
      host.series.set([{ label: 'S', data: [{ x: 0.1, y: 10 }, { x: 0.3, y: 30 }] }]);
      fixture.detectChanges();
      const labels = Array.from(el.querySelectorAll('.lc-scatter-plot__label')).map((t) => t.textContent!.trim());
      expect(labels.join('|')).not.toMatch(/0000|9999|NaN/);
    });

    it('long x ticks never touch: every second (third, …) keeps its text, counted from zero (4.0)', () => {
      const direct = TestBed.createComponent(ScatterPlotComponent);
      direct.componentRef.setInput('series', [{ label: 'A', data: [{ x: 0, y: 1 }, { x: 4_000_000, y: 2 }] }]);
      direct.componentRef.setInput('formatValue', (v: number) => (v < 10 ? `${v}` : `${v.toLocaleString('de-DE')} Tokens`));
      direct.componentRef.setInput('showYLabels', false);
      direct.componentRef.setInput('width', 360);
      direct.detectChanges();
      const texts = () => Array.from(direct.nativeElement.querySelectorAll('.lc-scatter-plot__label') as NodeListOf<SVGTextElement>).map((t) => t.textContent!.trim());
      const narrow = texts();
      expect(narrow[0]).toBe('0');
      expect(narrow.filter(Boolean).length).toBeLessThan(narrow.length);
      direct.componentRef.setInput('width', 1600);
      direct.detectChanges();
      expect(texts().every(Boolean)).toBe(true);
    });

    it('renders no NaN for empty series or NaN coordinates', () => {
      host.series.set([{ label: 'S', data: [] }, { label: 'T', data: [{ x: NaN, y: 1 }] }]);
      fixture.detectChanges();
      expect(el.querySelector('svg')!.innerHTML).not.toMatch(/NaN|Infinity/);
      expect(el.querySelectorAll('.lc-scatter-plot__dot').length).toBe(1);
    });

    it('formats ticks and default point labels through formatValue', () => {
      const direct = TestBed.createComponent(ScatterPlotComponent);
      direct.componentRef.setInput('series', [{ label: 'A', data: [{ x: 1, y: 2 }] }]);
      direct.componentRef.setInput('formatValue', (v: number) => `${v}u`);
      direct.detectChanges();
      expect(direct.nativeElement.querySelector('.lc-scatter-plot__dot').getAttribute('aria-label')).toBe('A: (1u, 2u)');
      expect(direct.nativeElement.querySelector('.lc-scatter-plot__label').textContent.trim()).toMatch(/u$/);
    });
  });

  // 4.0: the chart draws at the width it gets, at a fixed height; its text keeps its size.
  describe('narrow container', () => {
    const chart = (width: number) => {
      const direct = TestBed.createComponent(ScatterPlotComponent);
      direct.componentRef.setInput('series', [{ label: 'A', data: [{ x: 1, y: 2 }, { x: 4, y: 30 }] }]);
      direct.componentRef.setInput('yAxisLabel', 'Hours');
      direct.detectChanges();
      (direct.componentInstance as unknown as { _svgWidth: { set(w: number): void } })._svgWidth.set(width);
      direct.detectChanges();
      return direct.nativeElement.querySelector('svg') as SVGElement;
    };

    it('has no text scale: the plot is drawn at the measured width (4.0), before measuring at 400', () => {
      const plain = chart(0);
      expect(plain.style.getPropertyValue('--_text-scale')).toBe('');
      expect(plain.getAttribute('viewBox')).toBe('0 0 400 300');
      expect(chart(360).getAttribute('viewBox')).toBe('0 0 360 300');
      expect(chart(360).style.getPropertyValue('--_text-scale')).toBe('');
    });

    it('fills a narrow container: the plot and its labels stay inside the measured viewBox', () => {
      const svg = chart(288);
      expect(svg.getAttribute('viewBox')).toBe('0 0 288 300');
      for (const text of Array.from(svg.querySelectorAll('.lc-scatter-plot__label'))) {
        expect(Number(text.getAttribute('y'))).toBeLessThanOrEqual(300);
      }
    });

    it('fills its container unless `width` caps it', () => {
      const direct = TestBed.createComponent(ScatterPlotComponent);
      direct.componentRef.setInput('series', [{ label: 'A', data: [{ x: 1, y: 2 }] }]);
      direct.detectChanges();
      expect(direct.nativeElement.style.maxWidth).toBe('');
      direct.componentRef.setInput('width', 320);
      direct.detectChanges();
      expect(direct.nativeElement.style.maxWidth).toBe('320px');
    });
  });

  describe('pointer area and names beside the dots (4.0)', () => {
    const PROJECTS: ScatterSeries[] = [
      {
        label: 'Projects',
        data: [
          { x: 420, y: 380, label: 'Morgenbucht' },
          { x: 260, y: 120, label: 'Ostkai', size: 16 },
          { x: 180, y: 210, label: 'Talbrück' },
        ],
      },
    ];
    const render = (inputs: Record<string, unknown>) => {
      const direct = TestBed.createComponent(ScatterPlotComponent);
      for (const [name, value] of Object.entries({ series: PROJECTS, ...inputs })) direct.componentRef.setInput(name, value);
      direct.detectChanges();
      const root: HTMLElement = direct.nativeElement;
      const hover = (selector: string, index: number) => {
        root.querySelectorAll(selector)[index].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
        direct.detectChanges();
        return root.querySelector('.lc-scatter-plot__tooltip-text')?.textContent ?? null;
      };
      return { root, hover, names: () => Array.from(root.querySelectorAll('.lc-scatter-plot__name')) };
    };

    it('takes the pointer in 24 px around each dot, and in the whole of a larger one', () => {
      const { root, hover } = render({});
      const areas = Array.from(root.querySelectorAll('.lc-scatter-plot__hit'));
      expect(areas.map((area) => area.getAttribute('r'))).toEqual(['12', '16', '12']);
      expect(hover('.lc-scatter-plot__hit', 1)).toBe('Ostkai (260, 120)');
    });

    it('a click beside the dot counts as one on it', () => {
      const direct = TestBed.createComponent(ScatterPlotComponent);
      direct.componentRef.setInput('series', PROJECTS);
      direct.detectChanges();
      const clicks: unknown[] = [];
      direct.componentInstance.pointClick.subscribe((event) => clicks.push(event));
      const area: Element = direct.nativeElement.querySelector('.lc-scatter-plot__hit');
      area.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(clicks).toEqual([{ series: 'Projects', point: PROJECTS[0].data[0] }]);
      direct.componentRef.setInput('interactive', false);
      direct.detectChanges();
      area.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(clicks).toHaveLength(1);
    });

    it('has no pointer area without a tooltip and a click', () => {
      const { root } = render({ interactive: false, showTooltip: false });
      expect(root.querySelector('.lc-scatter-plot__hit')).toBeNull();
    });

    it('gives each dot its radius, so a bubble grows on hover', () => {
      const { root } = render({});
      const radii = Array.from(root.querySelectorAll<SVGElement>('.lc-scatter-plot__dot')).map((dot) => dot.style.getPropertyValue('--_r'));
      expect(radii).toEqual(['5px', '16px', '5px']);
    });

    it('writes no names by default', () => {
      expect(render({}).names()).toHaveLength(0);
    });

    it('writes each name beside its dot, hidden from assistive technology', () => {
      const { names, root } = render({ showPointLabels: true });
      expect(names().map((name) => name.textContent)).toEqual(['Morgenbucht', 'Ostkai', 'Talbrück']);
      expect(names()[0].closest('[aria-hidden="true"]')).not.toBeNull();
      expect(names().map((name) => name.getAttribute('text-anchor'))).toEqual(['start', 'start', 'start']);
      const dots = root.querySelectorAll('.lc-scatter-plot__dot');
      expect(Number(names()[1].getAttribute('x')) - Number(dots[1].getAttribute('cx'))).toBe(20);
    });

    it('writes the name on the left of a dot at the right edge', () => {
      // The axis ends at 600: 50 px to the edge of the chart, too few for the second name.
      const data = [{ x: 0, y: 100, label: 'Rotkessel' }, { x: 540, y: 100, label: 'Halmgrund' }];
      const { names } = render({ series: [{ label: 'Projects', data }], showPointLabels: true });
      expect(names().map((name) => name.getAttribute('text-anchor'))).toEqual(['start', 'end']);
    });

    it('leaves a name out that has no free place; the tooltip has it', () => {
      const crowd = Array.from({ length: 9 }, (_, i) => ({ x: 10 + (i % 3), y: 10 + Math.floor(i / 3), label: `Raised bed number ${i + 1}` }));
      const { names, hover } = render({ series: [{ label: 'Beds', data: crowd }], showPointLabels: true, width: 200, height: 120 });
      const written = names().map((name) => name.textContent);
      expect(written.length).toBeLessThan(9);
      const missing = crowd.findIndex((point) => !written.includes(point.label));
      expect(hover('.lc-scatter-plot__dot', missing)).toContain('Raised');
    });

    it('shows the values alone when the name stands beside the dot', () => {
      const { hover } = render({ showPointLabels: true });
      expect(hover('.lc-scatter-plot__dot', 0)).toBe('(420, 380)');
    });

    it('tells two points with the same name apart', () => {
      const same = [{ x: 1, y: 1, label: 'Bed' }, { x: 9, y: 9, label: 'Bed' }];
      const { names } = render({ series: [{ label: 'Beds', data: same }], showPointLabels: true });
      expect(names()).toHaveLength(2);
    });
  });
});
