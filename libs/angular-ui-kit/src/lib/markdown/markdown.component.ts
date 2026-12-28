import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  computed,
  signal,
  effect,
  afterRenderEffect,
  untracked,
  inject,
  ElementRef,
  OnDestroy,
  SecurityContext,
  ViewEncapsulation,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { CodeBlockComponent, CodeBlockLanguage } from '@lifecorner/angular-ui-kit/code-block';
import { isSafeImageUrl, isSafeLinkUrl } from '@lifecorner/angular-ui-kit/internal/url';

export interface MarkdownHeading {
  level: number;
  text: string;
  id: string;
}

export interface MarkdownLinkClickEvent {
  href: string;
  event: MouseEvent;
}

export interface MarkdownRendered {
  headings: MarkdownHeading[];
}

export interface MarkdownChangesHighlighted {
  /** Number of changed/added blocks highlighted in the current render. */
  changedBlocks: number;
}

export interface RenderPart {
  type: 'html' | 'code' | 'mermaid';
  index: number;
  safeHtml?: SafeHtml;
  code?: string;
  lang?: CodeBlockLanguage;
}

/**
 * Stand-in for a fenced code block while the rest of the markdown is processed.
 * Bracketed in NUL characters, which the source is stripped of first — so no
 * text a user writes can ever spell a placeholder and be mistaken for a block.
 * (The earlier `<!--CODE_BLOCK_N-->` form was: an escaped literal comment in
 * the text matched it and dereferenced a block that wasn't there.)
 */
const BLOCK_MARK = '\u0000';
const blockPlaceholder = (idx: number): string => `${BLOCK_MARK}LCBLOCK${idx}${BLOCK_MARK}`;
// eslint-disable-next-line no-control-regex -- the NUL bracket is the point: unforgeable
const BLOCK_PLACEHOLDER = /\u0000LCBLOCK(\d+)\u0000/g;

/**
 * Mermaid has one configuration for the whole page, so a drawing sets its colours and is
 * finished before the next one starts, also between two `<lc-markdown>`.
 */
let lastDrawing: Promise<unknown> = Promise.resolve();

/** Instances numbered so their mermaid render ids never collide on one page. */
let markdownInstances = 0;

/**
 * Stand-in for a task id until the lists are built: nested lists are built
 * before step 7 and parked, so the ids are numbered in one pass after step 9,
 * in document order. NUL-bracketed like the block placeholder.
 */
const TASK_ID_MARK = `${BLOCK_MARK}LCTASK${BLOCK_MARK}`;
// eslint-disable-next-line no-control-regex -- the NUL bracket is the point: unforgeable
const TASK_ID_PAIR = /aria-labelledby="\u0000LCTASK\u0000"><\/span><span class="lc-markdown__task-label" id="\u0000LCTASK\u0000"/g;

/** Stand-in for a run of nested lists while steps 7–9 run. */
const listPlaceholder = (idx: number): string => `${BLOCK_MARK}LCLIST${idx}${BLOCK_MARK}`;
// eslint-disable-next-line no-control-regex -- the NUL bracket is the point: unforgeable
const LIST_PLACEHOLDER = /\u0000LCLIST(\d+)\u0000/g;

/** A list line: indent, marker (`-`, `*` or `1.`), text. */
const LIST_LINE = /^([ \t]*)([-*]|\d+\.)[ \t]+(.*)$/;
/** The text of a task item after its `-`/`*` marker. */
const TASK_TEXT = /^\[([xX ])\][ \t]+(.*)$/;

/** A task item up to its label; nested lists and `</li>` follow. */
const taskItemOpen = (checked: boolean, label: string): string =>
  '<li class="lc-markdown__task-item">' +
  `<span class="lc-markdown__checkbox${checked ? ' lc-markdown__checkbox--checked' : ''}" role="checkbox" aria-checked="${checked}" aria-disabled="true" aria-labelledby="${TASK_ID_MARK}"></span>` +
  `<span class="lc-markdown__task-label" id="${TASK_ID_MARK}">${label}</span>`;

/**
 * Steps 8 and 9: one run of `<li>` lines as a list. The run keeps the line
 * break behind its last item inside the list (the HTML as before 3.62); when
 * that break began a blank line (`next` is a line break and then text), it is
 * put back after the list, so step 15 still sees the blank line and the text
 * after it becomes a paragraph.
 */
const wrapListRun = (tag: 'ul' | 'ol', run: string, next: string): string =>
  `<${tag}>${run}</${tag}>` + (run.endsWith('\n') && next.length === 2 && next[0] === '\n' && next[1] !== '\n' ? '\n' : '');

interface NestedList {
  tag: 'ul' | 'ol';
  indent: number;
  items: { open: string; lists: NestedList[] }[];
}

/** A task checkbox and its label span as the sanitizer leaves them (id dropped). */
const TASK_LABEL_AFTER_SANITIZER =
  /(aria-labelledby="(lc-md-\d+-task-\d+)"><\/span><span class="lc-markdown__task-label")>/g;

/**
 * Markdown renderer component.
 *
 * Use to render Markdown that is read. Markdown the reader writes is `lc-rich-text-editor`; a conversation with a composer is `lc-chat`.
 *
 * Renders GitHub-Flavored Markdown (GFM) to sanitized HTML with
 * optional syntax highlighting via `<lc-code-block>`.
 *
 * Supports headings (+ anchors), paragraphs, ordered/unordered lists, task lists
 * (`- [ ]` / `- [x]` → accessible checkbox), blockquotes, horizontal rules,
 * images, GFM tables (column alignment + horizontal scroll), bold/italic/
 * strikethrough, inline code, fenced code (incl. `mermaid`), explicit links and
 * autolinks (bare URLs / `www.` / emails, never inside code).
 *
 * Optionally highlights *changed* blocks in place: pass the pre-edit markdown as
 * `previousContent` and set `highlightChanges` — added/edited blocks (diffed at
 * block / list-item level) gain a left accent bar + subtle tint, can auto-fade
 * (`changeHighlightFadeMs`) and scroll into view (`scrollToFirstChange`).
 *
 * @example
 * ```html
 * <lc-markdown [content]="'# Hello World'" />
 * <lc-markdown [src]="'/docs/readme.md'" />
 * <lc-markdown
 *   [content]="current" [previousContent]="prev"
 *   [highlightChanges]="true" [changeHighlightFadeMs]="3000" />
 * ```
 */
@Component({
  selector: 'lc-markdown',
  standalone: true,
  imports: [CodeBlockComponent],
  templateUrl: './markdown.component.html',
  styleUrls: ['./markdown.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class MarkdownComponent implements OnDestroy {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly instanceId = ++markdownInstances;
  private readonly http = inject(HttpClient);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly doc = inject(DOCUMENT);
  private themeWatch?: MutationObserver;
  private systemScheme?: MediaQueryList;
  private readonly onSystemScheme = (): void => {
    void this.renderMermaidParts(this.renderParts());
  };
  private httpSub?: Subscription;
  private fadeTimer?: ReturnType<typeof setTimeout>;
  private scrollTimer?: ReturnType<typeof setTimeout>;
  private mermaidApiPromise?: Promise<any>;
  private mermaidRenderRun = 0;

  /**
   * URL or path to load markdown from
   * @default undefined
   */
  readonly src = input<string>();

  /**
   * Raw markdown string
   * @default undefined
   */
  readonly content = input<string>();

  /**
   * Display variant
   * @default 'default'
   */
  readonly variant = input<'default' | 'compact' | 'chat'>('default');

  /**
   * Target for links
   * @default '_self'
   */
  readonly linkTarget = input<'_self' | '_blank'>('_self');

  /**
   * Whether to sanitize HTML output
   * @default true
   */
  readonly sanitize = input<boolean>(true);

  /**
   * Whether to use code-block for fenced code
   * @default true
   */
  readonly syntaxHighlight = input<boolean>(true);

  /**
   * Whether to show anchor links on headings
   * @default false
   */
  readonly showHeadingAnchors = input<boolean>(false);

  /**
   * Base URL for resolving relative links/images
   * @default undefined
   */
  readonly baseUrl = input<string>();

  // -- Change highlighting --
  /**
   * Enable change highlighting (requires `previousContent` to compute a diff).
   * @default false
   */
  readonly highlightChanges = input<boolean>(false);

  /**
   * The prior Markdown. When it differs from `content`, the changed/added blocks
   * in `content` are highlighted. The caller passes the pre-edit markdown.
   * @default undefined
   */
  readonly previousContent = input<string>();

  /**
   * Auto-fade the highlight after N ms. 0 / undefined ⇒ persist until content changes.
   * @default undefined
   */
  readonly changeHighlightFadeMs = input<number>();

  /**
   * Scroll the first changed block into view when highlights appear.
   * @default false
   */
  readonly scrollToFirstChange = input<boolean>(false);

  /**
   * Screen-reader marker put in front of each highlighted block (`highlightChanges`).
   * @default '(changed)'
   */
  readonly changedMarkerLabel = input('(changed)');

  /**
   * Announced after the count when one block changed: `1 section changed`.
   * @default 'section changed'
   */
  readonly changedSummaryOneLabel = input('section changed');

  /**
   * Announced after the count when several blocks changed: `3 sections changed`.
   * @default 'sections changed'
   */
  readonly changedSummaryManyLabel = input('sections changed');

  /**
   * Shown while a Mermaid diagram renders.
   * @default 'Rendering Mermaid diagram...'
   */
  readonly mermaidLoadingLabel = input('Rendering Mermaid diagram...');

  /**
   * Shown above the source when a Mermaid diagram fails.
   * @default 'Mermaid diagram could not be rendered.'
   */
  readonly mermaidErrorLabel = input('Mermaid diagram could not be rendered.');

  /**
   * Shown above the source when the optional `mermaid` package cannot be loaded.
   * @default 'Mermaid runtime is not available.'
   */
  readonly mermaidUnavailableLabel = input('Mermaid runtime is not available.');

  /**
   * Shown in place of the text when `src` can't be loaded (since 4.0). `{url}` is the address.
   * @default 'Failed to load {url}'
   */
  readonly loadErrorLabel = input('Failed to load {url}');

  /** Emitted when a link is clicked */
  readonly linkClick = output<MarkdownLinkClickEvent>();

  /** Emitted after rendering with heading TOC */
  readonly rendered = output<MarkdownRendered>();

  /** Emitted after a render that produced change highlights. */
  readonly changesHighlighted = output<MarkdownChangesHighlighted>();

  /** Internal resolved markdown source */
  protected resolvedMarkdown = signal<string>('');

  /** Parsed result (computed once from resolvedMarkdown) */
  private parsed = computed(() => {
    const md = this.resolvedMarkdown();
    if (!md) {
      return {
        html: '',
        blocks: [] as { kind: 'code' | 'mermaid'; lang: string; code: string }[],
        headings: [] as MarkdownHeading[],
      };
    }
    return this.parseMarkdown(md);
  });

  /**
   * Rendered HTML after applying change highlights. When highlighting is off (or
   * there is no differing `previousContent`) this returns the parsed HTML
   * unchanged, so the non-highlight path is byte-for-byte identical to before.
   */
  private readonly highlightResult = computed<{ html: string; count: number }>(() => {
    const { html } = this.parsed();
    const prev = this.previousContent();
    if (
      !html ||
      !this.highlightChanges() ||
      prev == null ||
      prev === this.resolvedMarkdown()
    ) {
      return { html, count: 0 };
    }
    return this.applyChangeHighlights(html, prev);
  });

  /** Number of changed/added blocks highlighted in the current render. */
  protected readonly changedCount = computed(() => this.highlightResult().count);

  /** Visually-hidden polite summary announced when highlights appear. */
  protected readonly changeSummary = computed(() => {
    const n = this.changedCount();
    if (n <= 0) return '';
    return `${n} ${n === 1 ? this.changedSummaryOneLabel() : this.changedSummaryManyLabel()}`;
  });

  /** Whether the current highlights have faded out (after `changeHighlightFadeMs`). */
  protected readonly highlightsFaded = signal(false);

  /** Computed render parts (HTML chunks + code blocks interleaved) */
  protected renderParts = computed<RenderPart[]>(() => {
    const html = this.highlightResult().html;
    const { blocks } = this.parsed();
    if (!html) return [];

    if (this.syntaxHighlight() && blocks.length > 0) {
      return this.splitIntoParts(html, blocks);
    }

    // No code blocks — single HTML part
    return [{
      type: 'html',
      index: 0,
      safeHtml: this.sanitizer.bypassSecurityTrustHtml(this.sanitizeHtml(html, { next: 0 })),
    }];
  });

  /**
   * The HTML as it may go into the DOM. With `sanitize` on (the default) that is
   * Angular's HTML sanitizer's output — which drops every `id`, since `id` isn't
   * on its attribute allow-list. The heading ids are put back afterwards: they
   * are what anchors and the `rendered` TOC point at, and each is a `[\w-]` slug
   * this parser produced itself, so re-adding them reopens nothing. The cursor
   * walks the parsed headings in document order across the parts. The task-label
   * ids come back the same way, each from its checkbox's `aria-labelledby` right
   * before it; the source is escaped in step 2, so only the parser can produce
   * that pair.
   */
  private sanitizeHtml(html: string, cursor: { next: number }): string {
    const headings = this.headings();
    if (!this.sanitize()) {
      cursor.next += (html.match(/<h[1-6]\b/g) ?? []).length;
      return html;
    }
    const sanitized = this.sanitizer.sanitize(SecurityContext.HTML, html) || '';
    return sanitized
      .replace(/<h([1-6])(\s[^>]*)?>/g, (tag, level: string, attrs = '') => {
        const heading = headings[cursor.next++];
        if (!heading || /\sid=/.test(attrs)) return tag;
        return `<h${level} id="${heading.id}"${attrs}>`;
      })
      .replace(TASK_LABEL_AFTER_SANITIZER, '$1 id="$2">');
  }

  protected containerClasses = computed(() => {
    let classes = `lc-markdown lc-markdown--${this.variant()}`;
    if (this.highlightsFaded()) classes += ' lc-markdown--faded';
    return classes;
  });

  protected mermaidSvgs = signal<Record<number, SafeHtml>>({});
  protected mermaidErrors = signal<Record<number, string>>({});

  private headings = computed(() => this.parsed().headings);

  constructor() {
    // Load content from src when src changes
    effect(() => {
      const src = this.src();
      if (src) {
        this.loadFromUrl(src);
      }
    });

    // Use raw content when provided
    effect(() => {
      const content = this.content();
      if (content !== undefined) {
        this.resolvedMarkdown.set(content);
      }
    });

    // Emit rendered event whenever a render produced a (possibly empty) TOC
    effect(() => {
      const h = this.headings();
      untracked(() => this.rendered.emit({ headings: h }));
    });

    // Render Mermaid code fences as inline SVG diagrams.
    effect(() => {
      void this.renderMermaidParts(this.renderParts());
    });
    // A theme change redraws the diagrams in the colours of the new theme.
    this.watchTheme();

    // Since 3.61 (WCAG 2.1.1): a table wider than its wrapper scrolls;
    // while it does, the wrapper is a tab stop, so the keyboard can scroll it
    // too. A table that fits keeps the DOM as before (no tabindex).
    afterRenderEffect(() => {
      this.renderParts();
      untracked(() => this.watchTableScroll());
    });

    // React to a render that produced change highlights: emit, schedule fade,
    // and optionally scroll the first changed block into view.
    effect(() => {
      const count = this.highlightResult().count;
      untracked(() => this.onHighlightResult(count));
    });
  }

  ngOnDestroy(): void {
    this.themeWatch?.disconnect();
    this.systemScheme?.removeEventListener?.('change', this.onSystemScheme);
    this.tableScroll?.disconnect();
    this.httpSub?.unsubscribe();
    clearTimeout(this.fadeTimer);
    clearTimeout(this.scrollTimer);
  }

  private tableScroll?: ResizeObserver;

  /**
   * Observes every table wrapper and its table (a table can widen
   * while its wrapper keeps its size, e.g. after a web font swap or an image
   * load); either one re-marks the wrapper. See `markScrollable`.
   */
  private watchTableScroll(): void {
    if (typeof ResizeObserver === 'undefined') return;
    this.tableScroll ??= new ResizeObserver((entries) => {
      const wraps = new Set<Element>();
      for (const entry of entries) {
        const wrap = entry.target.closest('.lc-markdown__table-wrap');
        if (wrap) wraps.add(wrap);
      }
      for (const wrap of wraps) this.markScrollable(wrap);
    });
    this.tableScroll.disconnect();
    const wraps = (this.host.nativeElement as HTMLElement).querySelectorAll('.lc-markdown__table-wrap');
    for (const wrap of Array.from(wraps)) {
      this.tableScroll.observe(wrap);
      const table = wrap.querySelector(':scope > table');
      if (table) this.tableScroll.observe(table);
      this.markScrollable(wrap);
    }
  }

  /** `tabindex="0"` while the wrapper scrolls horizontally, none while its table fits. */
  private markScrollable(wrap: Element): void {
    if (wrap.scrollWidth > wrap.clientWidth + 1) {
      if (wrap.getAttribute('tabindex') !== '0') wrap.setAttribute('tabindex', '0');
    } else if (wrap.hasAttribute('tabindex')) {
      wrap.removeAttribute('tabindex');
    }
  }

  protected onLinkClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const anchor = target.closest('a');
    if (anchor) {
      this.linkClick.emit({ href: anchor.href, event });
    }
  }

  // -- Change highlighting -----------------------------------------------------

  /** Side-effects for a render: emit, (re)arm the fade timer, optional scroll. */
  private onHighlightResult(count: number): void {
    clearTimeout(this.fadeTimer);
    clearTimeout(this.scrollTimer);
    // A fresh render starts un-faded (re-entrant: never reuse stale fade state).
    this.highlightsFaded.set(false);
    if (count <= 0) return;

    this.changesHighlighted.emit({ changedBlocks: count });

    const fadeMs = this.changeHighlightFadeMs();
    if (fadeMs && fadeMs > 0) {
      this.fadeTimer = setTimeout(() => this.highlightsFaded.set(true), fadeMs);
    }
    if (this.scrollToFirstChange()) {
      // Defer until the highlighted HTML has been written to the DOM.
      this.scrollTimer = setTimeout(() => this.scrollToFirstChanged(), 0);
    }
  }

  private scrollToFirstChanged(): void {
    if (typeof document === 'undefined') return;
    const el = this.host.nativeElement.querySelector('.lc-markdown__block--changed');
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /**
   * Wraps the changed/added top-level blocks of `html` with
   * `.lc-markdown__block--changed`. A block is "changed" when its normalized
   * text is not present among the blocks of `prevMarkdown`. Lists are diffed
   * per `<li>` and tables per `<tr>` so a single edited item highlights alone.
   */
  private applyChangeHighlights(
    html: string,
    prevMarkdown: string
  ): { html: string; count: number } {
    if (typeof document === 'undefined') return { html, count: 0 };

    const prevKeys = this.collectBlockKeys(this.parseMarkdown(prevMarkdown).html);
    const root = this.htmlToElement(html);
    if (!root) return { html, count: 0 };

    let count = 0;
    const markIfChanged = (el: Element): void => {
      const key = this.blockTextKey(el.textContent ?? '');
      if (!key || prevKeys.has(key)) return;
      el.classList.add('lc-markdown__block--changed');
      const sr = document.createElement('span');
      sr.className = 'lc-markdown__sr-only';
      sr.textContent = `${this.changedMarkerLabel()} `;
      el.insertBefore(sr, el.firstChild);
      count++;
    };

    this.eachLogicalBlock(root, markIfChanged);
    return { html: root.innerHTML, count };
  }

  /** Normalized text set of the logical blocks within an HTML fragment. */
  private collectBlockKeys(html: string): Set<string> {
    const keys = new Set<string>();
    const root = this.htmlToElement(html);
    if (!root) return keys;
    this.eachLogicalBlock(root, (el) => {
      const key = this.blockTextKey(el.textContent ?? '');
      if (key) keys.add(key);
    });
    return keys;
  }

  /**
   * Visits each diffable block under `root`: top-level elements, but descending
   * into `<ul>`/`<ol>` (per `<li>`) and `<table>` (per `<tr>`).
   */
  private eachLogicalBlock(root: Element, visit: (el: Element) => void): void {
    for (const node of Array.from(root.childNodes)) {
      if (node.nodeType !== 1) continue; // elements only (skips code placeholders)
      const el = node as Element;
      const tag = el.tagName;
      if (tag === 'UL' || tag === 'OL') {
        for (const li of Array.from(el.children)) {
          if (li.tagName === 'LI') visit(li);
        }
      } else if (tag === 'TABLE' || el.querySelector('table')) {
        // Tables (incl. the scroll wrapper div) diff per row.
        for (const tr of Array.from(el.querySelectorAll('tr'))) {
          visit(tr);
        }
      } else {
        visit(el);
      }
    }
  }

  private blockTextKey(text: string): string {
    return text.replace(/\s+/g, ' ').trim().toLowerCase();
  }

  private htmlToElement(html: string): HTMLElement | null {
    if (typeof document === 'undefined') return null;
    const div = document.createElement('div');
    div.innerHTML = html;
    return div;
  }

  private loadFromUrl(url: string): void {
    this.httpSub?.unsubscribe();
    this.httpSub = this.http.get(url, { responseType: 'text' }).subscribe({
      next: (text) => this.resolvedMarkdown.set(text),
      error: () => this.resolvedMarkdown.set(`*${this.loadErrorLabel().replace('{url}', () => url)}*`),
    });
  }

  private splitIntoParts(
    html: string,
    blocks: { kind: 'code' | 'mermaid'; lang: string; code: string }[]
  ): RenderPart[] {
    const parts: RenderPart[] = [];
    const regex = new RegExp(BLOCK_PLACEHOLDER.source, 'g');
    const cursor = { next: 0 };
    let lastIndex = 0;
    let partIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(html)) !== null) {
      const before = html.slice(lastIndex, match.index);
      if (before.trim()) {
        parts.push({
          type: 'html',
          index: partIndex++,
          safeHtml: this.sanitizer.bypassSecurityTrustHtml(this.sanitizeHtml(before, cursor)),
        });
      }
      const block = blocks[parseInt(match[1], 10)];
      lastIndex = match.index + match[0].length;
      // Unforgeable placeholder, so this can only be a bug — but never a crash.
      if (!block) continue;
      if (block.kind === 'mermaid') {
        parts.push({
          type: 'mermaid',
          index: partIndex++,
          code: block.code,
        });
      } else {
        parts.push({
          type: 'code',
          index: partIndex++,
          code: block.code,
          lang: block.lang as CodeBlockLanguage,
        });
      }
    }

    const remaining = html.slice(lastIndex);
    if (remaining.trim()) {
      parts.push({
        type: 'html',
        index: partIndex++,
        safeHtml: this.sanitizer.bypassSecurityTrustHtml(this.sanitizeHtml(remaining, cursor)),
      });
    }

    return parts;
  }

  private parseMarkdown(md: string): {
    html: string;
    blocks: { kind: 'code' | 'mermaid'; lang: string; code: string }[];
    headings: MarkdownHeading[];
  } {
    const blocks: { kind: 'code' | 'mermaid'; lang: string; code: string }[] = [];
    const headings: MarkdownHeading[] = [];
    const baseUrl = this.baseUrl();
    const linkTarget = this.linkTarget();
    const showAnchors = this.showHeadingAnchors();

    // 1. Extract fenced code blocks → placeholders (see BLOCK_MARK: the source
    //    is stripped of the marker character first, so it can't forge one)
    // eslint-disable-next-line no-control-regex -- strip the placeholder marker (see BLOCK_MARK)
    let processed = md.replace(/\u0000/g, '').replace(
      /```(\w*)\n([\s\S]*?)```/g,
      (_match, lang: string, code: string) => {
        const idx = blocks.length;
        const normalizedLang = (lang || 'text').toLowerCase();
        blocks.push({
          kind: normalizedLang === 'mermaid' ? 'mermaid' : 'code',
          lang: normalizedLang,
          code: code.trimEnd(),
        });
        return blockPlaceholder(idx);
      }
    );

    // 2. Escape HTML entities — quotes included, so nothing the parser later
    //    interpolates into an attribute (link/image URLs, alt text) can close it.
    processed = this.escapeHtml(processed);

    // 3. Headings (# to ######)
    processed = processed.replace(
      /^(#{1,6})\s+(.+)$/gm,
      (_match, hashes: string, text: string) => {
        const level = hashes.length;
        const id = text
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-');
        headings.push({ level, text, id });
        // After the text, so the heading starts where the text below it does.
        const anchor = showAnchors
          ? `<a href="#${id}" class="lc-markdown__anchor" aria-hidden="true" tabindex="-1">#</a>`
          : '';
        return `<h${level} id="${id}">${text}${anchor}</h${level}>`;
      }
    );

    // 4. Horizontal rules
    processed = processed.replace(/^---+$/gm, '<hr>');

    // 5. Blockquotes
    processed = processed.replace(
      /^(?:&gt;)\s?(.*)$/gm,
      '<blockquote>$1</blockquote>'
    );
    // Merge consecutive blockquotes
    processed = processed.replace(
      /<\/blockquote>\n<blockquote>/g,
      '\n'
    );

    // 6. Tables (GFM)
    processed = this.parseTables(processed);

    // 6b. Nested lists (since 3.61): a run of list lines that starts at column
    //     0 and holds an indented one is built here and parked until step 9 is
    //     done (the column-0 steps 7–9 can't nest). Runs without an indented
    //     line are left to steps 7–9: their HTML stays as before.
    const lists: string[] = [];
    processed = this.nestLists(processed, lists);

    // 7. Task lists. Angular's HTML sanitizer strips <input>, so the checkbox is
    // rendered as a styled <span role="checkbox"> (which survives sanitization and
    // carries accessible checked/disabled state) rather than a form control.
    // Since 3.61 (WCAG 4.1.2): the checkbox is named by its label span
    // (`aria-labelledby`), not `aria-label` (read twice) and not by nesting the
    // label (a checkbox's children are presentational: links would be lost). The
    // id is the parser's own `[\w-]` token, unique per instance and render;
    // `sanitizeHtml` puts it back after the sanitizer (which drops `id`).
    processed = processed.replace(
      /^[-*]\s+\[([xX ])\]\s+(.*)$/gm,
      (_match, mark: string, label: string) => `${taskItemOpen(mark !== ' ', label)}</li>`
    );

    // 8. Unordered lists
    processed = processed.replace(
      /^[-*]\s+(.*)$/gm,
      '<li>$1</li>'
    );
    // Wrap consecutive <li> in <ul>. Since 3.62: the line break before an
    // ordered item stays outside, so step 9 finds „1. b“ at a line start.
    processed = processed.replace(
      /(?:<li[^>]*>.*<\/li>(?:\n(?!\d+\.\s))?)+/g,
      (run: string, offset: number, whole: string) =>
        wrapListRun('ul', run, whole.slice(offset + run.length, offset + run.length + 2))
    );

    // 9. Ordered lists — marked while wrapping, so a run of them gets its <ol>
    //    and isn't confused with the <li>s already inside <ul>s above.
    processed = processed.replace(
      /^\d+\.\s+(.*)$/gm,
      '<li data-ol>$1</li>'
    );
    processed = processed.replace(
      /(?:<li data-ol>.*<\/li>\n?)+/g,
      (run: string, offset: number, whole: string) =>
        wrapListRun('ol', run.replace(/ data-ol/g, ''), whole.slice(offset + run.length, offset + run.length + 2))
    );

    // 9b. Put the nested lists back, then number the task ids in document
    //     order (one counter per parse, as before).
    if (lists.length) {
      processed = processed.replace(LIST_PLACEHOLDER, (_match, idx: string) => lists[Number(idx)] ?? '');
    }
    let task = 0;
    processed = processed.replace(TASK_ID_PAIR, () => {
      const id = `lc-md-${this.instanceId}-task-${task++}`;
      return `aria-labelledby="${id}"></span><span class="lc-markdown__task-label" id="${id}"`;
    });

    // 10. Inline code
    processed = processed.replace(
      /`([^`]+)`/g,
      '<code>$1</code>'
    );

    // 11. Bold + italic combos
    processed = processed.replace(
      /\*\*\*(.+?)\*\*\*/g,
      '<strong><em>$1</em></strong>'
    );
    processed = processed.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    processed = processed.replace(/\*(.+?)\*/g, '<em>$1</em>');

    // 12. Strikethrough (GFM)
    processed = processed.replace(/~~(.+?)~~/g, '<del>$1</del>');

    // 13. Images. Only allow-listed URL schemes become a `src` (see
    //     safe-url.ts); anything else — `javascript:`, unknown schemes — is
    //     rendered as its alt text. This holds regardless of `sanitize`.
    processed = processed.replace(
      /!\[([^\]]*)\]\(([^)]+)\)/g,
      (_match, alt: string, src: string) => {
        if (!isSafeImageUrl(src)) return alt;
        const resolvedSrc = baseUrl && !src.startsWith('http') ? `${baseUrl}/${src}` : src;
        return `<img src="${resolvedSrc}" alt="${alt}" class="lc-markdown__img">`;
      }
    );

    // 14. Links — same rule: an unsafe URL leaves plain text, not a link.
    processed = processed.replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      (_match, text: string, href: string) => {
        if (!isSafeLinkUrl(href)) return text;
        const resolvedHref = baseUrl && !href.startsWith('http') && !href.startsWith('#')
          ? `${baseUrl}/${href}`
          : href;
        return `<a href="${resolvedHref}" target="${linkTarget}" rel="noopener">${text}</a>`;
      }
    );

    // 14b. Autolinks — linkify bare URLs / www / emails in plain text. Runs after
    // explicit links and inline code so it can skip anything already inside an
    // <a> or <code> (and never touches tag attributes).
    processed = this.autolink(processed, linkTarget);

    // 15. Paragraphs — wrap standalone lines
    processed = processed
      .split('\n\n')
      .map((block) => {
        const trimmed = block.trim();
        if (!trimmed) return '';
        if (
          trimmed.startsWith('<h') ||
          trimmed.startsWith('<ul') ||
          trimmed.startsWith('<ol') ||
          trimmed.startsWith('<blockquote') ||
          trimmed.startsWith('<hr') ||
          trimmed.startsWith('<table') ||
          trimmed.startsWith('<div') ||
          trimmed.startsWith(BLOCK_MARK)
        ) {
          return trimmed;
        }
        // Since 3.62: a list right after paragraph lines (no blank line)
        // ends the paragraph; the list and what follows stay as a block that
        // starts with a list does (no <br> inside it).
        const list = trimmed.search(/\n<(?:ul|ol)>/);
        if (list > 0) {
          return `<p>${trimmed.slice(0, list).replace(/\n/g, '<br>')}</p>${trimmed.slice(list)}`;
        }
        return `<p>${trimmed.replace(/\n/g, '<br>')}</p>`;
      })
      .join('\n');

    // 16. Restore code block placeholders
    if (this.syntaxHighlight()) {
      // Leave placeholders — the template will render <lc-code-block> for each
      // No replacement needed here
    } else {
      processed = processed.replace(
        new RegExp(BLOCK_PLACEHOLDER.source, 'g'),
        (_match, idx: string) => {
          const block = blocks[parseInt(idx, 10)];
          if (!block) return '';
          return `<pre><code class="language-${block.lang}">${this.escapeHtml(block.code)}</code></pre>`;
        }
      );
    }

    return { html: processed, blocks, headings };
  }

  /**
   * Step 6b. Finds each run of consecutive list lines that starts at column 0;
   * a run with an indented line becomes nested lists (stored in `lists`, a
   * placeholder line in its place). Everything else is returned untouched, so
   * markdown without indented list lines is byte-identical.
   */
  private nestLists(text: string, lists: string[]): string {
    const lines = text.split('\n');
    const out: string[] = [];
    let changed = false;
    let i = 0;
    while (i < lines.length) {
      const first = LIST_LINE.exec(lines[i]);
      if (!first || first[1] !== '') {
        out.push(lines[i++]);
        continue;
      }
      let end = i + 1;
      while (end < lines.length && LIST_LINE.test(lines[end])) end++;
      const run = lines.slice(i, end);
      if (run.some((line) => /^[ \t]/.test(line))) {
        out.push(listPlaceholder(lists.length));
        lists.push(this.renderNestedRun(run));
        changed = true;
      } else {
        out.push(...run);
      }
      i = end;
    }
    return changed ? out.join('\n') : text;
  }

  /**
   * One run of list lines as nested lists. A line indented ≥ 2 columns deeper
   * than the previous item (a tab = 4) opens a list inside that item, after
   * its text; the same indent is a sibling; less closes back to the level it
   * fits. A marker of the other kind (`-`/`*` vs `1.`) starts a new list on
   * its level. Task items keep their checkbox at any depth.
   */
  private renderNestedRun(run: string[]): string {
    const root: NestedList[] = [];
    const stack: { list: NestedList; container: NestedList[] }[] = [];
    for (const line of run) {
      const match = LIST_LINE.exec(line);
      if (!match) continue;
      const [, lead, marker, text] = match;
      const indent = lead.replace(/\t/g, '    ').length;
      const tag: NestedList['tag'] = /\d/.test(marker) ? 'ol' : 'ul';
      const task = tag === 'ul' ? TASK_TEXT.exec(text) : null;
      const open = task ? taskItemOpen(task[1] !== ' ', task[2]) : `<li>${text}`;

      let top = stack[stack.length - 1];
      if (top && indent >= top.list.indent + 2) {
        const parent = top.list.items[top.list.items.length - 1];
        const list: NestedList = { tag, indent, items: [] };
        parent.lists.push(list);
        stack.push({ list, container: parent.lists });
      } else {
        while (
          stack.length > 1 &&
          indent < top.list.indent &&
          indent < stack[stack.length - 2].list.indent + 2
        ) {
          stack.pop();
          top = stack[stack.length - 1];
        }
        if (!top) {
          const list: NestedList = { tag, indent, items: [] };
          root.push(list);
          stack.push({ list, container: root });
        } else if (top.list.tag !== tag) {
          const list: NestedList = { tag, indent: top.list.indent, items: [] };
          top.container.push(list);
          stack[stack.length - 1] = { list, container: top.container };
        }
      }
      stack[stack.length - 1].list.items.push({ open, lists: [] });
    }
    const render = (list: NestedList): string =>
      `<${list.tag}>` +
      list.items.map((item) => `${item.open}${item.lists.map(render).join('')}</li>`).join('') +
      `</${list.tag}>`;
    return root.map(render).join('');
  }

  private parseTables(text: string): string {
    return text.replace(
      /^(\|.+\|)\n(\|[-| :]+\|)\n((?:\|.+\|\n?)*)/gm,
      (_match, header: string, separator: string, body: string) => {
        // Per-column alignment from the delimiter row: :--- left, :--: center,
        // ---: right. Surfaced as classes (the sanitizer strips inline `style`).
        const aligns = this.splitTableRow(separator).map((cell) => {
          const left = cell.startsWith(':');
          const right = cell.endsWith(':');
          if (left && right) return 'center';
          if (right) return 'right';
          if (left) return 'left';
          return '';
        });
        const alignClass = (col: number): string =>
          aligns[col] ? ` class="lc-markdown__cell--${aligns[col]}"` : '';

        const headers = this.splitTableRow(header)
          .map((cell, i) => `<th scope="col"${alignClass(i)}>${cell.trim()}</th>`)
          .join('');

        const rows = body
          .trim()
          .split('\n')
          .map((row: string) => {
            const cells = this.splitTableRow(row)
              .map((cell, i) => `<td${alignClass(i)}>${cell.trim()}</td>`)
              .join('');
            return `<tr>${cells}</tr>`;
          })
          .join('');

        // Wrapped so wide tables scroll horizontally instead of breaking layout.
        return (
          `<div class="lc-markdown__table-wrap">` +
          `<table class="lc-markdown__table"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>` +
          `</div>`
        );
      }
    );
  }

  /** Splits a pipe-table row into trimmed cells, dropping the leading/trailing edges. */
  private splitTableRow(row: string): string[] {
    return row
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cell.trim());
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Linkifies bare URLs (`http(s)://…`, `www.…`) and email addresses in text,
   * leaving anything inside an existing `<a>` or `<code>` (and all tag
   * attributes) untouched. The HTML is tokenized into tags vs. text so only
   * top-level text runs are linkified.
   */
  private autolink(html: string, linkTarget: string): string {
    const url = /(?:https?:\/\/|www\.)[^\s<]*[^\s<.,:;!?)\]}'"]/;
    const email = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
    const pattern = new RegExp(`${url.source}|${email.source}`, 'g');

    let depth = 0; // inside <a> or <code>
    return html
      .split(/(<[^>]+>)/g)
      .map((segment) => {
        if (segment.startsWith('<')) {
          if (/^<(a|code)[\s>]/i.test(segment)) depth++;
          else if (/^<\/(a|code)>/i.test(segment)) depth = Math.max(0, depth - 1);
          return segment;
        }
        if (depth > 0 || !segment) return segment;
        return segment.replace(pattern, (token) => {
          const isEmail = token.includes('@') && !/^(?:https?:\/\/|www\.)/.test(token);
          const href = isEmail
            ? `mailto:${token}`
            : token.startsWith('www.')
              ? `https://${token}`
              : token;
          return `<a href="${href}" target="${linkTarget}" rel="noopener">${token}</a>`;
        });
      })
      .join('');
  }

  protected mermaidSvgFor(index: number): SafeHtml | null {
    return this.mermaidSvgs()[index] ?? null;
  }

  protected mermaidErrorFor(index: number): string | null {
    return this.mermaidErrors()[index] ?? null;
  }

  private async renderMermaidParts(parts: RenderPart[]): Promise<void> {
    const mermaidParts = parts.filter((part) => part.type === 'mermaid' && !!part.code);
    this.mermaidSvgs.set({});
    this.mermaidErrors.set({});

    if (mermaidParts.length === 0) {
      return;
    }

    const runId = ++this.mermaidRenderRun;

    try {
      const mermaidApi = await this.getMermaidApi();
      if (runId !== this.mermaidRenderRun) return;
      // Read on every run: the colours come from the theme in force now.
      const colours = this.mermaidThemeVariables();
      const drawn: Record<number, string> = {};
      const nextSvgs: Record<number, SafeHtml> = {};
      const nextErrors: Record<number, string> = {};

      for (const part of mermaidParts) {
        try {
          // Per instance, per run, per part: mermaid's render() removes any
          // element already carrying the id it is given, so an id shared with
          // another <lc-markdown> on the page would delete that one's diagram.
          const svg = await this.drawMermaid(mermaidApi, `${runId}-${part.index}`, part.code!, colours);
          if (runId !== this.mermaidRenderRun) return;
          drawn[part.index] = svg;
          // Mermaid emits self-contained SVG with internal <style> rules.
          // Angular HTML sanitization strips critical style declarations,
          // which leaves only labels visible (no edges/shapes). We trust
          // Mermaid output here and rely on Mermaid's strict security mode.
          nextSvgs[part.index] = this.sanitizer.bypassSecurityTrustHtml(svg);
        } catch {
          nextErrors[part.index] = this.mermaidErrorLabel();
        }
      }

      if (runId !== this.mermaidRenderRun) return;
      this.mermaidSvgs.set(nextSvgs);
      this.mermaidErrors.set(nextErrors);

      // A drawing keeps the colours it was drawn in, and the page prints in the light theme
      // (since 4.2): one in dark colours gets a light twin, which the styles show in print only.
      const light = this.mermaidThemeVariables('lc-theme-light');
      if (Object.keys(light).every((name) => light[name] === colours[name])) return;
      const withTwins = { ...nextSvgs };
      for (const part of mermaidParts.filter(({ index }) => drawn[index])) {
        const twin = await this.drawMermaid(mermaidApi, `${runId}-${part.index}-print`, part.code!, light).catch(() => '');
        if (runId !== this.mermaidRenderRun) return;
        withTwins[part.index] = this.sanitizer.bypassSecurityTrustHtml(drawn[part.index] + twin);
      }
      this.mermaidSvgs.set(withTwins);
    } catch {
      if (runId !== this.mermaidRenderRun) return;
      const fallbackErrors: Record<number, string> = {};
      for (const part of mermaidParts) {
        fallbackErrors[part.index] = this.mermaidUnavailableLabel();
      }
      this.mermaidErrors.set(fallbackErrors);
    }
  }

  /** Draws one diagram in these colours, after the drawings asked for before it. */
  private drawMermaid(mermaidApi: any, id: string, code: string, themeVariables: Record<string, string>): Promise<string> {
    const drawing = lastDrawing.then(async () => {
      mermaidApi.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'base',
        htmlLabels: false,
        flowchart: { htmlLabels: false },
        themeVariables,
      });
      const { svg } = await mermaidApi.render(`lc-md-mermaid-${this.instanceId}-${id}`, code);
      return this.fitMermaidViewBox(svg);
    });
    lastDrawing = drawing.catch(() => undefined);
    return drawing;
  }

  /** Redraws the diagrams when the page changes between light and dark. */
  private watchTheme(): void {
    const win = this.doc.defaultView;
    if (!win || typeof MutationObserver === 'undefined') return;
    this.themeWatch = new MutationObserver(() => this.onSystemScheme());
    this.themeWatch.observe(this.doc.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    // A theme that follows the operating system switches without a class change.
    this.systemScheme = win.matchMedia?.('(prefers-color-scheme: dark)');
    this.systemScheme?.addEventListener?.('change', this.onSystemScheme);
  }

  /**
   * Mermaid's own viewBox can be narrower than the drawing (it is measured before
   * the labels are placed), so a node is cut at the edge. The drawing's real box is
   * measured in a hidden copy and the viewBox set to it, plus an 8 px margin.
   */
  private fitMermaidViewBox(svg: string): string {
    const holder = this.doc.createElement('div');
    holder.style.cssText = 'position:absolute;visibility:hidden;width:0;height:0;overflow:hidden';
    holder.innerHTML = svg;
    this.doc.body.appendChild(holder);
    try {
      const root = holder.querySelector('svg');
      const group = root?.querySelector<SVGGraphicsElement>(':scope > g');
      if (!root || !group) return svg;
      const box = group.getBBox();
      root.setAttribute('viewBox', `${box.x - 8} ${box.y - 8} ${box.width + 16} ${box.height + 16}`);
      return root.outerHTML;
    } finally {
      holder.remove();
    }
  }

  /** The kit's roles as Mermaid colours, resolved in the theme now in force or in that of a theme class. */
  private mermaidThemeVariables(themeClass = ''): Record<string, string> {
    const colour = (role: string): string => {
      const probe = this.doc.createElement('span');
      probe.className = themeClass;
      probe.style.color = `var(${role})`;
      this.host.nativeElement.appendChild(probe);
      const resolved = getComputedStyle(probe).color;
      probe.remove();
      // Mermaid reads only hex, rgb and hsl. A pixel of a canvas gives the rgb of any
      // colour space (oklab(), color-mix()), where a canvas's own colour string may not.
      const ctx = this.doc.createElement('canvas').getContext('2d', { willReadFrequently: true });
      if (!ctx) return resolved;
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = resolved;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return a < 255 ? `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(2)})` : `rgb(${r}, ${g}, ${b})`;
    };
    const surface = colour('--lc-surface');
    const field = colour('--lc-field');
    const sunken = colour('--lc-sunken');
    const ink = colour('--lc-ink');
    const ink2 = colour('--lc-ink-2');
    const fieldLine = colour('--lc-field-line');
    const hairline = colour('--lc-hairline');
    const selected = colour('--lc-selected');
    const mark = colour('--lc-mark');
    return {
      background: surface,
      mainBkg: field,
      primaryColor: field,
      primaryBorderColor: fieldLine,
      primaryTextColor: ink,
      secondaryColor: selected,
      tertiaryColor: sunken,
      nodeBorder: fieldLine,
      lineColor: ink2,
      textColor: ink,
      clusterBkg: sunken,
      clusterBorder: hairline,
      edgeLabelBackground: surface,
      titleColor: ink,
      noteBkgColor: sunken,
      noteBorderColor: hairline,
      noteTextColor: ink,
      actorBkg: field,
      actorBorder: fieldLine,
      actorTextColor: ink,
      signalColor: ink2,
      signalTextColor: ink,
      labelBoxBkgColor: field,
      labelBoxBorderColor: fieldLine,
      labelTextColor: ink,
      loopTextColor: ink2,
      activationBkgColor: selected,
      activationBorderColor: mark,
    };
  }

  private async getMermaidApi(): Promise<any> {
    if (!this.mermaidApiPromise) {
      this.mermaidApiPromise = import('mermaid').then((module) => {
        return module.default ?? module;
      });
    }
    return this.mermaidApiPromise;
  }
}
