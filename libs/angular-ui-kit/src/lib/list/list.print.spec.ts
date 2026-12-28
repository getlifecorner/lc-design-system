import { valuesOf } from '../../testing/css-rules';

/** Without background graphics white initials on a member colour were not on the sheet: ink and a line in the colour are. */
describe('list: initials in a member colour on paper (4.3)', () => {
  const at = (selector: string) => valuesOf('list/list.component.scss', selector, /^@media print$/);

  it.each([1, 2, 3, 4, 5, 6])('member-%s: no ground, a line in its colour', (index) => {
    expect(at(`.lc-list__avatar--member-${index}`)).toEqual({ background: 'none', 'box-shadow': `inset 0 0 0 1px var(--lc-member-${index})` });
  });

  it('the initials are ink', () => {
    expect(at('.lc-list__avatar--member .lc-list__avatar-initials')).toEqual({ color: 'var(--lc-ink)' });
  });
});
