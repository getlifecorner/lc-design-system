import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DeviceFrameComponent } from './device-frame.component';

/** Since 4.0: `device="browser"` draws a window bar with an address pill; the bar is decorative. */
@Component({
  standalone: true,
  imports: [DeviceFrameComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-device-frame device="browser" address="farnholm.example/projects"><p>Page</p></lc-device-frame>
    <lc-device-frame device="phone"><p>Phone</p></lc-device-frame>
  `,
})
class Host {}

describe('lc-device-frame browser variant (4.0)', () => {
  function frames(): HTMLElement[] {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return Array.from(fixture.nativeElement.querySelectorAll('lc-device-frame'));
  }

  it('sets the browser class and draws the bar only for the browser', () => {
    const [browser, phone] = frames();
    expect(browser.classList).toContain('lc-device-frame--browser');
    expect(phone.classList).not.toContain('lc-device-frame--browser');
    expect(browser.querySelector('.lc-device-frame__bar')).not.toBeNull();
    expect(phone.querySelector('.lc-device-frame__bar')).toBeNull();
  });

  it('shows the address in the pill; the bar is hidden from assistive technology', () => {
    const [browser] = frames();
    const bar = browser.querySelector('.lc-device-frame__bar') as HTMLElement;
    expect(bar.getAttribute('aria-hidden')).toBe('true');
    expect(bar.querySelector('.lc-device-frame__address')?.textContent?.trim()).toBe('farnholm.example/projects');
    expect(bar.querySelectorAll('.lc-device-frame__dots > span').length).toBe(3);
  });

  it('keeps the media in the screen, after the bar', () => {
    const [browser] = frames();
    const screen = browser.querySelector('.lc-device-frame__screen') as HTMLElement;
    expect(screen.textContent).toContain('Page');
    expect(browser.firstElementChild?.classList).toContain('lc-device-frame__bar');
  });

  it('the address defaults to empty', () => {
    const fixture = TestBed.createComponent(DeviceFrameComponent);
    expect(fixture.componentInstance.address()).toBe('');
  });
});
