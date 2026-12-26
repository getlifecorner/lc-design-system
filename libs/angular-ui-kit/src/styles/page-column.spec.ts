import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile, compileString } from 'sass';
import { FooterComponent } from '../lib/footer/footer.component';
import { HeaderComponent } from '../lib/header/header.component';
import { HeroComponent } from '../lib/hero/hero.component';

/**
 * `contentWidth` of the full-bleed parts (4.0): the header, the hero and the footer put
 * their content on the column of `lc-container`, so a website stands on one line. The
 * sides come from one mixin, and the mixin has the steps of the container.
 */
const LIB = resolve(__dirname, '../lib');
const read = (file: string): string => readFileSync(resolve(LIB, file), 'utf-8');
const flat = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ');

@Component({
  imports: [FooterComponent, HeaderComponent, HeroComponent],
  template: `
    <lc-header [contentWidth]="width()" [showUserMenu]="false" brandHref="/" />
    <lc-hero title="More green for the roof." [contentWidth]="width()" />
    <lc-footer [contentWidth]="width()" copyright="© 2026 Farnholm" />
  `,
})
class PageComponent {
  readonly width = input<'full' | 'lg' | 'xl'>('full');
}

describe('the page column of a website', () => {
  const column = (max: string): string =>
    flat(compileString(`@use 'mixins' as mix; .part { @include mix.page-column(${max}); }`, { loadPaths: [__dirname] }).css);

  // Stated reason (4.1): the steps are one mixin now (`side-edge`), each behind the hook
  // `--lc-content-padding-inline`, and the column adds what is left beside it. Without the
  // hook the values are the ones of 4.0.
  it('has the sides of lc-container at every width, and half of what is left beside it', () => {
    const container = flat(compile(resolve(LIB, 'container/container.component.scss')).css);
    for (const [query, side] of [['', ''], ['640px', '-lg'], ['1024px', '-xl']]) {
      const rule = `padding-inline: var(--lc-content-padding-inline, var(--lc-card-padding${side}));`;
      expect(container).toContain(query ? `@media (min-width: ${query}) { :host { ${rule} } }` : rule);
    }
    expect(column('1280px')).toBe(
      '.part { padding-inline: calc(max(0px, (100% - 1280px) / 2) + var(--_side-edge)); ' +
        '--_side-edge: var(--lc-content-padding-inline, var(--lc-card-padding)); } ' +
        '@media (min-width: 640px) { .part { --_side-edge: var(--lc-content-padding-inline, var(--lc-card-padding-lg)); } } ' +
        '@media (min-width: 1024px) { .part { --_side-edge: var(--lc-content-padding-inline, var(--lc-card-padding-xl)); } }',
    );
  });

  it.each([
    ['header/header.component.scss', '.lc-header--content-'],
    ['hero/hero.component.scss', '.hero--content-'],
    ['footer/footer.component.scss', '&--content-'],
  ])('%s takes it for lg and xl, the sizes of lc-container', (file, block) => {
    const sheet = flat(read(file));
    expect(sheet).toContain(`${block}lg { @include mix.page-column(1024px); }`);
    expect(sheet).toContain(`${block}xl { @include mix.page-column(1280px); }`);
  });

  it('is an input of all three, and off by default', () => {
    TestBed.configureTestingModule({ imports: [PageComponent], providers: [provideHttpClient(withXhr())] });
    const fixture = TestBed.createComponent(PageComponent);
    const el = fixture.nativeElement as HTMLElement;
    const parts = (width: string): number => el.querySelectorAll(`.lc-header--content-${width}, .hero--content-${width}, .footer--content-${width}`).length;
    fixture.detectChanges();
    expect([parts('lg'), parts('xl')]).toEqual([0, 0]);
    fixture.componentRef.setInput('width', 'xl');
    fixture.detectChanges();
    expect([parts('lg'), parts('xl')]).toEqual([0, 3]);
  });
});
