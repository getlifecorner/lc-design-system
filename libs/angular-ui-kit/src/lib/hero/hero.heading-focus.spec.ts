import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { HeroComponent, type HeroColor, type HeroHeadingLevel, type HeroSize, type HeroVariant } from './hero.component';
import { PageHeaderComponent } from '../page-header/page-header.component';

/**
 * 3.36: `headingLevel` and
 * `focusTitle()`.
 */
@Component({
  standalone: true,
  imports: [HeroComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="before">Freigeben</button>
    <lc-hero
      [title]="title()"
      [label]="label()"
      [headingLevel]="level()"
      [color]="color()"
      [variant]="variant()"
      [size]="size()"
    >
      <p>Fassung 1 ist eingefroren.</p>
    </lc-hero>
  `,
})
class Host {
  readonly title = signal('522.530,00 €');
  readonly label = signal<string | undefined>('Projektstand Oktober 2026');
  readonly level = signal<HeroHeadingLevel>(1);
  readonly color = signal<HeroColor>('primary');
  readonly variant = signal<HeroVariant>('default');
  readonly size = signal<HeroSize>('md');
  readonly hero = viewChild.required(HeroComponent);
}

describe('HeroComponent — headingLevel and focusTitle() (3.36)', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const root = () => fixture.nativeElement as HTMLElement;
  const title = () => root().querySelector('.hero__title') as HTMLElement;
  const label = () => root().querySelector('.hero__label') as HTMLElement | null;

  const create = (patch: Partial<{ level: HeroHeadingLevel; label: string | undefined; color: HeroColor; variant: HeroVariant; size: HeroSize }> = {}) => {
    TestBed.configureTestingModule({ imports: [Host] });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    if (patch.level !== undefined) host.level.set(patch.level);
    if ('label' in patch) host.label.set(patch.label);
    if (patch.color) host.color.set(patch.color);
    if (patch.variant) host.variant.set(patch.variant);
    if (patch.size) host.size.set(patch.size);
    fixture.detectChanges();
  };

  afterEach(() => fixture?.destroy());

  describe('headingLevel ', () => {
    it('defaults to 1: the title is the same <h1> as in 3.35 (only comment anchors differ)', () => {
      TestBed.configureTestingModule({ imports: [HeroComponent] });
      const plain = TestBed.createComponent(HeroComponent);
      plain.componentRef.setInput('title', 'Willkommen');
      plain.componentRef.setInput('label', 'MEINE APP');
      plain.detectChanges();
      expect(plain.componentInstance.headingLevel()).toBe(1);
      const html = (plain.nativeElement as HTMLElement).innerHTML
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/\s_ngcontent-[\w-]+=""/g, '');
      // The 3.35 markup of `<lc-hero title="Willkommen" label="MEINE APP">` (jsdom lists the `[class]` classes sorted).
      expect(html).toBe(
        '<div class="hero hero--content-full hero--default hero--md hero--primary hero--radius-lg">' +
          '<div class="hero__inner"><div class="hero__content">' +
          '<span class="hero__label">MEINE APP</span>' +
          '<h1 class="hero__title">Willkommen</h1>' +
          '<div class="hero__body"></div></div>' +
          '<div class="hero__media"></div></div></div>',
      );
      plain.destroy();
    });

    it.each([1, 2, 3, 4, 5, 6] as const)('level %i renders the title as h%i with the same class and text', (level) => {
      create({ level });
      expect(title().tagName).toBe(`H${level}`);
      expect(title().className).toBe('hero__title');
      expect(title().textContent).toBe('522.530,00 €');
      expect(root().querySelectorAll('.hero__title')).toHaveLength(1);
    });

    it('AC-14: under an lc-page-header the page has one h1 with headingLevel 2', () => {
      @Component({
        standalone: true,
        imports: [HeroComponent, PageHeaderComponent],
        changeDetection: ChangeDetectionStrategy.OnPush,
        template: `
          <lc-page-header title="Cockpit" />
          <lc-hero label="Gesamtkosten Ist" title="522.530,00 €" [headingLevel]="2" />
        `,
      })
      class Page {}
      TestBed.configureTestingModule({ imports: [Page] });
      const page = TestBed.createComponent(Page);
      page.detectChanges();
      const el = page.nativeElement as HTMLElement;
      expect(el.querySelectorAll('h1')).toHaveLength(1);
      expect(el.querySelector('h1')?.textContent?.trim()).toBe('Cockpit');
      expect(el.querySelector('lc-hero h2')?.textContent).toBe('522.530,00 €');
      page.destroy();
    });

    it('AC-13: no rule of the stylesheet names a heading element, so every level gets the.hero__title look', () => {
      const css = compile(resolve(__dirname, 'hero.component.scss')).css;
      const selectors = [...css.matchAll(/(?:^|\n)\s*([^{}@\n][^{}\n]*)\{/g)].map((m) => m[1]);
      expect(selectors.length).toBeGreaterThan(20);
      for (const selector of selectors) expect(selector).not.toMatch(/(^|[\s,>+~(])h[1-6]\b/);
      // Size, weight and margin of the title come from the `.hero__title` rule only.
      // Stated reason (4.1): the size of `size` stands behind the hook `--lc-hero-title-font-size`.
      expect(css).toMatch(/\n\.hero__title \{\s*margin: 0;\s*color: inherit;\s*font-size: var\(--lc-hero-title-font-size, var\(--_title\)\);\s*font-weight: var\(--lc-font-weight-bold\);/);
    });
  });

  describe('focusTitle() ', () => {
    it('without a call nothing changes: no tabindex, no ids, no aria-labelledby', () => {
      create();
      expect(title().getAttributeNames().filter((n) => !n.startsWith('_ng'))).toEqual(['class']);
      expect(label()?.getAttributeNames().filter((n) => !n.startsWith('_ng'))).toEqual(['class']);
      expect(title().tabIndex).toBe(-1); // a heading is not focusable: not in the Tab order
    });

    it('focuses the title with tabindex="-1" and names it "label title"', () => {
      create({ level: 2 });
      host.hero().focusTitle();
      expect(document.activeElement).toBe(title());
      expect(title().getAttribute('tabindex')).toBe('-1');
      expect(title().tabIndex).toBe(-1);
      const ids = (title().getAttribute('aria-labelledby') ?? '').split(' ');
      expect(ids).toEqual([label()?.id, title().id]);
      expect(ids.every((id) => /^lc-hero-(label|title)-\d+$/.test(id))).toBe(true);
      expect(ids.map((id) => document.getElementById(id)?.textContent).join(' ')).toBe('Projektstand Oktober 2026 522.530,00 €');
    });

    it('a second call keeps the ids; without a label the title is named by its text', () => {
      create();
      host.hero().focusTitle();
      const first = title().getAttribute('aria-labelledby');
      (root().querySelector('.before') as HTMLButtonElement).focus();
      host.hero().focusTitle();
      expect(title().getAttribute('aria-labelledby')).toBe(first);
      expect(document.activeElement).toBe(title());

      host.label.set(undefined);
      fixture.detectChanges();
      host.hero().focusTitle();
      expect(title().hasAttribute('aria-labelledby')).toBe(false);
      expect(document.activeElement).toBe(title());
    });

    it.each([
      ['aurora', 'default', 'sm', 1],
      ['warning', 'slim', 'md', 3],
      ['info', 'light', 'lg', 6],
      ['neutral', 'default', 'lg', 2],
    ] as const)('works on %s / %s / %s / h%i', (color, variant, size, level) => {
      create({ color, variant, size, level });
      host.hero().focusTitle();
      expect(document.activeElement).toBe(title());
      expect(title().tagName).toBe(`H${level}`);
    });

    it('re-rendering with a new level and calling again focuses the new element', () => {
      create({ level: 1 });
      host.level.set(3);
      fixture.detectChanges();
      host.hero().focusTitle();
      expect(document.activeElement?.tagName).toBe('H3');
    });
  });

  describe('focus ring ', () => {
    const css = compile(resolve(__dirname, 'hero.component.scss')).css;

    it('is the focus role, outline only in the focused state, Highlight in forced colours', () => {
      expect(css).toMatch(
        /\n\.hero__title:focus-visible \{\s*outline: 2px solid var\(--lc-focus\);\s*outline-offset: 4px;\s*border-radius: var\(--lc-radius-badge\);\s*\}/,
      );
      expect(css).toMatch(/@media \(forced-colors: active\) \{[\s\S]*?\.hero__title:focus-visible \{\s*outline-color: Highlight;/);
      expect(css).not.toMatch(/hero__title[^{]*:focus(?!-visible)/);
    });
  });

});
