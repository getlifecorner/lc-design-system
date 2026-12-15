import { ComponentFixture, TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { ToolbarComponent } from './toolbar.component';

/**
 * 3.61 (request 085 AC-17, AC-18, finance-intelligence fragen-2026-12-15
 * row 6, ADR-0047): `inset=false` drops the inline padding of an unpainted
 * toolbar, so its first control lines up with the page title and the cards.
 */
describe('ToolbarComponent inset (3.61)', () => {
  let fixture: ComponentFixture<ToolbarComponent>;
  const set = (inputs: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };
  const classes = () => (fixture.nativeElement as HTMLElement).className;

  beforeEach(() => {
    fixture = TestBed.createComponent(ToolbarComponent);
    fixture.detectChanges();
  });

  it('defaults to true, documented with @default, and adds no class (as 3.60.1)', () => {
    expect(fixture.componentInstance.inset()).toBe(true);
    expect(classes()).toBe('lc-toolbar lc-toolbar--align-center lc-toolbar--bg-transparent lc-toolbar--border-none lc-toolbar--density-cosy lc-toolbar--wrap');
    expect(readFileSync(resolve(__dirname, 'toolbar.component.ts'), 'utf-8')).toMatch(/@default true\s*\*\/\s*readonly inset = input<boolean>\(true\);/);
  });

  it.each(['compact', 'cosy', 'comfortable'])('false at %s: lc-toolbar--flush', (density) => {
    set({ inset: false, density });
    expect(classes().split(' ')).toContain('lc-toolbar--flush');
  });

  it.each([
    ['transparent', 'bottom', true],
    ['transparent', 'top', true],
    ['transparent', 'around', false],
    ['surface', 'none', false],
    ['muted', 'bottom', false],
  ])('AC-18: background %s, border %s → flush: %s (the padding stays on paint)', (background, border, flush) => {
    set({ inset: false, background, border });
    expect(classes().split(' ').includes('lc-toolbar--flush')).toBe(flush);
  });

  it('CSS: the flush class sets padding-inline 0 only, after every density rule, and outweighs the base', () => {
    const css = compile(resolve(__dirname, 'toolbar.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] }).css;
    const at = css.indexOf('.lc-toolbar.lc-toolbar--flush');
    expect(css.slice(at)).toMatch(/^\.lc-toolbar\.lc-toolbar--flush \{\s*padding-inline: 0;\s*\}\s*$/);
    expect(at).toBeGreaterThan(css.lastIndexOf('--lc-density-padding-md'));
  });
});
