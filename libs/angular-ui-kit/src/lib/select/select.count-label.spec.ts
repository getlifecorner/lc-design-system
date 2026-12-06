import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectComponent, SelectOption } from './select.component';

/** Request 074 (073-F1): the count text of a multiple trigger (`selectedCountLabel`). */
const options: SelectOption[] = [
  { value: '1', label: 'Option 1' },
  { value: '2', label: 'Option 2' },
  { value: '3', label: 'Option 3' },
];

describe('SelectComponent selectedCountLabel (3.53, AC-1, AC-3)', () => {
  let fixture: ComponentFixture<SelectComponent>;
  let component: SelectComponent;

  const setInput = (name: string, value: unknown) => {
    fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  const valueText = () => (fixture.nativeElement.querySelector('.lc-select__value') as HTMLElement).textContent?.trim();

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectComponent);
    component = fixture.componentInstance;
    setInput('options', options);
    setInput('placeholder', 'Choose');
    setInput('multiple', true);
  });

  afterEach(() => fixture.destroy());

  it('defaults to exactly "N selected" (unchanged output)', () => {
    expect(component.selectedCountLabel()).toBe('{n} selected');
    component.writeValue(['1', '2']);
    fixture.detectChanges();
    expect(valueText()).toBe('2 selected');
    component.writeValue(['1', '2', '3']);
    fixture.detectChanges();
    expect(valueText()).toBe('3 selected');
  });

  it('keeps the label for one value and the placeholder for none', () => {
    setInput('selectedCountLabel', '{n} ausgewählt');
    component.writeValue(['2']);
    fixture.detectChanges();
    expect(valueText()).toBe('Option 2');
    component.writeValue([]);
    fixture.detectChanges();
    expect(valueText()).toBe('Choose');
    component.writeValue(null);
    fixture.detectChanges();
    expect(valueText()).toBe('Choose');
  });

  it('renders the German text with the count where the string puts it', () => {
    setInput('selectedCountLabel', '{n} ausgewählt');
    component.writeValue(['1', '3']);
    fixture.detectChanges();
    expect(valueText()).toBe('2 ausgewählt');
    setInput('selectedCountLabel', 'Auswahl: {n} von 3 ({n})');
    expect(valueText()).toBe('Auswahl: 2 von 3 (2)');
  });

  it('shows a string without {n} as is', () => {
    setInput('selectedCountLabel', 'Mehrere');
    component.writeValue(['1', '2']);
    fixture.detectChanges();
    expect(valueText()).toBe('Mehrere');
  });

  it('keeps the count text in the trigger accessible text (no aria-hidden)', () => {
    setInput('selectedCountLabel', '{n} ausgewählt');
    component.writeValue(['1', '2']);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
    const value = trigger.querySelector('.lc-select__value') as HTMLElement;
    expect(trigger.textContent).toContain('2 ausgewählt');
    for (let el: HTMLElement | null = value.querySelector('span'); el && el !== trigger; el = el.parentElement) {
      expect(el.getAttribute('aria-hidden')).toBeNull();
    }
  });

  it('leaves single selects alone', () => {
    setInput('multiple', false);
    setInput('selectedCountLabel', '{n} ausgewählt');
    component.writeValue('3');
    fixture.detectChanges();
    expect(valueText()).toBe('Option 3');
  });
});
