import { chartTextScale, observeSvgWidth, observeTextSize } from './chart-fit';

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

describe('observeTextSize (4.1)', () => {
  const original = globalThis.ResizeObserver;
  /** What waits for the next frame, by the number of its request. */
  let frames: Map<number, FrameRequestCallback>;
  const nextFrame = () => {
    const due = [...frames.values()];
    frames.clear();
    due.forEach((callback) => callback(0));
  };

  beforeEach(() => {
    frames = new Map();
    let requests = 0;
    jest.spyOn(globalThis, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.set(++requests, callback);
      return requests;
    });
    jest.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation((request) => {
      frames.delete(request);
    });
  });

  afterEach(() => {
    globalThis.ResizeObserver = original;
    jest.restoreAllMocks();
  });

  it('watches a hidden box of 1em, reports its width in the frame after every change and stops', () => {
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
    const sizes: number[] = [];
    const stop = observeTextSize(host, (px) => sizes.push(px));

    const probe = host.lastElementChild as HTMLElement;
    expect(observe).toHaveBeenCalledWith(probe);
    expect(probe.tagName).toBe('SPAN');
    expect(probe.getAttribute('aria-hidden')).toBe('true');
    expect(probe.style.position).toBe('absolute');
    expect(probe.style.visibility).toBe('hidden');
    expect(probe.textContent).toBe('');

    fire(10);
    // Not while the observer delivers: a chart adds a text to read its font size.
    expect(sizes).toEqual([]);
    nextFrame();
    expect(sizes).toEqual([10]);
    // Two changes in one frame are one report.
    fire(12);
    fire(15);
    nextFrame();
    // A hidden tab measures 0: no text has that size.
    fire(0);
    nextFrame();
    fire(20);
    nextFrame();
    expect(sizes).toEqual([10, 15, 20]);

    // Destroyed before the frame came: nothing is reported any more.
    fire(25);
    stop();
    nextFrame();
    expect(sizes).toEqual([10, 15, 20]);
    expect(disconnect).toHaveBeenCalled();
    expect(host.innerHTML).toBe('<svg></svg>');
  });

  it('does nothing without ResizeObserver', () => {
    globalThis.ResizeObserver = undefined as unknown as typeof ResizeObserver;
    const host = document.createElement('div');
    const report = jest.fn();
    expect(() => observeTextSize(host, report)()).not.toThrow();
    expect(host.childElementCount).toBe(0);
    expect(report).not.toHaveBeenCalled();
  });
});
