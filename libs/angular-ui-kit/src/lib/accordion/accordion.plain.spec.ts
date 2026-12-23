import { compile } from 'sass';
import { resolve } from 'path';

/**
 * `variant="plain"`: no border, ground or inline inset, so the title, the
 * chevron and the body line up with the content edge around them. The hover
 * ground and the focus ring sit on a `::before` box that reaches past the text.
 * jsdom applies no stylesheets, so the rules are read from the compiled CSS.
 */
const css = '\n' + compile(resolve(__dirname, 'accordion.component.scss')).css;

/** The declarations of the first rule with exactly this selector, from `from` on. */
function rule(selector: string, from = 0): string {
  const start = css.indexOf(`\n${selector} {`, from);
  expect(start).toBeGreaterThan(-1);
  return css.slice(start + selector.length + 3, css.indexOf('}', start)).trim();
}

const HEADER = '.lc-accordion--plain > .lc-accordion__header';

describe('lc-accordion variant="plain"', () => {
  it('has no inline inset at any size: it stands after the sizes', () => {
    expect(rule('.lc-accordion--plain')).toBe('--_lc-accordion-inline: 0px;');
    for (const size of ['sm', 'md', 'lg']) {
      expect(css.indexOf('\n.lc-accordion--plain {')).toBeGreaterThan(css.indexOf(`\n.lc-accordion--${size} {`));
    }
  });

  it('paints the hooks on the bleed box, not on the header', () => {
    expect(rule(HEADER)).toContain('border: none;');
    expect(rule(HEADER)).toContain('background: transparent;');
    const box = rule(`${HEADER}::before`);
    expect(box).toContain('--_lc-accordion-header-bleed: var(--lc-accordion-header-bleed, var(--lc-space-2));');
    expect(box).toContain('inset-inline: calc(-1 * var(--_lc-accordion-header-bleed));');
    expect(box).toContain('z-index: -1;');
    expect(box).toContain('background: var(--lc-accordion-header-bg, transparent);');
    expect(rule(`${HEADER}:hover::before`)).toBe('background-color: var(--lc-accordion-header-hover-bg, var(--lc-hover));');
  });

  it('a bleed value that does not parse falls back to 0px, and none is inherited', () => {
    const block = css.slice(css.indexOf('@property --_lc-accordion-header-bleed'));
    const property = block.slice(0, block.indexOf('}'));
    expect(property).toContain('syntax: "<length-percentage>";');
    expect(property).toContain('inherits: false;');
    expect(property).toContain('initial-value: 0px;');
  });

  it('draws the 2 px ring on the bleed box, Highlight in forced colours', () => {
    expect(rule(`${HEADER}:focus-visible`)).toBe('outline: none;');
    expect(rule(`${HEADER}:focus-visible::before`)).toContain('outline: 2px solid var(--lc-focus);');
    expect(css.slice(css.indexOf('@media (forced-colors: active)'))).toContain(`${HEADER}:focus-visible::before`);
  });
});

describe('lc-accordion stylesheet', () => {
  it('moves only without reduced motion', () => {
    const motion = css.indexOf('@media (prefers-reduced-motion: no-preference)');
    expect(motion).toBeGreaterThan(-1);
    expect(css.slice(0, motion)).not.toMatch(/transition|animation/);
    expect(css.slice(motion)).toContain('::details-content');
  });

  it('hides the marker of the browser and turns the chevron with [open]', () => {
    expect(rule('.lc-accordion__header')).toContain('list-style: none;');
    expect(css).toContain('.lc-accordion__header::-webkit-details-marker');
    expect(rule('.lc-accordion[open] > .lc-accordion__header > .lc-accordion__icon')).toBe('transform: rotate(180deg);');
  });

  it('wraps a long title and hyphenates long compounds', () => {
    expect(rule('.lc-accordion__title,\n.lc-accordion__body')).toContain('hyphens: auto;');
    expect(rule('.lc-accordion__heading')).toContain('min-width: 0;');
  });
});
