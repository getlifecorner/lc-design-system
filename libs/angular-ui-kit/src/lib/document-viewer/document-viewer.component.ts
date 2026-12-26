import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { injectLang, percentText } from '@lifecorner/angular-ui-kit/internal/a11y';
import {
  ICON_ARROWS_MAXIMIZE,
  ICON_ARROWS_MINIMIZE,
  ICON_CODE,
  ICON_DOWNLOAD,
  ICON_EXCLAMATION_TRIANGLE,
  ICON_FILE,
  ICON_FILE_TEXT,
  ICON_MINUS,
  ICON_PHOTO,
  ICON_PLUS,
} from '@lifecorner/angular-ui-kit/icons';
import { SpinnerComponent } from '@lifecorner/angular-ui-kit/spinner';
import { CodeBlockComponent, CodeBlockLanguage } from '@lifecorner/angular-ui-kit/code-block';
import { MarkdownComponent } from '@lifecorner/angular-ui-kit/markdown';
import { isSafeResourceUrl } from '@lifecorner/angular-ui-kit/internal/url';
import { injectFrame } from '@lifecorner/angular-ui-kit/internal/surface';

export type DocumentType = 'pdf' | 'markdown' | 'image' | 'text' | 'code' | 'auto';

const EXTENSION_TYPE_MAP: Record<string, DocumentType> = {
  pdf: 'pdf',
  md: 'markdown',
  markdown: 'markdown',
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  gif: 'image',
  webp: 'image',
  svg: 'image',
  bmp: 'image',
  ts: 'code',
  js: 'code',
  tsx: 'code',
  jsx: 'code',
  py: 'code',
  java: 'code',
  html: 'code',
  css: 'code',
  scss: 'code',
  json: 'code',
  sh: 'code',
  bash: 'code',
  txt: 'text',
  log: 'text',
  csv: 'text',
};

const EXTENSION_LANGUAGE_MAP: Record<string, CodeBlockLanguage> = {
  ts: 'typescript',
  tsx: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  py: 'python',
  java: 'java',
  html: 'html',
  css: 'css',
  scss: 'scss',
  json: 'json',
  sh: 'bash',
  bash: 'bash',
};

/** The languages as their names are written. */
const LANGUAGE_NAMES: Readonly<Record<CodeBlockLanguage, string>> = {
  typescript: 'TypeScript', javascript: 'JavaScript', html: 'HTML', css: 'CSS', scss: 'SCSS', json: 'JSON', bash: 'Bash', python: 'Python', java: 'Java', text: 'Text',
};

const TYPE_ICONS: Record<string, string> = {
  pdf: 'document-text',
  markdown: 'document-text',
  image: 'photo',
  text: 'document',
  code: 'code',
  unknown: 'document',
};

/**
 * Document viewer component for previewing various file types.
 *
 * Use for a file the reader opens or downloads, with type detection and a toolbar; source shown in the page is `lc-code-block`.
 *
 * Features:
 * - Auto-detects file type from URL extension or explicit type input
 * - PDF rendering via browser-native iframe viewer
 * - Markdown rendered through `lc-markdown` (escaped and sanitised — a fetched
 *   `.md` file cannot inject markup)
 * - Image display with zoom controls (25% – 500%)
 * - Code display using the built-in code block component
 * - Plain text display
 * - Toolbar with filename, type badge, zoom, download, and fullscreen
 * - Loading and error states
 * - Dark/light theme support
 * - Keyboard: a Markdown or text document is a named tab stop that the arrow keys
 *   scroll, an image one while it is zoomed in (since 3.64); code and PDF bring
 *   their own
 *
 * `src` is only ever embedded (iframe) or downloaded when it is a http(s),
 * blob: or relative URL — or a `data:application/pdf` — so a `javascript:` URL
 * handed in as a document can neither run in the frame nor be "downloaded".
 *
 * @example
 * ```html
 * <lc-document-viewer src="https://example.com/report.pdf" />
 * <lc-document-viewer [content]="markdownString" type="markdown" filename="README.md" />
 * <lc-document-viewer src="/assets/diagram.png" />
 * ```
 */
@Component({
  selector: 'lc-document-viewer',
  standalone: true,
  imports: [IconComponent, SpinnerComponent, CodeBlockComponent, MarkdownComponent],
  viewProviders: [
    ɵprovideKitIcons([
      ICON_PLUS,
      ICON_MINUS,
      ICON_EXCLAMATION_TRIANGLE,
      ICON_FILE,
      ICON_FILE_TEXT,
      ICON_ARROWS_MAXIMIZE,
      ICON_ARROWS_MINIMIZE,
      ICON_PHOTO,
      ICON_CODE,
      ICON_DOWNLOAD,
    ]),
  ],
  templateUrl: './document-viewer.component.html',
  styleUrls: ['./document-viewer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': '"doc-viewer"',
    '[style.height]': 'height()',
    '[class.lc-frameless]': '!frame.on()',
    '[class.lc-on-card]': 'frame.onCard()',
  },
})
export class DocumentViewerComponent implements OnDestroy {
  /**
   * The viewer as a card (since 4.0): hairline and card corners. Not set, it has the
   * frame on the page and none in an `lc-card`, `lc-drawer`, `lc-modal` or
   * `lc-popover`; directly in the body it uses the whole width there.
   * @default true on the page, false on a card
   */
  readonly framed = input<boolean | undefined>(undefined);

  protected readonly frame = injectFrame(this.framed);

  /**
   * URL of the document to display (for PDF, images, or remote files)
   * @default ''
   */
  readonly src = input<string>('');

  /**
   * Direct content string (for markdown, text, or code — takes precedence over src for content-based types)
   * @default ''
   */
  readonly content = input<string>('');

  /**
   * File type — set to 'auto' to detect from URL extension
   * @default 'auto'
   */
  readonly type = input<DocumentType>('auto');

  /**
   * Display name shown in the toolbar
   * @default ''
   */
  readonly filename = input<string>('');

  /**
   * Code language for syntax highlighting (when type is 'code')
   * @default 'text'
   */
  readonly language = input<CodeBlockLanguage>('text');

  /**
   * Whether to display the toolbar
   * @default true
   */
  readonly showToolbar = input(true);

  /**
   * Whether to show the download button in the toolbar
   * @default true
   */
  readonly showDownload = input(true);

  /**
   * Height of the viewer container
   * @default '500px'
   */
  readonly height = input('500px');

  /**
   * Accessible name of the scrollable document (`role="region"`, since 3.64).
   * Unset or empty: the file name shown in the toolbar. Use a short, localised
   * name that is unique on the page.
   * @default undefined
   */
  readonly regionLabel = input<string | undefined>(undefined);

  /**
   * Accessible name of the zoom-out button.
   * @default 'Zoom out'
   */
  readonly zoomOutAriaLabel = input('Zoom out');

  /**
   * Accessible name of the zoom-in button.
   * @default 'Zoom in'
   */
  readonly zoomInAriaLabel = input('Zoom in');

  /**
   * Accessible name of the reset-zoom button.
   * @default 'Reset zoom'
   */
  readonly resetZoomAriaLabel = input('Reset zoom');

  /**
   * Accessible name of the toolbar download button.
   * @default 'Download'
   */
  readonly downloadAriaLabel = input('Download');

  /**
   * Accessible name of the fullscreen button.
   * @default 'Fullscreen'
   */
  readonly fullscreenAriaLabel = input('Fullscreen');

  /**
   * Accessible name of the fullscreen button while in fullscreen.
   * @default 'Exit fullscreen'
   */
  readonly exitFullscreenAriaLabel = input('Exit fullscreen');

  /**
   * Shown while the document loads.
   * @default 'Loading document…'
   */
  readonly loadingLabel = input('Loading document…');

  /**
   * Title shown for file types without a preview.
   * @default 'Preview not available'
   */
  readonly previewUnavailableTitle = input('Preview not available');

  /**
   * Message shown for file types without a preview.
   * @default 'This file type cannot be previewed.'
   */
  readonly previewUnavailableMessage = input('This file type cannot be previewed.');

  /**
   * Label of the download button shown instead of a preview.
   * @default 'Download file'
   */
  readonly downloadFileLabel = input('Download file');

  /**
   * Toolbar name when neither `filename` nor a file name in `src` is available.
   * @default 'Document'
   */
  readonly untitledLabel = input('Document');

  /**
   * Type badge for Markdown documents.
   * @default 'Markdown'
   */
  readonly markdownTypeLabel = input('Markdown');

  /**
   * Type badge for images.
   * @default 'Image'
   */
  readonly imageTypeLabel = input('Image');

  /**
   * Type badge for plain text.
   * @default 'Text'
   */
  readonly textTypeLabel = input('Text');

  /**
   * Type badge for other files.
   * @default 'File'
   */
  readonly fileTypeLabel = input('File');

  /**
   * Prefix of the error shown when fetching the document fails.
   * @default 'Failed to load document:'
   */
  readonly loadErrorLabel = input('Failed to load document:');

  /**
   * Shown when there is neither a `src` nor `content` (since 4.0).
   * @default 'No source or content provided'
   */
  readonly noSourceLabel = input('No source or content provided');

  /**
   * Shown when an image can't be loaded (since 4.0).
   * @default 'Failed to load image'
   */
  readonly imageErrorLabel = input('Failed to load image');

  /**
   * Error shown when `src` is not an allowed URL (e.g. `javascript:`).
   * @default 'This document URL cannot be displayed'
   */
  readonly blockedUrlMessage = input('This document URL cannot be displayed');

  // ── Internal state ───────────────────────────────────────────────────────

  protected loading = signal(true);
  protected error = signal<string | null>(null);
  protected fetchedContent = signal<string>('');
  protected zoom = signal(100);
  private readonly lang = injectLang();
  protected readonly zoomText = computed(() => percentText(this.zoom(), this.lang()));
  protected isFullscreen = signal(false);

  private readonly sanitizer = inject(DomSanitizer);
  private readonly elementRef = inject(ElementRef);
  private fullscreenHandler: (() => void) | null = null;

  // ── Computed values ──────────────────────────────────────────────────────

  /** Resolved document type from input or URL extension */
  protected resolvedType = computed<DocumentType | 'unknown'>(() => {
    const t = this.type();
    if (t !== 'auto') return t;
    const ext = this.extractExtension(this.src());
    return ext && EXTENSION_TYPE_MAP[ext] ? EXTENSION_TYPE_MAP[ext] : 'unknown';
  });

  /** Display name for the toolbar */
  protected displayName = computed(() => {
    if (this.filename()) return this.filename();
    const src = this.src();
    if (!src) return this.untitledLabel();
    try {
      const url = new URL(src, 'http://localhost');
      const segments = url.pathname.split('/');
      return segments[segments.length - 1] || this.untitledLabel();
    } catch {
      return src.split('/').pop() || this.untitledLabel();
    }
  });

  /** Icon name for the document type */
  protected typeIcon = computed(() => TYPE_ICONS[this.resolvedType()] || TYPE_ICONS['unknown']);

  /** Type label for the toolbar badge */
  protected typeLabel = computed(() => {
    const t = this.resolvedType();
    switch (t) {
      case 'pdf': return 'PDF';
      case 'markdown': return this.markdownTypeLabel();
      case 'image': return this.imageTypeLabel();
      case 'text': return this.textTypeLabel();
      case 'code': return LANGUAGE_NAMES[this.resolvedLanguage()];
      default: return this.fileTypeLabel();
    }
  });

  /** Resolved code language */
  protected resolvedLanguage = computed<CodeBlockLanguage>(() => {
    const lang = this.language();
    if (lang !== 'text') return lang;
    const ext = this.extractExtension(this.src());
    return ext && EXTENSION_LANGUAGE_MAP[ext] ? EXTENSION_LANGUAGE_MAP[ext] : 'text';
  });

  /** Whether `src` may be embedded in a frame or downloaded at all. */
  protected srcEmbeddable = computed(() => isSafeResourceUrl(this.src()));

  /**
   * `src` as the iframe accepts it. Bypassing the resource-URL check is what
   * lets a PDF URL into an iframe at all; it is only done for URLs that passed
   * `isSafeResourceUrl` — anything else resolves to an empty frame.
   */
  protected safeSrc = computed<SafeResourceUrl>(() => {
    const src = this.src();
    return this.sanitizer.bypassSecurityTrustResourceUrl(this.srcEmbeddable() ? src : 'about:blank');
  });

  /** Effective content: direct content input or fetched content */
  protected effectiveContent = computed(() => {
    return this.content() || this.fetchedContent();
  });

  /** The zoom as a factor (1 = 100 %), handed to the image's box as a custom property. */
  protected zoomFactor = computed(() => this.zoom() / 100);

  /** The region's name: `regionLabel`, then the toolbar's file name (`''` falls through). */
  protected regionName = computed(() => this.regionLabel() || this.displayName());

  /**
   * Whether the content area is the named tab stop (WCAG 2.1.1): a loaded
   * Markdown or text document, always, so it holds in prerendered HTML too.
   * `lc-code-block` and the PDF frame bring their own stop.
   */
  protected contentIsRegion = computed(() => {
    const t = this.resolvedType();
    return (t === 'markdown' || t === 'text') && !this.loading() && !this.error();
  });

  /** An image only scrolls while it is zoomed in. */
  protected imageIsRegion = computed(() => this.zoom() > 100);

  /** Whether zoom controls should be shown */
  protected showZoom = computed(() => {
    const t = this.resolvedType();
    return t === 'image';
  });

  // ── Lifecycle ────────────────────────────────────────────────────────────

  constructor() {
    // Load whenever the document changes — not just once. A new `src` starts a
    // fresh load (and cancels the one still in flight, so a slow old response
    // can't overwrite the new document), resets any earlier error, and re-enters
    // the loading state; a `content` string short-circuits all of that.
    effect((onCleanup) => {
      const type = this.resolvedType();
      const src = this.src();
      const content = this.content();
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      onCleanup(() => controller?.abort());
      untracked(() => this.load(type, src, content, controller));
    });
  }

  private load(
    type: DocumentType | 'unknown',
    src: string,
    content: string,
    controller: AbortController | null,
  ): void {
    this.error.set(null);
    this.fetchedContent.set('');

    if (content) {
      this.loading.set(false);
      return;
    }

    if (!src) {
      this.loading.set(false);
      this.error.set(this.noSourceLabel());
      return;
    }

    // PDF and images are embedded directly — no fetch needed. They do have to be
    // embeddable, though: a `javascript:` (or other exotic) URL is refused up
    // front instead of being handed to an iframe.
    if (type === 'pdf' || type === 'image') {
      if (!this.srcEmbeddable()) {
        this.loading.set(false);
        this.error.set(this.blockedUrlMessage());
        return;
      }
      // Not "loading": the frame/img element only exists once loading is off,
      // and it is its own load event that would end the state — a deadlock.
      this.loading.set(false);
      return;
    }

    // Fetch text-based content
    if (type === 'markdown' || type === 'text' || type === 'code') {
      this.loading.set(true);
      this.fetchContent(src, controller);
    } else {
      this.loading.set(false);
    }
  }

  ngOnDestroy(): void {
    if (this.fullscreenHandler) {
      document.removeEventListener('fullscreenchange', this.fullscreenHandler);
    }
  }

  // ── Actions ──────────────────────────────────────────────────────────────

  protected zoomIn(): void {
    this.zoom.update(z => Math.min(z + 25, 500));
  }

  protected zoomOut(): void {
    this.zoom.update(z => Math.max(z - 25, 25));
  }

  protected resetZoom(): void {
    this.zoom.set(100);
  }

  protected download(): void {
    const src = this.src();
    // A download is a click the user never sees the target of — only URLs that
    // could be embedded are worth clicking.
    if (!src || !this.srcEmbeddable()) return;
    const a = document.createElement('a');
    a.href = src;
    a.download = this.displayName();
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  protected toggleFullscreen(): void {
    const el = this.elementRef.nativeElement as HTMLElement;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.();
      this.isFullscreen.set(true);
    } else {
      document.exitFullscreen?.();
      this.isFullscreen.set(false);
    }

    if (!this.fullscreenHandler) {
      this.fullscreenHandler = () => {
        this.isFullscreen.set(!!document.fullscreenElement);
      };
      document.addEventListener('fullscreenchange', this.fullscreenHandler);
    }
  }

  protected onIframeLoad(): void {
    this.loading.set(false);
  }

  protected onImageLoad(): void {
    this.loading.set(false);
  }

  protected onImageError(): void {
    this.loading.set(false);
    this.error.set(this.imageErrorLabel());
  }

  // ── Private helpers ──────────────────────────────────────────────────────

  private extractExtension(url: string): string | null {
    if (!url) return null;
    try {
      const pathname = new URL(url, 'http://localhost').pathname;
      const parts = pathname.split('.');
      return parts.length > 1 ? parts.pop()!.toLowerCase() : null;
    } catch {
      const parts = url.split('.');
      return parts.length > 1 ? parts.pop()!.toLowerCase().split('?')[0] : null;
    }
  }

  private async fetchContent(url: string, controller: AbortController | null): Promise<void> {
    if (typeof fetch !== 'function') {
      this.loading.set(false);
      this.error.set(`${this.loadErrorLabel()} fetch is not available`);
      return;
    }
    try {
      const response = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const text = await response.text();
      // A response for a document that has since been replaced is dropped: the
      // effect that replaced it aborted this controller and started its own load.
      if (controller?.signal.aborted) return;
      this.fetchedContent.set(text);
      this.loading.set(false);
    } catch (err) {
      if (controller?.signal.aborted) return;
      this.loading.set(false);
      this.error.set(`${this.loadErrorLabel()} ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  }
}
