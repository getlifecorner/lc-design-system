import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { fakeTopLayer, type FakeTopLayer } from '../../testing/top-layer';
import { MenuComponent } from './menu.component';
import type { MenuItem, MenuPosition } from './menu.component';

@Component({
  selector: 'lc-menu-raised-host',
  imports: [MenuComponent],
  template: `
    <div class="scroller" style="overflow-y: auto">
      <lc-menu [items]="items()" [open]="open()" [position]="position()" (closed)="open.set(false)">
        <button trigger type="button">Template</button>
      </lc-menu>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  readonly items = signal<MenuItem[]>([{ id: 'beds', label: 'Raised beds' }]);
  readonly open = signal(false);
  readonly position = signal<MenuPosition>('bottom-left');
}

const rect = (left: number, top: number, width: number, height: number): DOMRect =>
  ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;

/**
 * 4.2: a panel at the projected trigger that a scrolling parent would cut opens
 * above it, in the browser's top layer. jsdom has no layout: a window of
 * 1280 × 700 px, a scroller of 400 × 190 px at (100, 200), a trigger of 80 × 36 px
 * and a panel of 220 × 146 px, 8 px below or above it.
 */
describe('lc-menu in a parent that would cut its panel', () => {
  let topLayer: FakeTopLayer;
  let fixture: ComponentFixture<HostComponent>;
  let trigger: DOMRect;
  let height: number;
  let windowHeight: number;

  const root = () => fixture.nativeElement as HTMLElement;
  const panel = () => root().querySelector<HTMLElement>('.lc-menu__dropdown') as HTMLElement;
  const value = (name: string) => panel().style.getPropertyValue(name);
  const open = (position: MenuPosition = 'bottom-left') => {
    fixture.componentInstance.position.set(position);
    fixture.detectChanges();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
  };
  const scroll = async () => {
    root().querySelector('.scroller')?.dispatchEvent(new Event('scroll'));
    await new Promise((done) => requestAnimationFrame(done));
    fixture.detectChanges();
  };

  beforeEach(() => {
    topLayer = fakeTopLayer();
    trigger = rect(150, 330, 80, 36);
    height = 146;
    windowHeight = 700;
    const sized = (of: (el: HTMLElement) => number) =>
      function (this: HTMLElement) {
        return of(this);
      };
    const is = (el: HTMLElement, name: string) => el.classList.contains(name);
    const width = sized((el) => (is(el, 'lc-menu__dropdown') ? 220 : is(el, 'scroller') ? 400 : is(el, 'lc-menu') ? 80 : el === document.documentElement ? 1280 : 0));
    const tall = sized((el) => (is(el, 'lc-menu__dropdown') ? height : is(el, 'scroller') ? 190 : is(el, 'lc-menu') ? 36 : el === document.documentElement ? windowHeight : 0));
    jest.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(width);
    jest.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(tall);
    jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(width);
    jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(tall);
    jest.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(
      sized((el) => (el.className.includes('--bottom-right') ? -140 : el.className.includes('--right-start') ? 88 : 0)),
    );
    jest.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(
      sized((el) => (el.className.includes('--top') ? -8 - height : el.className.includes('--right-start') ? 0 : 44)),
    );
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return this.classList.contains('scroller') ? rect(100, 200, 400, 190) : trigger;
    });
    fixture = TestBed.createComponent(HostComponent);
    document.body.append(root());
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    topLayer.restore();
    jest.restoreAllMocks();
  });

  it('raises it where it is, at the place it has in the parent, before it takes the focus', () => {
    const order: string[] = [];
    const focus = HTMLElement.prototype.focus;
    jest.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (this: HTMLElement, options?: FocusOptions) {
      order.push(this.closest('[popover]') ? 'focus in the top layer' : 'focus in the parent');
      focus.call(this, options);
    });
    open();
    expect(topLayer.shown()).toEqual([panel()]);
    expect(panel().classList).toContain('lc-menu__dropdown--raised');
    expect([value('--_x'), value('--_y'), value('--_y-end')]).toEqual(['150px', '374px', 'initial']);
    expect(order).toEqual(['focus in the top layer']);
  });

  it('keeps the side it has at the trigger', () => {
    trigger = rect(400, 330, 80, 36);
    open('bottom-right');
    expect(value('--_x')).toBe('260px');
  });

  it('leaves a panel alone that nobody cuts', () => {
    trigger = rect(150, 200, 80, 36);
    open();
    expect(topLayer.shown()).toEqual([]);
    expect(panel().hasAttribute('popover')).toBe(false);
    expect(panel().className).not.toContain('raised');
    expect(value('--_x')).toBe('');
  });

  it('stays on the page with data-lc-top-layer="off"', () => {
    document.documentElement.setAttribute('data-lc-top-layer', 'off');
    open();
    expect(panel().hasAttribute('popover')).toBe(false);
  });

  it('opens above its trigger where only that side has room in the window', () => {
    trigger = rect(150, 340, 80, 36);
    height = 320;
    open();
    expect([value('--_y'), value('--_y-end')]).toEqual(['auto', '332px']);
  });

  it('does so too where the other side would fit into the parent', () => {
    // Below, the scroller (200 to 390) cuts it at 384 to 494; above it would stand at 222 to 332.
    trigger = rect(150, 340, 80, 36);
    height = 110;
    windowHeight = 480;
    open();
    expect(topLayer.shown()).toEqual([panel()]);
    expect([value('--_y'), value('--_y-end')]).toEqual(['auto', '332px']);
  });

  it('leaves a panel in its parent that has no room in the window: there it can be scrolled to', () => {
    height = 420;
    open();
    expect(topLayer.shown()).toEqual([]);
  });

  it('keeps a side position beside the trigger', () => {
    trigger = rect(150, 330, 80, 36);
    open('right-start');
    expect(panel().classList).toContain('lc-menu__dropdown--raised');
    expect([value('--_x'), value('--_y')]).toEqual(['238px', '330px']);
  });

  it('is measured again with new items, without a second entrance', () => {
    open();
    height = 40;
    trigger = rect(150, 300, 80, 36);
    fixture.componentInstance.items.set([]);
    fixture.detectChanges();
    expect(topLayer.shown()).toEqual([]);
    expect(panel().style.animation).toBe('none');
    height = 146;
    fixture.componentInstance.items.set([{ id: 'lights', label: 'Lights' }]);
    fixture.detectChanges();
    expect(topLayer.shown()).toEqual([panel()]);
  });

  it('follows its trigger while the parent scrolls', async () => {
    open();
    trigger = rect(150, 310, 80, 36);
    await scroll();
    expect(value('--_y')).toBe('354px');
    expect(topLayer.calls).toEqual(['show lc-menu__dropdown']);
  });

  it('closes when its trigger has scrolled out of view, and gives the focus back without scrolling', async () => {
    open();
    const button = root().querySelector('[trigger]') as HTMLButtonElement;
    const focus = jest.spyOn(button, 'focus');
    trigger = rect(150, 160, 80, 36);
    await scroll();
    expect(panel()).toBeNull();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(document.activeElement).toBe(button);
  });

  it('starts fresh with the next opening', () => {
    open();
    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    expect(topLayer.shown()).toEqual([]);
    trigger = rect(150, 200, 80, 36);
    open();
    expect(panel().hasAttribute('popover')).toBe(false);
  });
});
