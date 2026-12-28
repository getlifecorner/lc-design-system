import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { ListComponent, type ListVariant } from './list.component';

@Component({
  standalone: true,
  imports: [CardComponent, ListComponent],
  template: `
    <lc-list class="page" />
    <lc-card>
      <lc-list class="on-card" [framed]="framed()" [variant]="variant()" />
      <section><lc-list class="section" /></section>
    </lc-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  readonly framed = signal(false);
  readonly variant = signal<ListVariant>('default');
}

/**
 * 4.0: `--lc-list-row-padding-inline` sets the room at both sides of every row.
 * Without the hook every size keeps the padding it had, and a list on a card, a
 * drawer, a dialog or a popover lines up with the text there: its host sets
 * `--_lc-list-in`, which stands between the hook and the size.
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
    ['.lc-list--lg .lc-list__item', 'padding: var(--lc-card-padding) var(--lc-list-row-padding-inline, var(--_lc-list-in, min(1.25rem, 20px)))'],
    ['.lc-list--card .lc-list__item', 'padding: 0.75rem var(--lc-list-row-padding-inline, 1rem)'],
    ['.lc-list--sm .lc-list__heading-item', 'padding-inline: var(--lc-list-row-padding-inline, var(--_lc-list-in, var(--lc-card-padding-sm)))'],
    ['.lc-list--lg .lc-list__heading-item', 'padding-inline: var(--lc-list-row-padding-inline, var(--_lc-list-in, min(1.25rem, 20px)))'],
    ['.lc-list--card .lc-list__heading-item', 'padding-inline: var(--lc-list-row-padding-inline, 1rem)'],
  ])('%s reads the hook and falls back to its size', (selector, expected) => {
    expect(rule(selector)).toContain(expected);
  });

  it('an indented row starts at the hook plus its steps', () => {
    expect(rule('.lc-list--sm :is(.lc-list__item, .lc-list__heading-item).lc-list__indent-2')).toContain(
      'padding-inline-start: calc(var(--lc-list-row-padding-inline, var(--_lc-list-in, var(--lc-card-padding-sm))) + 2 * var(--_lc-list-indent-step))',
    );
  });

  describe('on a card, a drawer, a dialog or a popover', () => {
    it('rows keep 8 px and the list reaches as far to the outside, unless the hook is set or the body has no padding', () => {
      // The distance comes from the body (`parts.surface`), unset without a padding.
      const body = rule(':host(.lc-list-host--bare)');
      expect(body).toContain('margin-inline: clamp(-1 * var(--_lc-surface-rows, 0px), var(--lc-list-row-padding-inline, -1px) * 9999, 0px);');
      expect(body).toContain('--_lc-list-in: var(--_lc-surface-rows);');
      expect(body).toContain('--_lc-list-divider-end: clamp(0px, var(--lc-list-row-padding-inline, -1px) * -9999, var(--_lc-surface-rows, 0px));');
      expect(body).toContain('--_lc-list-row-radius: clamp(0px, var(--lc-list-row-padding-inline, -1px) * -9999, min(var(--lc-radius-control), var(--_lc-surface-rows, 0px) * 9999));');
    });

    it('a list inside a row of such a list starts from its own size again', () => {
      expect(rule(':host')).toContain('--_lc-list-in: initial; --_lc-list-divider-end: initial; --_lc-list-row-radius: initial;');
    });

    it('the divider ends where the texts end, on both writing directions', () => {
      // `:where()` keeps it off the cards of `variant="card"` (4.2).
      const flat = '.lc-list--vertical.lc-list--with-dividers:where(:not(.lc-list--card)) .lc-list__item';
      expect(rule(flat)).toContain(
        'background-position: right var(--_lc-list-divider-end, 0px) bottom 0;',
      );
      expect(rule(`${flat}:dir(rtl)`)).toContain(
        'background-position: left var(--_lc-list-divider-end, 0px) bottom 0;',
      );
    });

    it('only flat rows line up, also in an element of the page, and not outside of a card', () => {
      const fixture = TestBed.createComponent(HostComponent);
      const lines = (name: string) => (fixture.nativeElement as HTMLElement).querySelector(`.${name}`)?.classList.contains('lc-list-host--bare');
      fixture.detectChanges();
      expect(['page', 'on-card', 'section'].map(lines)).toEqual([false, true, true]);
      fixture.componentInstance.framed.set(true);
      fixture.detectChanges();
      expect(lines('on-card')).toBe(false);
      fixture.componentInstance.framed.set(false);
      fixture.componentInstance.variant.set('card');
      fixture.detectChanges();
      expect(lines('on-card')).toBe(false);
    });
  });
});
