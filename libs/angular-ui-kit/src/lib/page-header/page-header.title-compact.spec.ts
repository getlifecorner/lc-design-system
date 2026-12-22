import { TestBed } from '@angular/core/testing';
import { join } from 'path';
import { compile } from 'sass';
import { PageHeaderComponent } from './page-header.component';

/** Request 090 (3.65), AC-42 and AC-43. */
describe('lc-page-header size="title-compact" (3.65)', () => {
  const css = '\n' + compile(join(__dirname, 'page-header.component.scss')).css;
  const rule = (selector: string) => {
    const start = css.indexOf(`\n${selector} {`);
    expect([selector, start > -1]).toEqual([selector, true]);
    return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim().replace(/\s+/g, ' ');
  };

  it('sets its class and renders the markup of `title`, without the utility class that grows with the window', () => {
    const render = (size: 'title' | 'title-compact') => {
      const fixture = TestBed.createComponent(PageHeaderComponent);
      fixture.componentRef.setInput('title', 'Projekte');
      fixture.componentRef.setInput('subtitle', 'Fünf Projekte');
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      return { host: host.className, heading: host.querySelector('h1')?.className, inner: host.innerHTML };
    };
    const title = render('title');
    const compact = render('title-compact');
    expect(compact.host).toBe('lc-page-header lc-page-header--size-title-compact');
    expect([title.heading, compact.heading]).toEqual(['lc-page-header__title lc-title', 'lc-page-header__title']);
    expect(compact.inner).toBe(title.inner.replace('lc-page-header__title lc-title', 'lc-page-header__title'));
  });

  it('is 32 px at every window width with the line height, spacing and subtitle of `title`', () => {
    const own = rule('.lc-page-header--size-title-compact .lc-page-header__title');
    expect(own).toBe(
      'font-size: var(--lc-page-header-title-font-size, 2rem); line-height: var(--line-height-title, 1.08); letter-spacing: var(--letter-spacing-title, -0.03em);',
    );
    const title = rule('.lc-page-header--size-title .lc-page-header__title');
    expect(title).toContain('--font-size-title');
    for (const part of ['line-height: var(--line-height-title', 'letter-spacing: var(--letter-spacing-title']) {
      expect(own).toContain(part);
      expect(title).toContain(part);
    }
    expect(rule('.lc-page-header--size-title-compact .lc-page-header__subtitle')).toBe(rule('.lc-page-header--size-title .lc-page-header__subtitle'));
    // No window width changes it.
    expect(css.match(/title-compact/g)).toHaveLength(2);
  });

  it('AC-43: `display` reads the title hook, so a page sets its own scale per window width', () => {
    expect(rule('.lc-page-header--size-display .lc-page-header__title')).toContain('font-size: var(--lc-page-header-title-font-size, ');
  });
});
