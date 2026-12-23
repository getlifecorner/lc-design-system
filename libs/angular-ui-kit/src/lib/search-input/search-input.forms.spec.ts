import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { SearchInputComponent } from '@lifecorner/angular-ui-kit/search-input';

@Component({
  imports: [SearchInputComponent, ReactiveFormsModule],
  template: `<lc-search-input [formControl]="query" (searchSubmit)="submitted.push($event)" />`,
})
class Host {
  readonly query = new FormControl<string | null>('paper');
  readonly submitted: string[] = [];
}

describe('lc-search-input in forms (4.0)', () => {
  it('is touched when the focus leaves the field and its clear button, not between them', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const clear = host.querySelector('.search-input__clear') as HTMLButtonElement;
    host.querySelector('input')?.dispatchEvent(new FocusEvent('blur', { relatedTarget: clear }));
    expect(fixture.componentInstance.query.touched).toBe(false);
    clear.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.query.value).toBe('');
    host.querySelector('input')?.dispatchEvent(new FocusEvent('blur'));
    expect(fixture.componentInstance.query.touched).toBe(true);
  });

  it('submits an empty text for null', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.query.setValue(null);
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector('input')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(fixture.componentInstance.submitted).toEqual(['']);
  });
});
