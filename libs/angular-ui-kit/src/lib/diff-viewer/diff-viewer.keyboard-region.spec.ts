import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { DiffViewerComponent } from './diff-viewer.component';
import { audit, computedName, outcomeFor, violations } from '../../testing/axe-jsdom';

/**
 * Review 074 X-7 (3.53, design.md § Change note and part 2, S1-6 … S1-8): the
 * inline body and both side-by-side panes are named tab stops (`tabindex="0"`,
 * `role="region"`, `regionLabel`), so the keyboard can scroll long lines
 * sideways (WCAG 2.1.1). The ring itself is in `focus-indicators.spec`
 * (offset −2px, Highlight).
 */
describe('lc-diff-viewer keyboard regions (3.53, X-7)', () => {
  let fixture: ComponentFixture<DiffViewerComponent>;

  const set = (inputs: Record<string, unknown>) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  const el = () => fixture.nativeElement as HTMLElement;
  const scrollers = () => [...el().querySelectorAll<HTMLElement>('.lc-diff__body, .lc-diff__pane')];
  const attrs = (s: HTMLElement) => ['tabindex', 'role', 'aria-label'].map((a) => s.getAttribute(a));
  const tabbables = () =>
    [...el().querySelectorAll<HTMLElement>('[tabindex], a[href], button, input, textarea, select')].filter((e) => e.tabIndex >= 0);

  beforeEach(() => {
    fixture = TestBed.createComponent(DiffViewerComponent);
    set({
      oldText: 'function greet(name) {\n  return true;\n}',
      newText: 'function greet(name: string) {\n  return true;\n}',
      oldLabel: 'Before',
      newLabel: 'After',
    });
  });

  afterEach(() => {
    fixture.destroy();
    document.body.innerHTML = '';
  });

  describe('S1-6, S1-7: semantics and names', () => {
    it('defaults to no regionLabel: each side-by-side pane is named by its own label', () => {
      expect(fixture.componentInstance.regionLabel()).toBeUndefined();
      expect(scrollers().map(attrs)).toEqual([
        ['0', 'region', 'Before'],
        ['0', 'region', 'After'],
      ]);
    });

    it('names the inline body „{oldLabel} → {newLabel}“ by default', () => {
      set({ mode: 'inline', oldLabel: 'v1.0', newLabel: 'v2.0' });
      expect(scrollers().map(attrs)).toEqual([['0', 'region', 'v1.0 → v2.0']]);
    });

    it('a set regionLabel names the inline body, and prefixes each pane label', () => {
      set({ regionLabel: 'Änderung an greet.ts', oldLabel: 'Vorher', newLabel: 'Nachher' });
      expect(scrollers().map((s) => s.getAttribute('aria-label'))).toEqual([
        'Änderung an greet.ts: Vorher',
        'Änderung an greet.ts: Nachher',
      ]);
      set({ mode: 'inline' });
      expect(scrollers().map(attrs)).toEqual([['0', 'region', 'Änderung an greet.ts']]);
    });

    it('"" falls back to the labels, in both modes', () => {
      set({ regionLabel: '' });
      expect(scrollers().map((s) => s.getAttribute('aria-label'))).toEqual(['Before', 'After']);
      set({ mode: 'inline' });
      expect(scrollers().map((s) => s.getAttribute('aria-label'))).toEqual(['Before → After']);
    });

    it('the labels follow input changes', () => {
      set({ oldLabel: 'Alt', newLabel: 'Neu' });
      expect(scrollers().map((s) => s.getAttribute('aria-label'))).toEqual(['Alt', 'Neu']);
    });

    it('axe computes the names from the labels', () => {
      document.body.appendChild(el());
      set({ regionLabel: 'Änderung an greet.ts', oldLabel: 'Vorher', newLabel: 'Nachher' });
      expect(scrollers().map((s) => computedName(el(), s))).toEqual(['Änderung an greet.ts: Vorher', 'Änderung an greet.ts: Nachher']);
    });

    it('stays a named stop with no overflow, no line numbers, context lines or identical texts', () => {
      set({ showLineNumbers: false, contextLines: 1 });
      expect(scrollers().map(attrs)).toEqual([
        ['0', 'region', 'Before'],
        ['0', 'region', 'After'],
      ]);
      set({ newText: 'function greet(name) {\n  return true;\n}', mode: 'inline' });
      expect(scrollers().map(attrs)).toEqual([['0', 'region', 'Before → After']]);
    });

    it('the too-large notice has no scroller and no stop', () => {
      set({ maxLines: 1 });
      expect(el().querySelector('.lc-diff__too-large')).not.toBeNull();
      expect(scrollers()).toEqual([]);
      expect(tabbables()).toEqual([]);
      set({ mode: 'inline' });
      expect(tabbables()).toEqual([]);
    });

    it('tab order: the inline body is the only stop; side by side the old pane, then the new one', () => {
      expect(tabbables().map((e) => e.className)).toEqual(['lc-diff__pane lc-diff__pane--left', 'lc-diff__pane lc-diff__pane--right']);
      set({ mode: 'inline' });
      expect(tabbables().map((e) => e.className)).toEqual(['lc-diff__body']);
    });

    it('regions, not live regions: nothing is announced on its own', () => {
      for (const s of scrollers()) expect(s.hasAttribute('aria-live')).toBe(false);
    });
  });

  describe('S1-6: axe scrollable-region-focusable on overflowing scrollers', () => {
    // jsdom has no layout: give each scroller a sideways overflow and its text a
    // rect past the scrollport (axe's `matches` reads text rects via Range), so
    // the rule applies.
    const proto = Range.prototype as unknown as { getClientRects?: () => DOMRect[] };
    const original = proto.getClientRects;
    beforeEach(() => {
      proto.getClientRects = () => [{ left: 900, right: 1000, top: 0, bottom: 20, width: 100, height: 20 } as DOMRect];
    });
    afterEach(() => {
      if (original) proto.getClientRects = original;
      else delete proto.getClientRects;
    });
    const overflow = () => {
      document.body.appendChild(el());
      for (const s of scrollers()) {
        s.style.overflowX = 'auto';
        Object.defineProperty(s, 'scrollWidth', { configurable: true, value: 458 });
        Object.defineProperty(s, 'clientWidth', { configurable: true, value: 162 });
      }
    };

    it.each([['side-by-side'], ['inline']])('%s: passes, with no violation at all', async (mode) => {
      set({ mode });
      overflow();
      const results = await audit(el());
      for (const s of scrollers()) expect(outcomeFor(results, 'scrollable-region-focusable', s)).toBe('pass');
      expect(violations(results)).toEqual([]);
    });

    it.each([['side-by-side'], ['inline']])('%s: would fail without the tab stop (the setup makes the rule apply)', async (mode) => {
      set({ mode });
      overflow();
      for (const s of scrollers()) s.removeAttribute('tabindex');
      const results = await audit(el());
      for (const s of scrollers()) expect(outcomeFor(results, 'scrollable-region-focusable', s)).toBe('violation');
    });
  });

  describe('the rest of the default DOM is unchanged', () => {
    it('side by side: the same parts in the same order; the scrollers gain only the three attributes', () => {
      const root = el().querySelector('.lc-diff') as HTMLElement;
      expect([...root.children].map((c) => c.className)).toEqual(['lc-diff__stats', 'lc-diff__side-by-side']);
      const panes = scrollers();
      expect(panes.map((p) => p.className)).toEqual(['lc-diff__pane lc-diff__pane--left', 'lc-diff__pane lc-diff__pane--right']);
      for (const p of panes) {
        expect(p.getAttributeNames().sort()).toEqual(['aria-label', 'class', 'role', 'tabindex']);
        expect((p.firstElementChild as HTMLElement).className).toBe('lc-diff__pane-header');
        expect([...p.children].slice(1).every((c) => c.classList.contains('lc-diff__line'))).toBe(true);
      }
    });

    it('inline: header, then the body with only lines in it', () => {
      set({ mode: 'inline' });
      const inline = el().querySelector('.lc-diff__inline') as HTMLElement;
      expect([...inline.children].map((c) => c.className)).toEqual(['lc-diff__headers', 'lc-diff__body']);
      const body = scrollers()[0];
      expect(body.getAttributeNames().sort()).toEqual(['aria-label', 'class', 'role', 'tabindex']);
      expect([...body.children].every((c) => c.classList.contains('lc-diff__line'))).toBe(true);
      expect(el().querySelector('.lc-diff__file-label')?.textContent).toBe('Before → After');
    });
  });

  describe('S1-8: full-width rows and the ring corners (SCSS)', () => {
    const css = '\n' + compile(resolve(__dirname, 'diff-viewer.component.scss')).css;
    const rule = (selector: string) => {
      const at = css.indexOf(`\n${selector} {`);
      expect([selector, at >= 0]).toEqual([selector, true]);
      return css.slice(at, css.indexOf('}', at));
    };

    it('both scrollers are grids (every row as wide as the widest line) that still scroll sideways', () => {
      for (const s of ['.lc-diff__body', '.lc-diff__pane']) {
        expect(rule(s)).toMatch(/\bdisplay: grid;/);
        expect(rule(s)).toMatch(/\boverflow-x: auto;/);
      }
      expect(rule('.lc-diff__pane')).toMatch(/\bmin-width: 0;/);
    });

    it('draws nothing at rest: no outline, border-radius or isolation on the scrollers themselves', () => {
      for (const s of ['.lc-diff__body', '.lc-diff__pane']) expect(rule(s)).not.toMatch(/outline|radius|isolation|z-index/);
    });

    it('the ring follows the root corners (control radius less the 1 px edge): inline and side by side, logical for RTL', () => {
      // The first `.lc-diff__body:focus-visible` rule is the ring (focus-ring mixin); the corners follow it.
      // 4.0: the corners of a card, like every part with a frame of its own (was the control's).
      const inner = 'calc(var(--lc-radius-card) - 1px)';
      const corners = css.slice(css.lastIndexOf('\n.lc-diff__body:focus-visible {'));
      expect(corners.slice(0, corners.indexOf('}'))).toMatch(new RegExp(`\\{\\s*border-end-start-radius: ${inner.replace(/[()]/g, '\\$&')};\\s*border-end-end-radius: ${inner.replace(/[()]/g, '\\$&')};\\s*$`));
      expect(rule('.lc-diff__pane--left:focus-visible')).toMatch(/^\s*\.lc-diff__pane--left:focus-visible \{\s*border-end-start-radius: calc/);
      expect(rule('.lc-diff__pane--right:focus-visible')).toMatch(/^\s*\.lc-diff__pane--right:focus-visible \{\s*border-end-end-radius: calc/);
      expect(css).not.toMatch(/border-(bottom|top)-(left|right)-radius/);
    });

    it('the root clips at the card radius; the rows have the grounds of added and removed lines', () => {
      expect(rule('.lc-diff')).toMatch(/border-radius: var\(--lc-radius-card\);[\s\S]*overflow: hidden;/);
      // 4.0: the soft grounds of the dark theme are neutral, so both rows had the same one there.
      expect(rule('.lc-diff__line--added')).toContain('background: var(--lc-code-added);');
      expect(rule('.lc-diff__line--removed')).toContain('background: var(--lc-code-removed);');
    });
  });
});
