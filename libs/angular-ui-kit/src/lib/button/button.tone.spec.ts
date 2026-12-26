import { ChangeDetectionStrategy, Component, reflectComponentType, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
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

    it('presses to the hairline of the primary tone', () => {
      expect(rule('.btn-tone-primary')).toContain('--_soft-active: var(--lc-hairline)');
      expect(rule('.btn-outline:active:not(:disabled, .btn-loading)')).toContain('background-color: var(--_soft-active)');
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
