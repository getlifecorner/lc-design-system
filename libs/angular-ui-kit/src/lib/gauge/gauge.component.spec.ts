import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { GaugeComponent } from './gauge.component';

describe('GaugeComponent', () => {
  let fixture: ComponentFixture<GaugeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GaugeComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(GaugeComponent);
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render track arc', () => {
    fixture.detectChanges();
    const track = fixture.nativeElement.querySelector('.lc-gauge__track');
    expect(track).toBeTruthy();
  });

  it('should render value arc when value > 0', () => {
    fixture.componentRef.setInput('value', 50);
    fixture.detectChanges();
    const arc = fixture.nativeElement.querySelector('.lc-gauge__value-arc');
    expect(arc).toBeTruthy();
  });

  it('should not render value arc when value is 0', () => {
    fixture.componentRef.setInput('value', 0);
    fixture.detectChanges();
    const arc = fixture.nativeElement.querySelector('.lc-gauge__value-arc');
    expect(arc).toBeFalsy();
  });

  it('should display value text', () => {
    fixture.componentRef.setInput('value', 75);
    fixture.detectChanges();
    const text = fixture.nativeElement.querySelector('.lc-gauge__value-text');
    expect(text.textContent).toContain('75%');
  });

  it('should display label', () => {
    fixture.componentRef.setInput('label', 'CPU');
    fixture.detectChanges();
    const label = fixture.nativeElement.querySelector('.lc-gauge__label');
    expect(label.textContent).toContain('CPU');
  });

  it('should clamp value to max', () => {
    fixture.componentRef.setInput('value', 150);
    fixture.componentRef.setInput('max', 100);
    fixture.detectChanges();
    const text = fixture.nativeElement.querySelector('.lc-gauge__value-text');
    expect(text.textContent).toContain('150%');
  });

  it('should use custom suffix', () => {
    fixture.componentRef.setInput('value', 37);
    fixture.componentRef.setInput('suffix', '°C');
    fixture.detectChanges();
    const text = fixture.nativeElement.querySelector('.lc-gauge__value-text');
    expect(text.textContent).toContain('37°C');
  });

  describe('accessibility, formatting and edge cases', () => {
    it('announces the value and max, prefixed by the label', () => {
      fixture.componentRef.setInput('value', 72);
      fixture.componentRef.setInput('label', 'CPU');
      fixture.detectChanges();
      const svg = fixture.nativeElement.querySelector('svg');
      expect(svg.getAttribute('aria-label')).toBe('CPU: 72% of 100%');
      expect(svg.querySelector('title').textContent).toBe('CPU: 72% of 100%');
    });

    it('falls back to "Gauge" without a label and honours ariaLabel', () => {
      fixture.componentRef.setInput('value', 37);
      fixture.componentRef.setInput('max', 50);
      fixture.componentRef.setInput('suffix', '°C');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('svg').getAttribute('aria-label')).toBe('Gauge: 37°C of 50°C');
      fixture.componentRef.setInput('ariaLabel', 'Room temperature');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('svg').getAttribute('aria-label')).toBe('Room temperature');
    });

    it('lets formatValue replace the default value formatting', () => {
      fixture.componentRef.setInput('value', 0.756);
      fixture.componentRef.setInput('max', 1);
      fixture.componentRef.setInput('formatValue', (v: number) => `${(v * 100).toFixed(1)} %`);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.lc-gauge__value-text').textContent.trim()).toBe('75.6 %');
      expect(fixture.nativeElement.querySelector('svg').getAttribute('aria-label')).toBe('Gauge: 75.6 % of 100.0 %');
    });

    it('does not render NaN for non-finite value or max', () => {
      fixture.componentRef.setInput('value', NaN);
      fixture.componentRef.setInput('max', 0);
      fixture.detectChanges();
      const svg = fixture.nativeElement.querySelector('svg');
      expect(svg.innerHTML).not.toMatch(/NaN|Infinity/);
      expect(fixture.nativeElement.querySelector('.lc-gauge__value-arc')).toBeFalsy();
    });
  });

  describe('the empty part and the scale (4.2)', () => {
    const el = (selector: string) => (fixture.nativeElement as HTMLElement).querySelector(selector) as Element;
    const set = (inputs: Record<string, unknown>) => {
      for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
      fixture.detectChanges();
    };

    it('has an edge from the end of the value to the end of the scale, under the track', () => {
      set({ value: 72 });
      const [edge, track, value] = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('path'));
      expect([edge, track, value].map((path) => path.getAttribute('class')?.split(' ')[0])).toEqual(['lc-gauge__edge', 'lc-gauge__track', 'lc-gauge__value-arc']);
      const end = value.getAttribute('d')?.split(' 0 0 1 ')[1];
      expect(edge.getAttribute('d')).toMatch(new RegExp(`^M${end} A`));
      expect(edge.getAttribute('d')?.split(' 0 0 1 ')[1]).toBe(track.getAttribute('d')?.split(' 0 0 1 ')[1]);
    });

    it('an empty gauge has it around the whole track, a full one has none', () => {
      set({ value: 0 });
      expect(el('.lc-gauge__edge').getAttribute('d')?.split(' A')[0]).toBe(el('.lc-gauge__track').getAttribute('d')?.split(' A')[0]);
      set({ value: 100 });
      expect(el('.lc-gauge__edge')).toBeNull();
    });

    it.each([['sm', 6], ['md', 8], ['lg', 12]])('%s: the track lies 1 px inside the edge, the value keeps its %i px', (size, width) => {
      set({ size, value: 40 });
      expect(['edge', 'track', 'value-arc'].map((part) => Number(el(`.lc-gauge__${part}`).getAttribute('stroke-width')))).toEqual([width, width - 2, width]);
    });

    it.each(['sm', 'md', 'lg'])('%s: the ends of the scale stand at the edges of the drawing', (size) => {
      set({ size, value: 40, showScale: true });
      const ends = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.lc-gauge__scale'));
      const width = (fixture.nativeElement as HTMLElement).querySelector('svg')?.getAttribute('viewBox')?.split(' ')[2];
      expect(ends.map((end) => [end.getAttribute('x'), end.getAttribute('text-anchor')])).toEqual([['0', 'start'], [width, 'end']]);
    });

    it('forced colours: the page, a grey edge and the highlight, because the strokes of an SVG stay', () => {
      const { css } = compile(resolve(__dirname, 'gauge.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] });
      const forced = css.slice(css.indexOf('@media (forced-colors: active)')).replace(/\s+/g, ' ');
      expect(forced).toContain('.lc-gauge__edge { stroke: GrayText; }');
      expect(forced).toContain('.lc-gauge__track { stroke: Canvas; }');
      expect(forced).toContain('.lc-gauge__value-arc { stroke: Highlight; }');
      expect(css).toMatch(/\.lc-gauge__edge \{\s*stroke: var\(--lc-field-line\);/);
    });
  });
});
