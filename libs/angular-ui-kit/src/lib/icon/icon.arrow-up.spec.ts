import { readFileSync } from 'fs';
import { resolve } from 'path';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { INLINE_TABLER_NAMES, INLINE_TABLER_SVGS } from '@lifecorner/angular-ui-kit/internal/icon-set';
import { isValidIconName } from '@lifecorner/angular-ui-kit/icon-names';
import { BUNDLED_ICONS, ICON_ARROW_DOWN, ICON_ARROW_UP } from '@lifecorner/angular-ui-kit/icons';
import { IconComponent, IconSize, resetIconCache, resetIconWarnings } from './icon.component';
import { isInlineIconName } from './icon-catalog';
import { resetIconRendering } from './icon-dom';
import { resolveInlineGlyph } from './icon-inline-lookup';
import { provideLcIcons } from './icon-registry';
import { resetIconSet } from './icon-set-loader';

/**
 * 3.61 (request 085 AC-1, finligence datenlandkarte-prove-2026-12-12 row 1):
 * `arrow-up`, the counterpart of `arrow-down` for order controls, has its own
 * constant. Registered, it draws synchronously in every size with no request,
 * no warning and not the placeholder.
 */
const TABLER = (path: string) => resolve(__dirname, '../../../../../node_modules/@tabler/icons/icons', path);
const compact = (svg: string) =>
  svg
    .replace(/\s+/g, ' ')
    .replace(/<path stroke="none" d="M0 0h24v24H0z" fill="none" ?\/>/g, '')
    .replace(/ (class|width|height)="[^"]*"/g, '')
    .replace(/\s*(\/?>)\s*/g, '$1')
    .trim();
const isPlaceholder = (svg: Element | null) => !!svg && Array.from(svg.children).map((c) => c.tagName).join(',') === 'rect,text';
const paths = (svg: string) => Array.from(new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement.querySelectorAll('path')).map((p) => p.getAttribute('d'));

describe('ICON_ARROW_UP (3.61, request 085 AC-1)', () => {
  // 3.64 appended 13 keys after it (089 r1 G-1, r2 G-4): it is the last key of 3.61, right before them.
  it('is the last generator key of 3.61, the Tabler outline, on the grid and stroke of ICON_ARROW_DOWN', () => {
    expect(INLINE_TABLER_NAMES[INLINE_TABLER_NAMES.indexOf('point') - 1]).toBe('arrow-up');
    expect(INLINE_TABLER_NAMES.slice(INLINE_TABLER_NAMES.indexOf('arrow-up') + 1)).toEqual([
      'point', 'cloud-upload', 'fold-down', 'fold-up', 'folder-open', 'file-type-pdf', 'arrows-maximize', 'folder',
      'photo', 'code', 'download', 'arrows-minimize', 'bell',
      // 4.0 appended 14 more.
      'checklist', 'stack-2', 'bold', 'italic', 'underline', 'strikethrough', 'h-1', 'h-2', 'h-3', 'list',
      'list-numbers', 'quote', 'braces', 'palette',
      // Since 4.1: five more.
      'car', 'currency-euro', 'adjustments-horizontal', 'markdown', 'file-vector',
    ]);
    expect(ICON_ARROW_UP).toEqual({ name: 'arrow-up', variant: 'outline', svg: compact(readFileSync(TABLER('outline/arrow-up.svg'), 'utf-8')) });
    expect(ICON_ARROW_UP.svg).toBe(INLINE_TABLER_SVGS['arrow-up'].outline);
    expect(paths(ICON_ARROW_UP.svg)).toEqual(['M12 5l0 14', 'M18 11l-6 -6', 'M6 11l6 -6']);
    const head = (svg: string) => svg.slice(0, svg.indexOf('>') + 1);
    expect(head(ICON_ARROW_UP.svg)).toBe(head(ICON_ARROW_DOWN.svg));
    expect(BUNDLED_ICONS[BUNDLED_ICONS.findIndex((icon) => icon.name === 'point') - 1]).toBe(ICON_ARROW_UP);
  });

  it('resolves to its own inline key; no filled glyph (Tabler has none)', () => {
    expect(resolveInlineGlyph('arrow-up', 'outline')).toBe('arrow-up');
    expect(isInlineIconName('arrow-up')).toBe(true);
    expect(isValidIconName('arrow-up')).toBe(true);
    expect(INLINE_TABLER_SVGS['arrow-up'].solid).toBeUndefined();
  });

  describe("under provideLcIcons([ICON_ARROW_UP], { unregistered: 'placeholder' })", () => {
    let httpMock: HttpTestingController;
    let warnSpy: jest.SpyInstance;

    beforeEach(() => {
      resetIconWarnings();
      resetIconCache();
      resetIconRendering();
      resetIconSet();
      warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
      TestBed.configureTestingModule({
        imports: [IconComponent],
        providers: [provideHttpClient(withXhr()), provideHttpClientTesting(), provideLcIcons([ICON_ARROW_UP], { unregistered: 'placeholder' })],
      });
      httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
      warnSpy.mockRestore();
      httpMock.verify();
    });

    it.each<IconSize>(['xs', 'sm', 'md', 'lg', 'xl'])('draws arrow-up at size %s in the first change detection: no request, no warning, no placeholder', (size) => {
      const fixture = TestBed.createComponent(IconComponent);
      fixture.componentRef.setInput('name', 'arrow-up');
      fixture.componentRef.setInput('size', size);
      fixture.componentRef.setInput('decorative', true);
      fixture.detectChanges();
      const svg = (fixture.nativeElement as HTMLElement).querySelector('.icon-container > svg');
      expect(isPlaceholder(svg)).toBe(false);
      expect(Array.from(svg?.querySelectorAll('path') ?? []).map((p) => p.getAttribute('d'))).toEqual(paths(ICON_ARROW_UP.svg));
      expect(warnSpy).not.toHaveBeenCalled();
      expect(httpMock.match(() => true)).toEqual([]);
    });
  });
});
