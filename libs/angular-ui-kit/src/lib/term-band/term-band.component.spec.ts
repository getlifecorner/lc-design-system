import { join } from 'path';
import { compile } from 'sass';
import { TestBed } from '@angular/core/testing';
import { TermBandComponent } from './term-band.component';
import { TermScaleComponent } from './term-scale.component';

const css = (name: string) => '\n' + compile(join(__dirname, name)).css;

/** 1 October 2026 to 31 March 2028: 548 days. */
const SCALE = { scaleStart: '2026-10-01', scaleEnd: '2028-03-31', today: '2026-11-17', locale: 'en-GB' };
const day = (iso: string) => (Date.parse(iso) - Date.parse('2026-10-01')) / 86_400_000;
const at = (iso: string, plus = 0) => ((day(iso) + plus) / 548) * 100;

function band(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(TermBandComponent);
  for (const [name, value] of Object.entries({ ...SCALE, ...inputs })) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const term = host.querySelector('.lc-term-band__term');
  const num = (el: Element | null, name: string) => (el ? parseFloat(el.getAttribute(name) ?? 'NaN') : null);
  return {
    fixture,
    host,
    x: num(term, 'x'),
    width: num(term, 'width'),
    today: num(host.querySelector('.lc-term-band__today'), 'x'),
    /** Where the arrow tips stand: `0`, `100%`. */
    tips: Array.from(host.querySelectorAll('.lc-term-band__tip')).map((tip) => tip.parentElement?.getAttribute('x')),
    markers: Array.from(host.querySelectorAll('.lc-term-band__plot .lc-term-band__marker')),
    name: () => host.querySelector('[role="img"]')?.getAttribute('aria-label'),
  };
}

function scale(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(TermScaleComponent);
  for (const [name, value] of Object.entries({ ...SCALE, ...inputs })) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const labels = Array.from(host.querySelectorAll('.lc-term-scale__label'));
  return {
    host,
    ticks: Array.from(host.querySelectorAll('.lc-term-scale__tick')).map((el) => parseFloat(el.getAttribute('x') ?? 'NaN')),
    /** `x` of the ticks left out in a tick step (0: 80 px, 1: 120, 2: 160, 3: 240, 4: 360). */
    off: (step: number) => Array.from(host.querySelectorAll(`.lc-term-scale__tick--off-${step}`)).map((el) => parseFloat(el.getAttribute('x') ?? 'NaN')),
    /** The labels that stand from the given step on (0: 120 px, 1: 160, 2: 240, 3: 360). */
    from: (step: number) => labels.filter((el) => Number(/--(\d)/.exec(el.getAttribute('class') ?? '')?.[1]) <= step).map((el) => el.textContent),
  };
}

describe('TermBandComponent (3.65)', () => {
  it('places the term from the start of its first to the end of its last day', () => {
    const { x, width, tips } = band({ start: '2027-01-01', end: '2027-12-31' });
    expect(x).toBeCloseTo(at('2027-01-01'), 3);
    expect(width).toBeCloseTo((365 / 548) * 100, 3);
    expect(tips).toEqual([]);
  });

  it('a term on the first and last day shown fills the plot', () => {
    const { x, width, tips } = band({ start: '2026-10-01', end: '2028-03-31' });
    expect([x, width, tips]).toEqual([0, 100, []]);
  });

  it('runs on at both ends: a tip there, and the bar to the edge', () => {
    const { x, width, tips } = band({ start: '2024-07-01', end: '2028-06-30' });
    expect([x, width, tips]).toEqual([0, 100, ['0', '100%']]);
  });

  it('no end date: open to the end of the scale', () => {
    const { tips, name } = band({ start: '2027-02-01', today: null });
    expect(tips).toEqual(['100%']);
    expect(name()).toBe('Term since 1 Feb 2027, no end date');
    expect(band({ start: '2020-01-01', today: null }).name()).toBe('Term since 1 Jan 2020, no end date, starts before the period shown');
    expect(band({ end: '2027-02-28', today: null }).name()).toBe('Term until 28 Feb 2027');
  });

  it('wholly outside: no bar, only the tip on that side, and the name says so', () => {
    const before = band({ start: '2025-02-01', end: '2026-08-31' });
    expect([before.x, before.tips]).toEqual([null, ['0']]);
    expect(before.name()).toBe('Term 1 Feb 2025 to 31 Aug 2026, before the period shown; today 17 Nov 2026, after the term');
    const after = band({ start: '2028-05-01', end: '2030-04-30' });
    expect([after.x, after.tips]).toEqual([null, ['100%']]);
    expect(after.name()).toBe('Term 1 May 2028 to 30 Apr 2030, after the period shown; today 17 Nov 2026, before the term');
  });

  it('markers and today stand at noon of their day, markers above the line for today', () => {
    const { today, markers, host } = band({ start: '2025-03-01', end: '2027-02-28', markers: [{ date: '2026-11-30', label: 'Notice by' }] });
    expect(today).toBeCloseTo(at('2026-11-17', 0.5), 3);
    expect(parseFloat(markers[0].parentElement?.getAttribute('x') ?? '')).toBeCloseTo(at('2026-11-30', 0.5), 3);
    const line = host.querySelector('.lc-term-band__today') as Element;
    expect(line.compareDocumentPosition(markers[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('marker shapes differ, tones are classes; the default is a warning diamond', () => {
    const markers = ['diamond', 'triangle', 'circle', 'square'].map((shape) => ({ date: '2027-01-14', label: shape, shape, tone: 'info' }));
    const { markers: drawn } = band({ markers: [{ date: '2027-01-14', label: 'Notice by' }, ...markers] });
    const paths = drawn.map((el) => el.getAttribute('d'));
    expect(paths[0]).toBe(paths[1]);
    expect(new Set(paths).size).toBe(4);
    expect(drawn[0].classList).toContain('lc-term-band__tone--warning');
    expect(drawn[1].classList).toContain('lc-term-band__tone--info');
  });

  it('a marker outside the period shown is only in the name', () => {
    const { markers, name } = band({ today: null, markers: [{ date: '2029-01-01', label: 'Review' }, { date: 'soon', label: 'Invalid' }] });
    expect(markers).toHaveLength(0);
    expect(name()).toBe('No term; Review 1 Jan 2029');
  });

  it('names term, markers and where today lies', () => {
    const inputs = { start: '2025-03-01', end: '2027-02-28', markers: [{ date: '2026-11-30', label: 'Notice by' }] };
    expect(band(inputs).name()).toBe('Term 1 Mar 2025 to 28 Feb 2027, starts before the period shown; Notice by 30 Nov 2026; today 17 Nov 2026, within the term');
    expect(band({ ...inputs, end: '2029-02-28', markers: [], today: null }).name()).toBe(
      'Term 1 Mar 2025 to 28 Feb 2029, starts before the period shown, runs on past the period shown'
    );
    expect(band({}).name()).toBe('No term; today 17 Nov 2026');
    expect(band({ ariaLabel: 'Lease' }).name()).toBe('Lease');
  });

  it('German texts and dates; missing keys stay English', () => {
    const labels = { range: 'Laufzeit {start} bis {end}', today: 'heute {date}, {place}', todayWithin: 'innerhalb der Laufzeit' };
    expect(band({ start: '2026-10-15', end: '2027-04-14', locale: 'de', labels }).name()).toBe(
      'Laufzeit 15. Okt. 2026 bis 14. Apr. 2027; heute 17. Nov. 2026, innerhalb der Laufzeit'
    );
    expect(band({ locale: 'de', labels, today: null }).name()).toBe('No term');
  });

  it('locale: the closest lang, else English; an invalid one falls back to English', () => {
    document.documentElement.lang = 'de';
    expect(band({ start: '2027-03-01', locale: '', today: null }).name()).toContain('1. März 2027');
    document.documentElement.removeAttribute('lang');
    expect(band({ start: '2027-03-01', locale: '', today: null }).name()).toContain('Mar 1, 2027');
    expect(band({ start: '2027-03-01', locale: '!', today: null }).name()).toContain('Mar 1, 2027');
  });

  it('today: the current day by default, null for none, outside the scale no line', () => {
    jest.useFakeTimers({ now: new Date(2027, 0, 5, 23, 30) });
    try {
      expect(band({ today: undefined }).today).toBeCloseTo(at('2027-01-05', 0.5), 3);
    } finally {
      jest.useRealTimers();
    }
    expect(band({ today: null }).today).toBeNull();
    expect(band({ today: '2030-01-01' }).today).toBeNull();
  });

  it('invalid scale or dates draw nothing and do not throw', () => {
    for (const inputs of [{ scaleEnd: '2020-01-01' }, { scaleStart: 'x' }, { start: '2027-06-01', end: '2027-01-01' }]) {
      const { host, x } = band(inputs);
      expect(x).toBeNull();
      expect(host.innerHTML).not.toMatch(/NaN|Infinity/);
    }
  });

  it('is one image without tab stop or inline style; the legend repeats the markers for the eye', () => {
    const { host } = band({ start: '2027-01-01', markers: [{ date: '2027-01-14', label: 'Notice by' }], showLegend: true });
    expect(host.querySelector('[tabindex], [style]')).toBeNull();
    expect(host.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    const legend = host.querySelector('.lc-term-band__legend');
    expect(legend?.getAttribute('aria-hidden')).toBe('true');
    expect(legend?.textContent?.trim()).toBe('Notice by 14 Jan 2027');
    expect(band({ showLegend: true }).host.querySelector('.lc-term-band__legend')).toBeNull();
  });

  it('is one line high, at least 16 px; markers and today are CanvasText in forced colours', () => {
    const styles = css('term-band.component.scss');
    expect(styles).toMatch(/\.lc-term-band \{[^}]*min-block-size: 16px;\s*block-size: 1lh;\s*padding-inline: 6px;/);
    expect(styles).toContain('min-inline-size: var(--lc-term-band-min-width, 5rem);');
    const marker = styles.lastIndexOf('.lc-term-band__marker {\n    fill: CanvasText;');
    expect(marker).toBeGreaterThan(styles.lastIndexOf('fill: Highlight;'));
    expect(styles).not.toMatch(/transition|animation/);
  });
});

describe('TermScaleComponent (3.65)', () => {
  it('draws the quarters of 18 months, January with the year', () => {
    const { ticks, from } = scale();
    ['2026-10-01', '2027-01-01', '2027-04-01', '2027-07-01', '2027-10-01', '2028-01-01'].forEach((iso, i) => expect(ticks[i]).toBeCloseTo(at(iso), 3));
    expect(ticks).toHaveLength(6);
    expect(from(3)).toEqual(['Q4', '2027', 'Q2', 'Q3', 'Q4', '2028']);
  });

  it('fewer labels in less room: years only below 160 px, every label from 240 px', () => {
    const { from } = scale();
    expect(from(0)).toEqual(['2027']);
    expect(from(1)).toEqual(['Q4', '2027', 'Q3', '2028']);
    expect(from(2)).toEqual(['Q4', '2027', 'Q2', 'Q3', 'Q4', '2028']);
  });

  it('leaves out a tick without its own label that would run through a shown label, per width step', () => {
    const { off, ticks } = scale();
    const [, , q2, q3, q4] = ticks;
    // At 80 px "2027" reaches past three quarters, from 120 to 240 px past one; from 240 px each tick has its label.
    expect([0, 1, 2, 3, 4].map(off)).toEqual([[q2, q3, q4], [q2], [q2], [], []]);
  });

  it('never leaves out a tick whose label is shown, in any step and scale', () => {
    for (const inputs of [{}, { scaleEnd: '2027-03-31' }, { scaleEnd: '2027-05-31', locale: 'de' }, { scaleStart: '2024-01-01', scaleEnd: '2030-12-31' }, { quarterLabel: '{n}. Quartal' }]) {
      const { host } = scale(inputs);
      host.querySelectorAll('.lc-term-scale__tick').forEach((tick) => {
        const own = /--(\d)/.exec(tick.nextElementSibling?.getAttribute('class') ?? '')?.[1];
        const offSteps = [...(tick.getAttribute('class') ?? '').matchAll(/--off-(\d)/g)].map((m) => Number(m[1]));
        // Label step n stands in tick step n + 1; the first label step in tick step 0 as well.
        const shownFrom = own === undefined ? Infinity : own === '0' ? 0 : Number(own) + 1;
        expect(offSteps.every((step) => step < shownFrom)).toBe(true);
      });
    }
  });

  it('up to 8 months: month names in the locale', () => {
    expect(scale({ scaleEnd: '2027-03-31' }).from(3)).toEqual(['Oct', 'Nov', 'Dec', '2027', 'Feb', 'Mar']);
    expect(scale({ scaleEnd: '2027-03-31', locale: 'de' }).from(3)).toEqual(['Okt', 'Nov', 'Dez', '2027', 'Feb', 'Mär']);
    expect(scale({ scaleEnd: '2027-05-31' }).ticks).toHaveLength(8);
    expect(scale({ scaleEnd: '2027-06-30' }).ticks).toHaveLength(3);
  });

  it('starts at the first full month; the quarter label is a text input', () => {
    const { ticks, from } = scale({ scaleStart: '2026-11-15', quarterLabel: '{n}. Quartal', scaleEnd: '2027-12-31' });
    expect(ticks).toHaveLength(4);
    expect(from(3)).toContain('4. Quartal');
  });

  it('is hidden from assistive technology and marks today under its labels', () => {
    const { host } = scale();
    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(parseFloat(host.querySelector('.lc-term-scale__today')?.getAttribute('x') ?? '')).toBeCloseTo(at('2026-11-17', 0.5), 3);
    expect(scale({ today: null }).host.querySelector('.lc-term-scale__today')).toBeNull();
  });

  it('invalid scale: nothing drawn', () => {
    expect(scale({ scaleEnd: 'x' }).ticks).toEqual([]);
  });

  it('the label steps are container queries at 160, 240 and 360 px, in rem', () => {
    const styles = css('term-scale.component.scss');
    expect(styles).toMatch(/container: lc-term-scale\s*\/\s*inline-size/);
    ['10rem', '15rem', '22.5rem'].forEach((width, i) =>
      expect(styles).toMatch(new RegExp(`@container lc-term-scale \\(min-width: ${width.replace('.', '\\.')}\\) \\{\\s*\\.lc-term-scale__label--${i + 1} \\{\\s*display: inline;`))
    );
    ['width < 7.5rem', '7.5rem <= width < 10rem', '10rem <= width < 15rem', '15rem <= width < 22.5rem', 'width >= 22.5rem'].forEach((query, step) =>
      expect(styles.replace(/\s+/g, ' ')).toContain(`@container lc-term-scale (${query}) { .lc-term-scale__tick--off-${step} { display: none; } }`)
    );
    expect(styles).toMatch(/text-transform: none;/);
  });
});
