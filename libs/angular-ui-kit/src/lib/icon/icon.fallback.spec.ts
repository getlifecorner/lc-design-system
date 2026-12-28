import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { INLINE_TABLER_SVGS } from '@lifecorner/angular-ui-kit/internal/icon-set';
import { ICON_FILE, ICON_FILE_SOLID, ICON_MAIL, ICON_PHOTO } from '@lifecorner/angular-ui-kit/icons';
import { IconComponent, resetIconCache, resetIconWarnings } from './icon.component';
import { resetIconRendering } from './icon-dom';
import { provideLcIcons } from './icon-registry';
import { loadIconSet, resetIconSet } from './icon-set-loader';

/** `fallback` (4.2): a glyph of the kit where the fetched icon can't be had. */
declare const globalThis: { ngDevMode: unknown };

const PATH = '/tabler-icons/outline/brand-docker.svg';
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M1 2h3"/></svg>';

/** The ways an app answers for a file it doesn't have. */
const answers: [string, (http: HttpTestingController) => void][] = [
  ['404', (http) => http.expectOne(PATH).flush('Not Found', { status: 404, statusText: 'Not Found' })],
  ['403', (http) => http.expectOne(PATH).flush('<Error/>', { status: 403, statusText: 'Forbidden' })],
  ['index.html', (http) => http.expectOne(PATH).flush('<!doctype html><html></html>', { headers: { 'content-type': 'text/html' } })],
  ['a dropped SVG', (http) => http.expectOne(PATH).flush(SVG.replace('<path', '<script/><path'), { headers: { 'content-type': 'image/svg+xml' } })],
];

describe('lc-icon: the fallback of an icon that is not fetched', () => {
  let http: HttpTestingController;
  let warnSpy: jest.SpyInstance;
  let devMode: unknown;

  function setup(providers: unknown[] = [provideLcIcons([ICON_FILE, ICON_FILE_SOLID, ICON_PHOTO])]): void {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [IconComponent],
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting(), ...(providers as never[])],
    });
    http = TestBed.inject(HttpTestingController);
  }

  beforeEach(() => {
    resetIconWarnings();
    resetIconCache();
    resetIconRendering();
    resetIconSet();
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    devMode = globalThis.ngDevMode;
    setup();
  });

  afterEach(() => {
    globalThis.ngDevMode = devMode;
    warnSpy.mockRestore();
    jest.useRealTimers();
    http.verify();
  });

  function render(inputs: Record<string, unknown>): ComponentFixture<IconComponent> {
    const fixture = TestBed.createComponent(IconComponent);
    for (const [key, value] of Object.entries({ name: 'brand-docker', ...inputs })) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return fixture;
  }

  const svg = (fixture: ComponentFixture<IconComponent>) =>
    (fixture.nativeElement as HTMLElement).querySelector('.icon-container > svg') as SVGElement;
  const drawing = (fixture: ComponentFixture<IconComponent>) => Array.from(svg(fixture).children, (c) => c.getAttribute('d') ?? c.tagName);
  const drawingOf = (markup: string) => [...markup.matchAll(/<path[^>]* d="([^"]*)"/g)].map(([, d]) => d);
  const isPlaceholder = (fixture: ComponentFixture<IconComponent>) => drawing(fixture).join(',') === 'rect,text';
  const warnings = () => warnSpy.mock.calls.map(([message]) => String(message));

  it('reads the drawing of the glyphs it compares', () => {
    expect(drawingOf(ICON_FILE.svg).length).toBeGreaterThan(0);
    expect(drawingOf(ICON_FILE.svg)).not.toEqual(drawingOf(ICON_FILE_SOLID.svg));
  });

  describe.each(answers)('%s', (_, answer) => {
    it('shows the glyph named by `fallback`, as large and as named as the icon', () => {
      const fixture = render({ fallback: 'file', size: 'sm', ariaLabel: 'Container', color: 'rgb(1, 2, 3)' });
      answer(http);
      fixture.detectChanges();
      expect(drawing(fixture)).toEqual(drawingOf(ICON_FILE.svg));
      expect(svg(fixture).getAttribute('width')).toBe('20px');
      expect(svg(fixture).getAttribute('aria-label')).toBe('Container');
      expect(svg(fixture).style.color).toBe('rgb(1, 2, 3)');
    });

    it('shows the "?" box without one, as before', () => {
      const fixture = render({});
      answer(http);
      fixture.detectChanges();
      expect(isPlaceholder(fixture)).toBe(true);
    });
  });

  it('a network error is asked three times, then the fallback stands in', () => {
    jest.useFakeTimers();
    const fixture = render({ fallback: 'file' });
    for (const wait of [200, 400, 0]) {
      http.expectOne(PATH).error(new ProgressEvent('error'));
      jest.advanceTimersByTime(wait);
    }
    fixture.detectChanges();
    expect(drawing(fixture)).toEqual(drawingOf(ICON_FILE.svg));
  });

  it.each([500, 408, 425, 429])('the answer %i is still asked again', (status) => {
    jest.useFakeTimers();
    const fixture = render({ fallback: 'file' });
    http.expectOne(PATH).flush('', { status, statusText: 'Later' });
    jest.advanceTimersByTime(200);
    http.expectOne(PATH).flush(SVG, { headers: { 'content-type': 'image/svg+xml' } });
    fixture.detectChanges();
    expect(drawing(fixture)).toEqual(['M1 2h3']);
  });

  it('a 403 is a final answer: one request for every icon of that name, now and later', () => {
    const [first, second] = [render({ fallback: 'file' }), render({ fallback: 'photo' })];
    http.expectOne(PATH).flush('', { status: 403, statusText: 'Forbidden' });
    const third = render({});
    http.expectNone(() => true);
    for (const fixture of [first, second, third]) fixture.detectChanges();
    expect(drawing(first)).toEqual(drawingOf(ICON_FILE.svg));
    expect(drawing(second)).toEqual(drawingOf(ICON_PHOTO.svg));
    expect(isPlaceholder(third)).toBe(true);
  });

  it('follows a `fallback` that changes after the answer, without a request', () => {
    const fixture = render({ fallback: 'file' });
    http.expectOne(PATH).flush('', { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();
    fixture.componentRef.setInput('fallback', 'photo');
    fixture.detectChanges();
    expect(drawing(fixture)).toEqual(drawingOf(ICON_PHOTO.svg));
    fixture.componentRef.setInput('fallback', '');
    fixture.detectChanges();
    expect(isPlaceholder(fixture)).toBe(true);
    http.expectNone(() => true);
  });

  it('an icon that is fetched does not show it', () => {
    const fixture = render({ fallback: 'file' });
    http.expectOne(PATH).flush(SVG, { headers: { 'content-type': 'image/svg+xml' } });
    fixture.detectChanges();
    expect(drawing(fixture)).toEqual(['M1 2h3']);
  });

  it('an unknown name keeps the "?" box in development, so a typo is seen', () => {
    expect(isPlaceholder(render({ name: 'beaker', fallback: 'file' }))).toBe(true);
    expect(warnings()).toHaveLength(1);
  });

  it('a malformed name keeps it in production', () => {
    globalThis.ngDevMode = false;
    expect(isPlaceholder(render({ name: '../x', fallback: 'file' }))).toBe(true);
  });

  describe('which glyph', () => {
    const missing = (inputs: Record<string, unknown>) => {
      const fixture = render(inputs);
      http.expectOne(() => true).flush('', { status: 404, statusText: 'Not Found' });
      fixture.detectChanges();
      return fixture;
    };

    it('a registered one by its alias', () => {
      setup([provideLcIcons([ICON_MAIL])]);
      expect(drawing(missing({ fallback: 'envelope' }))).toEqual(drawingOf(ICON_MAIL.svg));
    });

    it('the filled form for a solid icon, the outline where there is none', () => {
      expect(drawing(missing({ fallback: 'file', variant: 'solid' }))).toEqual(drawingOf(ICON_FILE_SOLID.svg));
      resetIconCache();
      setup([provideLcIcons([ICON_FILE], { unregistered: 'placeholder' })]);
      expect(drawing(missing({ fallback: 'file', variant: 'solid' }))).toEqual(drawingOf(ICON_FILE.svg));
    });

    it("one nobody registered comes from the kit's set, loaded on demand", async () => {
      setup([]);
      const fixture = missing({ fallback: 'folder' });
      expect(svg(fixture)).toBeNull();
      await loadIconSet();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(drawing(fixture)).toEqual(drawingOf(INLINE_TABLER_SVGS['folder']?.outline ?? ''));
    });

    it('a name that changes meanwhile wins over the set that is still loading', async () => {
      setup([]);
      const fixture = missing({ fallback: 'folder' });
      fixture.componentRef.setInput('name', '');
      fixture.detectChanges();
      await loadIconSet();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(svg(fixture)).toBeNull();
    });

    it("with `unregistered: 'placeholder'` a glyph that is not registered shows the \"?\" box, a warning and no error", () => {
      setup([provideLcIcons([ICON_FILE], { unregistered: 'placeholder' })]);
      expect(isPlaceholder(missing({ fallback: 'folder', strict: true }))).toBe(true);
      expect(warnings()).toEqual([expect.stringContaining('"folder" is not registered. Add ICON_FOLDER')]);
    });

    it('one the kit does not have is not fetched: the "?" box and one warning', () => {
      expect(isPlaceholder(missing({ fallback: 'anchor' }))).toBe(true);
      expect(isPlaceholder(render({ fallback: 'anchor' }))).toBe(true);
      http.expectNone(() => true);
      expect(warnings()).toEqual([
        '[lc-icon] The fallback "anchor" is not one of the kit\'s glyphs and not registered; it is never fetched. Rendering a placeholder instead.',
      ]);
    });
  });

  it('production says once which icon is missing and what stands there', () => {
    globalThis.ngDevMode = false;
    for (const fixture of [render({ fallback: 'file' }), render({ fallback: 'file' })]) fixture.detectChanges();
    http.expectOne(PATH).flush('', { status: 403, statusText: 'Forbidden' });
    expect(warnings()).toEqual([
      `[lc-icon] "brand-docker": ${PATH} could not be loaded (403) — an unknown name or a missing asset. Rendering "file" instead.`,
    ]);
  });
});
