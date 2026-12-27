import { rulesOf, valuesOf } from '../testing/css-rules';

/**
 * Words that ran out of their control at enlarged text (4.1): the options of a switch and
 * the texts of a tick box. jsdom lays nothing out, so the rules are read from the compiled
 * CSS. At 100 % text none of them may apply.
 */
const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;
/** A word from 12 letters gets a hyphen, a shorter one stays whole. */
const HYPHENS = { hyphens: 'auto', 'hyphenate-limit-chars': '12 4 3' };

describe('the modes of the editor', () => {
  const file = 'rich-text-editor/rich-text-editor.component.scss';

  it('take rows at enlarged text: the frame clips, so a mode beside it could not be reached', () => {
    expect(valuesOf(file, '.lc-rich-text-editor__modes', ENLARGED)).toEqual({ 'flex-wrap': 'wrap', 'max-inline-size': '100%' });
  });

  it('wrap a label that is wider than its row', () => {
    expect(valuesOf(file, '.lc-rich-text-editor__mode-btn', ENLARGED)).toEqual({
      'max-inline-size': '100%',
      'overflow-wrap': 'anywhere',
      ...HYPHENS,
      'white-space': 'normal',
    });
    // The rows break first: no mode shrinks below its label while another row is free.
    expect(valuesOf(file, '.lc-rich-text-editor__mode-btn')['flex']).toBe('1 0 auto');
  });

  it('stay on one line at 100 % text', () => {
    expect(valuesOf(file, '.lc-rich-text-editor__modes')['flex-wrap']).toBeUndefined();
    expect(valuesOf(file, '.lc-rich-text-editor__mode-btn')['white-space']).toBe('nowrap');
  });
});

describe.each(['checkbox', 'radio'])('the texts of a %s', (name) => {
  const file = `${name}/${name}.component.scss`;

  it('break a word that is wider than the field at enlarged text', () => {
    const words = { 'overflow-wrap': 'break-word', ...HYPHENS };
    expect(valuesOf(file, `.${name}-label-text`, ENLARGED)).toEqual({ 'min-inline-size': '0', ...words });
    expect(valuesOf(file, `.${name}-help-text`, ENLARGED)).toEqual(words);
    expect(valuesOf(file, `.${name}-error-message`, ENLARGED)).toEqual(words);
  });

  it('never stand wider than the place of the field, and a width set by the page wins', () => {
    expect(valuesOf(file, `.${name}-label`, ENLARGED)).toEqual({ 'max-inline-size': '100%' });
    expect(valuesOf(file, ':where(:host)', ENLARGED)).toEqual({ 'max-inline-size': '100%' });
  });

  it('are unchanged at 100 % text', () => {
    const normal = rulesOf(file).filter((rule) => !ENLARGED.test(rule.at));
    expect(normal.filter((rule) => /overflow-wrap|hyphen|max-inline-size/.test(Object.keys(rule.body).join()))).toEqual([]);
  });
});
