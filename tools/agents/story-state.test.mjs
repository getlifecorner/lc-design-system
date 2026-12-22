import assert from 'node:assert/strict';
import { test } from 'node:test';
import { storyState } from './story-state.mjs';

/** The parts of the preview page that storyState reads. */
const page = ({ classes = ['sb-show-main'], children = 1, phase, message = '' } = {}) => ({
  document: {
    body: { classList: { contains: (name) => classes.includes(name) } },
    querySelector: (selector) =>
      ({ '#storybook-root': { childElementCount: children }, '#error-message': { textContent: message } })[selector] ?? null,
  },
  __STORYBOOK_PREVIEW__: phase && { currentRender: { phase } },
});

test('a page without a body or a preview is loading', () => {
  assert.equal(storyState({ document: { body: null } }), 'loading');
  assert.equal(storyState(page()), 'loading');
});

test('a story that is on the page waits for the end of its play and its effects', () => {
  for (const phase of ['preparing', 'loading', 'beforeEach', 'rendering', 'playing', 'played', 'completing', 'completed', 'afterEach']) {
    assert.equal(storyState(page({ phase })), 'loading', phase);
  }
  assert.equal(storyState(page({ phase: 'finished' })), 'ready');
});

test('a finished story still needs its content', () => {
  assert.equal(storyState(page({ phase: 'finished', children: 0 })), 'loading');
  assert.equal(storyState(page({ phase: 'finished', classes: ['sb-show-preparing-story'] })), 'loading');
});

test('an error display and a play that throws are errors, not shots', () => {
  assert.equal(storyState(page({ classes: ['sb-show-errordisplay'], message: ' No story ' })), 'error: No story');
  assert.match(storyState(page({ phase: 'errored' })), /^error: .*play failed/);
  assert.match(storyState(page({ phase: 'aborted' })), /^error: /);
});

test('runs from its source, as in the page', () => {
  const inPage = new Function('window', `return (${storyState})(window);`);
  assert.equal(inPage(page({ phase: 'finished' })), 'ready');
});
