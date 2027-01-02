import { CHART_LABEL_GAP, CHART_TICK_FONT_PX, drawnWidth, estimateTextWidth, figuresWidth, labelStep, labelWidth, readSvgTextFontPx, shortenToWidth, SOFT_HYPHEN, thinTickLabels, tickBandEnd, tickBandStart, VALUE_PER_TICK_FONT, valueWidth } from './chart-text';

/** 3.63 (request 087, AC-10): the shared width estimate and the tick bands. */
describe('chart-text', () => {
  it('estimates with the 067 em table (unchanged values) at the given size', () => {
    expect(estimateTextWidth('Periodisierung', 11)).toBeCloseTo(75.64, 2);
    expect(estimateTextWidth(`Periodi${SOFT_HYPHEN}sierung`, 11)).toBeCloseTo(75.64, 2);
    expect(estimateTextWidth('é', 11)).toBeCloseTo(7.7, 5);
    expect(estimateTextWidth('中', 10)).toBe(10);
    expect(estimateTextWidth('', 10)).toBe(0);
  });

  it('counts U+00A0 and U+202F as a space and U+2212 as „+“', () => {
    expect(estimateTextWidth(String.fromCharCode(0xa0), 10)).toBeCloseTo(estimateTextWidth(' ', 10), 10);
    expect(estimateTextWidth(String.fromCharCode(0x202f), 10)).toBeCloseTo(estimateTextWidth(' ', 10), 10);
    expect(estimateTextWidth(String.fromCharCode(0x2212), 10)).toBeCloseTo(estimateTextWidth('+', 10), 10);
  });

  it('measures locale separators and units as rendered („1.250.000“, „3.000.000 Tokens“)', () => {
    expect(estimateTextWidth('1.250.000', 10)).toBeCloseTo(48.53, 2);
    expect(estimateTextWidth('3.000.000 Tokens', 10)).toBeCloseTo(88.09, 2);
  });

  describe('tickBandStart', () => {
    it('keeps the minimum for no ticks and empty strings', () => {
      expect(tickBandStart([], 40)).toBe(40);
      expect(tickBandStart(['', ' '], 40)).toBe(40);
    });

    it('keeps the minimum for narrow ticks („0“, „50“, „1.000“, „100%“)', () => {
      expect(tickBandStart(['0', '50', '1.000', '100%'], 40)).toBe(40);
      expect(tickBandStart(['60000'], 50)).toBe(50);
    });

    it('grows to ceil(1.04 × widest) + 6 for wide ticks (3, 8, 13, 16 characters)', () => {
      expect(tickBandStart(['0 M', '3 M'], 40)).toBe(40);
      expect(tickBandStart(['0,0 Mio.', '3,0 Mio.'], 40)).toBe(47);
      expect(tickBandStart(['0 Mio. Tokens', '3 Mio. Tokens'], 40)).toBe(76);
      expect(tickBandStart(['0 Tokens', '3.000.000 Tokens'], 40)).toBe(98);
      expect(tickBandStart(['1.250.000'], 40)).toBe(57);
    });

    it('scales with the font size (200 % text)', () => {
      expect(tickBandStart(['3.000.000 Tokens'], 40, 20)).toBe(Math.ceil(1.04 * 176.18) + 6);
    });
  });

  describe('tickBandEnd', () => {
    it('keeps the minimum without a label or for a narrow one', () => {
      expect(tickBandEnd(undefined, 10)).toBe(10);
      expect(tickBandEnd('', 10)).toBe(10);
      expect(tickBandEnd('100', 10)).toBe(10);
    });

    it('grows to half the label for a centred wide tick (also negative)', () => {
      expect(tickBandEnd('4.000.000 Tokens', 10)).toBe(Math.ceil((1.04 * estimateTextWidth('4.000.000 Tokens', 10)) / 2));
      expect(tickBandEnd(`${String.fromCharCode(0x2212)}4.000.000 Tokens`, 40)).toBe(50);
    });
  });

  /** 4.0: a label of one line in an SVG that has to stay inside its band. */
  describe('shortenToWidth', () => {
    it('keeps a text that fits, and an empty one', () => {
      expect(shortenToWidth('Dachgarten', 200, 11)).toBe('Dachgarten');
      expect(shortenToWidth('', 0, 11)).toBe('');
    });

    it('takes the longest start that fits with its ellipsis, without a space before it', () => {
      const short = shortenToWidth('Dachgarten Morgenbucht', 100, 11);
      expect(short).toMatch(/^Dachgarten M\w*…$/);
      expect(1.04 * estimateTextWidth(short, 11)).toBeLessThanOrEqual(100);
      expect(shortenToWidth('Dachgarten Morgenbucht', 1.04 * estimateTextWidth('Dachgarten …', 11), 11)).toBe('Dachgarten…');
    });

    it('leaves the ellipsis when nothing else fits, and cuts no surrogate pair', () => {
      expect(shortenToWidth('Dachgarten', 1, 11)).toBe('…');
      expect(shortenToWidth('🌱🌱🌱🌱', 30, 11)).toMatch(/^(🌱)*…$/u);
    });
  });

  /** 4.0: value ticks side by side under a horizontal chart. */
  describe('thinTickLabels', () => {
    const TICKS = [-4e6, -2e6, 0, 2e6, 4e6];
    const LABELS = ['−4.000.000 Tokens', '−2.000.000 Tokens', '0', '2.000.000 Tokens', '4.000.000 Tokens'];

    it('keeps every text that has room', () => {
      expect(thinTickLabels(LABELS, TICKS, 600, 11)).toEqual(LABELS);
      expect(thinTickLabels([], [], 0, 11)).toEqual([]);
      expect(thinTickLabels(['4.000.000 Tokens'], [4e6], 10, 11)).toEqual(['4.000.000 Tokens']);
    });

    it('keeps every second text, counted from zero, where they would touch', () => {
      expect(thinTickLabels(LABELS, TICKS, 268, 11)).toEqual([LABELS[0], '', '0', '', LABELS[4]]);
      // Zero is the second tick: it keeps its text.
      expect(thinTickLabels(LABELS.slice(1), TICKS.slice(1), 200, 11)).toEqual(['', '0', '', LABELS[4]]);
    });
  });

  /** 4.3.1: a value is drawn with figures of one width, so a 1 takes as much room as a 0. */
  describe('valueWidth', () => {
    /** The size to measure with at 100 % text, where a value is drawn at 13 px. */
    const PX = 10 * VALUE_PER_TICK_FONT;

    it('covers the drawn width, and no more than 6 % over it', () => {
      // Measured at 13 px, semibold; Chromium, WebKit and Firefox differ by 0.07 px at most.
      for (const [text, drawn] of Object.entries({ '1,110': 38.1, '11111': 42.4, '31000': 42.4, '77777': 42.4, '-1,240': 44.3, '11.111 €': 58.7 })) {
        expect([text, valueWidth(text, PX) >= drawn, valueWidth(text, PX) < 1.06 * drawn]).toEqual([text, true, true]);
      }
      // Ones between narrow figures: half a px short at each end, less than the gap of 1 px beside a value.
      expect(42.4 - valueWidth('17171', PX)).toBeLessThan(1);
      // The estimate of a text with proportional figures is far under it.
      expect(labelWidth('11111', PX)).toBeLessThan(34);
      expect(figuresWidth('11111', PX)).toBe(figuresWidth('00000', PX));
    });

    it('keeps the room of a text whose estimate is enough', () => {
      for (const text of ['480', '2,850', '40000', '54.000 €', '', ' 65 ']) expect(valueWidth(text, PX)).toBe(labelWidth(text, PX));
    });
  });

  /** 3.65 (request 090): thinning of crowded category labels. */
  describe('drawnWidth', () => {
    it('has no reserve that would count names as touching that stand apart (since 4.3.1)', () => {
      expect(drawnWidth('Greenhouse', 11) / labelWidth('Greenhouse', 11)).toBeCloseTo(1.01 / 1.04, 5);
      expect(drawnWidth(' Greenhouse ', 11)).toBe(drawnWidth('Greenhouse', 11));
      expect(drawnWidth('', 11)).toBe(0);
    });

    it('keeps the reserve under 11 px, where the font sets its letters wider', () => {
      expect(drawnWidth('Greenhouse', 9.6)).toBe(labelWidth('Greenhouse', 9.6));
      expect(drawnWidth('Greenhouse', 10 * 1.1)).toBeLessThan(labelWidth('Greenhouse', 10 * 1.1));
    });
  });

  describe('labelStep', () => {
    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    it('is 1 while all labels keep the gap, and for none or one', () => {
      expect(labelStep(MONTHS, 78, 11)).toBe(1);
      expect(labelStep([], 0, 11)).toBe(1);
      expect(labelStep(['A very long single label'], 10, 11)).toBe(1);
    });

    it('is the smallest step that keeps the gap', () => {
      expect(labelStep(MONTHS, 278 / 12, 11)).toBe(2);
      expect(labelStep(MONTHS, 238 / 12, 11)).toBe(2);
      expect(labelStep(MONTHS, 8, 11)).toBe(3);
      expect(labelStep(MONTHS, 7, 11)).toBe(4);
      const wide = estimateTextWidth('Mar', 11) * 1.04;
      expect(labelStep(['Mar', 'Mar'], wide + CHART_LABEL_GAP, 11)).toBe(1);
      expect(labelStep(['Mar', 'Mar'], wide + CHART_LABEL_GAP - 0.1, 11)).toBe(2);
    });

    it('grows with the font size and skips empty labels', () => {
      expect(labelStep(MONTHS, 278 / 12, 22)).toBeGreaterThan(2);
      expect(labelStep(['January', '', 'March', '', 'May'], 30, 11)).toBe(1);
      expect(labelStep(['January', ' ', 'March'], 10, 11)).toBe(3);
    });
  });

  it('reads the tick font size from a probe and falls back without one (jsdom)', () => {
    const host = document.createElement('div');
    expect(readSvgTextFontPx(host, 'x')).toBe(CHART_TICK_FONT_PX);
    host.innerHTML = '<svg _ngcontent-abc=""></svg>';
    expect(readSvgTextFontPx(host, 'x', 12)).toBe(12);
    expect(host.querySelectorAll('text').length).toBe(0);
  });
});
