import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';

/**
 * 3.53: the subtitle size is the public hook `--lc-card-subtitle-font-size`,
 * default 13 px (`.8125rem`) as before. Measured in the browser (build.md).
 */
describe('lc-card subtitle size hook (3.53)', () => {
  it('the subtitle reads the hook with the old size as its default', () => {
    const css = compile(resolve(__dirname, 'card.component.scss')).css;
    const at = css.indexOf('\n.card__subtitle {');
    expect(css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at)).trim().replace(/\s+/g, ' ')).toBe(
      'margin: 0.25rem 0 0; font-size: var(--lc-card-subtitle-font-size, 0.8125rem); color: var(--lc-ink-2); line-height: 1.4;',
    );
  });

  it('the component JSDoc names the hook and its default', () => {
    const source = readFileSync(resolve(__dirname, 'card.component.ts'), 'utf8');
    expect(source).toContain('`--lc-card-subtitle-font-size` (default `.8125rem`');
  });
});
