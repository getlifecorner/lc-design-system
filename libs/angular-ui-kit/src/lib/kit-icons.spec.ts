import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { readFileSync, readdirSync, statSync } from 'fs';
import { join, resolve } from 'path';
import { provideLcIcons } from '@lifecorner/angular-ui-kit/icon';
import * as ICONS from '@lifecorner/angular-ui-kit/icons';
import { AccordionComponent } from '@lifecorner/angular-ui-kit/accordion';
import { AlertComponent } from '@lifecorner/angular-ui-kit/alert';
import { ChatComponent } from '@lifecorner/angular-ui-kit/chat';
import { DateRangePickerComponent } from '@lifecorner/angular-ui-kit/date-range-picker';
import { DocumentViewerComponent } from '@lifecorner/angular-ui-kit/document-viewer';
import { EmailInputComponent } from '@lifecorner/angular-ui-kit/email-input';
import { GalleryComponent } from '@lifecorner/angular-ui-kit/gallery';
import { HeaderComponent } from '@lifecorner/angular-ui-kit/header';
import { NextStepCardComponent } from '@lifecorner/angular-ui-kit/next-step-card';
import { NotificationCenterComponent } from '@lifecorner/angular-ui-kit/notification-center';
import { NumberInputComponent } from '@lifecorner/angular-ui-kit/number-input';
import { PasswordInputComponent } from '@lifecorner/angular-ui-kit/password-input';
import { PipelineComponent } from '@lifecorner/angular-ui-kit/pipeline';
import { FileUploadComponent } from '@lifecorner/angular-ui-kit/file-upload';
import { TreeViewComponent } from '@lifecorner/angular-ui-kit/tree-view';
import { RatingComponent } from '@lifecorner/angular-ui-kit/rating';
import { SearchInputComponent } from '@lifecorner/angular-ui-kit/search-input';
import { LogViewerComponent } from '@lifecorner/angular-ui-kit/log-viewer';
import { ToastComponent } from '@lifecorner/angular-ui-kit/toast';
import { NEVER } from 'rxjs';
import { resetIconCache, resetIconWarnings } from './icon/icon.component';
import { resetIconRendering } from './icon/icon-dom';
import { resolveInlineGlyph } from './icon/icon-inline-lookup';
import { resetIconSet } from './icon/icon-set-loader';

/**
 * AC-3 of request 002 (3.6, AS-17): kit components keep rendering the glyphs
 * they choose themselves (chevrons, close, status icons) without the app
 * registering them, because each registers them for its own view through
 * `ɵprovideKitIcons()`.
 *
 * 1. A static scan: every 3.5.1 inline name a kit component's sources contain
 *    is registered by that component (or listed below as not an icon), and
 *    every glyph it registers is used.
 * 2. Rendering: with an app that registers nothing and sets
 *    `unregistered: 'placeholder'`, each component renders its own glyphs
 *    synchronously, with no request and no "is not registered" warning.
 */

const SRC_LIB = resolve(__dirname);
const NOT_KIT_COMPONENTS = new Set(['icon', 'icons', 'icon-names', 'internal']);

/**
 * String literals in icon-rendering components that look like inline icon
 * names but are not icons (variant names, roles, input types). Key:
 * `<folder>/<file>: <literal>`.
 */
const NOT_ICONS: Record<string, string> = {
  // 3.44 (request 064): lc-badge renders an `icon` input, so it is scanned now.
  // 3.65: lc-assignment's `done` is the end of a drag, not a glyph.
  'assignment/assignment-drag.ts: done': 'drag state',
  'assignment/assignment.component.html: list': 'template variable',
  'chat/chat.component.html: user': 'message role',
  'chat/chat.component.html: file': 'input type',
  'chat/chat.component.ts: user': 'message role',
  'description-list/description-list.component.html: link': 'button variant',
  // Since 4.1 `markdown` is a glyph too (lc-tree-view draws it).
  'document-viewer/document-viewer.component.html: markdown': 'document type',
  'document-viewer/document-viewer.component.ts: markdown': 'document type',
  // 3.61 (request 085): lc-file-upload's `done` is a file state, not a glyph.
  'file-upload/file-upload.component.html: done': 'file state',
  'file-upload/file-upload.component.ts: done': 'file state',
  'file-upload/file-upload.component.ts: list': 'template reference',
  'input/input.component.ts: done': 'enterkeyhint value',
  'input/input.component.ts: search': 'enterkeyhint value',
  'log-viewer/log-viewer.component.html: error': 'log level',
  'log-viewer/log-viewer.component.ts: error': 'log level',
  'password-input/password-input.component.html: password': 'input type',
  'menu/menu.component.ts: list': 'template reference',
  'pipeline/pipeline.component.ts: error': 'step status (its glyph is x)',
  'rich-text-editor/rich-text-editor.component.html: markdown': 'editor mode',
  'rich-text-editor/rich-text-editor.component.ts: markdown': 'editor mode',
  'rich-text-editor/rich-text-editor.component.ts: code': 'toolbar action',
  'search-input/search-input.component.ts: list': 'aria-autocomplete value',
  'timeline/timeline.component.ts: list': 'template reference',
};

const variantKey = (variant: string, name: string) => `${variant}:${name}`;
const definitions = ICONS as unknown as Record<string, { name: string; variant: string } | undefined>;

function sourcesOf(folder: string): Array<{ file: string; code: string }> {
  const dir = join(SRC_LIB, folder);
  return readdirSync(dir)
    .filter((f) => /\.(ts|html)$/.test(f) && !/\.(spec|stories)\.ts$/.test(f) && statSync(join(dir, f)).isFile())
    .map((file) => ({
      file,
      code: readFileSync(join(dir, file), 'utf-8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '')
        .replace(/<!--[\s\S]*?-->/g, '')
        // 4.0: `list` is a glyph since the rich-text toolbar draws it; a role or an autocomplete kind is not.
        .replace(/\b(?:role|aria-autocomplete|ariaAutocomplete)="[^"]*"/g, ''),
    }));
}

/** The glyphs (`variant:name`) a folder registers through ɵprovideKitIcons([...]). */
function registeredBy(sources: Array<{ code: string }>): Set<string> {
  const glyphs = new Set<string>();
  for (const { code } of sources) {
    for (const call of code.matchAll(/ɵprovideKitIcons\(\s*\[([^\]]*)\]/g)) {
      for (const id of call[1].match(/ICON_[A-Z0-9_]+/g) ?? []) {
        const icon = definitions[id];
        if (!icon) throw new Error(`${id} is not exported by @lifecorner/angular-ui-kit/icons`);
        glyphs.add(variantKey(icon.variant, icon.name));
      }
    }
  }
  return glyphs;
}

const kitFolders = readdirSync(SRC_LIB)
  .filter((f) => statSync(join(SRC_LIB, f)).isDirectory() && !NOT_KIT_COMPONENTS.has(f))
  .filter((f) => sourcesOf(f).some(({ code }) => /lc-icon|IconComponent|ɵprovideKitIcons/.test(code)))
  .sort();

describe('kit-internal glyphs (AS-17, AC-3)', () => {
  describe('static scan of the kit components', () => {
    it('covers every component that renders lc-icon', () => {
      expect(kitFolders.length).toBeGreaterThan(30);
      expect(kitFolders).toEqual(expect.arrayContaining(['alert', 'header', 'sidenav', 'email-input', 'tree-view']));
    });

    it('registers every 3.5.1 inline name a component uses, outline and solid', () => {
      const missing: string[] = [];
      for (const folder of kitFolders) {
        const sources = sourcesOf(folder);
        const registered = registeredBy(sources);
        for (const { file, code } of sources) {
          for (const [, , literal] of code.matchAll(/(['"])([a-z0-9]+(?:-[a-z0-9]+)*)\1/g)) {
            const glyph = resolveInlineGlyph(literal, 'outline');
            if (!glyph || registered.has(variantKey('outline', glyph)) || NOT_ICONS[`${folder}/${file}: ${literal}`]) continue;
            missing.push(`${folder}/${file}: '${literal}' needs ${glyph}`);
          }
          for (const [tag] of code.matchAll(/<lc-icon(?![\w-])[^>]*>/g)) {
            const name = tag.match(/\sname="([^"]+)"/)?.[1];
            if (!name || !/\svariant="solid"/.test(tag)) continue;
            const glyph = resolveInlineGlyph(name, 'solid');
            if (glyph && !registered.has(variantKey('solid', glyph))) missing.push(`${folder}/${file}: solid '${name}' needs ${glyph}`);
          }
        }
      }
      expect(missing).toEqual([]);
    });

    it('registers no glyph it does not use', () => {
      const unused: string[] = [];
      for (const folder of kitFolders) {
        const sources = sourcesOf(folder);
        const used = new Set<string>();
        for (const { code } of sources) {
          for (const [, , literal] of code.matchAll(/(['"])([a-z0-9]+(?:-[a-z0-9]+)*)\1/g)) {
            for (const variant of ['outline', 'solid'] as const) {
              const glyph = resolveInlineGlyph(literal, variant);
              if (glyph) used.add(variantKey(variant, glyph));
            }
          }
        }
        for (const glyph of registeredBy(sources)) if (!used.has(glyph)) unused.push(`${folder}: ${glyph}`);
      }
      expect(unused).toEqual([]);
    });

    // 3.64 (request 089, review r2 G-4): the scan above skips a name the inline
    // set doesn't know, which hid five fetched glyphs and `code-bracket`, a name
    // Tabler doesn't have (a placeholder). So every literal a kit template hands
    // to `lc-icon`, and every type icon of lc-document-viewer, must resolve.
    it('draws no glyph the inline set lacks: every literal of a kit lc-icon and every TYPE_ICONS value resolves', () => {
      const literals: string[] = [];
      const unresolved: string[] = [];
      const check = (where: string, name: string, variant: 'outline' | 'solid') => {
        literals.push(name);
        if (!resolveInlineGlyph(name, variant)) unresolved.push(`${where}: ${variant} '${name}'`);
      };
      for (const folder of kitFolders) {
        for (const { file, code } of sourcesOf(folder)) {
          const where = `${folder}/${file}`;
          for (const [tag] of code.matchAll(/<lc-icon(?![\w-])(?:[^>"']|"[^"]*"|'[^']*')*>/g)) {
            const variant = /\svariant="solid"/.test(tag) ? 'solid' : 'outline';
            const plain = tag.match(/\sname="([^"]+)"/)?.[1];
            if (plain) check(where, plain, variant);
            // A binding: only the results of a ternary or fallback are names, not what it compares.
            const bound = tag.match(/\s\[name\]="([^"]+)"/)?.[1] ?? '';
            for (const [, name] of bound.matchAll(/(?:^|\?\?|\|\||\?|:)\s*'([^']+)'/g)) check(where, name, variant);
          }
          const types = code.match(/const TYPE_ICONS[^{]*\{([^}]*)\}/)?.[1] ?? '';
          for (const [, name] of types.matchAll(/:\s*'([^']+)'/g)) check(`${where} TYPE_ICONS`, name, 'outline');
        }
      }
      expect(literals.length).toBeGreaterThan(90);
      expect(literals).toEqual(expect.arrayContaining(['photo', 'code', 'arrows-pointing-in', 'arrow-down-tray', 'bell']));
      expect(unresolved).toEqual([]);
    });

    // 3.19.1 (request 025, 024 review): an lc-icon without `decorative` or
    // `ariaLabel` renders an unnamed `role="img"` (axe svg-img-alt). Every tag
    // in a kit template, inline ones included, says which it is.
    it('marks every lc-icon tag decorative or names it', () => {
      const tags: string[] = [];
      const unmarked: string[] = [];
      for (const folder of kitFolders) {
        for (const { file, code } of sourcesOf(folder)) {
          for (const [tag] of code.matchAll(/<lc-icon(?![\w-])(?:[^>"']|"[^"]*"|'[^']*')*>/g)) {
            tags.push(tag);
            if (!/\s\[?(?:decorative|ariaLabel)\]?(?=[\s=/>])/.test(tag)) unmarked.push(`${folder}/${file}: ${tag.replace(/\s+/g, ' ')}`);
          }
        }
      }
      expect(tags.length).toBeGreaterThan(100);
      expect(unmarked).toEqual([]);
    });

    it('lists only exceptions that still occur', () => {
      const stale = Object.keys(NOT_ICONS).filter((key) => {
        const [path, literal] = key.split(': ');
        const [folder, file] = path.split('/');
        return !sourcesOf(folder).some((s) => s.file === file && (s.code.includes(`'${literal}'`) || s.code.includes(`"${literal}"`)));
      });
      expect(stale).toEqual([]);
    });
  });

  describe('rendering with nothing registered by the app', () => {
    let httpMock: HttpTestingController;
    let warnSpy: jest.SpyInstance;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(withXhr()),
          provideHttpClientTesting(),
          provideRouter([]),
          provideLcIcons([], { unregistered: 'placeholder' }),
        ],
      });
      resetIconWarnings();
      resetIconCache();
      resetIconRendering();
      resetIconSet();
      httpMock = TestBed.inject(HttpTestingController);
      warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    });

    afterEach(() => warnSpy.mockRestore());

    function render<T>(component: Type<T>, inputs: Record<string, unknown> = {}): ComponentFixture<T> {
      const fixture = TestBed.createComponent(component);
      for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
      fixture.detectChanges();
      return fixture;
    }

    const isPlaceholder = (svg: Element) => Array.from(svg.children).map((c) => c.tagName).join(',') === 'rect,text';

    /** Synchronously, right after the first change detection: glyphs shown, no placeholder, no warning, no request for them. */
    function expectOwnGlyphs(fixture: ComponentFixture<unknown>, atLeast: number): void {
      const notRegistered = warnSpy.mock.calls.map(([m]) => String(m)).filter((m) => m.includes('is not registered'));
      expect(notRegistered).toEqual([]);
      const requested = httpMock.match(() => true).map((r) => r.request.url.replace(/^\/tabler-icons\/\w+\/|\.svg$/g, ''));
      expect(requested.filter((name) => resolveInlineGlyph(name, 'outline'))).toEqual([]);
      const rendered = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('lc-icon .icon-container > svg'));
      expect(rendered.filter(isPlaceholder)).toHaveLength(0);
      expect(rendered.length).toBeGreaterThanOrEqual(atLeast);
    }

    it.each(['info', 'success', 'warning', 'danger'])('lc-alert (%s, dismissible): status glyph and x-mark', (tone) => {
      expectOwnGlyphs(render(AlertComponent, { tone, dismissible: true }), 2);
    });

    it.each(['info', 'success', 'warning', 'danger', 'neutral'])('lc-alert (%s, dismissible): status glyph and x-mark', (tone) => {
      expectOwnGlyphs(render(AlertComponent, { tone, dismissible: true }), 2);
    });

    it.each(['info', 'success', 'warning', 'danger'])('lc-toast (%s): status glyph and x-mark', (tone) => {
      const toast = { id: 't', message: 'Gespeichert', tone, duration: 0, showCloseButton: true, position: 'bottom-center', action: undefined };
      expectOwnGlyphs(render(ToastComponent, { toast }), 2);
    });

    it('lc-accordion: chevron-down', () => expectOwnGlyphs(render(AccordionComponent, { title: 'Details' }), 1));
    it('lc-rating: star', () => expectOwnGlyphs(render(RatingComponent), 5));
    it('lc-password-input: eye', () => expectOwnGlyphs(render(PasswordInputComponent), 1));
    it('lc-number-input: plus', () => expectOwnGlyphs(render(NumberInputComponent), 1));
    it('lc-date-range-picker: calendar', () => expectOwnGlyphs(render(DateRangePickerComponent), 1));
    it('lc-email-input: envelope (mail) through lc-input', () => expectOwnGlyphs(render(EmailInputComponent), 1));
    it('lc-next-step-card: its default information-circle', () =>
      expectOwnGlyphs(render(NextStepCardComponent, { title: 'Nächster Schritt' }), 1));
    it('lc-header: theme button, user menu and chevron', () =>
      expectOwnGlyphs(render(HeaderComponent, { title: 'LifeCorner', showThemeButton: true }), 3));

    it('lc-pipeline: check, alert-triangle and x', () => {
      const steps = [
        { label: 'A', status: 'complete' },
        { label: 'B', status: 'warning' },
        { label: 'C', status: 'error' },
      ];
      expectOwnGlyphs(render(PipelineComponent, { steps }), 3);
    });

    // 3.64 (request 089, review r1 G-1): these glyphs were fetched from LC_ICON_BASE_PATH.
    it('lc-pipeline: the current step\'s point', () => {
      const fixture = render(PipelineComponent, { steps: [{ label: 'A', status: 'current' }] });
      expectOwnGlyphs(fixture, 1);
      const svg = (fixture.nativeElement as HTMLElement).querySelector('lc-icon .icon-container > svg') as Element;
      expect(pathsOf(svg)).toEqual(pathsOf(ICONS.ICON_POINT.svg));
    });

    it('lc-tree-view: fold-down, fold-up, folder, folder-open and file-type-pdf', () => {
      const nodes = [
        { id: 'a', name: 'Plans', expanded: true, children: [{ id: 'a1', name: 'roof.pdf' }] },
        { id: 'b', name: 'Photos', children: [{ id: 'b1', name: 'site.txt' }] },
      ];
      const fixture = render(TreeViewComponent, { nodes });
      expectOwnGlyphs(fixture, 5);
      const drawn = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('lc-icon .icon-container > svg')).map((svg) =>
        JSON.stringify(pathsOf(svg)),
      );
      for (const icon of [ICONS.ICON_FOLD_DOWN, ICONS.ICON_FOLD_UP, ICONS.ICON_FOLDER, ICONS.ICON_FOLDER_OPEN, ICONS.ICON_FILE_TYPE_PDF]) {
        expect([icon.name, drawn.includes(JSON.stringify(pathsOf(icon.svg)))]).toEqual([icon.name, true]);
      }
    });

    // Since 4.1: both were fetched, so an app without the Tabler folder saw a 404 and the placeholder.
    it('lc-tree-view: the glyphs of Markdown files and SVG images, with no request at all', () => {
      const fixture = render(TreeViewComponent, { nodes: [{ name: 'planting-plan.md' }, { name: 'notes.mdx' }, { name: 'sketch.svg' }] });
      httpMock.expectNone(() => true);
      const rows = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.lc-tree-view__icon lc-icon .icon-container'));
      expect(rows.map((box) => box.children.length && pathsOf(box.children[0]))).toEqual(
        [ICONS.ICON_MARKDOWN, ICONS.ICON_MARKDOWN, ICONS.ICON_FILE_VECTOR].map((icon) => pathsOf(icon.svg)),
      );
      expect(warnSpy).not.toHaveBeenCalled();
    });

    it('lc-file-upload: cloud-arrow-up (cloud-upload)', () => {
      const fixture = render(FileUploadComponent);
      expectOwnGlyphs(fixture, 1);
      const svg = (fixture.nativeElement as HTMLElement).querySelector('lc-icon.file-upload__icon .icon-container > svg') as Element;
      expect(pathsOf(svg)).toEqual(pathsOf(ICONS.ICON_CLOUD_UPLOAD.svg));
    });

    // 3.64 (request 089, review r2 G-4).
    it.each([
      ['photo, minus, plus, arrows-maximize and download', { src: '/plan.png', type: 'image' }, ['PHOTO', 'MINUS', 'PLUS', 'ARROWS_MAXIMIZE', 'DOWNLOAD']],
      ['code', { content: 'a', type: 'code' }, ['CODE', 'ARROWS_MAXIMIZE']],
      ['file and download, in the toolbar and on the button', { src: '/plan.zip' }, ['FILE', 'DOWNLOAD', 'ARROWS_MAXIMIZE']],
    ])('lc-document-viewer: %s', (_glyphs, inputs, names) => {
      const fixture = render(DocumentViewerComponent, inputs);
      expectOwnGlyphs(fixture, names.length);
      const drawn = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('lc-icon .icon-container > svg')).map((svg) =>
        JSON.stringify(pathsOf(svg)),
      );
      const icons = ICONS as unknown as Record<string, { svg: string }>;
      for (const name of names) expect([name, drawn.includes(JSON.stringify(pathsOf(icons[`ICON_${name}`].svg)))]).toEqual([name, true]);
    });

    it('lc-document-viewer: arrows-minimize in full screen', () => {
      const fixture = render(DocumentViewerComponent, { content: 'a', type: 'text' });
      (fixture.componentInstance as unknown as { isFullscreen: { set(value: boolean): void } }).isFullscreen.set(true);
      fixture.detectChanges();
      expectOwnGlyphs(fixture, 2);
      const svg = (fixture.nativeElement as HTMLElement).querySelector('.doc-viewer__btn .icon-container > svg') as Element;
      expect(pathsOf(svg)).toEqual(pathsOf(ICONS.ICON_ARROWS_MINIMIZE.svg));
    });

    it('lc-gallery: the lightbox\'s download and its other tools', () => {
      const fixture = render(GalleryComponent, { items: [{ src: '/a.jpg', alt: 'Roof' }] });
      ((fixture.nativeElement as HTMLElement).querySelector('.gallery__item') as HTMLElement).click();
      fixture.detectChanges();
      expectOwnGlyphs(fixture, 5);
    });

    it('lc-notification-center: the empty list\'s bell', () => {
      const fixture = render(NotificationCenterComponent, { notifications: [] });
      const svg = (fixture.nativeElement as HTMLElement).querySelector('.lc-nc__empty-icon .icon-container > svg') as Element;
      expectOwnGlyphs(fixture, 1);
      expect(pathsOf(svg)).toEqual(pathsOf(ICONS.ICON_BELL.svg));
    });

    it('lc-notification-center: one status glyph per type', () => {
      const notifications = (['info', 'success', 'warning', 'danger'] as const).map((tone, i) => ({
        id: String(i),
        title: tone,
        tone,
        timestamp: new Date(2026, 9, 17),
      }));
      expectOwnGlyphs(render(NotificationCenterComponent, { notifications }), 4);
    });

    it('lc-chat: one status glyph per semantic status', () => {
      const messages = (['info', 'success', 'warning', 'danger'] as const).map((tone, i) => ({
        id: String(i),
        role: 'agent',
        content: tone,
        tone,
      }));
      expectOwnGlyphs(render(ChatComponent, { messages }), 4);
    });

    // 3.22 (request 030, BA-6): lc-search-input drew `magnifying-glass` without
    // registering it, so life-os (`unregistered: 'placeholder'`) showed "?".
    const pathsOf = (svg: Element | string) =>
      Array.from((typeof svg === 'string' ? new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement : svg).querySelectorAll('path')).map(
        (p) => p.getAttribute('d'),
      );

    it('lc-search-input: magnifying-glass (search) and the clear x-mark', () => {
      const fixture = render(SearchInputComponent, { value: 'Sparkasse' });
      expectOwnGlyphs(fixture, 2);
      const host = fixture.nativeElement as HTMLElement;
      const magnifier = host.querySelector('lc-icon.search-input__icon .icon-container > svg') as Element;
      expect(pathsOf(magnifier)).toEqual(pathsOf(ICONS.ICON_SEARCH.svg));
      expect(pathsOf(magnifier)).toEqual(['M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0', 'M21 21l-6 -6']);
      const clear = host.querySelector('lc-icon.search-input__clear-icon .icon-container > svg') as Element;
      expect(pathsOf(clear)).toEqual(pathsOf(ICONS.ICON_X_MARK.svg));
    });

    // 3.22 (request 030, BA-6, AC-4): every glyph of the default template —
    // pause/play, trash, clipboard-document, the magnifier in the toolbar and
    // in the search row, and the jump-to-bottom arrow-down.
    it('lc-log-viewer: pause, trash, clipboard, both magnifiers and arrow-down; play after pausing', () => {
      const fixture = render(LogViewerComponent, { lines: [{ text: 'boot' }, { text: 'ready' }], stream$: NEVER });
      const viewer = fixture.componentInstance as unknown as Record<string, { set(v: boolean): void }>;
      viewer['showSearch'].set(true);
      viewer['atBottom'].set(false);
      fixture.detectChanges();
      expectOwnGlyphs(fixture, 6);
      const host = fixture.nativeElement as HTMLElement;
      const drawn = () => Array.from(host.querySelectorAll('lc-icon .icon-container > svg')).map((svg) => pathsOf(svg).join(' '));
      const expected = (...icons: Array<{ svg: string }>) => icons.map((icon) => pathsOf(icon.svg).join(' '));
      const { ICON_PLAYER_PAUSE, ICON_PLAYER_PLAY, ICON_TRASH, ICON_CLIPBOARD, ICON_SEARCH, ICON_ARROW_DOWN } = ICONS;
      expect(drawn()).toEqual(expected(ICON_PLAYER_PAUSE, ICON_TRASH, ICON_CLIPBOARD, ICON_SEARCH, ICON_SEARCH, ICON_ARROW_DOWN));
      viewer['paused'].set(true);
      fixture.detectChanges();
      expectOwnGlyphs(fixture, 6);
      expect(drawn()[0]).toBe(expected(ICON_PLAYER_PLAY)[0]);
    });

    it("a name the app passes in is the app's: it follows the app's unregistered setting", () => {
      const fixture = render(NextStepCardComponent, { title: 'Haushalt', icon: 'home' });
      expect(warnSpy.mock.calls.map(([m]) => String(m))).toEqual([
        '[lc-icon] "home" is not registered. Add ICON_HOME from @lifecorner/angular-ui-kit/icons to provideLcIcons(). Rendering a placeholder instead.',
      ]);
      const [svg] = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('lc-icon .icon-container > svg'));
      expect(isPlaceholder(svg)).toBe(true);
    });
  });
});
