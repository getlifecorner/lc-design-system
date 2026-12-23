import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { RadioComponent, RadioGroupComponent } from '@lifecorner/angular-ui-kit/radio';

@Component({
  imports: [RadioComponent, RadioGroupComponent, FormField],
  template: `
    <lc-radio-group legend="Priority" [formField]="f.priority" [error]="own()">
      <lc-radio value="high" label="High" />
      <lc-radio value="low" label="Low" />
    </lc-radio-group>
  `,
})
class GroupHost {
  readonly own = signal('');
  readonly model = signal({ priority: '' });
  readonly f = form(this.model, (p) => required(p.priority, { message: 'Choose a priority' }));
}

@Component({ imports: [RadioComponent, ReactiveFormsModule, FormsModule, FormField], template: '' })
class RadioHost {
  readonly control = new FormControl('high');
  readonly f = form(signal({ v: 'high' }));
  v = 'high';
}

async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('radio buttons in forms (4.0)', () => {
  it('are touched when the focus leaves the group, not between two radios', async () => {
    const fixture = TestBed.createComponent(GroupHost);
    await settle(fixture);
    const [high, low] = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('input'));
    high.dispatchEvent(new FocusEvent('blur', { relatedTarget: low }));
    expect(fixture.componentInstance.f.priority().touched()).toBe(false);
    low.dispatchEvent(new FocusEvent('blur'));
    await settle(fixture);
    expect(fixture.componentInstance.f.priority().touched()).toBe(true);
    const alert = () => (fixture.nativeElement as HTMLElement).querySelector('[role=alert]')?.textContent?.trim();
    expect(alert()).toBe('Choose a priority');
    // `error` of the consumer goes before the message of the form.
    fixture.componentInstance.own.set('Ask the team first');
    await settle(fixture);
    expect(alert()).toBe('Ask the team first');
  });

  it.each(['[formControl]="control"', '[(ngModel)]="v"', '[formField]="f.v"'])('an lc-radio with %s points to the group', (binding) => {
    TestBed.overrideComponent(RadioHost, { set: { template: `<lc-radio value="high" label="High" ${binding} />` } });
    expect(() => TestBed.createComponent(RadioHost)).toThrow('to the lc-radio-group around the radios');
  });
});
