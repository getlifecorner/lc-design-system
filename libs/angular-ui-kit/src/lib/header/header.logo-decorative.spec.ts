import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HeaderComponent } from './header.component';
import { ThemeService } from '../theme/theme.service';
import { audit, violations } from '../../testing/axe-jsdom';

/** Request 074 (finance-intelligence app-shell-prove-2026-11-29 row 2, AC-18): `logoDecorative`. */
describe('lc-header logoDecorative (3.53)', () => {
  let fixture: ComponentFixture<HeaderComponent>;

  function render(inputs: Record<string, unknown>): HTMLElement {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withXhr()), { provide: ThemeService, useValue: { isDark: signal(false) } }],
    });
    fixture = TestBed.createComponent(HeaderComponent);
    for (const [name, value] of Object.entries({ showUserMenu: false, sticky: false, ...inputs })) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  afterEach(() => fixture?.destroy());

  const alts = (el: HTMLElement) => [...el.querySelectorAll('.lc-header__logo img')].map((img) => img.getAttribute('alt'));

  it('defaults to false', () => {
    render({});
    expect(fixture.componentInstance.logoDecorative()).toBe(false);
  });

  it('without the input the alt is as before: logoAlt || title || "Logo"', () => {
    expect(alts(render({ title: 'Finance Intelligence', homeLink: false }))[0]).toBe('Finance Intelligence');
    fixture.destroy();
    TestBed.resetTestingModule();
    expect(alts(render({ title: 'Finance Intelligence', logoAlt: 'FI', homeLink: false }))[0]).toBe('FI');
    fixture.destroy();
    TestBed.resetTestingModule();
    expect(alts(render({ homeLink: false }))[0]).toBe('Logo');
  });

  it('with a title: one empty alt and the name once, as the title text', () => {
    const el = render({ title: 'Finance Intelligence', logoAlt: 'Finance Intelligence', homeLink: false, logoDecorative: true });
    const list = alts(el);
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((alt) => alt === '')).toBe(true);
    expect(el.querySelector('.lc-header__title')?.textContent).toBe('Finance Intelligence');
    expect(el.querySelector('.lc-header__brand')?.textContent?.match(/Finance Intelligence/g)).toHaveLength(1);
  });

  it('without a title it is ignored, so the header keeps a name', () => {
    expect(alts(render({ homeLink: false, logoDecorative: true }))[0]).toBe('Logo');
    fixture.destroy();
    TestBed.resetTestingModule();
    expect(alts(render({ homeLink: false, logoAlt: 'Finance Intelligence', logoDecorative: true }))[0]).toBe('Finance Intelligence');
  });

  it('in a home link the link keeps homeAriaLabel', () => {
    const el = render({ title: 'Finance Intelligence', homeHref: '/', homeAriaLabel: 'Zur Startseite', logoDecorative: true });
    expect(el.querySelector('a.lc-header__logo')?.getAttribute('aria-label')).toBe('Zur Startseite');
    expect(alts(el).every((alt) => alt === '')).toBe(true);
  });

  it('axe: no violations with the decorative logo', async () => {
    const el = render({ title: 'Finance Intelligence', titleTag: 'span', homeLink: false, logoDecorative: true });
    expect(violations(await audit(el))).toEqual([]);
  });
});
