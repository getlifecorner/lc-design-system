import { TestBed } from '@angular/core/testing';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';

describe('lc-input inputmode (4.0)', () => {
  it('is on the native field, and absent by default', () => {
    const fixture = TestBed.createComponent(InputComponent);
    fixture.componentRef.setInput('label', 'Postcode');
    fixture.detectChanges();
    const field = (fixture.nativeElement as HTMLElement).querySelector('input');
    expect(field?.hasAttribute('inputmode')).toBe(false);
    fixture.componentRef.setInput('inputmode', 'numeric');
    fixture.detectChanges();
    expect(field?.getAttribute('inputmode')).toBe('numeric');
  });
});
