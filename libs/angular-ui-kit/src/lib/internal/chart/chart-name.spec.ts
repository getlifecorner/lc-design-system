import { chartNameStart, fillLabel, pointsText } from './chart-name';

describe('the start of a generated name', () => {
  it.each([
    ['Scatter plot', 'Area vs Hours', 'Scatter plot (Area vs Hours): '],
    ['Line chart', '', 'Line chart: '],
    ['', 'Area vs Hours', 'Area vs Hours: '],
    ['', '', ''],
  ])('word %j, detail %j', (word, detail, start) => {
    expect(chartNameStart(word, detail)).toBe(start);
  });
});

describe('fillLabel', () => {
  it('fills every mark, also one that comes twice', () => {
    expect(fillLabel('{min} to {max}, so {max}', { min: 1, max: 9 })).toBe('1 to 9, so 9');
  });

  it('keeps an amount with a dollar sign and a mark without a value', () => {
    expect(fillLabel('{value} of {max} {unit}', { value: '$1', max: '$&' })).toBe('$1 of $& {unit}');
  });
});

it('pointsText knows one and many', () => {
  expect([0, 1, 2].map(pointsText)).toEqual(['0 points', '1 point', '2 points']);
});
