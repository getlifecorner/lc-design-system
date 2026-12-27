import { rulesOf, valuesOf } from '../testing/css-rules';

/**
 * Words that ran out of their control at enlarged text (4.1): the options of a switch, the
 * names in a calendar and the texts of a tick box. jsdom lays nothing out, so the rules are
 * read from the compiled CSS. At 100 % text none of them may apply, but for the switch as wide as its box: there
 * long labels don't fit beside each other at any text size.
 */
const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;
/** A word from 12 letters gets a hyphen, a shorter one stays whole. */
const HYPHENS = { hyphens: 'auto', 'hyphenate-limit-chars': '12 4 3' };

describe('the options of a toggle group', () => {
  const file = 'toggle-group/toggle-group.component.scss';
  const GROUP = '.lc-toggle-group';
  const OPTION = '.lc-toggle-group__btn';
  const FULL = ':host(.lc-toggle-group--full-width)';
  const wraps = { 'overflow-wrap': 'anywhere', ...HYPHENS, 'white-space': 'normal' };

  it('as wide as its box take rows and wrap a label wider than a row, at every text size', () => {
    expect(valuesOf(file, `${FULL} ${GROUP}`)).toEqual({ display: 'flex', 'flex-wrap': 'wrap' });
    // Never narrower than its words, but for a label that needs more than the whole row.
    expect(valuesOf(file, `${FULL} ${OPTION}`)).toEqual({ flex: '1 1 0', 'min-inline-size': 'fit-content', ...wraps });
  });

  // As a least width 44 px would beat `fit-content`: "Quartal" ran 9 px into the next option.
  it('as wide as its box have 44 px to touch as their basis, not as their least width', () => {
    expect(valuesOf(file, `${FULL} ${OPTION}`, /^@media \(pointer: coarse\)$/)).toEqual({ 'flex-basis': '44px' });
  });

  it('take rows at enlarged text and wrap a label wider than the page', () => {
    expect(valuesOf(file, ':host', ENLARGED)).toEqual({ 'max-inline-size': '100%' });
    expect(valuesOf(file, GROUP, ENLARGED)).toEqual({ 'flex-wrap': 'wrap', 'max-inline-size': '100%' });
    expect(valuesOf(file, OPTION, ENLARGED)).toEqual({ 'flex-shrink': '0', 'max-inline-size': '100%', ...wraps });
  });

  it('stay on one line at 100 % text', () => {
    expect(valuesOf(file, GROUP)['flex-wrap']).toBeUndefined();
    expect(valuesOf(file, OPTION)['white-space']).toBe('nowrap');
  });
});

describe('the modes of the editor', () => {
  const file = 'rich-text-editor/rich-text-editor.component.scss';

  it('take rows at enlarged text: the frame clips, so a mode beside it could not be reached', () => {
    expect(valuesOf(file, '.lc-rich-text-editor__modes', ENLARGED)).toEqual({ 'flex-wrap': 'wrap', 'max-inline-size': '100%' });
  });

  it('wrap a label that is wider than its row', () => {
    expect(valuesOf(file, '.lc-rich-text-editor__mode-btn', ENLARGED)).toEqual({
      'max-inline-size': '100%',
      'overflow-wrap': 'anywhere',
      ...HYPHENS,
      'white-space': 'normal',
    });
    // The rows break first: no mode shrinks below its label while another row is free.
    expect(valuesOf(file, '.lc-rich-text-editor__mode-btn')['flex']).toBe('1 0 auto');
  });

  it('stay on one line at 100 % text', () => {
    expect(valuesOf(file, '.lc-rich-text-editor__modes')['flex-wrap']).toBeUndefined();
    expect(valuesOf(file, '.lc-rich-text-editor__mode-btn')['white-space']).toBe('nowrap');
  });
});

describe('a narrow calendar', () => {
  const file = 'calendar/calendar.component.scss';
  const NARROW = /^@container style\(--_lc-text-enlarged: 1px\) @container lc-calendar \(max-width: 40rem\)$/;
  const LETTERS = /^@container style\(--_lc-text-enlarged: 1px\) @container lc-calendar \(max-width: 13rem\)$/;
  const SWITCH = '.lc-calendar__view-toggle';

  it('gives the view switch a line of its own at enlarged text, and its options take rows', () => {
    expect(valuesOf(file, '.lc-calendar__tools', NARROW)).toEqual({ 'flex-wrap': 'wrap' });
    // `auto`: the switch asks for its options beside each other, so it leaves the line of "Today".
    expect(valuesOf(file, SWITCH, NARROW)).toEqual({ 'flex-wrap': 'wrap', 'max-inline-size': '100%', flex: '1 1 auto' });
  });

  it('keeps an option as wide as its word, with 44 px to touch as its basis', () => {
    const touch = /^@container style\(--_lc-text-enlarged: 1px\) @container lc-calendar \(max-width: 40rem\) @media \(pointer: coarse\)$/;
    expect(valuesOf(file, `${SWITCH} button`, NARROW)).toEqual({ 'min-inline-size': 'fit-content' });
    expect(valuesOf(file, `${SWITCH} button`, touch)).toEqual({ 'flex-basis': '44px' });
  });

  it('says "No events" under the date where both do not fit, and starts it where the date starts', () => {
    expect(valuesOf(file, '.lc-calendar__agenda-head', NARROW)).toEqual({ 'flex-wrap': 'wrap', 'row-gap': '0' });
    expect(valuesOf(file, '.lc-calendar__agenda-date')['padding-inline']).toBe('0.5rem 0');
    expect(valuesOf(file, '.lc-calendar__agenda-empty', NARROW)).toEqual({ 'padding-inline-start': '0.5rem' });
  });

  it('shows the letter of a weekday in columns narrower than its name', () => {
    expect(valuesOf(file, '.lc-calendar__weekday[data-letter]', LETTERS)).toEqual({ 'font-size': '0' });
    expect(valuesOf(file, '.lc-calendar__weekday[data-letter]::after', LETTERS)).toEqual({
      content: 'attr(data-letter)',
      'font-size': 'var(--lc-text-sm)',
    });
  });

  // The circle of 4rem covered up to 17 px of the numbers beside it, and a tap there took its day.
  it('keeps the mark and the hit area of a day in its column', () => {
    expect(valuesOf(file, '.lc-calendar__day-cell', LETTERS)).toEqual({ 'padding-inline': '0' });
    expect(valuesOf(file, '.lc-calendar__day-number', LETTERS)).toEqual({ 'inline-size': '100%', 'font-size': 'var(--lc-text-sm)' });
    expect(valuesOf(file, '.lc-calendar__day-number::before', LETTERS)).toEqual({ 'inset-inline': '0' });
  });

  it('is unchanged at 100 % text', () => {
    const normal = rulesOf(file).filter((rule) => !rule.at.includes('--_lc-text-enlarged'));
    expect(normal.filter((rule) => rule.selectors.some((selector) => /data-letter/.test(selector)))).toEqual([]);
    expect(normal.filter((rule) => rule.selectors.includes(SWITCH) && rule.body['flex-wrap'])).toEqual([]);
  });
});

describe('the head of the notification center', () => {
  const file = 'notification-center/notification-center.component.scss';

  it('breaks a title wider than the panel at enlarged text and keeps the count beside it', () => {
    expect(valuesOf(file, '.lc-nc__title', ENLARGED)).toEqual({ 'overflow-wrap': 'anywhere', ...HYPHENS });
    expect(valuesOf(file, '.lc-nc__badge', ENLARGED)).toEqual({ flex: 'none' });
    // The panel clips, so title and count have to stay inside its padding.
    expect(valuesOf(file, '.lc-nc--framed')['overflow']).toBe('hidden');
    expect(valuesOf(file, '.lc-nc__header-left')['min-width']).toBe('0');
  });
});

describe.each(['checkbox', 'radio'])('the texts of a %s', (name) => {
  const file = `${name}/${name}.component.scss`;

  it('break a word that is wider than the field at enlarged text', () => {
    const words = { 'overflow-wrap': 'break-word', ...HYPHENS };
    expect(valuesOf(file, `.${name}-label-text`, ENLARGED)).toEqual({ 'min-inline-size': '0', ...words });
    expect(valuesOf(file, `.${name}-help-text`, ENLARGED)).toEqual(words);
    expect(valuesOf(file, `.${name}-error-message`, ENLARGED)).toEqual(words);
  });

  it('never stand wider than the place of the field, and a width set by the page wins', () => {
    expect(valuesOf(file, `.${name}-label`, ENLARGED)).toEqual({ 'max-inline-size': '100%' });
    expect(valuesOf(file, ':where(:host)', ENLARGED)).toEqual({ 'max-inline-size': '100%' });
  });

  it('are unchanged at 100 % text', () => {
    const normal = rulesOf(file).filter((rule) => !ENLARGED.test(rule.at));
    expect(normal.filter((rule) => /overflow-wrap|hyphen|max-inline-size/.test(Object.keys(rule.body).join()))).toEqual([]);
  });
});
