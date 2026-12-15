import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TooltipDirective } from './tooltip.directive';

/**
 * 3.61 (request 085, 084-B1, AC-40): after every placement the tooltip panel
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

describe('lcTooltip — kept inside the viewport (3.61, 084-B1)', () => {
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
    expect(pane().style.getPropertyValue('translate')).toBe('-23.5px 0px');
  });

  it('past the left edge: moved right; past the bottom: moved up', () => {
    dir.show();
    panelRect = { left: -7.3, right: 120, top: 600, bottom: 652 };
    reposition();
    expect(pane().style.getPropertyValue('translate')).toBe('7.5px -12px');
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
    expect(pane().style.getPropertyValue('translate')).toBe('-10px 0px');
    panelRect = { left: 20, right: 200, top: 100, bottom: 140 };
    reposition();
    expect(pane().style.getPropertyValue('translate')).toBe('');
  });
});
