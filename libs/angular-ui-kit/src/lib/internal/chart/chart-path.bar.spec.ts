import { barPath, pathBox } from './chart-path';

describe('barPath and pathBox (4.0)', () => {
  it('rounds only the data end of a column and keeps its base square', () => {
    const up = barPath(10, 20, 30, 100, 4, 'up');
    expect(up).toBe('M10,120L10,24Q10,20 14,20L36,20Q40,20 40,24L40,120Z');
    expect(barPath(10, 20, 30, 100, 4, 'down')).toBe('M10,20L40,20L40,116Q40,120 36,120L14,120Q10,120 10,116Z');
  });

  it('rounds the right end of a bar going right and the left end going left', () => {
    expect(barPath(0, 0, 50, 10, 4, 'right')).toBe('M0,0L46,0Q50,0 50,4L50,6Q50,10 46,10L0,10Z');
    expect(barPath(0, 0, 50, 10, 4, 'left')).toBe('M50,0L4,0Q0,0 0,4L0,6Q0,10 4,10L50,10Z');
  });

  it('limits the radius to half the thickness and draws nothing without size', () => {
    expect(barPath(0, 0, 6, 100, 4, 'up')).toContain('Q0,0 3,0L3,0Q6,0 6,3');
    expect(barPath(0, 0, 0, 10, 4, 'up')).toBe('');
    expect(barPath(0, 0, 10, Number.NaN, 4, 'up')).toBe('');
  });

  it('reads the box of a bar path back, curves included', () => {
    const box = pathBox({ getAttribute: () => barPath(10, 20, 30, 100, 4, 'up') } as unknown as Element);
    expect(box).toEqual({ x: 10, y: 20, width: 30, height: 100 });
    expect(pathBox({ getAttribute: () => null } as unknown as Element).x).toBeNaN();
  });
});
