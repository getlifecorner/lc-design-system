import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { DatepickerComponent } from '../datepicker';
import { SelectComponent, type SelectOption } from '../select';
import { PopoverComponent } from './popover.component';

@Component({
  selector: 'lc-popover-field-list-host',
  imports: [DatepickerComponent, PopoverComponent, SelectComponent],
  template: `
    <button class="beside" type="button">Beside</button>
    <lc-popover>
      <button popover-trigger type="button">Filter</button>
      <div popover-content>
        <p class="text">Show only</p>
        <lc-select label="Project" [options]="options" />
        <lc-datepicker label="From" />
      </div>
    </lc-popover>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  readonly popover = viewChild.required(PopoverComponent);
  readonly options: SelectOption[] = [
    { value: 'ostkai', label: 'Ostkai courtyard' },
    { value: 'halmgrund', label: 'Halmgrund green roof' },
  ];
}

/**
 * Since 4.2: the list of a field stands in an overlay of its own, outside the popover.
 * A click in it is a click in the field, and the option has left the document by the
 * time the popover hears of it.
 */
describe('lc-popover with a field whose list opens in an overlay', () => {
  let fixture: ComponentFixture<HostComponent>;
  const q = <T extends HTMLElement>(selector: string) => document.querySelector(selector) as T;
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const click = async (selector: string) => {
    q(selector).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true }));
    await settle();
  };
  const isOpen = () => q('.popover__panel') !== null;

  beforeEach(async () => {
    fixture = TestBed.createComponent(HostComponent);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    fixture.componentInstance.popover().open();
    await settle();
  });

  afterEach(() => {
    fixture.destroy();
    fixture.nativeElement.remove();
  });

  it('stays open when an option of a select is chosen with the pointer', async () => {
    await click('lc-select [role="combobox"]');
    expect(q('.cdk-overlay-pane [role="option"]')).not.toBeNull();
    await click('.cdk-overlay-pane [role="option"]');
    expect(q('.cdk-overlay-pane [role="option"]')).toBeNull();
    expect(q('lc-select').textContent).toContain('Ostkai courtyard');
    expect(isOpen()).toBe(true);
  });

  it('stays open when a day of a date picker is chosen with the pointer', async () => {
    await click('lc-datepicker input');
    expect(q('.cdk-overlay-pane .lc-datepicker-day')).not.toBeNull();
    await click('.cdk-overlay-pane .lc-datepicker-day:not([aria-disabled="true"], :disabled)');
    expect(q('.cdk-overlay-pane .lc-datepicker-day')).toBeNull();
    expect(q<HTMLInputElement>('lc-datepicker input').value).not.toBe('');
    expect(isOpen()).toBe(true);
  });

  it('a click in it changes nothing, and a click beside closes it as before', async () => {
    await click('.text');
    expect(isOpen()).toBe(true);
    await click('.beside');
    expect(isOpen()).toBe(false);
  });

  it('a click beside, in the overlay that holds the popover itself, closes it', async () => {
    const pane = document.createElement('div');
    pane.className = 'cdk-overlay-pane';
    pane.innerHTML = '<p class="in-pane">Text beside the popover</p>';
    document.body.append(pane);
    pane.append(fixture.nativeElement);
    await click('.in-pane');
    expect(isOpen()).toBe(false);
    pane.remove();
  });
});
