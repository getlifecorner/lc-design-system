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

  // The count is set in `direction: ltr`, so its start is the left side: it stood 6 px outside the group.
  it('lays the count over the last face in a page from right to left, too', () => {
    expect(valuesOf(SHEET, '.avatar-group__overflow:dir(rtl)')).toEqual({ 'margin-inline': `0 calc(-1 * ${OVERLAP})` });
  });
});
