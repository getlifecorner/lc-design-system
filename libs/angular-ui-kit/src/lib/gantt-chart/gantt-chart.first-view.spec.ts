import { ComponentFixture, TestBed } from '@angular/core/testing';
import { valuesOf } from '../../testing/css-rules';
import { GanttChartComponent, GanttTask } from './gantt-chart.component';

/**
 * Since 4.1: where the timeline stands when it first shows, and rows that grow with
 * enlarged text. jsdom has no layout, so the sizes are what the fake observer reports.
 */
const garden: GanttTask[] = [
  { id: '1', title: 'Traglast des Dachs prüfen lassen', start: '2026-11-02', end: '2026-11-04', progress: 100 },
  { id: '2', title: 'Beleuchtung auswählen', start: '2026-11-20', end: '2026-11-27', progress: 0 },
  { id: '3', title: 'Hochbeete bestellen', start: '2026-11-09', end: '2026-11-20', progress: 60 },
];

describe('GanttChartComponent (4.1)', () => {
  const originalObserver = globalThis.ResizeObserver;
  let fixture: ComponentFixture<GanttChartComponent>;
  /** What each watched element reports to. */
  let watched: Map<Element, (width: number) => void>;
  /** The width of the timeline's box in px; 0 while it is hidden. */
  let room: number;

  beforeEach(() => {
    watched = new Map();
    room = 178;
    const elements = watched;
    globalThis.ResizeObserver = class {
      private readonly own: Element[] = [];
      constructor(private readonly callback: ResizeObserverCallback) {}
      observe(element: Element) {
        this.own.push(element);
        elements.set(element, (width) => this.callback([{ contentRect: { width } } as ResizeObserverEntry], this as unknown as ResizeObserver));
      }
      unobserve() {
        // Nothing here stops watching a single element.
      }
      disconnect() {
        for (const element of this.own) elements.delete(element);
      }
    } as unknown as typeof ResizeObserver;
    jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => room);
  });

  afterEach(() => {
    globalThis.ResizeObserver = originalObserver;
    jest.restoreAllMocks();
  });

  const one = <T extends HTMLElement = HTMLElement>(selector: string) => (fixture.nativeElement as HTMLElement).querySelector(selector) as T;
  const all = (selector: string) => [...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(selector)];
  const timeline = () => one('.lc-gantt__timeline-wrapper');

  function render(inputs: Record<string, unknown>): void {
    fixture = TestBed.createComponent(GanttChartComponent);
    set({ tasks: garden, today: new Date(2026, 10, 17), ...inputs });
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    // The width measured after the first render makes a second one.
    fixture.detectChanges();
  }

  describe('initialView', () => {
    // 36 px per day from 31 October, two days before the first task.
    it('starts at the first day by default', () => {
      render({});
      expect(timeline().scrollLeft).toBe(0);
    });

    it('opens at the earliest unfinished task, wherever it stands in the list, with one day before it', () => {
      render({ initialView: 'unfinished' });
      expect(timeline().scrollLeft).toBe(8 * 36);
    });

    it('opens at today with one day before it, with and without the today marker', () => {
      render({ initialView: 'today' });
      expect(timeline().scrollLeft).toBe(16 * 36);
      render({ initialView: 'today', showToday: false });
      expect(timeline().scrollLeft).toBe(16 * 36);
    });

    it('counts in the columns that share a wide timeline', () => {
      room = 31 * 50;
      render({ initialView: 'unfinished' });
      expect(timeline().scrollLeft).toBe(8 * 50);
    });

    it('waits for tasks that load late', () => {
      render({ tasks: [], initialView: 'unfinished' });
      expect(timeline().scrollLeft).toBe(0);
      set({ tasks: garden });
      expect(timeline().scrollLeft).toBe(8 * 36);
    });

    it('waits for the width of a hidden timeline', () => {
      room = 0;
      render({ initialView: 'today' });
      expect(timeline().scrollLeft).toBe(0);
      room = 178;
      watched.get(timeline())?.(room);
      fixture.detectChanges();
      expect(timeline().scrollLeft).toBe(16 * 36);
    });

    it('is applied once: from then on the reader scrolls', () => {
      render({ initialView: 'unfinished' });
      timeline().scrollLeft = 500;
      set({ tasks: garden.slice(1), today: new Date(2026, 10, 20) });
      set({ initialView: 'today' });
      room = 900;
      watched.get(timeline())?.(room);
      fixture.detectChanges();
      expect(timeline().scrollLeft).toBe(500);
    });

    it('stays at the start with every task finished, and with a today before the first day', () => {
      render({ tasks: garden.map((task) => ({ ...task, progress: 100 })), initialView: 'unfinished' });
      expect(timeline().scrollLeft).toBe(0);
      render({ today: new Date(2026, 5, 1), initialView: 'today' });
      expect(timeline().scrollLeft).toBe(0);
    });

    it('asks for more than there is after the last day, so the browser stops at the end', () => {
      render({ today: new Date(2027, 5, 1), initialView: 'today' });
      expect(timeline().scrollLeft).toBeGreaterThan(parseFloat(one('.lc-gantt__grid').style.width));
    });

    it('leaves the focus where it is', () => {
      const button = document.body.appendChild(document.createElement('button'));
      button.focus();
      render({ initialView: 'today' });
      expect(document.activeElement).toBe(button);
      button.remove();
    });

    it('keeps the name of the month in view, as far from the edge as at the start of its month', () => {
      const sheet = 'gantt-chart/gantt-chart.component.scss';
      const inset = valuesOf(sheet, '.lc-gantt__month-cell')['padding-inline-start'];
      expect(valuesOf(sheet, '.lc-gantt__month-label')).toMatchObject({ position: 'sticky', 'inset-inline-start': inset });
      // A clipped cell would hold the name where it is.
      expect(valuesOf(sheet, '.lc-gantt__month-cell')['overflow']).toBeUndefined();
      expect(valuesOf(sheet, '.lc-gantt__month-row')['overflow']).toBeUndefined();
    });
  });

  describe('enlarged text', () => {
    const grouped = garden.map((task, i) => ({ ...task, group: i < 2 ? 'Vorbereitung' : 'Einkauf' }));
    const deps = [{ from: '1', to: '3' }];
    /** The hidden box whose width is the text size. */
    const probe = () => one('.lc-gantt').parentElement?.querySelector(':scope > span[aria-hidden="true"]') as Element;
    const grow = async (px: number) => {
      watched.get(probe())?.(px);
      // The size is reported in the next frame.
      await new Promise((resolve) => requestAnimationFrame(resolve));
      fixture.detectChanges();
      watched.get(one('.lc-gantt__label-text'))?.(0);
      fixture.detectChanges();
    };
    const heights = (selector: string) => all(selector).map((el) => parseFloat(el.style.height));
    const tops = (selector: string) => all(selector).map((el) => parseFloat(el.style.top));
    const arrows = () => all('.lc-gantt__dep-line').map((el) => (el.getAttribute('d') ?? '').match(/,([\d.]+)/g)?.map((y) => Number(y.slice(1))));
    let tallest: number;

    beforeEach(() => {
      tallest = 30;
      jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
        return this.matches('.lc-gantt__label-row:nth-of-type(4) .lc-gantt__label-text') ? 20 : tallest;
      });
    });

    it('draws the rows of 4.0 up to 124 % text', async () => {
      render({ tasks: grouped, dependencies: deps });
      for (const px of [10, 7.5, 12.4]) {
        await grow(px);
        expect(one('.lc-gantt').className).toBe('lc-gantt');
        expect(heights('.lc-gantt__label-row')).toEqual([42, 42, 42]);
        expect(heights('.lc-gantt__group-row')).toEqual([32, 32]);
        expect(heights('.lc-gantt__bar')).toEqual([26, 26, 26]);
        expect(tops('.lc-gantt__bar')).toEqual([40, 82, 156]);
        expect(heights('.lc-gantt__grid')).toEqual([190]);
      }
    });

    it('grows names, bars, bands, arrows and lines by the same number', async () => {
      render({ tasks: grouped, dependencies: deps });
      await grow(15);
      expect(one('.lc-gantt').className).toBe('lc-gantt lc-gantt--enlarged');
      expect(heights('.lc-gantt__label-row')).toEqual([63, 63, 63]);
      expect(heights('.lc-gantt__group-row')).toEqual([48, 48]);
      expect(heights('.lc-gantt__group-band')).toEqual([48, 48]);
      expect(tops('.lc-gantt__row-line')).toEqual([48, 111, 174, 222, 285]);
      expect(heights('.lc-gantt__bar')).toEqual([37, 37, 37]);
      expect(tops('.lc-gantt__bar')).toEqual([61, 124, 235]);
      expect(arrows()).toEqual([[79.5, 79.5, 253.5, 253.5]]);
      expect(heights('.lc-gantt__grid')).toEqual([285]);
      expect(heights('.lc-gantt__today')).toEqual([285]);
    });

    it('makes every row as tall as the tallest name and 8 px, and keeps the bar of the grown row in its middle', async () => {
      render({ dependencies: deps });
      tallest = 130;
      await grow(20);
      expect(heights('.lc-gantt__label-row')).toEqual([138, 138, 138]);
      // A row of 84 px has a bar of 50 px.
      expect(heights('.lc-gantt__bar')).toEqual([50, 50, 50]);
      expect(tops('.lc-gantt__bar')).toEqual([44, 182, 320]);
      expect(arrows()).toEqual([[69, 69, 345, 345]]);
    });

    it('cuts a name after two lines, and with enlarged text after six', () => {
      const lines = (selector: string) => valuesOf('gantt-chart/gantt-chart.component.scss', selector)['-webkit-line-clamp'];
      expect(lines('.lc-gantt__label-text')).toBe('2');
      expect(lines('.lc-gantt--enlarged .lc-gantt__label-text')).toBe('6');
    });

    it('breaks the word over the names as it breaks the names', () => {
      const sheet = 'gantt-chart/gantt-chart.component.scss';
      const { 'overflow-wrap': wrap, hyphens } = valuesOf(sheet, '.lc-gantt__label-text');
      expect(valuesOf(sheet, '.lc-gantt--enlarged .lc-gantt__labels-header')).toMatchObject({ 'overflow-wrap': wrap, hyphens });
      expect(valuesOf(sheet, '.lc-gantt__labels-header')['overflow-wrap']).toBeUndefined();
    });

    // 36 px per day from 31 October; today is the 17th, the 18th column.
    const header = () => all('.lc-gantt__day-cell').map((el) => ({ text: el.textContent?.trim(), left: parseFloat(el.style.left), width: parseFloat(el.style.width) }));

    it('gives the word for today the next days it needs, and only their numbers give way', async () => {
      render({});
      const before = header();
      expect(before.length).toBe(31);
      expect(before[17]).toEqual({ text: 'Today', left: 17 * 36, width: 36 });
      for (const [px, days] of [[12.5, 2], [20, 2], [25, 3]]) {
        await grow(px);
        const word = { text: 'Today', left: 17 * 36, width: days * 36 };
        expect(header()).toEqual([...before.slice(0, 17), word, ...before.slice(17 + days)]);
      }
    });

    it('keeps every number where the word fits, and without the today marker', async () => {
      room = 31 * 80;
      render({});
      await grow(20);
      expect(header().map((cell) => cell.width)).toEqual(Array(31).fill(80));
      expect(header()[18].text).toBe('18');
      room = 178;
      render({ showToday: false });
      await grow(20);
      expect(header().map((cell) => cell.text).slice(16, 19)).toEqual(['16', '17', '18']);
    });

    it('starts the word before its day at the end of the timeline', async () => {
      render({ today: new Date(2026, 10, 30) });
      await grow(20);
      expect(header().slice(-2)).toEqual([
        { text: '28', left: 28 * 36, width: 36 },
        { text: 'Today', left: 29 * 36, width: 72 },
      ]);
    });

    it('goes back with the text, and stops watching', async () => {
      render({});
      const before = one('.lc-gantt').outerHTML;
      tallest = 130;
      await grow(20);
      expect(watched.has(one('.lc-gantt__label-text'))).toBe(true);
      await grow(10);
      expect(one('.lc-gantt').outerHTML).toBe(before);
      expect(watched.has(one('.lc-gantt__label-text'))).toBe(false);
      fixture.destroy();
      expect(watched.size).toBe(0);
    });
  });
});
