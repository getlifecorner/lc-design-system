import { valuesOf } from '../../testing/css-rules';

/**
 * A group of avatars at 200 % text on a phone (since 4.2), measured in Chromium with a
 * root text of 32 px: six circles need 440 px of the 296 px a window of 360 px leaves.
 * jsdom has no layout, so the rules are pinned here.
 */
describe('avatar group with enlarged text', () => {
  const SHEET = 'avatar-group/avatar-group.component.scss';
  const ENLARGED = /style\(--_lc-text-enlarged: 1px\)/;
  const OVERLAP = 'var(--lc-avatar-group-overlap, var(--_overlap))';

  it('takes a second line instead of running past its place', () => {
    expect(valuesOf(SHEET, '.avatar-group', ENLARGED)).toMatchObject({ 'flex-wrap': 'wrap', 'row-gap': '0.25rem', 'max-inline-size': '100%' });
    expect(valuesOf(SHEET, '.avatar-group')['flex-wrap']).toBeUndefined();
  });

  it('starts every line at the edge of the group', () => {
    expect(valuesOf(SHEET, '.avatar-group', ENLARGED)['padding-inline-start']).toBe(OVERLAP);
    expect(valuesOf(SHEET, '.avatar-group > .avatar-group__item:first-child', ENLARGED)['margin-inline-start']).toBe(`calc(-1 * ${OVERLAP})`);
  });

  // The group shares the room with a text beside it, and a container that wraps needs the width
  // of one face only: five faces beside a long text stood in five lines.
  it('keeps two faces in a line beside a long text, and leaves the text 7rem', () => {
    expect(valuesOf(SHEET, ':host', ENLARGED)).toEqual({
      '--_all': 'calc(var(--_n) * var(--_face) - (var(--_n) - 1) * var(--_over) - var(--_inside, 0px) + 0.5px)',
      '--_two': 'calc(2 * var(--_face) - var(--_over) + 0.5px)',
      'min-inline-size': 'min(100%, var(--_all), max(var(--_two), 100% - 7rem))',
    });
    expect(valuesOf(SHEET, '.avatar-group', ENLARGED)['min-inline-size']).toBe('min(var(--_all), var(--_two))');
    expect(valuesOf(SHEET, ':host')).toEqual({});
  });

  it.each([
    ['xs', '1.5rem', '2 / 24'],
    ['xs-sm', '1.75rem', '3 / 28'],
    ['sm', '2rem', '4 / 32'],
    ['md', '2.5rem', '6 / 40'],
    ['lg', '3rem', '8 / 48'],
    ['lg-xl', '3.5rem', '10 / 56'],
    ['xl', '4rem', '12 / 64'],
  ])('knows the width of a face and its overlap on the host: %s', (size, box, share) => {
    const face = `var(--lc-avatar-size, ${box})`;
    expect(valuesOf(SHEET, `:host:has(> .avatar-group--${size})`, ENLARGED)).toEqual({
      '--_face': `calc(${face} + 4px)`,
      '--_over': `var(--lc-avatar-group-overlap, calc(${face} * ${share}))`,
    });
    // The overlap is the one the faces have, and a ring stands outside of the face.
    expect(valuesOf(SHEET, `.avatar-group--${size}`)['--_overlap']).toBe(`calc(${face} * ${share})`);
    expect(valuesOf(SHEET, `:host:has(> .avatar-group--${size}.avatar-group--ring)`, ENLARGED)).toEqual({ '--_face': face });
  });

  // Else a group with a count would be 4 px wider than its circles, and a text beside it start later.
  it('takes the border of the count off, which is inside its box', () => {
    expect(valuesOf(SHEET, ':host:has(> .avatar-group:not(.avatar-group--ring) > .avatar-group__overflow)', ENLARGED)).toEqual({ '--_inside': '4px' });
  });

  // The count is set in `direction: ltr`, so its start is the left side: it stood 6 px outside the group.
  it('lays the count over the last face in a page from right to left, too', () => {
    expect(valuesOf(SHEET, '.avatar-group__overflow:dir(rtl)')).toEqual({ 'margin-inline': `0 calc(-1 * ${OVERLAP})` });
  });
});
