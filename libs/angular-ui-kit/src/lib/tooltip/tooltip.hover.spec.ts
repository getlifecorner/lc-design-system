import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TooltipDirective } from './tooltip.directive';

@Component({
  imports: [TooltipDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<button lcTooltip="The crane comes on Monday">Crane</button><p id="else">Something else</p>`,
})
class HostComponent {
  readonly tooltip = viewChild.required(TooltipDirective);
}

/** WCAG 1.4.13 (4.0): the pointer can move onto the tooltip, and the tooltip stays. */
describe('TooltipDirective under the pointer', () => {
  let fixture: ComponentFixture<HostComponent>;
  const button = (): HTMLElement => fixture.nativeElement.querySelector('button');
  const tooltip = (): HTMLElement | null => document.querySelector('.lc-tooltip');
  const move = (type: 'mouseenter' | 'mouseleave', on: HTMLElement, relatedTarget: Element | null): void => {
    on.dispatchEvent(new MouseEvent(type, { relatedTarget }));
    fixture.detectChanges();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    move('mouseenter', button(), null);
  });

  afterEach(() => fixture.destroy());

  it('stays while the pointer moves from the element onto it, and back', () => {
    const shown = tooltip() as HTMLElement;
    move('mouseleave', button(), shown);
    move('mouseenter', shown, button());
    expect(tooltip()).toBe(shown);
    move('mouseleave', shown, button());
    expect(tooltip()).toBe(shown);
  });

  it('closes when the pointer leaves the element or the tooltip for something else', () => {
    move('mouseleave', button(), fixture.nativeElement.querySelector('#else'));
    expect(tooltip()).toBeNull();

    move('mouseenter', button(), null);
    move('mouseleave', button(), tooltip());
    move('mouseleave', tooltip() as HTMLElement, fixture.nativeElement.querySelector('#else'));
    expect(tooltip()).toBeNull();
  });

  it('closes when the pointer leaves the window from it', () => {
    move('mouseleave', button(), tooltip());
    move('mouseleave', tooltip() as HTMLElement, null);
    expect(tooltip()).toBeNull();
  });

  it('takes no click before it has its place', () => {
    fixture.componentInstance.tooltip().hide();
    fixture.componentInstance.tooltip().show();
    const pane = (tooltip() as HTMLElement).closest('.cdk-overlay-pane') as HTMLElement;
    expect(pane.style.pointerEvents).toBe('none');
    TestBed.tick();
    expect(pane.style.pointerEvents).toBe('');
  });
});
