import { TestBed } from '@angular/core/testing';
import { valuesOf } from '../../testing/css-rules';
import { ProgressRingComponent } from '../progress-ring/progress-ring.component';
import { ProgressBarComponent } from './progress-bar.component';

/**
 * The line on the edge of the empty track (since 4.1) of lc-progress-bar and
 * lc-progress-ring; its contrast stands in role-contrast.spec. jsdom loads no component
 * CSS, so the rules are read from the compiled sheets.
 */
describe('the edge of an empty track', () => {
  describe('lc-progress-bar', () => {
    const SHEET = 'progress-bar/progress-bar.component.scss';

    it('is a 1 px line inside the track, so nothing moves', () => {
      const track = valuesOf(SHEET, '.progress-bar__track');
      expect(track['box-shadow']).toBe('inset 0 0 0 1px var(--lc-field-line)');
      expect(Object.keys(track).filter((name) => /^(border|padding)(?!-radius)/.test(name))).toEqual([]);
    });

    it('is only the lower one of the 2 px of `xs`; the other sizes keep the whole line', () => {
      expect(valuesOf(SHEET, '.progress-bar--xs .progress-bar__track')['box-shadow']).toBe('inset 0 -1px 0 0 var(--lc-field-line)');
      for (const size of ['sm', 'md', 'lg']) expect(valuesOf(SHEET, `.progress-bar--${size} .progress-bar__track`)).not.toHaveProperty('box-shadow');
    });

    it('lies under the fill, which is the content of the track', () => {
      const fixture = TestBed.createComponent(ProgressBarComponent);
      fixture.detectChanges();
      const track = (fixture.nativeElement as HTMLElement).querySelector('.progress-bar__track');
      expect([...(track?.children ?? [])].map((child) => child.className)).toEqual(['progress-bar__fill']);
    });
  });

  describe('lc-progress-ring', () => {
    const SHEET = 'progress-ring/progress-ring.component.scss';
    const circles = (inputs: Record<string, unknown> = {}): SVGCircleElement[] => {
      const fixture = TestBed.createComponent(ProgressRingComponent);
      for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
      fixture.detectChanges();
      return [...(fixture.nativeElement as HTMLElement).querySelectorAll('circle')];
    };

    it('is a circle between the track and the arc of the value', () => {
      const order = ['lc-progress-ring__track', 'lc-progress-ring__edge', 'lc-progress-ring__value'];
      expect(circles().map((circle) => circle.getAttribute('class'))).toEqual(order);
      expect(circles({ indeterminate: true }).map((circle) => circle.getAttribute('class'))).toEqual(order);
    });

    it.each(['xs', 'sm', 'md', 'lg'])('ends where the track of size %s ends', (size) => {
      const [track, edge] = circles({ size });
      const outer = (circle: SVGCircleElement, width: number): number => Number(circle.getAttribute('r')) + width / 2;
      expect(outer(edge, 1)).toBe(outer(track, Number(track.getAttribute('stroke-width'))));
      expect([edge.getAttribute('cx'), edge.getAttribute('cy')]).toEqual([track.getAttribute('cx'), track.getAttribute('cy')]);
      expect(edge.getAttribute('fill')).toBe('none');
    });

    it('is 1 px in the field line; forced colours draw the track as a line, so it is gone there', () => {
      expect(valuesOf(SHEET, '.lc-progress-ring__edge')).toEqual({ stroke: 'var(--lc-field-line)', 'stroke-width': '1px' });
      expect(valuesOf(SHEET, '.lc-progress-ring__edge', /forced-colors/)).toEqual({ display: 'none' });
    });
  });
});
