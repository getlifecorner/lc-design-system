import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ICON_ARROW_RIGHT, ICON_SETTINGS } from '@lifecorner/angular-ui-kit/icons';
import { MenuComponent, type MenuItem } from '@lifecorner/angular-ui-kit/menu';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { IconComponent } from './icon.component';
import { provideLcIcons } from './icon-registry';

/**
 * Since 4.1: `mirrorInRtl` of `lc-icon` and `iconMirrorInRtl` of a menu item.
 * jsdom has no direction: the class and its rule are checked here, the drawn
 * arrow in the stories *Mirror In RTL* and *Mirrored Icon RTL*.
 */
describe('an icon that points sideways (4.1)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting(), provideLcIcons([ICON_ARROW_RIGHT, ICON_SETTINGS])],
    });
  });

  const icon = (inputs: Record<string, unknown>) => {
    const fixture = TestBed.createComponent(IconComponent);
    for (const [name, value] of Object.entries({ name: 'arrow-right', ...inputs })) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture;
  };
  const boxOf = (root: Element) => root.querySelector('.icon-container') as HTMLElement;

  it('without the input the icon renders as in 4.0', () => {
    expect(boxOf(icon({}).nativeElement).className).toBe('icon-container icon-md icon-outline');
    expect(boxOf(icon({ mirrorInRtl: false }).nativeElement).outerHTML).toBe(boxOf(icon({}).nativeElement).outerHTML);
  });

  it('with it the box gets a class, and the glyph stays the same element', () => {
    const fixture = icon({});
    const svg = boxOf(fixture.nativeElement).querySelector('svg');
    fixture.componentRef.setInput('mirrorInRtl', true);
    fixture.detectChanges();
    expect(boxOf(fixture.nativeElement).className).toBe('icon-container icon-md icon-outline icon-mirror-in-rtl');
    expect(boxOf(fixture.nativeElement).querySelector('svg')).toBe(svg);
  });

  it('the class mirrors only where the text runs from right to left', () => {
    const sheet = 'icon/icon.component.scss';
    expect(valuesOf(sheet, '.icon-mirror-in-rtl:dir(rtl)')).toEqual({ transform: 'scaleX(-1)' });
    const selectors = rulesOf(sheet).flatMap((rule) => rule.selectors);
    expect(selectors.filter((selector) => selector.includes('mirror'))).toEqual(['.icon-mirror-in-rtl:dir(rtl)']);
  });

  it('a menu item hands its `iconMirrorInRtl` on; the others stay as they are', () => {
    const items: MenuItem[] = [
      { id: 'next', label: 'Next page', icon: 'arrow-right', iconMirrorInRtl: true },
      { id: 'link', label: 'Next chapter', icon: 'arrow-right', iconMirrorInRtl: true, href: '#next' },
      { id: 'settings', label: 'Page settings', icon: 'settings' },
    ];
    const fixture = TestBed.createComponent(MenuComponent);
    fixture.componentRef.setInput('inline', true);
    fixture.componentRef.setInput('items', items);
    fixture.detectChanges();
    const boxes = [...(fixture.nativeElement as HTMLElement).querySelectorAll('.lc-menu__item .icon-container')];
    expect(boxes.map((box) => box.classList.contains('icon-mirror-in-rtl'))).toEqual([true, true, false]);
    // In the order Angular writes them: the classes of 4.0 and nothing else.
    expect(boxes[2].className).toBe('icon-container icon-outline icon-sm');
  });
});
