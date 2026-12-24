import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { ListComponent } from './list.component';

/**
 * 4.0: `--lc-list-row-padding-inline` sets the room at both sides of every row.
 * Without the hook every size keeps the padding it had, and a list directly in
 * the body of a card, a drawer or a dialog lines up with the heading: its host
 * sets `--_lc-list-in`, which stands between the hook and the size.
 */
describe('ListComponent --lc-list-row-padding-inline', () => {
  const css = '\n' + compile(resolve(__dirname, 'list.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] }).css;
  const rule = (selector: string) => {
    const at = css.indexOf(`\n${selector} {`);
    expect(at).toBeGreaterThan(-1);
    return css.slice(at, css.indexOf('}', at)).replace(/\s+/g, ' ');
  };

  it.each([
    // 4.0: a row is a row height high (min-height), with a space-2 (sm: space-1) block padding.
    ['.lc-list__item', 'padding: var(--lc-space-2) var(--lc-list-row-padding-inline, var(--_lc-list-in, var(--lc-card-padding)))'],
    ['.lc-list--sm .lc-list__item', 'padding: var(--lc-space-1) var(--lc-list-row-padding-inline, var(--_lc-list-in, var(--lc-card-padding-sm)))'],
    ['.lc-list--lg .lc-list__item', 'padding: var(--lc-card-padding) var(--lc-list-row-padding-inline, var(--_lc-list-in, var(--lc-space-5)))'],
    ['.lc-list--card .lc-list__item', 'padding: 0.75rem var(--lc-list-row-padding-inline, 1rem)'],
    ['.lc-list--sm .lc-list__heading-item', 'padding-inline: var(--lc-list-row-padding-inline, var(--_lc-list-in, var(--lc-card-padding-sm)))'],
    ['.lc-list--lg .lc-list__heading-item', 'padding-inline: var(--lc-list-row-padding-inline, var(--_lc-list-in, var(--lc-space-5)))'],
    ['.lc-list--card .lc-list__heading-item', 'padding-inline: var(--lc-list-row-padding-inline, 1rem)'],
  ])('%s reads the hook and falls back to its size', (selector, expected) => {
    expect(rule(selector)).toContain(expected);
  });

  it('an indented row starts at the hook plus its steps', () => {
    expect(rule('.lc-list--sm :is(.lc-list__item, .lc-list__heading-item).lc-list__indent-2')).toContain(
      'padding-inline-start: calc(var(--lc-list-row-padding-inline, var(--_lc-list-in, var(--lc-card-padding-sm))) + 2 * var(--_lc-list-indent-step))',
    );
  });

  describe('in the body of a card, a drawer or a dialog', () => {
    const start = css.indexOf('\n.card:not(.card-padding-none)');
    const selectors = css.slice(start, css.indexOf('{', start)).trim().split(/,\s*/);
    const body = css.slice(css.indexOf('{', start), css.indexOf('}', start)).replace(/\s+/g, ' ');

    it('treats direct children of a body that has a padding', () => {
      expect(selectors.map((one) => one.trim())).toEqual([
        '.card:not(.card-padding-none) > .card__body > :host(.lc-list-host)',
        '.lc-drawer__panel:not(.lc-drawer__panel--body-flush) .lc-drawer__body > :host(.lc-list-host)',
        '.lc-modal:not(.lc-modal--body-flush) .lc-modal__body > :host(.lc-list-host)',
        '.lc-modal:not(.lc-modal--body-flush) .lc-modal__body > [slot=body] > :host(.lc-list-host)',
      ]);
    });

    it('rows keep 8 px and the list reaches 8 px into the padding, unless the hook is set', () => {
      expect(body).toContain('margin-inline: clamp(-1 * var(--lc-space-2), var(--lc-list-row-padding-inline, -1px) * 9999, 0px);');
      expect(body).toContain('--_lc-list-in: var(--lc-space-2);');
      expect(body).toContain('--_lc-list-divider-end: clamp(0px, var(--lc-list-row-padding-inline, -1px) * -9999, var(--lc-space-2));');
      expect(body).toContain('--_lc-list-row-radius: clamp(0px, var(--lc-list-row-padding-inline, -1px) * -9999, var(--lc-radius-control));');
    });

    it('a list inside a row of such a list starts from its own size again', () => {
      expect(rule(':host')).toContain('--_lc-list-in: initial; --_lc-list-divider-end: initial; --_lc-list-row-radius: initial;');
    });

    it('the divider ends where the texts end, on both writing directions', () => {
      expect(rule('.lc-list--vertical.lc-list--with-dividers .lc-list__item')).toContain(
        'background-position: right var(--_lc-list-divider-end, 0px) bottom 0;',
      );
      expect(rule('.lc-list--vertical.lc-list--with-dividers .lc-list__item:dir(rtl)')).toContain(
        'background-position: left var(--_lc-list-divider-end, 0px) bottom 0;',
      );
    });

    it.each([
      [{}, true],
      [{ framed: true }, false],
      [{ variant: 'card' }, false],
    ])('%j: only flat rows line up', (inputs, expected) => {
      TestBed.configureTestingModule({ imports: [ListComponent] });
      const fixture = TestBed.createComponent(ListComponent);
      for (const [name, value] of Object.entries(inputs)) {
        fixture.componentRef.setInput(name, value);
      }
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).classList.contains('lc-list-host')).toBe(expected);
    });
  });
});
