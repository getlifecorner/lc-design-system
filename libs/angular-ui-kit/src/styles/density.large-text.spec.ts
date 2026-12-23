import { compile } from 'sass';
import { readdirSync, readFileSync } from 'fs';
import { join, resolve } from 'path';

/**
 * 3.60.1 (request 084, life-os G-WP6 and G-WP7): below 481 px the insets stop
 * at their value at a 16 px root, so a larger text size doesn't take the
 * column's width. jsdom resolves neither media queries nor `min()`, so the
 * rules are read from the compiled CSS and computed here for both root sizes.
 */
const LIB = resolve(__dirname, '../lib');
const QUERY = '@media (max-width: 480.98px)';
/** What the mixin `enlarged-text` writes (D-13). */
const ENLARGED = '@container style(--_lc-text-enlarged: 1px)';
const SELECTORS = [':root', '[data-density=compact]', '[data-density=cosy]', '[data-density=comfortable]'];
const STEPS = ['xs', 'sm', 'md', 'lg', 'xl'];

/** Content of every block of `query` in the CSS, and the CSS without them. */
function cut(css: string, query: string): { inside: string; outside: string } {
  let inside = '';
  let outside = css;
  for (let start = outside.indexOf(query); start >= 0; start = outside.indexOf(query)) {
    let depth = 0;
    let end = outside.indexOf('{', start);
    const open = end;
    do {
      if (outside[end] === '{') depth++;
      if (outside[end] === '}') depth--;
      end++;
    } while (depth > 0);
    inside += outside.slice(open + 1, end - 1);
    outside = outside.slice(0, start) + outside.slice(end);
  }
  return { inside, outside };
}

/** `enlarged`: the rules behind the enlarged-text query; `capped`: those below 481 px; `base`: the rest. */
function split(css: string): { capped: string; base: string; enlarged: string } {
  const { inside: enlarged, outside } = cut(css, ENLARGED);
  const { inside: capped, outside: base } = cut(outside, QUERY);
  return { capped, base, enlarged };
}

/** Declarations of the rule with exactly this selector. */
function declarations(css: string, selector: string): Record<string, string> {
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, selectors]) =>
    selectors
      .replace(/\/\*[\s\S]*?\*\/|@charset [^;]+;/g, '')
      .split(',')
      .some((s) => s.trim() === selector),
  );
  expect(rules.length).toBeGreaterThan(0);
  return Object.fromEntries(
    rules.flatMap(([, , body]) => [...body.matchAll(/([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()])),
  );
}

/** `min(<rem>rem, <px>px)` → px at a root font size. */
function px(value: string, root: number): number {
  const match = value.match(/^min\(([\d.]+)rem, ([\d.]+)px\)$/);
  expect(match).not.toBeNull();
  return Math.min(Number(match?.[1]) * root, Number(match?.[2]));
}

describe('Insets at large text below 481 px (request 084)', () => {
  describe('density padding tokens', () => {
    const source = compile(resolve(__dirname, '_density.scss')).css;
    const { capped, base } = split(source);

    it('re-declares the steps once, after the base blocks, in the same order', () => {
      expect(source.split(QUERY)).toHaveLength(2);
      const start = source.indexOf(QUERY);
      const after = SELECTORS.map((s) => source.indexOf(`${s} {`, start));
      expect(after.every((i) => i > start)).toBe(true);
      expect([...after].sort((a, b) => a - b)).toEqual(after);
      for (const s of SELECTORS) expect(source.lastIndexOf(`${s} {`, start)).toBeGreaterThan(-1);
    });

    it.each(SELECTORS)('%s: each step is min(<its rem>, <the same value in px>)', (selector) => {
      const steps = declarations(capped, selector);
      const rem = declarations(base, selector);
      expect(Object.keys(steps)).toEqual(STEPS.map((s) => `--lc-density-padding-${s}`));
      for (const step of STEPS) {
        const name = `--lc-density-padding-${step}`;
        const value = Number(rem[name].match(/^([\d.]+)rem$/)?.[1]);
        expect(steps[name]).toBe(`min(${rem[name]}, ${value * 16}px)`);
        // Same at 100 % and 200 % text; a smaller root keeps the rem value.
        expect(px(steps[name], 16)).toBe(value * 16);
        expect(px(steps[name], 32)).toBe(value * 16);
        expect(px(steps[name], 12)).toBe(value * 12);
      }
    });

    it('leaves the gaps to the text size', () => {
      expect(capped).not.toMatch(/-gap/);
    });
  });

  describe('components', () => {
    const css = (file: string) => split(compile(resolve(LIB, file)).css);

    it.each([
      ['page-header/page-header.component.scss', '.lc-page-header--size-compact', '--lc-density-padding-md'],
      ['page-header/page-header.component.scss', '.lc-page-header--size-secondary', '--lc-density-padding-md'],
      ['page-header/page-header.component.scss', '.lc-page-header--size-comfortable', '--lc-density-padding-md'],
      ['toolbar/toolbar.component.scss', '.lc-toolbar--density-compact', '--lc-density-padding-sm'],
      ['toolbar/toolbar.component.scss', '.lc-toolbar--density-compact', '--lc-density-padding-md'],
      ['toolbar/toolbar.component.scss', '.lc-toolbar--density-cosy', '--lc-density-padding-sm'],
      ['toolbar/toolbar.component.scss', '.lc-toolbar--density-cosy', '--lc-density-padding-md'],
      ['toolbar/toolbar.component.scss', '.lc-toolbar--density-comfortable', '--lc-density-padding-sm'],
      ['toolbar/toolbar.component.scss', '.lc-toolbar--density-comfortable', '--lc-density-padding-md'],
    ])('%s %s caps its own %s', (file, selector, name) => {
      const { capped, base } = css(file);
      const rem = declarations(base, selector)[name];
      expect(declarations(capped, selector)[name]).toBe(`min(${rem}, ${parseFloat(rem) * 16}px)`);
    });

    it('every component that sets a padding step in rem caps it too', () => {
      const own = readdirSync(LIB, { recursive: true, encoding: 'utf8' })
        .filter((f) => f.endsWith('.component.scss') && /--lc-density-padding-\w+:\s*[\d.]+rem/.test(readFileSync(join(LIB, f), 'utf8')))
        .map((f) => f.replace(/\\/g, '/'))
        .sort();
      expect(own).toEqual(['page-header/page-header.component.scss', 'toolbar/toolbar.component.scss']);
    });

    it('caps the soft next-step card in its narrow layout, after the rem rule', () => {
      const source = compile(resolve(LIB, 'next-step-card/next-step-card.component.scss')).css;
      const narrow = source.indexOf('@container lc-next-step-card (width < 30rem)');
      const wide = source.indexOf('@container lc-next-step-card (width >= 30rem)');
      const rem = source.indexOf('padding: 1.5rem;', narrow);
      const cap = source.indexOf(QUERY);
      expect(narrow).toBeGreaterThan(-1);
      expect(rem).toBeGreaterThan(narrow);
      expect(cap).toBeGreaterThan(rem);
      expect(cap).toBeLessThan(wide);
      expect(declarations(split(source).capped, '.lc-next-step-card--soft')['padding']).toBe('min(1.5rem, 24px)');
    });

    it('caps the bleed of the header rows and of the modal × with the padding they bleed into', () => {
      const header = css('header/header.component.scss').capped;
      for (const row of ['.lc-header__context-info--row', '.lc-header--has-nav .lc-header__nav']) {
        expect(declarations(header, row)).toEqual({ '--spacing-3': 'min(0.75rem, 12px)' });
      }
      expect(declarations(css('modal/modal.component.scss').capped, '.lc-modal__close')).toEqual({ '--spacing-2': 'min(0.5rem, 8px)' });
    });

    it('lets the badge wrap under a truncated card title, with no minimum at 100 % text (D-7)', () => {
      const { capped, base } = css('card/card.component.scss');
      expect(declarations(capped, '.card-truncate-title .card__title-row')).toEqual({ 'flex-wrap': 'wrap' });
      expect(declarations(capped, '.card-truncate-title .card__title')).toEqual({
        flex: '1 1 0',
        'min-width': 'min(100%, (1rem - 16px) * 6)',
        'max-width': 'max-content',
      });
      expect(declarations(base, '.card-truncate-title .card__title')['min-width']).toBe('0');
    });

    it('stops the side padding of the button sizes, before the shapes with their own padding (D-9)', () => {
      const source = compile(resolve(LIB, 'button/button.component.scss')).css;
      const { capped, base } = split(source);
      for (const [size, step, cap] of [['xs', 2, 8], ['sm', 3, 12], ['md', 4, 16], ['lg', 6, 24]]) {
        expect(declarations(capped, `.btn-${size}`)).toEqual({ 'padding-inline': `min(var(--spacing-${step}), ${cap}px)` });
        // 4.0: above 480 px sm, md and lg take the side padding from the control height; xs keeps its step.
        const wide = size === 'xs' ? /^var\(--spacing-1\) var\(--spacing-2\)$/ : /^0\.\d+rem calc\(var\(--lc-control-height(-small)?, 2(\.25)?rem\) \* 0\.\d+\)$/;
        expect(declarations(base, `.btn-${size}`)['padding']).toMatch(wide);
        expect(cap).toBe(Number(step) * 4);
      }
      // `.btn-inline` has the same weight, so the order decides; the other shapes weigh more.
      const at = source.indexOf('.btn-xs {', source.indexOf(QUERY));
      expect(at).toBeGreaterThan(source.indexOf('\n.btn-lg {'));
      expect(at).toBeLessThan(source.indexOf('\n.btn-inline {'));
      for (const shape of ['.btn-icon-only.btn-lg {', '.btn-link.btn-flush:not(.btn-icon-only, .btn-inline) {', '.btn.btn-row {']) {
        expect(source).toContain(`\n${shape}`);
      }
    });

    it('wraps the start and end group of a wrapping toolbar, at every width (D-8)', () => {
      const { base } = css('toolbar/toolbar.component.scss');
      for (const group of ['start', 'end']) {
        expect(declarations(base, `.lc-toolbar--wrap > .lc-toolbar__${group}`)).toEqual({
          flex: '0 1 auto',
          'flex-wrap': 'wrap',
          'overflow-wrap': 'break-word',
        });
      }
      // `:where()`: an app's `max-width` on its control wins.
      expect(base).toMatch(
        /\n:where\(\.lc-toolbar--wrap > \.lc-toolbar__start, \.lc-toolbar--wrap > \.lc-toolbar__end\) > \* \{\s*max-width: 100%;\s*\}/,
      );
      // `wrap="false"` and the middle slot stay as they are.
      expect(declarations(base, '.lc-toolbar__end')['flex']).toBe('0 0 auto');
      expect(base).not.toMatch(/--wrap[^{]*__main/);
    });

    it("breaks a long word in the card's own title at large text only (D-10)", () => {
      const { capped, base } = css('card/card.component.scss');
      expect(declarations(capped, '.card__title')).toEqual({
        'overflow-wrap': 'break-word',
        'max-width': 'max(100%, 3rem, 100vw - (1rem - 16px) * 100)',
      });
      expect(capped).toMatch(/\.card__title > :is\(\.card__toggle, \.card__link--button\) \{\s*max-width: 100%;\s*\}/);
      expect(base).not.toMatch(/\.card__title \{[^}]*(overflow-wrap|max-width)/);
      // A column of 120 px on a 360 px phone: no limit at a 16 px root (or below), the column at 32 px.
      const limit = (root: number) => Math.max(120, 3 * root, 360 - (root - 16) * 100);
      expect([12, 16, 32].map(limit)).toEqual([760, 360, 120]);
    });

    it('an empty header action costs the card title no gap at large text, and adds none below 16 px (D-10)', () => {
      const { capped } = css('card/card.component.scss');
      expect(declarations(capped, '.card__header-action:empty')).toEqual({
        'margin-inline-start': 'clamp(-1 * var(--lc-density-gap-md, var(--spacing-4)), (16px - 1rem) * 100, 0px)',
      });
      // `gap-md` is 1rem in cosy.
      const margin = (root: number) => Math.max(-root, Math.min((16 - root) * 100, 0));
      expect([10, 16, 32].map(margin)).toEqual([0, 0, -32]);
    });

    it('breaks a word wider than the meta line of a next-step card (D-11)', () => {
      const source = compile(resolve(LIB, 'next-step-card/next-step-card.component.scss')).css;
      expect(source).toMatch(/\n\.lc-next-step-card__meta \{[^}]*overflow-wrap: break-word;/);
      expect(source).toMatch(/\n:host ::ng-deep :where\(\.lc-next-step-card__meta\) > \* \{\s*max-width: 100%;\s*\}/);
    });

    it('card and container keep reading the tokens, so an override still wins', () => {
      const card = compile(resolve(LIB, 'card/card.component.scss')).css;
      for (const step of ['xs', 'sm', 'md', 'lg']) {
        expect(declarations(card, `.card-padding-${step}`)['padding']).toMatch(new RegExp(`^var\\(--lc-density-padding-${step}, `));
      }
      const container = compile(resolve(LIB, 'container/container.component.scss')).css;
      expect(container).not.toContain(QUERY);
      expect(container).toMatch(/:host \{[^}]*padding-inline: var\(--lc-density-padding-md, 1rem\);/);
    });
  });
});

/**
 * 3.60.1 (request 084, Q-1, Q-2, design §11): the card head and the stat trend
 * wrap from a 20 px root (125 % text), and the heading of the empty state
 * hyphenates (design §13). Nothing may change at 100 % text, so every such rule
 * sits behind the switch `--_lc-text-enlarged`.
 */
describe('Enlarged text (request 084, design §11)', () => {
  describe('the switch (D-13)', () => {
    const source = compile(resolve(__dirname, '_density.scss')).css;

    it('is registered as an inheriting length of 0px, so a style query can compare it', () => {
      const [, body] = source.match(/@property --_lc-text-enlarged \{([^}]*)\}/) ?? [];
      expect(body?.trim().split(/\s*\n\s*/)).toEqual([`syntax: "<length>";`, 'inherits: true;', 'initial-value: 0px;']);
    });

    it('is set on body only (WebKit resolves rem to 0 px on :root)', () => {
      const setters = [...source.matchAll(/([^{}]+)\{[^{}]*--_lc-text-enlarged:/g)].map(([, s]) => s.trim().split('\n').pop());
      expect(setters).toEqual(['body']);
    });

    it('is 1px from a 20 px root, 0px below', () => {
      const value = declarations(source, 'body')['--_lc-text-enlarged'];
      expect(value).toBe('clamp(0px, (1rem - 20px) * 1000 + 1px, 1px)');
      const at = (root: number) => Math.max(0, Math.min((root - 20) * 1000 + 1, 1));
      expect([10, 16, 18, 20, 32].map(at)).toEqual([0, 0, 0, 1, 1]);
    });
  });

  const parts = (file: string) => {
    const source = compile(resolve(LIB, file)).css;
    return { source, ...split(source) };
  };

  describe('card head (D-14)', () => {
    const { source, base, capped, enlarged } = parts('card/card.component.scss');
    const GAP = 'var(--_lc-card-head-gap)';
    const phone = cut(enlarged, QUERY);
    const rule = (selector: string) => declarations(phone.outside, selector);

    it('keeps every new rule in one block at the end of the file', () => {
      expect(source.split(ENLARGED)).toHaveLength(2);
      expect(source.trimEnd().endsWith(`${enlarged}}`)).toBe(true);
      expect(source.indexOf(ENLARGED)).toBeGreaterThan(source.lastIndexOf('.card-header-wrap.card-collapsible .card__chevron {'));
    });

    it('leaves the head at 100 % text as it was', () => {
      for (const css of [base, capped]) {
        expect(css).not.toContain('--_lc-');
        expect(css).not.toContain(':has(+ .card__header-action');
      }
      expect(declarations(base, '.card__header')['gap']).toBe('var(--lc-density-gap-md, var(--spacing-4))');
      expect(declarations(base, '.card__header')['flex-wrap']).toBeUndefined();
      expect(declarations(base, '.card__title-row')).toEqual({ display: 'flex', 'align-items': 'center', gap: '0.5rem' });
      expect(declarations(base, '.card__header-left')).toEqual({ flex: '1', 'min-width': '0' });
    });

    it('wraps icon, title column, action and chevron, and the badge under the title', () => {
      expect(rule('.card__header')).toEqual({
        '--_lc-card-head-gap': 'var(--lc-density-gap-md, var(--spacing-4))',
        'flex-wrap': 'wrap',
        gap: `var(--spacing-3) ${GAP}`,
      });
      expect(rule('.card__header-left')).toEqual({ flex: '1000000 1 min-content', 'min-width': 'min(100%, 8rem)' });
      expect(rule('.card__title-row')).toEqual({ 'flex-wrap': 'wrap' });
      expect(rule('.card__title')).toEqual({
        flex: '1 1 min-content',
        'min-width': '0',
        'max-width': 'max-content',
        'overflow-wrap': 'break-word',
      });
      expect(rule('.card__badge-slot')).toEqual({ 'max-width': '100%' });
      expect(rule('.card__subtitle')).toEqual({ 'overflow-wrap': 'break-word' });
      expect(rule('.card__header-action:not(:empty)')).toEqual({
        flex: '1 1 auto',
        'flex-wrap': 'wrap',
        'min-width': '0',
        'max-width': '100%',
      });
      expect(rule('.card__header-action:empty')).toEqual({ 'margin-inline-start': `calc(-1 * ${GAP})` });
    });

    it('keeps the minimum of a truncated title at every width', () => {
      expect(rule('.card-truncate-title .card__header-left')).toEqual({ 'flex-basis': '0' });
      expect(rule('.card-truncate-title .card__title')).toEqual({ flex: '1 1 0', 'min-width': 'min(100%, (1rem - 16px) * 6)' });
    });

    it('reserves the chevron its room (gap + 20 px) in the item before it, with more weight than the 3.60 rules', () => {
      const left = '.card.card-collapsible .card__header-left:has(+ .card__header-action:empty)';
      expect(rule(left)).toEqual({
        'min-width': `min(100% - ${GAP} - 20px, 8rem)`,
        'max-width': `calc(100% - ${GAP} - 20px)`,
        'margin-inline-end': `calc(${GAP} + 20px)`,
      });
      expect(rule('.card.card-collapsible .card__header-action')).toEqual({
        'max-width': `calc(100% - ${GAP} - 20px)`,
        'margin-inline-end': `calc(${GAP} + 20px)`,
      });
      expect(rule('.card.card-collapsible .card__header-action:empty')).toEqual({ 'margin-inline-end': '0' });
      expect(rule('.card.card-collapsible .card__chevron')).toEqual({ 'margin-inline-start': `calc(-1 * (${GAP} + 20px))` });
    });

    it('stops the gap beside the title at 16 px below 481 px', () => {
      expect(phone.inside.match(/\{/g)).toHaveLength(1);
      expect(declarations(phone.inside, '.card__header')).toEqual({
        '--_lc-card-head-gap': 'min(var(--lc-density-gap-md, var(--spacing-4)), 16px)',
      });
    });
  });

  describe('stat trend (D-15)', () => {
    const { source, base, enlarged } = parts('stat-trend/stat-trend.component.scss');

    it('keeps every new rule in one block at the end of the file', () => {
      expect(source.split(ENLARGED)).toHaveLength(2);
      expect(source.trimEnd().endsWith(`${enlarged}}`)).toBe(true);
      expect(declarations(base, '.lc-stat-trend__row')).toEqual({ display: 'flex', 'align-items': 'baseline', gap: '0.5rem' });
      expect(declarations(base, '.lc-stat-trend')).toEqual({ display: 'inline-flex', 'flex-direction': 'column', gap: '0.25rem' });
    });

    it('wraps the change under the value and keeps value, change and label in the tile', () => {
      expect(declarations(enlarged, '.lc-stat-trend')).toEqual({ 'max-inline-size': '100%' });
      expect(declarations(enlarged, '.lc-stat-trend__row')).toEqual({ 'flex-wrap': 'wrap', 'row-gap': '0.25rem' });
      for (const part of ['value', 'change']) {
        expect(declarations(enlarged, `.lc-stat-trend__${part}`)).toEqual({
          'min-inline-size': '0',
          'max-inline-size': '100%',
          'overflow-wrap': 'break-word',
        });
      }
      expect(declarations(enlarged, '.lc-stat-trend__label')).toEqual({
        'min-inline-size': '0',
        'overflow-wrap': 'break-word',
        hyphens: 'auto',
      });
    });
  });

  describe('empty state (D-20)', () => {
    const { source, base, enlarged } = parts('empty-state/empty-state.component.scss');

    it('gives heading and message the width of the component at every text size, so a longer word breaks inside it', () => {
      for (const part of ['heading', 'message']) {
        const rule = declarations(base, `.empty-state__${part}`);
        expect(rule).toMatchObject({ width: '100%', 'overflow-wrap': 'break-word' });
        // A percentage here would take the 32rem cap out of the intrinsic width.
        expect(rule['max-width']).toBeUndefined();
      }
      expect(declarations(base, '.empty-state--message-md .empty-state__message')['max-width']).toBe('32rem');
      expect(base).not.toContain('hyphen');
    });

    it('hyphenates the heading at enlarged text only, in one block at the end of the file', () => {
      expect(source.split(ENLARGED)).toHaveLength(2);
      expect(source.trimEnd().endsWith(`${enlarged}}`)).toBe(true);
      expect(declarations(enlarged, '.empty-state__heading')).toEqual({ hyphens: 'auto', 'hyphenate-limit-chars': '12 4 3' });
    });

    it('never hyphenates the message: a false hyphen makes an e-mail address wrong', () => {
      expect(enlarged.match(/\{/g)).toHaveLength(1);
      expect(enlarged).not.toContain('__message');
    });
  });

  // The empty state is the third reader: its heading hyphenates at enlarged text only (D-20).
  it('only the card, the empty state and the stat trend read the switch', () => {
    const readers = readdirSync(LIB, { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.scss') && /enlarged-text|--_lc-text-enlarged/.test(readFileSync(join(LIB, f), 'utf8')))
      .map((f) => f.replace(/\\/g, '/'))
      .sort();
    expect(readers).toEqual([
      'card/card.component.scss',
      'empty-state/empty-state.component.scss',
      'stat-trend/stat-trend.component.scss',
    ]);
  });
});
