import { ComponentFixture, TestBed } from '@angular/core/testing';
import { reflectComponentType } from '@angular/core';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { valuesOf } from '../../testing/css-rules';
import { AppPageComponent } from './app-page.component';

/** Request 020, rows 1 and 2: `paddingX`, `paddingTop` and the documented hooks (AC-1, AC-3, AC-4). */
describe('AppPageComponent — paddingX and paddingTop (020)', () => {
  let fixture: ComponentFixture<AppPageComponent>;
  let el: HTMLElement;

  const page = () => el.querySelector('.lc-app-page') as HTMLElement;
  const css = compile(resolve(__dirname, 'app-page.component.scss')).css;
  const source = readFileSync(resolve(__dirname, 'app-page.component.ts'), 'utf-8');

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppPageComponent] }).compileComponents();
    fixture = TestBed.createComponent(AppPageComponent);
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('adds two optional inputs, `default` by default, documented with @default', () => {
    const names = reflectComponentType(AppPageComponent)?.inputs.map((i) => i.propName) ?? [];
    expect(names).toEqual(expect.arrayContaining(['paddingX', 'paddingTop']));
    expect(source).toMatch(/@default 'default'\s*\*\/\s*readonly paddingX = input<AppPagePaddingX>\('default'\);/);
    expect(source).toMatch(/@default 'default'\s*\*\/\s*readonly paddingTop = input<AppPagePaddingTop>\('default'\);/);
  });

  it('AC-3: renders exactly as before by default (no modifier class)', () => {
    expect(page().className).toBe('lc-app-page');
  });

  it('AC-3: takes the density (4.0) for the sides and the top, the hook first in every block', () => {
    // The base rule and the breakpoint blocks, before the 3.15 modifiers.
    const defaults = css.slice(0, css.indexOf('.lc-app-page.lc-app-page--pad-'));
    const padX = [...defaults.matchAll(/--_pad-x: ([^;]+);/g)].map((m) => m[1]);
    const padTop = [...defaults.matchAll(/--_pad-top: ([^;]+);/g)].map((m) => m[1]);
    expect(padX.length).toBeGreaterThan(0);
    expect(padX.every((v) => v === 'var(--lc-app-page-padding-inline, var(--lc-page-padding))')).toBe(true);
    // The top stands 4 px lower than the sides: the first line sits under the header's edge.
    expect(padTop.length).toBeGreaterThan(0);
    expect(padTop.every((v) => v.startsWith('var(--lc-app-page-padding-top, '))).toBe(true);
  });

  it.each([
    [{ paddingX: 'header' }, 'lc-app-page lc-app-page--pad-x-header'],
    [{ paddingTop: 'none' }, 'lc-app-page lc-app-page--pad-top-none'],
    [{ paddingTop: 'sm' }, 'lc-app-page lc-app-page--pad-top-sm'],
    [{ paddingX: 'header', paddingTop: 'md' }, 'lc-app-page lc-app-page--pad-x-header lc-app-page--pad-top-md'],
  ])('%j sets %s', (inputs, classes) => {
    set(inputs);
    expect([...page().classList].sort().join(' ')).toBe(classes.split(' ').sort().join(' '));
  });

  // Stated reason (4.1): on its own the header stands on the edge of `lc-container`; in the
  // shell it keeps the values of 4.0, and the shell holds them. The page's values are the same.
  it('AC-2: paddingX="header" uses the padding lc-header has in the shell (same vars, same 768 px step), behind the hook', () => {
    const shell = 'app-shell/app-shell.component.scss';
    const edge = '--_lc-app-shell-side-edge';
    expect(valuesOf(shell, '.lc-app-shell__header')[edge]).toBe('var(--lc-card-padding-lg)');
    // 4.0: on a phone the header lines up with the page below it, in both densities.
    expect(valuesOf(shell, '.lc-app-shell__header', /^@media \(max-width: 768px\)$/)[edge]).toBe('var(--lc-page-padding)');
    expect(valuesOf('header/header.component.scss', '.lc-header')['--_lc-header-padding-inline']).toBe(`var(--lc-header-padding-inline, var(${edge}, var(--_side-edge)))`);
    expect(css).toContain('\n.lc-app-page.lc-app-page--pad-x-header {\n  --_pad-x: var(--lc-app-page-padding-inline, var(--lc-card-padding-lg));');
    expect(css).toMatch(
      /@media \(max-width: 768px\) \{\s*\.lc-app-page\.lc-app-page--pad-x-header \{\s*--_pad-x: var\(--lc-app-page-padding-inline, var\(--lc-page-padding\)\);/,
    );
  });

  it('AC-4: paddingTop none / sm / md are 0px / 8 px / 16 px at every width, behind the hook', () => {
    expect(css).toContain('.lc-app-page.lc-app-page--pad-top-none {\n  --_pad-top: var(--lc-app-page-padding-top, 0px);');
    expect(css).toContain('.lc-app-page.lc-app-page--pad-top-sm {\n  --_pad-top: var(--lc-app-page-padding-top, var(--lc-space-2));');
    expect(css).toContain('.lc-app-page.lc-app-page--pad-top-md {\n  --_pad-top: var(--lc-app-page-padding-top, var(--lc-space-4));');
    // Not inside a media query: the modifiers sit after the last breakpoint block.
    const tail = css.slice(css.lastIndexOf('@media (min-width: 1920px)'));
    expect(tail.indexOf('.lc-app-page.lc-app-page--pad-top-md')).toBeGreaterThan(0);
  });

  it('AC-1: documents the four hooks, their defaults and the per-breakpoint route', () => {
    const doc = source.match(/\/\*\*([^]*?)\*\/\s*@Component/)?.[1] ?? '';
    for (const hook of ['--lc-app-page-padding-inline', '--lc-app-page-padding-top', '--lc-app-page-gap', '--lc-app-page-aside-width']) {
      expect(doc).toContain(`\`${hook}\``);
    }
    expect(doc).toContain('@media (min-width: 1024px) { lc-app-page { --lc-app-page-padding-inline: 32px } }');
  });
});
