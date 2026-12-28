import { ComponentFixture, TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { LogViewerComponent, LogLine } from './log-viewer.component';

describe('LogViewerComponent', () => {
  let component: LogViewerComponent;
  let fixture: ComponentFixture<LogViewerComponent>;

  /** jsdom has no layout: fake the scroll metrics of the content area. */
  const layout = (el: HTMLElement, scrollHeight: number, clientHeight: number) => {
    Object.defineProperty(el, 'scrollHeight', { get: () => scrollHeight, configurable: true });
    Object.defineProperty(el, 'clientHeight', { get: () => clientHeight, configurable: true });
  };
  const content = (): HTMLElement => fixture.nativeElement.querySelector('.lc-log-viewer__content');
  /** The output stands at `top`, and the browser reports it: after the reader or after the layout moved it. */
  const scrolledTo = (el: HTMLElement, top: number): void => {
    el.scrollTop = top;
    el.dispatchEvent(new Event('scroll'));
  };
  const lineTexts = (): string[] =>
    Array.from(fixture.nativeElement.querySelectorAll('.lc-log-viewer__text') as NodeListOf<HTMLElement>).map(
      (e) => e.textContent ?? '',
    );

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LogViewerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LogViewerComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render lines from input', () => {
    const lines: LogLine[] = [
      { text: 'Hello world', level: 'info' },
      { text: 'An error', level: 'error' },
    ];
    fixture.componentRef.setInput('lines', lines);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.lc-log-viewer__line').length).toBe(2);
  });

  it('should apply terminal variant class', () => {
    fixture.componentRef.setInput('variant', 'terminal');
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector('.lc-log-viewer--terminal');
    expect(el).toBeTruthy();
  });

  it('should show line numbers when enabled', () => {
    fixture.componentRef.setInput('lines', [{ text: 'line 1' }]);
    fixture.componentRef.setInput('showLineNumbers', true);
    fixture.detectChanges();
    const lineNum = fixture.nativeElement.querySelector('.lc-log-viewer__line-num');
    expect(lineNum).toBeTruthy();
  });

  it('should parse ANSI colors', () => {
    const result = component['renderLine']('\x1b[31mred text\x1b[0m');
    expect(result).toBe('<span class="ansi-red">red text</span>');
  });

  it('should escape HTML in log text', () => {
    const result = component['renderLine']('<script>alert("xss")</script>');
    expect(result).toContain('&lt;script&gt;');
    expect(result).not.toContain('<script>');
  });

  it('should filter by level', () => {
    fixture.componentRef.setInput('lines', [
      { text: 'info line', level: 'info' },
      { text: 'error line', level: 'error' },
      { text: 'debug line', level: 'debug' },
    ]);
    fixture.componentRef.setInput('levelFilter', ['error']);
    fixture.detectChanges();
    expect(component['filteredLines']().length).toBe(1);
    expect(component['filteredLines']()[0].text).toBe('error line');
  });

  it('should respect maxLines buffer', () => {
    const lines: LogLine[] = Array.from({ length: 100 }, (_, i) => ({
      text: `line ${i}`,
    }));
    fixture.componentRef.setInput('lines', lines);
    fixture.componentRef.setInput('maxLines', 50);
    fixture.detectChanges();
    expect(component['buffer']().length).toBe(50);
  });

  it('should apply height style', () => {
    fixture.componentRef.setInput('height', '500px');
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector('.lc-log-viewer') as HTMLElement;
    expect(el.style.height).toBe('500px');
  });

  it('should emit lineClick on click', () => {
    const lines: LogLine[] = [{ text: 'clickable' }];
    fixture.componentRef.setInput('lines', lines);
    fixture.detectChanges();
    const spy = jest.fn();
    component.lineClick.subscribe(spy);
    const line = fixture.nativeElement.querySelector('.lc-log-viewer__line') as HTMLElement;
    line.click();
    expect(spy).toHaveBeenCalled();
  });

  // ── Controlled mode ───────────────────────────────────────────────────

  describe('controlled lines', () => {
    it('clears the view when lines becomes []', () => {
      fixture.componentRef.setInput('lines', [{ text: 'a' }, { text: 'b' }]);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('.lc-log-viewer__line').length).toBe(2);
      fixture.componentRef.setInput('lines', []);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('.lc-log-viewer__line').length).toBe(0);
      expect(fixture.nativeElement.querySelector('.lc-log-viewer__line-count').textContent).toContain('0 lines');
    });
  });

  // ── Streaming mode ────────────────────────────────────────────────────

  describe('stream$', () => {
    it('renders synchronous (replayed) emissions', () => {
      const stream$ = new BehaviorSubject<LogLine>({ text: 'first' });
      fixture.componentRef.setInput('stream$', stream$);
      fixture.detectChanges();
      expect(lineTexts()).toEqual(['first']);
    });

    it('does not re-subscribe (and duplicate replayed lines) when Pause is toggled', () => {
      const stream$ = new BehaviorSubject<LogLine>({ text: 'first' });
      fixture.componentRef.setInput('stream$', stream$);
      fixture.detectChanges();
      const pause = fixture.nativeElement.querySelector('[aria-label="Pause stream"]') as HTMLButtonElement;
      pause.click();
      fixture.detectChanges();
      pause.click();
      fixture.detectChanges();
      expect(lineTexts()).toEqual(['first']);
    });

    it('does not re-subscribe when maxLines changes', () => {
      const stream$ = of<LogLine[]>([{ text: 'a' }, { text: 'b' }]);
      fixture.componentRef.setInput('stream$', stream$);
      fixture.detectChanges();
      fixture.componentRef.setInput('maxLines', 500);
      fixture.detectChanges();
      expect(lineTexts()).toEqual(['a', 'b']);
    });

    it('drops lines while paused and resumes afterwards', () => {
      const stream$ = new Subject<LogLine>();
      fixture.componentRef.setInput('stream$', stream$);
      fixture.detectChanges();
      stream$.next({ text: 'one' });
      fixture.detectChanges();
      (fixture.nativeElement.querySelector('[aria-label="Pause stream"]') as HTMLButtonElement).click();
      fixture.detectChanges();
      stream$.next({ text: 'dropped' });
      (fixture.nativeElement.querySelector('[aria-label="Resume stream"]') as HTMLButtonElement).click();
      fixture.detectChanges();
      stream$.next({ text: 'two' });
      fixture.detectChanges();
      expect(lineTexts()).toEqual(['one', 'two']);
    });

    it('trims the streamed buffer to maxLines', () => {
      const stream$ = new Subject<LogLine>();
      fixture.componentRef.setInput('stream$', stream$);
      fixture.componentRef.setInput('maxLines', 3);
      fixture.detectChanges();
      for (let i = 0; i < 5; i++) stream$.next({ text: `l${i}` });
      fixture.detectChanges();
      expect(component['buffer']().map((l) => l.text)).toEqual(['l2', 'l3', 'l4']);
    });

    it('unsubscribes on destroy', () => {
      const stream$ = new Subject<LogLine>();
      fixture.componentRef.setInput('stream$', stream$);
      fixture.detectChanges();
      expect(stream$.observed).toBe(true);
      fixture.destroy();
      expect(stream$.observed).toBe(false);
    });
  });

  // ── Auto-scroll ───────────────────────────────────────────────────────

  describe('autoScroll', () => {
    it('scrolls to the bottom when lines arrive and the reader is at the bottom', () => {
      fixture.detectChanges();
      const el = content();
      layout(el, 2200, 300);
      fixture.componentRef.setInput('lines', Array.from({ length: 100 }, (_, i) => ({ text: `l${i}` })));
      fixture.detectChanges();
      expect(el.scrollTop).toBe(2200);
    });

    it('does not fight a reader who scrolled up', () => {
      fixture.componentRef.setInput('lines', Array.from({ length: 100 }, (_, i) => ({ text: `l${i}` })));
      fixture.detectChanges();
      const el = content();
      layout(el, 2200, 300);
      // From the end, where the log stands, upwards: only this way the reader leaves it.
      scrolledTo(el, 1900);
      scrolledTo(el, 500);
      fixture.detectChanges();
      expect(component['atBottom']()).toBe(false);
      fixture.componentRef.setInput('lines', Array.from({ length: 200 }, (_, i) => ({ text: `l${i}` })));
      fixture.detectChanges();
      expect(el.scrollTop).toBe(500);
      // The "jump to bottom" affordance is offered instead.
      expect(fixture.nativeElement.querySelector('.lc-log-viewer__jump-bottom')).toBeTruthy();
    });

    it('does nothing when autoScroll is false', () => {
      fixture.componentRef.setInput('autoScroll', false);
      fixture.detectChanges();
      const el = content();
      layout(el, 2200, 300);
      fixture.componentRef.setInput('lines', Array.from({ length: 100 }, (_, i) => ({ text: `l${i}` })));
      fixture.detectChanges();
      expect(el.scrollTop).toBe(0);
    });

    it('emits scrollStateChange when the reader leaves the bottom', () => {
      fixture.componentRef.setInput('lines', [{ text: 'a' }]);
      fixture.detectChanges();
      const spy = jest.fn();
      component.scrollStateChange.subscribe(spy);
      const el = content();
      layout(el, 2200, 300);
      scrolledTo(el, 1900);
      scrolledTo(el, 100);
      expect(spy).toHaveBeenCalledWith({ atBottom: false });
    });

    describe('the layout moves the position', () => {
      let el: HTMLElement;
      let states: boolean[];

      beforeEach(() => {
        fixture.componentRef.setInput('lines', Array.from({ length: 100 }, (_, i) => ({ text: `l${i}` })));
        fixture.detectChanges();
        states = [];
        component.scrollStateChange.subscribe(({ atBottom }) => states.push(atBottom));
        el = content();
        layout(el, 2200, 300);
        scrolledTo(el, 1900);
      });

      it('keeps following when higher or lower lines leave it short of the end, without a word to the consumer', () => {
        // Larger text: more content below the position, which stays or goes down with its line.
        layout(el, 3300, 300);
        scrolledTo(el, 1900);
        scrolledTo(el, 2400);
        // Smaller text: the content gets lower, and the position goes up with it.
        layout(el, 2200, 300);
        scrolledTo(el, 1600);
        fixture.detectChanges();
        expect(component['atBottom']()).toBe(true);
        expect(states).toEqual([]);
        expect(fixture.nativeElement.querySelector('.lc-log-viewer__jump-bottom')).toBeNull();
      });

      it('lets the reader leave with the first step upwards, also while lines arrive, and follows again at the end', () => {
        scrolledTo(el, 1840);
        expect(states).toEqual([false]);
        layout(el, 2222, 300);
        scrolledTo(el, 1922);
        expect(states).toEqual([false, true]);
        layout(el, 2244, 300);
        scrolledTo(el, 1884);
        expect(states).toEqual([false, true, false]);
      });

      it('lets the reader leave from the place the log has just scrolled to itself, before that is reported', () => {
        layout(el, 3300, 300);
        fixture.componentRef.setInput('lines', Array.from({ length: 150 }, (_, i) => ({ text: `l${i}` })));
        fixture.detectChanges();
        expect(el.scrollTop).toBeGreaterThanOrEqual(3000);
        // Lower than the new end, but still higher than at the last event.
        scrolledTo(el, 2940);
        expect(states).toEqual([false]);
      });

      it('reports every position when the log does not follow', () => {
        fixture.componentRef.setInput('autoScroll', false);
        layout(el, 3300, 300);
        scrolledTo(el, 1900);
        expect(states).toEqual([false]);
      });

      it('is at its end again in a taller window or with fewer lines, also after the reader has left it', () => {
        scrolledTo(el, 1840);
        layout(el, 2200, 400);
        // The browser moves the position up to the new end.
        scrolledTo(el, 1800);
        expect(states).toEqual([false, true]);
        scrolledTo(el, 1000);
        layout(el, 660, 400);
        scrolledTo(el, 260);
        expect(states).toEqual([false, true, false, true]);
      });
    });

    describe('the reader goes up', () => {
      let el: HTMLElement;
      let states: boolean[];
      const show = (count: number): void => {
        fixture.componentRef.setInput('lines', Array.from({ length: count }, (_, i) => ({ text: `l${i}` })));
        fixture.detectChanges();
      };
      const wheel = (init: WheelEventInit) => () => el.dispatchEvent(new WheelEvent('wheel', init));
      const key = (init: KeyboardEventInit) => () => el.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));
      /** A press at `offsetX` in the output (300 px of it are content) or on the element `on`. */
      const press = (offsetX: number, on = '') => () => {
        const event = Object.defineProperty(new MouseEvent('pointerdown', { bubbles: true }), 'offsetX', { value: offsetX });
        (on ? (el.querySelector(on) as HTMLElement) : el).dispatchEvent(event);
      };
      /** One finger, or as many as the last number says, on its way through these places. */
      const finger = (places: [x: number, y: number][], count = 1) => () =>
        places.forEach(([clientX, clientY], i) => {
          const touches = Array.from({ length: count }, () => ({ clientX, clientY }));
          el.dispatchEvent(Object.assign(new Event(i ? 'touchmove' : 'touchstart'), { touches }));
        });

      beforeEach(() => {
        show(100);
        states = [];
        component.scrollStateChange.subscribe(({ atBottom }) => states.push(atBottom));
        el = content();
        Object.defineProperty(el, 'clientWidth', { value: 300, configurable: true });
        layout(el, 2200, 300);
        scrolledTo(el, 1900);
      });

      it.each<[string, () => void]>([
        ['a wheel upwards, however small the step', wheel({ deltaY: -1 })],
        ['Page Up', key({ key: 'PageUp' })],
        ['Home', key({ key: 'Home' })],
        ['Arrow Up', key({ key: 'ArrowUp' })],
        ['Shift and Space', key({ key: ' ', shiftKey: true })],
        ['g', key({ key: 'g' })],
        ['a finger that moves down', finger([[50, 200], [50, 209]])],
        ['a finger that turns downwards after it went up', finger([[50, 200], [50, 100], [52, 110]])],
        ['a press on the scroll bar', press(301)],
      ])('leaves the end with %s, and the next lines do not bring it back', (_, input) => {
        el.scrollTo = jest.fn();
        input();
        expect(states).toEqual([false]);
        layout(el, 4400, 300);
        show(200);
        expect(el.scrollTop).toBe(1900);
        const jump = fixture.nativeElement.querySelector('.lc-log-viewer__jump-bottom') as HTMLElement;
        expect(jump).toBeTruthy();

        jump.click();
        fixture.detectChanges();
        expect(el.scrollTop).toBe(4400);
        expect(states).toEqual([false, true]);
        expect(fixture.nativeElement.querySelector('.lc-log-viewer__jump-bottom')).toBeNull();
      });

      it.each<[string, () => void]>([
        ['a wheel downwards', wheel({ deltaY: 40 })],
        ['a wheel sideways', wheel({ deltaX: 40, deltaY: -3 })],
        ['a wheel that zooms', wheel({ deltaY: -40, ctrlKey: true })],
        ['a wheel that Shift turns sideways', wheel({ deltaY: -40, shiftKey: true })],
        ['Page Down', key({ key: 'PageDown' })],
        ['End', key({ key: 'End' })],
        ['Space', key({ key: ' ' })],
        ['a finger that moves up', finger([[50, 200], [50, 100]])],
        ['a finger that moves sideways', finger([[50, 200], [90, 212]])],
        ['a tap', finger([[50, 200], [50, 208]])],
        ['two fingers', finger([[50, 200], [50, 260]], 2)],
        ['a press on a line', press(301, '.lc-log-viewer__line')],
        ['a press beside the lines or on the scroll bar below them', press(299)],
      ])('stays at the end with %s', (_, input) => {
        input();
        expect(states).toEqual([]);
        show(200);
        expect(el.scrollTop).toBe(2200);
      });

      it('leaves a key to the line that has used it', () => {
        fixture.componentRef.setInput('clickableLines', true);
        fixture.detectChanges();
        el.querySelector('.lc-log-viewer__line')?.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', shiftKey: true, bubbles: true, cancelable: true }));
        expect(states).toEqual([]);
      });

      it('has nothing to leave without a line above or when it does not follow', () => {
        el.scrollTop = 0;
        wheel({ deltaY: -40 })();
        fixture.componentRef.setInput('autoScroll', false);
        el.scrollTop = 1900;
        wheel({ deltaY: -40 })();
        expect(states).toEqual([]);
      });

      it('is not back at the end by its own last scroll, nor on the way up through the last lines', () => {
        wheel({ deltaY: -4 })();
        // The browser reports the end where the log has put itself before the step.
        scrolledTo(el, 1900);
        scrolledTo(el, 1896);
        scrolledTo(el, 1880);
        expect(states).toEqual([false]);
        scrolledTo(el, 1890);
        expect(states).toEqual([false, true]);
      });

      it('stops listening when it is destroyed', () => {
        fixture.destroy();
        wheel({ deltaY: -40 })();
        expect(states).toEqual([]);
      });
    });
  });

  // ── Virtual window sizing ─────────────────────────────────────────────

  describe('virtual window', () => {
    const range = () => component['visibleRange']();

    it('derives the visible range from the measured viewport, not from parseInt(height)', () => {
      // A percentage height used to collapse to parseInt('100%') = 100 → 3 rows.
      fixture.componentRef.setInput('height', '100%');
      fixture.componentRef.setInput('lines', Array.from({ length: 1000 }, (_, i) => ({ text: `l${i}` })));
      fixture.detectChanges();
      component['viewportHeight'].set(660); // what the ResizeObserver reports for a 660px scroll area
      fixture.detectChanges();
      const rows = fixture.nativeElement.querySelectorAll('.lc-log-viewer__line').length;
      expect(rows).toBe(Math.ceil(660 / 22) + 3);
      expect(range().totalHeight).toBe(1000 * 22);
    });

    it('falls back to the declared height before the first measurement', () => {
      fixture.componentRef.setInput('height', '400px');
      fixture.componentRef.setInput('lines', Array.from({ length: 1000 }, (_, i) => ({ text: `l${i}` })));
      fixture.detectChanges();
      // (400 - 40 toolbar) / 22 → 17 rows + overscan
      expect(range().end - range().start).toBe(Math.ceil(360 / 22) + 3);
    });

    it('measures the viewport through a ResizeObserver and disconnects on destroy', () => {
      const observe = jest.fn();
      const disconnect = jest.fn();
      let callback: (() => void) | undefined;
      const original = globalThis.ResizeObserver;
      globalThis.ResizeObserver = class {
        constructor(cb: () => void) { callback = cb; }
        observe = observe;
        unobserve = jest.fn();
        disconnect = disconnect;
      } as unknown as typeof ResizeObserver;
      try {
        fixture.componentRef.setInput('lines', Array.from({ length: 1000 }, (_, i) => ({ text: `l${i}` })));
        fixture.detectChanges();
        const el = content();
        expect(observe).toHaveBeenCalledWith(el);
        layout(el, 22_000, 880);
        callback?.();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('.lc-log-viewer__line').length).toBe(Math.ceil(880 / 22) + 3);
        fixture.destroy();
        expect(disconnect).toHaveBeenCalled();
      } finally {
        globalThis.ResizeObserver = original;
      }
    });

    describe('at the end of a long log', () => {
      const many = (count: number, level: LogLine['level'] = 'info') => Array.from({ length: count }, (_, i): LogLine => ({ text: `${level} ${i}`, level }));
      let el: HTMLElement;
      let bar: number;
      let top: number;

      beforeEach(() => {
        fixture.componentRef.setInput('lines', [...many(1000), ...many(100, 'warn')]);
        fixture.detectChanges();
        el = content();
        bar = 0;
        top = 0;
        // 409 px, less the scroll bar below the lines, as in the browsers.
        const spacer = el.firstElementChild as HTMLElement;
        layout(el, 0, 0);
        Object.defineProperty(el, 'scrollHeight', { get: () => parseFloat(spacer.style.height) + 12, configurable: true });
        Object.defineProperty(el, 'clientHeight', { get: () => 409 - bar, configurable: true });
        Object.defineProperty(el, 'scrollTop', { get: () => (top = Math.min(top, el.scrollHeight - 409 + bar)), set: (to: number) => (top = to), configurable: true });
        component['viewportHeight'].set(409);
        component['outputHeight'].set(409);
        fixture.detectChanges();
        el.dispatchEvent(new Event('scroll'));
        fixture.detectChanges();
        expect(top).toBe(1100 * 22 + 12 - 409);
      });

      // Drawn a frame later, the lines changed the room below them once the log had scrolled: in Safari
      // it stood 8 px, the height of the scroll bar, short of its end after a filter.
      it('draws the last lines together with a filter and without it, before the browser reports the place', () => {
        component['toggleLevelFilter']('warn');
        fixture.detectChanges();
        expect(lineTexts().slice(-1)).toEqual(['warn 99']);
        expect(top).toBe(100 * 22 + 12 - 409);
        component['toggleLevelFilter']('warn');
        fixture.detectChanges();
        expect(lineTexts().slice(-1)).toEqual(['warn 99']);
        expect(range().end).toBe(1100);
        expect(range().end - range().start).toBeLessThan(25);
        expect(top).toBe(1100 * 22 + 12 - 409);
      });

      it('draws the same lines with and without a scroll bar below them, so it does not come and go', () => {
        // At the end by itself 24212 - 409 = 23803 = 1081.95 lines; 8 px further it would begin one line later.
        const lines = lineTexts();
        bar = 8;
        component['viewportHeight'].set(401);
        fixture.detectChanges();
        el.dispatchEvent(new Event('scroll'));
        fixture.detectChanges();
        expect(top).toBe(1100 * 22 + 12 - 401);
        expect(lineTexts()).toEqual(lines);
      });

      it('leaves the lines to a reader above the end', () => {
        scrolledTo(el, 11_000);
        component['buffer'].update((lines) => [...lines, ...many(100)]);
        fixture.detectChanges();
        expect(range().start).toBe(499);
        expect(top).toBe(11_000);
      });
    });

    it('positions the window using the line height', () => {
      fixture.componentRef.setInput('lines', Array.from({ length: 1000 }, (_, i) => ({ text: `l${i}` })));
      fixture.detectChanges();
      component['scrollTop'].set(220);
      fixture.detectChanges();
      const win = fixture.nativeElement.querySelector('.lc-log-viewer__window') as HTMLElement;
      // start = floor(220/22) - 1 = 9 → 9 * 22
      expect(win.style.transform).toBe('translateY(198px)');
    });
  });

  // ── Search highlighting ───────────────────────────────────────────────

  describe('search highlight', () => {
    it('marks matches inside ANSI segments without corrupting the markup', () => {
      fixture.componentRef.setInput('query', 'e');
      fixture.detectChanges();
      const html = component['renderLine']('\x1b[31merror\x1b[0m done');
      expect(html).toBe(
        '<span class="ansi-red"><mark class="lc-log-viewer__match">e</mark>rror</span> don<mark class="lc-log-viewer__match">e</mark>',
      );
      const probe = document.createElement('div');
      probe.innerHTML = html;
      expect(probe.textContent).toBe('error done');
      expect(probe.querySelector('.ansi-red')).toBeTruthy();
      expect(probe.querySelectorAll('mark').length).toBe(2);
    });

    it('matches characters that are HTML-escaped ("&", "<")', () => {
      fixture.componentRef.setInput('query', '&');
      fixture.detectChanges();
      let html = component['renderLine']('a & b');
      expect(html).toBe('a <mark class="lc-log-viewer__match">&amp;</mark> b');

      fixture.componentRef.setInput('query', '<b>');
      fixture.detectChanges();
      html = component['renderLine']('x <b> y');
      expect(html).toBe('x <mark class="lc-log-viewer__match">&lt;b&gt;</mark> y');
    });

    it('never matches inside the generated tags', () => {
      fixture.componentRef.setInput('query', 'span');
      fixture.detectChanges();
      const html = component['renderLine']('\x1b[32mok\x1b[0m');
      expect(html).toBe('<span class="ansi-green">ok</span>');
    });

    it('is case-insensitive and escapes regex metacharacters', () => {
      fixture.componentRef.setInput('query', 'a.b');
      fixture.detectChanges();
      expect(component['renderLine']('A.B axb')).toBe('<mark class="lc-log-viewer__match">A.B</mark> axb');
    });

    it('applies the highlight in the rendered rows', () => {
      fixture.componentRef.setInput('lines', [{ text: '\x1b[31mfatal error\x1b[0m' }]);
      fixture.componentRef.setInput('query', 'error');
      fixture.detectChanges();
      const text = fixture.nativeElement.querySelector('.lc-log-viewer__text') as HTMLElement;
      expect(text.textContent).toBe('fatal error');
      expect(text.querySelector('.ansi-red mark.lc-log-viewer__match')?.textContent).toBe('error');
    });
  });

  // ── ANSI parsing ──────────────────────────────────────────────────────

  describe('ANSI', () => {
    it('handles combined SGR parameters and unknown codes', () => {
      expect(component['renderLine']('\x1b[1;31mbold red\x1b[0m plain')).toBe(
        '<span class="ansi-bold"><span class="ansi-red">bold red</span></span> plain',
      );
      expect(component['renderLine']('\x1b[38;5;208mstripped\x1b[m')).toBe('stripped');
    });

    it('closes unterminated spans at the end of the line', () => {
      expect(component['renderLine']('\x1b[34mopen')).toBe('<span class="ansi-blue">open</span>');
    });

    it('renders plain escaped text when ansiColors is off', () => {
      fixture.componentRef.setInput('ansiColors', false);
      fixture.detectChanges();
      expect(component['renderLine']('\x1b[31mred\x1b[0m <b>')).toBe('\x1b[31mred\x1b[0m &lt;b&gt;');
    });
  });

  // ── Copy all ──────────────────────────────────────────────────────────

  describe('copy all', () => {
    const flush = () => new Promise<void>((r) => setTimeout(r, 0));

    it('emits copyAll and does not throw when the clipboard write is rejected', async () => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: jest.fn().mockRejectedValue(new Error('denied')) },
        configurable: true,
      });
      fixture.componentRef.setInput('lines', [{ text: 'a', level: 'info' }]);
      fixture.detectChanges();
      const spy = jest.fn();
      component.copyAll.subscribe(spy);
      (fixture.nativeElement.querySelector('[aria-label="Copy all lines"]') as HTMLButtonElement).click();
      await flush();
      expect(spy).toHaveBeenCalledWith('[INFO] a');
    });

    it('writes the filtered lines to the clipboard', async () => {
      const writeText = jest.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
      fixture.componentRef.setInput('lines', [{ text: 'a', level: 'info' }, { text: 'b', level: 'error' }]);
      fixture.componentRef.setInput('levelFilter', ['error']);
      fixture.detectChanges();
      component['onCopyAll']();
      await flush();
      expect(writeText).toHaveBeenCalledWith('[ERROR] b');
    });
  });

  // ── Accessibility ─────────────────────────────────────────────────────

  describe('a11y', () => {
    it('labels the icon-only toolbar buttons', () => {
      fixture.componentRef.setInput('stream$', new Subject<LogLine>());
      fixture.detectChanges();
      const labels = Array.from(
        fixture.nativeElement.querySelectorAll('.lc-log-viewer__tool-btn') as NodeListOf<HTMLElement>,
      ).map((b) => b.getAttribute('aria-label'));
      expect(labels).toEqual(['Pause stream', 'Clear log', 'Copy all lines', 'Search log']);
    });

    it('gives the search input an accessible name and focuses it when opened', () => {
      fixture.detectChanges();
      (fixture.nativeElement.querySelector('[aria-label="Search log"]') as HTMLButtonElement).click();
      fixture.detectChanges();
      const input = fixture.nativeElement.querySelector('.lc-log-viewer__search-input') as HTMLInputElement;
      expect(input).toBeTruthy();
      expect(input.hasAttribute('autofocus')).toBe(false);
      const label = fixture.nativeElement.querySelector(`label[for="${input.id}"]`) as HTMLLabelElement;
      expect(label?.textContent?.trim()).toBe('Search logs');
      expect(document.activeElement).toBe(input);
    });

    it('asks for the room of the placeholder in the search field', () => {
      fixture.detectChanges();
      (fixture.nativeElement.querySelector('[aria-label="Search log"]') as HTMLButtonElement).click();
      fixture.detectChanges();
      const input = fixture.nativeElement.querySelector('.lc-log-viewer__search-input') as HTMLInputElement;
      expect(input.size).toBe('Search logs...'.length);
      fixture.componentRef.setInput('searchPlaceholder', '');
      fixture.detectChanges();
      expect(input.hasAttribute('size')).toBe(false);
    });

    it('marks the content area as a log region', () => {
      fixture.detectChanges();
      expect(content().getAttribute('role')).toBe('log');
      expect(content().getAttribute('aria-label')).toBe('Log output');
    });

    it('renders plain rows by default (no role/tabindex)', () => {
      fixture.componentRef.setInput('lines', [{ text: 'a' }]);
      fixture.detectChanges();
      const row = fixture.nativeElement.querySelector('.lc-log-viewer__line') as HTMLElement;
      expect(row.getAttribute('role')).toBeNull();
      expect(row.getAttribute('tabindex')).toBeNull();
    });

    it('makes rows keyboard-operable when clickableLines is set', () => {
      fixture.componentRef.setInput('lines', [{ text: 'a' }]);
      fixture.componentRef.setInput('clickableLines', true);
      fixture.detectChanges();
      const spy = jest.fn();
      component.lineClick.subscribe(spy);
      const row = fixture.nativeElement.querySelector('.lc-log-viewer__line') as HTMLElement;
      expect(row.getAttribute('role')).toBe('button');
      expect(row.getAttribute('tabindex')).toBe('0');

      const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
      row.dispatchEvent(enter);
      expect(spy).toHaveBeenCalledTimes(1);
      // Space: keydown only prevents the scroll, keyup activates (native button semantics).
      const spaceDown = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
      row.dispatchEvent(spaceDown);
      expect(spaceDown.defaultPrevented).toBe(true);
      expect(spy).toHaveBeenCalledTimes(1);
      row.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true, cancelable: true }));
      expect(spy).toHaveBeenCalledTimes(2);
    });
  });

  // ── Styles (source-level) ─────────────────────────────────────────────

  describe('styles', () => {
    const scss = readFileSync(resolve(__dirname, 'log-viewer.component.scss'), 'utf-8');

    it('the log variant is a code surface: its ANSI colours are the code colours of the theme', () => {
      expect(scss).toMatch(/@include code\.surface;/);
      expect(scss).not.toMatch(/ansi-latte|prefers-color-scheme/);
    });

    it('uses status tokens for level ink and the search highlight', () => {
      expect(scss).not.toMatch(/#3b82f6|#f59e0b|#ef4444|#9ca3af|#fbbf2480/);
      expect(scss).toMatch(/--lc-tone-info/);
      // The match is an opaque `--lc-attention` fill with its own ink; a
      // translucent fill would let the line
      // ink through (3.25:1 on dark debug lines).
      expect(scss).toMatch(/background-color:\s*var\(--lc-attention\);\s*color:\s*var\(--lc-on-attention\)/);
      expect(scss).toMatch(/--lc-tone-danger/);
    });

    // Read with a default and never declared: a declaration in here would win over the one on the host.
    it('drives the row height from --lc-log-viewer-line-height', () => {
      expect(scss).not.toMatch(/--lc-log-viewer-line-height\s*:/);
      expect(scss).toMatch(/--_lc-log-line:\s*22px/);
      expect(scss).toMatch(/height:\s*var\(--lc-log-viewer-line-height, var\(--_lc-log-line\)\)/);
    });
  });
});
