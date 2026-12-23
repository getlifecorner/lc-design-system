import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { SelectComponent } from '@lifecorner/angular-ui-kit/select';

@Component({
  imports: [SelectComponent, ReactiveFormsModule],
  template: `<lc-select label="Group" [options]="options" [searchable]="true" [formControl]="group" />`,
})
class Host {
  readonly options = [
    { value: 'net', label: 'Network' },
    { value: 'app', label: 'Applications' },
  ];
  readonly group = new FormControl<string | null>(null);
}

async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('lc-select in forms (4.0)', () => {
  it('is not touched when the focus moves on into its own search field', async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const { group } = fixture.componentInstance;
    const trigger = (fixture.nativeElement as HTMLElement).querySelector('[role=combobox]') as HTMLElement;
    trigger.click();
    await settle(fixture);
    const search = document.querySelector('.cdk-overlay-container input') as HTMLInputElement;
    expect(search).not.toBeNull();
    trigger.dispatchEvent(new FocusEvent('blur', { relatedTarget: search }));
    expect(group.touched).toBe(false);
    (document.querySelector('[role=option]') as HTMLElement).click();
    await settle(fixture);
    trigger.dispatchEvent(new FocusEvent('blur'));
    expect([group.value, group.touched]).toEqual(['net', true]);
  });
});
