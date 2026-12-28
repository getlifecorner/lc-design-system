import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { avatarTrigger } from './header-trigger.mjs';

/** The row as Angular's server writes it, with its comments between the parts. */
const ROW =
  '<div _ngcontent-ng-c1 class="lc-header__user-menu"><!----> <span _ngcontent-ng-c1 class="lc-header__user-menu-box"><!--ngetn-->' +
  '<span _ngcontent-ng-c1 class="lc-header__user-menu-trigger"><!---->\n<button _ngcontent-ng-c1 type="button" aria-haspopup="menu" aria-expanded="false" ' +
  'class="lc-header__profile-trigger lc-header__profile-trigger--avatar" aria-label="Menü für Johanna Apfelbaum, JA"><!--bindings={}-->' +
  '<lc-avatar class="lc-avatar">JA</lc-avatar><!----></button></span></span></div>';

const BROKEN = {
  'a text between two comments': ['<!---->\n<button', '<!--a-->Johanna<!--b--><button'],
  'an element between two comments': ['<!--ngetn-->', '<!--a--><i></i><!--b-->'],
  'a text in front of the avatar': ['<!--bindings={}-->', '<!--a-->JA<!--b-->'],
  'another name': ['Johanna Apfelbaum, JA', 'Johanna Apfelbaum'],
  'an open state': ['aria-expanded="false"', 'aria-expanded="true"'],
  'no menu announced': [' aria-haspopup="menu"', ''],
  'no box around the trigger': ['lc-header__user-menu-box', 'lc-header__user-menu'],
  'no avatar': ['<lc-avatar', '<span'],
};

test('the prerendered trigger with comments between its parts is found', () => {
  assert.match(ROW, avatarTrigger);
});

test('every broken copy of the row is reported', () => {
  for (const [what, [from, to]] of Object.entries(BROKEN)) {
    const broken = ROW.replace(from, to);
    assert.notEqual(broken, ROW, what);
    assert.doesNotMatch(broken, avatarTrigger, what);
  }
});

test('a broken copy among many comments is reported at once', () => {
  // As many as the prerendered page has, and on each place between two parts.
  const comments = '<!---->'.repeat(500);
  for (const [what, [from, to]] of Object.entries(BROKEN)) {
    const page = ROW.replace(from, to).replace(/<!--[^>]*-->/g, comments);
    const start = performance.now();
    assert.doesNotMatch(page, avatarTrigger, what);
    assert.ok(performance.now() - start < 500, `${what}: ${Math.round(performance.now() - start)} ms`);
  }
});

test('no check of prerendered HTML lets a comment run on past its own end', () => {
  for (const file of ['check-entries.mjs', 'check-angular-majors.mjs', 'check-trusted-types.mjs']) {
    assert.equal(readFileSync(new URL(file, import.meta.url), 'utf8').split('<!--[^]*').length - 1, 0, file);
  }
});
