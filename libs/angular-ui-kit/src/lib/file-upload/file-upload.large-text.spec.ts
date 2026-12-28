import { rulesOf, valuesOf } from '../../testing/css-rules';

/**
 * 4.3: beside a long text and with text at 200 % the field asked for its longest word (216 px)
 * or the 10rem of the image tile (320 px), so a page of 320 px ran 87 and 191 px out of the
 * window. jsdom has no layout, so the rules are read from the compiled CSS.
 */
describe('FileUploadComponent beside a long text, at enlarged text', () => {
  const FILE = 'file-upload/file-upload.component.scss';
  const at = /^@container style\(--_lc-text-enlarged: 1px\)$/;
  const enlarged = rulesOf(FILE).filter((rule) => at.test(rule.at));

  it.each(['.file-upload__hint', '.file-upload__accept', '.file-upload__count', '.file-upload__file-state', '.file-upload-image__actions'])(
    'a long word breaks at a hyphen, or inside where none fits: %s',
    (selector) => {
      expect(valuesOf(FILE, selector, at)).toMatchObject({
        'overflow-wrap': 'anywhere',
        hyphens: 'auto',
        'hyphenate-limit-chars': 'var(--_lc-hyphenate-limit, 12 4 3)',
      });
      expect(valuesOf(FILE, selector)['hyphens']).toBeUndefined();
    },
  );

  it('the image tile and a file name in one line ask for no width', () => {
    for (const selector of ['.file-upload-image', '.file-upload__list']) {
      expect(valuesOf(FILE, selector, at)).toEqual({ display: 'grid', 'grid-template-columns': 'minmax(0, 1fr)' });
      // At normal text they are the columns they were.
      expect(valuesOf(FILE, selector)).toMatchObject({ display: 'flex', 'flex-direction': 'column' });
    }
  });

  it('the buttons beside the tile are at most as wide as the field and break their words', () => {
    expect(valuesOf(FILE, '.file-upload-image__actions', at)).toMatchObject({ '--lc-button-overflow-wrap': 'anywhere', 'max-inline-size': '100%' });
    expect(rulesOf('button/button.component.scss').some((rule) => rule.body['overflow-wrap'] === 'var(--lc-button-overflow-wrap, break-word)')).toBe(true);
  });

  it('a file name gets no hyphen, which would read as a part of it', () => {
    const hyphens = enlarged.filter((rule) => rule.body['hyphens']).flatMap((rule) => rule.selectors);
    expect(hyphens.filter((selector) => /file-name|rejection/.test(selector))).toEqual([]);
  });

  it('the least width stays the one of the other fields', () => {
    const line = rulesOf(FILE).filter((rule) => rule.selectors.some((selector) => selector.startsWith(':host(:not(.lc-file-upload--picker))::after')));
    expect(line).toHaveLength(1);
    expect(line[0].body['inline-size']).toBe('min(8rem, 37vw, 160px)');
    expect(enlarged.flatMap((rule) => rule.selectors).filter((selector) => selector.includes(':host'))).toEqual([]);
  });
});
