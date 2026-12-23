import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, FormField, minLength } from '@angular/forms/signals';
import { VerificationCodeInputComponent } from '@lifecorner/angular-ui-kit/verification-code-input';

@Component({
  imports: [VerificationCodeInputComponent, FormField],
  template: `<lc-verification-code-input label="Code" [length]="length()" [formField]="f.code" (valueChange)="codes.push($event)" />`,
})
class Host {
  readonly length = signal(4);
  readonly codes: string[] = [];
  readonly model = signal<{ code: string }>({ code: '' });
  readonly f = form(this.model, (p) => minLength(p.code, 4, { message: 'Enter all digits' }));
}

async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}
async function open() {
  const fixture = TestBed.createComponent(Host);
  document.body.appendChild(fixture.nativeElement);
  await settle(fixture);
  const boxes = () => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('input'));
  const type = async (index: number, text: string) => {
    boxes()[index].value = text;
    boxes()[index].dispatchEvent(new Event('input', { bubbles: true }));
    await settle(fixture);
  };
  return { fixture, it: fixture.componentInstance, boxes, type, shown: () => boxes().map((box) => box.value) };
}

describe('lc-verification-code-input in forms (4.0)', () => {
  it('keeps a digit in its box while an earlier one is missing', async () => {
    const { it: host, type, shown } = await open();
    await type(0, '1');
    await type(2, '3');
    expect([shown(), host.model().code]).toEqual([['1', '', '3', ''], '13']);
    await type(1, '2');
    expect([shown(), host.model().code]).toEqual([['1', '2', '3', ''], '123']);
  });

  it('is touched when the focus leaves the boxes, or with the last digit', async () => {
    const { fixture, it: host, type, boxes } = await open();
    await type(0, '1');
    boxes()[0].dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: boxes()[1] }));
    expect(host.f.code().touched()).toBe(false);
    boxes()[1].dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await settle(fixture);
    expect(host.f.code().touched()).toBe(true);
    expect((fixture.nativeElement as HTMLElement).querySelector('[role=alert]')?.textContent).toContain('Enter all digits');
    host.f().reset();
    await type(1, '234');
    expect([host.f.code().touched(), host.model().code]).toEqual([true, '1234']);
  });

  it('reports a pasted code once, and a code of the form not at all', async () => {
    const { fixture, it: host, type, shown } = await open();
    host.model.set({ code: '12' });
    await settle(fixture);
    expect([shown(), host.codes]).toEqual([['1', '2', '', ''], []]);
    await type(0, '9876');
    expect([host.codes, host.model().code]).toEqual([['9876'], '9876']);
  });

  it('starts anew with another length', async () => {
    const { fixture, it: host, shown } = await open();
    host.model.set({ code: '1234' });
    await settle(fixture);
    host.length.set(6);
    await settle(fixture);
    expect(shown()).toEqual(['', '', '', '', '', '']);
    host.model.set({ code: '123456' });
    await settle(fixture);
    expect(shown().join('')).toBe('123456');
  });

  it('takes the focus into the first empty box', async () => {
    const { it: host, type, boxes } = await open();
    await type(0, '12');
    host.f.code().focusBoundControl();
    expect(document.activeElement).toBe(boxes()[2]);
  });
});
