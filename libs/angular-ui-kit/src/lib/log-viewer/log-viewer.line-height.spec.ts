import { ComponentFixture, TestBed } from '@angular/core/testing';
import { valuesOf } from '../../testing/css-rules';
import { LogLine, LogViewerComponent } from './log-viewer.component';

/**
 * The height of a line comes from the rendered lines: from the hook on the host in any
 * unit, and again when the text size changes on the open page. jsdom has no layout, so
 * the height of the window is faked: its lines, each as high as `line`.
 */
describe('LogViewerComponent line height', () => {
  let fixture: ComponentFixture<LogViewerComponent>;
  /** What the browser would lay out: the height of one line, or a word (`auto`). */
  let line: number | string;
  let observed: Element[];
  let released: number;
  let report: () => void;
  const original = globalThis.ResizeObserver;

  const part = (name: string): HTMLElement => fixture.nativeElement.querySelector(`.lc-log-viewer__${name}`);
  const many = (count: number): LogLine[] => Array.from({ length: count }, (_, i) => ({ text: `line ${i}` }));
  const render = (inputs: Record<string, unknown>): void => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  /** The text size or the hook changes: the lines get another height, and the observer reports. */
  const change = (height: number | string): void => {
    line = height;
    report();
    fixture.detectChanges();
  };

  beforeEach(() => {
    line = 22;
    observed = [];
    released = 0;
    globalThis.ResizeObserver = class {
      constructor(callback: () => void) {
        report = callback;
      }
      observe = (element: Element): void => void observed.push(element);
      unobserve = (): void => undefined;
      disconnect = (): void => void released++;
    } as unknown as typeof ResizeObserver;
    const real = globalThis.getComputedStyle.bind(globalThis);
    jest.spyOn(globalThis, 'getComputedStyle').mockImplementation((element, pseudo) => {
      const style = real(element, pseudo);
      if (!element.classList.contains('lc-log-viewer__window')) return style;
      const height = typeof line === 'number' ? `${line * element.childElementCount}px` : line;
      return new Proxy(style, { get: (target, name) => (name === 'height' ? height : Reflect.get(target, name)) });
    });
    fixture = TestBed.createComponent(LogViewerComponent);
  });

  afterEach(() => {
    globalThis.ResizeObserver = original;
    jest.restoreAllMocks();
  });

  it('is 22 px as before: the spacer holds every line', () => {
    render({ lines: many(1000) });
    expect(part('spacer').style.height).toBe('22000px');
  });

  it('takes the height of the rendered lines on the first render, in any unit of the hook', () => {
    line = 32;
    render({ lines: many(1000), height: '400px' });
    expect(part('spacer').style.height).toBe('32000px');
    // (400 - 40 toolbar) / 32 → 12 lines + overscan.
    expect(part('window').childElementCount).toBe(Math.ceil(360 / 32) + 3);
  });

  it('measures again when the text size changes', () => {
    render({ lines: many(1000) });
    change(33);
    expect(part('spacer').style.height).toBe('33000px');
    change(27.5);
    expect(part('spacer').style.height).toBe('27500px');
    change(22);
    expect(part('spacer').style.height).toBe('22000px');
  });

  it('follows the end when the lines get higher, only from there and only with autoScroll', () => {
    render({ lines: many(100) });
    const output = part('content');
    let scrollTo = 0;
    Object.defineProperty(output, 'scrollHeight', { get: () => parseFloat(part('spacer').style.height) + 12, configurable: true });
    Object.defineProperty(output, 'scrollTop', { get: () => scrollTo, set: (value: number) => (scrollTo = value), configurable: true });
    change(33);
    expect(scrollTo).toBe(3312);

    // The reader is further up: not the end, but the line they read (next test).
    scrollTo = 700;
    output.dispatchEvent(new Event('scroll'));
    change(44);
    expect(scrollTo).toBeLessThan(1000);

    fixture.componentInstance['atBottom'].set(true);
    render({ autoScroll: false });
    change(22);
    expect(scrollTo).toBeLessThan(1000);
  });

  // Until 4.1 the position in px stayed, and with it another line came to the top: 3290 instead of 4935 at 24 px.
  it.each([true, false])('keeps the line at the top of the window for a reader above the end (autoScroll %s)', (autoScroll) => {
    render({ lines: many(1000), autoScroll });
    const output = part('content');
    let scrollTo = 22_000;
    Object.defineProperty(output, 'scrollHeight', { get: () => parseFloat(part('spacer').style.height), configurable: true });
    Object.defineProperty(output, 'clientHeight', { get: () => 220, configurable: true });
    Object.defineProperty(output, 'scrollTop', { get: () => scrollTo, set: (value: number) => (scrollTo = Math.min(value, output.scrollHeight - 220)), configurable: true });
    output.dispatchEvent(new Event('scroll'));
    scrollTo = 500 * 22;
    output.dispatchEvent(new Event('scroll'));
    for (const height of [33, 44, 27.5, 22]) {
      change(height);
      expect(scrollTo).toBeCloseTo(500 * height, 3);
      // The lines of the new place are drawn at once, not a frame later.
      expect(part('window').textContent).toContain('line 500');
      expect(part('window').style.transform).toBe(`translateY(${499 * height}px)`);
    }
    // Its own scroll is no return to the end and no step of the reader.
    output.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(scrollTo).toBe(11_000);
    expect(part('jump-bottom')).toBeTruthy();
  });

  it('stays at the end when the output gets lower, as when the toolbar takes a second row', () => {
    render({ lines: many(100) });
    const output = part('content');
    let scrollTo = 0;
    let room = 193;
    Object.defineProperty(output, 'clientHeight', { get: () => room, configurable: true });
    Object.defineProperty(output, 'scrollHeight', { get: () => 2212, configurable: true });
    Object.defineProperty(output, 'scrollTop', { get: () => scrollTo, set: (value: number) => (scrollTo = Math.min(value, 2212 - room)), configurable: true });
    change(22);
    expect(scrollTo).toBe(2019);
    room = 149;
    change(22);
    expect(scrollTo).toBe(2063);

    fixture.componentInstance['atBottom'].set(false);
    scrollTo = 700;
    room = 193;
    change(22);
    expect(scrollTo).toBe(700);
  });

  it('keeps the last height without a line and while it is hidden', () => {
    line = 32;
    render({ lines: [] });
    expect(part('spacer').style.height).toBe('0px');
    render({ lines: many(10) });
    // The lines came after the first render: the observer of the window reports them.
    change(32);
    expect(part('spacer').style.height).toBe('320px');
    change('auto');
    expect(part('spacer').style.height).toBe('320px');
    change('0px');
    expect(part('spacer').style.height).toBe('320px');
  });

  it('takes no rounding of the computed style for a change', () => {
    render({ lines: many(100) });
    const changes = jest.spyOn(fixture.componentInstance as unknown as { scrollToBottom: () => void }, 'scrollToBottom');
    change(22.004);
    expect(part('spacer').style.height).toBe('2200px');
    expect(changes).not.toHaveBeenCalled();
  });

  it('observes the output and its lines with one observer and releases it', () => {
    render({ lines: many(5) });
    expect(observed).toEqual([part('content'), part('window')]);
    fixture.destroy();
    expect(released).toBe(1);
  });

  describe('styles', () => {
    const file = 'log-viewer/log-viewer.component.scss';
    const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;
    const LINE = 'var(--lc-log-viewer-line-height, var(--_lc-log-line))';

    it('a line is 22 px high, and with enlarged text 22/13 of its text', () => {
      expect(valuesOf(file, '.lc-log-viewer')['--_lc-log-line']).toBe('22px');
      expect(valuesOf(file, '.lc-log-viewer__line')['height']).toBe(LINE);
      expect(valuesOf(file, '.lc-log-viewer', ENLARGED)['--_lc-log-line']).toBe('calc(22em / 13)');
      // 13 px text at a 16 px root (`--lc-text-sm`), so both are the same there.
      expect(valuesOf(file, '.lc-log-viewer')['font-size']).toBe('var(--lc-text-sm)');
    });

    it('a new height of the lines counts at once, also with reduced motion', () => {
      // The foundation sets `transition-duration: 0.01ms` on everything there.
      expect(valuesOf(file, '.lc-log-viewer__spacer')['transition-property']).toBe('none');
    });

    it('the window of the drawn lines moves in the same frame as they change, also with reduced motion', () => {
      // One frame late, Chromium keeps the reader at the lines it already had and scrolls
      // after them: a running log stops following its end, a short one jumps to and fro.
      expect(valuesOf(file, '.lc-log-viewer__window')['transition-property']).toBe('none');
    });

    it('the search field gives way before it is wider than the viewer', () => {
      expect(valuesOf(file, '.lc-log-viewer__search-input')['min-width']).toBe('0');
    });

    it('with enlarged text the search field has the width of its placeholder and goes below the icon without room', () => {
      expect(valuesOf(file, '.lc-log-viewer__search', ENLARGED)).toEqual({ 'flex-wrap': 'wrap', 'padding-inline': '12px' });
      expect(valuesOf(file, '.lc-log-viewer__search-input', ENLARGED)).toEqual({ 'flex-basis': 'auto' });
      expect(valuesOf(file, '.lc-log-viewer__search-input')['flex']).toBe('1');
    });

    it('the jump button has the width of its label, up to the viewer, and with enlarged text its icon goes above', () => {
      const button = valuesOf(file, '.lc-log-viewer__jump-bottom');
      expect(button['inline-size']).toBe('max-content');
      expect(button['max-inline-size']).toBe('calc(100% - 8px)');
      expect(button['flex-wrap']).toBeUndefined();
      expect(valuesOf(file, '.lc-log-viewer__jump-bottom', ENLARGED)).toEqual({
        'flex-wrap': 'wrap',
        'justify-content': 'center',
        'padding-inline': '8px',
        'border-radius': 'calc(0.5lh + 0.375rem + 1px)',
      });
    });

    it('with enlarged text the toolbar wraps and three lines stay in the output', () => {
      for (const group of ['toolbar-right', 'levels']) {
        expect(valuesOf(file, `.lc-log-viewer__${group}`, ENLARGED)).toEqual({ 'flex-wrap': 'wrap' });
        expect(valuesOf(file, `.lc-log-viewer__${group}`)['flex-wrap']).toBeUndefined();
      }
      // The 6 px above and below the lines (`spacer`) come on top.
      expect(valuesOf(file, '.lc-log-viewer__spacer')['margin-block']).toBe('6px');
      expect(valuesOf(file, '.lc-log-viewer__content', ENLARGED)).toEqual({ 'min-block-size': `calc(3 * ${LINE} + 12px)` });
      expect(valuesOf(file, '.lc-log-viewer', ENLARGED)['min-block-size']).toBe('min-content');
      expect(valuesOf(file, '.lc-log-viewer__level-pill', /--_lc-text-enlarged.*1023\.98px/)).toEqual({ 'min-height': '44px' });
    });
  });
});
