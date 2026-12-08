import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { resolve } from 'path';
import { compile } from 'sass';
import { HeaderComponent, type HeaderContextPlacement } from './header.component';
import { renderDeferBlocks } from '../../testing/defer';

/**
 * 3.33 (request 052, app-shell row 1, AC-5 to AC-8): `contextPlacement`.
 * jsdom has no media queries or layout: the class contract is tested on the
 * element, the ≤ 640 px rules in the compiled CSS, the geometry in the story.
 */
describe('HeaderComponent — contextPlacement (3.33, request 052)', () => {
  let fixture: ComponentFixture<HeaderComponent>;
  let el: HTMLElement;

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  }

  const header = () => el.querySelector('header.lc-header') as HTMLElement;
  const contextButtons = () => el.querySelectorAll<HTMLButtonElement>('.lc-header__context-info');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([]), provideHttpClient(withXhr())],
    }).compileComponents();
    fixture = TestBed.createComponent(HeaderComponent);
    // 3.55 (request 076): the lazy user menu in its loaded state (setup only)
    await renderDeferBlocks(fixture);
    el = fixture.nativeElement;
  });

  it("AC-5: defaults to 'inline', which adds no class (default rendering unchanged)", () => {
    const placement: HeaderContextPlacement = fixture.componentInstance.contextPlacement();
    expect(placement).toBe('inline');
    set({ title: 'Finance Intelligence', contextLabel: 'Monatsstand', contextName: 'September 2026 · Fassung 1' });
    expect(header().className).not.toContain('context-below');
    expect([...header().classList].sort()).toEqual(['lc-header', 'lc-header--size-md']);
  });

  it("AC-6: 'below' with a contextName sets lc-header--context-below", () => {
    set({ contextPlacement: 'below', contextLabel: 'Monatsstand', contextName: 'September 2026 · Fassung 1' });
    expect(header().classList).toContain('lc-header--context-below');
  });

  it("AC-8: 'below' without a contextName adds no class and no button (no second row)", () => {
    set({ contextPlacement: 'below', contextLabel: 'Monatsstand' });
    expect(header().classList).not.toContain('lc-header--context-below');
    expect(contextButtons()).toHaveLength(0);
  });

  it("AC-6, AC-8: one button with 'inline'", () => {
    set({ contextLabel: 'Monatsstand', contextName: 'September 2026 · Fassung 1' });
    expect(contextButtons()).toHaveLength(1);
    expect(el.querySelector('.lc-header__context-info--row')).toBeNull();
  });

  // 3.59 (request 082 C2, WCAG 2.4.3, owner 2026-12-08): was "one button in both
  // placements". With 'below' the button is rendered twice (the inline copy in
  // the end group, the row copy after it) and CSS shows one per width, so the
  // focus order follows the rows. Both copies keep the 3.33 contract.
  it("AC-6, AC-8: 'below' renders the inline copy and a row copy, same name, label before name, both emit contextClick", () => {
    set({
      contextPlacement: 'below',
      contextLabel: 'Monatsstand',
      contextName: 'September 2026 · Fassung 1',
      contextAriaLabel: 'Monatsstand wählen',
    });
    expect(contextButtons()).toHaveLength(2);
    expect(contextButtons()[1].classList).toContain('lc-header__context-info--row');
    let clicks = 0;
    fixture.componentInstance.contextClick.subscribe(() => clicks++);
    for (const button of contextButtons()) {
      expect(button.getAttribute('type')).toBe('button');
      expect(button.getAttribute('aria-label')).toBe('Monatsstand wählen, Monatsstand September 2026 · Fassung 1');
      expect(button.textContent?.replace(/\s+/g, ' ').trim()).toBe('Monatsstand September 2026 · Fassung 1');
      expect(button.querySelector('.lc-header__context-name')?.getAttribute('title')).toBe('September 2026 · Fassung 1');
      button.click();
    }
    expect(clicks).toBe(2);
  });

  it("AC-6, AC-8: 'below' with a badge gives both copies the badge class and the badge", () => {
    set({ contextPlacement: 'below', contextName: 'Oktober 2026', contextBadge: { label: 'Freigegeben', variant: 'success' } });
    for (const button of contextButtons()) {
      expect(button.classList).toContain('lc-header__context-info--badge');
      expect(button.querySelector('lc-badge')?.textContent?.trim()).toBe('Freigegeben');
    }
  });

  // 3.59 (082 C2): was "the DOM order is unchanged … only CSS moves the button".
  // The end group is unchanged; the row copy follows it, before a nav row.
  it('AC-6: the end group is unchanged (end slot, theme, context, account menu); the row copy follows it', () => {
    set({ contextPlacement: 'below', contextName: 'Acme', showThemeButton: false, navItems: [{ label: 'Start', href: '/' }] });
    const end = el.querySelector('.lc-header__end') as HTMLElement;
    expect([...end.children].map((c) => c.tagName.toLowerCase())).toEqual(['button', 'lc-menu']);
    expect(end.children[0].classList).toContain('lc-header__context-info');
    expect(end.children[0].classList).not.toContain('lc-header__context-info--row');
    const row = end.nextElementSibling as HTMLElement;
    expect(row.classList).toContain('lc-header__context-info--row');
    expect(row.nextElementSibling?.classList).toContain('lc-header__nav--row');
  });

  it('focusContext() focuses the row copy when the inline copy does not take the focus (hidden up to 640 px)', async () => {
    set({ contextPlacement: 'below', contextName: 'Acme' });
    const [inline, row] = [...contextButtons()];
    // jsdom has no layout: a hidden inline copy is simulated by a focus() that does nothing.
    inline.focus = () => undefined;
    fixture.componentInstance.focusContext();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement).toBe(row);
  });

  describe('AC-6, AC-7: the rules (compiled CSS)', () => {
    const css = compile(resolve(__dirname, 'header.component.scss')).css;
    const at = css.indexOf('.lc-header--context-below');
    const block = css.slice(css.lastIndexOf('@media', at), css.indexOf('\n}\n', at) + 2);

    it('apply only up to 640 px', () => {
      expect(at).toBeGreaterThan(-1);
      expect(block.startsWith('@media (max-width: 640px) {')).toBe(true);
      // Nowhere else: from 641 px the class changes nothing.
      expect(css.indexOf('.lc-header--context-below', css.indexOf('\n}\n', at))).toBe(-1);
    });

    it('dissolve the end group and give the button a full, 44 px row after the first', () => {
      expect(block).toMatch(/\.lc-header--context-below \{\s*justify-content: flex-end;\s*\}/);
      expect(block).toMatch(/\.lc-header--context-below \.lc-header__end \{\s*display: contents;\s*\}/);
      expect(block).toMatch(
        /\.lc-header--context-below \.lc-header__context-info \{\s*display: flex;\s*order: 2;\s*flex: 1 0 calc\(100% \+ 2 \* var\(--spacing-3\)\);\s*margin: 0 calc\(-1 \* var\(--spacing-3\)\) var\(--spacing-2\);\s*max-width: none;\s*min-height: var\(--size-min-touch-height, 2\.75rem\);\s*align-items: flex-start;\s*justify-content: center;\s*text-align: start;\s*\}/,
      );
    });

    it('082 C2: hide the row copy from 641 px and the inline copy up to 640 px', () => {
      expect(css).toMatch(/\n\.lc-header__context-info--row \{\s*display: none;\s*\}/);
      expect(block).toMatch(/\.lc-header--context-below \.lc-header__end > \.lc-header__context-info \{\s*display: none;\s*\}/);
    });

    it("AC-7: keep 'inline' hidden up to 640 px, as before", () => {
      expect(css).toMatch(/@media \(max-width: 640px\) \{\s*\.lc-header__context-info \{\s*display: none;\s*\}/);
    });
  });
});
