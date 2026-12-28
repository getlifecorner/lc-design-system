import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { compile } from 'sass';
import { join } from 'path';
import { ToggleGroupComponent, ToggleOption } from './toggle-group.component';
import { audit, violations } from '../../testing/axe-jsdom';
import { valuesOf } from '../../testing/css-rules';

/**
 * Touch target (4.0, WCAG 2.5.5): on a coarse pointer each option is a hit area of
 * at least 44 px without changing the look of sm/md/lg. There is no input for it since
 * 4.0: the rule is the default, not an opt-in. In px since 4.1: `--lc-touch` is a rem
 * value, so at 200 % text the areas were 88 px high and lay over the row above.
 */
@Component({
  imports: [ToggleGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-toggle-group [options]="options" [(value)]="selected" [size]="size()" ariaLabel="Status" />
  `,
})
class HostComponent {
  readonly options: ToggleOption[] = [
    { value: 'all', label: 'Alle' },
    { value: 'active', label: 'Aktiv' },
    { value: 'ended', label: 'Gekündigt' },
  ];
  readonly selected = signal('all');
  readonly size = signal<'sm' | 'md' | 'lg'>('lg');
}

describe('lc-toggle-group touch target (4.0)', () => {
  const css = '\n' + compile(join(__dirname, 'toggle-group.component.scss'), { loadPaths: [join(__dirname, '../../styles')] }).css;
  const rule = (selector: string): string => {
    const start = css.indexOf(`\n${selector} {`);
    expect([selector, start > -1]).toEqual([selector, true]);
    return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim().replace(/\s+/g, ' ');
  };
  /** What a selector gets on a coarse pointer (the touch target). */
  const coarse = (selector: string) => valuesOf('toggle-group/toggle-group.component.scss', selector, /^@media \(pointer: coarse\)$/);

  function render() {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const group = fixture.nativeElement.querySelector('.lc-toggle-group') as HTMLElement;
    return { fixture, group };
  }

  it('renders the size class only: the touch target is not a class', () => {
    const { group } = render();
    expect([...group.classList].sort()).toEqual(['lc-toggle-group', 'lc-toggle-group--lg']);
    expect(css).not.toContain('lc-toggle-group--touch');
  });

  it.each(['sm', 'md', 'lg'] as const)('%s keeps its size class and gets no extra class', (size) => {
    const { fixture, group } = render();
    fixture.componentInstance.size.set(size);
    fixture.detectChanges();
    expect([...group.classList].sort()).toEqual(['lc-toggle-group', `lc-toggle-group--${size}`].sort());
  });

  it('keeps radiogroup semantics, the roving tabindex and the arrow keys', async () => {
    const { fixture, group } = render();
    expect(group.getAttribute('role')).toBe('radiogroup');
    const buttons = Array.from(group.querySelectorAll('button')) as HTMLButtonElement[];
    expect(buttons.map((b) => [b.getAttribute('role'), b.getAttribute('tabindex')])).toEqual([
      ['radio', '0'],
      ['radio', '-1'],
      ['radio', '-1'],
    ]);
    buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toBe('ended');
    expect(document.activeElement).toBe(buttons[2]);
    expect(violations(await audit(fixture.nativeElement))).toEqual([]);
  });

  it('CSS: options are positioned; on a coarse pointer they are at least 44 px wide, label centred', () => {
    expect(rule('.lc-toggle-group__btn')).toContain('position: relative;');
    expect(coarse('.lc-toggle-group__btn')).toEqual({ 'min-inline-size': '44px' });
    expect(rule('.lc-toggle-group__btn')).toContain('justify-content: center;');
    // The look is the group's: the options are plates on a tinted ground, so the group never clips.
    expect(rule('.lc-toggle-group')).not.toContain('overflow');
  });

  it('CSS: a transparent extension covers the group padding and reaches the touch height on a coarse pointer', () => {
    expect(rule('.lc-toggle-group__btn::before')).toBe('content: ""; position: absolute; z-index: -1; inset-block: -3px; inset-inline: 0;');
    expect(rule('.lc-toggle-group')).toContain('padding: 3px;');
    expect(coarse('.lc-toggle-group__btn::before')).toEqual({ 'inset-block': 'min(-3px, (100% - 44px) / 2)' });
  });

  // `elementFromPoint` at the lowest and the highest pixel of every option is measured on the stories.
  it('CSS: the areas lie under the options, so the lowest pixel of an option is its own (4.2)', () => {
    const file = 'toggle-group/toggle-group.component.scss';
    expect(valuesOf(file, '.lc-toggle-group')['isolation']).toBe('isolate');
    expect(valuesOf(file, '.lc-toggle-group__btn::before')['z-index']).toBe('-1');
    // Its opacity makes a layer of its own, where the area would lie over the row above again.
    expect(valuesOf(file, '.lc-toggle-group__btn--disabled::before')).toEqual({ content: 'none' });
  });

  it('CSS: with enlarged text no option of a wide group is wider than the group (4.2)', () => {
    const file = 'toggle-group/toggle-group.component.scss';
    const option = ':host(.lc-toggle-group--full-width) .lc-toggle-group .lc-toggle-group__btn';
    const enlarged = /^@container style\(--_lc-text-enlarged: 1px\)$/;
    // A basis of 0 or 44 px with this least width would squeeze all options into one row.
    expect(valuesOf(file, option, enlarged)).toEqual({ flex: '1 0 auto', 'min-inline-size': '0' });
    expect(valuesOf(file, option, /--_lc-text-enlarged.*pointer: coarse/)).toEqual({ 'min-inline-size': '44px' });
    expect(valuesOf(file, `${option} .lc-toggle-group__label`, enlarged)).toEqual({ 'min-inline-size': '0' });
    expect(valuesOf(file, '.lc-toggle-group__btn', enlarged)).toMatchObject({ 'max-inline-size': '100%', 'overflow-wrap': 'break-word', hyphens: 'auto' });
    // At normal text the option still keeps its label whole, as before.
    expect(valuesOf(file, ':host(.lc-toggle-group--full-width) .lc-toggle-group__btn')).toMatchObject({ flex: '1 1 0', 'min-inline-size': 'fit-content' });
  });

  it('CSS: every size takes its height from the density, less the 2 × 3 px of the group (4.0)', () => {
    expect(rule('.lc-toggle-group--sm .lc-toggle-group__btn')).toBe(
      'min-height: calc(var(--lc-control-height-sm) - 6px); padding: 0 0.625rem; font-size: var(--lc-text-sm);',
    );
    expect(rule('.lc-toggle-group--md .lc-toggle-group__btn')).toBe(
      'min-height: calc(var(--lc-control-height) - 6px); padding: 0 0.875rem; font-size: var(--lc-text);',
    );
    expect(rule('.lc-toggle-group--lg .lc-toggle-group__btn')).toBe(
      'min-height: calc(var(--lc-control-height-lg) - 6px); padding: 0 1rem; font-size: var(--lc-font-size-base);',
    );
  });
});
