/**
 * What the Storybook preview shows right now, for story-shots.mjs: `loading`,
 * `ready` or `error: <reason>`.
 *
 * Runs in the page (its source is evaluated there), so it uses nothing but its
 * argument. `ready` means Storybook has finished the story: rendered, its `play`
 * ended and its effects ran. The body gets `sb-show-main` long before that, at the
 * start of `play`, and the theme class of the `theme` global comes only with the
 * effects; a shot in between shows the state before `play` in the default theme.
 */
export function storyState({ document, __STORYBOOK_PREVIEW__: preview }) {
  const body = document.body;
  if (!body) return 'loading';
  if (body.classList.contains('sb-show-errordisplay')) {
    return `error: ${(document.querySelector('#error-message')?.textContent ?? '').trim()}`;
  }
  const phase = preview?.currentRender?.phase;
  if (phase === 'errored' || phase === 'aborted') return `error: the story or its play failed (${phase})`;
  const shown = body.classList.contains('sb-show-main') && Boolean(document.querySelector('#storybook-root')?.childElementCount);
  return shown && phase === 'finished' ? 'ready' : 'loading';
}
