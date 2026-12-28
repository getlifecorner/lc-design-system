import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { InteractivityChecker } from '@angular/cdk/a11y';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { valuesOf } from '../../testing/css-rules';
import { fakeTopLayer, nameOf, type FakeTopLayer } from '../../testing/top-layer';
import { DrawerComponent } from '../drawer';
import { ModalComponent } from '../modal';
import { ToastOutletComponent, ToastService } from '../toast';
import { GalleryComponent, type GalleryItem } from './gallery.component';

/**
 * Since 4.2 the lightbox stands in the browser's top layer, as the dialogs do. With
 * `z-index: 9999` alone it lay inside the dialog it was opened from. jsdom has no
 * popover API, so without the fake the lightbox is the one of 4.1.
 */
@Component({
  imports: [DrawerComponent, GalleryComponent, ModalComponent, ToastOutletComponent],
  template: `
    <lc-gallery class="on-page" [items]="items" />
    <lc-modal [open]="modal()" (openChange)="modal.set($event)" ariaLabel="Site plan"><lc-gallery slot="body" [items]="items" /></lc-modal>
    <lc-drawer [open]="drawer()" (closed)="drawer.set(false)" ariaLabel="All drawings"><lc-gallery [items]="items" /></lc-drawer>
    <lc-modal class="above" [open]="above()" (openChange)="above.set($event)" ariaLabel="Remove?"><p slot="body">Remove the picture?</p></lc-modal>
    @if (outlet()) {
      <lc-toast-outlet />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly items: GalleryItem[] = [
    { src: '/img/1.svg', alt: 'The roof before' },
    { src: '/img/2.svg', alt: 'Waterproofing' },
  ];
  readonly modal = signal(false);
  readonly drawer = signal(false);
  readonly above = signal(false);
  readonly outlet = signal(false);
}

const TABBABLE = 'button, input, [tabindex]';
const q = <T extends HTMLElement>(selector: string) => document.querySelector(selector) as T;

describe('GalleryComponent: the lightbox in the top layer (4.2)', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let layer: FakeTopLayer | undefined;

  const start = () => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        {
          provide: InteractivityChecker,
          useValue: { isFocusable: (e: Element) => e.matches(TABBABLE), isTabbable: (e: Element) => e.matches(TABBABLE), isVisible: () => true },
        },
      ],
    });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  };
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const openPicture = async (inside: string, index = 0) => {
    const tile = document.querySelectorAll<HTMLElement>(`${inside} .gallery__item`)[index];
    tile.click();
    await settle();
    return tile;
  };
  const press = async (key: string, target: EventTarget = document.activeElement ?? document) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    await settle();
  };
  const image = () => q('.gallery__lightbox-image')?.getAttribute('src');
  const names = () => layer?.shown().map(nameOf);

  afterEach(() => {
    fixture?.destroy();
    layer?.restore();
    layer = undefined;
    document.body.style.overflow = '';
  });

  describe('with the popover API', () => {
    beforeEach(() => {
      layer = fakeTopLayer();
      start();
    });

    it('raises it once, in the render that inserts it, and leaves it its role; the next picture raises nothing', async () => {
      expect(layer?.calls).toEqual([]);
      q('.on-page .gallery__item').click();
      fixture.detectChanges();
      expect(layer?.calls).toEqual(['show gallery__lightbox']);
      expect(q('.gallery__lightbox').getAttribute('popover')).toBe('manual');
      expect(q('.gallery__lightbox').getAttribute('role')).toBe('dialog');
      await press('ArrowRight');
      expect(image()).toBe('/img/2.svg');
      expect(layer?.calls).toHaveLength(1);
      await press('Escape');
      expect(names()).toEqual([]);
    });

    it('from a dialog it lies above it; Escape closes the picture, then the dialog, and the focus goes back to the tile', async () => {
      host.modal.set(true);
      await settle();
      const tile = await openPicture('.lc-modal', 1);
      expect(names()).toEqual(['lc-modal-backdrop', 'lc-modal', 'gallery__lightbox']);
      expect(document.activeElement).toBe(q('.gallery__lightbox [aria-label="Close"]'));
      await press('Escape');
      expect(names()).toEqual(['lc-modal-backdrop', 'lc-modal']);
      expect(host.modal()).toBe(true);
      expect(document.activeElement).toBe(tile);
      await press('Escape');
      expect(host.modal()).toBe(false);
    });

    it('from a drawer it lies above it, and Escape leaves the drawer open', async () => {
      host.drawer.set(true);
      await settle();
      const below = names();
      expect(below).toHaveLength(1);
      await openPicture('lc-drawer');
      expect(names()).toEqual([...(below ?? []), 'gallery__lightbox']);
      await press('Escape');
      expect(names()).toEqual(below);
      expect(host.drawer()).toBe(true);
    });

    it('takes Escape before the dialog also when the focus has left it', async () => {
      host.modal.set(true);
      await settle();
      await openPicture('.lc-modal');
      await press('Escape', document.body);
      expect(q('.gallery__lightbox')).toBeNull();
      expect(host.modal()).toBe(true);
    });

    it('a dialog opened above the picture takes the keys, and the picture stays', async () => {
      await openPicture('.on-page');
      host.above.set(true);
      await settle();
      expect(names()).toEqual(['gallery__lightbox', 'lc-modal-backdrop', 'lc-modal']);
      await press('ArrowRight', q('.above .lc-modal'));
      expect(image()).toBe('/img/1.svg');
      await press('Escape', q('.above .lc-modal'));
      expect(host.above()).toBe(false);
      expect(names()).toEqual(['gallery__lightbox']);
      await press('Escape', document.body);
      expect(q('.gallery__lightbox')).toBeNull();
    });

    it('a toast that is there, or comes meanwhile, stays above it', async () => {
      host.outlet.set(true);
      const toasts = TestBed.inject(ToastService);
      toasts.show({ message: 'Note saved.', duration: 0 });
      await settle();
      await openPicture('.on-page');
      expect(names()).toEqual(['gallery__lightbox', 'lc-toast-outlet']);
      toasts.show({ message: 'Uploaded.', duration: 0 });
      await settle();
      expect(names()).toEqual(['gallery__lightbox', 'lc-toast-outlet']);
    });

    it('`data-lc-top-layer="off"` on <html> keeps it on the page', async () => {
      document.documentElement.setAttribute('data-lc-top-layer', 'off');
      await openPicture('.on-page');
      expect(q('.gallery__lightbox')).not.toBeNull();
      expect(document.querySelectorAll('[popover]')).toHaveLength(0);
      expect(layer?.calls).toEqual([]);
    });
  });

  describe('closed by code while a picture is open', () => {
    /** jsdom has no ResizeObserver: the observers that run, and the call the browser makes. */
    const observers = new Map<object, { notify: () => void; targets: Set<Element> }>();
    const original = globalThis.ResizeObserver;
    const resized = async () => {
      for (const { notify, targets } of [...observers.values()]) if (targets.size) notify();
      await settle();
    };

    beforeEach(() => {
      observers.clear();
      globalThis.ResizeObserver = class {
        private readonly targets = new Set<Element>();
        constructor(callback: ResizeObserverCallback) {
          observers.set(this, { targets: this.targets, notify: () => callback([], this as unknown as ResizeObserver) });
        }
        observe(el: Element) {
          this.targets.add(el);
        }
        unobserve(el: Element) {
          this.targets.delete(el);
        }
        disconnect() {
          this.targets.clear();
        }
      } as unknown as typeof ResizeObserver;
      layer = fakeTopLayer();
      start();
    });

    afterEach(() => {
      globalThis.ResizeObserver = original;
    });

    it.each(['modal', 'drawer'] as const)('a %s that opens again shows no picture, and the page has its lock as before', async (kind) => {
      const inside = kind === 'modal' ? '.lc-modal' : 'lc-drawer';
      host[kind].set(true);
      await settle();
      const below = names();
      await openPicture(inside, 1);
      host[kind].set(false);
      await settle();
      // The drawer keeps its content until it has slid out.
      while (q('.gallery__lightbox')) await new Promise((done) => setTimeout(done, 50));
      await resized();
      expect(names()).toEqual([]);
      expect(document.body.style.overflow).toBe('');
      host[kind].set(true);
      await settle();
      expect(q('.gallery__lightbox')).toBeNull();
      expect(names()).toEqual(below);
      expect(document.body.style.overflow).toBe('hidden');
      // The next picture is above the dialog again, and Escape closes one layer at a time.
      await openPicture(inside);
      expect(names()).toEqual([...(below ?? []), 'gallery__lightbox']);
      await press('Escape');
      expect(host[kind]()).toBe(true);
    });

    it('a picture whose size changes stays', async () => {
      await openPicture('.on-page');
      await resized();
      expect(names()).toEqual(['gallery__lightbox']);
      await press('Escape');
      expect(names()).toEqual([]);
    });
  });

  it('without the popover API it has the attributes of 4.1', async () => {
    start();
    await openPicture('.on-page');
    expect(document.querySelectorAll('[popover]')).toHaveLength(0);
    expect(q('.gallery__lightbox').getAttribute('role')).toBe('dialog');
  });

  it('unlocks the page only when it locked it: closing the picture leaves the lock of the dialog', async () => {
    start();
    await openPicture('.on-page');
    expect(document.body.style.overflow).toBe('hidden');
    await press('Escape');
    expect(document.body.style.overflow).toBe('');
    host.modal.set(true);
    await settle();
    await openPicture('.lc-modal');
    await press('Escape');
    expect(document.body.style.overflow).toBe('hidden');
    host.modal.set(false);
    await settle();
    expect(document.body.style.overflow).toBe('');
  });

  it('never carries the attribute in the template', () => {
    expect(readFileSync(resolve(__dirname, 'gallery.component.html'), 'utf8')).not.toMatch(/<[^!][^>]*popover/i);
  });

  it('CSS: takes the box of the browser back, fills the window, and keeps its number for a browser without the top layer', () => {
    const rule = valuesOf('gallery/gallery.component.scss', '.gallery__lightbox', '');
    expect(rule).toMatchObject({
      position: 'fixed', inset: '0', 'z-index': '9999', display: 'flex', width: 'auto', height: 'auto', margin: '0', padding: '0', border: '0', overflow: 'visible', color: 'inherit',
    });
    expect(valuesOf('gallery/gallery.component.scss', '.gallery__lightbox::backdrop', '')).toEqual({ display: 'none' });
  });
});
