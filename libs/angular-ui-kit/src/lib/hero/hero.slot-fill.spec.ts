import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { BadgeComponent } from '@lifecorner/angular-ui-kit/badge';
import { HeroComponent, type HeroVariant } from './hero.component';

/**
 * Components in the default slot keep full opacity, and the body takes the
 * band's ink (the roles of `.lc-band`, see the foundation). The contrast of the
 * pairs is checked centrally (band.spec.ts, role-contrast.spec.ts).
 */
const heroCss = compile(resolve(__dirname, 'hero.component.scss')).css;

/** The body of the first rule whose selector is exactly `selector`. */
function rule(css: string, selector: string): string {
  const at = css.startsWith(`${selector} {`) ? 0 : css.indexOf(`\n${selector} {`);
  expect([selector, at > -1]).toEqual([selector, true]);
  const open = css.indexOf('{', at);
  return css.slice(open + 1, css.indexOf('}', open));
}

describe('lc-hero — slot ink', () => {
  it('the body never dims through opacity and has no colour of its own', () => {
    const body = rule(heroCss, '.hero__body');
    expect(body).not.toMatch(/color/);
    expect(body).not.toMatch(/opacity/);
    // No rule dims anything through opacity; `opacity: 1` doesn't dim (a focused
    // loading button stays opaque), so it isn't counted.
    const dimmed = [...heroCss.matchAll(/\n([^{}\n]+) \{[^{}]*opacity:(?!\s*1;)/g)].map((m) => m[1]);
    expect(dimmed).toEqual([]);
  });
});

@Component({
  standalone: true,
  imports: [HeroComponent, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (withFill()) {
      <lc-hero title="Cockpit" [fill]="fill()" [variant]="variant()">
        <p>September 2026</p>
        <lc-badge size="sm" tone="warning" [rounded]="true">Entwurf</lc-badge>
        <div hero-footer>Stand</div>
      </lc-hero>
    } @else {
      <lc-hero title="Cockpit" [variant]="variant()">
        <p>September 2026</p>
        <lc-badge size="sm" tone="warning" [rounded]="true">Entwurf</lc-badge>
        <div hero-footer>Stand</div>
      </lc-hero>
    }
    <lc-hero title="Attribute" fill />
  `,
})
class Host {
  readonly withFill = signal(true);
  readonly fill = signal(false);
  readonly variant = signal<HeroVariant>('default');
}

describe('lc-hero — fill (3.37)', () => {
  let fixture: ComponentFixture<Host>;
  const heroes = () => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('lc-hero'));
  const strip = (html: string) => html.replace(/<!--[^]*?-->/g, '').replace(/\s_ng(content|host)-[\w-]+=""/g, '');

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Host] });
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
  });

  afterEach(() => fixture?.destroy());

  it('defaults to false', () => {
    const hero = fixture.debugElement.children.find((c) => c.componentInstance instanceof HeroComponent)?.componentInstance as HeroComponent;
    expect(hero.fill()).toBe(false);
  });

  it('AC-18: without fill the host has no class, and the hero renders as without the input', () => {
    const [bound] = heroes();
    expect(bound.classList).not.toContain('lc-hero--fill');
    const withoutClass = (el: HTMLElement) => strip(el.outerHTML).replace(/ class="[^"]*"/, '');
    const withInput = withoutClass(bound);
    fixture.componentInstance.withFill.set(false);
    fixture.detectChanges();
    expect(withoutClass(heroes()[0])).toBe(withInput);
  });

  it('AC-17: fill puts lc-hero--fill on the host only; the band markup is unchanged', () => {
    const inner = strip(heroes()[0].innerHTML);
    fixture.componentInstance.fill.set(true);
    fixture.detectChanges();
    expect(heroes()[0].classList).toContain('lc-hero--fill');
    expect(strip(heroes()[0].innerHTML)).toBe(inner);
    // As a bare attribute too (booleanAttribute).
    expect(heroes()[1].classList).toContain('lc-hero--fill');
  });

  it('AC-17/AC-18: the host becomes a flex column, the band grows, the media grid keeps its rows at the top', () => {
    expect(rule(heroCss, ':host(.lc-hero--fill)')).toMatch(/^\s*display: flex;\s*flex-direction: column;\s*$/);
    expect(rule(heroCss, ':host(.lc-hero--fill) > .hero')).toMatch(/^\s*flex: 1 1 auto;\s*$/);
    expect(rule(heroCss, ':host(.lc-hero--fill) .hero__inner')).toMatch(/^\s*align-content: start;\s*$/);
    // The base stays: a block host, the band a flex column whose inner part takes the free height.
    // `background: none`: since 4.0 `.lc-band` on the host paints a ground, and `.hero` has its own with corners.
    expect(rule(heroCss, ':host')).toMatch(/^\s*display: block;\s*width: 100%;\s*background: none;\s*$/);
    expect(rule(heroCss, '.hero__inner')).toMatch(/^\s*flex: 1;\s*$/);
    expect(rule(heroCss, '.hero')).toMatch(/display: flex;\s*flex-direction: column;\s*justify-content: space-between;/);
  });

  it('AC-15: a badge in the default slot sits in the body, a plain lc-badge', () => {
    const body = heroes()[0].querySelector('.hero__body') as HTMLElement;
    expect(body.querySelector('lc-badge')?.textContent?.trim()).toBe('Entwurf');
  });
});
