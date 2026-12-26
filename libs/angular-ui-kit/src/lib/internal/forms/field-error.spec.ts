import { signal } from '@angular/core';
import { FieldErrors, shownFieldError } from './field-error';

const missing: FieldErrors = [{ kind: 'required', message: 'Enter a subject' }];

describe('shownFieldError', () => {
  const field = (errors: FieldErrors, invalid: boolean, touched: boolean, error?: string) =>
    shownFieldError(signal(errors), signal(invalid), signal(touched), signal(error))();

  it('hides the error of a form until the user has been in the field', () => {
    expect(field(missing, true, false)).toEqual({ shown: false, message: '' });
    expect(field(missing, true, true)).toEqual({ shown: true, message: 'Enter a subject' });
  });

  it('shows errors at once without a form (touched stays true), as in 3.x', () => {
    expect(field([], true, true)).toEqual({ shown: true, message: '' });
    expect(field(missing, false, true)).toEqual({ shown: true, message: 'Enter a subject' });
  });

  it('takes the first error with a message, and none without', () => {
    expect(field([{ kind: 'a' }, { kind: 'b', message: 'Second' }], true, true).message).toBe('Second');
    expect(field([{ kind: 'a' }], true, true)).toEqual({ shown: true, message: '' });
  });

  it('shows nothing for a valid field', () => {
    expect(field([], false, true)).toEqual({ shown: false, message: '' });
  });

  it('shows a set `error` at once, before the user has been in the field, and before the form', () => {
    expect(field([], false, false, 'Not in this period')).toEqual({ shown: true, message: 'Not in this period' });
    expect(field(missing, true, true, 'Not in this period').message).toBe('Not in this period');
  });

  it('takes an empty `error` as none', () => {
    expect(field([], false, true, '')).toEqual({ shown: false, message: '' });
    expect(field(missing, true, true, '').message).toBe('Enter a subject');
  });

  it('works without the fourth parameter, for a field with no `error`', () => {
    expect(shownFieldError(signal(missing), signal(true), signal(true))().message).toBe('Enter a subject');
  });
});
