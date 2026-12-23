import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { compile } from 'sass';
import { join } from 'path';
import { ToggleGroupComponent, ToggleOption } from './toggle-group.component';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * Request 071 (3.50, finance-intelligence vertraege-prove-2026-11-19 row 2,
 * AC-19): `touchTarget` gives each option a hit area of at least 44 × 44 px
 * without changing the look of sm/md/lg; the default renders as before.
 */
@Component({
  imports: [ToggleGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-toggle-group
      [options]="options"
      [(selected)]="selected"
      [size]="size()"
      [touchTarget]="touch()"
      ariaLabel="Status"
    />
    <lc-toggle-group [options]="options" ariaLabel="Plain" />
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
  readonly touch = signal(true);
}

describe('lc-toggle-group touchTarget (3.50)', () => {
  const css = '\n' + compile(join(__dirname, 'toggle-group.component.scss'), { loadPaths: [join(__dirname, '../../styles')] }).css;
  const rule = (selector: string): string => {
    const start = css.indexOf(`\n${selector} {`);
    expect([selector, start > -1]).toEqual([selector, true]);
    return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim().replace(/\s+/g, ' ');
  };

  function render() {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const [touch, plain] = Array.from(fixture.nativeElement.querySelectorAll('.lc-toggle-group')) as HTMLElement[];
    return { fixture, touch, plain };
  }

  it('default: the group keeps exactly its old classes (no touch modifier)', () => {
    const { plain } = render();
    expect(plain.className).toBe('lc-toggle-group lc-toggle-group--md');
  });

  it.each(['sm', 'md', 'lg'] as const)('on (%s): adds lc-toggle-group--touch beside the size class', (size) => {
    const { fixture, touch } = render();
    fixture.componentInstance.size.set(size);
    fixture.detectChanges();
    // NgClass re-adds the changed classes, so compare the set, not the order.
    expect([...touch.classList].sort()).toEqual(['lc-toggle-group', `lc-toggle-group--${size}`, 'lc-toggle-group--touch'].sort());
  });

  it('switching it off removes the modifier again', () => {
    const { fixture, touch } = render();
    fixture.componentInstance.touch.set(false);
    fixture.detectChanges();
    expect(touch.className).toBe('lc-toggle-group lc-toggle-group--lg');
  });

  it('keeps radiogroup semantics, the roving tabindex and the arrow keys', async () => {
    const { fixture, touch } = render();
    expect(touch.getAttribute('role')).toBe('radiogroup');
    const buttons = Array.from(touch.querySelectorAll('button')) as HTMLButtonElement[];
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

  it('CSS: options are positioned and at least 44 px wide, label centred', () => {
    expect(rule('.lc-toggle-group__btn')).toContain('position: relative;');
    expect(rule('.lc-toggle-group--touch .lc-toggle-group__btn')).toBe('min-inline-size: 44px; justify-content: center;');
    // 4.0: the options are plates on a tinted ground, so the group never clips.
    expect(rule('.lc-toggle-group')).not.toContain('overflow');
  });

  it('CSS: a transparent extension covers the group padding and reaches 44 px with touchTarget', () => {
    // 4.0: without touchTarget an option is as tall as the group, which is as tall as the control.
    expect(rule('.lc-toggle-group__btn::before')).toBe('content: ""; position: absolute; inset-block: -3px; inset-inline: 0;');
    expect(rule('.lc-toggle-group')).toContain('padding: 3px;');
    expect(rule('.lc-toggle-group--touch .lc-toggle-group__btn::before')).toBe('inset-block: min(-3px, (100% - 44px) / 2);');
  });

  it('CSS: sm and md take their height from the density, less the 2 × 3 px of the group (4.0)', () => {
    expect(rule('.lc-toggle-group--sm .lc-toggle-group__btn')).toBe(
      'min-height: calc(var(--lc-control-height-small, 2rem) - 6px); padding: 0 0.625rem; font-size: var(--lc-text-small, 0.8125rem);',
    );
    expect(rule('.lc-toggle-group--md .lc-toggle-group__btn')).toBe(
      'min-height: calc(var(--lc-control-height, 2.25rem) - 6px); padding: 0 0.875rem; font-size: var(--lc-text, 0.875rem);',
    );
    expect(rule('.lc-toggle-group--lg .lc-toggle-group__btn')).toBe('padding: 0.5rem 1rem; font-size: var(--typography-font-size-base, 1rem);');
  });
});
