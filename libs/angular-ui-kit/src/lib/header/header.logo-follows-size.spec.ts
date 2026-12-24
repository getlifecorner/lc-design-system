import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HeaderComponent } from './header.component';
import { ThemeService } from '../theme/theme.service';

/**
 * 4.0: the brand logo is sized by the bar. Without a `logoSize` the header's `size`
 * decides (sm and md bars show the logo at `sm`, 32 px); an explicit `logoSize` wins.
 */
describe('lc-header logo follows the header size (4.0)', () => {
  let fixture: ComponentFixture<HeaderComponent>;

  function render(inputs: Record<string, unknown>): void {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withXhr()), { provide: ThemeService, useValue: { isDark: signal(false) } }],
    });
    fixture = TestBed.createComponent(HeaderComponent);
    for (const [name, value] of Object.entries({ showUserMenu: false, sticky: false, ...inputs })) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  afterEach(() => fixture?.destroy());

  const logoSize = () => fixture.componentInstance['brandLogoSize']();

  it.each([
    ['sm', 'sm'],
    ['md', 'sm'],
    ['lg', 'md'],
    ['xl', 'lg'],
  ] as const)('header size %s shows the logo at %s', (size, expected) => {
    render({ size });
    expect(logoSize()).toBe(expected);
  });

  it('an explicit logoSize overrides the header size', () => {
    render({ size: 'xl', logoSize: 'xs' });
    expect(logoSize()).toBe('xs');
  });

  it('the logo input defaults to undefined, so the size decides', () => {
    render({});
    expect(fixture.componentInstance.logoSize()).toBeUndefined();
  });
});
