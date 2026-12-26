import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { valuesOf } from '../../testing/css-rules';
import { fakeTopLayer, nameOf, type FakeTopLayer } from '../../testing/top-layer';
import { DrawerComponent } from './drawer.component';

/**
 * Since 4.1 a drawer with a backdrop stands in the browser's top layer. Without a
 * backdrop it is a part of the page and stays there, below a menu that opens beside it.
 */
@Component({
  imports: [DrawerComponent, ModalComponent],
  template: `
    <lc-drawer [open]="open()" [showBackdrop]="showBackdrop()" [title]="title()">
      <!-- eslint-disable-next-line @angular-eslint/template/no-autofocus -- an app may set it, and showPopover() reads it -->
      <input class="field" autofocus (focus)="log.push('focus')" />
      <button type="button" class="action">Apply</button>
    </lc-drawer>
    <lc-modal [open]="dialog()" ariaLabel="Discard the filters?"><div slot="body">Sure?</div></lc-modal>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly open = signal(false);
  readonly showBackdrop = signal(true);
  readonly dialog = signal(false);
  readonly title = signal('Filters');
  readonly log: string[] = [];
}

const q = <T extends HTMLElement>(selector: string) => document.querySelector(selector) as T;

describe('DrawerComponent in the top layer (4.1)', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let layer: FakeTopLayer | undefined;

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

    it('raises its wrapper once, with no part of its own in the accessibility tree', () => {
      set(() => host.open.set(true));
      expect(layer?.calls).toEqual(['show lc-drawer']);
      expect(q('.lc-drawer').getAttribute('popover')).toBe('manual');
      expect(q('.lc-drawer').getAttribute('role')).toBe('presentation');
      expect(q('.lc-drawer__panel').getAttribute('role')).toBe('dialog');
      set(() => host.title.set('More filters'));
      expect(layer?.calls).toHaveLength(1);
    });

    it('stays raised while it slides out, then leaves with its element', () => {
      jest.useFakeTimers();
      set(() => host.open.set(true));
      set(() => host.open.set(false));
      expect(layer?.shown().map(nameOf)).toEqual(['lc-drawer']);
      jest.advanceTimersByTime(300);
      fixture.detectChanges();
      expect(q('.lc-drawer')).toBeNull();
      expect(layer?.shown()).toEqual([]);
      expect(layer?.calls).toEqual(['show lc-drawer']);
    });

    it('without a backdrop it stays on the page', () => {
      set(() => {
        host.showBackdrop.set(false);
        host.open.set(true);
      });
      expect(q('.lc-drawer').getAttributeNames().filter((name) => !name.startsWith('_ng'))).toEqual(['class']);
      expect(layer?.calls).toEqual([]);
    });

    it('`showBackdrop` switched while it is open lowers and raises it, and the focus stays', () => {
      set(() => host.open.set(true));
      q('.action').focus();
      host.log.length = 0;
      set(() => host.showBackdrop.set(false));
      expect(layer?.shown()).toEqual([]);
      expect(q('.lc-drawer').hasAttribute('popover')).toBe(false);
      expect(q('.lc-drawer').hasAttribute('role')).toBe(false);
      expect(document.activeElement).toBe(q('.action'));
      set(() => host.showBackdrop.set(true));
      expect(layer?.shown().map(nameOf)).toEqual(['lc-drawer']);
      expect(document.activeElement).toBe(q('.action'));
      expect(host.log).toEqual([]);
    });

    it('a dialog opened from it stands above it', () => {
      set(() => host.open.set(true));
      set(() => host.dialog.set(true));
      expect(layer?.shown().map(nameOf)).toEqual(['lc-drawer', 'lc-modal-backdrop', 'lc-modal']);
    });

    it('`data-lc-top-layer="off"` on <html> keeps it on the page', () => {
      document.documentElement.setAttribute('data-lc-top-layer', 'off');
      set(() => host.open.set(true));
      expect(q('.lc-drawer').hasAttribute('popover')).toBe(false);
      expect(layer?.calls).toEqual([]);
    });
  });

  it('without the popover API it has the elements and attributes of 4.0', () => {
    start();
    set(() => host.open.set(true));
    expect(q('.lc-drawer').getAttributeNames().filter((name) => !name.startsWith('_ng'))).toEqual(['class']);
  });

  it('never carries the attribute in the template: a prerendered open drawer would be hidden', () => {
    expect(readFileSync(resolve(__dirname, 'drawer.component.html'), 'utf8')).not.toMatch(/<[^!][^>]*popover/i);
  });

  it('keeps the place and the look the browser gives a popover away from the wrapper', () => {
    const file = 'drawer/drawer.component.scss';
    expect(valuesOf(file, '.lc-drawer', '')).toMatchObject({
      position: 'fixed', inset: '0', 'z-index': '1100', 'pointer-events': 'none',
      width: 'auto', height: 'auto', margin: '0', padding: '0', border: '0', overflow: 'visible', color: 'inherit', background: 'transparent',
    });
    expect(valuesOf(file, '.lc-drawer::backdrop', '')).toEqual({ display: 'none' });
  });
});
