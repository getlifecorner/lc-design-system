import { resolve } from 'path';
import { compile } from 'sass';
import { componentSheets, rulesOf, valuesOf, type CssRule } from '../testing/css-rules';

/**
 * The areas to touch. A control that stays smaller than 44 px gets a transparent
 * `::before` around it, so the visible box keeps its size; a dense toolbar has real
 * 44 px buttons. Read from the compiled SCSS, jsdom has no layout.
 */
const TOUCH = 'var(--lc-touch)';
const CLOSE = `min(${TOUCH}, 44px)`;
const CLOSE_GROUND = 'min(2rem, 32px)';
const root = (value: string): number => (value.endsWith('rem') ? parseFloat(value) * 16 : parseFloat(value));

/** An inset that makes the area at least 44 px, whatever the size of the control … */
const GROWS = /^min\((?:0px|-[\d.]+rem), \(100% - (?:44px|var\(--lc-touch\))\) \/ 2\)$/;
/** … or exactly 44 px, from the middle or from a fixed size of the control. */
const CENTRED = /^calc\(50% - var\(--lc-touch\) \/ 2\)$/;
const FROM_SIZE = /^calc\(\(([\d.]+)rem - var\(--lc-touch\)\) \/ 2\)$/;

interface HitArea {
  readonly file: string;
  readonly host: string;
  readonly rule: CssRule;
}

const areas: HitArea[] = componentSheets.flatMap((file) =>
  rulesOf(file)
    .filter((rule) => rule.body['position'] === 'absolute' && /--lc-touch|44px/.test(JSON.stringify(rule.body)))
    .flatMap((rule) => rule.selectors.filter((selector) => /::(?:before|after)$/.test(selector)).map((selector) => ({ file, host: selector.replace(/::\w+$/, ''), rule }))),
);

/** The classes of the last part of a selector, with the block of each modifier. */
function classesOf(selector: string): Set<string> {
  const last = selector.replace(/:not\([^)]*\)/g, '').split(/[\s>+~]+/).pop() ?? '';
  return new Set([...last.matchAll(/\.([\w-]+)/g)].flatMap(([, name]) => [name, name.replace(/--[\w-]+$/, '')]));
}

describe('hit areas around small controls', () => {
  // 4.0: ten controls (calendar, file upload, log levels, notifications) are 44 px
  // themselves on phones and need no area around them any more.
  it('are found', () => {
    expect(areas.length).toBeGreaterThan(25);
  });

  it('are 44 px or the control’s own size in both directions', () => {
    const wrong = areas.filter(({ file, host, rule }) => {
      const { inset, top, bottom } = rule.body;
      const inline = inset ?? rule.body['inset-inline'];
      const block = inset ?? rule.body['inset-block'] ?? (top === bottom ? top : undefined);
      return [inline, block].some((value, axis) => {
        if (value === undefined) return true;
        const [, size] = value.match(FROM_SIZE) ?? [];
        // Built on a fixed size: the control has to have exactly this one.
        if (size) return valuesOf(file, host)[axis === 0 ? 'width' : 'height'] !== `${size}rem`;
        return !GROWS.test(value) && !CENTRED.test(value);
      });
    });
    expect(wrong.map(({ file, host, rule }) => [file, host, rule.body])).toEqual([]);
  });

  it('paint nothing', () => {
    const allowed = /^(?:content|position|inset(?:-inline|-block)?|top|bottom|z-index|border-radius)$/;
    expect(areas.filter(({ rule }) => rule.body['content'] !== '""' || Object.keys(rule.body).some((name) => !allowed.test(name))).map(({ host, rule }) => [host, rule.body])).toEqual([]);
  });

  // Without it the area is placed in the next positioned ancestor and covers that one.
  it('belong to a positioned control', () => {
    const isPositioned = (rule: CssRule): boolean => /^(?:relative|absolute|sticky|fixed)$/.test(rule.body['position'] ?? '');
    const free = areas.filter(({ file, host }) => {
      const classes = classesOf(host);
      const names = (selector: string): boolean => {
        const own = [...classesOf(selector)];
        return selector === host || (own.length > 0 && !/::(?!ng-deep)/.test(selector) && own.every((name) => classes.has(name)));
      };
      return !rulesOf(file).some((rule) => isPositioned(rule) && rule.selectors.some(names));
    });
    // The select inside an assignment brings its position from its own sheet.
    expect(isPositioned(rulesOf('select/select.component.scss').find((rule) => rule.selectors.includes('.lc-select__clear')) as CssRule)).toBe(true);
    expect(free.map(({ host }) => host)).toEqual([':host ::ng-deep .lc-assignment--sm .lc-select--sm .lc-select__clear']);
  });
});

describe('the touch measures of the foundation', () => {
  // The measures are one mixin for a phone and a coarse pointer: every control height
  // (the md field, the buttons, the rows) becomes 44 px, the focusable rows 48 px.
  it('below 1024 px and on a coarse pointer every control height is 44 px, and the large one 48 px', () => {
    const text = compile(resolve(__dirname, '_foundation.scss')).css;
    const at = text.indexOf('@media (max-width: 1023.98px), (pointer: coarse)');
    expect(at).toBeGreaterThan(-1);
    const block = text.slice(at, text.indexOf('}\n}', at));
    expect(block).toMatch(/--lc-control-height: 44px;/);
    expect(block).toMatch(/--lc-control-height-(?:xs|sm): 44px;/);
    expect(block).toMatch(/--lc-control-height-lg: 48px;/);
    expect(block).toMatch(/--lc-row-height: 48px;/);
  });
});

describe('controls whose neighbours leave no room for 44 px', () => {
  // WCAG 2.5.8: 24 px. The row of chips above and below starts right after it.
  it('the × of a tag has 24 px around its 16 px', () => {
    const file = 'tag-input/tag-input.component.scss';
    const { width, height, position } = valuesOf(file, '.lc-tag-input__tag-remove');
    expect([width, height, position]).toEqual(['16px', '16px', 'relative']);
    const { inset } = valuesOf(file, '.lc-tag-input__tag-remove::before');
    expect(root(width) - 2 * root(inset)).toBe(24);
  });

  // A box and no `::before`: checkers read the size of the element itself. The margin
  // takes the 2 px back, so the hover fill (content-box) and the layout stay at 20 px.
  it('the × of a select is a 24 px box that takes 20 px in the layout', () => {
    const file = 'select/select.component.scss';
    const clear = valuesOf(file, '.lc-select__clear');
    // 4.2: the box stops at 24 px, also with enlarged text.
    expect([clear['width'], clear['height']]).toEqual(['min(1.5rem, 24px)', 'min(1.5rem, 24px)']);
    expect(clear['margin']).toBe(`calc(-1 * ${clear['padding']})`);
    expect(clear['padding']).toBe('min(0.125rem, 2px)');
    expect(clear['background-clip']).toBe('content-box');
    expect(valuesOf(file, '.lc-select__clear:focus-visible')['outline-offset']).toBe('0');
    expect(valuesOf(file, '.lc-select__clear:hover')['background-clip']).toBeUndefined();
  });

  // The area of a segment reaches 3 px over its plate, as far as the padding of the group
  // (a plate has 38 px or more to touch, see the measures above). In rows 2 px apart a tap
  // on the edge of a plate selected the option of the next row (4.1).
  it.each([
    ['toggle-group', '.lc-toggle-group', '.lc-toggle-group__btn'],
    ['calendar', '.lc-calendar__view-toggle', '.lc-calendar__view-toggle button'],
    ['notification-center', '.lc-nc__filters', '.lc-nc__filter'],
  ])('the segments of the %s leave their rows as far apart as their areas reach', (name, group, segment) => {
    const file = `${name}/${name}.component.scss`;
    const TOUCHED = /^@media \(pointer: coarse\)$/;
    // In px: `--lc-touch` grows with the text, and the areas would grow over the next row.
    expect(valuesOf(file, `${segment}::before`, TOUCHED)).toEqual({ 'inset-block': 'min(-3px, (100% - 44px) / 2)' });
    expect(valuesOf(file, segment, TOUCHED)['min-inline-size']).toBe('44px');
    expect(valuesOf(file, group, TOUCHED)).toEqual({ 'row-gap': '6px' });
    // With a mouse the rows stand 2 px apart: the areas lie under the segments, or they would
    // take the lowest pixel of the row above (4.2).
    expect(valuesOf(file, group)['isolation']).toBe('isolate');
    expect(valuesOf(file, `${segment}::before`)['z-index']).toBe('-1');
  });

  // 28 px, 4 px apart: 44 px wide areas would lie over the edge of the next tool. They
  // are 44 px high and meet in the middle of the gap, so each face takes its own taps.
  it('the tools of the log viewer have 28 px and an area up to the middle of the gap', () => {
    const file = 'log-viewer/log-viewer.component.scss';
    const TOOL = '.lc-log-viewer__tool-btn';
    const PHONE = /^@media \(max-width: 1023\.98px\)$/;
    expect(valuesOf(file, TOOL)).toMatchObject({ width: '28px', height: '28px' });
    const half = root(valuesOf(file, '.lc-log-viewer__toolbar-left')['gap']) / 2;
    expect(root(valuesOf(file, `${TOOL} + ${TOOL}::before`, PHONE)['inset-inline-start'])).toBe(-half);
    expect(root(valuesOf(file, `${TOOL}:has(+ ${TOOL})::before`, PHONE)['inset-inline-end'])).toBe(-half);
    expect(valuesOf(file, `${TOOL}::before`, PHONE)['inset-block']).toBe('min(0px, (100% - 44px) / 2)');
    // Tools that wrap keep the 16 px that areas 44 px high need between two rows.
    for (const row of ['.lc-log-viewer__toolbar', '.lc-log-viewer__toolbar-left']) {
      const { gap, 'row-gap': own } = valuesOf(file, row);
      expect([row, valuesOf(file, row)['flex-wrap'], root(own ?? gap.split(' ')[0])]).toEqual([row, 'wrap', 44 - 28]);
    }
  });
});

describe('dense toolbars', () => {
  // 4.0: as high as an sm control: 32 px beside a mouse, 44 px to touch.
  it('the buttons of the rich-text editor follow the sm control, 44 px to touch', () => {
    const SM = 'var(--lc-control-height-sm)';
    const file = 'rich-text-editor/rich-text-editor.component.scss';
    const button = valuesOf(file, '.lc-rich-text-editor__toolbar-btn');
    expect([button['width'], button['height']]).toEqual([SM, SM]);
    const mode = valuesOf(file, '.lc-rich-text-editor__mode-btn');
    expect([mode['min-width'], mode['min-height']]).toEqual([SM, SM]);
  });

  it('the tools of the document viewer are 44 px, and its toolbar stays on one line (the name gives way)', () => {
    const file = 'document-viewer/document-viewer.component.scss';
    const button = valuesOf(file, '.doc-viewer__btn');
    expect([button['width'], button['height']]).toEqual([TOUCH, TOUCH]);
    expect(valuesOf(file, '.doc-viewer__toolbar')['flex-wrap']).toBe('nowrap');
    expect(valuesOf(file, '.doc-viewer__toolbar-left')).toMatchObject({ flex: '1 1 10rem', 'min-width': '0' });
    expect(valuesOf(file, '.doc-viewer__toolbar-right')).toMatchObject({ 'flex-wrap': 'nowrap', 'justify-content': 'flex-end', 'flex-shrink': '0' });
  });

  // 4.0: the filters are the kit's switch and wrap instead of scrolling, so nothing cuts
  // off their areas: 32 px beside a mouse, 44 px to touch, with the 3 px of the switch.
  it('the filters of the notification center are a switch as high as an sm control', () => {
    const file = 'notification-center/notification-center.component.scss';
    expect(valuesOf(file, '.lc-nc__filter')['min-height']).toBe('calc(var(--lc-control-height-sm) - 6px)');
    expect(valuesOf(file, '.lc-nc__filter::before')['inset-block']).toBe('-3px');
    expect(valuesOf(file, '.lc-nc__filters')).toMatchObject({ padding: '3px', 'flex-wrap': 'wrap' });
    expect(valuesOf(file, '.lc-nc__item-dismiss')).toMatchObject({ 'inline-size': CLOSE, 'block-size': CLOSE });
  });

  // 4.0: one × for a dialog, a drawer, a toast, a next step and a notification: the part `close`.
  // 4.2: it stays 44 px and 32 px with enlarged text too (`parts.spec.ts` has the reason).
  it.each([
    ['modal/modal.component.scss', '.lc-modal__close'],
    ['drawer/drawer.component.scss', '.lc-drawer__close'],
    ['toast/toast.component.scss', '.lc-toast__close'],
    ['next-step-card/next-step-card.component.scss', '.lc-next-step-card__dismiss'],
    ['notification-center/notification-center.component.scss', '.lc-nc__item-dismiss'],
  ])('the × of %s is a 44 px target with a 32 px ground', (file, selector) => {
    expect(valuesOf(file, selector)).toMatchObject({
      'inline-size': CLOSE,
      'block-size': CLOSE,
      padding: `calc((${CLOSE} - ${CLOSE_GROUND}) / 2)`,
      'background-clip': 'content-box',
      color: 'var(--lc-ink-3)',
    });
    expect(valuesOf(file, `${selector}:focus-visible`)['outline-offset']).toBe(`calc(-1 * (${CLOSE} - ${CLOSE_GROUND}) / 2)`);
  });

  // A row that scrolls cuts off what stands out of it, so it is as high as the areas.
  it('the levels of the log stand in a row that holds their areas', () => {
    // 4.0: 8 px above and below as before; at the sides the edge of the text below it.
    expect(valuesOf('log-viewer/log-viewer.component.scss', '.lc-log-viewer__toolbar')['padding']).toBe('0.5rem calc(var(--_lc-part-in, 0.75rem) - 0.25rem)');
  });
});

// 4.3: in a month the number stands 4 px from the corner of its cell. An area of 44 px around
// its middle reached 4 px into the day above and into the day before.
describe('the days of a month in the calendar', () => {
  const file = 'calendar/calendar.component.scss';
  const NUMBER = '.lc-calendar__day-number';
  const TOUCHED = /^@media \(max-width: 1023\.98px\), \(pointer: coarse\)$/;
  const CORNER = /^-(\d+)px min\(0px, 100% - (\d+)px\)$/;

  it('the area starts at the corner of the cell and is 44 px in both directions', () => {
    const padding = root(valuesOf(file, '.lc-calendar__day-cell')['padding']);
    const area = valuesOf(file, `${NUMBER}::before`, TOUCHED);
    expect(area['inset-inline']).toBe(area['inset-block']);
    const [, out, rest] = (area['inset-block'].match(CORNER) ?? []).map(Number);
    expect(out).toBe(padding);
    // From the corner to the end of the area: the 4 px, the number and what stands out of it.
    expect(out + rest).toBe(44);
  });

  it('an event below the number lies above the area and keeps its own taps', () => {
    for (const below of ['.lc-calendar__event-dot', '.lc-calendar__more']) {
      expect([below, valuesOf(file, `${NUMBER} ~ ${below}`, TOUCHED)]).toEqual([below, { position: 'relative' }]);
    }
  });

  it('in a narrow calendar the area is the cell, as before', () => {
    expect(valuesOf(file, `${NUMBER}::before`, /^@container lc-calendar \(max-width: 40rem\)$/)).toEqual({ inset: '0' });
  });
});
