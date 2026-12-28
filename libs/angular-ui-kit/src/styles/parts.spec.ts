import { readFileSync } from 'fs';
import { join, resolve } from 'path';
import { runInNewContext } from 'vm';
import { componentSheets, valuesOf } from '../testing/css-rules';

/**
 * The parts of `_parts.scss` that several components share, read from the compiled sheets
 * of all who include them. jsdom has no layout, so the lengths are computed here for a
 * root font size of 16 px and of 32 px (text at 200 %).
 */

/** A length out of `calc()`, `min()`, rem, px and `--lc-touch` (2.75rem), in px. */
function px(value: string, root: number): number {
  const terms = value
    .replace(/var\(--lc-touch\)/g, '2.75rem')
    .replace(/calc\(/g, '(')
    .replace(/min\(/g, 'Math.min(')
    .replace(/([\d.]+)rem/g, (_, count: string) => `${Number(count) * root}`)
    .replace(/px/g, '');
  return Number(runInNewContext(terms));
}

describe('the × that closes or dismisses', () => {
  /** Sheet, selector and the room it takes in its row: its ground (32 px) or its glyph (20 px). */
  const users: [string, string, number][] = [
    ['drawer/drawer.component.scss', '.lc-drawer__close', 32],
    ['modal/modal.component.scss', '.lc-modal__close', 32],
    ['next-step-card/next-step-card.component.scss', '.lc-next-step-card__dismiss', 20],
    ['notification-center/notification-center.component.scss', '.lc-nc__item-dismiss', 32],
    ['toast/toast.component.scss', '.lc-toast__close', 20],
  ];

  it('is this list', () => {
    const lib = resolve(__dirname, '../lib');
    expect(componentSheets.filter((file) => readFileSync(join(lib, file), 'utf8').includes('parts.close'))).toEqual(users.map(([file]) => file));
  });

  // In rem it was 88 px at 200 %: 16 px past the edge of a card and over the text beside it.
  it.each(users)('%s %s is 44 px with a ground of 32 px, also at 200 %% text', (file, selector, slot) => {
    const close = valuesOf(file, selector);
    const ring = valuesOf(file, `${selector}:focus-visible`);
    for (const root of [16, 32]) {
      const target = px(close['inline-size'], root);
      const inset = px(close['padding'], root);
      expect([root, target, px(close['block-size'], root)]).toEqual([root, 44, 44]);
      expect([root, target - 2 * inset]).toEqual([root, 32]);
      expect([root, target + 2 * px(close['margin'], root)]).toEqual([root, slot]);
      // The corners of the ground (content-box) and the ring around it.
      expect([root, px(close['border-radius'], root) - inset, px(ring['outline-offset'], root)]).toEqual([root, 8, -inset]);
    }
    expect(close['background-clip']).toBe('content-box');
  });
});
