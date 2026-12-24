import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import {
  DEFAULT_STATE_STRIP_LABELS,
  StateStripComponent,
  type StateStripLabels,
  type StateStripSegment,
} from './state-strip.component';
import { audit, computedName, installFakeCanvas, violations } from '../../testing/axe-jsdom';

/**
 * 3.36: the states of the
 * last runs as a single-row grid. jsdom has no layout: widths, overflow and
 * contrast are measured in the stories and theme-contrast.spec.ts.
 */
const GERMAN: StateStripLabels = { success: 'geladen', warning: 'teilweise geladen', danger: 'fehlgeschlagen', neutral: 'ausstehend' };
const day = (n: number) => `${String(n).padStart(2, '0')}.10., 06:00`;
/** Nine loaded runs and one failed one, the failed one ninth (oldest first). */
const RUNS: StateStripSegment[] = Array.from({ length: 10 }, (_, i) => ({ tone: i === 8 ? 'danger' : 'success', label: day(i + 1) }));

describe('StateStripComponent (3.36)', () => {
  let fixture: ComponentFixture<StateStripComponent>;
  const host = () => fixture.nativeElement as HTMLElement;
  const grid = () => host().querySelector('[role=grid]') as HTMLElement | null;
  const cells = () => Array.from(host().querySelectorAll<HTMLElement>('[role=gridcell]'));
  const caption = () => host().querySelector('.lc-state-strip__caption') as HTMLElement | null;

  beforeEach(() => TestBed.configureTestingModule({ imports: [StateStripComponent] }));
  afterEach(() => fixture?.destroy());

  const render = (inputs: Record<string, unknown>) => {
    fixture = TestBed.createComponent(StateStripComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    document.body.appendChild(host());
  };
  const key = (target: HTMLElement, k: string) => {
    const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };

  describe('AC-1: segments in order, nothing without them', () => {
    it('one cell per segment, oldest first, each with its state mark', () => {
      render({ segments: RUNS, ariaLabel: 'Last 10 load runs' });
      expect(host().className).toBe('lc-state-strip');
      expect(cells()).toHaveLength(10);
      expect(cells().map((c) => c.querySelector('.lc-state-strip__mark')?.className.split(' ')[1])).toEqual([
        ...Array(8).fill('lc-state-strip__mark--success'),
        'lc-state-strip__mark--danger',
        'lc-state-strip__mark--success',
      ]);
      expect(cells().map((c) => c.querySelector('.lc-state-strip__name')?.textContent)[0]).toBe('01.10., 06:00, succeeded');
      expect(grid()?.querySelector('[role=row]')?.parentElement).toBe(grid());
    });

    it('no segments: no grid, no caption, and the host is display none (class)', () => {
      render({ segments: [], ariaLabel: 'Last 10 load runs' });
      expect(grid()).toBeNull();
      expect(host().children).toHaveLength(0);
      expect(host().classList).toContain('lc-state-strip--empty');
      const css = compile(resolve(__dirname, 'state-strip.component.scss')).css;
      expect(css).toMatch(/:host\(\.lc-state-strip--empty\) \{\s*display: none;\s*\}/);
    });

    it('an unknown state draws as neutral', () => {
      render({ segments: [{ tone: 'running' as never, label: 'Heute' }] });
      expect(cells()[0].querySelector('.lc-state-strip__mark')?.classList).toContain('lc-state-strip__mark--neutral');
      expect(grid()?.getAttribute('aria-label')).toBe('1 pending');
    });
  });

  describe('AC-2: the name counts the states', () => {
    it('English defaults: ariaLabel, then the counts in the order success, warning, danger, neutral; 0 left out', () => {
      render({ segments: RUNS, ariaLabel: 'Last 10 load runs' });
      expect(grid()?.getAttribute('aria-label')).toBe('Last 10 load runs, 9 succeeded, 1 failed');
      expect(DEFAULT_STATE_STRIP_LABELS).toEqual({ success: 'succeeded', warning: 'with warnings', danger: 'failed', neutral: 'pending' });
    });

    it('German stateLabels: „Letzte 10 Ladeläufe, 9 geladen, 1 fehlgeschlagen“', () => {
      render({ segments: RUNS, ariaLabel: 'Letzte 10 Ladeläufe', stateLabels: GERMAN });
      expect(grid()?.getAttribute('aria-label')).toBe('Letzte 10 Ladeläufe, 9 geladen, 1 fehlgeschlagen');
      expect(computedName(host(), cells()[8])).toBe('09.10., 06:00, fehlgeschlagen');
    });

    it('all four states, a partial stateLabels over the defaults, no ariaLabel', () => {
      const mixed: StateStripSegment[] = [
        { tone: 'neutral', label: 'a' },
        { tone: 'warning', label: 'b' },
        { tone: 'success', label: 'c' },
        { tone: 'danger', label: 'd' },
        { tone: 'warning', label: 'e' },
      ];
      render({ segments: mixed, stateLabels: { warning: 'teilweise geladen' } });
      expect(grid()?.getAttribute('aria-label')).toBe('1 succeeded, 2 teilweise geladen, 1 failed, 1 pending');
    });

    // 3.59: the spread merge gave „2 undefined“ / „2 “.
    it('an undefined, empty or blank word keeps the English word; a given word is used as is', () => {
      const mixed: StateStripSegment[] = [
        { tone: 'neutral', label: 'a' },
        { tone: 'warning', label: 'b' },
        { tone: 'success', label: 'c' },
        { tone: 'danger', label: 'd' },
      ];
      render({ segments: mixed, stateLabels: { success: undefined, warning: '', danger: '   ', neutral: 'ausstehend' } });
      expect(grid()?.getAttribute('aria-label')).toBe('1 succeeded, 1 with warnings, 1 failed, 1 ausstehend');
      expect(computedName(host(), cells()[1])).toBe('b, with warnings');
    });
  });

  describe('AC-3: one Tab stop, arrows, caption', () => {
    it('only the newest run is in the Tab order at first', () => {
      render({ segments: RUNS });
      expect(cells().map((c) => c.getAttribute('tabindex'))).toEqual([...Array(9).fill('-1'), '0']);
    });

    it('Arrow Left/Right, Home and End move the stop and the focus, without wrapping', () => {
      render({ segments: RUNS, stateLabels: GERMAN });
      cells()[9].focus();
      fixture.detectChanges();
      expect(key(cells()[9], 'ArrowRight').defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(cells()[9]);
      key(cells()[9], 'ArrowLeft');
      expect(document.activeElement).toBe(cells()[8]);
      expect(cells().filter((c) => c.getAttribute('tabindex') === '0')).toEqual([cells()[8]]);
      key(cells()[8], 'Home');
      expect(document.activeElement).toBe(cells()[0]);
      key(cells()[0], 'ArrowLeft');
      expect(document.activeElement).toBe(cells()[0]);
      key(cells()[0], 'End');
      expect(document.activeElement).toBe(cells()[9]);
      expect(key(cells()[9], 'a').defaultPrevented).toBe(false);
    });

    it('focus shows the run\'s name in the caption (hidden from screen readers); Escape hides it; blur removes it', () => {
      render({ segments: RUNS, stateLabels: GERMAN });
      expect(caption()).toBeNull();
      cells()[8].focus();
      fixture.detectChanges();
      expect(caption()?.textContent).toBe('09.10., 06:00, fehlgeschlagen');
      expect(caption()?.getAttribute('aria-hidden')).toBe('true');
      expect(key(cells()[8], 'Escape').defaultPrevented).toBe(true);
      expect(caption()).toBeNull();
      key(cells()[8], 'ArrowRight');
      expect(caption()?.textContent).toBe('10.10., 06:00, geladen');
      cells()[9].blur();
      fixture.detectChanges();
      expect(caption()).toBeNull();
    });

    it('pointer hover shows the hovered run, then falls back to the focused one', () => {
      render({ segments: RUNS, stateLabels: GERMAN });
      cells()[9].focus();
      cells()[2].dispatchEvent(new Event('pointerenter'));
      fixture.detectChanges();
      expect(caption()?.textContent).toBe('03.10., 06:00, geladen');
      cells()[2].dispatchEvent(new Event('pointerleave'));
      fixture.detectChanges();
      expect(caption()?.textContent).toBe('10.10., 06:00, geladen');
    });

    it('a click focuses the run and makes it the Tab stop', () => {
      render({ segments: RUNS });
      cells()[3].focus(); // what a click on a tabindex=-1 cell does
      fixture.detectChanges();
      expect(cells()[3].getAttribute('tabindex')).toBe('0');
      expect(cells()[9].getAttribute('tabindex')).toBe('-1');
    });

    it('axe: grid > row > gridcell, every cell named', async () => {
      const restore = installFakeCanvas();
      try {
        render({ segments: RUNS, ariaLabel: 'Letzte 10 Ladeläufe', stateLabels: GERMAN });
        expect(violations(await audit(host()))).toEqual([]);
      } finally {
        restore();
      }
    });
  });

  describe('AC-4, AC-5: styles', () => {
    const css = compile(resolve(__dirname, 'state-strip.component.scss')).css;

    it('the dates are as wide as the bars, so the last one stands under the last bar (4.0)', () => {
      render({ segments: RUNS, ariaLabel: 'Last 10 load runs', startLabel: '01.10.', endLabel: '10.10.' });
      const ends = host().querySelector<HTMLElement>('.lc-state-strip__ends');
      expect(ends?.style.getPropertyValue('--_count')).toBe('10');
      const body = css.match(/\n\.lc-state-strip__ends \{([^}]*)\}/)?.[1] ?? '';
      expect(body).toContain('inline-size: fit-content;');
      expect(body).toContain('min-inline-size: min(100%, var(--_count, 1) * (var(--lc-state-strip-segment-max-width, 1.5rem) + 2px) - 2px);');
    });

    it('hooks with their defaults; cells share the width up to the cap and never overflow', () => {
      expect(css).toMatch(/\n\.lc-state-strip__row \{\s*position: relative;\s*display: flex;\s*gap: 2px;\s*block-size: var\(--lc-state-strip-height, 2rem\);\s*\}/);
      expect(css).toMatch(
        /\n\.lc-state-strip__cell \{\s*position: relative;\s*flex: 1 1 0;\s*min-inline-size: 0;\s*max-inline-size: var\(--lc-state-strip-segment-max-width, 1\.5rem\);\s*border-radius: var\(--lc-radius-mark\);\s*\}/,
      );
      expect(css).toMatch(/\n\.lc-state-strip__cell:focus-visible \{\s*outline: 2px solid var\(--lc-focus\);\s*outline-offset: -2px;\s*\}/);
    });

    it('each state has its own height on the common baseline and an ink of its tone (4.0)', () => {
      const geometry = (state: string) => {
        const body = css.match(new RegExp(`\\n\\.lc-state-strip__mark--${state} \\{([^}]*)\\}`))?.[1] ?? '';
        return { height: body.match(/height: ([^;]+);/)?.[1], ink: body.match(/background-color: ([^;]+);/)?.[1] };
      };
      const heights = ['success', 'warning', 'danger', 'neutral'].map((s) => geometry(s).height);
      expect(new Set(heights).size).toBe(4);
      expect(css).toMatch(/\n\.lc-state-strip__mark \{\s*position: absolute;\s*inset-inline: 0;\s*inset-block-end: 0;/);
      expect(geometry('success').ink).toBe('var(--lc-signal-success)');
      expect(geometry('danger').ink).toBe('var(--lc-signal-danger)');
      expect(geometry('warning').ink).toBe('var(--lc-signal-warning)');
      expect(geometry('neutral').ink).toBe('var(--lc-field-line)');
    });

    it('forced colours: marks in CanvasText (neutral GrayText), the ring in Highlight; no motion anywhere', () => {
      const forced = css.match(/@media \(forced-colors: active\) \{([\s\S]*)\}\s*$/)?.[1] ?? '';
      expect(forced).toMatch(/\.lc-state-strip__mark \{\s*forced-color-adjust: none;\s*background-color: CanvasText;\s*\}/);
      expect(forced).toMatch(/\.lc-state-strip__mark--neutral \{\s*background-color: GrayText;\s*\}/);
      expect(forced).toMatch(/\.lc-state-strip__cell:focus-visible \{\s*outline-color: Highlight;\s*\}/);
      expect(css).not.toMatch(/transition|animation/);
    });

    it('the caption: tooltip look below the strip, at most as wide as it, wrapping', () => {
      const body = css.match(/\n\.lc-state-strip__caption \{([^}]*)\}/)?.[1] ?? '';
      expect(body).toMatch(/top: calc\(100% \+ 4px\);/);
      expect(body).toMatch(/max-inline-size: 100%;/);
      expect(body).toMatch(/background-color: var\(--lc-ink\);/);
      expect(body).toMatch(/\scolor: var\(--lc-surface\);/);
      expect(body).toMatch(/overflow-wrap: break-word;/);
      expect(body).toMatch(/pointer-events: none;/);
    });
  });
});
