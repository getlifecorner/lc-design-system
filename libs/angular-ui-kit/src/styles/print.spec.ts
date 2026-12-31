import { componentSheets, rulesOf, valuesOf } from '../testing/css-rules';
import { Foundation } from '../testing/foundation-tokens';

/**
 * What prints how (since 4.3). A browser leaves the grounds out unless the reader asks for
 * them, so light text on a dark ground stood on white paper with 2.3 to 2.7:1. A band and the
 * frame turn light, a fill behind text goes, and a small shape that has a meaning is printed.
 * The PDFs are measured on the stories; here the rules are pinned.
 */
const PRINT = /^@media print$/;
const FOUNDATION = 'styles/_foundation.scss';
const IN_LAYER = /^@layer lc\.foundation @media print$/;
const sheet = (name: string): string => `${name}/${name}.component.scss`;
const printed = (name: string, selector: string): Record<string, string> => valuesOf(sheet(name), selector, PRINT);

/** Black on white, as strong as on the light page. */
const paper = (brand?: string): Foundation => new Foundation({ theme: 'light', brand });
const BRANDS = ['#1a6a79', '#0b5d4b', '#c8102e', '#ffcc00', '#0b2e6f', '#e6007e', '#7b2ff7', '#f4f4f4', '#111111'];

describe('a band and the frame on paper', () => {
  const PARTS = ['.lc-band', '.lc-band--bright', '.lc-app-shell__nav', '.lc-app-shell__header', '.lc-frame'];

  it.each(PARTS)('%s has every role of the light page again and a white ground', (part) => {
    const values = valuesOf(FOUNDATION, part, IN_LAYER);
    const page = valuesOf(FOUNDATION, '.lc-theme-light', /^@layer lc\.foundation$/);
    // The shadow is the one role that paper has of its own.
    const roles = Object.keys(page).filter((name) => name.startsWith('--lc-') && !name.startsWith('--lc-frame') && name !== '--lc-shadow-float');
    expect(roles.length).toBeGreaterThan(60);
    for (const name of roles) expect([name, values[name]]).toEqual([name, page[name]]);
    expect(values['color']).toBe('var(--lc-ink)');
    for (const ground of ['--lc-frame', '--lc-band-1', '--lc-band-2', '--lc-band-glow', '--_lc-tone-ground']) expect([ground, values[ground]]).toEqual([ground, 'var(--lc-surface)']);
    expect(values['--lc-band-tile']).toBe('transparent');
  });

  it('leaves no colour of the screen behind: what a band or the frame declares there is declared again', () => {
    // No line and no ground, on paper too; the edge reads `--lc-frame-edge`, which is declared again.
    const SAME = ['--lc-button-outline-bg', '--lc-header-border', '--lc-sidenav-border', '--lc-sidenav-edge'];
    for (const part of ['.lc-band', '.lc-frame', '.lc-app-shell__nav']) {
      const names = Object.keys(valuesOf(FOUNDATION, part, /^@layer lc\.foundation$/)).filter((name) => name.startsWith('--'));
      const again = valuesOf(FOUNDATION, part, IN_LAYER);
      expect([part, names.filter((name) => !(name in again) && !SAME.includes(name))]).toEqual([part, []]);
    }
  });

  it('counts as light, so every `light-dark()` in it takes the light value', () => {
    const light = rulesOf(FOUNDATION).filter((rule) => IN_LAYER.test(rule.at) && rule.body['color-scheme']);
    expect(light.map((rule) => [rule.selectors, rule.body])).toEqual([
      [['.lc-band', ':root:not([data-lc-frame=light]) :is(.lc-app-shell__nav, .lc-app-shell__header, .lc-frame)'], { 'color-scheme': 'light' }],
    ]);
  });

  // An outline takes no room, so a page breaks where it did. Not on the shell's own header and navigation.
  it('is recognised by a line that needs no ground, at least 3:1 on paper', () => {
    const lines = rulesOf(FOUNDATION).filter((rule) => IN_LAYER.test(rule.at) && rule.body['outline']);
    expect(lines.map((rule) => [rule.selectors, rule.body])).toEqual([[['.lc-band', '.lc-frame'], { outline: '1px solid var(--lc-field-line)', 'outline-offset': '-1px' }]]);
    for (const brand of BRANDS) expect(paper(brand).contrast('var(--lc-field-line)', 'var(--lc-surface)')).toBeGreaterThanOrEqual(3);
  });

  it('puts the line on the box with the corners, where the host has none', () => {
    expect(printed('hero', ':host(.lc-band)')).toEqual({ outline: '0' });
    expect(printed('hero', ':host(.lc-band) .hero')).toEqual({ '--_highlight': 'var(--lc-mark)', background: 'var(--lc-band-1)', outline: '1px solid var(--lc-field-line)', 'outline-offset': '-1px' });
    for (const layer of ['.hero--grid::before', '.hero--edge-curve::after']) expect(printed('hero', `:host(.lc-band) ${layer}`)).toEqual({ display: 'none' });
    expect(printed('summary-band', ':host')).toEqual({ outline: '0' });
    expect(printed('summary-band', '.lc-summary-band__box')).toEqual({ 'border-color': 'var(--lc-field-line)' });
    expect(printed('summary-band', '.lc-summary-band__figure')).toEqual({ 'border-color': 'var(--lc-hairline)' });
  });

  it('leaves the light hero as it is', () => {
    const rules = rulesOf(sheet('hero')).filter((rule) => rule.at.includes('print'));
    expect(rules.flatMap((rule) => rule.selectors).filter((selector) => !selector.startsWith(':host(.lc-band)'))).toEqual([]);
  });

  it('takes the ground of a dark footer too, also one that the app set', () => {
    for (const variant of ['primary', 'dark']) expect(printed('footer', `.footer--${variant}`)).toEqual({ background: 'var(--lc-band-1)' });
  });
});

describe('a shadow on paper', () => {
  // A selector that declares the roles and is missing here would print its grey block again.
  it('is left out wherever the roles are declared, after all of them', () => {
    const rules = rulesOf(FOUNDATION);
    const last = rules.reduce((found, rule, index) => ('--lc-shadow-float' in rule.body ? index : found), -1);
    expect([rules[last].at, rules[last].body]).toEqual(['@layer lc.foundation @media print', { '--lc-shadow-float': '0 0 transparent' }]);
    const declared = rules.slice(0, last).filter((rule) => '--lc-shadow-float' in rule.body);
    expect(declared.length).toBeGreaterThanOrEqual(4);
    expect(new Set(declared.flatMap((rule) => rule.selectors))).toEqual(new Set(rules[last].selectors));
  });
});

describe('text on a fill, on paper', () => {
  const OUTLINE = { background: 'transparent', color: 'var(--lc-mark)', 'border-color': 'currentColor' };

  it('stands without the fill, in the ink of the light page, in a line', () => {
    expect(printed('button', '.btn-primary')).toEqual({
      '--_fill': 'transparent',
      '--_fill-hover': 'transparent',
      '--_fill-active': 'transparent',
      '--_on-fill': 'var(--_ink, var(--lc-mark))',
      'border-color': 'currentColor',
    });
    expect(printed('avatar', '.lc-avatar:not(:has(> .lc-avatar__image))')).toEqual({
      'box-sizing': 'border-box',
      border: '1px solid var(--_ring, var(--lc-field-line))',
      background: 'var(--lc-surface)',
      color: 'var(--lc-ink)',
      'print-color-adjust': 'exact',
    });
    expect(printed('badge', '.lc-badge')).toEqual({ border: '1px solid currentColor', 'background-color': 'transparent', color: 'var(--_tone)' });
    expect(printed('pagination', '.lc-pagination__button--active')).toEqual(OUTLINE);
    expect(printed('pagination', '.lc-pagination__button--active:hover:not(:disabled)')).toEqual(OUTLINE);
    expect(printed('chip', '.lc-chip--emphasis')).toEqual({ '--_tone-soft': 'transparent', '--_tone': 'var(--lc-mark)', '--_tone-line': 'currentColor' });
  });

  it('the send button of a chat is its arrow in a line, under the pointer too', () => {
    for (const state of ['', ':hover:not(:disabled)']) {
      expect(printed('chat', `.lc-chat__send-btn${state}`)).toEqual({ background: 'transparent', color: 'var(--lc-mark)', border: '1px solid currentColor' });
    }
  });

  // `.btn-tone-…` and `.lc-chip--…` weigh as much as the rule that undoes them.
  it.each([
    ['button', '.btn-primary', /^\.btn-tone-/],
    ['badge', '.lc-badge', /^\.lc-badge--(neutral|primary|success|warning|danger|info|pending)$/],
    ['chip', '.lc-chip--emphasis', /^\.lc-chip--(emphasis|neutral|primary|success|warning|danger|info|pending)$/],
  ])('%s: the rule comes after the tones', (name, selector, tones) => {
    const rules = rulesOf(sheet(name));
    const at = rules.findIndex((rule) => PRINT.test(rule.at) && rule.selectors.includes(selector));
    const last = rules.reduce((found, rule, index) => (rule.at === '' && rule.selectors.some((one) => tones.test(one)) ? index : found), -1);
    expect(last).toBeGreaterThan(-1);
    expect(at).toBeGreaterThan(last);
  });

  // The faces of a stack overlap: a white disc covers the ring of the one before.
  it('the count of a stack is a white disc in a ring, just inside its white border', () => {
    expect(printed('avatar-group', '.avatar-group__overflow')).toEqual({
      'background-color': 'var(--lc-surface)',
      'print-color-adjust': 'exact',
      outline: '1px solid var(--lc-field-line)',
      'outline-offset': '-3px',
    });
    expect(printed('avatar-group', '.avatar-group--ring .avatar-group__overflow')).toEqual({ 'outline-offset': '-1px' });
  });

  it('a member keeps the colour in the ring', () => {
    for (const n of [1, 2, 3, 4, 5, 6]) {
      expect(printed('avatar', `.lc-avatar--member-${n}`)).toEqual({ '--_ring': `var(--lc-member-${n})` });
      expect(paper().contrast(`var(--lc-member-${n})`, 'var(--lc-surface)')).toBeGreaterThanOrEqual(3);
    }
  });

  it.each(BRANDS)('reaches 4.5:1 on white, for the brand colour %s', (brand) => {
    const inks = ['ink', 'ink-2', 'mark', ...['success', 'warning', 'danger', 'info', 'pending'].map((tone) => `tone-${tone}`)];
    expect(inks.map((ink) => [ink, paper(brand).contrast(`var(--lc-${ink})`, 'var(--lc-surface)')] as const).filter(([, ratio]) => ratio < 4.5)).toEqual([]);
  });
});

describe('a shape that has a meaning, on paper', () => {
  const SHAPES: [name: string, selectors: string[]][] = [
    ['assignment', ['.lc-assignment__ring']],
    ['avatar', ['.lc-avatar__status']],
    ['badge', ['.lc-badge__dot']],
    ['card', ['.card__icon']],
    ['chat', ['.lc-chat__dot', '.lc-chat__send-btn--stop::after']],
    ['color-picker', ['.color-picker__dot', '.color-picker__native']],
    ['gallery', ['.gallery__more']],
    ['gantt-chart', ['.lc-gantt__bar', '.lc-gantt__bar-progress', '.lc-gantt__today']],
    ['icon-tile', [':host']],
    ['kanban-board', ['.lc-kanban__column-dot']],
    ['log-viewer', ['.lc-log-viewer__live-dot', '.lc-log-viewer__level-dot']],
    ['next-step-card', ['.lc-next-step-card__icon']],
    ['notification-center', ['.lc-nc__item-tile']],
    ['progress-bar', ['.progress-bar__track', '.progress-bar__fill']],
    ['slider', ['.slider__tick']],
    ['stepper', ['.lc-stepper__indicator', '.lc-stepper__connector', '.lc-stepper__step::after']],
    ['switch', ['.lc-switch-track']],
    ['timeline', ['.timeline__dot']],
    ['toast', ['.lc-toast__icon']],
  ];

  it.each(SHAPES)('%s prints it with its colour', (name, selectors) => {
    for (const selector of selectors) expect([selector, printed(name, selector)]).toEqual([selector, { 'print-color-adjust': 'exact' }]);
  });

  // The boxes to tick have it from one mixin, so a new one can't forget it.
  it.each([
    ['alert', '.lc-alert__icon'],
    ['checkbox', '.checkbox-box'],
    ['radio', '.radio-circle'],
    ['markdown', '.lc-markdown__checkbox'],
    ['table', '.lc-table__checkbox'],
    ['select', '.lc-select__checkbox'],
  ])('%s has it in the rule of the part itself', (name, selector) => {
    expect(valuesOf(sheet(name), selector)['print-color-adjust']).toBe('exact');
  });

  it('the track of a slider is a thin line, with the value as a bar from its start', () => {
    const line = 'linear-gradient(var(--lc-mark), var(--lc-mark))';
    expect(printed('slider', '.slider__input')).toEqual({
      'print-color-adjust': 'exact',
      background: `${line} var(--_start, left)/var(--fill-percent, 0%) 100% no-repeat, ${line} center/100% 1px no-repeat`,
    });
    expect(printed('slider', '.slider__input:dir(rtl)')).toEqual({ '--_start': 'right' });
    // Below 1024 px, as wide as a sheet, the input has borders of its own: the paper comes after them.
    const rules = rulesOf(sheet('slider')).map((rule) => rule.at);
    expect(rules.indexOf('@media print')).toBeGreaterThan(rules.lastIndexOf('@media (max-width: 1023.98px)'));
  });

  // `exact` would print the whole band, about half a sheet of ink, and take the choice from the reader.
  it('is never a band, the frame or a page', () => {
    const exact = (file: string) => rulesOf(file).filter((rule) => rule.body['print-color-adjust'] === 'exact');
    expect(exact(FOUNDATION)).toEqual([]);
    for (const name of ['hero', 'summary-band', 'footer', 'app-shell', 'header', 'logo', 'button']) expect([name, exact(sheet(name))]).toEqual([name, []]);
  });
});

describe('the print rules of the kit', () => {
  it('change paper only: none of them is also a rule of the screen or of forced colours', () => {
    const mixed = componentSheets.flatMap((file) => rulesOf(file).filter((rule) => /\bprint\b/.test(rule.at) && /screen|forced-colors/.test(rule.at)));
    expect(mixed).toEqual([]);
  });
});
