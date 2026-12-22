import { resolve } from 'path';
import { compile } from 'sass';

/**
 * 3.65 (request 090, AC-22, B-9, and four controls the design's sweep found):
 * touch targets below 1024 px. jsdom lays nothing out, so the rules are read
 * from the compiled sheets; the hit boxes are measured on the stories.
 *
 * Where rows touch each other the control grows (`min-block-size: 44px` with
 * its border). Where a control has room it gets HL, the hit layer: positioned,
 * with an unpainted, centred `::before` of at least 44 × 44 CSS px.
 * From 1024 px nothing changes: no rule here stands outside the query.
 */
const sheets = new Map<string, string>();
const css = (file: string): string => {
  if (!sheets.has(file)) sheets.set(file, compile(resolve(__dirname, file)).css);
  return sheets.get(file) as string;
};
const BELOW = /@media \(max-width: 1023\.98px\) \{/g;
/** A sheet split into its `@media (max-width: 1023.98px)` block bodies and the rest. */
const split = (file: string): { below: string; outside: string } => {
  const text = css(file);
  const inner: string[] = [];
  let rest = '';
  let from = 0;
  for (const match of text.matchAll(BELOW)) {
    const at = match.index as number;
    let depth = 0;
    let end = at + match[0].length - 1;
    for (; end < text.length; end++) {
      if (text[end] === '{') depth++;
      else if (text[end] === '}' && --depth === 0) break;
    }
    inner.push(text.slice(at + match[0].length, end));
    rest += text.slice(from, at);
    from = end + 1;
  }
  return { below: inner.join('\n'), outside: rest + text.slice(from) };
};
/** One rule's declarations inside the below-1024 blocks (selector list as compiled). */
const rule = (file: string, selector: string): string => {
  const text = split(file).below;
  const at = text.indexOf(`  ${selector} {`);
  expect([file, selector, at >= 0]).toEqual([file, selector, true]);
  return text.slice(at, text.indexOf('}', at));
};
const HL_BEFORE = /content: "";\s*position: absolute;\s*inset-block: min\(0px, \(100% - 44px\) \/ 2\);\s*inset-inline: min\(0px, \(100% - 44px\) \/ 2\);/;

describe('touch targets below 1024 px (3.65, request 090)', () => {
  describe('controls that grow to 44 px with their border', () => {
    it.each([
      ['tabs/tabs.component.scss', '.lc-tabs__tab'],
      ['menu/menu.component.scss', '.lc-menu__item,\n  .lc-menu__dropdown--sm .lc-menu__loading'],
      ['filter-bar/filter-bar.component.scss', '.lc-filter-bar__toggle-btn'],
      ['select/select.component.scss', '.lc-select__option,\n  .lc-select__search-input'],
      ['combobox/combobox.component.scss', '.lc-combobox__option'],
      ['list/list.component.scss', '.lc-list--clickable .lc-list__item'],
      ['accordion/accordion.component.scss', '.lc-accordion--sm > :where(.lc-accordion__heading) > .lc-accordion__header'],
      ['stage-list/stage-list.component.scss', '.lc-stage-list__interactive'],
    ])('%s: %s', (file, selector) => {
      expect(rule(file, selector)).toMatch(/box-sizing: border-box;\s*min-block-size: 44px;/);
      expect(split(file).outside).not.toMatch(/min-block-size: 44px/);
    });

    it('a filter-bar toggle is 44 px wide too', () => {
      expect(rule('filter-bar/filter-bar.component.scss', '.lc-filter-bar__toggle-btn')).toMatch(/min-inline-size: 44px;/);
    });

    it('clickable stages take the height from the gap between them', () => {
      const file = 'stage-list/stage-list.component.scss';
      const list = '.lc-stage-list:has(> .lc-stage-list__row > .lc-stage-list__interactive)';
      expect(rule(file, list)).toMatch(/--lc-stage-gap: 4px;/);
      expect(rule(file, `${list}.lc-stage-list--sm`)).toMatch(/--lc-stage-gap: 0px;/);
      expect(rule(file, '.lc-stage-list__interactive')).toMatch(/justify-content: center;/);
    });

    it('the chat message field: 44 px, one line centred at any text size', () => {
      const file = 'chat/chat.component.scss';
      expect(rule(file, '.lc-chat__input')).toMatch(
        /min-block-size: 44px;\s*padding-block: max\(var\(--spacing-1, 0\.25rem\), \(44px - 1lh\) \/ 2\);/,
      );
      // From 1024 px the field keeps its padding.
      expect(split(file).outside).toMatch(/\.lc-chat__input \{[^}]*padding: var\(--spacing-1, 0\.25rem\) var\(--spacing-2, 0\.5rem\);/);
      // The padding is the field's own; the automatic height still counts it.
      expect(css(file)).toMatch(/\.lc-chat__input \{[^}]*box-sizing: border-box;/);
    });
  });

  describe('controls with a hit layer', () => {
    it("the sidenav drawer's close button", () => {
      const file = 'sidenav/sidenav.component.scss';
      expect(rule(file, '.lc-sidenav__close::before')).toMatch(HL_BEFORE);
      expect(css(file)).toMatch(/\.lc-sidenav__close \{[^}]*position: (?:absolute|relative);/);
    });

    it('a clickable chip, its action and its ×', () => {
      const file = 'chip/chip.component.scss';
      expect(rule(file, '.lc-chip--clickable,\n  .lc-chip__action')).toMatch(/position: relative;/);
      expect(
        rule(
          file,
          '.lc-chip--clickable:not(.lc-chip--split)::before,\n  .lc-chip__action::before,\n  .lc-chip__delete::before,\n  .lc-chip--split .lc-chip__delete::before',
        ),
      ).toMatch(HL_BEFORE);
    });

    it("the card toggle: the layer over the head is never lower than 44 px, and `sm` keeps its own", () => {
      const file = 'card/card.component.scss';
      expect(rule(file, '.card__toggle::after')).toMatch(/inset-block: min\(0px, \(100% - 44px\) \/ 2\);/);
      // (0,2,1) beats (0,1,1) also below 1024 px.
      expect(split(file).outside).toMatch(/\.card-header-sm \.card__toggle::after \{\s*inset: -6px 0 -7px;\s*\}/);
    });
  });

  it('chip: the × beside an action is a 24 × 24 px box at every width, out of the layout again', () => {
    const { outside } = split('chip/chip.component.scss');
    const at = outside.indexOf('\n.lc-chip--split .lc-chip__delete {');
    expect(at).toBeGreaterThan(-1);
    const block = outside.slice(at, outside.indexOf('}', at));
    expect(block).toMatch(/--_pad: calc\(\(1\.5rem - 1em\) \/ 2\);/);
    expect(block).toMatch(/inline-size: 1\.5rem;\s*block-size: 1\.5rem;/);
    expect(block).toMatch(/margin-block: calc\(-1 \* var\(--_pad\)\);/);
    expect(outside).toMatch(/\.lc-chip--split \.lc-chip__delete::before \{\s*content: none;/);
    expect(outside).toMatch(/\.lc-chip--split \.lc-chip__delete:focus-visible \{\s*outline-offset: calc\(2px - var\(--_pad\)\);/);
  });

  it('no layer paints: no rule of the hit layers sets a colour, border or shadow', () => {
    for (const file of ['sidenav/sidenav', 'chip/chip', 'button/button', 'card/card']) {
      const { below } = split(`${file}.component.scss`);
      expect([file, below.length > 0]).toEqual([file, true]);
      expect([file, below.match(/^.*\b(?:background|border(?!-box)|box-shadow|color)\b.*:.*$/gm)]).toEqual([file, null]);
    }
  });
});
