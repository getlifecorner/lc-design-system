import {
  Component,
  ElementRef,
  input,
  computed,
  signal,
  effect,
  isDevMode,
  ChangeDetectionStrategy,
  inject,
  InjectionToken,
  PendingTasks,
  PLATFORM_ID,
  viewChild,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, of, retry, shareReplay, tap, throwError, timer } from 'rxjs';
import { isValidIconName } from '@lifecorner/angular-ui-kit/icon-names';
import { ICON_ALIASES } from './icon-aliases';
import { iconConstantName, resolveInlineGlyph } from './icon-inline-lookup';
import { buildSvg, looksLikeSvgDocument } from './icon-svg-builder';
import { decorateSvg, parseBundledSvg, placeholderSvg } from './icon-dom';
import { LC_ICON_SCOPE, appRegistersIcons, findRegisteredGlyph, unregisteredFallback } from './icon-registry';
import { loadIconSet, loadedIconSet } from './icon-set-loader';
import { offerIconSvgs } from './icon-trusted-types';

export type IconVariant = 'outline' | 'solid';
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * The form every icon name has (all 5,161 do): lower-case words joined by `-`
 * or `_`, at most 64 characters. Production builds check names by this form
 * only; the full list is for development builds (since 3.5).
 */
const ICON_NAME_FORM = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/;
const MAX_ICON_NAME_LENGTH = 64;

/**
 * Icon names already reported to the console. A page with dozens of instances
 * of the same typo must produce exactly one warning, not one per instance —
 * and the warning fires in production too (unlike the old dev-only warning,
 * which left prod incidents invisible in the console).
 */
const warnedIconNames = new Set<string>();

/**
 * Base URL of the served Tabler set, for names outside the inline set
 * (since 3.42): `lc-icon` fetches `${base}/outline/<name>.svg` (or
 * `${base}/filled/…` for `variant="solid"`); a trailing `/` is ignored.
 * Defaults to `'/tabler-icons'`. An app under a sub-path either names it
 * (`'/portal/tabler-icons'`) or gives a relative value (`'tabler-icons'`), which
 * the browser resolves against the document's `<base href>`. Names you register
 * with `provideLcIcons()` and the inline set are never fetched.
 *
 * @example
 * ```ts
 * providers: [
 *   { provide: LC_ICON_BASE_PATH, useValue: '/portal/tabler-icons' },
 * ]
 * ```
 */
export const LC_ICON_BASE_PATH = new InjectionToken<string>('LC_ICON_BASE_PATH', {
  providedIn: 'root',
  factory: () => '/tabler-icons',
});

function warnOnce(name: string, message: string): void {
  if (warnedIconNames.has(name)) return;
  warnedIconNames.add(name);
  console.warn(message);
}

/**
 * Clears the warn-once-per-name registry. Only needed by unit tests that
 * assert on console warnings across multiple cases.
 * @internal
 */
export function resetIconWarnings(): void {
  warnedIconNames.clear();
}

const unknownIconMessage = (name: string) =>
  `[lc-icon] Unknown icon "${name}". Use a Tabler name or a documented alias (see ICON_NAMES / ICON_ALIASES). Rendering a placeholder instead.`;

/** Since 3.6: a kit glyph that nobody registered with provideLcIcons(). */
const unregisteredMessage = (name: string, constant: string, outcome: string) =>
  `[lc-icon] "${name}" is not registered. Add ${constant} from @lifecorner/angular-ui-kit/icons to provideLcIcons(). ${outcome}`;

const iconSetFailedMessage = (reason: string) =>
  `[lc-icon] The kit's icon set could not be loaded (${reason}). Rendering a placeholder instead.`;

const fallbackMessage = (name: string) =>
  `[lc-icon] The fallback "${name}" is not one of the kit's glyphs and not registered; it is never fetched. Rendering a placeholder instead.`;

/** The last sentence of a warning: what stands in the place of the icon. */
const insteadOf = (fallback: string) => (fallback ? `Rendering "${fallback}" instead.` : 'Rendering a placeholder instead.');

/**
 * Outcome of one asset fetch. A 404 is an outcome too, so the cache keeps it
 * and a later instance of the same missing name asks no second time.
 */
type IconFetchResult =
  | { kind: 'svg'; svg: SVGElement }
  | { kind: 'non-svg'; contentType: string }
  | { kind: 'dropped'; reason: string }
  | { kind: 'failed'; status: string };

/**
 * One in-flight/completed fetch per asset path, shared by every `lc-icon`
 * instance on the page (a table with 200 rows of the same status icon used to
 * fire 200 identical requests). Transient failures are evicted so the next
 * instance tries again; a completed one — valid, dropped or 404 — is kept.
 */
const iconFetchCache = new Map<string, Observable<IconFetchResult>>();

/**
 * A final answer: every 4xx but the three that ask to try again (408, 425, 429).
 * Not the 404 alone: a host with a private bucket answers 403 for a file that
 * isn't there (since 4.2).
 */
const isFinal = (error: unknown): error is HttpErrorResponse =>
  error instanceof HttpErrorResponse && error.status >= 400 && error.status < 500 && ![408, 425, 429].includes(error.status);

function fetchIcon(http: HttpClient, doc: Document, path: string): Observable<IconFetchResult> {
  let cached = iconFetchCache.get(path);
  if (!cached) {
    cached = http.get(path, { observe: 'response', responseType: 'text' }).pipe(
      // Transient failures (connection reset, timeout, 5xx) — e.g. a burst of
      // icons overwhelming the dev server — are retried with a short backoff
      // before falling back, so a hiccup does not leave an otherwise-valid
      // icon stuck on the placeholder. A final answer (404, 403: a missing
      // asset) is not retried.
      retry({
        count: 2,
        delay: (error, retryCount) => (isFinal(error) ? throwError(() => error) : timer(200 * retryCount)),
      }),
      // Validate before anything touches the DOM: SPA deployments answer
      // missing asset paths with `index.html` and status 200 — that document
      // must be dropped, never rendered. A text/html content-type is rejected
      // outright; everything else is rebuilt through the allow-list builder,
      // which creates the <svg> node by node and never hands text to a parser.
      map((response): IconFetchResult => {
        const contentType = response.headers.get('content-type') ?? '';
        const body = response.body ?? '';
        if (contentType.includes('text/html') || !looksLikeSvgDocument(body)) return { kind: 'non-svg', contentType };
        const built = buildSvg(doc, body);
        return built.svg ? { kind: 'svg', svg: built.svg } : { kind: 'dropped', reason: built.reason };
      }),
      catchError((error: unknown) => (isFinal(error) ? of<IconFetchResult>({ kind: 'failed', status: String(error.status) }) : throwError(() => error))),
      tap({ error: () => iconFetchCache.delete(path) }),
      shareReplay({ bufferSize: 1, refCount: false })
    );
    iconFetchCache.set(path, cached);
  }
  return cached;
}

/**
 * Clears the shared per-path fetch cache. Only needed by unit tests, whose
 * `HttpTestingController` is recreated per test.
 * @internal
 */
export function resetIconCache(): void {
  iconFetchCache.clear();
}

/**
 * What the container shows: nothing, a bundled constant, a fetched (built)
 * icon, or the placeholder. `pending` waits for the kit's lazy set (since 3.6):
 * the container stays as it is, so a prerendered `<svg>` survives hydration.
 */
type IconSource =
  | { kind: 'none' }
  | { kind: 'pending' }
  | { kind: 'bundled'; markup: string }
  | { kind: 'fetched'; svg: SVGElement }
  | { kind: 'placeholder' };

const NO_ICON: IconSource = { kind: 'none' };
const PENDING: IconSource = { kind: 'pending' };
const PLACEHOLDER: IconSource = { kind: 'placeholder' };

/**
 * Icon component - Tabler Icons wrapper for displaying SVG icons
 *
 * Features:
 * - Signal-based reactive API
 * - Support for outline and solid variants
 * - Multiple size options (xs, sm, md, lg, xl)
 * - Custom color support (CSS colors, variables)
 * - Accessibility attributes (ARIA labels, decorative icons)
 * - Inline SVGs for the common icons (a hand-picked set plus Tabler icons
 *   inlined at build time, see {@link isInlineIconName}): no request, they
 *   render offline and in prerendered HTML; looked up by the name as written,
 *   then by its alias target
 * - Tree-shakable glyphs (since 3.6): register the ones an app renders with
 *   `provideLcIcons([ICON_HOME, …])` (constants from
 *   `@lifecorner/angular-ui-kit/icons`); only those, and the glyphs the kit's
 *   own components render, are bundled. A registered glyph renders
 *   synchronously. An inline name that nobody registered loads the kit's whole
 *   set once, lazily (`unregistered: 'load'`, the default: the 3.5.1 output,
 *   prerendered HTML unchanged), or shows the placeholder and warns
 *   (`unregistered: 'placeholder'`)
 * - Dynamic SVG loading from Tabler Icons for everything else
 * - Fail-loud on unknown names: a console warning (once per name, in dev AND
 *   prod) + a visible placeholder (never a silent empty space). Development
 *   builds check every name against {@link ICON_NAMES} / {@link isValidIconName}
 *   and request **no** unknown name, because in SPA deployments the server
 *   answers missing asset paths with the index.html fallback. Production builds
 *   leave the ~5,000 names out of the bundle (since 3.5): they check a name only
 *   by its form, request a well-formed unknown name once per page, and show the
 *   placeholder when the answer is not an icon. See {@link ICON_ALIASES} for the
 *   supported Heroicon/Material aliases.
 * - Fetched responses are validated before anything reaches the page: a
 *   `text/html` or non-SVG response (e.g. the SPA index.html fallback) is
 *   dropped, and an SVG is rebuilt from an allow-list — basic shapes (`g`,
 *   `path`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `rect`,
 *   `text`) with paint and geometry attributes. Scripts, event handlers,
 *   references (`href`, `url(…)`) and anything else drop the icon, which
 *   then shows the placeholder.
 * - `fallback` (since 4.2) names a glyph of the kit, or one you registered, for
 *   an icon that can't be fetched, instead of the placeholder.
 * - One request per asset path per page (shared cache, a 404 included); a
 *   name change cancels the instance's pending load so a slow old response
 *   never overwrites the newer icon; `size` / `color` / `decorative` /
 *   `ariaLabel` re-decorate the rendered `<svg>` in place, without refetching.
 *
 * **Trusted Types** (since 3.5): bundled icons go through one policy,
 * `lc-icon`, created on the first icon render; it accepts only the kit's own
 * SVG strings. If your Content Security Policy enforces Trusted Types, add
 * `lc-icon` to its `trusted-types` directive (with two copies of the kit on one
 * page, the second needs `'allow-duplicates'`). Fetched icons need no policy:
 * they are rebuilt node by node from the allow-list above. When the page
 * refuses the policy, bundled icons show the placeholder and the console says
 * so once. No sanitizer bypass, no HTML binding.
 *
 * @example
 * ```html
 * <!-- Basic usage -->
 * <lc-icon name="user" />
 *
 * <!-- With variant and size -->
 * <lc-icon name="check" variant="solid" size="lg" />
 *
 * <!-- With custom color -->
 * <lc-icon name="arrow-right" color="#FF5733" />
 *
 * <!-- With CSS variable color -->
 * <lc-icon name="star" color="var(--lc-mark)" />
 *
 * <!-- With accessibility label -->
 * <lc-icon name="user" ariaLabel="User profile" />
 *
 * <!-- Decorative icon (hidden from screen readers) -->
 * <lc-icon name="sparkles" [decorative]="true" />
 *
 * <!-- A glyph of the kit where the fetched one is missing (since 4.2) -->
 * <lc-icon name="brand-github" fallback="link" />
 *
 * <!-- Strict: throw in dev when the name is unknown (catch typos in CI) -->
 * <lc-icon name="beaker" [strict]="true" />
 * ```
 */
@Component({
  selector: 'lc-icon',
  standalone: true,
  imports: [],
  templateUrl: './icon.component.html',
  styleUrls: ['./icon.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconComponent {
  private readonly http = inject(HttpClient);
  private readonly doc = inject(DOCUMENT);
  /**
   * Fetching needs a browser; the server renders inline icons and the
   * placeholder (through the allow-list builder) and leaves fetched names
   * empty — the client takes over on hydration.
   */
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  /** The registered glyphs above this icon (since 3.6): kit components' own, then the app's. */
  private readonly scope = inject(LC_ICON_SCOPE, { optional: true });
  /** Keeps the server (and `whenStable()`) waiting while the kit's set loads. */
  private readonly pendingTasks = inject(PendingTasks);
  /** Base URL of the served Tabler set, without a trailing `/` (since 3.42). */
  private readonly basePath = inject(LC_ICON_BASE_PATH).replace(/\/+$/, '');
  private readonly container = viewChild.required<ElementRef<HTMLElement>>('container');
  /** Whether the container was written once; until then a pending icon leaves a prerendered `<svg>` alone. */
  private rendered = false;

  /**
   * Name of the glyph in the icon registry (register it with `provideLcIcons`).
   * @default ''
   */
  readonly name = input<string>('');

  /**
   * Name of the glyph to show when `name` can't be fetched (since 4.2): the app
   * serves no Tabler folder, the file is missing, or the answer is not an icon.
   * Name a glyph of the kit's inline set or one you registered; it is never
   * fetched itself. Size, colour, `variant` and accessible name stay those of
   * the icon. In development a name the kit doesn't know still shows the `?`
   * box, so a typo is seen. Without a fallback: the `?` box.
   * @default ''
   */
  readonly fallback = input<string>('');

  /**
   * Icon variant (outline or solid)
   * @default "outline"
   */
  readonly variant = input<IconVariant>('outline');

  /**
   * Icon size
   * - xs: 16px
   * - sm: 20px
   * - md: 24px (default)
   * - lg: 32px
   * - xl: 40px
   *
   * Set by the `icon-<size>` class in the component stylesheet; `lc-icon`
   * writes no inline size (since 3.11.1). Another box size (since 3.43, e.g. 18
   * px in a dense rail): set the CSS hook `--lc-icon-size: 18px` on the
   * `lc-icon` element (a class or a selector). It does not inherit, so a value
   * on a container does not reach the icons inside; the svg's `width`/`height`
   * attributes keep the `size`, and the drawn box follows the hook.
   * @default "md"
   */
  readonly size = input<IconSize>('md');

  /**
   * Icon colour. By default the icon takes the text colour of its parent
   * (`currentColor`, through the stylesheet) and `lc-icon` renders **no `style`
   * attribute**, so it works under a `style-src 'self'` CSP (since 3.11.1).
   *
   * Any other value, a CSS colour (`#FF5733`, `rgb(…)`) or a variable
   * (`var(--lc-mark)`), becomes the `<svg>`'s inline `color`, set
   * through CSSOM, which such a CSP allows in the browser. In prerendered HTML
   * it is a `style` attribute, which that CSP blocks until the app hydrates,
   * so the icon shows the parent's colour until then. Under a strict CSP,
   * colour the icon from your stylesheet instead: set `color` on `lc-icon` or
   * on its parent. `currentColor` in any letter case, and an empty string,
   * mean the default.
   * @default "currentColor"
   */
  readonly color = input<string>('currentColor');

  /**
   * Mirrors the glyph where the text runs from right to left (since 4.1). For an
   * icon that points sideways, such as an arrow to the next page; the kit's own
   * arrows are mirrored already.
   * @default false
   */
  readonly mirrorInRtl = input<boolean>(false);

  /**
   * Accessible name when the icon carries meaning; without it the icon is not announced.
   * @default undefined
   */
  readonly ariaLabel = input<string>();

  /**
   * Whether icon is purely decorative (hidden from screen readers)
   * @default false
   */
  readonly decorative = input<boolean>(false);

  /**
   * Strict mode. When `true` and the name is not a valid icon (see {@link
   * isValidIconName}), the component **throws** in development mode instead of
   * only warning — useful as a CI guard to catch typos/unknown names. With
   * `provideLcIcons(…, { unregistered: 'placeholder' })` (since 3.6), a kit
   * glyph that is not registered also throws in development. No effect in
   * production builds.
   * @default false
   */
  readonly strict = input<boolean>(false);

  /**
   * What the container shows for the current name/variant. Loading writes
   * here; the element and its decoration are derived below.
   */
  private readonly source = signal<IconSource>(NO_ICON);

  /**
   * A fresh `<svg>` for the current source, undecorated. It depends on the
   * source only, so a change of `size`, `color`, `decorative` or `ariaLabel`
   * re-decorates the same element instead of building a new one.
   */
  private readonly svgElement = computed<SVGElement | null>(() => {
    const source = this.source();
    switch (source.kind) {
      case 'none':
      case 'pending':
        return null;
      case 'fetched':
        return source.svg.cloneNode(true) as SVGElement;
      case 'bundled': {
        const svg = this.isBrowser ? parseBundledSvg(this.doc, source.markup) : (buildSvg(this.doc, source.markup).svg ?? null);
        return svg ?? placeholderSvg(this.doc, this.isBrowser);
      }
      case 'placeholder':
        return placeholderSvg(this.doc, this.isBrowser);
    }
  });

  /**
   * Computed path to SVG file
   * @internal
   */
  readonly iconPath = computed(() => {
    const rawName = this.name();
    const iconVariant = this.variant();
    if (!rawName) return '';
    const iconName = ICON_ALIASES[rawName] ?? rawName;
    const tablerVariant = iconVariant === 'solid' ? 'filled' : 'outline';
    return `${this.basePath}/${tablerVariant}/${iconName}.svg`;
  });

  /**
   * Computed size in pixels, for the svg's `width`/`height` attributes; the
   * same values as the `icon-<size>` rules in icon.component.scss
   * @internal
   */
  readonly sizeInPixels = computed(() => {
    const sizeMap: Record<IconSize, string> = {
      xs: '16px',
      sm: '20px',
      md: '24px',
      lg: '32px',
      xl: '40px',
    };
    return sizeMap[this.size()];
  });

  /**
   * Computed CSS classes
   * @internal
   */
  readonly computedClasses = computed(() => {
    const classes = ['icon-container', `icon-${this.size()}`, `icon-${this.variant()}`];
    if (this.mirrorInRtl()) classes.push('icon-mirror-in-rtl');

    return classes.join(' ');
  });

  /**
   * The `color` input as handed to the svg: a custom value becomes its inline
   * colour (CSSOM), the default writes nothing (see `decorateSvg`)
   * @internal
   */
  readonly colorStyle = computed(() => {
    return this.color();
  });

  constructor() {
    // Resolve the source when name, variant or fallback changes.
    effect((onCleanup) => {
      const rawName = this.name();
      const iconVariant = this.variant();
      const fallback = this.fallback();

      if (!rawName) {
        this.source.set(NO_ICON);
        return;
      }

      // Fail loud on names outside the canonical set (typos, un-aliased
      // Heroicon names, …), once per name. Development builds check the full
      // list and never fetch an unknown name: in SPA deployments the server
      // answers missing asset paths with the index.html fallback (status 200).
      // Production builds fold this branch away (ngDevMode is false there),
      // so the list stays out of the bundle; they check the name's form and
      // validate whatever the server answers instead.
      if (typeof ngDevMode === 'undefined' || ngDevMode) {
        if (!isValidIconName(rawName)) {
          warnOnce(rawName, unknownIconMessage(rawName));
          if (isDevMode() && this.strict()) {
            throw new Error(
              `[lc-icon] Unknown icon "${rawName}" (strict mode). Use a Tabler name or a documented alias.`
            );
          }
          this.source.set(PLACEHOLDER);
          return;
        }
      } else if (rawName.length > MAX_ICON_NAME_LENGTH || !ICON_NAME_FORM.test(rawName)) {
        warnOnce(rawName, unknownIconMessage(rawName));
        this.source.set(PLACEHOLDER);
        return;
      }

      // A registered glyph first (no request; renders synchronously, offline
      // and in prerendered HTML): by the name as written, then by its alias
      // target, nearest scope first (since 3.6).
      const registered = this.registeredGlyph(rawName, iconVariant);
      if (registered !== undefined) {
        this.showBundled(registered);
        return;
      }

      // A 3.5.1 inline name nobody registered: the kit's whole set, loaded
      // once and lazily ('load', the default), or the placeholder.
      const glyph = resolveInlineGlyph(rawName, iconVariant);
      if (glyph) {
        this.resolveUnregistered(rawName, glyph, iconVariant, onCleanup);
        return;
      }

      // Everything else is fetched, in the browser only. While it loads the
      // container is empty (it keeps its px size).
      const path = this.iconPath();
      this.source.set(NO_ICON);
      if (!path || !this.isBrowser) return;

      // A name/variant change (or destroy) while a load is in flight: stop
      // listening, so a slow old response cannot overwrite the newer icon. The
      // fallback may start a load of its own after the answer, too late for
      // `onCleanup` itself.
      const cleanups: (() => void)[] = [];
      onCleanup(() => cleanups.forEach((cleanup) => cleanup()));
      const giveUp = () => this.showFallback(fallback, iconVariant, (cleanup) => cleanups.push(cleanup));

      const subscription = fetchIcon(this.http, this.doc, path).subscribe({
        next: (result) => {
          switch (result.kind) {
            case 'svg':
              this.source.set({ kind: 'fetched', svg: result.svg });
              return;
            case 'non-svg':
              warnOnce(
                rawName,
                `[lc-icon] "${rawName}": ${path} returned non-SVG content` +
                  (result.contentType ? ` (${result.contentType})` : '') +
                  ' — dropped. In SPA deployments this is typically the index.html fallback for a missing asset.'
              );
              break;
            case 'dropped':
              warnOnce(
                rawName,
                `[lc-icon] "${rawName}": ${path} was dropped: ${result.reason}. Fetched icons may contain only basic shapes with paint and geometry attributes. ${insteadOf(fallback)}`
              );
              break;
            case 'failed':
              this.warnLoadFailure(rawName, path, result.status, fallback);
              break;
          }
          giveUp();
        },
        error: (error: unknown) => {
          // Asset unreachable after the retries: render the fallback or a visible
          // placeholder, so the gap is obvious rather than an empty space.
          this.warnLoadFailure(rawName, path, error instanceof HttpErrorResponse && error.status ? String(error.status) : 'network error', fallback);
          giveUp();
        },
      });
      cleanups.push(() => subscription.unsubscribe());
    });

    // Put the element into the container and decorate it with the CURRENT
    // inputs. Runs during change detection, so it also runs on the server and
    // the prerendered HTML carries the decorated <svg>. After hydration it
    // replaces the server's <svg> with the client's. Built with the document's
    // own DOM APIs, never the renderer: the renderer would stamp _ngcontent
    // attributes onto every node and change the SVG's DOM.
    effect(() => {
      const host = this.container().nativeElement;
      // Waiting for the kit's set: leave the first render alone (on hydration
      // the container holds the server's <svg> for exactly this glyph); a
      // later name change empties the box like a fetch does.
      if (this.source().kind === 'pending' && !this.rendered) return;
      this.rendered = true;
      const svg = this.svgElement();
      if (svg) {
        decorateSvg(svg, {
          size: this.sizeInPixels(),
          color: this.colorStyle(),
          decorative: this.decorative(),
          label: this.ariaLabel(),
        });
      }
      const inPlace = svg ? host.childNodes.length === 1 && host.firstChild === svg : host.childNodes.length === 0;
      if (inPlace) return;
      while (host.firstChild) host.removeChild(host.firstChild);
      if (svg) host.appendChild(svg);
    });
  }

  /** A registered glyph by the name as written, then by its alias target. */
  private registeredGlyph(name: string, variant: IconVariant): string | undefined {
    const target = ICON_ALIASES[name] ?? name;
    return (
      findRegisteredGlyph(this.scope, name, variant) ??
      (target === name ? undefined : findRegisteredGlyph(this.scope, target, variant))
    );
  }

  /**
   * What stands in for an icon that can't be fetched (since 4.2): a registered
   * glyph or one of the kit's set, never a second request. A solid icon takes
   * the outline where the glyph has no filled form. Without a `fallback`, or
   * with a name that is neither: the placeholder.
   */
  private showFallback(name: string, variant: IconVariant, onCleanup: (cleanup: () => void) => void): void {
    if (!name) {
      this.source.set(PLACEHOLDER);
      return;
    }
    const forms: IconVariant[] = variant === 'solid' ? ['solid', 'outline'] : ['outline'];
    const loads = unregisteredFallback(this.scope) === 'load';
    let glyph: string | undefined;
    let glyphForm: IconVariant = 'outline';
    for (const form of forms) {
      const registered = this.registeredGlyph(name, form);
      if (registered !== undefined) {
        this.showBundled(registered);
        return;
      }
      if (glyph !== undefined) continue;
      glyph = resolveInlineGlyph(name, form);
      glyphForm = form;
      // The kit's set has this form; where it never loads, a registered outline still counts.
      if (glyph !== undefined && loads) break;
    }
    if (glyph !== undefined) {
      this.resolveUnregistered(name, glyph, glyphForm, onCleanup, false);
      return;
    }
    warnOnce(`fallback:${name}`, fallbackMessage(name));
    this.source.set(PLACEHOLDER);
  }

  /**
   * A 3.5.1 inline name that no scope registered (since 3.6). `'load'` renders
   * it from the kit's lazily loaded set: synchronously once the set is there,
   * otherwise after the chunk, with the server and `whenStable()` waiting
   * through `PendingTasks`. `'placeholder'` never loads the set.
   */
  private resolveUnregistered(
    name: string,
    glyph: string,
    variant: IconVariant,
    onCleanup: (cleanup: () => void) => void,
    // A fallback is resolved after the answer, where nobody could catch an error: it warns.
    strict = this.strict(),
  ): void {
    const constant = iconConstantName(glyph, variant);
    if (unregisteredFallback(this.scope) === 'placeholder') {
      warnOnce(`${variant}:${name}`, unregisteredMessage(name, constant, 'Rendering a placeholder instead.'));
      if (isDevMode() && strict) {
        throw new Error(`[lc-icon] "${name}" is not registered (strict mode). Add ${constant} to provideLcIcons().`);
      }
      this.source.set(PLACEHOLDER);
      return;
    }
    // Only an app that registers glyphs wants to hear about the ones it
    // missed; an app that opted into nothing gets 3.5.1's output quietly.
    if ((typeof ngDevMode === 'undefined' || ngDevMode) && appRegistersIcons(this.scope)) {
      warnOnce(`${variant}:${name}`, unregisteredMessage(name, constant, "Loading the kit's icon set instead."));
    }
    const set = loadedIconSet();
    if (set) {
      this.showFromSet(set.svg(glyph, variant));
      return;
    }
    this.source.set(PENDING);
    let current = true;
    onCleanup(() => (current = false));
    const done = this.pendingTasks.add();
    loadIconSet()
      .then(
        (loaded) => {
          if (current) this.showFromSet(loaded.svg(glyph, variant));
        },
        (error: unknown) => {
          warnOnce('[lc-icon set]', iconSetFailedMessage(error instanceof Error ? error.message : String(error)));
          if (current) this.source.set(PLACEHOLDER);
        },
      )
      .finally(done);
  }

  private showFromSet(markup: string | undefined): void {
    if (markup === undefined) {
      this.source.set(PLACEHOLDER);
      return;
    }
    this.showBundled(markup);
  }

  private showBundled(markup: string): void {
    offerIconSvgs([markup]);
    this.source.set({ kind: 'bundled', markup });
  }

  /**
   * A known name whose asset can't be loaded stays quiet in development (as
   * before: unit tests and offline work have no assets). Production can't
   * tell it from a typo — the list isn't there — so it says so, once.
   */
  private warnLoadFailure(name: string, path: string, status: string, fallback: string): void {
    if (typeof ngDevMode === 'undefined' || ngDevMode) return;
    warnOnce(
      name,
      `[lc-icon] "${name}": ${path} could not be loaded (${status}) — an unknown name or a missing asset. ${insteadOf(fallback)}`
    );
  }
}
