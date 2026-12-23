import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { compile } from 'sass';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { ButtonComponent, type ButtonFullWidth } from './button.component';
import { ButtonLinkComponent } from './button-link.component';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * 3.60 (request 083, life-os G-WP1, AC-21, AC-22, D-11): `fullWidth="mobile"`
 * stretches `lc-button` and `a[lcButton]` below 481 px viewport width only.
 * jsdom applies no stylesheets, so the media rule is read from the compiled CSS;
 * the widths at 360/480/481/1280 px are measured on *Full Width On Mobile*.
 * Also the `--lc-btn-flush-min-height` hook (finligence services-prove row 2,
 * AC-16, AC-17, D-9).
 */
const css = '\n' + compile(resolve(__dirname, 'button.component.scss')).css;

@Component({
  imports: [ButtonComponent, ButtonLinkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-button variant="primary" size="lg" [fullWidth]="fullWidth()" [iconOnly]="iconOnly()" [shape]="shape()">Auf die Warteliste</lc-button>
    <a lcButton variant="primary" size="lg" [fullWidth]="fullWidth()" [iconOnly]="iconOnly()" href="#warteliste">Auf die Warteliste</a>
  `,
})
class HostComponent {
  readonly fullWidth = signal<ButtonFullWidth>(false);
  readonly iconOnly = signal(false);
  readonly shape = signal<'default' | 'row'>('default');
}

describe('fullWidth="mobile" (3.60, request 083)', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [HostComponent] }));

  const setup = () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const classes = () => [el.querySelector('button') as HTMLElement, el.querySelector('a') as HTMLElement].map((e) => [...e.classList].sort());
    return { fixture, host: fixture.componentInstance, el, classes };
  };

  it('false (default) and true keep their 3.59 classes; neither gets the mobile class', () => {
    const { fixture, host, classes } = setup();
    expect(classes()).toEqual([
      ['btn', 'btn-lg', 'btn-primary'],
      ['btn', 'btn-lg', 'btn-primary'],
    ]);
    host.fullWidth.set(true);
    fixture.detectChanges();
    expect(classes()).toEqual([
      ['btn', 'btn-full-width', 'btn-lg', 'btn-primary'],
      ['btn', 'btn-full-width', 'btn-lg', 'btn-primary'],
    ]);
  });

  it("'mobile' sets btn-full-width-mobile (not btn-full-width) on both", () => {
    const { fixture, host, classes } = setup();
    host.fullWidth.set('mobile');
    fixture.detectChanges();
    expect(classes()).toEqual([
      ['btn', 'btn-full-width-mobile', 'btn-lg', 'btn-primary'],
      ['btn', 'btn-full-width-mobile', 'btn-lg', 'btn-primary'],
    ]);
  });

  it("shape=\"row\" drops 'mobile' as it drops true", () => {
    const { fixture, host, el } = setup();
    host.fullWidth.set('mobile');
    host.shape.set('row');
    fixture.detectChanges();
    expect((el.querySelector('button') as HTMLElement).classList).not.toContain('btn-full-width-mobile');
  });

  it('axe passes with the German label', async () => {
    const { fixture, host, el } = setup();
    host.fullWidth.set('mobile');
    fixture.detectChanges();
    document.body.appendChild(el);
    expect(violations(await audit(el))).toEqual([]);
    el.remove();
  });

  it('CSS: full width below 481 px only, right after .btn-full-width at its weight', () => {
    expect(css).toMatch(/\n@media \(max-width: 480\.98px\) \{\s*\.btn-full-width-mobile \{\s*width: 100%;\s*\}\s*\}/);
    const fw = css.indexOf('\n.btn-full-width {');
    // The size mixins have their own 480.98 px queries; this is the one that holds .btn-full-width-mobile.
    const mobile = css.search(/\n@media \(max-width: 480\.98px\) \{\s*\.btn-full-width-mobile/);
    expect(fw).toBeGreaterThan(-1);
    // Nothing between the two rules.
    expect(css.slice(fw, mobile).match(/\{/g)).toHaveLength(1);
    // iconOnly sizes (0,2,0) out-weigh the one-class rule, as they out-weigh .btn-full-width.
    expect(css).toMatch(/\n\.btn-lg\.btn-icon-only \{[^}]*width: var\(--lc-control-height-lg\)/);
    expect(css.match(/btn-full-width-mobile/g)).toHaveLength(1);
  });

  it('JSDoc of both inputs names the 481 px rule and @default false; the type is exported', () => {
    for (const file of ['button.component.ts', 'button-link.component.ts']) {
      const ts = readFileSync(resolve(__dirname, file), 'utf8');
      const at = ts.indexOf('readonly fullWidth = input<ButtonFullWidth>(false);');
      expect([file, at > -1]).toEqual([file, true]);
      const doc = ts.slice(ts.lastIndexOf('/**', at), at).replace(/\s*\n\s*\*\s?/g, ' ');
      // 3.63.1: the JSDoc gives an origin as a version only, so the sentence changed.
      expect(doc).toContain("`'mobile'`: only below 481 px viewport width (a media query, so prerendered HTML is right).");
      expect(doc).toContain('@default false');
    }
    expect(readFileSync(resolve(__dirname, 'button.component.ts'), 'utf8')).toContain("export type ButtonFullWidth = boolean | 'mobile';");
  });
});

describe('--lc-btn-flush-min-height (3.60, request 083)', () => {
  const flush = '.btn-link.btn-flush:not(.btn-icon-only, .btn-inline)';

  it('is read only by the flush rule, with the 44 px default and a 24 px floor', () => {
    const start = css.indexOf(`\n${flush} {`);
    const body = css.slice(start, css.indexOf('}', start));
    expect(body).toContain('min-height: max(24px, var(--lc-btn-flush-min-height, var(--lc-touch)));');
    expect(css.match(/--lc-btn-flush-min-height/g)).toHaveLength(1);
  });
});
