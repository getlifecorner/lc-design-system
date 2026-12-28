import { componentSheets, rulesOf, type CssRule } from '../testing/css-rules';

/**
 * A clamp hides what doesn't fit, and two lines that hold a title at 100 % hold a third of
 * it at 200 %. So every `-webkit-line-clamp` of the kit is released inside
 * `mix.enlarged-text` (from 125 % text), or stands here with the reason why it stays.
 */
const KEPT: Record<string, { selector: RegExp; reason: string }> = {
  'typography/typography.component.scss': { selector: /--clamp-\d$/, reason: 'the input `truncate` is the choice of the page' },
  'page-header/page-header.component.scss': { selector: /subtitle/, reason: 'only with the hook `--lc-page-header-subtitle-line-clamp`, the choice of the page' },
  'card/card.component.scss': { selector: /title/, reason: '`truncateTitle` is the choice of the page; from 125 % text it shows two lines instead of one' },
  'calendar/calendar.component.scss': {
    selector: /event-title/,
    reason: 'a block of the time grid is as high as its time and shows the lines that fit, with the whole name in `title` and in its accessible name; where a one-hour event has no room for it the list of the events stands instead',
  },
  'gantt-chart/gantt-chart.component.scss': { selector: /name|label/, reason: 'released by the class `lc-gantt--enlarged`: the names are measured, at most six lines' },
};

const ENLARGED = /--_lc-text-enlarged/;
const clampOf = (rule: CssRule): string | undefined => rule.body['-webkit-line-clamp'];
const OFF = /^(none|unset|initial)$/;

/** The class of the element a selector ends at: `.a:hover > .b__name:not(.c)` → `b__name`. */
const elementOf = (selector: string): string => {
  const plain = selector.replace(/:(?:not|is|where|has)\((?:[^()]|\([^()]*\))*\)/g, '');
  return [...(plain.split(/[\s>+~]+/).pop() ?? '').matchAll(/\.([\w-]+)/g)][0]?.[1] ?? plain;
};

interface Clamp {
  readonly sheet: string;
  readonly selector: string;
  readonly released: boolean;
}

const clamps: Clamp[] = componentSheets.flatMap((sheet) => {
  const rules = rulesOf(sheet);
  const released = new Set(rules.filter((rule) => ENLARGED.test(rule.at) && OFF.test(clampOf(rule) ?? '')).flatMap((rule) => rule.selectors.map(elementOf)));
  return rules
    .filter((rule) => clampOf(rule) && !OFF.test(clampOf(rule) as string))
    .flatMap((rule) => rule.selectors.map((selector) => ({ sheet, selector, released: released.has(elementOf(selector)) })));
});

const isKept = ({ sheet, selector }: Clamp): boolean => !!KEPT[sheet]?.selector.test(selector);

describe('texts with a limit of lines', () => {
  it('finds the clamps of the kit', () => {
    expect(new Set(clamps.map((clamp) => clamp.sheet)).size).toBeGreaterThanOrEqual(8);
  });

  it('show every line with enlarged text, or are listed with a reason', () => {
    expect(clamps.filter((clamp) => !clamp.released && !isKept(clamp)).map(({ sheet, selector }) => `${sheet}: ${selector}`)).toEqual([]);
  });

  it('keeps no reason that is not needed', () => {
    const needed = new Set(clamps.filter((clamp) => !clamp.released && isKept(clamp)).map((clamp) => clamp.sheet));
    expect(Object.keys(KEPT).filter((sheet) => !needed.has(sheet))).toEqual([]);
  });
});
