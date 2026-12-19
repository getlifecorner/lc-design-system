import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { DrawerComponent } from './drawer.component';

/**
 * 3.63 (request 087 AC-32, AC-33, finance-intelligence fragen-2026-12-15
 * row 17): `surface` and `--lc-drawer-header-padding-inline`.
 */
describe('DrawerComponent surface and header padding hook (3.63)', () => {
  const css = compile(resolve(__dirname, 'drawer.component.scss')).css;
  const rule = (sel: string) => {
    const at = css.search(new RegExp(`(^|\\n)${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{`));
    expect(at).toBeGreaterThan(-1);
    return css.slice(at, css.indexOf('}', at));
  };

  const classes = (el: Element) => Array.from(el.classList).sort();

  function panel(inputs: Record<string, unknown>): HTMLElement {
    const fixture = TestBed.createComponent(DrawerComponent);
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('hasOverlay', false);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector('.lc-drawer__panel') as HTMLElement;
  }

  it("defaults to 'gradient' and adds no class (DOM as 3.62)", () => {
    const fixture = TestBed.createComponent(DrawerComponent);
    expect(fixture.componentInstance.surface()).toBe('gradient');
    expect(classes(panel({}))).toEqual(['lc-drawer__panel', 'lc-drawer__panel--open', 'lc-drawer__panel--right']);
  });

  it("'plain' adds lc-drawer__panel--plain in both positions", () => {
    expect(panel({ surface: 'plain' }).classList.contains('lc-drawer__panel--plain')).toBe(true);
    expect(classes(panel({ surface: 'plain', position: 'left' }))).toEqual([
      'lc-drawer__panel',
      'lc-drawer__panel--left',
      'lc-drawer__panel--open',
      'lc-drawer__panel--plain',
    ]);
  });

  it('CSS: plain drops the gradient and keeps --color-surface; the panel keeps the gradient by default', () => {
    expect(rule('.lc-drawer__panel--plain')).toMatch(/background-image: none;/);
    expect(rule('.lc-drawer__panel')).toMatch(/background-color: var\(--color-surface\); background-image: var\(--gradient-surface\);|background-color: var\(--color-surface\);\s*background-image: var\(--gradient-surface\);/);
  });

  it('CSS: the head, the end slot padding and the × offset read the hook with the 3.62 default', () => {
    expect(rule('.lc-drawer__header')).toMatch(/padding: 1rem var\(--lc-drawer-header-padding-inline, 1\.25rem\);/);
    expect(rule('.lc-drawer__header:has(> [drawer-header-end])')).toContain(
      'padding-inline-end: calc(var(--lc-drawer-header-padding-inline, 1.25rem) + 2rem + 12px)',
    );
    expect(rule('.lc-drawer__header:has(> [drawer-header-end]) > .lc-drawer__close')).toContain(
      'inset-inline-end: var(--lc-drawer-header-padding-inline, 1.25rem)',
    );
    // Read, never declared: the hook is inherited from the host or any ancestor.
    expect(css).not.toMatch(/--lc-drawer-header-padding-inline:/);
  });
});
