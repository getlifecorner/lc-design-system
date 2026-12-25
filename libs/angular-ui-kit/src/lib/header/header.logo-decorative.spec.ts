import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HeaderComponent } from './header.component';
import { ThemeService } from '../theme/theme.service';
import { audit, violations } from '../../testing/axe-jsdom';

/** `logoDecorative` (AC-18). */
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
    expect(alts(render({ title: 'Farnholm', brandLink: false }))[0]).toBe('Farnholm');
    fixture.destroy();
    TestBed.resetTestingModule();
    expect(alts(render({ title: 'Farnholm', logoAlt: 'FI', brandLink: false }))[0]).toBe('FI');
    fixture.destroy();
    TestBed.resetTestingModule();
    expect(alts(render({ brandLink: false }))[0]).toBe('Logo');
  });

  it('with a title: one empty alt and the name once, as the title text', () => {
    const el = render({ title: 'Farnholm', logoAlt: 'Farnholm', brandLink: false, logoDecorative: true });
    const list = alts(el);
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((alt) => alt === '')).toBe(true);
    expect(el.querySelector('.lc-header__title')?.textContent).toBe('Farnholm');
    expect(el.querySelector('.lc-header__brand')?.textContent?.match(/Farnholm/g)).toHaveLength(1);
  });

  it('without a title it is ignored, so the header keeps a name', () => {
    expect(alts(render({ brandLink: false, logoDecorative: true }))[0]).toBe('Logo');
    fixture.destroy();
    TestBed.resetTestingModule();
    expect(alts(render({ brandLink: false, logoAlt: 'Farnholm', logoDecorative: true }))[0]).toBe('Farnholm');
  });

  it('in a home link the link keeps brandAriaLabel', () => {
    const el = render({ title: 'Farnholm', brandHref: '/', brandAriaLabel: 'Zur Startseite', logoDecorative: true });
    expect(el.querySelector('a.lc-header__logo')?.getAttribute('aria-label')).toBe('Zur Startseite');
    expect(alts(el).every((alt) => alt === '')).toBe(true);
  });

  it('axe: no violations with the decorative logo', async () => {
    const el = render({ title: 'Farnholm', titleTag: 'span', brandLink: false, logoDecorative: true });
    expect(violations(await audit(el))).toEqual([]);
  });
});
