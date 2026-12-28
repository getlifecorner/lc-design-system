import { rulesOf, valuesOf } from '../testing/css-rules';

/**
 * Words that ran out of their control or ended in "…" at enlarged text (4.1): the options of
 * a switch, the names in a calendar and in a sidenav, the texts of a tick box. jsdom lays nothing
 * out, so the rules are read from the compiled CSS. At 100 % text none of them may apply, but for
 * the switch as wide as its box: there long labels don't fit beside each other at any text size.
 */
const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;
/** A word from 12 letters gets a hyphen, a shorter one stays whole. */
const HYPHENS = { hyphens: 'auto', 'hyphenate-limit-chars': '12 4 3' };
/** The shared form since 4.2 (`hyphenation.spec.ts`); at normal text the same limit. */
const SHARED_HYPHENS = { hyphens: 'auto', 'hyphenate-limit-chars': 'var(--_lc-hyphenate-limit, 12 4 3)' };
/** The same for a rule that sets no limit of its own at 100 % text. */
const PAGE_HYPHENS = { hyphens: 'auto', 'hyphenate-limit-chars': 'var(--_lc-hyphenate-limit, inherit)' };

describe('the options of a toggle group', () => {
  const file = 'toggle-group/toggle-group.component.scss';
  const GROUP = '.lc-toggle-group';
  const OPTION = '.lc-toggle-group__btn';
  const FULL = ':host(.lc-toggle-group--full-width)';
  // Not `anywhere`: one letter is the least width of an option then, and a row or a grid that
  // has no room squeezes the switch to a column of letters.
  const wraps = { 'overflow-wrap': 'break-word', ...SHARED_HYPHENS, 'white-space': 'normal' };

  it('as wide as its box take rows and wrap a label wider than a row, at every text size', () => {
    expect(valuesOf(file, `${FULL} ${GROUP}`)).toMatchObject({ display: 'flex', 'flex-wrap': 'wrap' });
    // Never narrower than its words, but for a label that needs more than the whole row.
    expect(valuesOf(file, `${FULL} ${OPTION}`)).toEqual({ flex: '1 1 0', 'min-inline-size': 'fit-content', ...wraps });
  });

  it('as wide as its box ask a row or a grid for all options side by side, but never for more than the box has', () => {
    expect(valuesOf(file, FULL)).toEqual({ display: 'block', 'max-inline-size': '100%' });
    expect(valuesOf(file, `${FULL} ${GROUP}`)).toMatchObject({ 'inline-size': 'max-content', 'min-inline-size': '100%', 'max-inline-size': '100%' });
    // At enlarged text they don't fit beside a neighbour: there they take rows, down to the longest word.
    // The sides stay 0.5rem for every number of options: with less, one letter would ask for under 44 px.
    expect(valuesOf(file, `${FULL} ${GROUP}`, ENLARGED)).toEqual({ '--_side': '0.5rem', 'inline-size': 'auto', 'margin-inline-end': '0' });
  });

  it('take rows at enlarged text and wrap a label wider than the page', () => {
    expect(valuesOf(file, ':host', ENLARGED)).toEqual({ 'max-inline-size': '100%' });
    expect(valuesOf(file, GROUP, ENLARGED)).toEqual({ 'flex-wrap': 'wrap', 'max-inline-size': '100%' });
    expect(valuesOf(file, OPTION, ENLARGED)).toEqual({ 'flex-shrink': '0', 'max-inline-size': '100%', ...wraps });
  });

  const COARSE = /^@media \(pointer: coarse\)$/;
  const SIZES = ['sm', 'md', 'lg'];
  /** The side of an option at a size, with a mouse. */
  const side = (size: string) => valuesOf(file, `${GROUP}--${size} ${OPTION}`)['padding'].replace(/^0 /, '');

  // As the least width of the option 44 px would beat `fit-content`: "Quartal" ran 9 px into the next
  // one. As its basis they decide what fits in a line, but don't count in what the group asks a row or
  // a grid for: with 132 px instead of 140 the options of "All | Active only" took two rows on a
  // tablet. There the label brings them.
  it.each(SIZES)('as wide as its box have 44 px to touch at size %s, however short their label is', (size) => {
    expect(valuesOf(file, `${FULL} ${GROUP} ${OPTION}`, COARSE)).toEqual({ 'flex-basis': '44px', 'padding-inline': 'var(--_side)' });
    expect(valuesOf(file, `${FULL} ${OPTION}`, COARSE)).toEqual({});
    const label = `${FULL} ${GROUP}--${size} ${GROUP}__label`;
    expect(valuesOf(file, label, COARSE)).toEqual({ 'min-inline-size': `calc(44px - 2 * ${side(size)})` });
    const [dot, { gap }] = [valuesOf(file, `${GROUP}__dot`), valuesOf(file, OPTION)];
    expect(valuesOf(file, `${label}:not(:only-child)`, COARSE)).toEqual({ 'min-inline-size': `calc(44px - 2 * ${side(size)} - ${gap} - ${dot['width']})` });
  });

  // With the full sides "Tag | Woche | Monat | Quartal | Jahr" took two rows on a phone, where one
  // was enough up to 4.0. The margin is what a row or a grid sees of them: the group fills its box.
  it.each(SIZES)('as wide as its box have narrower sides on a touch screen, but ask a row or a grid for the full ones at size %s', (size) => {
    expect(valuesOf(file, `${FULL} ${GROUP}--${size}`, COARSE)).toEqual({
      'margin-inline-end': `calc(var(--_options, 0) * 2 * (${side(size)} - ${valuesOf(file, `${FULL} ${GROUP} ${OPTION}`, COARSE)['padding-inline']}))`,
    });
  });

  // With 8 px for every number of options "Mon … Sun", or "Mo … So" with a dot on a day, missed a few
  // px of a phone of 360 px, and the seventh day stood alone in a second row.
  it('as wide as its box have sides of 8 px on a touch screen, from seven options on 4 px', () => {
    expect(valuesOf(file, `${FULL} ${GROUP}`, COARSE)).toEqual({ '--_side': 'clamp(0.25rem, (6.5 - var(--_options, 0)) * 1rem, 0.5rem)' });
  });

  // The margin would be room to scroll in a host with `overflow`.
  it('stand in an element that holds the margin of the group, and is no box where the group has none', () => {
    expect(valuesOf(file, `${GROUP}__box`)).toEqual({ display: 'contents' });
    expect(valuesOf(file, `${FULL} ${GROUP}__box`)).toEqual({ display: 'block' });
  });

  it('get narrower than their longest word where the whole row is', () => {
    expect(valuesOf(file, `${GROUP}__label`)).toEqual({ 'min-inline-size': '0' });
  });

  it('stay on one line at 100 % text', () => {
    expect(valuesOf(file, GROUP)['flex-wrap']).toBeUndefined();
    expect(valuesOf(file, OPTION)['white-space']).toBe('nowrap');
  });

  // `min-content` asked for the narrowest switch there is, now that its options take rows.
  it('take a whole line of a filter bar on a phone where half of it is too narrow, and rows where all of it is', () => {
    const phone = (part: string) => valuesOf('filter-bar/filter-bar.component.scss', `.lc-filter-bar__item${part}`, /^@media \(max-width: 639\.98px\)$/);
    expect(phone('')).toEqual({ flex: '1 1 140px', 'min-width': '0' });
    expect(phone('--toggle')).toEqual({ 'min-width': 'auto', 'max-width': '100%' });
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
      ...SHARED_HYPHENS,
      'white-space': 'normal',
    });
    // The rows break first: no mode shrinks below its label while another row is free.
    expect(valuesOf(file, '.lc-rich-text-editor__mode-btn')['flex']).toBe('1 0 auto');
  });

  // 4.2: 88 px each at 200 % text, so three rows of them were higher than the text field below.
  it('are 44 px high to touch at every text size', () => {
    const target = 'min(var(--lc-touch), 44px)';
    expect(valuesOf(file, '.lc-rich-text-editor__mode-btn', /^@media \(pointer: coarse\)$/)).toEqual({ 'min-width': target, 'min-height': target });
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

  // Stated reason (4.2): the date reaches out by 8 px at every text size. 0.5rem were 16 px at 200 %, with
  // one of them left to the edge of the calendar, which clips: the focus ring of a date was cut.
  it('says "No events" under the date where both do not fit, and starts it where the date starts', () => {
    const OVERHANG = 'min(0.5rem, 8px)';
    expect(valuesOf(file, '.lc-calendar__agenda-head', NARROW)).toEqual({ 'flex-wrap': 'wrap', 'row-gap': '0' });
    expect(valuesOf(file, '.lc-calendar__agenda-head')['padding-inline']).toBe(`calc(var(--lc-card-padding) - ${OVERHANG}) var(--lc-card-padding)`);
    expect(valuesOf(file, '.lc-calendar__agenda-date')['padding-inline']).toBe(`${OVERHANG} 0`);
    expect(valuesOf(file, '.lc-calendar__agenda-date .lc-calendar__date')).toEqual({ 'padding-inline': OVERHANG });
    expect(valuesOf(file, '.lc-calendar__agenda-empty', NARROW)).toEqual({ 'padding-inline-start': OVERHANG });
  });

  it('gives a name in a day or above the hours the lines it needs', () => {
    expect(valuesOf(file, '.lc-calendar__event-dot .lc-calendar__event-title', ENLARGED)).toEqual({
      display: 'block',
      'white-space': 'normal',
      'overflow-wrap': 'break-word',
      hyphens: 'auto',
      'hyphenate-limit-chars': 'var(--_lc-hyphenate-limit, inherit)',
    });
    expect(valuesOf(file, '.lc-calendar__entry-title', ENLARGED)).toEqual({ hyphens: 'auto', 'hyphenate-limit-chars': 'var(--_lc-hyphenate-limit, inherit)' });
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
    // Since 4.2 at every text size (calendar.views.spec): the area is the cell of the day.
    expect(valuesOf(file, '.lc-calendar__day-number::before', /^@container lc-calendar \(max-width: 40rem\)$/)).toEqual({ inset: '0' });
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
    expect(valuesOf(file, '.lc-nc__title', ENLARGED)).toEqual({ 'overflow-wrap': 'anywhere', ...SHARED_HYPHENS });
    expect(valuesOf(file, '.lc-nc__badge', ENLARGED)).toEqual({ flex: 'none' });
    // The panel clips, so title and count have to stay inside its padding.
    expect(valuesOf(file, '.lc-nc--framed')['overflow']).toBe('hidden');
    expect(valuesOf(file, '.lc-nc__header-left')['min-width']).toBe('0');
  });
});

describe.each(['checkbox', 'radio'])('the texts of a %s', (name) => {
  const file = `${name}/${name}.component.scss`;

  it('break a word that is wider than the field at enlarged text', () => {
    const words = { 'overflow-wrap': 'break-word', ...SHARED_HYPHENS };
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

describe('the names in a sidenav', () => {
  const file = 'sidenav/sidenav.component.scss';
  const DRAWER = '.lc-sidenav--drawer';
  const PILL = '.lc-sidenav--transparent';
  const PHONE = /^@container style\(--_lc-text-enlarged: 1px\) @media \(max-width: 480px\)$/;
  /** A rule for the names, in the drawer and on the docked rail; one for the panel stands below `DRAWER`. */
  const rule = (selector: string) => valuesOf(file, `.lc-sidenav ${selector}`, ENLARGED);
  const inDrawer = (selector: string) => valuesOf(file, `${DRAWER} ${selector}`, ENLARGED);
  /** A length of the sheet in px at 100 % text. */
  const px = (value: string): number => (value === 'var(--lc-touch)' ? 44 : parseFloat(value) * (value.endsWith('rem') ? 16 : 1));

  // In 4.1 the drawer alone. A docked rail with a width in px doesn't grow with the text and cut most of its names;
  // its placeholder takes the same lines, so no row moves when the sidenav comes.
  it('follow the same rules in the drawer, on the docked rail and in its placeholder', () => {
    const enlarged = (path: string) => rulesOf(path).filter((r) => r.at.includes('--_lc-text-enlarged'));
    // The drawer's own box, and the corner of a pill, which the placeholder doesn't draw.
    const names = enlarged(file).filter((r) => !r.selectors[0].startsWith(DRAWER) && !r.selectors[0].startsWith(PILL));
    for (const { selectors } of names) expect(selectors.filter((selector) => !selector.startsWith('.lc-sidenav '))).toEqual([]);
    const placeholder = enlarged('sidenav-placeholder/sidenav-placeholder.component.scss');
    const rows = names.filter((r) => !r.selectors[0].includes('__brand'));
    expect(rows.map((r) => r.selectors.join(', ').replaceAll('.lc-sidenav', ''))).toEqual([
      ' __nav-label',
      // Since 4.3: the hyphen in an English name with a capital letter (`hyphenate-capital`).
      ' __nav-label:lang(en)::first-letter',
      ' __section-title',
      ' __nav-children __nav-children',
      ' __nav-item--hint',
      ' __nav-item--hint __nav-label',
      ' __nav-hint',
      ' __nav-children __nav-hint',
      ' __nav-item:not(:has(> __nav-icon)) > __nav-hint',
    ]);
    for (const { selectors, body } of rows) expect(placeholder.filter((r) => r.selectors.join() === selectors.join()).map((r) => r.body)).toEqual([body]);
  });

  it('break a word of a heading that is longer than its line', () => {
    expect(rule('.lc-sidenav__section-title')).toEqual({ 'overflow-wrap': 'anywhere', ...PAGE_HYPHENS });
  });

  it('take as many lines as they need, the brand and its second line too', () => {
    const wraps = { 'white-space': 'normal', 'overflow-wrap': 'anywhere', ...PAGE_HYPHENS };
    for (const name of ['nav-label', 'brand-name--one-line', 'brand-subtitle']) {
      expect([name, rule(`.lc-sidenav__${name}`)]).toEqual([name, wraps]);
      expect([name, valuesOf(file, `.lc-sidenav__${name}`)['white-space']]).toEqual([name, 'nowrap']);
    }
    // The name of a brand without a second line ends after two lines at 100 % text.
    expect(rule('.lc-sidenav__brand-name')).toEqual({ '-webkit-line-clamp': 'none' });
    expect(valuesOf(file, '.lc-sidenav__brand-name')['-webkit-line-clamp']).toBe('2');
  });

  it('have the panel as wide as leaves 44 px of the page to tap, and never less than at 100 %', () => {
    expect(valuesOf(file, DRAWER, PHONE)).toEqual({ 'max-width': 'max(280px, min(320px, 100vw - 44px))' });
    expect(valuesOf(file, DRAWER, /^@media \(max-width: 480px\)$/)).toEqual({ 'max-width': '280px' });
    expect([320, 360, 480].map((window) => Math.max(280, Math.min(320, window - 44)))).toEqual([280, 316, 320]);
  });

  it('have no further indent from the third level on', () => {
    expect(rule('.lc-sidenav__nav-children .lc-sidenav__nav-children')).toEqual({ 'margin-inline-start': '0' });
  });

  it('have their hint in the next line, from the start of the name on', () => {
    expect(rule('.lc-sidenav__nav-item--hint')).toEqual({ 'flex-wrap': 'wrap', 'row-gap': '0' });
    // From a basis of 0 the name stays in the line of its icon and its badge, however long it is.
    expect(rule('.lc-sidenav__nav-item--hint .lc-sidenav__nav-label')).toEqual({ flex: '1 1 0' });
    // The gap of the row, whatever the rail: the hint inherits it from its item.
    expect(valuesOf(file, '.lc-sidenav__nav-item')['gap']).toBe('var(--_icon-gap)');
    const start = (box: string) => `calc(${valuesOf(file, `${box}.lc-sidenav__nav-icon`)['width']} + var(--_icon-gap))`;
    expect(rule('.lc-sidenav__nav-hint')).toEqual({
      order: '1',
      flex: '0 0 100%',
      'box-sizing': 'border-box',
      'padding-inline-start': start(''),
      'white-space': 'normal',
      'overflow-wrap': 'anywhere',
      'text-align': 'start',
    });
    // In a group the icon is smaller; an item may have no icon at all.
    const GROUP = '.lc-sidenav__nav-children ';
    expect(rule(`${GROUP}.lc-sidenav__nav-hint`)).toEqual({ 'padding-inline-start': start(GROUP) });
    expect(rule('.lc-sidenav__nav-item:not(:has(> .lc-sidenav__nav-icon)) > .lc-sidenav__nav-hint')).toEqual({ 'padding-inline-start': '0' });
  });

  // In rem they took up to 60 px more at 200 % text: a name in a group had 63 px left and broke in the middle of a syllable.
  it.each(['sidenav/sidenav', 'sidenav-placeholder/sidenav-placeholder'])('%s: have gaps and insets that keep the px of 100 % text', (name) => {
    const sheet = `${name}.component.scss`;
    const GROUP = '.lc-sidenav__nav-children';
    const [gap, inset, step] = ['min(var(--lc-space-3), 12px)', 'min(var(--lc-space-2-5), 10px)', 'min(var(--lc-space-1-5), 6px)'];
    expect(valuesOf(sheet, '.lc-sidenav__nav-item')).toMatchObject({ '--_icon-gap': gap, gap: 'var(--_icon-gap)' });
    for (const row of [`${GROUP} .lc-sidenav__nav-item`, '.lc-sidenav__nav-loading']) {
      expect(valuesOf(sheet, row)).toMatchObject({ '--_icon-gap': inset, 'padding-inline': inset });
    }
    expect(valuesOf(sheet, `${GROUP} .lc-sidenav__nav-item-row`)).toEqual({ '--_row-end': inset });
    expect(valuesOf(sheet, GROUP)['padding-inline-start']).toBe(step);
    // One level further in is a step that grows with the text; the line stays under the middle of the group's icon.
    expect(valuesOf(sheet, `${GROUP} ${GROUP}`)).toEqual({ 'margin-inline-start': `calc(${inset} + 9px)`, 'padding-inline-start': 'var(--lc-space-1-5)' });
    // The insets of the transparent rail belong to its pills.
    expect(valuesOf(sheet, `${PILL} .lc-sidenav__nav-item`)).toMatchObject({ '--_icon-gap': 'var(--lc-space-3)', padding: '0 var(--lc-space-4)' });
    expect(valuesOf(sheet, `${PILL} .lc-sidenav__nav-loading`)).toEqual({ '--_icon-gap': 'var(--lc-space-3)', 'padding-inline': 'var(--lc-space-4)' });
    expect(valuesOf(sheet, `${PILL} ${GROUP}`)['padding-inline-start']).toBe('var(--lc-space-1-5)');
  });

  // With `full` the corner of a pill of seven lines reached 18 px over the end of its first line.
  it('stand in a pill whose corner is half of its least height', () => {
    const pill = valuesOf(file, `${PILL} .lc-sidenav__nav-item`);
    expect(pill).toMatchObject({ 'border-radius': 'var(--lc-radius-full)', 'min-height': '3rem' });
    expect(valuesOf(file, `${PILL}:not(.lc-sidenav--collapsed) .lc-sidenav__nav-item`, ENLARGED)).toEqual({ 'border-radius': '1.5rem' });
  });

  // In rem it was 80 px wide at 200 % text and lay over the brand and the first row.
  it('stand beside a close button that keeps its px of 100 % text', () => {
    const CLOSE = '.lc-sidenav__close';
    const BESIDE_BRAND = '.lc-sidenav__logo--brand ~ .lc-sidenav__close';
    const sizes = (body: Record<string, string>) => ['inset-inline-end', 'width', 'height'].map((name) => px(body[name]));
    expect(inDrawer(CLOSE)).toEqual({ 'inset-inline-end': '16px', width: '40px', height: '40px' });
    expect(sizes(valuesOf(file, CLOSE))).toEqual([16, 40, 40]);
    expect(inDrawer(BESIDE_BRAND)).toEqual({ 'inset-inline-end': '10px', width: '44px', height: '44px' });
    expect(sizes(valuesOf(file, `${DRAWER} ${BESIDE_BRAND}`))).toEqual([10, 44, 44]);
    expect(inDrawer(`${CLOSE} svg`)).toEqual({ width: '20px', height: '20px' });
    expect(px(valuesOf(file, `${CLOSE} svg`)['width'])).toBe(20);
    // The row of the image logo keeps the room of 100 % text too (4.2): in rem it was 136 px at 200 % text.
    const LOGO = ':not(.lc-sidenav--collapsed) .lc-sidenav__logo:not(.lc-sidenav__logo--brand)';
    expect(valuesOf(file, `${DRAWER}${LOGO}`)).toEqual({ 'padding-inline-end': 'calc(var(--lc-space-4) + 2.5rem + var(--lc-space-3))' });
    expect(valuesOf(file, `${DRAWER}${LOGO}`, ENLARGED)).toEqual({ 'padding-inline-end': '68px' });
  });
});

describe('the message of a field beside its counter', () => {
  it.each([
    ['input/input.component.scss', '.input-error'],
    ['input/input.component.scss', '.input-helper'],
    ['textarea/textarea.component.scss', '.lc-textarea-helper-text'],
    ['textarea/textarea.component.scss', '.lc-textarea-error-message'],
  ])('%s %s breaks a word longer than its room, with a hyphen at enlarged text', (file, message) => {
    expect(valuesOf(file, message)).toMatchObject({ 'overflow-wrap': 'anywhere' });
    // At 100 % text the lines break where they did.
    expect(valuesOf(file, message)['hyphens']).toBeUndefined();
    expect(valuesOf(file, message, ENLARGED)).toEqual(SHARED_HYPHENS);
  });
});
