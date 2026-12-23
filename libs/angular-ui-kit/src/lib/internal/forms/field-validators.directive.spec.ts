import { Component, Directive, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AsyncValidator, FormControl, FormsModule, NG_ASYNC_VALIDATORS, NG_VALIDATORS, NgModel, ReactiveFormsModule, Validator } from '@angular/forms';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';

/** A validator directive of the consumer, and one that asks a server. */
@Directive({ selector: '[lcNoDigits]', providers: [{ provide: NG_VALIDATORS, useExisting: NoDigitsDirective, multi: true }] })
class NoDigitsDirective implements Validator {
  validate = ({ value }: { value: unknown }) => (/\d/.test(String(value)) ? { digits: true } : null);
}
@Directive({ selector: '[lcFree]', providers: [{ provide: NG_ASYNC_VALIDATORS, useExisting: FreeDirective, multi: true }] })
class FreeDirective implements AsyncValidator {
  validate = ({ value }: { value: unknown }) => Promise.resolve(value === 'taken' ? { taken: true } : null);
}

@Component({
  imports: [InputComponent, FormsModule],
  template: `<lc-input label="Name" [required]="must()" minlength="3" [(ngModel)]="name" />`,
})
class ModelHost {
  readonly must = signal(true);
  readonly name = signal('');
  readonly control = viewChild.required(NgModel);
}

@Component({
  imports: [InputComponent, ReactiveFormsModule, NoDigitsDirective, FreeDirective],
  template: `@if (shown()) {<lc-input label="Name" lcNoDigits lcFree [formControl]="control()" />}`,
})
class ReactiveHost {
  readonly shown = signal(true);
  readonly control = signal(new FormControl('a1'));
}

async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('validator directives on a field of the kit', () => {
  it('validates with required and minlength and follows a changed [required]', async () => {
    const fixture = TestBed.createComponent(ModelHost);
    await settle(fixture);
    const { control, must, name } = fixture.componentInstance;
    expect(control().errors).toEqual({ required: true });
    must.set(false);
    await settle(fixture);
    expect(control().errors).toBeNull();
    name.set('ab');
    await settle(fixture);
    expect(control().errors).toEqual({ minlength: { requiredLength: 3, actualLength: 2 } });
    name.set('abc');
    await settle(fixture);
    expect(control().errors).toBeNull();
  });

  it('takes the consumer’s own directives, also one that answers later', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    const { control } = fixture.componentInstance;
    await settle(fixture);
    expect(control().errors).toEqual({ digits: true });
    control().setValue('taken');
    await settle(fixture);
    expect(control().errors).toEqual({ taken: true });
    control().setValue('free');
    await settle(fixture);
    expect(control().errors).toBeNull();
  });

  it('reports no change of the value while it sets up', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    const values: unknown[] = [];
    fixture.componentInstance.control().valueChanges.subscribe((value) => values.push(value));
    await settle(fixture);
    expect(values).toEqual([]);
  });

  it('leaves a control that is no longer bound, and one whose field is gone', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    await settle(fixture);
    const first = fixture.componentInstance.control();
    const second = new FormControl('b2');
    fixture.componentInstance.control.set(second);
    await settle(fixture);
    first.updateValueAndValidity();
    expect([first.errors, second.errors]).toEqual([null, { digits: true }]);
    fixture.componentInstance.shown.set(false);
    await settle(fixture);
    second.updateValueAndValidity();
    expect(second.errors).toBeNull();
  });
});
