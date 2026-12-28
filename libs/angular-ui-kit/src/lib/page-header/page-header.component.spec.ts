import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { compile } from 'sass';
import { join } from 'path';
import { PageHeaderComponent, PageHeaderSize } from './page-header.component';

@Component({
  standalone: true,
  imports: [PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-page-header title="Reports" subtitle="Compare metrics">
      <span slot="breadcrumbs">Home / Reports</span>
      <button slot="actions">New</button>
      <span slot="meta">12 active</span>
      <p>Description text</p>
    </lc-page-header>
  `,
})
class SlotsHostComponent {}

@Component({
  standalone: true,
  imports: [PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-page-header title="Reports" [headingLevel]="level()">
      <span slot="title-suffix" class="suffix">beta</span>
    </lc-page-header>
  `,
})
class SuffixHostComponent {
  level = signal<1 | 2 | 3>(1);
}

describe('PageHeaderComponent', () => {
  describe('inputs (direct fixture)', () => {
    let fixture: ComponentFixture<PageHeaderComponent>;
    let rootEl: HTMLElement;

    beforeEach(async () => {
      await TestBed.configureTestingModule({ imports: [PageHeaderComponent] }).compileComponents();
      fixture = TestBed.createComponent(PageHeaderComponent);
      fixture.componentRef.setInput('title', 'Reports');
      fixture.componentRef.setInput('subtitle', 'Compare metrics');
      fixture.detectChanges();
      rootEl = fixture.nativeElement as HTMLElement;
    });

    it('creates with default classes', () => {
      expect(rootEl.classList).toContain('lc-page-header');
      expect(rootEl.classList).toContain('lc-page-header--size-default');
      expect(rootEl.classList).not.toContain('lc-page-header--divided');
      expect(rootEl.classList).not.toContain('lc-page-header--flush-x');
    });

    it('applies flush-x class when noPaddingX is true', () => {
      fixture.componentRef.setInput('noPaddingX', true);
      fixture.detectChanges();
      expect(rootEl.classList).toContain('lc-page-header--flush-x');
    });

    it('does not render an icon tile by default', () => {
      expect(rootEl.querySelector('.lc-page-header__icon')).toBeNull();
    });

    it('renders a leading icon tile with variant and size modifiers', () => {
      fixture.componentRef.setInput('icon', 'git-branch');
      fixture.componentRef.setInput('iconVariant', 'subtle');
      fixture.componentRef.setInput('iconSize', 'sm');
      fixture.detectChanges();
      const tile = rootEl.querySelector('.lc-page-header__icon');
      expect(tile).toBeTruthy();
      expect(tile?.classList).toContain('lc-page-header__icon--subtle');
      expect(tile?.classList).toContain('lc-page-header__icon--size-sm');
      expect(tile?.querySelector('lc-icon')).toBeTruthy();
    });

    it('renders title at requested level', () => {
      fixture.componentRef.setInput('headingLevel', 2);
      fixture.detectChanges();
      expect(rootEl.querySelector('h2.lc-page-header__title')?.textContent).toContain('Reports');

      fixture.componentRef.setInput('headingLevel', 3);
      fixture.detectChanges();
      expect(rootEl.querySelector('h3.lc-page-header__title')?.textContent).toContain('Reports');
    });

    it('renders subtitle when provided', () => {
      expect(rootEl.querySelector('.lc-page-header__subtitle')?.textContent).toContain(
        'Compare metrics',
      );
    });

    it('renders badge inside title when provided', () => {
      fixture.componentRef.setInput('badge', 'Beta');
      fixture.detectChanges();
      expect(rootEl.querySelector('.lc-page-header__badge')?.textContent).toContain('Beta');
    });

    it('omits title block when title is empty', () => {
      fixture.componentRef.setInput('title', undefined);
      fixture.detectChanges();
      expect(rootEl.querySelector('.lc-page-header__title')).toBeNull();
    });

    it('applies divider class when showDivider is true', () => {
      fixture.componentRef.setInput('showDivider', true);
      fixture.detectChanges();
      expect(rootEl.classList).toContain('lc-page-header--divided');
    });

    it('applies size variant', () => {
      fixture.componentRef.setInput('size', 'compact');
      fixture.detectChanges();
      expect(rootEl.classList).toContain('lc-page-header--size-compact');
    });
  });

  describe('title suffix projection across heading levels', () => {
    // The suffix slot sits inside a @switch over `level`; a slot per branch
    // projected the content into the first branch only (levels 2/3 lost it).
    it.each([1, 2, 3] as const)('renders the title-suffix at level %s', async (level) => {
      await TestBed.configureTestingModule({ imports: [SuffixHostComponent] }).compileComponents();
      const fixture = TestBed.createComponent(SuffixHostComponent);
      fixture.componentInstance.level.set(level);
      fixture.detectChanges();
      const heading = (fixture.nativeElement as HTMLElement).querySelector(`h${level}.lc-page-header__title`);
      expect(heading).toBeTruthy();
      expect(heading?.querySelector('.suffix')?.textContent).toBe('beta');
    });
  });

  describe('content projection (host wrapper)', () => {
    let fixture: ComponentFixture<SlotsHostComponent>;
    let rootEl: HTMLElement;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [SlotsHostComponent],
      }).compileComponents();
      fixture = TestBed.createComponent(SlotsHostComponent);
      fixture.detectChanges();
      rootEl = fixture.nativeElement.querySelector('lc-page-header') as HTMLElement;
    });

    it('projects breadcrumbs / actions / meta / default slots', () => {
      expect(rootEl.querySelector('.lc-page-header__breadcrumbs')?.textContent).toContain(
        'Home / Reports',
      );
      expect(rootEl.querySelector('.lc-page-header__actions')?.textContent).toContain('New');
      expect(rootEl.querySelector('.lc-page-header__meta')?.textContent).toContain('12 active');
      expect(rootEl.querySelector('.lc-page-header__body')?.textContent).toContain('Description');
    });

    // The actions only centre on the title's line box while they share a row
    // with the title and the subtitle stays out of that row. jsdom can't verify
    // the resulting geometry, so pin the structure the CSS depends on instead.
    it('puts the title and the actions in a shared title row', () => {
      const titleRow = rootEl.querySelector('.lc-page-header__title-row');
      expect(titleRow).toBeTruthy();
      expect(titleRow?.querySelector('.lc-page-header__title')).toBeTruthy();
      expect(titleRow?.querySelector('.lc-page-header__actions')).toBeTruthy();
    });

    it('keeps the subtitle out of the title row so it cannot drag the actions down', () => {
      const titleRow = rootEl.querySelector('.lc-page-header__title-row');
      expect(titleRow?.querySelector('.lc-page-header__subtitle')).toBeNull();

      // …but still inside __titles, so it stays indented past an optional icon.
      const subtitle = rootEl.querySelector('.lc-page-header__subtitle');
      expect(subtitle?.parentElement?.classList).toContain('lc-page-header__titles');
    });
  });

  describe('3.3: overline and the page-title scale (LK-2, LK-3)', () => {
    let fixture: ComponentFixture<PageHeaderComponent>;
    let rootEl: HTMLElement;

    beforeEach(async () => {
      await TestBed.configureTestingModule({ imports: [PageHeaderComponent] }).compileComponents();
      fixture = TestBed.createComponent(PageHeaderComponent);
      fixture.componentRef.setInput('title', 'Guten Abend, Lena');
      rootEl = fixture.nativeElement as HTMLElement;
    });

    it('renders no overline by default', () => {
      fixture.detectChanges();
      expect(rootEl.querySelector('.lc-page-header__overline')).toBeNull();
      expect(rootEl.classList).not.toContain('lc-page-header--has-overline');
    });

    it.each<1 | 2 | 3>([1, 2, 3])(
      'renders the overline right after the h%s in the DOM, so the heading is read first',
      (level) => {
        fixture.componentRef.setInput('headingLevel', level);
        fixture.componentRef.setInput('overline', 'Montag, 12. Oktober');
        fixture.detectChanges();
        const heading = rootEl.querySelector(`h${level}.lc-page-header__title`);
        const overline = heading?.nextElementSibling as HTMLElement | null;
        expect(overline?.tagName).toBe('P');
        expect(overline?.classList).toContain('lc-page-header__overline');
        // Sentence case in the DOM; uppercase is CSS only.
        expect(overline?.textContent?.trim()).toBe('Montag, 12. Oktober');
        expect(rootEl.classList).toContain('lc-page-header--has-overline');
      },
    );

    it('keeps the overline out of the heading, so it is not part of its name', () => {
      fixture.componentRef.setInput('overline', 'Montag, 12. Oktober');
      fixture.detectChanges();
      expect(rootEl.querySelector('h1')?.textContent).not.toContain('Montag');
    });

    it.each<[PageHeaderSize, string]>([
      ['display', 'lc-display'],
      ['auth', 'lc-auth-title'],
    ])('applies size %s as a modifier and the global %s class on the heading', (size, cls) => {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      expect(rootEl.classList).toContain(`lc-page-header--size-${size}`);
      const heading = rootEl.querySelector('h1') as HTMLElement;
      expect(heading.classList).toContain('lc-page-header__title');
      expect(heading.classList).toContain(cls);
    });

    it('adds no type-scale class to the 3.2 sizes', () => {
      fixture.detectChanges();
      expect(rootEl.querySelector('h1')?.className).toBe('lc-page-header__title');
    });

    it('marks the overline with the global lc-overline class', () => {
      fixture.componentRef.setInput('overline', 'Montag, 12. Oktober');
      fixture.detectChanges();
      expect(rootEl.querySelector('.lc-page-header__overline')?.classList).toContain('lc-overline');
    });

    describe('stylesheet', () => {
      // jsdom applies no stylesheets: read the contract from the compiled CSS.
      const css = compile(join(__dirname, 'page-header.component.scss')).css;
      const rule = (selector: string): string => {
        const start = css.indexOf(`${selector} {`);
        expect(start).toBeGreaterThan(-1);
        return css.slice(start, css.indexOf('}', start));
      };

      it('shows the overline above the title, semibold, in the overline ink, as it is written (4.0: no capitals)', () => {
        const o = rule('.lc-page-header__overline');
        expect(o).toMatch(/order:\s*-1/);
        expect(o).toMatch(/flex:\s*1 0 100%/);
        expect(o).not.toMatch(/text-transform/);
        expect(o).toMatch(/font-weight:\s*var\(--lc-font-weight-semibold\)/);
        expect(o).toMatch(/letter-spacing:\s*var\(--lc-overline-letter-spacing\)/);
        expect(o).toMatch(/font-size:\s*var\(--lc-overline\)/);
        // 3.44 (request 064, AC-8): the overline hook comes first, the old ink is its fallback.
        expect(o).toMatch(/color:\s*var\(--lc-page-header-overline-fg, var\(--lc-mark/);
      });

      it('hyphenates a long title in the page language instead of cutting a word without a hyphen', () => {
        const title = rule('.lc-page-header__title');
        expect(title).toMatch(/hyphens:\s*var\(--lc-page-header-title-hyphens, auto\)/);
        // 3.11 (AS-30): `anywhere` instead of `break-word`, so a word wider than
        // the whole line breaks inside the flex row instead of overflowing it.
        expect(title).toMatch(/overflow-wrap:\s*anywhere/);
        expect(title).not.toMatch(/word-break:\s*break-word/);
      });

      // 3.11 (AS-30, WCAG 1.4.10): at 320 px and 200 % text "Hallo,
      // Johanna-Friederike" ran 38 px past the screen; the title is inline-flex,
      // and only `anywhere` lowers the min-content of its anonymous text item.
      it('lets the title shrink below its longest word and keeps the title box shrinkable', () => {
        const title = rule('.lc-page-header__title');
        expect(title).toMatch(/display:\s*inline-flex/);
        expect(title).toMatch(/min-width:\s*0/);
        expect(title).toMatch(/overflow-wrap:\s*anywhere/);
        expect(title).not.toMatch(/overflow-wrap:\s*break-word/);
      });

      // 4.2: measured by its text, a title with a status and two actions took the line
      // below the icon (768 px, German), and the icon stood alone.
      it('starts the titles beside the icon, however much stands beside the title', () => {
        const titles = rule('.lc-page-header__titles');
        expect(titles).toMatch(/flex:\s*1 1 0;/);
        expect(titles).toMatch(/min-width:\s*0/);
      });

      it('clamps the actions to the row so they wrap at large text (AS-30)', () => {
        const actions = rule('.lc-page-header__actions');
        expect(actions).toMatch(/flex:\s*0 0 auto/);
        expect(actions).toMatch(/flex-wrap:\s*wrap/);
        expect(actions).toMatch(/max-width:\s*100%/);
        expect(actions).toMatch(/--lc-button-overflow-wrap:\s*anywhere/);
      });

      it.each([
        ['default', '--lc-title'],
        ['display', '--lc-display'],
        ['auth', '--lc-auth-title'],
      ])('puts size %s on the responsive scale token', (size, token) => {
        // 3.44 (request 064, AC-10): behind the title-size hook.
        expect(rule(`.lc-page-header--size-${size} .lc-page-header__title`)).toContain(
          `font-size: var(--lc-page-header-title-font-size, var(${token}))`,
        );
      });
    });
  });
});

