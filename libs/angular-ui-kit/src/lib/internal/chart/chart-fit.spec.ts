import { chartTextScale, observeSvgWidth } from './chart-fit';

describe('chartTextScale (3.65)', () => {
  it('is 1 before the chart is measured, at full size and down to 90 % of it', () => {
    expect(chartTextScale(0, 400)).toBe(1);
    expect(chartTextScale(Number.NaN, 400)).toBe(1);
    expect(chartTextScale(400, 400)).toBe(1);
    expect(chartTextScale(360, 400)).toBe(1);
  });

  it.each([359, 320, 288, 240, 226])('keeps the text at 90 %% of its size at %d of 400 px', (width) => {
    const scale = width / 400;
    expect(chartTextScale(width, 400) * scale).toBeCloseTo(0.9, 6);
  });

  it('grows to 1.6 at most', () => {
    expect(chartTextScale(200, 400)).toBe(1.6);
    expect(chartTextScale(1, 400)).toBe(1.6);
  });

  it('solves the scale when the label room grows with the text', () => {
    // 60 px of labels beside 420 px of cells in 300 px.
    const factor = chartTextScale(300, 420, 60);
    const scale = 300 / (60 * factor + 420);
    expect(factor).toBeGreaterThan(1);
    expect(factor * scale).toBeCloseTo(0.9, 6);
    // No jump where it sets in.
    expect(chartTextScale(431.9, 420, 60)).toBeCloseTo(1, 2);
    expect(chartTextScale(432, 420, 60)).toBe(1);
    // Labels alone would need the whole width.
    expect(chartTextScale(50, 420, 60)).toBe(1.6);
  });
});

describe('observeSvgWidth (3.65)', () => {
  const original = globalThis.ResizeObserver;
  afterEach(() => {
    globalThis.ResizeObserver = original;
  });

  it('reports the width of the first svg and stops', () => {
    let fire: (width: number) => void = () => undefined;
    const disconnect = jest.fn();
    const observe = jest.fn();
    globalThis.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        fire = (width) => callback([{ contentRect: { width } } as ResizeObserverEntry], this as unknown as ResizeObserver);
      }
      observe = observe;
      unobserve = jest.fn();
      disconnect = disconnect;
    } as unknown as typeof ResizeObserver;
    const host = document.createElement('div');
    host.innerHTML = '<svg></svg>';
    const widths: number[] = [];
    const stop = observeSvgWidth(host, (width) => widths.push(width));
    expect(observe).toHaveBeenCalledWith(host.querySelector('svg'));
    fire(288);
    expect(widths).toEqual([288]);
    stop();
    expect(disconnect).toHaveBeenCalled();
  });

  it('does nothing without ResizeObserver or an svg', () => {
    globalThis.ResizeObserver = undefined as unknown as typeof ResizeObserver;
    const host = document.createElement('div');
    host.innerHTML = '<svg></svg>';
    const report = jest.fn();
    expect(() => observeSvgWidth(host, report)()).not.toThrow();
    expect(() => observeSvgWidth(document.createElement('div'), report)()).not.toThrow();
    expect(report).not.toHaveBeenCalled();
  });
});
