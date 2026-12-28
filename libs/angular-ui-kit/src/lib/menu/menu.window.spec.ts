import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CdkConnectedOverlay } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MenuComponent } from './menu.component';
import type { MenuAnchor, MenuItem, MenuPosition } from './menu.component';

@Component({
  selector: 'lc-menu-window-host',
  imports: [MenuComponent],
  template: `
    <lc-menu [items]="items" [open]="open()" [position]="position()">
      <button trigger type="button">More</button>
    </lc-menu>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  readonly items: MenuItem[] = [{ id: 'template', label: 'From a template' }];
  readonly open = signal(false);
  readonly position = signal<MenuPosition>('bottom-right');
}

/** jsdom has no layout: the box of the menu, and the place and width of its panel in it. */
function layout(box: number, left: number, width: number, windowWidth = 360): void {
  jest.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(windowWidth);
  jest.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockImplementation(function (this: HTMLElement) {
    return this.closest('.lc-menu');
  });
  jest.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(left);
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(width);
  jest.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: box } as DOMRect);
}

function shift(position: MenuPosition = 'bottom-right'): string {
  const fixture = TestBed.createComponent(HostComponent);
  fixture.componentInstance.position.set(position);
  fixture.detectChanges();
  fixture.componentInstance.open.set(true);
  fixture.detectChanges();
  const panel = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.lc-menu__dropdown');
  if (!panel) throw new Error('no panel');
  return panel.style.getPropertyValue('--_lc-menu-shift');
}

describe('lc-menu at its trigger stays inside the window', () => {
  afterEach(() => jest.restoreAllMocks());

  it('moves a panel that starts left of the window to 8 px', () => {
    // A split button at the start of a phone: its end edge at 218, the panel 220 wide
    layout(174, -176, 220);
    expect(shift()).toBe('10px');
  });

  it('moves a panel that ends right of the window back to 8 px before its edge', () => {
    layout(300, 0, 220);
    expect(shift('bottom-left')).toBe('-168px');
  });

  it('rounds the way back so that no part of the 8 px is missing', () => {
    // 4.2 moved it by 10 px, to 7.6
    layout(173.6, -176, 220);
    expect(shift()).toBe('11px');
    layout(300.4, 0, 220);
    expect(shift('bottom-left')).toBe('-169px');
  });

  it('leaves a panel that fits where it is', () => {
    layout(300, -176, 220);
    expect(shift()).toBe('');
  });

  it('starts a panel wider than the window at the margin', () => {
    layout(300, -100, 400);
    expect(shift()).toBe('-192px');
  });

  it('leaves a panel beside its trigger alone', () => {
    layout(300, 40, 220);
    expect(shift('right-start')).toBe('');
  });
});

/**
 * With `[anchor]` the panel stands in an overlay of the CDK, which keeps the 8 px at the right and the bottom.
 * Measured at 320 px, the anchor moved across the window in LTR and RTL: with the
 * margin a panel stays at least 16 px from the right edge, without it 0 to 1 px.
 */
describe('lc-menu at an anchor stays inside the window', () => {
  it.each(['ltr', 'rtl'])('the overlay has a viewport margin of 8 px and is pushed inside it (%s)', (dir) => {
    @Component({
      imports: [MenuComponent],
      template: `<button #anchor type="button">More</button><lc-menu [items]="[{ id: 'copy', label: 'Copy' }]" [open]="true" [anchor]="anchor" />`,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class AnchorHost {}
    document.documentElement.dir = dir;
    const fixture = TestBed.createComponent(AnchorHost);
    fixture.detectChanges();
    const overlay = fixture.debugElement.query(By.directive(MenuComponent)).queryAllNodes(By.directive(CdkConnectedOverlay))[0].injector.get(CdkConnectedOverlay);
    expect(overlay.viewportMargin).toBe(8);
    expect(overlay.push).toBe(true);
    expect(document.querySelector('.cdk-overlay-container .lc-menu__dropdown')).not.toBeNull();
    fixture.destroy();
    document.documentElement.removeAttribute('dir');
  });

  /** jsdom has no layout: where CDK placed the pane, and the panel's margin in it. */
  function overlayPanel(pane: { left: number; top: number }, margin: string, anchor: MenuAnchor = document.body): HTMLElement {
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const { left, top } = this.matches('.cdk-overlay-pane') ? pane : { left: 40, top: 40 };
      return { x: left, y: top, left, top, right: left + 220, bottom: top + 100, width: 220, height: 100 } as DOMRect;
    });
    const style = document.head.appendChild(document.createElement('style'));
    style.textContent = `.lc-menu__dropdown { margin: ${margin} !important; }`;
    const fixture = TestBed.createComponent(MenuComponent);
    fixture.componentRef.setInput('items', [{ id: 'copy', label: 'Copy' }]);
    fixture.componentRef.setInput('anchor', anchor);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    style.remove();
    const panel = document.querySelector<HTMLElement>('.cdk-overlay-container .lc-menu__dropdown');
    if (!panel) throw new Error('no panel');
    return panel;
  }
  /** The left and the top edge of the panel's own box in the window. */
  function edges(pane: { left: number; top: number }, margin: string, anchor?: MenuAnchor): number[] {
    const { style } = overlayPanel(pane, margin, anchor);
    const way = (name: string) => parseFloat(style.getPropertyValue(name) || '0');
    const [block, inline = 0] = margin.split(' ').map(parseFloat);
    return [pane.left + inline + way('--_lc-menu-shift'), pane.top + block + way('--_lc-menu-drop')];
  }

  describe('8 px from the left and the top edge, where CDK lets it stand at 0 to 7 (since 4.3)', () => {
    afterEach(() => jest.restoreAllMocks());

    it.each([0, 3, 7.5])('a panel below or above an element at %s px', (left) => {
      expect(edges({ left, top: 0 }, '8px 0px')).toEqual([8, 8]);
    });

    it('a panel above a point near the top', () => {
      expect(edges({ left: 5, top: 2 }, '0px 0px', { x: 5, y: 102 })).toEqual([8, 8]);
    });

    it('a panel beside its anchor, which has the 8 px as its margin', () => {
      expect(edges({ left: 0, top: 60 }, '0px 8px')).toEqual([8, 60]);
    });

    it('a panel with room stays where CDK placed it', () => {
      const { style } = overlayPanel({ left: 8, top: 40 }, '8px 0px');
      expect([style.getPropertyValue('--_lc-menu-shift'), style.getPropertyValue('--_lc-menu-drop')]).toEqual(['', '']);
    });

    it('the sheet moves the panel by both ways, in the direction of the window and not of the text', () => {
      const sheet = readFileSync(join(__dirname, 'menu.component.scss'), 'utf8');
      expect(sheet).toContain('inset: var(--_lc-menu-drop, 0px) auto auto var(--_lc-menu-shift, 0px);');
    });
  });
});
