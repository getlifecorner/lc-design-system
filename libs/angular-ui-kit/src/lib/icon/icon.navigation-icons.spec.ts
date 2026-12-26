import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { isValidIconName } from '@lifecorner/angular-ui-kit/icon-names';
import {
  BUNDLED_ICONS,
  ICON_ADJUSTMENTS_HORIZONTAL,
  ICON_ADJUSTMENTS_HORIZONTAL_SOLID,
  ICON_CAR,
  ICON_CAR_SOLID,
  ICON_CHECKLIST,
  ICON_CURRENCY_EURO,
  ICON_STACK_2,
  ICON_STACK_2_SOLID,
} from '@lifecorner/angular-ui-kit/icons';
import { IconComponent, IconSize, resetIconCache, resetIconWarnings } from './icon.component';
import { isInlineIconName } from './icon-catalog';
import { resetIconRendering } from './icon-dom';
import { resolveInlineGlyph } from './icon-inline-lookup';
import { provideLcIcons, type LcIconDefinition } from './icon-registry';
import { resetIconSet } from './icon-set-loader';

/**
 * The glyphs of a workspace navigation: `car`, `currency-euro` and
 * `adjustments-horizontal` (since 4.1) beside `checklist` and `stack-2`
 * (since 4.0). From their constants they draw at once, in every size, without
 * a request or a warning.
 */
const TABLER = (path: string) => resolve(__dirname, '../../../../../node_modules/@tabler/icons/icons', path);
const NEW = [ICON_CAR, ICON_CAR_SOLID, ICON_CURRENCY_EURO, ICON_ADJUSTMENTS_HORIZONTAL, ICON_ADJUSTMENTS_HORIZONTAL_SOLID];
const ALL = [...NEW, ICON_CHECKLIST, ICON_STACK_2, ICON_STACK_2_SOLID];
const SIZES: IconSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

const pathsOf = (svg: Element) => [...svg.querySelectorAll('path')].map((path) => path.getAttribute('d'));
const parse = (svg: string) => new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
const isPlaceholder = (svg: Element | null) => !!svg && [...svg.children].map((child) => child.tagName).join(',') === 'rect,text';

describe('the glyphs of a workspace navigation (4.1)', () => {
  let http: HttpTestingController;
  let warn: jest.SpyInstance;

  const setup = (icons: LcIconDefinition[]) => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting(), provideLcIcons(icons, { unregistered: 'placeholder' })],
    });
    http = TestBed.inject(HttpTestingController);
  };
  /** The glyph after the first change detection. */
  const draw = (inputs: Record<string, unknown>) => {
    const fixture = TestBed.createComponent(IconComponent);
    for (const [name, value] of Object.entries({ decorative: true, ...inputs })) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector('.icon-container > svg') as SVGElement;
  };

  beforeEach(() => {
    resetIconWarnings();
    resetIconCache();
    resetIconRendering();
    resetIconSet();
    warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });
  afterEach(() => warn.mockRestore());

  it('are the Tabler glyphs, outline and, where there is one, filled', () => {
    for (const icon of NEW) {
      const asset = readFileSync(TABLER(`${icon.variant === 'solid' ? 'filled' : 'outline'}/${icon.name}.svg`), 'utf-8');
      // An asset starts with an empty 24 × 24 path that no inline glyph carries.
      expect(pathsOf(parse(icon.svg))).toEqual(pathsOf(parse(asset)).filter((path) => path !== 'M0 0h24v24H0z'));
      expect(BUNDLED_ICONS).toContain(icon);
    }
    expect(existsSync(TABLER('filled/currency-euro.svg'))).toBe(false);
  });

  it('are inline names: no request for them, not even without a registration', () => {
    for (const name of ['car', 'currency-euro', 'adjustments-horizontal']) {
      expect([name, isInlineIconName(name), isValidIconName(name), resolveInlineGlyph(name, 'outline')]).toEqual([name, true, true, name]);
    }
  });

  it.each(SIZES)('draw from their constants at size %s in the first change detection', (size) => {
    setup(ALL);
    for (const icon of ALL) {
      const svg = draw({ name: icon.name, variant: icon.variant, size });
      expect([icon.name, isPlaceholder(svg), pathsOf(svg)]).toEqual([icon.name, false, pathsOf(parse(icon.svg))]);
    }
    expect(warn).not.toHaveBeenCalled();
    http.verify();
  });

  it('a glyph an app registers under one of the names wins', () => {
    const own: LcIconDefinition = { name: 'car', variant: 'outline', svg: ICON_STACK_2.svg };
    setup([own, ICON_CURRENCY_EURO]);
    expect(pathsOf(draw({ name: 'car' }))).toEqual(pathsOf(parse(own.svg)));
    expect(pathsOf(draw({ name: 'currency-euro' }))).toEqual(pathsOf(parse(ICON_CURRENCY_EURO.svg)));
    expect(warn).not.toHaveBeenCalled();
    http.verify();
  });

  it('an app that registers only part of them sees the placeholder, and the warning names the constant', () => {
    setup([ICON_CAR]);
    expect(isPlaceholder(draw({ name: 'car' }))).toBe(false);
    expect(isPlaceholder(draw({ name: 'adjustments-horizontal' }))).toBe(true);
    expect(warn.mock.calls.map(([message]) => String(message))).toEqual([
      '[lc-icon] "adjustments-horizontal" is not registered. Add ICON_ADJUSTMENTS_HORIZONTAL from @lifecorner/angular-ui-kit/icons to provideLcIcons(). Rendering a placeholder instead.',
    ]);
    http.verify();
  });
});
