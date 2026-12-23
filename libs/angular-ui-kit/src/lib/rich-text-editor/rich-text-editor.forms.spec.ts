import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';
import { RichTextEditorComponent } from '@lifecorner/angular-ui-kit/rich-text-editor';

@Component({
  imports: [RichTextEditorComponent, FormField],
  template: `<lc-rich-text-editor [formField]="f.note" (valueChange)="values.push($event)" />`,
})
class Host {
  readonly values: string[] = [];
  readonly model = signal<{ note: string }>({ note: '1. **First**' });
  readonly f = form(this.model);
}

async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}
async function open() {
  const fixture = TestBed.createComponent(Host);
  await settle(fixture);
  const host = fixture.nativeElement as HTMLElement;
  return { fixture, host, it: fixture.componentInstance, rich: () => host.querySelector('.lc-rich-text-editor__rich') as HTMLElement };
}

describe('lc-rich-text-editor in forms (4.0)', () => {
  it('renders a value from outside, also in the rich text', async () => {
    const { fixture, it: host, rich } = await open();
    expect(rich().querySelector('strong')?.textContent).toBe('First');
    host.model.set({ note: '*Second*' });
    await settle(fixture);
    expect(rich().querySelector('em')?.textContent).toBe('Second');
    expect(host.values).toEqual([]);
  });

  it('leaves the text of the user alone, so the caret stays', async () => {
    const { fixture, it: host, rich } = await open();
    const text = document.createTextNode('typed');
    rich().replaceChildren(text);
    rich().dispatchEvent(new Event('input', { bubbles: true }));
    await settle(fixture);
    expect([host.model().note, host.values]).toEqual(['typed', ['typed']]);
    expect(rich().firstChild).toBe(text);
  });

  it('does not change the value when only the mode changes', async () => {
    const { fixture, host, it: component } = await open();
    const modes = Array.from(host.querySelectorAll<HTMLElement>('.lc-rich-text-editor__mode-btn'));
    for (const mode of [modes[1], modes[2], modes[0], modes[1]]) {
      mode.click();
      await settle(fixture);
    }
    expect([component.model().note, component.values, component.f.note().dirty()]).toEqual(['1. **First**', [], false]);
    expect(host.querySelector('textarea')?.value).toBe('1. **First**');
  });

  it('is touched when the focus leaves the text and its toolbar, not between them', async () => {
    const { host, it: component, rich } = await open();
    const bold = host.querySelector('.lc-rich-text-editor__toolbar-btn') as HTMLElement;
    rich().dispatchEvent(new FocusEvent('blur', { relatedTarget: bold }));
    expect(component.f.note().touched()).toBe(false);
    bold.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(component.f.note().touched()).toBe(true);
  });
});

@Component({
  imports: [RichTextEditorComponent, FormField],
  template: `<lc-rich-text-editor [formField]="f.body" />`,
})
class RequiredHost {
  readonly model = signal<{ body: string }>({ body: '' });
  readonly f = form(this.model, (p) => {
    required(p.body, { message: 'Write the description.' });
  });
}

describe('lc-rich-text-editor required and errors (4.0)', () => {
  it('sets aria-required on the editing surface from the schema', async () => {
    const fixture = TestBed.createComponent(RequiredHost);
    await settle(fixture);
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.lc-rich-text-editor__rich')?.getAttribute('aria-required')).toBe('true');
  });

  it('shows the error after the user has left the field, and marks the frame', async () => {
    const fixture = TestBed.createComponent(RequiredHost);
    await settle(fixture);
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('lc-field-error')).toBeNull();
    const rich = host.querySelector('.lc-rich-text-editor__rich') as HTMLElement;
    rich.dispatchEvent(new FocusEvent('blur', { relatedTarget: null }));
    await settle(fixture);
    expect(host.querySelector('lc-field-error')?.textContent).toContain('Write the description.');
    expect(host.querySelector('.lc-rich-text-editor--error')).toBeTruthy();
    expect(rich.getAttribute('aria-invalid')).toBe('true');
  });
});
