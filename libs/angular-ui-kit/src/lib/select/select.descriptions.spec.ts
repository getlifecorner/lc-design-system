import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { SelectComponent, type SelectOption } from './select.component';

/**
 * 4.0 (SelectOption.description): an option may carry a second line in the list, as
 * lc-combobox does; the search finds the option by it too. The pointer and the keyboard
 * move the highlighted row as before.
 */
const OPTIONS: SelectOption[] = [
  { value: 'std', label: 'Standard shipping', description: '5–7 business days · Free' },
  { value: 'exp', label: 'Express shipping', description: '2–3 business days · 9.99' },
  { value: 'pick', label: 'Pick-up point' },
];

@Component({
  imports: [SelectComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<lc-select ariaLabel="Shipping" [options]="options()" (selectionChange)="values.push($event)" [searchable]="true" />`,
})
class Host {
  readonly options = signal<SelectOption[]>(OPTIONS);
  readonly values: unknown[] = [];
}

describe('lc-select option description (4.0)', () => {
  let fixture: ComponentFixture<Host>;
  const root = () => fixture.nativeElement as HTMLElement;
  const trigger = () => root().querySelector('[role="combobox"]') as HTMLElement;
  const panel = () => document.querySelector('.cdk-overlay-container .lc-select__dropdown') as HTMLElement;
  const options = () => Array.from(panel().querySelectorAll('[role="option"]')) as HTMLElement[];

  const open = () => {
    trigger().click();
    fixture.detectChanges();
  };

  const search = async (text: string) => {
    const input = panel().querySelector('.lc-select__search-input') as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Host] });
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('shows the description as a second line inside its option', () => {
    open();
    const desc = options()[0].querySelector('.lc-select__option-desc') as HTMLElement;
    expect(desc).toBeTruthy();
    expect(desc.textContent?.trim()).toBe('5–7 business days · Free');
    expect(options()[0].querySelector('.lc-select__option-label')?.textContent).toContain('Standard shipping');
    // An option without a description has no second line.
    expect(options()[2].querySelector('.lc-select__option-desc')).toBeNull();
  });

  it('finds an option by its description in the search', async () => {
    open();
    await search('5–7');
    expect(options()).toHaveLength(1);
    expect(options()[0].textContent).toContain('Standard shipping');
    await search('2–3');
    expect(options()).toHaveLength(1);
    expect(options()[0].textContent).toContain('Express shipping');
  });
});
