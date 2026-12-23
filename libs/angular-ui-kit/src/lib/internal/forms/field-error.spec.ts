import { signal } from '@angular/core';
import { FieldErrors, shownFieldError } from './field-error';

const missing: FieldErrors = [{ kind: 'required', message: 'Enter a subject' }];

describe('shownFieldError', () => {
  const field = (errors: FieldErrors, invalid: boolean, touched: boolean) =>
    shownFieldError(signal(errors), signal(invalid), signal(touched))();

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
});
