import { readFileSync } from 'fs';
import { resolve } from 'path';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TooltipDirective } from './tooltip.directive';

/**
 * after every placement the tooltip panel
 * is kept inside the viewport with the CSS `translate` property on top of the
 * CDK's placement; a panel that fits leaves the pane's style as the CDK set
 * it. jsdom has no layout, so the panel's rect and the viewport are stubbed;
 * the 360 px story `on-icons` at 100 % and 200 % text is measured in the shots.
 */
@Component({
  standalone: true,
  imports: [TooltipDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button id="trigger" type="button" lcTooltip="Einstellungen für den Abgleich der Kontoauszüge">i</button>`,
})
class Host {}

describe('lcTooltip — kept inside the viewport', () => {
  let fixture: ComponentFixture<Host>;
  let dir: TooltipDirective;
  let panelRect: { left: number; right: number; top: number; bottom: number };
  let rectSpy: jest.SpyInstance;
  const pane = () => document.querySelector('.cdk-overlay-pane') as HTMLElement;
  const reposition = () => (dir as unknown as { overlayRef: { updatePosition(): void } }).overlayRef.updatePosition();

  beforeEach(() => {
    Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, get: () => 360 });
    Object.defineProperty(document.documentElement, 'clientHeight', { configurable: true, get: () => 640 });
    panelRect = { left: 20, right: 200, top: 100, bottom: 140 };
    rectSpy = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const r = this.id === dir?.tooltipId ? panelRect : { left: 0, right: 0, top: 0, bottom: 0 };
      return { ...r, x: r.left, y: r.top, width: r.right - r.left, height: r.bottom - r.top, toJSON: () => r } as DOMRect;
    });
    TestBed.configureTestingModule({ imports: [Host] });
    fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    dir = fixture.debugElement.query(By.css('#trigger')).injector.get(TooltipDirective);
  });

  afterEach(() => {
    dir.hide();
    fixture.destroy();
    rectSpy.mockRestore();
    delete (document.documentElement as unknown as Record<string, unknown>)['clientWidth'];
    delete (document.documentElement as unknown as Record<string, unknown>)['clientHeight'];
  });

  it('a panel that fits: no translate, the pane style is the CDK’s', () => {
    dir.show();
    reposition();
    expect(pane().style.getPropertyValue('translate')).toBe('');
  });

  it('past the right edge: moved back by the overflow, rounded up to 0.5 px', () => {
    dir.show();
    panelRect = { left: 150, right: 383.2, top: 100, bottom: 140 };
    reposition();
    // 383.2 − 352: since 4.2, 8 px stay free at the window's edge (−23.5 before)
    expect(pane().style.getPropertyValue('translate')).toBe('-31.5px 0px');
  });

  it('past the left edge: moved right; past the bottom: moved up', () => {
    dir.show();
    panelRect = { left: -7.3, right: 120, top: 600, bottom: 652 };
    reposition();
    // 8 + 7.3 (7.5 before 4.2); above and below, the margin stays 0
    expect(pane().style.getPropertyValue('translate')).toBe('15.5px -12px');
  });

  it('never past the opposite edge: a panel wider than the room stops at the left edge', () => {
    dir.show();
    panelRect = { left: 5, right: 380, top: 100, bottom: 140 };
    reposition();
    expect(pane().style.getPropertyValue('translate')).toBe('-5px 0px');
  });

  it('every placement measures again: fitting again removes the translate', () => {
    dir.show();
    panelRect = { left: 150, right: 370, top: 100, bottom: 140 };
    reposition();
    expect(pane().style.getPropertyValue('translate')).toBe('-18px 0px');
    panelRect = { left: 20, right: 200, top: 100, bottom: 140 };
    reposition();
    expect(pane().style.getPropertyValue('translate')).toBe('');
  });
});

/** The tooltip keeps 8 px to the window's left and right edge and to its element (4.2). */
@Component({
  standalone: true,
  imports: [TooltipDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button id="trigger" type="button" lcTooltip="Weekly overview" tooltipPosition="left">i</button>`,
})
class SideHost {}

describe('lcTooltip — 8 px to the window’s edges (4.2)', () => {
  const show = (host: typeof Host | typeof SideHost, anchor: [number, number], panel: [number, number], tall = false) => {
    const rect = ([left, right]: [number, number], top: number, bottom: number) => ({ left, right, top, bottom, x: left, y: top, width: right - left, height: bottom - top }) as DOMRect;
    let id = '';
    jest.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(320);
    jest.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(640);
    jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
      return this.id === id ? panel[1] - panel[0] : 0;
    });
    jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
      return this.id === id ? 40 : 0;
    });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this.id === 'trigger') return tall ? rect(anchor, 10, 630) : rect(anchor, 300, 344);
      return this.id === id || this.classList.contains('cdk-overlay-pane') ? rect(panel, 200, 240) : rect([0, 0], 0, 0);
    });
    TestBed.resetTestingModule().configureTestingModule({ imports: [host] });
    const fixture = TestBed.createComponent<Host | SideHost>(host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const dir = fixture.debugElement.query(By.css('#trigger')).injector.get(TooltipDirective);
    id = dir.tooltipId;
    dir.show();
    (dir as unknown as { overlayRef: { updatePosition(): void } }).overlayRef.updatePosition();
    const pane = document.querySelector('.cdk-overlay-pane') as HTMLElement;
    const side = ['top', 'bottom', 'left', 'right'].find((p) => document.getElementById(id)?.classList.contains(`lc-tooltip--${p}`));
    const translate = pane.style.getPropertyValue('translate');
    dir.hide();
    fixture.destroy();
    return { translate, side };
  };

  afterEach(() => jest.restoreAllMocks());

  it('a panel that ends at the edge moves 8 px away from it', () => {
    expect(show(Host, [270, 314], [40, 320]).translate).toBe('-8px 0px');
    expect(show(Host, [6, 50], [0, 280]).translate).toBe('8px 0px');
  });

  it('without room for 8 px at both sides, both get the same rest', () => {
    expect(show(Host, [270, 314], [8, 320]).translate).toBe('-4px 0px');
  });

  it('a side with 8 px to the edge is taken; with less, the opposite side is', () => {
    // 116 px: the panel, 8 px to its element, 8 px to the edge
    expect(show(SideHost, [116, 160], [8, 108]).side).toBe('left');
    expect(show(SideHost, [115, 159], [7, 107]).side).toBe('right');
  });

  it('no side has the room: above the element, not pushed over it', () => {
    // 4.1.0: left, pushed to 0..280 and 10 px over the element at 270
    expect(show(SideHost, [270, 314], [40, 320])).toEqual({ translate: '-8px 0px', side: 'top' });
  });

  it('beside its element the panel doesn’t move: the 8 px between the two stay', () => {
    // no room above and below an element as high as the window, 4 px to the edge on the left
    expect(show(SideHost, [112, 210], [4, 104], true)).toEqual({ translate: '', side: 'left' });
  });

  it('the panel is at most as wide as the window less 8 px at both sides', () => {
    expect(readFileSync(resolve(__dirname, 'tooltip.directive.ts'), 'utf8')).toContain('max-width: min(300px, calc(100vw - 16px));');
  });
});
