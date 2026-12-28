import { ComponentFixture, TestBed } from '@angular/core/testing';
import { valuesOf } from '../../testing/css-rules';
import { HeatmapComponent } from './heatmap.component';

describe('HeatmapComponent', () => {
  let fixture: ComponentFixture<HeatmapComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HeatmapComponent] }).compileComponents();
    fixture = TestBed.createComponent(HeatmapComponent);
  });

  it('should create', () => {
    fixture.componentRef.setInput('data', [[1, 2], [3, 4]]);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render cells for each data point', () => {
    fixture.componentRef.setInput('data', [[1, 2, 3], [4, 5, 6]]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.lc-heatmap__cell').length).toBe(6);
  });

  it('should show row labels', () => {
    fixture.componentRef.setInput('data', [[1], [2]]);
    fixture.componentRef.setInput('rowLabels', ['Mon', 'Tue']);
    fixture.detectChanges();
    const labels = fixture.nativeElement.querySelectorAll('.lc-heatmap__label');
    expect(labels.length).toBe(2);
  });

  it('should show values when enabled', () => {
    fixture.componentRef.setInput('data', [[5]]);
    fixture.componentRef.setInput('showValues', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.lc-heatmap__cell-value').textContent).toContain('5');
  });

  it('should not show values by default', () => {
    fixture.componentRef.setInput('data', [[5]]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.lc-heatmap__cell-value')).toBeFalsy();
  });

  describe('colours, formatting and edge cases', () => {
    const cells = () => Array.from(fixture.nativeElement.querySelectorAll('.lc-heatmap__cell') as NodeListOf<SVGRectElement>);
    const values = () => Array.from(fixture.nativeElement.querySelectorAll('.lc-heatmap__cell-value') as NodeListOf<SVGTextElement>);

    it('blends each cell from colorMin to colorMax', () => {
      fixture.componentRef.setInput('data', [[0, 5, 10]]);
      fixture.componentRef.setInput('colorMin', 'var(--lc-tone-warning-soft)');
      fixture.componentRef.setInput('colorMax', 'var(--lc-tone-danger)');
      fixture.detectChanges();
      const fills = cells().map((c) => c.getAttribute('fill')!);
      expect(fills[0]).toBe('color-mix(in srgb, var(--lc-tone-danger) 0%, var(--lc-tone-warning-soft))');
      expect(fills[1]).toBe('color-mix(in srgb, var(--lc-tone-danger) 50%, var(--lc-tone-warning-soft))');
      expect(fills[2]).toBe('color-mix(in srgb, var(--lc-tone-danger) 100%, var(--lc-tone-warning-soft))');
      for (const c of cells()) expect(c.hasAttribute('opacity')).toBe(false);
    });

    it('picks the value ink per cell from its intensity', () => {
      fixture.componentRef.setInput('data', [[0, 10]]);
      fixture.componentRef.setInput('showValues', true);
      fixture.detectChanges();
      expect(values()[0].getAttribute('fill')).toBe('var(--lc-ink)');
      expect(values()[1].getAttribute('fill')).toBe('var(--lc-surface)');
    });

    // 4.2: the attribute above is left to a browser without relative colours. The contrast of
    // the rule is rated in `role-contrast.spec.ts`.
    it('gives every value the colour of its cell, from which the sheet picks black or white', () => {
      fixture.componentRef.setInput('data', [[0, 4, 10]]);
      fixture.componentRef.setInput('showValues', true);
      fixture.detectChanges();
      expect(values().map((v) => v.style.getPropertyValue('--_fill'))).toEqual(cells().map((c) => c.getAttribute('fill')));
      const sheet = (at: RegExp) => valuesOf('heatmap/heatmap.component.scss', '.lc-heatmap__cell-value', at);
      expect(sheet(/^@supports/)['fill']).toMatch(/^color\(from color-mix\(in srgb, color\(from var\(--_fill\).*var\(--lc-surface\)\) xyz-d65 /);
      expect(sheet(/forced-colors/)).toMatchObject({ fill: 'CanvasText', stroke: 'Canvas', 'paint-order': 'stroke' });
    });

    it('formats cell values through formatValue', () => {
      fixture.componentRef.setInput('data', [[0.5]]);
      fixture.componentRef.setInput('showValues', true);
      fixture.componentRef.setInput('formatValue', (v: number) => `${v * 100}%`);
      fixture.detectChanges();
      expect(values()[0].textContent!.trim()).toBe('50%');
    });

    it('survives empty rows, NaN values and a flat matrix', () => {
      fixture.componentRef.setInput('data', [[], [NaN, 3], [3, 3]]);
      fixture.componentRef.setInput('showValues', true);
      fixture.detectChanges();
      expect(cells().length).toBe(4);
      const html = fixture.nativeElement.querySelector('svg').innerHTML as string;
      expect(html).not.toMatch(/NaN|Infinity/);
    });

    it('generates a shape/range summary with a <title> and honours ariaLabel', () => {
      fixture.componentRef.setInput('data', [[1, 2, 3], [4, 5, 6]]);
      fixture.detectChanges();
      const svg = fixture.nativeElement.querySelector('svg');
      expect(svg.getAttribute('aria-label')).toBe('Heatmap: 2 rows by 3 columns, values from 1 to 6');
      expect(svg.querySelector('title').textContent).toBe('Heatmap: 2 rows by 3 columns, values from 1 to 6');
      fixture.componentRef.setInput('ariaLabel', 'Activity');
      fixture.detectChanges();
      expect(svg.getAttribute('aria-label')).toBe('Activity');
    });
  });

  // 3.65 (request 090): a heatmap wider than its container shrinks to fit; its text keeps 90 %.
  describe('narrow container', () => {
    const measure = (width: number) => {
      (fixture.componentInstance as unknown as { _svgWidth: { set(w: number): void } })._svgWidth.set(width);
      fixture.detectChanges();
    };
    const svg = () => fixture.nativeElement.querySelector('svg') as SVGElement;

    beforeEach(() => {
      fixture.componentRef.setInput('data', [Array.from({ length: 14 }, (_, i) => i)]);
      // A set cell size keeps the 3.65 rule (shrink, then grow the text); the default fills the width (4.0).
      fixture.componentRef.setInput('cellSize', 28);
      fixture.componentRef.setInput('rowLabels', ['Mon']);
      fixture.componentRef.setInput('colLabels', Array.from({ length: 14 }, (_, i) => `${i}`));
      fixture.detectChanges();
    });

    it('sets no text scale at full size (the default rendering)', () => {
      const before = svg().outerHTML;
      expect(svg().style.getPropertyValue('--_text-scale')).toBe('');
      measure(14 * (28 + 2) + 60); // the label room (60) and the cells (14 × 30) at full size
      expect(svg().outerHTML).toBe(before);
    });

    it('fills the measured width by default: the cells share it, at least 12 px each', () => {
      fixture.componentRef.setInput('cellSize', undefined);
      fixture.detectChanges();
      measure(560);
      const first = svg().querySelector('rect') as SVGRectElement;
      // (560 - 60) / 14 = 35 px per column: 33 px cells and a 2 px gap
      expect(Number(first.getAttribute('width'))).toBe(33);
      expect(svg().getAttribute('viewBox')?.split(' ')[2]).toBe(String(60 + 14 * 35));
    });

    it('draws nothing larger in a wide container: the cells get wider, up to 40 px high, the text stays (4.0)', () => {
      fixture.componentRef.setInput('cellSize', undefined);
      fixture.componentRef.setInput('data', [[1, 2, 3], [4, 5, 6]]);
      fixture.detectChanges();
      measure(1000);
      const first = svg().querySelector('rect') as SVGRectElement;
      expect([first.getAttribute('width'), first.getAttribute('height')]).toEqual(['311', '40']);
      // One unit of the drawing is one px, but for the rest of the division.
      expect(1000 / Number(svg().getAttribute('viewBox')?.split(' ')[2])).toBeCloseTo(1, 2);
      expect(svg().style.maxInlineSize).toBe('');
    });

    it('with a cellSize the grid is no wider than its cells', () => {
      measure(1000);
      expect(svg().style.maxInlineSize).toBe(`${60 + 14 * 30}px`);
    });

    it('grows text and label room together, so the text stays at 90 %', () => {
      measure(300);
      const scale = Number(svg().style.getPropertyValue('--_text-scale'));
      expect(scale).toBeGreaterThan(1);
      const [, , width] = (svg().getAttribute('viewBox') as string).split(' ').map(Number);
      expect(scale * (300 / width)).toBeCloseTo(0.9, 5);
      // The first cell starts after the grown label column.
      expect(Number(fixture.nativeElement.querySelector('.lc-heatmap__cell').getAttribute('x'))).toBeCloseTo(60 * scale, 5);
    });
  });
});
