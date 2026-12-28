import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  Injector,
  OnDestroy,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import {
  ICON_ARROWS_MAXIMIZE,
  ICON_CHEVRON_LEFT,
  ICON_CHEVRON_RIGHT,
  ICON_DOWNLOAD,
  ICON_MINUS,
  ICON_PLUS,
  ICON_X_MARK,
} from '@lifecorner/angular-ui-kit/icons';
import { NgStyle } from '@angular/common';
import { isSafeImageUrl } from '@lifecorner/angular-ui-kit/internal/url';
import { nameWithText, needsScrollStop, readingKey } from '@lifecorner/angular-ui-kit/internal/a11y';
import { OverlayStackService, TopLayerService } from '@lifecorner/angular-ui-kit/internal/overlay';
import { ZoomControl } from '@lifecorner/angular-ui-kit/internal/zoom';

export type GalleryLayout = 'grid' | 'masonry';
export type GallerySize = 'sm' | 'md' | 'lg';

export interface GalleryItem {
  /** Image source URL */
  src: string;
  /** Thumbnail URL (falls back to src if not provided) */
  thumbnail?: string;
  /** Alt text for accessibility */
  alt?: string;
  /** Optional caption displayed below the image */
  caption?: string;
  /** Optional category for filtering */
  category?: string;
}

const SIZE_COLUMNS: Record<GallerySize, number> = {
  sm: 4,
  md: 3,
  lg: 2,
};

/**
 * Gallery component for displaying image collections with lightbox.
 *
 * Use for a set of images with a lightbox and filters. One responsive image is `lc-picture`.
 *
 * Features:
 * - Grid and masonry layout modes
 * - Responsive column count via size presets (sm, md, lg thumbnails)
 * - Configurable custom column count
 * - Lightbox overlay with navigation (prev/next). It stands in the browser's top
 *   layer (since 4.2), so it covers the whole window also when the gallery is in a
 *   dialog, a drawer or a scrolling box; toasts stay above it. `<html
 *   data-lc-top-layer="off">` keeps it on the page (`z-index` 9999, as up to 4.1)
 * - Keyboard navigation (Arrow keys, Escape); focus is trapped inside the
 *   lightbox and returned to the originating thumbnail on close: the clicked or
 *   tapped thumbnail, also in WebKit, where a tap doesn't focus it, so the
 *   gallery needs no `returnFocusTo` (since 3.35)
 * - Optional captions and category filtering
 * - Lazy loading with placeholder shimmer
 * - Zoom control in lightbox; a zoomed-in image is a named tab stop that the
 *   arrow keys scroll (since 3.64), so there they don't change the image
 * - Download button in lightbox
 * - Dark/light theme support
 *
 * @example
 * ```html
 * <lc-gallery
 *   [items]="images"
 *   layout="grid"
 *   size="md"
 *   [showCaptions]="true" />
 * ```
 */
@Component({
  selector: 'lc-gallery',
  standalone: true,
  imports: [IconComponent, NgStyle, CdkTrapFocus],
  viewProviders: [
    ɵprovideKitIcons([
      ICON_PLUS,
      ICON_MINUS,
      ICON_X_MARK,
      ICON_CHEVRON_LEFT,
      ICON_CHEVRON_RIGHT,
      ICON_ARROWS_MAXIMIZE,
      ICON_DOWNLOAD,
    ]),
  ],
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"gallery"',
  },
})
export class GalleryComponent implements OnDestroy {
  private static nextId = 0;

  /** Array of gallery items to display */
  readonly items = input.required<GalleryItem[]>();

  /**
   * `grid` (tiles of one `aspectRatio`) or `masonry` (columns, each image at its own height)
   * @default 'grid'
   */
  readonly layout = input<GalleryLayout>('grid');

  /**
   * Thumbnail size preset — controls column count (sm=4col, md=3col, lg=2col)
   * @default 'md'
   */
  readonly size = input<GallerySize>('md');

  /**
   * Custom column count (overrides size preset)
   * @default null
   */
  readonly columns = input<number | null>(null);

  /**
   * Whether to show captions below thumbnails. A shown caption is part of the
   * item's accessible name: `alt` (or `imageFallbackLabel` and its number),
   * then the caption (WCAG 2.5.3 Label in Name).
   * @default false
   */
  readonly showCaptions = input(false);

  /**
   * Whether clicking a thumbnail opens the lightbox
   * @default true
   */
  readonly enableLightbox = input(true);

  /**
   * Gap between items in pixels
   * @default 8
   */
  readonly gap = input(8);

  /**
   * Aspect ratio for grid items (ignored in masonry mode)
   * @default '1 / 1'
   */
  readonly aspectRatio = input('1 / 1');

  /**
   * Show at most this many tiles; the last one shows the count of the rest ("+12")
   * and opens the lightbox, where all items stay reachable. `null` shows every item.
   * @default null
   */
  readonly maxItems = input<number | null>(null);

  /**
   * Label of the "all" category filter (shown when the items span more than one category).
   * @default 'All'
   */
  readonly filterAllLabel = input('All');

  /**
   * Accessible name of the lightbox dialog, and of a zoomed-in image without `alt`.
   * @default 'Image lightbox'
   */
  readonly lightboxAriaLabel = input('Image lightbox');

  /**
   * Accessible name of the lightbox zoom-out button.
   * @default 'Zoom out'
   */
  readonly zoomOutAriaLabel = input('Zoom out');

  /**
   * Accessible name of the lightbox zoom-in button.
   * @default 'Zoom in'
   */
  readonly zoomInAriaLabel = input('Zoom in');

  /**
   * Accessible name of the lightbox reset-zoom button.
   * @default 'Reset zoom'
   */
  readonly resetZoomAriaLabel = input('Reset zoom');

  /**
   * Accessible name of the lightbox download button.
   * @default 'Download'
   */
  readonly downloadAriaLabel = input('Download');

  /**
   * Accessible name of the lightbox close button.
   * @default 'Close'
   */
  readonly closeAriaLabel = input('Close');

  /**
   * Accessible name of the previous-image button.
   * @default 'Previous image'
   */
  readonly previousAriaLabel = input('Previous image');

  /**
   * Accessible name of the next-image button.
   * @default 'Next image'
   */
  readonly nextAriaLabel = input('Next image');

  /**
   * Accessible name of a thumbnail without `alt`, followed by its number. A
   * shown caption follows (`Bild 3, Sonnenuntergang am See`).
   * @default 'Image'
   */
  readonly imageFallbackLabel = input('Image');

  /** Emitted when lightbox opens with item index */
  readonly lightboxOpen = output<number>();

  /** Emitted when lightbox closes */
  readonly lightboxClose = output<void>();

  // ── Internal state ───────────────────────────────────────────────────

  private readonly injector = inject(Injector);
  private readonly overlayStack = inject(OverlayStackService);
  private readonly topLayer = inject(TopLayerService);
  /** Identifies this lightbox in the overlay stack. */
  private readonly layerId = `lc-gallery-${++GalleryComponent.nextId}`;
  /** Whether the lightbox locked the page scroll: not when the dialog below it had done so. */
  private lockedScroll = false;
  private readonly lightbox = viewChild<ElementRef<HTMLElement>>('lightbox');
  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');
  private readonly lightboxContent = viewChild<ElementRef<HTMLElement>>('lightboxContent');
  private readonly lightboxCaption = viewChild<ElementRef<HTMLElement>>('lightboxCaption');
  /** Element that opened the lightbox — focus returns there on close. */
  private triggerElement: HTMLElement | null = null;

  protected lightboxIndex = signal<number | null>(null);
  protected readonly zoomControl = new ZoomControl();
  protected readonly lightboxZoom = this.zoomControl.level;
  protected loadedImages = signal<Set<number>>(new Set());
  protected activeFilter = signal<string | null>(null);

  // ── Computed ─────────────────────────────────────────────────────────

  protected gridColumns = computed(() => {
    return this.columns() ?? SIZE_COLUMNS[this.size()];
  });

  protected gridStyle = computed(() => {
    const cols = this.gridColumns();
    const g = this.gap();
    if (this.layout() === 'masonry') {
      return {
        'column-count': `${cols}`,
        'column-gap': `${g}px`,
      };
    }
    return {
      'display': 'grid',
      'grid-template-columns': `repeat(${cols}, 1fr)`,
      'gap': `${g}px`,
    };
  });

  protected itemStyle = computed(() => {
    if (this.layout() === 'masonry') return {};
    return { 'aspect-ratio': this.aspectRatio() };
  });

  protected categories = computed<string[]>(() => {
    const cats = new Set<string>();
    for (const item of this.items()) {
      if (item.category) cats.add(item.category);
    }
    return Array.from(cats).sort();
  });

  /** The tiles on the page: the filtered items, cut at `maxItems`. */
  protected shownItems = computed(() => {
    const items = this.filteredItems();
    const max = this.maxItems();
    return max !== null && max > 0 && items.length > max ? items.slice(0, max) : items;
  });

  /** Items behind the last tile, when `maxItems` cuts the list. */
  protected hiddenCount = computed(() => this.filteredItems().length - this.shownItems().length);

  protected filteredItems = computed(() => {
    const filter = this.activeFilter();
    if (!filter) return this.items();
    return this.items().filter(item => item.category === filter);
  });

  protected showFilters = computed(() => this.categories().length > 1);

  protected lightboxItem = computed<GalleryItem | null>(() => {
    const idx = this.lightboxIndex();
    if (idx === null) return null;
    const items = this.filteredItems();
    return items[idx] ?? null;
  });

  protected lightboxCounter = computed(() => {
    const idx = this.lightboxIndex();
    if (idx === null) return '';
    return `${idx + 1} / ${this.filteredItems().length}`;
  });

  /** A zoomed-in image scrolls, so its box is a named tab stop (WCAG 2.1.1). */
  protected lightboxScrolls = computed(() => this.lightboxZoom() > 100);

  /** Whether a long caption at large text scrolls: then it is a named tab stop too. */
  protected captionScrolls = signal(false);

  /** The region's name: the image's `alt`, then the lightbox's own name. */
  protected lightboxRegionName = computed(() => this.lightboxItem()?.alt || this.lightboxAriaLabel());

  protected canGoPrev = computed(() => {
    const idx = this.lightboxIndex();
    return idx !== null && idx > 0;
  });

  protected canGoNext = computed(() => {
    const idx = this.lightboxIndex();
    return idx !== null && idx < this.filteredItems().length - 1;
  });

  // ── Lifecycle ────────────────────────────────────────────────────────

  constructor() {
    // In the render that puts the lightbox into the document, before the focus goes in.
    afterRenderEffect({
      write: (onCleanup) => {
        const lightbox = this.lightbox()?.nativeElement;
        if (!lightbox) return;
        onCleanup(this.topLayer.raise(lightbox));
        // A dialog that code closes takes its projected gallery out of the document and keeps it
        // alive: the picture ends there, or the dialog would open with it the next time.
        if (typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(() => {
          if (!lightbox.isConnected) this.closeLightbox(false);
        });
        observer.observe(lightbox);
        onCleanup(() => observer.disconnect());
      },
    });
    afterRenderEffect({
      read: (onCleanup) => {
        this.lightboxItem();
        const caption = this.lightboxCaption()?.nativeElement;
        if (!caption) return;
        const measure = () => this.captionScrolls.set(needsScrollStop(caption));
        measure();
        if (typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(measure);
        observer.observe(caption);
        onCleanup(() => observer.disconnect());
      },
    });
  }

  ngOnDestroy(): void {
    // No focus restore here: the injector is going away with the view.
    this.closeLightbox(false);
  }

  // ── Actions ──────────────────────────────────────────────────────────

  /**
   * Opens the lightbox for `index`. Like a native button, Space activates on
   * *keyup* (keydown only prevents the page scroll): activating on keydown
   * would move focus to the Close button before the key is released, and the
   * Space keyup would then immediately click Close.
   */
  protected openLightbox(index: number, event?: Event): void {
    if (!this.enableLightbox()) return;
    if (event instanceof KeyboardEvent) event.preventDefault();
    this.triggerElement =
      (event?.currentTarget as HTMLElement | null) ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    this.lightboxIndex.set(index);
    this.zoomControl.reset();
    this.lightboxOpen.emit(index);
    this.overlayStack.push(this.layerId);
    if (document.body.style.overflow !== 'hidden') {
      document.body.style.overflow = 'hidden';
      this.lockedScroll = true;
    }
    // The dialog is `@if`-rendered — move focus in once it exists.
    afterNextRender(() => this.closeBtn()?.nativeElement.focus(), { injector: this.injector });
  }

  protected closeLightbox(restoreFocus = true): void {
    if (this.lightboxIndex() === null) return;
    this.lightboxIndex.set(null);
    this.zoomControl.reset();
    this.lightboxClose.emit();
    this.overlayStack.remove(this.layerId);
    if (this.lockedScroll) {
      document.body.style.overflow = '';
      this.lockedScroll = false;
    }
    const trigger = this.triggerElement;
    this.triggerElement = null;
    if (restoreFocus && trigger?.isConnected) {
      afterNextRender(() => trigger.focus(), { injector: this.injector });
    }
  }

  protected goToPrev(): void {
    const idx = this.lightboxIndex();
    if (idx !== null && idx > 0) this.showInLightbox(idx - 1);
  }

  protected goToNext(): void {
    const idx = this.lightboxIndex();
    if (idx !== null && idx < this.filteredItems().length - 1) this.showInLightbox(idx + 1);
  }

  private showInLightbox(index: number): void {
    const caption = this.lightboxCaption()?.nativeElement;
    if (caption) {
      // The next image may have no caption that scrolls, and the focus would leave the lightbox.
      if (document.activeElement === caption) this.lightbox()?.nativeElement.focus();
      caption.scrollTop = 0;
    }
    // At the first and the last picture the button that led there goes, and the focus with it.
    const nav = document.activeElement?.classList;
    if ((index === 0 && nav?.contains('gallery__lightbox-nav--prev')) || (index === this.filteredItems().length - 1 && nav?.contains('gallery__lightbox-nav--next'))) {
      this.lightbox()?.nativeElement.focus();
    }
    this.lightboxIndex.set(index);
    this.zoomControl.reset();
  }

  protected downloadCurrent(): void {
    const item = this.lightboxItem();
    // A programmatic click on a caller-supplied URL: only image-safe schemes.
    if (!item || !isSafeImageUrl(item.src)) return;
    const a = document.createElement('a');
    a.href = item.src;
    a.download = item.alt || 'image';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  protected setFilter(category: string | null): void {
    this.activeFilter.set(category);
  }

  protected onImageLoad(index: number): void {
    this.loadedImages.update(set => {
      const next = new Set(set);
      next.add(index);
      return next;
    });
  }

  protected isLoaded(index: number): boolean {
    return this.loadedImages().has(index);
  }

  protected getThumbnail(item: GalleryItem): string {
    return item.thumbnail || item.src;
  }

  /**
   * Name of a thumbnail (WCAG 2.5.3 Label in Name): `alt` (or
   * `imageFallbackLabel` and its number), then the shown caption unless one
   * contains the other.
   */
  protected itemAriaLabel(item: GalleryItem, index: number): string {
    const label = item.alt || `${this.imageFallbackLabel()} ${index + 1}`;
    return nameWithText(label, this.showCaptions() ? (item.caption ?? '') : '');
  }

  protected trackByIndex(index: number): number {
    return index;
  }

  /**
   * Keyboard handling while the lightbox is open. Bound on the lightbox itself
   * (focus is trapped inside it) and, as a fallback, on `document`. A handled
   * Escape stops propagating so an enclosing modal/drawer doesn't close too; with
   * a dialog opened above the lightbox, the keys belong to that dialog.
   * On a focused, zoomed-in image the arrow keys scroll it sideways instead of
   * changing the image, or its sides were out of reach for the keyboard.
   */
  @HostListener('document:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (this.lightboxIndex() === null) return;
    if (event.currentTarget === document && !this.overlayStack.isTop(this.layerId)) return;
    const onImage = this.lightboxScrolls() && event.target === this.lightboxContent()?.nativeElement;
    if (onImage && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) return;
    switch (readingKey(event, this.lightboxContent()?.nativeElement)) {
      case 'Escape':
        if (!this.overlayStack.claim(this.layerId, event)) return;
        event.stopPropagation();
        this.closeLightbox();
        break;
      case 'ArrowLeft':
        event.stopPropagation();
        this.goToPrev();
        break;
      case 'ArrowRight':
        event.stopPropagation();
        this.goToNext();
        break;
    }
  }
}
