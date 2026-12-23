import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { provideAnimations } from '@angular/platform-browser/animations';
import { SelectComponent } from './select.component';

/**
 * The value model and the form bindings of lc-select (4.0): `value` is a model,
 * `[formControl]` and `[formField]` both write it and read it back, `touch` fires
 * once the focus has left the field.
 */
describe('lc-select value and form bindings (4.0)', () => {
  const testOptions = [
    { value: '1', label: 'Option 1' },
    { value: '2', label: 'Option 2' },
    { value: '3', label: 'Option 3' },
  ];

  let fixture: ComponentFixture<SelectComponent>;
  let component: SelectComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectComponent, ReactiveFormsModule],
      providers: [provideAnimations()],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('options', testOptions);
    fixture.detectChanges();
  });

  it('takes a value from outside through the value model', () => {
    component.value.set('2');
    expect(component.value()).toBe('2');
    expect(component.selectedLabel()).toBe('Option 2');
  });

  it('emits the new value through value.subscribe when the user chooses', () => {
    const changes = jest.fn();
    component.value.subscribe(changes);
    component.selectOption(testOptions[1]);
    expect(changes).toHaveBeenCalledWith('2');
    expect(component.value()).toBe('2');
  });

  it('emits touch when the focus leaves the field', () => {
    const touched = jest.fn();
    component.touch.subscribe(touched);
    component.onBlur();
    expect(touched).toHaveBeenCalled();
  });

  it('is disabled through its input', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(component.disabled()).toBe(true);
    const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
    expect(trigger.getAttribute('aria-disabled')).toBe('true');
  });

  it('works with a reactive FormControl in both directions', () => {
    @Component({
      imports: [SelectComponent, ReactiveFormsModule],
      template: `<lc-select [formControl]="control" [options]="options" />`,
    })
    class Host {
      control = new FormControl<string | null>(null);
      options = testOptions;
    }
    const host = TestBed.createComponent(Host);
    host.detectChanges();
    expect(host.componentInstance.control.value).toBeNull();
    host.componentInstance.control.setValue('3');
    host.detectChanges();
    expect(host.nativeElement.querySelector('lc-select')).toBeTruthy();
    const selectInstance = host.debugElement.children[0].componentInstance as SelectComponent;
    expect(selectInstance.value()).toBe('3');
    selectInstance.selectOption(testOptions[0]);
    expect(host.componentInstance.control.value).toBe('1');
  });

  it('works with a Signal Form field and shows its required error after touch', async () => {
    @Component({
      imports: [SelectComponent, FormField],
      template: `<lc-select [formField]="f.choice" [options]="options" label="Choice" />`,
    })
    class FormHost {
      options = testOptions;
      readonly model = signal<{ choice: string | null }>({ choice: null });
      readonly f = form(this.model, (p) => required(p.choice, { message: 'Pick one' }));
    }
    const host = TestBed.createComponent(FormHost);
    host.detectChanges();
    await host.whenStable();
    const selectInstance = host.debugElement.children[0].componentInstance as SelectComponent;
    expect(selectInstance.value()).toBeNull();
    selectInstance.touch.emit();
    host.detectChanges();
    expect(host.nativeElement.textContent).toContain('Pick one');
  });
});
