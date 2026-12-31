import { ComponentFixture, TestBed } from '@angular/core/testing';
import { evenFigures, labelWidth, SEMIBOLD_FIGURES } from '@lifecorner/angular-ui-kit/internal/chart';
import { placeGaugeValue } from './gauge-value';
import { GaugeComponent, GaugeSize } from './gauge.component';

/** A value that is wider than its place between the ends of the scale (4.3). */
describe('the value of a gauge beside the ends of its scale', () => {
  let fixture: ComponentFixture<GaugeComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(GaugeComponent);
  });

  const draw = (inputs: Record<string, unknown>) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg') as SVGElement;
    const value = svg.querySelector('.lc-gauge__value-text') as SVGTextElement;
    const fontPx = Number(/([\d.]+)px/.exec(value.style.fontSize)?.[1]);
    const text = value.textContent?.trim() ?? '';
    const middle = Number(value.getAttribute('x'));
    const half = (labelWidth(evenFigures(text), fontPx) * SEMIBOLD_FIGURES) / 2;
    const baseline = Number(value.getAttribute('y'));
    const [width] = (svg.getAttribute('viewBox') ?? '').split(' ').slice(2).map(Number);
    const ends = Array.from(svg.querySelectorAll('.lc-gauge__scale')).map((end) => {
      const wide = labelWidth(evenFigures(end.textContent ?? ''), 10);
      const y = Number(end.getAttribute('y'));
      return { start: end.getAttribute('text-anchor') === 'start' ? 0 : width - wide, wide, top: y - 9.7 };
    });
    const [, radius] = /A([\d.]+),/.exec(svg.querySelector('.lc-gauge__track')?.getAttribute('d') ?? '') ?? [];
    const cy = Number(/M[\d.]+,([\d.]+)/.exec(svg.querySelector('.lc-gauge__track')?.getAttribute('d') ?? '')?.[1]);
    return { text, fontPx, baseline, middle, half, bottom: baseline + 0.242 * fontPx, ends, radius: Number(radius), cy };
  };

  /** Whether the line boxes of the value and of an end of the scale share room. */
  const laps = ({ middle, half, bottom, ends }: ReturnType<typeof draw>) =>
    ends.some((end) => end.start < middle + half && end.start + end.wide > middle - half && bottom > end.top);

  it.each([
    ['md', 950, 1000, ' €'],
    ['md', 9500, 10000, ' €'],
    ['md', 40000, 1000000, ' €'],
    ['md', 1000000, 1000000, ' €'],
    ['md', 1234567, 2000000, ' kWh'],
    ['md', 5, 100, ' m³/h'],
    ['lg', 9500, 10000, ' €'],
    ['lg', 40000, 1000000, ' €'],
    ['lg', 1000000, 1000000, ' €'],
    ['lg', 1234567, 2000000, ' kWh'],
  ])('%s: %d of %d%s keeps clear of both ends', (size, value, max, suffix) => {
    expect(laps(draw({ size, value, max, suffix }))).toBe(false);
  });

  it.each(['sm', 'md', 'lg'])('%s: a value of seven figures stays inside the arc', (size) => {
    const { half, radius, fontPx, baseline, cy } = draw({ size, value: 1000000, max: 1000000, suffix: ' €' });
    expect(Math.hypot(half, cy - baseline + 0.73 * fontPx)).toBeLessThan(radius);
    expect(fontPx).toBeGreaterThanOrEqual(12);
  });

  it.each([['sm', '1.25rem, 20px'], ['md', '2rem, 32px'], ['lg', '2.75rem, 44px']] as [GaugeSize, string][])(
    '%s: a value that has room keeps its font and its place',
    (size, font) => {
      const { baseline, cy } = draw({ size, value: 72 });
      expect(baseline - cy).toBe(8);
      expect(fixture.componentInstance['valueFontSize']()).toBe(`min(${font})`);
    }
  );

  it('a small sign counts as one: "37 °C" of "50 °C" has room', () => {
    const { baseline, cy, fontPx } = draw({ value: 37, max: 50, suffix: ' °C' });
    expect([baseline - cy, fontPx]).toEqual([8, 32]);
  });

  it('gets smaller where it stands first, and only as far as it has to', () => {
    const { baseline, cy, fontPx } = draw({ value: 950, max: 1000, suffix: ' €' });
    expect([baseline - cy, fontPx]).toEqual([8, 28]);
  });

  it('without the ends of the scale only the arc is in the way', () => {
    expect(draw({ value: 9500, max: 10000, suffix: ' €', showScale: false }).fontPx).toBe(32);
    expect(draw({ value: 1000000, max: 1000000, suffix: ' €', showScale: false }).fontPx).toBeLessThan(32);
  });

  it('is a function of the texts alone, so the prerendered drawing has it too', () => {
    const room = { fontPx: 32, baseline: 8, step: 4, least: 10, middle: 80, inner: 68, scaleBaseline: 14, ends: ['0', '1000000'] };
    expect(placeGaugeValue('72', room)).toEqual({ fontPx: 32, baseline: 8 });
    expect(placeGaugeValue('40000 €', room).baseline).toBeLessThan(0);
    expect(placeGaugeValue('x'.repeat(60), room).fontPx).toBeGreaterThanOrEqual(8);
  });
});
