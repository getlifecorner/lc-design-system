import { ChangeDetectionStrategy, Component, reflectComponentType, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { valuesOf } from '../../testing/css-rules';
import { ButtonComponent } from './button.component';
import type { ButtonTone, ButtonVariant } from './button.component';
import { ButtonLinkComponent } from './button-link.component';

@Component({
  imports: [ButtonComponent, ButtonLinkComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-button [variant]="variant()" [tone]="tone()">Abmelden</lc-button>
    <a lcButton href="/abmelden" [variant]="variant()" [tone]="tone()">Abmelden</a>
    <lc-button variant="outline">Standard</lc-button>
    <a lcButton href="/standard" variant="outline">Standard</a>
  `,
})
class HostComponent {
  readonly variant = signal<ButtonVariant>('outline');
  readonly tone = signal<ButtonTone | undefined>(undefined);
}

/** `tone` is the meaning on every form; absent, the form has its own look (neutral). */
describe('lc-button / a[lcButton] — tone on the outline and ghost forms', () => {
  function render(variant: ButtonVariant, tone: ButtonTone | undefined) {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.variant.set(variant);
    fixture.componentInstance.tone.set(tone);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const [button, plainButton] = [...el.querySelectorAll('button')];
    const [link, plainLink] = [...el.querySelectorAll('a')];
    return { button, link, plainButton, plainLink };
  }

  const sorted = (e: Element) => [...e.classList].sort().join(' ');

  it('adds an optional `tone` input to both, unset by default, documented with @default', () => {
    for (const [type, file] of [[ButtonComponent, 'button.component.ts'], [ButtonLinkComponent, 'button-link.component.ts']] as const) {
      expect(reflectComponentType<ButtonComponent | ButtonLinkComponent>(type)?.inputs.map((i) => i.propName)).toContain('tone');
      const source = readFileSync(resolve(__dirname, file), 'utf-8');
      expect(source).toMatch(/@default undefined\s*\*\/\s*readonly tone = input<ButtonTone \| undefined>\(undefined\);/);
    }
  });

  it('renders the default outline without a tone class', () => {
    const { plainButton, plainLink } = render('outline', undefined);
    expect(sorted(plainButton)).toBe('btn btn-md btn-outline');
    expect(sorted(plainLink)).toBe('btn btn-md btn-outline');
  });

  it('adds btn-tone-primary to an outline button and link with tone="primary"', () => {
    const { button, link } = render('outline', 'primary');
    expect(sorted(button)).toBe('btn btn-md btn-outline btn-tone-primary');
    expect(sorted(link)).toBe('btn btn-md btn-outline btn-tone-primary');
  });

  it.each<ButtonVariant>(['primary', 'secondary', 'ghost', 'link'])('ignores tone on variant="%s" only through its class list', (variant) => {
    const { button, link } = render(variant, 'primary');
    expect(button.classList).toContain('btn-tone-primary');
    expect(link.classList).toContain('btn-tone-primary');
  });

  describe('styles', () => {
    const css = compile(resolve(__dirname, 'button.component.scss')).css;
    const rule = (selector: string) => {
      const at = css.indexOf(`\n${selector} {`);
      return at < 0 ? '' : css.slice(at, css.indexOf('}', at));
    };

    it('the primary tone takes the brand mark for text and border of an outline button', () => {
      const tone = rule('.btn-tone-primary');
      expect(tone).toContain('--_ink: var(--lc-mark)');
      expect(tone).toContain('--_line: var(--lc-mark)');
    });

    // A line's colour as the ground took the label of a pressed button down to 3.46:1; the
    // contrast of the step is in `role-contrast.spec.ts`.
    it.each(['primary', 'success', 'warning', 'danger', 'info'])('tone %s presses to a step of its text colour over the hover tint', (tone) => {
      const values = valuesOf('button/button.component.scss', `.btn-tone-${tone}`);
      expect(values['--_soft-active']).toBe('color-mix(in oklab, var(--_ink) 4%, var(--_soft))');
      expect(values['--_soft']).toBe(tone === 'primary' ? 'var(--lc-selected)' : `var(--lc-tone-${tone}-soft)`);
      expect(rule('.btn-outline:active:not(:disabled, .btn-loading)')).toContain('background-color: var(--_soft-active)');
      expect(rule('.btn-ghost:active:not(:disabled, .btn-loading)')).toContain('background-color: var(--lc-button-ghost-active-bg, var(--_soft-active))');
    });

    it('without a tone keeps the grounds of a row: hovered and selected', () => {
      for (const form of ['.btn-outline', '.btn-ghost']) {
        expect(rule(form)).toContain('--_soft: var(--lc-hover)');
        expect(rule(form)).toContain('--_soft-active: var(--lc-selected)');
      }
      expect(rule('.btn-tone-neutral')).not.toContain('--_soft');
    });

    it('pressed by key takes the label of the hovered button, before the look of a toggle that is on', () => {
      expect(rule('.btn-outline:active:where(:not(:disabled, .btn-loading))')).toContain('color: var(--_ink-hover)');
      expect(rule('.btn-ghost:active:where(:not(:disabled, .btn-loading))')).toContain(
        'color: var(--lc-button-ghost-hover-fg, var(--lc-button-ghost-fg, var(--_ink-hover)))',
      );
      expect(css.indexOf('.btn-ghost:active:where(')).toBeLessThan(css.indexOf('.btn-outline[aria-pressed=true]'));
    });

    it('secondary keeps its tint in every state; the line is the sign of hover and press', () => {
      // On a tinted row the ground is the row's own plate (`--_lc-plate`), elsewhere the tint.
      expect(rule('.btn-secondary')).toContain(
        'background-color: var(--lc-button-secondary-bg, var(--_lc-plate, color-mix(in oklab, var(--_ink) 10%, transparent)))',
      );
      for (const [state, share] of [['hover', 30], ['active', 60]] as const) {
        const text = rule(`.btn-secondary:${state}:not(:disabled, .btn-loading)`);
        expect(text).toContain(`border-color: color-mix(in oklab, var(--_ink) ${share}%, transparent)`);
        expect(text).not.toContain('background');
      }
    });

    it('draws the default outline with the field line and the ink', () => {
      const outline = rule('.btn-outline');
      expect(outline).toContain('background-color: var(--lc-button-outline-bg, transparent)');
      expect(outline).toContain('border-color: var(--_line)');
      expect(outline).toContain('color: var(--_ink)');
      expect(rule('.btn-outline')).toContain('--_line: var(--lc-field-line)');
    });
  });
});
