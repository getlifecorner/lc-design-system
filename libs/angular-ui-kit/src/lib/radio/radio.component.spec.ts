import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { resolve } from 'path';
import { compile } from 'sass';
import { RadioComponent } from './radio.component';
import { RadioGroupComponent } from './radio-group.component';

/** Three radios sharing a name without any form binding (the way stories are written). */
@Component({
  standalone: true,
  imports: [RadioComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-radio name="fruit" value="a" label="A" (checkedChange)="log('a', $event)" />
    <lc-radio name="fruit" value="b" label="B" (checkedChange)="log('b', $event)" />
    <lc-radio name="fruit" value="c" label="C" [disabled]="cDisabled()" (valueChange)="selected.set($event)" />
    <lc-radio name="other" value="x" label="X" />
  `,
})
class UnboundGroupHostComponent {
  readonly cDisabled = signal(false);
  readonly selected = signal('');
  readonly log = jest.fn();
}

/** A radio group bound to a reactive FormControl (since 4.0 the group is the form field). */
@Component({
  standalone: true,
  imports: [RadioComponent, RadioGroupComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-radio-group legend="Plan" name="plan" [formControl]="control">
      <lc-radio value="a" label="A" />
      <lc-radio value="b" label="B" />
      <lc-radio value="c" label="C" />
    </lc-radio-group>
  `,
})
class FormGroupHostComponent {
  readonly control = new FormControl('b');
}

describe('RadioComponent', () => {
  let component: RadioComponent;
  let fixture: ComponentFixture<RadioComponent>;
  let inputElement: HTMLInputElement;
  let labelElement: HTMLLabelElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioComponent, FormsModule, ReactiveFormsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(RadioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    inputElement = fixture.debugElement.query(By.css('input[type="radio"]')).nativeElement;
    labelElement = fixture.debugElement.query(By.css('label')).nativeElement;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Basic Rendering', () => {
    it('should render radio input', () => {
      expect(inputElement).toBeTruthy();
      expect(inputElement.type).toBe('radio');
    });

    it('should render label', () => {
      expect(labelElement).toBeTruthy();
    });

    it('should display label text', () => {
      fixture.componentRef.setInput('label', 'Option A');
      fixture.detectChanges();
      expect(labelElement.textContent?.trim()).toBe('Option A');
    });

    it('should not display label when empty', () => {
      fixture.componentRef.setInput('label', '');
      fixture.detectChanges();
      const labelText = labelElement.textContent?.trim();
      expect(labelText).toBe('');
    });
  });

  describe('Value and Name', () => {
    it('should set value attribute', () => {
      fixture.componentRef.setInput('value', 'option-a');
      fixture.detectChanges();
      expect(inputElement.value).toBe('option-a');
    });

    it('should set name attribute', () => {
      fixture.componentRef.setInput('name', 'radio-group');
      fixture.detectChanges();
      expect(inputElement.name).toBe('radio-group');
    });

    it('should have default empty value', () => {
      expect(component.value()).toBe('');
    });
  });

  describe('Checked State', () => {
    it('should be unchecked by default', () => {
      expect(inputElement.checked).toBe(false);
      expect(component.checked()).toBe(false);
    });

    it('should reflect checked state', () => {
      fixture.componentRef.setInput('value', 'test');
      component.checked.set(true);
      fixture.detectChanges();
      expect(inputElement.checked).toBe(true);
      expect(component.checked()).toBe(true);
    });

    it('should check on click', () => {
      // Set a value for the radio
      fixture.componentRef.setInput('value', 'test-value');
      fixture.detectChanges();

      expect(component.checked()).toBe(false);
      inputElement.click();
      fixture.detectChanges();
      expect(component.checked()).toBe(true);
    });

    it('should emit checkedChange event', () => {
      const spy = jest.fn();
      component.checked.subscribe(spy);

      inputElement.click();
      fixture.detectChanges();

      expect(spy).toHaveBeenCalledWith(true);
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should emit valueChange event with value', () => {
      fixture.componentRef.setInput('value', 'test-value');
      const spy = jest.fn();
      component.valueChange.subscribe(spy);

      inputElement.click();
      fixture.detectChanges();

      expect(spy).toHaveBeenCalledWith('test-value');
    });
  });

  describe('Disabled State', () => {
    it('should not be disabled by default', () => {
      expect(inputElement.disabled).toBe(false);
      expect(component.disabled()).toBe(false);
    });

    it('should apply disabled attribute', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(inputElement.disabled).toBe(true);
      expect(component.disabled()).toBe(true);
    });

    it('should not check when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();

      const initialState = component.checked();
      inputElement.click();
      fixture.detectChanges();

      expect(component.checked()).toBe(initialState);
    });

    it('should not emit checkedChange when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();

      const spy = jest.fn();
      component.checked.subscribe(spy);

      inputElement.click();
      fixture.detectChanges();

      expect(spy).not.toHaveBeenCalled();
    });

    it('should have disabled CSS class', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(labelElement.classList).toContain('radio-disabled');
    });
  });

  describe('Error State', () => {
    it('should not have error by default', () => {
      expect(component.error()).toBe(false);
    });

    it('should apply error state', () => {
      fixture.componentRef.setInput('error', true);
      fixture.detectChanges();
      expect(component.error()).toBe(true);
    });

    it('should have error CSS class', () => {
      fixture.componentRef.setInput('error', true);
      fixture.detectChanges();
      expect(labelElement.classList).toContain('radio-error');
    });

    it('should display error message', () => {
      fixture.componentRef.setInput('error', true);
      fixture.componentRef.setInput('errorMessage', 'Please select an option');
      fixture.detectChanges();

      const errorElement = fixture.debugElement.query(By.css('.radio-error-message'));
      expect(errorElement).toBeTruthy();
      expect(errorElement.nativeElement.textContent.trim()).toBe('Please select an option');
    });

    it('should not display error message when no error', () => {
      fixture.componentRef.setInput('error', false);
      fixture.componentRef.setInput('errorMessage', 'Error text');
      fixture.detectChanges();

      const errorElement = fixture.debugElement.query(By.css('.radio-error-message'));
      expect(errorElement).toBeFalsy();
    });
  });

  describe('Size Variants', () => {
    it('should have medium size by default', () => {
      expect(component.size()).toBe('md');
      expect(labelElement.classList).toContain('radio-md');
    });

    it('should apply xs size', () => {
      fixture.componentRef.setInput('size', 'xs');
      fixture.detectChanges();
      expect(labelElement.classList).toContain('radio-xs');
    });

    it('should apply sm size', () => {
      fixture.componentRef.setInput('size', 'sm');
      fixture.detectChanges();
      expect(labelElement.classList).toContain('radio-sm');
    });

    it('should apply md size', () => {
      fixture.componentRef.setInput('size', 'md');
      fixture.detectChanges();
      expect(labelElement.classList).toContain('radio-md');
    });

    it('should apply lg size', () => {
      fixture.componentRef.setInput('size', 'lg');
      fixture.detectChanges();
      expect(labelElement.classList).toContain('radio-lg');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA role', () => {
      expect(inputElement.getAttribute('role')).toBe('radio');
    });

    it('should link label to input via id', () => {
      const inputId = inputElement.id;
      expect(inputId).toBeTruthy();
      expect(labelElement.getAttribute('for')).toBe(inputId);
    });

    it('should use custom id when provided', () => {
      fixture.componentRef.setInput('controlId', 'custom-radio');
      fixture.detectChanges();
      expect(inputElement.id).toBe('custom-radio');
    });

    it('should generate unique id when not provided', () => {
      const fixture1 = TestBed.createComponent(RadioComponent);
      const fixture2 = TestBed.createComponent(RadioComponent);
      fixture1.detectChanges();
      fixture2.detectChanges();

      const input1 = fixture1.debugElement.query(By.css('input')).nativeElement;
      const input2 = fixture2.debugElement.query(By.css('input')).nativeElement;

      expect(input1.id).not.toBe(input2.id);
    });

    it('should set aria-label when provided', () => {
      fixture.componentRef.setInput('ariaLabel', 'Select payment method');
      fixture.detectChanges();
      expect(inputElement.getAttribute('aria-label')).toBe('Select payment method');
    });

    it('should set aria-labelledby when provided', () => {
      fixture.componentRef.setInput('ariaLabelledBy', 'external-label');
      fixture.detectChanges();
      expect(inputElement.getAttribute('aria-labelledby')).toBe('external-label');
    });

    it('should set aria-describedby when provided', () => {
      fixture.componentRef.setInput('ariaDescribedBy', 'help-text');
      fixture.detectChanges();
      expect(inputElement.getAttribute('aria-describedby')).toBe('help-text');
    });

    it('should set aria-required when required', () => {
      fixture.componentRef.setInput('required', true);
      fixture.detectChanges();
      expect(inputElement.getAttribute('aria-required')).toBe('true');
    });

    it('should set aria-invalid when error', () => {
      fixture.componentRef.setInput('error', true);
      fixture.detectChanges();
      expect(inputElement.getAttribute('aria-invalid')).toBe('true');
    });

    it('should set aria-disabled when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(inputElement.getAttribute('aria-disabled')).toBe('true');
    });
  });

  describe('Checked model (since 4.0: a single radio is no form field)', () => {
    it('shows the checked model and clears it', () => {
      component.checked.set(true);
      fixture.detectChanges();
      expect(inputElement.checked).toBe(true);
      component.checked.set(false);
      fixture.detectChanges();
      expect(inputElement.checked).toBe(false);
    });

    it('is disabled by its disabled input', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(inputElement.disabled).toBe(true);
      fixture.componentRef.setInput('disabled', false);
      fixture.detectChanges();
      expect(inputElement.disabled).toBe(false);
    });
  });

  describe('Keyboard Navigation', () => {
    it('should be focusable', () => {
      inputElement.focus();
      expect(document.activeElement).toBe(inputElement);
    });

    it('should not be focusable when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(inputElement.tabIndex).toBe(-1);
    });
  });

  describe('Visual Feedback', () => {
    it('should have checked CSS class when checked', () => {
      fixture.componentRef.setInput('value', 'test');
      component.checked.set(true);
      fixture.detectChanges();
      expect(labelElement.classList).toContain('radio-checked');
    });

    it('should remove checked CSS class when unchecked', () => {
      fixture.componentRef.setInput('value', 'test');
      component.checked.set(true);
      fixture.detectChanges();
      expect(labelElement.classList).toContain('radio-checked');

      component.checked.set(false);
      fixture.detectChanges();
      expect(labelElement.classList).not.toContain('radio-checked');
    });
  });

  describe('Help Text', () => {
    it('should display help text', () => {
      fixture.componentRef.setInput('helperText', 'Select one option');
      fixture.detectChanges();

      const helpElement = fixture.debugElement.query(By.css('.radio-help-text'));
      expect(helpElement).toBeTruthy();
      expect(helpElement.nativeElement.textContent.trim()).toBe('Select one option');
    });

    it('should not display help text when empty', () => {
      fixture.componentRef.setInput('helperText', '');
      fixture.detectChanges();

      const helpElement = fixture.debugElement.query(By.css('.radio-help-text'));
      expect(helpElement).toBeFalsy();
    });
  });

  describe('Required State', () => {
    it('should not be required by default', () => {
      expect(component.required()).toBe(false);
      expect(inputElement.required).toBe(false);
    });

    it('should apply required attribute', () => {
      fixture.componentRef.setInput('required', true);
      fixture.detectChanges();
      expect(inputElement.required).toBe(true);
      expect(component.required()).toBe(true);
    });

    it('should have required CSS class', () => {
      fixture.componentRef.setInput('required', true);
      fixture.detectChanges();
      expect(labelElement.classList).toContain('radio-required');
    });
  });

  describe('Radio Group Behavior', () => {
    it('should uncheck other radios in same group', () => {
      const fixture1 = TestBed.createComponent(RadioComponent);
      const fixture2 = TestBed.createComponent(RadioComponent);

      fixture1.componentRef.setInput('name', 'test-group');
      fixture1.componentRef.setInput('value', 'option-1');
      fixture2.componentRef.setInput('name', 'test-group');
      fixture2.componentRef.setInput('value', 'option-2');

      fixture1.detectChanges();
      fixture2.detectChanges();

      const input1 = fixture1.debugElement.query(By.css('input')).nativeElement;
      const input2 = fixture2.debugElement.query(By.css('input')).nativeElement;

      // Add both inputs to DOM for native radio group behavior
      document.body.appendChild(input1);
      document.body.appendChild(input2);

      input1.click();
      expect(input1.checked).toBe(true);
      expect(input2.checked).toBe(false);

      input2.click();
      expect(input1.checked).toBe(false);
      expect(input2.checked).toBe(true);

      // Cleanup
      document.body.removeChild(input1);
      document.body.removeChild(input2);
    });
  });

  describe('Declarative inputs', () => {
    it('should accept checked as an input', () => {
      fixture.componentRef.setInput('checked', true);
      fixture.detectChanges();
      expect(inputElement.checked).toBe(true);
      expect(labelElement.classList).toContain('radio-checked');
    });

    it('should accept disabled as an input', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(inputElement.disabled).toBe(true);
      expect(component.isDisabled()).toBe(true);
    });

    it('should follow the disabled input both ways', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(inputElement.disabled).toBe(true);

      fixture.componentRef.setInput('disabled', false);
      fixture.detectChanges();
      expect(inputElement.disabled).toBe(false);
    });

    it('should let the checked model override a checked input binding', () => {
      fixture.componentRef.setInput('checked', true);
      fixture.componentRef.setInput('value', 'a');
      fixture.detectChanges();
      component.checked.set(false);
      fixture.detectChanges();
      expect(inputElement.checked).toBe(false);
    });
  });

  describe('Described-by wiring', () => {
    it('should link help text via aria-describedby', () => {
      fixture.componentRef.setInput('helperText', 'Some help');
      fixture.detectChanges();
      const help = fixture.nativeElement.querySelector('.radio-help-text');
      expect(help.id).toBe(`${component.controlId()}-help`);
      expect(inputElement.getAttribute('aria-describedby')).toBe(help.id);
    });

    it('should link error message via aria-describedby and set aria-invalid', () => {
      fixture.componentRef.setInput('error', true);
      fixture.componentRef.setInput('errorMessage', 'Nope');
      fixture.detectChanges();
      const err = fixture.nativeElement.querySelector('.radio-error-message');
      expect(err.id).toBe(`${component.controlId()}-error`);
      expect(inputElement.getAttribute('aria-describedby')).toBe(err.id);
      expect(inputElement.getAttribute('aria-invalid')).toBe('true');
    });

    it('should keep consumer-supplied aria-describedby ids', () => {
      fixture.componentRef.setInput('ariaDescribedBy', 'ext');
      fixture.componentRef.setInput('helperText', 'Some help');
      fixture.detectChanges();
      expect(inputElement.getAttribute('aria-describedby')).toBe(`ext ${component.controlId()}-help`);
    });
  });
});

describe('RadioComponent group without a form control', () => {
  let fixture: ComponentFixture<UnboundGroupHostComponent>;
  let host: UnboundGroupHostComponent;
  let inputs: HTMLInputElement[];
  let labels: HTMLLabelElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [UnboundGroupHostComponent] }).compileComponents();
    fixture = TestBed.createComponent(UnboundGroupHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
    inputs = Array.from(fixture.nativeElement.querySelectorAll('input[type="radio"]'));
    labels = Array.from(fixture.nativeElement.querySelectorAll('label'));
  });

  it('should show only the last clicked radio as checked (click A then B)', () => {
    inputs[0].click();
    fixture.detectChanges();
    expect(labels[0].classList).toContain('radio-checked');

    inputs[1].click();
    fixture.detectChanges();
    expect(labels[0].classList).not.toContain('radio-checked');
    expect(labels[1].classList).toContain('radio-checked');
    expect(labels[2].classList).not.toContain('radio-checked');
    expect(inputs[0].checked).toBe(false);
    expect(inputs[1].checked).toBe(true);
  });

  it('should emit checkedChange on the newly checked and the unchecked sibling', () => {
    inputs[0].click();
    inputs[1].click();
    fixture.detectChanges();
    expect(host.log.mock.calls).toEqual([
      ['a', true],
      ['b', true],
      ['a', false],
    ]);
  });

  it('should not touch radios of another group', () => {
    inputs[3].click();
    fixture.detectChanges();
    inputs[0].click();
    fixture.detectChanges();
    expect(labels[3].classList).toContain('radio-checked');
    expect(labels[0].classList).toContain('radio-checked');
  });

  it('should emit valueChange with the radio value', () => {
    inputs[2].click();
    fixture.detectChanges();
    expect(host.selected()).toBe('c');
  });

  it('should honour a disabled binding', () => {
    host.cDisabled.set(true);
    fixture.detectChanges();
    expect(inputs[2].disabled).toBe(true);
    expect(labels[2].classList).toContain('radio-disabled');
  });
});

describe('RadioComponent group bound to a FormControl', () => {
  let fixture: ComponentFixture<FormGroupHostComponent>;
  let host: FormGroupHostComponent;
  let inputs: HTMLInputElement[];
  let labels: HTMLLabelElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FormGroupHostComponent] }).compileComponents();
    fixture = TestBed.createComponent(FormGroupHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
    inputs = Array.from(fixture.nativeElement.querySelectorAll('input[type="radio"]'));
    labels = Array.from(fixture.nativeElement.querySelectorAll('label'));
  });

  it('should render the initial control value', () => {
    expect(inputs[1].checked).toBe(true);
    expect(labels[1].classList).toContain('radio-checked');
    expect(labels[0].classList).not.toContain('radio-checked');
  });

  it('should follow setValue and reset', () => {
    host.control.setValue('c');
    fixture.detectChanges();
    expect(labels[2].classList).toContain('radio-checked');
    expect(labels[1].classList).not.toContain('radio-checked');

    host.control.reset();
    fixture.detectChanges();
    expect(labels.some((l) => l.classList.contains('radio-checked'))).toBe(false);
  });

  it('should push a click into the control and unmark the previous radio', () => {
    inputs[0].click();
    fixture.detectChanges();
    expect(host.control.value).toBe('a');
    expect(labels[0].classList).toContain('radio-checked');
    expect(labels[1].classList).not.toContain('radio-checked');
  });

  it('should disable all radios when the control is disabled', () => {
    host.control.disable();
    fixture.detectChanges();
    expect(inputs.every((i) => i.disabled)).toBe(true);
  });
});

describe('RadioComponent forced colours (3.42)', () => {
  it('draws the dot in CanvasText, GrayText when disabled (Canvas circle stays)', () => {
    const css = compile(resolve(__dirname, 'radio.component.scss')).css;
    const forced = css.slice(css.indexOf('@media (forced-colors: active)'));
    expect(forced).toMatch(
      /^@media \(forced-colors: active\) \{\s*\.radio-dot \{\s*background-color: CanvasText;\s*forced-color-adjust: none;\s*\}\s*\.radio-disabled \.radio-dot \{\s*background-color: GrayText;\s*\}\s*\}/,
    );
  });
});
