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
    expect(css).toMatch(/\.lc-textarea \{[^}]*padding: var\(--lc-textarea-padding, var\(--_pad-block\) var\(--_pad-inline\)\);/);
    // 4.0: the height and the inline padding are those of an input of the size.
    const sizes: [string, string, string, string, string, string][] = [
      ['xs', 'var(--lc-control-height-xs)', '0.25rem', '0.5rem', '4rem', 'var(--lc-field-text-xs)'],
      ['sm', 'var(--lc-control-height-sm)', '0.375rem', '0.75rem', '5rem', 'var(--lc-field-text-sm)'],
      ['md', 'var(--lc-control-height)', '0.5rem', 'calc(var(--lc-control-height) * 0.42)', '6rem', 'var(--lc-field-text)'],
      ['lg', 'var(--lc-control-height-lg)', '0.625rem', '1.25rem', '7rem', 'var(--lc-field-text-lg)'],
    ];
    for (const [size, height, block, inline, minHeight, text] of sizes) {
      expect(css).toContain(
        `.lc-textarea--${size} { --_height: ${height}; --_pad-block: ${block}; --_pad-inline: ${inline}; font-size: ${text}; min-height: var(--lc-textarea-min-height, ${minHeight}); }`,
      );
    }
    expect(css).toContain('line-height: var(--lc-line-height-normal);');
    expect(css).not.toMatch(/--lc-textarea-(padding|min-height):/);
  });
});
