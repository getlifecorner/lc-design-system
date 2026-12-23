import { AfterContentInit, Directive, DoCheck, OnDestroy, inject } from '@angular/core';
import { AbstractControl, AsyncValidator, NG_ASYNC_VALIDATORS, NG_VALIDATORS, NgControl, Validator } from '@angular/forms';

/**
 * Keeps the validator directives of `[formControl]` and `[(ngModel)]` working on
 * the kit's fields (since 4.0): `required`, `minlength`, `email`, `pattern` and
 * the consumer's own ones. Angular 22 installs them only for a field with a value
 * accessor and leaves them out for a `FormValueControl`, so
 * `<lc-input required [(ngModel)]="name" />` would always be valid.
 *
 * A host directive of every field. Its hooks run before those of the form
 * directive on the same element, so the control has its validators when Angular
 * validates it for the first time. A signal form (`[formField]`) has its rules in
 * the schema: nothing happens there.
 */
@Directive()
export class FieldValidatorsDirective implements DoCheck, AfterContentInit, OnDestroy {
  private readonly directive = inject(NgControl, { self: true, optional: true });
  private readonly validators: readonly unknown[] = [
    ...(inject<readonly unknown[]>(NG_VALIDATORS, { self: true, optional: true }) ?? []),
    ...(inject<readonly unknown[]>(NG_ASYNC_VALIDATORS, { self: true, optional: true }) ?? []),
  ];

  /** The control that has the validators. */
  private control: AbstractControl | null = null;

  /** The first validation is part of setting up: it is not reported as a change. */
  private settled = false;

  ngDoCheck(): void {
    // `[formControl]` can get another control at any time.
    const control = this.directive?.control;
    const next = control instanceof AbstractControl ? control : null;
    if (next === this.control) return;
    this.remove();
    this.control = next;
    if (next) this.install(next);
  }

  ngAfterContentInit(): void {
    this.settled = true;
  }

  ngOnDestroy(): void {
    this.remove();
  }

  private install(control: AbstractControl): void {
    const { validator, asyncValidator } = this.directive as NgControl;
    if (!validator && !asyncValidator) return;
    if (validator && !control.hasValidator(validator)) control.addValidators(validator);
    if (asyncValidator && !control.hasAsyncValidator(asyncValidator)) control.addAsyncValidators(asyncValidator);
    for (const entry of this.validators) {
      // A changed `[required]` or `[minlength]` validates again.
      (entry as Partial<Validator & AsyncValidator>).registerOnValidatorChange?.(() =>
        control.updateValueAndValidity({ emitEvent: this.settled }),
      );
    }
    control.updateValueAndValidity({ emitEvent: false });
  }

  private remove(): void {
    const { validator, asyncValidator } = this.directive ?? {};
    if (validator) this.control?.removeValidators(validator);
    if (asyncValidator) this.control?.removeAsyncValidators(asyncValidator);
  }
}
