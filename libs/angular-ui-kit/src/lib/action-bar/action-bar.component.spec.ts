import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { OverlayInsetsService } from '@lifecorner/angular-ui-kit/internal/overlay';
import { resolve } from 'path';
import { compile } from 'sass';
import { ToastOutletComponent } from '../toast/toast-outlet.component';
import { ActionBarComponent } from './action-bar.component';

@Component({
  imports: [ActionBarComponent, ToastOutletComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (first()) {
      <lc-action-bar id="first" message="Two fields are not saved yet"><button>Save</button></lc-action-bar>
    }
    @if (second()) {
      <lc-action-bar id="second"><button>Send</button></lc-action-bar>
    }
    <lc-toast-outlet />
  `,
})
class PageHostComponent {
  readonly first = signal(true);
  readonly second = signal(false);
}

/** jsdom has no layout: the test says how high the observed bar is. */
class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  target?: HTMLElement;
  options?: ResizeObserverOptions;
  constructor(private readonly callback: () => void) {
    FakeResizeObserver.instances.push(this);
  }
  observe(target: HTMLElement, options?: ResizeObserverOptions) {
    this.target = target;
    this.options = options;
  }
  disconnect() {
    this.target = undefined;
  }
  resize(height: number) {
    Object.defineProperty(this.target, 'offsetHeight', { configurable: true, value: height });
    this.callback();
  }
}

describe('ActionBarComponent', () => {
  const render = (inputs: Record<string, unknown> = {}) => {
    const fixture = TestBed.createComponent(ActionBarComponent);
    const set = (values: Record<string, unknown>) => {
      for (const [name, value] of Object.entries(values)) fixture.componentRef.setInput(name, value);
      fixture.detectChanges();
    };
    set(inputs);
    return { el: fixture.nativeElement as HTMLElement, set };
  };

  it('keeps an empty live region without a message, so the first one is read', () => {
    const { el, set } = render();
    const region = el.querySelector('[role=status]');
    expect(region?.matches(':empty')).toBe(true);
    expect(el.hasAttribute('role')).toBe(false);

    set({ message: '1 field is not saved yet' });
    expect(el.querySelector('[role=status]')).toBe(region);
    expect(region?.textContent?.trim()).toBe('1 field is not saved yet');
    expect(region?.querySelector('lc-status-dot')).toBeNull();
  });

  it('shows the tone as a decorative dot; danger also sets the message in the danger colour (4.0 tones)', () => {
    const { el, set } = render({ message: 'Two fields are not saved yet', messageTone: 'pending' });
    expect(el.querySelector('.lc-status-dot--pending')?.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('.lc-action-bar__message--danger')).toBeNull();

    set({ message: 'One entry is missing', messageTone: 'danger' });
    expect(el.querySelector('.lc-action-bar__message--danger .lc-status-dot--danger')).not.toBeNull();
  });

  it('is a group only with a name', () => {
    const { el, set } = render({ ariaLabel: 'Edit project' });
    expect([el.getAttribute('role'), el.getAttribute('aria-label')]).toEqual(['group', 'Edit project']);
    set({ ariaLabel: undefined });
    expect([el.getAttribute('role'), el.getAttribute('aria-label')]).toEqual([null, null]);
  });

  describe('the room it takes', () => {
    const original = global.ResizeObserver;
    const root = document.documentElement.style;
    let fixture: ComponentFixture<PageHostComponent>;
    let insets: OverlayInsetsService;

    const toastBottom = () => (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('lc-toast-outlet')?.style.getPropertyValue('--_lc-toast-outlet-frame-bottom');
    const space = () => root.getPropertyValue('--_lc-action-bar-space');
    const bar = (id: string) => FakeResizeObserver.instances.find((o) => o.target?.id === id);

    beforeEach(() => {
      global.ResizeObserver = FakeResizeObserver as unknown as typeof ResizeObserver;
      fixture = TestBed.createComponent(PageHostComponent);
      insets = TestBed.inject(OverlayInsetsService);
      fixture.detectChanges();
    });

    afterEach(() => {
      fixture.destroy();
      global.ResizeObserver = original;
      FakeResizeObserver.instances = [];
    });

    it('lifts the toasts and the scroll padding by its measured height', () => {
      expect([toastBottom(), space()]).toEqual(['', '']);
      bar('first')?.resize(61);
      fixture.detectChanges();
      expect([toastBottom(), space()]).toEqual(['61px', '61px']);
      // The border box: the padding changes with the safe area.
      expect(bar('first')?.options).toEqual({ box: 'border-box' });
    });

    it('stands on the bottom bar of the shell, and at the edge again without one', () => {
      insets.bottom.set('88px');
      bar('first')?.resize(100);
      fixture.detectChanges();
      const host = bar('first')?.target as HTMLElement;
      expect(host.classList).toContain('lc-action-bar--raised');
      expect(host.style.getPropertyValue('--_lc-action-bar-base')).toBe('88px');
      expect([toastBottom(), space()]).toEqual(['calc(88px + 100px)', 'calc(88px + 100px)']);

      insets.bottom.set('env(safe-area-inset-bottom, 0px)');
      fixture.detectChanges();
      expect(host.classList).not.toContain('lc-action-bar--raised');
      expect(host.style.getPropertyValue('--_lc-action-bar-base')).toBe('');
      expect(toastBottom()).toBe('100px');
    });

    it('gives the room back when it is hidden or gone', () => {
      insets.bottom.set('env(safe-area-inset-bottom, 0px)');
      bar('first')?.resize(61);
      fixture.detectChanges();
      bar('first')?.resize(0);
      fixture.detectChanges();
      expect([toastBottom(), space()]).toEqual(['env(safe-area-inset-bottom, 0px)', '']);

      bar('first')?.resize(61);
      fixture.detectChanges();
      expect(toastBottom()).toBe('61px');
      fixture.componentInstance.first.set(false);
      fixture.detectChanges();
      expect([toastBottom(), space(), insets.actionBar()]).toEqual(['env(safe-area-inset-bottom, 0px)', '', null]);
    });

    it('leaves the values of the next page\'s bar alone when it goes', () => {
      bar('first')?.resize(61);
      fixture.componentInstance.second.set(true);
      fixture.detectChanges();
      bar('second')?.resize(69);
      fixture.detectChanges();
      fixture.componentInstance.first.set(false);
      fixture.detectChanges();
      expect([toastBottom(), space()]).toEqual(['69px', '69px']);
    });
  });

  describe('styles', () => {
    const css = compile(resolve(__dirname, 'action-bar.component.scss')).css;
    const page = compile(resolve(__dirname, '../app-shell/app-page.component.scss')).css;

    it('reaches over the padding of the page and keeps its content in line with it', () => {
      expect(page).toMatch(/--_lc-app-page-pad-x: var\(--_pad-x\);\s*--_lc-app-page-pad-end: 16px;/);
      expect(page).toMatch(/@media \(min-width: 1024px\) \{[^@]*--_lc-app-page-pad-end: 32px;/);
      expect(css).toMatch(/--_bleed: var\(--lc-action-bar-bleed, var\(--_lc-app-page-pad-x, 0px\)\);/);
      expect(css).toMatch(/margin-inline: calc\(-1 \* var\(--_bleed\)\);/);
      expect(css).toMatch(/padding-inline: var\(--lc-action-bar-bleed, var\(--_lc-app-page-pad-x, 16px\)\);/);
    });

    it('keeps the empty live region rendered', () => {
      expect(css).toMatch(/__message:empty \{\s*position: absolute;\s*\}/);
    });

    it('gives the last action the free width below 768 px, and no container that would hold a menu', () => {
      const phone = css.slice(css.indexOf('@media (max-width: 767.98px)'));
      expect(phone).toMatch(/__actions > :last-child \{\s*flex: 1 1 auto;/);
      expect(phone).toMatch(/__actions > lc-button:last-child > \.btn \{\s*inline-size: 100%;/);
      expect(css).not.toMatch(/container|#[0-9a-f]{3,8}\b/i);
    });
  });
});
