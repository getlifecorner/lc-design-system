import { compile } from 'sass';
import { resolve } from 'path';

/**
 * Stylesheet contract of lc-markdown prose (G-8). jsdom applies no
 * stylesheets, so the rules are read from the compiled CSS.
 */
const css = compile(resolve(__dirname, 'markdown.component.scss')).css;

function rule(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  expect(start).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf('}', start));
}

describe('lc-markdown prose styles (G-8)', () => {
  it('underlines links by default (color alone fails WCAG 1.4.1), with an opt-out hook', () => {
    const link = rule('.lc-markdown a');
    expect(link).toMatch(/text-decoration:\s*var\(--lc-markdown-link-text-decoration, underline\)/);
    expect(link).not.toMatch(/text-decoration:\s*none/);
  });

  it('colors links with the theme-aware mark role, overridable through the link hook', () => {
    const link = rule('.lc-markdown a');
    expect(link).toMatch(/color:\s*var\(--lc-markdown-link-fg, var\(--lc-mark\)\)/);
    expect(rule('.lc-markdown a:hover')).toMatch(/var\(--lc-mark-hover/);
  });

  it('hyphenates prose and breaks unbreakable strings instead of overflowing', () => {
    const root = rule('.lc-markdown');
    expect(root).toMatch(/hyphens:\s*var\(--lc-markdown-hyphens, auto\)/);
    expect(root).toMatch(/overflow-wrap:\s*var\(--lc-markdown-overflow-wrap, anywhere\)/);
  });

  it('never hyphenates links: an inserted hyphen changes an URL or an e-mail address', () => {
    const link = rule('.lc-markdown a');
    expect(link).toMatch(/hyphens:\s*none/);
    // long addresses still wrap through the root's overflow-wrap, without a fake hyphen
    expect(link).not.toMatch(/overflow-wrap:\s*normal/);
  });

  it('never hyphenates code', () => {
    expect(rule('.lc-markdown code')).toMatch(/hyphens:\s*none/);
    expect(rule('.lc-markdown pre')).toMatch(/hyphens:\s*none/);
    expect(rule('.lc-markdown lc-code-block')).toMatch(/hyphens:\s*none/);
  });

  it('keeps table columns from collapsing (no hyphenation, no break-anywhere)', () => {
    const wrap = rule('.lc-markdown__table-wrap');
    expect(wrap).toMatch(/hyphens:\s*manual/);
    expect(wrap).toMatch(/overflow-wrap:\s*break-word/);
    // 085 F-1: a host's inherited `word-break: break-word` (the chat bubble) must not squeeze the cells
    expect(wrap).toMatch(/word-break:\s*normal/);
    // 3.61: while it scrolls it is a tab stop (tabindex set in the browser) with an inset ring
    expect(rule('.lc-markdown__table-wrap:focus-visible')).toMatch(/outline-offset:\s*-2px/);
  });

  it('085 N-5: in the chat variant only, a right-aligned figure stays on one line', () => {
    expect(rule('.lc-markdown--chat .lc-markdown__cell--right')).toMatch(/white-space:\s*nowrap/);
    // other variants keep wrapping right-aligned cells as before
    expect(css).not.toMatch(/(^|\})\s*\.lc-markdown__cell--right\s*\{[^}]*nowrap/);
  });

  it('085 F-5: nested lists sit tight under their item, with their own markers', () => {
    expect(rule('.lc-markdown li > ol')).toMatch(/margin:\s*0\.25em 0 0/);
    expect(rule('.lc-markdown--chat li > ol')).toMatch(/margin:\s*0;/);
    expect(rule('.lc-markdown ul ul')).toMatch(/list-style:\s*circle/);
    expect(rule('.lc-markdown ul ul ul')).toMatch(/list-style:\s*square/);
    // chat after the base rule (same weight), so it wins
    expect(css.indexOf('.lc-markdown--chat li > ul')).toBeGreaterThan(css.indexOf('.lc-markdown li > ul'));
    // a nested list under a task takes a row of its own; a task without one keeps its row as before
    expect(rule('.lc-markdown__task-item:has(> ul, > ol)')).toMatch(/flex-wrap:\s*wrap/);
    expect(rule('.lc-markdown__task-item > ol')).toMatch(/flex:\s*0 0 100%/);
    expect(rule('.lc-markdown__task-item')).not.toMatch(/flex-wrap/);
  });

  it('aligns a column as its table says', () => {
    // Must outrank `.lc-markdown__table td` (0,1,1), or every column starts at the start.
    for (const side of ['left', 'center', 'right']) {
      expect(rule(`.lc-markdown .lc-markdown__cell--${side}`)).toMatch(new RegExp(`text-align:\\s*${side}`));
    }
  });

  it('keeps heading anchors out of the link styling', () => {
    // Must outrank `.lc-markdown a` (0,1,1): nested under the root it is (0,2,0).
    const anchor = rule('.lc-markdown .lc-markdown__anchor');
    expect(anchor).toMatch(/text-decoration:\s*none/);
  });
});
