import { TestBed } from '@angular/core/testing';
import { join } from 'path';
import { compile } from 'sass';
import { TargetBarComponent } from './target-bar.component';

const css = '\n' + compile(join(__dirname, 'target-bar.component.scss')).css;

type Inputs = Partial<Record<'value' | 'forecast' | 'target' | 'max' | 'tone' | 'forecastTone' | 'size' | 'inline' | 'formatValue' | 'valueLabel' | 'forecastLabel' | 'targetLabel' | 'emptyMessage' | 'ariaLabel' | 'showTargetLabel', unknown>>;

function render(inputs: Inputs) {
  const fixture = TestBed.createComponent(TargetBarComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const one = (part: string) => host.querySelector(`.lc-target-bar__${part}`);
  const at = (part: string, ...names: string[]) => names.map((name) => one(part)?.getAttribute(name) ?? null);
  return { fixture, host, one, at, name: () => host.querySelector('[role="img"]')?.getAttribute('aria-label') };
}

describe('TargetBarComponent (3.65)', () => {
  it('draws value, forecast, target and the part past the target on one scale', () => {
    const { at, one } = render({ value: 60, forecast: 104, target: 100 });
    // Scale 0 to 104 × 1.05 = 109.2.
    expect(at('value', 'width')).toEqual(['54.9451%']);
    expect(at('tint', 'x', 'width')).toEqual(['54.9451%', '40.293%']);
    expect(at('stripes', 'x1', 'x2')).toEqual(['54.9451%', '95.2381%']);
    expect(at('cap', 'x', 'width')).toEqual(['95.2381%', '2']);
    expect(at('tick', 'x', 'width')).toEqual(['91.5751%', '2']);
    expect(at('foot', 'x', 'width')).toEqual(['91.5751%', '3.663%']);
    expect(one('beyond')).toBeNull();
  });

  it('is one image with a name, no tab stop and no inline style', () => {
    const { host, name } = render({ value: 60, forecast: 104, target: 100 });
    expect(name()).toBe('Actual 60, Forecast 104, Target 100');
    expect(host.querySelector('[tabindex], [style]')).toBeNull();
    expect(host.querySelector('[role="progressbar"]')).toBeNull();
    for (const drawing of Array.from(host.querySelectorAll('.lc-target-bar__track, .lc-target-bar__marks'))) {
      expect(drawing.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('builds the name with formatValue and the label inputs; ariaLabel wins', () => {
    const de = { valueLabel: 'Ist', forecastLabel: 'Prognose', targetLabel: 'Budget', formatValue: (value: number) => `${value} €` };
    expect(render({ value: 60, forecast: 104, target: 100, ...de }).name()).toBe('Ist 60 €, Prognose 104 €, Budget 100 €');
    expect(render({ value: 0.1 + 0.2 }).name()).toBe('Actual 0.3');
    expect(render({ value: 1, ariaLabel: 'Garden care' }).name()).toBe('Garden care');
  });

  it('a target alone draws only the tick; no target draws neither tick nor line', () => {
    const target = render({ target: 100 });
    expect(target.one('tick')).not.toBeNull();
    expect(target.name()).toBe('Target 100');
    const none = render({ value: 60, forecast: 104 });
    expect(none.one('tick')).toBeNull();
    expect(none.one('foot')).toBeNull();
  });

  it('forecast not above the value: the solid part only, both numbers in the name', () => {
    const { one, name } = render({ value: 60, forecast: 50, target: 80 });
    expect(one('forecast')).toBeNull();
    expect(name()).toBe('Actual 60, Forecast 50, Target 80');
  });

  it('a value past the target gets the line without a forecast too', () => {
    const { at } = render({ value: 90, target: 60, max: 100 });
    expect(at('foot', 'x', 'width')).toEqual(['60%', '30%']);
  });

  it('a value beyond max ends in the chevron, in the tone of the part that leaves the scale', () => {
    const { host, at, one } = render({ value: 60, forecast: 130, target: 100, max: 120, forecastTone: 'warning' });
    expect(host.querySelector('.lc-target-bar__beyond .lc-target-bar__tone--warning')).not.toBeNull();
    expect(at('tint', 'width')).toEqual(['50%']);
    expect(at('foot', 'width')).toEqual(['16.6667%']);
    expect(one('chevron')).not.toBeNull();
  });

  it('a target beyond max is a triangle at the end instead of a tick', () => {
    const { one } = render({ value: 60, target: 140, max: 120 });
    expect(one('target-beyond')).not.toBeNull();
    expect(one('tick')).toBeNull();
  });

  it('keeps the tick inside the box at both ends of the scale', () => {
    expect(render({ value: 60, target: 100, max: 100 }).one('tick--end')).not.toBeNull();
    expect(render({ value: 0, target: 0, max: 100 }).one('tick--start')).not.toBeNull();
    expect(css).toMatch(/\.lc-target-bar__tick--end \{\s*transform: translateX\(-2px\);/);
    expect(css).toMatch(/\.lc-target-bar__tick--start \{\s*transform: none;/);
  });

  it('all 0: an empty track with the tick at 0', () => {
    const { at, name } = render({ value: 0, forecast: 0, target: 0 });
    expect(at('value', 'width')).toEqual(['0%']);
    expect(at('tick', 'x')).toEqual(['0%']);
    expect(name()).toBe('Actual 0, Forecast 0, Target 0');
  });

  it('a negative value is drawn as 0 and stays in the name', () => {
    const { at, name } = render({ value: -5, target: 10 });
    expect(at('value', 'width')).toEqual(['0%']);
    expect(name()).toBe('Actual -5, Target 10');
  });

  it('NaN and Infinity count as missing; without any number the name is emptyMessage', () => {
    expect(render({ value: NaN, forecast: Infinity, target: 10 }).name()).toBe('Target 10');
    const empty = render({ value: NaN });
    expect(empty.name()).toBe('No data');
    expect(empty.at('value', 'width')).toEqual(['0%']);
    expect(render({ max: NaN, value: 10 }).at('value', 'width')).toEqual(['95.2381%']);
    expect(render({ emptyMessage: 'Keine Daten' }).name()).toBe('Keine Daten');
  });

  it('tones: the lighter part takes the tone of the solid one unless it has its own', () => {
    const { host, fixture } = render({ value: 1, forecast: 2, tone: 'success' });
    expect(host.querySelector('.lc-target-bar__forecast')?.classList).toContain('lc-target-bar__tone--success');
    fixture.componentRef.setInput('forecastTone', 'danger');
    fixture.detectChanges();
    expect(host.querySelector('.lc-target-bar__forecast')?.classList).toContain('lc-target-bar__tone--danger');
    expect(host.querySelector('.lc-target-bar__value')?.classList).toContain('lc-target-bar__tone--success');
  });

  // 4.2: the track alone stands at 1.2:1 on a card. The tint is opaque, so the edge ends at the forecast.
  it('the whole scale has the edge of the progress bar, and the parts cover it', () => {
    expect(css).toMatch(/\.lc-target-bar__track \{[^}]*box-shadow: inset 0 0 0 1px var\(--lc-field-line\);/);
    expect(css).toMatch(/\n\.lc-target-bar__tint \{\s*fill: color-mix\(in srgb, currentColor 30%, var\(--lc-track\)\);/);
    expect(css).not.toContain('fill-opacity');
  });

  it('sizes and inline are classes', () => {
    const { host } = render({ size: 'lg', inline: true });
    expect(host.classList).toContain('lc-target-bar--inline');
    expect(host.querySelector('.lc-target-bar')?.classList).toContain('lc-target-bar--lg');
    expect(css).toContain('width: var(--lc-target-bar-inline-width, 5rem);');
  });

  it('forced colours: a line around the track, Highlight parts, CanvasText marks; no motion', () => {
    expect(css).toMatch(/@media \(forced-colors: active\) \{\s*\.lc-target-bar__track \{\s*outline: 1px solid CanvasText;/);
    expect(css).toMatch(/\.lc-target-bar__tint \{\s*fill: color-mix\(in srgb, currentColor 30%, Canvas\);/);
    expect(css).toMatch(/\.lc-target-bar__tone--warning \{\s*color: Highlight;\s*fill: Highlight;/);
    expect(css).toMatch(/\.lc-target-bar__tick \{\s*fill: CanvasText;/);
    expect(css).not.toMatch(/transition|animation/);
  });
});

describe('TargetBarComponent target label (4.0)', () => {
  it('is off by default and writes name and value above the mark when on', () => {
    expect(render({ value: 60, target: 100 }).host.querySelector('.lc-target-bar__target-label')).toBeNull();
    const { host, one } = render({ value: 60, target: 100, showTargetLabel: true, targetLabel: 'Plan', formatValue: (v: number) => `${v} k` });
    const text = one('target-text');
    expect(text?.textContent?.replace(/\s+/g, ' ').trim()).toBe('Plan 100 k');
    expect(host.querySelector('.lc-target-bar__target-label')?.getAttribute('aria-hidden')).toBe('true');
    expect(host.querySelector('.lc-target-bar--labelled')).not.toBeNull();
  });

  it('centres the label on the mark and turns it to the inner side at both ends', () => {
    expect(render({ value: 50, target: 50, max: 100, showTargetLabel: true }).one('target-text')?.getAttribute('text-anchor')).toBe('middle');
    expect(render({ value: 5, target: 5, max: 100, showTargetLabel: true }).one('target-text')?.getAttribute('text-anchor')).toBe('start');
    expect(render({ value: 95, target: 95, max: 100, showTargetLabel: true }).one('target-text')?.getAttribute('text-anchor')).toBe('end');
  });

  it('keeps the label inside the drawing in its own row, and styles it with tokens only', () => {
    expect(css).toMatch(/\.lc-target-bar__target-text \{\s*font-size: var\(--lc-font-size-2xs\);\s*fill: var\(--lc-ink-2\);/);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});
