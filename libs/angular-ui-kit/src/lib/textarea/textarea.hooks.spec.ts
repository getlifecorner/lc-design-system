import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';

/**
 * `--lc-line-height-normal` is a scale value (1.5), and lc-textarea reads
 * `--lc-textarea-padding` and `--lc-textarea-min-height` over its size values.
 */
describe('lc-textarea hooks and --lc-line-height-normal', () => {
  const styles = resolve(__dirname, '../../styles');
  it('the scale defines --lc-line-height-normal as 1.5', () => {
    const body = readFileSync(resolve(styles, '_scales.scss'), 'utf8');
    expect(body).toMatch(/--lc-line-height-normal: 1\.5;/);
  });

  it('each size reads the padding and min-height hooks over its own values', () => {
    const css = compile(resolve(__dirname, 'textarea.component.scss')).css.replace(/\s+/g, ' ');
    const sizes: [string, string, string, string][] = [
      ['xs', 'var(--lc-space-2) var(--lc-space-3)', '4rem', 'var(--lc-field-text-xs)'],
      ['sm', 'var(--lc-space-2-5) var(--lc-space-3-5)', '5rem', 'var(--lc-field-text-sm)'],
      ['md', 'var(--lc-space-2) var(--lc-space-4)', '6rem', 'var(--lc-field-text)'],
      ['lg', 'var(--lc-space-3-5) var(--lc-space-5)', '7rem', 'var(--lc-field-text-lg)'],
    ];
    for (const [size, padding, minHeight, text] of sizes) {
      expect(css).toContain(
        `.lc-textarea--${size} { padding: var(--lc-textarea-padding, ${padding}); font-size: ${text}; min-height: var(--lc-textarea-min-height, ${minHeight}); }`,
      );
    }
    expect(css).toContain('line-height: var(--lc-line-height-normal);');
    expect(css).not.toMatch(/--lc-textarea-(padding|min-height):/);
  });
});
