import { encapsulateStyle } from '@angular/compiler';
import { resolve } from 'path';
import { compile } from 'sass';
import { rulesOf, valuesOf } from '../testing/css-rules';

/**
 * 4.1: the kit hyphenates its own titles and messages. `hyphens` is inherited, so an
 * element that an app projects into such a text took it over: a file name on one line
 * (`white-space: nowrap` with an ellipsis) got a hyphen in Safari. A projected element
 * starts with the browser's `manual` again, and the text written directly into the slot
 * keeps the hyphenation.
 */
describe('hyphenation of projected content (since 4.1)', () => {
  const NARROW_ALERT = /^@container lc-alert \(width < 16rem\)$/;

  it.each([
    ['accordion/accordion.component.scss', '.lc-accordion__body', ':where(.lc-accordion__body) ::ng-deep > *', ''],
    ['note/note.component.scss', '.lc-note__body', ':where(.lc-note__start, .lc-note__body) ::ng-deep > *', ''],
    ['alert/alert.component.scss', '.lc-alert__content', ':where(.lc-alert__content) > *', NARROW_ALERT],
  ] as const)('%s: its own text hyphenates, a projected element does not', (sheet, own, projected, at) => {
    expect(valuesOf(sheet, own, at)['hyphens']).toBe('auto');
    expect(valuesOf(sheet, projected, at)).toEqual({ hyphens: 'manual' });
    // One place each, so the alert outside its narrow layout stays as it was.
    expect(rulesOf(sheet).filter((rule) => rule.body['hyphens'] === 'manual')).toHaveLength(1);
  });

  it('the page header: the title hyphenates, what stands beside it does not', () => {
    const sheet = 'page-header/page-header.component.scss';
    expect(valuesOf(sheet, '.lc-page-header__title')['hyphens']).toBe('var(--lc-page-header-title-hyphens, auto)');
    expect(valuesOf(sheet, '.lc-page-header__title-suffix')['hyphens']).toBe('manual');
  });

  // Angular puts its attribute into the `:where()`, so the rule weighs nothing there either.
  it.each([
    ['accordion', ['lc-accordion__body']],
    ['note', ['lc-note__start', 'lc-note__body']],
  ])('%s: the rule reaches the direct children only and has no weight', (name, slots) => {
    const css = compile(resolve(__dirname, `../lib/${name}/${name}.component.scss`)).css;
    const selector = /^(:where\([^{]*)\{\s*hyphens: manual;/m.exec(encapsulateStyle(css, 'c1'))?.[1].trim() ?? '';
    expect(selector.replace(/\s+/g, ' ')).toBe(`:where(${slots.map((slot) => `.${slot}[_ngcontent-c1]`).join(', ')}) > *`);

    for (const slot of slots) {
      const box = document.createElement('div');
      box.innerHTML = `<div class="${slot}" _ngcontent-c1><p><span>pflegeplan.pdf</span></p></div>`;
      expect(box.querySelector('p')?.matches(selector)).toBe(true);
      expect(box.querySelector('span')?.matches(selector)).toBe(false);
    }
  });
});
