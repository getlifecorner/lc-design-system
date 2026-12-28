import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { valuesOf } from '../../testing/css-rules';
import { GalleryComponent, type GalleryItem } from './gallery.component';

const SHEET = 'gallery/gallery.component.scss';
const ENLARGED = /--_lc-text-enlarged: 1px/;
const at100 = (part: string) => valuesOf(SHEET, `.gallery__lightbox${part}`);
const enlarged = (part: string) => valuesOf(SHEET, `.gallery__lightbox${part}`, ENLARGED);

/**
 * Since 4.2, WCAG 1.4.4. At 320 px with 200 % text three of the five buttons (among them the
 * close button) stood outside the window, and a long caption lay over 103 px of the picture.
 */
describe('GalleryComponent: the lightbox at large text (4.2)', () => {
  describe('the toolbar', () => {
    it('wraps, and its buttons and paddings stop at their size at 100 %', () => {
      expect(at100('-toolbar')).toMatchObject({ 'flex-wrap': 'wrap', gap: '4px', padding: 'min(0.75rem, 12px) min(1rem, 16px)' });
      expect(at100('-actions')).toMatchObject({ 'flex-wrap': 'wrap', gap: '4px', 'justify-content': 'flex-end', 'margin-inline-start': 'auto' });
      expect(at100('-counter')).toMatchObject({ flex: 'none', 'white-space': 'nowrap' });
    });

    it('gives a button at most 44 px, a full touch target', () => {
      expect(at100('-btn')).toMatchObject({ width: 'min(2.25rem, 44px)', height: 'min(2.25rem, 44px)' });
    });
  });

  it('keeps the arrows at 48 px, so they cover no third of a phone', () => {
    expect(at100('-nav')).toMatchObject({ width: 'min(3rem, 48px)', height: 'min(3rem, 48px)' });
    expect(at100('-nav--prev')).toEqual({ 'inset-inline-start': 'min(1rem, 16px)' });
    expect(at100('-nav--next')).toEqual({ 'inset-inline-end': 'min(1rem, 16px)' });
  });

  it('breaks a long word of the caption instead of cutting it', () => {
    expect(at100('-caption')).toMatchObject({ 'overflow-wrap': 'anywhere', hyphens: 'auto', padding: 'min(1rem, 16px)' });
  });

  it('draws the ring of a scrolling caption inside its box, which touches the edges of the window', () => {
    expect(at100('-caption:focus-visible')).toEqual({ outline: '2px solid var(--lc-on-dark)', 'outline-offset': '-4px' });
    expect(valuesOf(SHEET, '.gallery__lightbox-caption:focus-visible', /forced-colors: active/)).toEqual({ 'outline-color': 'Highlight' });
  });

  describe('only at large text', () => {
    it('gives toolbar, picture and caption a row each', () => {
      expect(enlarged('')).toMatchObject({ display: 'grid', 'grid-template': '"bar" auto "picture" minmax(0, 1fr) "text" auto/minmax(0, 1fr)' });
      expect(enlarged('-toolbar')).toEqual({ position: 'relative', 'grid-area': 'bar' });
      expect(enlarged('-nav')).toEqual({ 'grid-area': 'picture' });
      expect(enlarged('-caption')).toMatchObject({ position: 'relative', 'grid-area': 'text', 'max-height': '40vh', 'overflow-y': 'auto' });
    });

    it('fits the whole picture into its row, also an upright one', () => {
      expect(enlarged('-stage')).toMatchObject({ display: 'grid', 'grid-area': 'picture', 'container-type': 'size', 'pointer-events': 'none' });
      expect(enlarged('-content')).toMatchObject({ 'max-height': 'min(80vh, 100%)', 'pointer-events': 'auto' });
      expect(enlarged('-image')).toEqual({ 'max-height': 'min(80vh, 100cqh)' });
    });

    it('changes nothing at 100 %: the parts lie over the window as before', () => {
      expect(at100('')).toMatchObject({ display: 'flex', 'align-items': 'center', 'justify-content': 'center' });
      expect(at100('-toolbar')).toMatchObject({ position: 'absolute', top: '0' });
      expect(at100('-stage')).toEqual({ display: 'contents' });
      expect(at100('-image')).toMatchObject({ 'max-width': '90vw', 'max-height': '80vh' });
      expect(at100('-caption')).toMatchObject({ position: 'absolute', bottom: '0' });
      expect(at100('-caption')).not.toHaveProperty('max-height');
    });
  });
});

@Component({
  imports: [GalleryComponent],
  template: `<lc-gallery [items]="items" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly items: GalleryItem[] = [
    { src: '/img/1.svg', alt: 'The roof before', caption: 'Long: every step from the old gravel to the waterproof layer' },
    { src: '/img/2.svg', alt: 'Waterproofing', caption: 'Short' },
    { src: '/img/3.svg', alt: 'Raised beds' },
  ];
}

/** At large text a caption takes at most 40 % of the window's height; a longer one scrolls (WCAG 2.1.1). */
describe('GalleryComponent: a caption that scrolls (4.2)', () => {
  const height = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollHeight') as PropertyDescriptor;
  const original = globalThis.ResizeObserver;
  let fixture: ComponentFixture<Host>;
  let scrolls: boolean;
  let resized: (() => void)[];

  const caption = () => document.querySelector('.gallery__lightbox-caption') as HTMLElement;
  const stop = () => ['tabindex', 'role', 'aria-label'].map((name) => caption().getAttribute(name));
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const press = async (key: string) => {
    (document.activeElement ?? document).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    await settle();
  };

  beforeEach(async () => {
    scrolls = true;
    resized = [];
    // jsdom has no layout: the long caption is 300 px high in a box of 0 px.
    Object.defineProperty(Element.prototype, 'scrollHeight', {
      configurable: true,
      get(this: Element) {
        return scrolls && this.matches('.gallery__lightbox-caption') && this.textContent?.startsWith('Long') ? 300 : 0;
      },
    });
    globalThis.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        resized.push(() => callback([], this as unknown as ResizeObserver));
      }
      observe = () => undefined;
      unobserve = () => undefined;
      disconnect = () => undefined;
    } as unknown as typeof ResizeObserver;
    TestBed.configureTestingModule({ imports: [Host], providers: [provideHttpClient(withXhr()), provideHttpClientTesting()] });
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    document.querySelector<HTMLElement>('.gallery__item')?.click();
    await settle();
  });

  afterEach(() => {
    fixture.destroy();
    globalThis.ResizeObserver = original;
    Object.defineProperty(Element.prototype, 'scrollHeight', height);
  });

  it('is a tab stop with the name of the picture', () => {
    expect(stop()).toEqual(['0', 'group', 'The roof before']);
  });

  it('is none once it fits, for example in a turned phone', async () => {
    scrolls = false;
    resized.forEach((callback) => callback());
    await settle();
    expect(stop()).toEqual([null, null, null]);
  });

  it('starts the next caption at its first line', async () => {
    caption().scrollTop = 80;
    await press('ArrowRight');
    expect(caption().scrollTop).toBe(0);
  });

  it('is none for a short caption', async () => {
    await press('ArrowRight');
    expect(caption().textContent).toBe('Short');
    expect(stop()).toEqual([null, null, null]);
  });

  it('leaves the focus in the lightbox when the next picture has no such caption', async () => {
    caption().focus();
    expect(document.activeElement).toBe(caption());
    await press('ArrowRight');
    expect(document.activeElement).toBe(document.querySelector('.gallery__lightbox'));
    await press('ArrowRight');
    expect(caption()).toBeNull();
    await press('Escape');
    expect(document.querySelector('.gallery__lightbox')).toBeNull();
  });
});
