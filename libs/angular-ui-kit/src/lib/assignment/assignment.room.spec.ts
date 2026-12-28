import { TestBed } from '@angular/core/testing';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { AssignmentComponent } from './assignment.component';

/**
 * Who gets the room in lc-assignment (since 4.2): at enlarged text the item and not the icons
 * beside it, beside a longer group nobody, at the start of a line the text of "Show all", and
 * for the action of a slot one column over all groups.
 * jsdom has no layout, so the rules are read from the compiled CSS.
 */
const FILE = 'assignment/assignment.component.scss';
const BELOW_1024 = /^@media \(max-width: 1023\.98px\)$/;
const NARROW = /^@container lc-assignment \(width < 36rem\)$/;
const SPLIT = /^@container lc-assignment \(width >= 60rem\)$/;
const px = (value: string): number => {
  expect(value).toMatch(/^-?\d+px$/);
  return parseInt(value, 10);
};

// `contain-intrinsic-inline-size` is the wished and the least width of its box. On the host it
// widened the page by 612 px, with two assignments in cards in equal columns at 768 px.
describe('AssignmentComponent, its own width', () => {
  const host = valuesOf(FILE, ':host');

  it('has 0 as its least width: the container is a frame in a column that may shrink', () => {
    expect(host).toMatchObject({ display: 'grid', 'grid-template-columns': 'minmax(0, 1fr)', 'min-inline-size': '0' });
    expect(Object.keys(host).filter((name) => name.startsWith('contain'))).toEqual([]);
  });

  it('asks for 40rem in a place without a width', () => {
    expect(valuesOf(FILE, '.lc-assignment-frame')).toEqual({
      container: 'lc-assignment/inline-size',
      'contain-intrinsic-inline-size': 'min(40rem, 100vw - 2rem)',
    });
  });

  it('the frame is around the whole component', () => {
    const fixture = TestBed.createComponent(AssignmentComponent);
    fixture.detectChanges();
    const parts = [...(fixture.nativeElement as HTMLElement).children];
    expect(parts.map((part) => part.className)).toEqual(['lc-assignment-frame']);
    expect([...parts[0].children].map((part) => part.classList[0])).toEqual(['lc-assignment']);
  });
});

describe('AssignmentComponent, × and chevron at enlarged text', () => {
  const PLACE = ':host ::ng-deep .lc-assignment__drop .lc-assignment__select';
  const part = (selector: string) => valuesOf(FILE, `${PLACE} ${selector}`);
  const icons = part('.lc-select__icons');
  const clear = part('.lc-select .lc-select__clear');
  const chevron = part('.lc-select__chevron');

  it('are as large as at 100 %: in px, or 87 px stay for the text on a phone of 360 px with 200 % text', () => {
    expect(icons).toEqual({ 'inset-inline-end': '12px', gap: '4px' });
    expect(clear).toEqual({ width: '24px', height: '24px', margin: '-2px', 'margin-inline-end': 'var(--_clear-end)', padding: '2px' });
    expect(part('.lc-select .lc-select__clear svg')).toEqual({ width: '16px', height: '16px' });
    expect(chevron).toEqual({ width: '20px', height: '20px' });
  });

  // From the end of the place: the line of the field, the inset, the chevron, the gap, the × with
  // its margin and, where it takes taps on 44 × 44 px, the 10 px that its area reaches past it.
  it.each([
    ['from 1024 px', valuesOf(FILE, '.lc-assignment'), 0],
    ['lg', valuesOf(FILE, '.lc-assignment--lg'), 10],
    ['below 1024 px', valuesOf(FILE, '.lc-assignment', BELOW_1024), 10],
  ])('the text ends before them: %s', (_name, values, area) => {
    const taken = px(icons['inset-inline-end']) + px(chevron['width']) + px(icons['gap']) + px(values['--_clear-end']) + px(clear['width']) + area;
    expect(px(values['--_icons'])).toBeGreaterThanOrEqual(taken);
    expect(px(values['--_icons'])).toBeLessThanOrEqual(taken + 6);
  });

  it('an empty place keeps the room of the chevron alone', () => {
    const taken = px(icons['inset-inline-end']) + px(chevron['width']);
    expect(px(valuesOf(FILE, '.lc-assignment')['--_chevron'])).toBeGreaterThanOrEqual(taken);
  });
});

describe('AssignmentComponent, two groups of different length', () => {
  it('a slot keeps its own height: the rest of the shorter group stays empty', () => {
    expect(valuesOf(FILE, '.lc-assignment__slots')['align-content']).toBe('start');
    expect(rulesOf(FILE).filter((rule) => rule.selectors.includes('.lc-assignment__slots') && rule.at && rule.body['align-content'])).toEqual([]);
  });

  it('groups below each other leave no gap between them; beside each other they are as high as the longer one, so the line runs through', () => {
    expect(valuesOf(FILE, '.lc-assignment__groups')['align-content']).toBe('start');
    expect(valuesOf(FILE, '.lc-assignment__groups--split', SPLIT)['align-content']).toBe('stretch');
  });
});

describe('AssignmentComponent, "Show all" in a line of its own', () => {
  const head = valuesOf(FILE, '.lc-assignment__head');

  it('starts its text where the heading starts: every line starts earlier by the side of the button, the other parts go back by it', () => {
    expect(head['margin-inline-start']).toBe('calc(-1 * var(--_side))');
    expect(valuesOf(FILE, '.lc-assignment__head > .lc-assignment__title')['margin-inline-start']).toBe('var(--_side)');
    expect(valuesOf(FILE, '.lc-assignment__search-field')['margin-inline-start']).toBe('var(--_side)');
    expect(valuesOf(FILE, '.lc-assignment__toggle')).toEqual({ flex: 'none', 'margin-inline-end': '-10px' });
  });

  // The side of a small button: its padding and its line. Its sheet says the same.
  it('the side is the one of the button, and never more than the padding of the card', () => {
    expect(head['--_side']).toBe('min(var(--_pad), calc(var(--lc-control-height-sm) * 0.38 + 1px))');
    expect(valuesOf('button/button.component.scss', '.btn-sm')['padding']).toMatch(/calc\(var\(--lc-control-height-sm\) \* 0\.38\)$/);
    expect(valuesOf('button/button.component.scss', '.btn')['border']).toMatch(/^1px /);
  });

  it('the search is as wide as before, and takes no more of its line', () => {
    expect(valuesOf(FILE, '.lc-assignment__search-field')).toMatchObject({ flex: '999 1 calc(16rem - var(--_side))', 'max-inline-size': '16rem' });
    expect(valuesOf(FILE, '.lc-assignment__search-field', NARROW)).toEqual({ order: '1', 'flex-basis': '100%', 'max-inline-size': 'none' });
  });

  it('its focus ring is inside, because the box ends at the edge of the card and the card clips', () => {
    expect(valuesOf(FILE, ':host ::ng-deep .lc-assignment__toggle button:focus-visible')).toEqual({ 'outline-offset': '-2px' });
  });
});

describe('AssignmentComponent, the action of a slot', () => {
  const WIDE = /^@container lc-assignment \(width >= 36rem\)$/;
  const GROUPS = '.lc-assignment__groups--action';

  // Until 4.1 every group had a column of its own: 276 and 296.7 px for the fields of two groups at 1024 px.
  it('has one column for all groups from 36rem on, which the widest action sets', () => {
    expect(valuesOf(FILE, GROUPS, WIDE)['grid-template-columns']).toBe('minmax(0, 1fr) minmax(0, 2fr) auto');
    expect(valuesOf(FILE, `${GROUPS} > .lc-assignment__group`, WIDE)).toEqual({ display: 'grid', 'grid-column': '1/-1', 'grid-template': 'auto 1fr/subgrid' });
    expect(valuesOf(FILE, `${GROUPS} .lc-assignment__slots`, WIDE)).toEqual({ 'grid-area': '2/1/auto/-1', 'grid-template-columns': 'subgrid' });
    expect(valuesOf(FILE, '.lc-assignment__slots--action', WIDE)).toEqual({});
  });

  it('has the same column in both halves', () => {
    const split = '.lc-assignment__groups--split.lc-assignment__groups--action';
    expect(valuesOf(FILE, split, SPLIT)['grid-template-columns']).toBe('repeat(2, minmax(0, 1fr) minmax(0, 2fr) auto)');
    expect(valuesOf(FILE, `${split} > .lc-assignment__group`, SPLIT)['grid-column']).toBe('auto/span 3');
  });

  // At 360 px a field had 250 px beside an action, 302 px without.
  it('stands in the line of the label below 36rem, and the field takes the full width', () => {
    const narrow = (part: string) => valuesOf(FILE, `.lc-assignment__slots--action ${part}`, NARROW);
    expect(valuesOf(FILE, '.lc-assignment__slots--action')).toEqual({});
    expect(narrow('> .lc-assignment__slot')).toMatchObject({ display: 'flex', 'flex-wrap': 'wrap' });
    expect(narrow('.lc-assignment__drop')).toEqual({ order: '2', flex: '1 0 100%' });
    expect(narrow('.lc-assignment__action')['order']).toBe('1');
    expect(narrow('.lc-assignment__action:empty')).toEqual({ display: 'none' });
  });
});

// At 360 px with 200 % text the heading and the hint take 230 to 350 px of a pool of 360 px.
describe('AssignmentComponent, the pool at enlarged text below 36rem', () => {
  const ENLARGED = /style\(--_lc-text-enlarged: 1px\)\s+@container lc-assignment \(width < 36rem\)$/;
  const MOUSE = /style\(--_lc-text-enlarged: 1px\).*@media not \(pointer: coarse\)$/;
  const TOUCH = /style\(--_lc-text-enlarged: 1px\).*@media \(pointer: coarse\)$/;
  const pool = '.lc-assignment .lc-assignment__pool';
  const list = '.lc-assignment__items';

  it('lies in the page like the slots, as high as its parts', () => {
    expect(valuesOf(FILE, pool, ENLARGED)).toEqual({ position: 'static', 'max-block-size': 'none' });
  });

  it('limits its list only, which scrolls inside for the mouse; a row for a finger is as high as its tiles', () => {
    expect(valuesOf(FILE, list, ENLARGED)).toEqual({ flex: 'none' });
    expect(valuesOf(FILE, list, MOUSE)).toEqual({ 'max-block-size': 'max(var(--_pool-max), 12rem)' });
  });

  // Half the line left 87 px for a name at 360 px.
  it('gives a tile the whole line, and 85 % of it for a finger, so the start of the next one shows', () => {
    expect(valuesOf(FILE, '.lc-assignment__entry', ENLARGED)).toEqual({ 'max-inline-size': '100%' });
    expect(valuesOf(FILE, '.lc-assignment__entry', TOUCH)).toEqual({ 'max-inline-size': '85%' });
    expect(valuesOf(FILE, '.lc-assignment__entry', NARROW)).toEqual({ 'max-inline-size': 'calc(50% - 4px)' });
  });

  // 4.3: at 320 px a tile of 76 px stood beside one of 148 px. The entries stretch, their tiles follow.
  it('makes the tiles of a row for a finger equally high', () => {
    expect(valuesOf(FILE, '.lc-assignment__item', TOUCH)).toEqual({ 'block-size': '100%' });
    expect(rulesOf(FILE).filter((rule) => rule.selectors.includes('.lc-assignment__item') && rule.body['block-size'])).toHaveLength(1);
    expect(valuesOf(FILE, list)['align-items']).toBeUndefined();
  });

  it('covers nothing, so a control that takes the focus keeps no room for it', () => {
    expect(valuesOf(FILE, '.lc-assignment', ENLARGED)).toEqual({ '--_lc-assignment-pool': '0px' });
  });

  // Both have two classes, so the later one counts.
  it('comes after the rule that makes it sticky', () => {
    const at = (selector: string, value: string) => rulesOf(FILE).findIndex((rule) => rule.selectors.includes(selector) && rule.body['position'] === value);
    expect(at('.lc-assignment--sticky .lc-assignment__pool', 'sticky')).toBeGreaterThan(-1);
    expect(at(pool, 'static')).toBeGreaterThan(at('.lc-assignment--sticky .lc-assignment__pool', 'sticky'));
  });
});

// Under a heading of two lines the pool of 224 px was 17 px too low at 360 px: the row of tiles reached 4 px over the slots.
describe('AssignmentComponent, the pool on a phone at normal text (4.3)', () => {
  const SWIPED = /^@container lc-assignment \(width < 36rem\) @media \(pointer: coarse\)$/;
  const pool = '.lc-assignment .lc-assignment__pool';

  it('is as high as what it holds, where its items are one row that keeps its height', () => {
    expect(valuesOf(FILE, pool, SWIPED)).toEqual({ 'max-block-size': 'none' });
    expect(valuesOf(FILE, '.lc-assignment__items', SWIPED)).toMatchObject({ 'flex-wrap': 'nowrap', 'flex-shrink': '0', overflow: 'auto hidden' });
  });

  it('comes after the limit of a pool that sticks, which has the same weight', () => {
    const at = (selector: string, value: string) => rulesOf(FILE).findIndex((rule) => rule.selectors.includes(selector) && rule.body['max-block-size'] === value);
    expect(at('.lc-assignment--sticky .lc-assignment__pool', 'var(--_pool-max)')).toBeGreaterThan(-1);
    expect(at(pool, 'none')).toBeGreaterThan(at('.lc-assignment--sticky .lc-assignment__pool', 'var(--_pool-max)'));
  });
});

describe('AssignmentComponent, the search of the pool in a narrow place (4.3)', () => {
  it('a placeholder that is too long ends in "…"; a typed text keeps the way of a text field', () => {
    expect(valuesOf(FILE, '.lc-assignment__search:placeholder-shown')).toEqual({ 'text-overflow': 'ellipsis' });
    expect(valuesOf(FILE, '.lc-assignment__search')).not.toHaveProperty('text-overflow');
  });
});
