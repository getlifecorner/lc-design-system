import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { ConfirmService } from '@lifecorner/angular-ui-kit/confirm-dialog';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { valuesOf } from '../../testing/css-rules';
import { fakeTopLayer, nameOf, type FakeTopLayer } from '../../testing/top-layer';
import { ToastOutletComponent } from './toast-outlet.component';
import { ToastService } from './toast.service';

/**
 * Since 4.1 dialogs and drawers stand in the browser's top layer, so the outlet
 * follows them there: a toast fired over a dialog is seen and can be clicked.
 */
@Component({
  imports: [DrawerComponent, ModalComponent, ToastOutletComponent],
  template: `
    @if (outlet()) {
      <lc-toast-outlet />
    }
    <lc-drawer [open]="drawer()" [showBackdrop]="showBackdrop()" title="Filters">Content</lc-drawer>
    @if (mounted()) {
      <lc-modal [open]="modal()" ariaLabel="Rename"><div slot="body">Content</div></lc-modal>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly outlet = signal(true);
  readonly drawer = signal(false);
  readonly showBackdrop = signal(true);
  readonly modal = signal(false);
  readonly mounted = signal(true);
  readonly toasts = inject(ToastService);
  readonly confirm = inject(ConfirmService);
}

const q = <T extends HTMLElement>(selector: string) => document.querySelector(selector) as T;

describe('ToastOutletComponent over dialogs (4.1)', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let layer: FakeTopLayer | undefined;
  const outlet = () => q('lc-toast-outlet');
  const own = () => outlet().getAttributeNames().filter((name) => !name.startsWith('_ng'));

  const set = (change: () => void) => {
    change();
    fixture.detectChanges();
  };

  const start = () => {
    TestBed.configureTestingModule({ imports: [Host] });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  };

  afterEach(() => {
    host?.toasts.closeAll();
    fixture?.destroy();
    layer?.restore();
    layer = undefined;
    jest.useRealTimers();
    document.body.style.overflow = '';
  });

  describe('with the popover API', () => {
    beforeEach(() => {
      layer = fakeTopLayer();
      start();
    });

    it('stays on the page, with the attributes of 4.0, while no dialog is open', () => {
      set(() => host.toasts.show({ message: 'Saved', duration: 0 }));
      expect(own()).toEqual([]);
      set(() => {
        host.showBackdrop.set(false);
        host.drawer.set(true);
      });
      expect(own()).toEqual([]);
      expect(layer?.calls).toEqual([]);
    });

    it('stands above an open dialog in the same render, with the same live regions, and goes back after it', () => {
      const regions = [...outlet().querySelectorAll('[aria-live]')];
      set(() => host.modal.set(true));
      expect(layer?.shown().map(nameOf)).toEqual(['lc-modal-backdrop', 'lc-modal', 'lc-toast-outlet']);
      expect(outlet().getAttribute('popover')).toBe('manual');
      expect(outlet().getAttribute('role')).toBe('presentation');
      set(() => host.toasts.show({ message: 'Saved', duration: 0 }));
      expect(q('.lc-toast').closest('[popover]')).toBe(outlet());
      set(() => host.modal.set(false));
      expect(layer?.shown()).toEqual([]);
      expect(own()).toEqual([]);
      expect([...outlet().querySelectorAll('[aria-live]')]).toEqual(regions);
      expect(q('.lc-toast')).not.toBeNull();
    });

    it('goes above every further dialog, keeps the focus in a toast, and stays put when that dialog closes', () => {
      set(() => host.drawer.set(true));
      set(() => host.toasts.show({ message: 'Saved', duration: 0 }));
      const button = q<HTMLButtonElement>('.lc-toast button');
      button.focus();
      set(() => host.modal.set(true));
      expect(layer?.shown().map(nameOf)).toEqual(['lc-drawer', 'lc-modal-backdrop', 'lc-modal', 'lc-toast-outlet']);
      expect(document.activeElement).toBe(button);
      const calls = layer?.calls.length;
      set(() => host.modal.set(false));
      expect(layer?.shown().map(nameOf)).toEqual(['lc-drawer', 'lc-toast-outlet']);
      expect(layer?.calls).toHaveLength(calls as number);
      set(() => host.modal.set(true));
      expect(layer?.shown().at(-1)).toBe(outlet());
    });

    it('goes back when the drawer has slid out, and when its backdrop is switched off', () => {
      jest.useFakeTimers();
      set(() => host.drawer.set(true));
      expect(own()).toContain('popover');
      set(() => host.showBackdrop.set(false));
      expect(own()).toEqual([]);
      set(() => host.showBackdrop.set(true));
      expect(own()).toContain('popover');
      set(() => host.drawer.set(false));
      expect(own()).toContain('popover');
      jest.advanceTimersByTime(300);
      fixture.detectChanges();
      expect(own()).toEqual([]);
    });

    it('goes back when an open dialog is destroyed', () => {
      set(() => host.modal.set(true));
      expect(own()).toContain('popover');
      set(() => host.mounted.set(false));
      expect(own()).toEqual([]);
    });

    it('stands above the dialog of ConfirmService, and goes back after the answer', async () => {
      const answer = host.confirm.confirm({ title: 'Delete the file?', message: 'It is gone for good.' });
      TestBed.tick();
      expect(layer?.shown().map(nameOf)).toEqual(['lc-modal-backdrop', 'lc-modal', 'lc-toast-outlet']);
      q('.lc-modal__close').click();
      await expect(answer).resolves.toBe(false);
      TestBed.tick();
      expect(q('.lc-modal')).toBeNull();
      expect(own()).toEqual([]);
    });

    it('drawn while a dialog is open, it goes above it at once', () => {
      set(() => host.outlet.set(false));
      set(() => host.modal.set(true));
      set(() => host.outlet.set(true));
      expect(layer?.shown().at(-1)).toBe(outlet());
    });

    it('keeps a role of the app', () => {
      outlet().setAttribute('role', 'region');
      set(() => host.modal.set(true));
      expect(outlet().getAttribute('role')).toBe('region');
      set(() => host.modal.set(false));
      expect(outlet().getAttribute('role')).toBe('region');
    });

    it('`data-lc-top-layer="off"` on <html> keeps dialogs and toasts on the page', () => {
      document.documentElement.setAttribute('data-lc-top-layer', 'off');
      set(() => host.modal.set(true));
      expect(own()).toEqual([]);
      expect(layer?.calls).toEqual([]);
    });
  });

  it('without the popover API it has the attributes of 4.0', () => {
    start();
    set(() => host.modal.set(true));
    expect(own()).toEqual([]);
  });

  it('raised, it covers the window without catching a click, and moves no toast', () => {
    const file = 'toast/toast-outlet.component.scss';
    expect(valuesOf(file, ':host', '')).toEqual({ display: 'contents' });
    expect(valuesOf(file, ':host([popover])', '')).toEqual({
      display: 'block', position: 'fixed', inset: '0', width: 'auto', height: 'auto', margin: '0', padding: '0', border: '0',
      overflow: 'visible', background: 'transparent', color: 'inherit', 'pointer-events': 'none',
    });
    expect(valuesOf(file, ':host([popover])::backdrop', '')).toEqual({ display: 'none' });
    expect(valuesOf(file, '.lc-toast-outlet__stack', '')).toMatchObject({ position: 'fixed', 'z-index': '1200' });
  });
});
