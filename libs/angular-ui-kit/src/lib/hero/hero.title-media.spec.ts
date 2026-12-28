import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { HeroComponent, type HeroHeadingLevel, type HeroMediaLayout } from './hero.component';

/**
 * 4.1: `titleHighlight`, `--lc-hero-title-font-size`, `mediaLayout`, and the media below the
 * text at large text. The geometry (the overlap at 320 to 1920 px, right to left and centred;
 * the title at 200 % text) is measured in the browser, the contrast of the second colour is
 * rated in `styles/band.spec.ts`; here stands what markup and rules have to say for it.
 */
const file = 'hero/hero.component.scss';
const TITLE = 'More green for the roof.';

@Component({
  imports: [HeroComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-hero [title]="title()" label="Farnholm" [titleHighlight]="part()" [headingLevel]="level()" [mediaLayout]="layout()">
      <p>Text</p>
      <div hero-media class="laptop"></div>
      <div hero-media class="phone"></div>
    </lc-hero>
  `,
})
class Host {
  readonly title = signal(TITLE);
  readonly part = signal('');
  readonly level = signal<HeroHeadingLevel>(1);
  readonly layout = signal<HeroMediaLayout>('flow');
  readonly hero = viewChild.required(HeroComponent);
}

describe('lc-hero: titleHighlight, the size of the title, mediaLayout', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const root = () => fixture.nativeElement as HTMLElement;
  const title = () => root().querySelector('.hero__title') as HTMLElement;
  const highlight = () => root().querySelector('.hero__title-highlight');
  const set = (patch: Partial<{ title: string; part: string; level: HeroHeadingLevel; layout: HeroMediaLayout }>) => {
    if (patch.title !== undefined) host.title.set(patch.title);
    if (patch.part !== undefined) host.part.set(patch.part);
    if (patch.level !== undefined) host.level.set(patch.level);
    if (patch.layout !== undefined) host.layout.set(patch.layout);
    fixture.detectChanges();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('titleHighlight', () => {
    it('is off by default: the title is one text without a span', () => {
      TestBed.resetTestingModule();
      const plain = TestBed.createComponent(HeroComponent);
      plain.componentRef.setInput('title', TITLE);
      plain.detectChanges();
      expect(plain.componentInstance.titleHighlight()).toBe('');
      const heading = (plain.nativeElement as HTMLElement).querySelector('.hero__title') as HTMLElement;
      expect(heading.innerHTML).toBe(TITLE);
      plain.destroy();
    });

    it.each([1, 2, 3, 4, 5, 6] as const)('h%i stays one heading, whose text is the title', (level) => {
      set({ level, part: 'for the roof.' });
      expect(title().tagName).toBe(`H${level}`);
      expect(title().className).toBe('hero__title');
      expect(title().textContent).toBe(TITLE);
      expect(highlight()?.textContent).toBe('for the roof.');
      expect(root().querySelectorAll('.hero__title, .hero__title-highlight')).toHaveLength(2);
      // Colour only: nothing in it changes what is read.
      expect(highlight()?.getAttributeNames().filter((name) => !name.startsWith('_ng'))).toEqual(['class']);
    });

    it.each([
      ['at the start', 'More green', ''],
      ['in the middle', 'green', 'More '],
      ['at the end', 'the roof.', 'More green for '],
      ['the whole title', TITLE, ''],
    ])('%s', (_name, part, before) => {
      set({ part });
      expect(highlight()?.textContent).toBe(part);
      expect(highlight()?.previousSibling?.textContent ?? '').toBe(before);
      expect(title().textContent).toBe(TITLE);
    });

    it('takes the last of several places', () => {
      set({ title: 'Your roof, our roof', part: 'roof' });
      expect(highlight()?.previousSibling?.textContent).toBe('Your roof, our ');
      expect(title().textContent).toBe('Your roof, our roof');
    });

    it('colours nothing when the text is not part of the title', () => {
      set({ part: 'FOR THE ROOF' });
      expect(highlight()).toBeNull();
      expect(title().innerHTML).toBe(TITLE);
    });

    it('follows the title and the part, on and off', () => {
      set({ part: 'the roof.' });
      set({ title: 'More green for the courtyard.' });
      expect(highlight()).toBeNull();
      set({ part: 'the courtyard.' });
      expect(highlight()?.textContent).toBe('the courtyard.');
      set({ part: '' });
      expect(title().innerHTML).toBe('More green for the courtyard.');
    });

    it('focusTitle() focuses the highlighted heading and names it with its label', () => {
      set({ part: 'the roof.' });
      host.hero().focusTitle();
      expect(document.activeElement).toBe(title());
      const ids = (title().getAttribute('aria-labelledby') ?? '').split(' ');
      expect(ids.map((id) => document.getElementById(id)?.textContent).join(' ')).toBe(`Farnholm ${TITLE}`);
    });

    it('has one formula per kind of ground and no hook', () => {
      const formula = (selector: string) => valuesOf(file, selector)['--_highlight'];
      expect(formula('.hero')).toMatch(/^oklch\(from var\(--lc-band-2\) /);
      expect(formula(':host(.lc-band--bright) .hero')).toMatch(/^oklch\(from var\(--lc-band-2\) /);
      expect(formula('.hero--light')).toMatch(/^oklch\(from var\(--_tint\) /);
      expect(valuesOf(file, '.hero__title-highlight')).toEqual({ color: 'var(--_highlight)' });
    });

    it('a slim title below 640 px is no large text, so the lines of the grid go there', () => {
      const lines = '.hero--aurora.hero--grid:not(.hero--light)::before';
      const none = '.hero--slim.hero--grid:has(.hero__title-highlight)::before';
      expect(valuesOf(file, none, /^@media \(max-width: 639\.98px\)$/)).toEqual({ display: 'none' });
      expect(valuesOf(file, '.hero--slim')['--_title']).toBe('1.125rem');
      // both weigh the same, so the order decides
      const place = (selector: string) => rulesOf(file).findIndex((rule) => rule.selectors.includes(selector));
      expect(place(lines)).toBeGreaterThan(-1);
      expect(place(none)).toBe(place(lines) + 1);
    });
  });

  it('the size of the title reads its hook first, and the kit never sets it', () => {
    expect(valuesOf(file, '.hero__title')['font-size']).toBe('var(--lc-hero-title-font-size, var(--_title))');
    // one rule sets the size, so the hook wins at every width
    expect(rulesOf(file).filter((rule) => rule.selectors.some((selector) => selector.endsWith('.hero__title')) && rule.body['font-size'])).toHaveLength(1);
    expect(readFileSync(resolve(__dirname, 'hero.component.scss'), 'utf8')).not.toMatch(/--lc-hero-title-font-size:/);
  });

  describe('mediaLayout', () => {
    const band = () => root().querySelector('.hero') as HTMLElement;

    it('is a class on the band with overlap only', () => {
      expect(host.hero().mediaLayout()).toBe('flow');
      const before = band().className;
      expect(before).not.toContain('media');
      set({ layout: 'overlap' });
      expect([...band().classList].sort()).toEqual([...before.split(' '), 'hero--media-overlap'].sort());
      set({ layout: 'flow' });
      expect(band().className.split(' ').sort()).toEqual(before.split(' ').sort());
    });

    it('both frames share one cell, in the order of the slot', () => {
      expect([...root().querySelectorAll('.hero__media > *')].map((element) => element.className)).toEqual(['laptop', 'phone']);
      expect(valuesOf(file, '.hero--media-overlap .hero__media:not(:empty)')).toEqual({ display: 'grid', 'grid-template-columns': 'minmax(0, 1fr)' });
      const inMedia = '.hero--media-overlap .hero__media > ::ng-deep';
      expect(valuesOf(file, `${inMedia} *`)).toEqual({ 'grid-area': '1/1' });
      expect(valuesOf(file, `${inMedia} :first-child`)).toEqual({ 'justify-self': 'end', 'align-self': 'start', 'margin-block-end': '8%' });
      expect(valuesOf(file, `${inMedia} :nth-child(2)`)).toEqual({ 'justify-self': 'start', 'align-self': 'end', 'margin-block-start': '14%' });
    });

    it('the widths are shares of the media, without weight, so a frame sets its own', () => {
      const widths = rulesOf(file).filter((rule) => rule.body['--lc-device-frame-width']);
      expect(widths.map((rule) => [rule.selectors, rule.body['--lc-device-frame-width'], rule.at])).toEqual([
        [[':where(.hero--media-overlap .hero__media) > ::ng-deep :where(:first-child)'], '90%', ''],
        [[':where(.hero--media-overlap .hero__media) > ::ng-deep :where(:nth-child(2))'], 'clamp(27%, 10rem, 36%)', ''],
      ]);
    });

    it('has no breakpoint of its own', () => {
      const rules = rulesOf(file).filter((rule) => rule.selectors.some((selector) => selector.includes('.hero--media-overlap')));
      expect(rules.map((rule) => rule.at)).toEqual(rules.map(() => ''));
    });
  });

  describe('the media at large text', () => {
    const NARROW = /^@container style\(--_lc-text-enlarged: 1px\) @media \(min-width: 1024px\) @container lc-hero \(max-width: 53\.98rem\)$/;
    const inner = ':where(.hero:not(.hero--align-center)) .hero__inner:has(> .hero__media:not(:empty))';

    it('goes below the text while the hero has less than 54rem, as on a phone', () => {
      expect(valuesOf(file, '.hero', /^@container style\(--_lc-text-enlarged: 1px\) @media \(min-width: 1024px\)$/)).toEqual({ container: 'lc-hero/inline-size' });
      expect(valuesOf(file, inner, NARROW)).toEqual({ display: 'block' });
      expect(valuesOf(file, `${inner} > .hero__media`, NARROW)).toEqual({
        'max-width': 'var(--lc-hero-media-width, 23rem)',
        'margin-top': 'var(--_media-top, 2.5rem)',
        'padding-top': 'var(--_media-pad, 1.5rem)',
        'border-top': '1px solid var(--lc-hairline)',
      });
    });

    it('has the distances of the phone: 2.5 and 1.5rem, in a slim hero 1 and 0.75rem', () => {
      const phone = valuesOf(file, '.hero__media');
      expect(phone).toMatchObject({ 'max-width': 'var(--lc-hero-media-width, 23rem)', 'padding-top': '1.5rem', 'border-top': '1px solid var(--lc-hairline)' });
      expect(valuesOf(file, '.hero__media', /^@media \(min-width: 640px\)$/)).toEqual({ 'margin-top': '2.5rem' });
      const slim = valuesOf(file, '.hero--slim .hero__media');
      expect(valuesOf(file, '.hero--slim')).toMatchObject({ '--_media-top': slim['margin-top'], '--_media-pad': slim['padding-top'] });
    });

    it('nothing of it is outside the switch, so 100 % text keeps the two columns from 1024 px', () => {
      const own = rulesOf(file).filter((rule) => JSON.stringify(rule.body).includes('container') || rule.at.includes('lc-hero'));
      expect(own.length).toBeGreaterThan(0);
      expect(own.filter((rule) => !rule.at.includes('--_lc-text-enlarged: 1px'))).toEqual([]);
    });
  });
});
