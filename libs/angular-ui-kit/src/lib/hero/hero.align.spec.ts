import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { encapsulateStyle } from '@angular/compiler';
import { resolve } from 'path';
import { compile } from 'sass';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { HeroComponent, type HeroAlign } from './hero.component';

/**
 * 4.1: `align="center"`. The geometry (the middle of label, title, body, rows and media at
 * 360 and 1280 px, right to left and at 200 % text) is measured in the browser; here stands
 * what the rules have to say for it, and that a hero without the input keeps its markup.
 */
const file = 'hero/hero.component.scss';

@Component({
  imports: [HeroComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (withInput()) {
      <lc-hero title="More green for the roof." [align]="align()">
        <p>Text</p>
        <div class="actions">Actions</div>
        <form><fieldset></fieldset></form>
        <div hero-media>Visual</div>
      </lc-hero>
    } @else {
      <lc-hero title="More green for the roof."><p>Text</p></lc-hero>
    }
  `,
})
class Host {
  readonly withInput = signal(false);
  readonly align = signal<HeroAlign>('start');
}

describe('lc-hero: align', () => {
  let fixture: ComponentFixture<Host>;
  const band = () => [...(fixture.nativeElement.querySelector('.hero') as HTMLElement).classList].sort();
  const plain = ['hero', 'hero--content-full', 'hero--default', 'hero--md', 'hero--primary', 'hero--radius-lg'];

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
  });

  it('adds nothing by default, nor for start', () => {
    expect(band()).toEqual(plain);
    fixture.componentInstance.withInput.set(true);
    fixture.detectChanges();
    expect(band()).toEqual(plain);
  });

  it('center is one class on the band, on and off', () => {
    fixture.componentInstance.withInput.set(true);
    fixture.componentInstance.align.set('center');
    fixture.detectChanges();
    expect(band()).toEqual(['hero', 'hero--align-center', ...plain.slice(1)]);
    fixture.componentInstance.align.set('start');
    fixture.detectChanges();
    expect(band()).toEqual(plain);
  });

  it('puts the text in the middle and the visual below it, without its line', () => {
    expect(valuesOf(file, '.hero--align-center')).toEqual({ 'text-align': 'center' });
    // Stated reason (4.2): centred lines are balanced, see hero.text-wrap.spec.
    expect(valuesOf(file, '.hero--align-center .hero__body')).toEqual({ 'margin-inline': 'auto', 'text-wrap': 'balance' });
    // its own content keeps the start edge
    expect(valuesOf(file, '.hero--align-center .hero__media')).toEqual({
      'margin-inline': 'auto',
      'padding-top': '0',
      'border-top': '0',
      'text-align': 'start',
    });
  });

  it('the visual wins over the slim hero, whose rule has the same weight', () => {
    const indexOf = (selector: string) => rulesOf(file).findIndex((rule) => rule.selectors.includes(selector));
    const slim = indexOf('.hero--slim .hero__media');
    const centred = indexOf('.hero--align-center .hero__media');
    expect(slim).toBeGreaterThan(-1);
    expect(centred).toBeGreaterThan(slim);
  });

  describe('the compiled selectors', () => {
    const css = encapsulateStyle(compile(resolve(__dirname, 'hero.component.scss')).css, 'c1');
    /** The selector of the rule that holds `declaration`, as the browser gets it. */
    const selectorsWith = (needle: string) =>
      [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
        .map((match) => match[1].replace(/\/\*[\s\S]*?\*\//g, '').trim())
        .filter((selector) => selector.includes(needle));

    function centredHero(): HTMLElement {
      const host = document.createElement('div');
      // the parts of the template carry the attribute, the projected ones don't
      host.innerHTML = `
        <div class="hero hero--align-center" _ngcontent-c1><div class="hero__inner" _ngcontent-c1>
          <div class="hero__content" _ngcontent-c1><div class="hero__body" _ngcontent-c1>
            <p>Text</p><div class="actions"><button>Action</button></div><form><label>Email</label><fieldset></fieldset></form>
            <lc-alert><div class="lc-alert lc-alert--with-icon"></div></lc-alert><lc-alert><div class="lc-alert"></div></lc-alert>
          </div></div>
          <div class="hero__media" _ngcontent-c1><div hero-media>Visual</div></div>
        </div></div>`;
      return host;
    }

    it('reach the rows in the body, not what is inside them', () => {
      const [row] = selectorsWith(':where(.hero--align-center').filter((selector) => !selector.includes('form'));
      const host = centredHero();
      const matches = (query: string) => (host.querySelector(query) as HTMLElement).matches(row);
      expect(matches('p')).toBe(true);
      expect(matches('.actions')).toBe(true);
      expect(matches('form')).toBe(true);
      expect(matches('.actions button')).toBe(false);
      expect(matches('.hero__media > div')).toBe(false);
      host.querySelector('.hero')?.classList.remove('hero--align-center');
      expect(matches('.actions')).toBe(false);
    });

    it('have no weight, so a rule of the app wins', () => {
      const rows = selectorsWith(':where(.hero--align-center');
      expect(rows).toHaveLength(3);
      // everything but combinators and `*` stands inside `:where()`
      for (const selector of rows) {
        let rest = selector;
        while (/:where\([^()]*\)/.test(rest)) rest = rest.replace(/:where\([^()]*\)/g, '');
        expect(rest.replace(/[>*\s]/g, '')).toBe('');
      }
    });

    it('a form and a group of fields keep the start edge', () => {
      const [form] = selectorsWith('form, fieldset').filter((selector) => !selector.includes('>'));
      const host = centredHero();
      expect((host.querySelector('form') as HTMLElement).matches(form)).toBe(true);
      expect((host.querySelector('fieldset') as HTMLElement).matches(form)).toBe(true);
      expect((host.querySelector('p') as HTMLElement).matches(form)).toBe(false);
      // Stated reason (4.1): the rule names the alert as well, see the next case. (4.2): what starts at the start edge isn't balanced.
      expect(valuesOf(file, ':where(.hero--align-center .hero__body) ::ng-deep :where(form, fieldset, .lc-alert--with-icon)')).toEqual({
        'text-align': 'start',
        'text-wrap': 'initial',
      });
    });

    it('the alert that takes the place of a sent form keeps the start edge beside its icon', () => {
      const [form] = selectorsWith('form, fieldset').filter((selector) => !selector.includes('>'));
      const [withIcon, without] = [...centredHero().querySelectorAll('.lc-alert')];
      expect(withIcon.matches(form)).toBe(true);
      expect(without.matches(form)).toBe(false);
    });

    it('a form in the body keeps a column as wide as itself', () => {
      // `justify-content: center` shrinks the one column of a grid to its content: at 1280 px the
      // fields stood 218 px wide in a form of 544.
      const [form] = selectorsWith('form, fieldset').filter((selector) => selector.includes('>'));
      const host = centredHero();
      expect((host.querySelector('form') as HTMLElement).matches(form)).toBe(true);
      expect((host.querySelector('.actions') as HTMLElement).matches(form)).toBe(false);
      // what stands inside a form lays itself out as before
      expect((host.querySelector('fieldset') as HTMLElement).matches(form)).toBe(false);
      expect(valuesOf(file, ':where(.hero--align-center .hero__body) ::ng-deep > :where(form, fieldset)')).toEqual({
        'grid-template-columns': 'minmax(0, 1fr)',
      });
    });

    it('the two columns from 1024 px are for a hero without the class', () => {
      const [grid] = selectorsWith(':has(> .hero__media');
      // jsdom knows no `:has()` of this form in every version: the condition itself is what changed
      expect(grid).toContain(':not(.hero--align-center');
      expect(grid.replace(/:where\((?:[^()]|\([^()]*\))*\)/, '').trim().startsWith('.hero__inner')).toBe(true);
    });
  });
});
