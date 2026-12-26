import { compile } from 'sass';
import { resolve } from 'path';

/**
 * 3.64 (request 089, AC-3 to AC-5): an overflowing history ends with its
 * `--lc-chat-messages-padding-block` (16 px) below the last turn. The thread was
 * clamped (`min-height: 0`), so it stopped at the history's height and the end
 * padding lay outside the scroll range (*Default* at 360 px: scroll height 581,
 * now 597 = 16 + 565 + 16). jsdom lays nothing out, so the rules are read from
 * the compiled CSS; the scroll heights are measured on the stories.
 */
const css = compile(resolve(__dirname, 'chat.component.scss')).css;
const rule = (selector: string) => {
  const at = css.indexOf(`\n${selector} {`);
  expect([selector, at >= 0]).toEqual([selector, true]);
  return css.slice(at, css.indexOf('}', at));
};

describe('chat: the history scrolls to its end padding (3.64, request 089)', () => {
  it('the thread keeps its content height (min-height auto), grows with flex and is no longer clamped', () => {
    const thread = rule('.lc-chat__thread');
    expect(thread).toMatch(/\bflex: 1 1 auto;/);
    expect(thread).toMatch(/\bmin-height: auto;/);
    expect(thread).not.toMatch(/\bmin-height: 0/);
  });

  it('the history keeps its scroll container, the hooked block padding and its stacking context', () => {
    const messages = rule('.lc-chat__messages');
    expect(messages).toMatch(/\boverflow-y: auto;/);
    expect(messages).toMatch(/\bpadding-block: var\(--lc-chat-messages-padding-block, var\(--lc-space-4\)\);/);
    expect(messages).toMatch(/\bisolation: isolate;/);
  });

  it('the bottom anchor of a short history is unchanged (auto top margin on the first turn)', () => {
    expect(rule('.lc-chat__messages--anchor-bottom .lc-chat__thread > .lc-chat__message:first-child')).toMatch(/\bmargin-top: auto;/);
  });
});
