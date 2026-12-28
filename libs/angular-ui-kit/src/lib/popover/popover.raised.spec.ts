import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { fakeTopLayer, type FakeTopLayer } from '../../testing/top-layer';
import { PopoverComponent } from './popover.component';

@Component({
  selector: 'lc-popover-raised-host',
  imports: [PopoverComponent],
  template: `
    <div class="scroller" style="overflow-y: auto">
      <lc-popover>
        <button popover-trigger type="button">Access</button>
        <a popover-content href="#gate">The crane stands at the gate.</a>
      </lc-popover>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  readonly popover = viewChild.required(PopoverComponent);
}

const rect = (left: number, top: number, width: number, height: number): DOMRect =>
  ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;

/**
 * 4.2: a panel that a scrolling parent would cut opens above it, in the browser's
 * top layer. jsdom has no layout: a window of 1280 × 700 px, a scroller of
 * 400 × 190 px at (100, 200), a trigger of 80 × 36 px and a panel of 200 × 66 px.
 */
describe('lc-popover in a parent that would cut its panel', () => {
  let topLayer: FakeTopLayer;
  let fixture: ComponentFixture<HostComponent>;
  let trigger: DOMRect;

  const root = () => fixture.nativeElement as HTMLElement;
  const panel = () => root().querySelector<HTMLElement>('.popover__panel') as HTMLElement;
  const value = (name: string) => panel().style.getPropertyValue(name);
  const open = () => {
    fixture.componentInstance.popover().open();
    fixture.detectChanges();
  };
  const scroll = async () => {
    root().querySelector('.scroller')?.dispatchEvent(new Event('scroll'));
    await new Promise((done) => requestAnimationFrame(done));
    fixture.detectChanges();
  };

  beforeEach(() => {
    topLayer = fakeTopLayer();
    trigger = rect(150, 350, 80, 36);
    const size = (el: HTMLElement, panelSize: number, scroller: number, page: number) =>
      el.classList.contains('popover__panel') ? panelSize : el.classList.contains('scroller') ? scroller : el === document.documentElement ? page : 0;
    jest.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) {
      return size(this, 200, 400, 1280);
    });
    jest.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(function (this: HTMLElement) {
      return size(this, 66, 190, 700);
    });
    jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
      return size(this, 200, 400, 1280);
    });
    jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
      return size(this, 66, 190, 700);
    });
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

  it('raises it where it is, at the place it has in the parent', () => {
    open();
    expect(topLayer.shown()).toEqual([panel()]);
    expect(panel().classList).toContain('popover__panel--raised');
    expect(panel().getAttribute('role')).toBe('dialog');
    expect([value('--_x'), value('--_y'), value('--_y-end')]).toEqual(['90px', '394px', 'initial']);
  });

  it('leaves a panel alone that nobody cuts', () => {
    trigger = rect(150, 250, 80, 36);
    open();
    expect(topLayer.shown()).toEqual([]);
    expect(panel().hasAttribute('popover')).toBe(false);
    expect(panel().className).not.toContain('raised');
    expect(value('--_x')).toBe('');
  });

  it('leaves a panel in its parent that has no room in the window: there it can be scrolled to', () => {
    jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(420);
    open();
    expect(topLayer.shown()).toEqual([]);
  });

  it('stays on the page with data-lc-top-layer="off"', () => {
    document.documentElement.setAttribute('data-lc-top-layer', 'off');
    open();
    expect(panel().hasAttribute('popover')).toBe(false);
    expect(panel().className).not.toContain('raised');
  });

  it('holds a panel above its trigger at its lower edge', () => {
    trigger = rect(150, 640, 80, 36);
    open();
    expect(panel().classList).toContain('popover__panel--top');
    expect(panel().classList).toContain('popover__panel--raised');
    expect([value('--_y'), value('--_y-end')]).toEqual(['auto', '632px']);
  });

  it('follows its trigger while the parent scrolls', async () => {
    open();
    trigger = rect(150, 330, 80, 36);
    await scroll();
    expect(value('--_y')).toBe('374px');
    expect(topLayer.calls).toHaveLength(1);
  });

  it('closes when its trigger has scrolled out of view, and gives the focus back without scrolling', async () => {
    open();
    panel().querySelector('a')?.focus();
    const button = root().querySelector('button') as HTMLButtonElement;
    const focus = jest.spyOn(button, 'focus');
    trigger = rect(150, 160, 80, 36);
    await scroll();
    expect(panel()).toBeNull();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(document.activeElement).toBe(button);
  });

  it('starts fresh with the next opening', () => {
    open();
    fixture.componentInstance.popover().close();
    fixture.detectChanges();
    expect(topLayer.shown()).toEqual([]);
    trigger = rect(150, 250, 80, 36);
    open();
    expect(panel().hasAttribute('popover')).toBe(false);
  });
});
