import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MenuComponent } from './menu.component';
import type { MenuItem, MenuPosition } from './menu.component';

@Component({
  selector: 'lc-menu-window-host',
  imports: [MenuComponent],
  template: `
    <lc-menu [items]="items" [isOpen]="open()" [position]="position()">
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
