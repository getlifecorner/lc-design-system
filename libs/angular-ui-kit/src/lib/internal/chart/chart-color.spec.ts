import { parseRgb, readableInk } from '@lifecorner/angular-ui-kit/internal/chart';

const luminance = (hex: string): number => {
  const [r, g, b] = parseRgb(hex)!.map((c) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string): number => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

describe('readableInk', () => {
  const LIGHT = '#f9fafb';
  const DARK = '#111827';

  it('is light on a dark colour and dark on a light one', () => {
    expect(readableInk('#1a6a79')).toBe(LIGHT);
    expect(readableInk('#000')).toBe(LIGHT);
    expect(readableInk('rgb(255, 204, 0)')).toBe(DARK);
    expect(readableInk('#ffffff')).toBe(DARK);
  });

  // Until 4.0 the ink changed at a luminance of 0.4, so white text stood on a
  // mid-tone with as little as 2.2:1.
  it.each(['#34d399', '#f59e0b', '#3a97cc', '#8597a1', '#d98a5b', '#7fa650', '#c08bd8'])(
    'reaches 4.5:1 on the mid-tone %s',
    (fill) => {
      expect(contrast(fill, readableInk(fill)!)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('is never the worse of the two inks', () => {
    for (let grey = 0; grey <= 255; grey += 5) {
      const fill = '#' + grey.toString(16).padStart(2, '0').repeat(3);
      const ink = readableInk(fill)!;
      const other = ink === LIGHT ? DARK : LIGHT;
      const reached = contrast(fill, ink);
      expect([fill, reached >= 4.5 || reached >= contrast(fill, other)]).toEqual([fill, true]);
    }
  });

  it('keeps light ink for an icon as long as it reaches 3:1', () => {
    expect(readableInk('#3a97cc')).toBe(DARK);
    expect(readableInk('#3a97cc', 3)).toBe(LIGHT);
    expect(contrast('#3a97cc', LIGHT)).toBeGreaterThanOrEqual(3);
  });

  it('is null for a token, which only the page can resolve', () => {
    expect(readableInk('var(--lc-area-1)')).toBeNull();
    expect(readableInk('teal')).toBeNull();
  });
});
