import { componentSheets, rulesOf, splitSelectors, valuesOf, type CssRule } from '../testing/css-rules';

/**
 * The keyboard focus is visible on every control (WCAG 2.4.7, 1.4.11): a solid 2 px
 * outline in the focus role. `role-contrast.spec.ts` rates that role on every ground,
 * so a sheet only has to use it. Outlines stay in forced colours; an indicator made
 * of a shadow or a stroke needs a rule of its own there.
 */
const FOCUS = 'var(--lc-focus)';
const RING = `2px solid ${FOCUS}`;

/** The other colours a ring may have, and why the focus role doesn't fit there. */
const RING_COLOURS: Readonly<Record<string, string>> = {
  'var(--lc-tone-danger)': 'a field in its error state',
  currentColor: 'on a coloured ground, in the colour of its text',
  'var(--lc-on-dark)': 'over the dark backdrop of the image viewer',
  'var(--lc-on-fill)': 'the skip link, inside its full ground',
  'var(--lc-sidenav-focus-ring, var(--lc-focus))': 'public hook',
};

/** Focused elements without a ring of their own, and what shows the focus instead. */
const NO_RING: Readonly<Record<string, string>> = {
  'button:focus:not(:focus-visible)': 'a click, not the keyboard',
  '.lc-accordion--plain > .lc-accordion__header:focus-visible': '.lc-accordion--plain > .lc-accordion__header:focus-visible::before',
  '.timeline__button:focus-visible': '.timeline__button:focus-visible::before',
  '.lc-table ::ng-deep .lc-table__row-link:focus-visible': '.lc-table tbody tr:has(.lc-table__row-link:focus-visible)',
  '.lc-dl__row--link .lc-dl__link:focus-visible': '.lc-dl__row--link .lc-dl__link:focus-visible::after',
  '.lc-table-wrapper:focus-visible': 'the host draws the ring, above the sticky cells',
  '.lc-drp__trigger:focus': '.lc-drp__field:focus-within',
  '.lc-tabs__panel:focus': '.lc-tabs__panel:focus-visible',
  '.lc-app-page__main:focus': 'takes the focus from code only, after a skip link or a page change',
  '.lc-sidenav__content:focus': 'takes the focus from code only',
  '.lc-drp__dropdown:focus': 'takes the focus from code only; its days have rings',
  '.lc-datepicker-calendar:focus': 'takes the focus from code only; its days have rings',
  '.gallery__lightbox:focus': 'takes the focus from code only; its buttons have rings',
  '.lc-command-palette__search:focus-within ::ng-deep .search-input': 'shadow',
  '.lc-gantt__bar:focus-visible': 'shadow',
  '.lc-toggle-group__btn:focus-visible': 'shadow',
  '.lc-calendar__view-toggle button:focus-visible': 'shadow',
  '.lc-nc__filter:focus-visible': 'shadow',
  '.lc-nc__empty:focus': 'takes the focus from code only, after the last row went',
  '.lc-scatter-plot__dot:focus-visible': 'stroke',
};

/** A text field shows the focus after a click too; so do the boxes of `radio` and `checkbox`. */
const RING_AFTER_CLICK = ['checkbox', 'color-picker', 'datepicker', 'password-input', 'radio', 'select', 'textarea', 'verification-code-input', 'index'];

/** `--lc-disabled-opacity`; WCAG 1.4.11 leaves a locked control out. */
const DISABLED = 0.6;

const files = [...componentSheets, 'styles/index.scss'];
const isForced = (rule: CssRule): boolean => rule.at.includes('forced-colors');

interface FocusRule {
  readonly file: string;
  readonly sheet: string;
  readonly selector: string;
  readonly body: CssRule['body'];
}

/** Every selector that matches because of the focus; `:not(:focus)` doesn't count. */
const focusRules: FocusRule[] = files.flatMap((file) =>
  rulesOf(file)
    .filter((rule) => !isForced(rule))
    .flatMap((rule) =>
      rule.selectors
        .filter((selector) => /:focus|--focused/.test(selector.replace(/:not\([^)]*\)/g, '')))
        .map((selector) => ({ file, sheet: rule.sheet, selector, body: rule.body })),
    ),
);
const isRing = (value: string | undefined): value is string => value !== undefined && !/^(?:none|0)$/.test(value);

/** Classes, attributes and pseudo-classes count before elements: enough to order two selectors of one sheet. */
const weightOf = (selector: string): number => {
  const flat = selector.replace(/:(?:not|is|has)\(([^()]*)\)/g, (_, list: string) => list.split(',')[0]);
  const classes = flat.match(/\.[\w-]+|\[[^\]]*\]|(?<!:):[\w-]+/g) ?? [];
  const elements = flat.match(/(?:^|[\s>+~])[a-z][\w-]*|::[\w-]+/g) ?? [];
  return classes.length * 100 + elements.length;
};
const forced = (file: string, selector: string): Record<string, string> => valuesOf(file, selector, /forced-colors/);

describe('focus indicators', () => {
  it('finds them in every sheet', () => {
    expect(focusRules.length).toBeGreaterThan(180);
  });

  it('are solid 2 px outlines in the focus role, or in a colour with a reason', () => {
    const colours = focusRules.flatMap(({ sheet, selector, body }) =>
      [isRing(body['outline']) ? body['outline'] : '', body['outline-color'] ? `2px solid ${body['outline-color']}` : '']
        .filter(Boolean)
        .map((outline) => ({ name: `${sheet} ${selector}`, outline })),
    );
    const allowed = [RING, ...Object.keys(RING_COLOURS).map((colour) => `2px solid ${colour}`)];
    expect(colours.filter(({ outline }) => !allowed.includes(outline))).toEqual([]);
    expect(allowed.filter((outline) => !colours.some((c) => c.outline === outline))).toEqual([]);
  });

  it('are missing only where something else shows the focus', () => {
    const silent = focusRules.filter(({ body }) => body['outline'] !== undefined && !isRing(body['outline']));
    expect(silent.filter(({ selector }) => !(selector in NO_RING)).map(({ sheet, selector }) => `${sheet} ${selector}`)).toEqual([]);
    expect(Object.keys(NO_RING).filter((selector) => !silent.some((rule) => rule.selector === selector))).toEqual([]);

    const standIns = silent.filter(({ selector }) => NO_RING[selector].startsWith('.'));
    expect(standIns).toHaveLength(6);
    for (const { file, selector } of standIns) {
      expect([selector, valuesOf(file, NO_RING[selector])['outline']]).toEqual([selector, RING]);
    }
  });

  it('made of a shadow or a stroke have a system colour in forced colours', () => {
    const drawn = focusRules.filter(({ body }) => !isRing(body['outline']) && (isRing(body['box-shadow']) || body['stroke']));
    expect([...new Set(drawn.map(({ sheet }) => sheet))].sort()).toEqual(['calendar', 'command-palette', 'gantt-chart', 'notification-center', 'scatter-plot', 'slider', 'toggle-group']);
    for (const { file, selector, body } of drawn) {
      // The thumb of the slider is a part of the input: there the input itself gets the outline.
      const rule = forced(file, selector.replace(/::-(?:webkit-slider|moz-range)-thumb$/, ''));
      expect([selector, body['stroke'] ? rule['stroke'] : rule['outline']]).toEqual([selector, body['stroke'] ? 'Highlight' : '2px solid Highlight']);
    }
  });

  // The edge of a chosen segment is a box-shadow too, so the heavier or the later rule takes the other away.
  it('made of a shadow win over the edge of a chosen element', () => {
    const pairs = focusRules
      .filter(({ selector }) => NO_RING[selector] === 'shadow' && selector.endsWith(':focus-visible'))
      .flatMap(({ file, selector }) => {
        const element = selector.replace(/:focus-visible$/, '');
        const shadows = rulesOf(file)
          .filter(({ at, body }) => at === '' && isRing(body['box-shadow']))
          .flatMap(({ selectors }) => selectors);
        return shadows
          .filter((other) => !other.includes(':focus') && other.startsWith(element) && /^(?:--|[.:[])/.test(other.slice(element.length)))
          .map((other) => ({
            chosen: other,
            wins:
              shadows.includes(`${other}:focus-visible`) ||
              weightOf(selector) > weightOf(other) ||
              (weightOf(selector) === weightOf(other) && shadows.indexOf(selector) > shadows.indexOf(other)),
          }));
      });
    expect(pairs.map(({ chosen }) => chosen)).toEqual(expect.arrayContaining(['.lc-calendar__view-toggle button.active', '.lc-nc__filter--active']));
    expect(pairs.filter(({ wins }) => !wins).map(({ chosen }) => chosen)).toEqual([]);
  });

  it('come with the keyboard only, except in fields and on the skip link', () => {
    const clicked = focusRules.filter(({ selector, body }) => /:focus(?!-)/.test(selector.replace(/:not\([^)]*\)/g, '')) && isRing(body['outline']));
    expect([...new Set(clicked.map(({ sheet }) => sheet))].sort()).toEqual([...RING_AFTER_CLICK].sort());
    expect(valuesOf('styles/index.scss', 'button:focus:not(:focus-visible)')).toEqual({ outline: 'none' });
    expect(valuesOf('styles/index.scss', 'button:focus')).toEqual({});
  });

  it('are not dimmed with the button they belong to, and the button keeps 3:1 at rest', () => {
    const dimmed = focusRules
      .filter(({ selector, body }) => selector.endsWith(':focus-visible') && isRing(body['outline']))
      .map(({ file, sheet, selector, body }) => {
        const opacity = valuesOf(file, selector.replace(/:focus-visible$/, ''))['opacity'] ?? '1';
        const rest = opacity === 'var(--lc-disabled-opacity)' ? DISABLED : Number(opacity);
        return { name: `${sheet} ${selector}`, rest, focused: body['opacity'] };
      })
      // 0 is a button that appears with the focus in its row.
      .filter(({ rest }) => rest > 0 && rest < 1);
    expect(dimmed.length).toBeGreaterThan(0);
    // The weakest pair (a success tone on its soft ground) has 3.31:1 at 0.75, and 3.03:1 at 0.7.
    expect(dimmed.filter(({ rest, focused }) => focused !== '1' || rest < 0.75)).toEqual([]);
  });

  it('surround the whole rich-text editor while one of its two surfaces has the focus', () => {
    const file = 'rich-text-editor/rich-text-editor.component.scss';
    const frame = '.lc-rich-text-editor:has(.lc-rich-text-editor__rich:focus-visible, .lc-rich-text-editor__textarea:focus-visible)';
    expect(valuesOf(file, frame)).toMatchObject({ outline: RING });
    expect(valuesOf(file, '.lc-rich-text-editor__rich')['outline']).toBe('none');
    expect(valuesOf(file, '.lc-rich-text-editor__textarea')['outline']).toBe('none');
  });
});

describe('the border of a field', () => {
  /** [sheet, field]: the hover darkens the border. */
  const fields: [string, string][] = [
    ['textarea/textarea.component.scss', '.lc-textarea--outline'],
    ['textarea/textarea.component.scss', '.lc-textarea--filled'],
    ['datepicker/datepicker.component.scss', '.lc-datepicker'],
    ['datepicker/datepicker.component.scss', '.lc-datepicker.lc-datepicker--filled'],
    ['input/input.component.scss', '.input-container'],
    ['select/select.component.scss', '.lc-select'],
    ['select/select.component.scss', '.lc-select.lc-select--filled'],
    ['search-input/search-input.component.scss', '.search-input'],
    ['tag-input/tag-input.component.scss', '.lc-tag-input__container'],
    ['date-range-picker/date-range-picker.component.scss', '.lc-drp__field'],
    ['choice-prompt/choice-prompt.component.scss', '.lc-choice-prompt__input'],
  ];

  // The hover rule is the more specific one: without the exclusion a focused or wrong
  // field would lose its colour under the pointer.
  it.each(fields)('%s %s darkens under the pointer, not while it is focused', (file, field) => {
    const hovers = rulesOf(file).filter((rule) => rule.selectors.some((selector) => selector.startsWith(`${field}:hover`)));
    expect(hovers).toHaveLength(1);
    expect(hovers[0].body['border-color']).toBe('var(--lc-ink-2)');
    expect(hovers[0].selectors).toHaveLength(1);
    expect(hovers[0].selectors[0]).toMatch(/:not\((?::focus|:focus-within|[\w.-]+--focused)\)/);
    const hasError = rulesOf(file).some((rule) => rule.selectors.some((selector) => /^(?:\.lc-(?:textarea|datepicker|select)--error|\.input-container\.input-invalid)/.test(selector)));
    if (hasError) expect(hovers[0].selectors[0]).toMatch(/:not\(\.[\w-]+(?:--error|-invalid)\)/);
  });

  it('is found by its selectors', () => {
    expect(splitSelectors('.a:not(.b, .c), .d')).toEqual(['.a:not(.b, .c)', '.d']);
  });
});
