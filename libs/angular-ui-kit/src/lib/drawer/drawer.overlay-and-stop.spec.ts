import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawerComponent } from './drawer.component';

/** Since 4.0: a drawer without an overlay is a region beside the page, and a scroll body with nothing to Tab to is a stop. */
@Component({
  imports: [DrawerComponent],
  template: `
    <lc-drawer [open]="open()" [showBackdrop]="showBackdrop()" [panelRole]="panelRole()" title="Filters">
      <div class="content">
        @if (withButton()) {
          <button type="button">Apply</button>
        }
        <p>Long content</p>
      </div>
    </lc-drawer>
  `,
})
class HostComponent {
  readonly open = signal(true);
  readonly showBackdrop = signal(true);
  readonly panelRole = signal<'auto' | 'complementary' | 'dialog' | 'region'>('auto');
  readonly withButton = signal(false);
}

describe('DrawerComponent without overlay and the scroll stop (4.0)', () => {
  let fixture: ComponentFixture<HostComponent>;
  const panel = (): HTMLElement => fixture.nativeElement.querySelector('.lc-drawer__panel');
  const body = (): HTMLElement => fixture.nativeElement.querySelector('.lc-drawer__body');

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('with an overlay: a modal dialog that locks the page scroll', () => {
    expect(panel().getAttribute('role')).toBe('dialog');
    expect(panel().getAttribute('aria-modal')).toBe('true');
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('without an overlay: a region beside the page, no aria-modal, the page scroll stays', () => {
    fixture.destroy();
    fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.showBackdrop.set(false);
    fixture.detectChanges();
    expect(panel().getAttribute('role')).toBe('region');
    expect(panel().hasAttribute('aria-modal')).toBe(false);
    expect(document.body.style.overflow).not.toBe('hidden');
    expect(fixture.nativeElement.querySelector('.lc-drawer__overlay')).toBeNull();
  });

  it('panelRole overrides the default', () => {
    fixture.componentInstance.panelRole.set('complementary');
    fixture.detectChanges();
    expect(panel().getAttribute('role')).toBe('complementary');
  });

  describe('a scrolling body', () => {
    let heights: jest.SpyInstance[];

    /** Makes every element scroll (600 px of content in a 200 px box), then draws a fresh host. */
    const scrolling = (withButton: boolean): void => {
      heights = [
        jest.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(600),
        jest.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(200),
      ];
      fixture.destroy();
      fixture = TestBed.createComponent(HostComponent);
      fixture.componentInstance.withButton.set(withButton);
      fixture.detectChanges();
    };

    afterEach(() => heights.forEach((spy) => spy.mockRestore()));

    it('with nothing focusable becomes a named tab stop while it scrolls', () => {
      scrolling(false);
      expect(body().getAttribute('tabindex')).toBe('0');
      expect(body().getAttribute('role')).toBe('region');
      expect(body().getAttribute('aria-label')).toBe('Filters');
    });

    it('with a focusable control is not a stop of its own', () => {
      scrolling(true);
      expect(body().hasAttribute('tabindex')).toBe(false);
    });
  });
});
