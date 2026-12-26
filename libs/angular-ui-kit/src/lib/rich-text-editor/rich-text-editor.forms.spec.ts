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

describe('lc-rich-text-editor label, name and helper text (4.0)', () => {
  async function field(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(RichTextEditorComponent);
    document.body.appendChild(fixture.nativeElement);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    await settle(fixture);
    const host = fixture.nativeElement as HTMLElement;
    return { fixture, host, surface: () => host.querySelector('[role=textbox], textarea') as HTMLElement, label: () => host.querySelector('label') };
  }
  const texts = (host: HTMLElement, ids: string | null) => ids && host.querySelector(`[id="${ids}"]`)?.textContent?.trim();

  it('names the surface by the label in every mode, and a click on it puts the caret there', async () => {
    const { fixture, host, surface, label } = await field({ label: 'Signature' });
    for (const mode of ['rich', 'markdown', 'split']) {
      fixture.componentRef.setInput('mode', mode);
      await settle(fixture);
      expect([mode, texts(host, surface().getAttribute('aria-labelledby')), surface().hasAttribute('aria-label')]).toEqual([mode, 'Signature', false]);
      label()?.click();
      expect([mode, document.activeElement === surface()]).toEqual([mode, true]);
      surface().blur();
    }
  });

  it('without a label takes ariaLabel, and without both the words of the surface, as before', async () => {
    const { fixture, surface, label } = await field({ ariaLabel: 'Note for the site' });
    expect(label()).toBeNull();
    expect([surface().getAttribute('aria-label'), surface().hasAttribute('aria-labelledby')]).toEqual(['Note for the site', false]);
    fixture.componentRef.setInput('ariaLabel', undefined);
    await settle(fixture);
    expect(surface().getAttribute('aria-label')).toBe('Start typing...');
    fixture.componentRef.setInput('mode', 'markdown');
    await settle(fixture);
    expect(surface().getAttribute('aria-label')).toBe('Markdown editor');
  });

  it('describes the surface by the helper text until an error message takes its place', async () => {
    const { fixture, host, surface } = await field({ helperText: 'Stands below every e-mail.', showWordCount: false });
    expect(texts(host, surface().getAttribute('aria-describedby'))).toBe('Stands below every e-mail.');
    fixture.componentRef.setInput('errors', [{ message: 'Write a signature.' }]);
    await settle(fixture);
    expect(texts(host, surface().getAttribute('aria-describedby'))).toBe('Write a signature.');
    expect(host.textContent).not.toContain('Stands below');
    // 4.1: the message stands in the row of the helper text, so the row is there without the counters too.
    expect(host.querySelector('.lc-rich-text-editor__footer')?.textContent?.trim()).toBe('Write a signature.');
  });

  it('shows the error in the footer row, before the counters, where the helper text stood (4.1)', async () => {
    const { fixture, host } = await field({ helperText: 'Stands below every e-mail.' });
    const row = () => Array.from(host.querySelector('.lc-rich-text-editor__footer')?.children ?? []).map((part) => part.className);
    expect(row()).toEqual(['lc-rich-text-editor__helper', 'lc-rich-text-editor__counts']);
    fixture.componentRef.setInput('error', 'Write a signature.');
    await settle(fixture);
    expect(row()).toEqual(['lc-rich-text-editor__error', 'lc-rich-text-editor__counts']);
    expect(host.querySelectorAll('lc-field-error').length).toBe(1);
    fixture.componentRef.setInput('error', undefined);
    fixture.componentRef.setInput('helperText', undefined);
    fixture.componentRef.setInput('showWordCount', false);
    await settle(fixture);
    expect(host.querySelector('.lc-rich-text-editor__footer')).toBeNull();
  });

  it('shows the * after the label of a required field, hidden from screen readers', async () => {
    const { fixture, label } = await field({ label: 'Signature', required: true });
    expect(label()?.querySelector('[aria-hidden="true"]')?.textContent).toBe('*');
    fixture.componentRef.setInput('showRequiredIndicator', false);
    await settle(fixture);
    expect(label()?.textContent).toBe('Signature');
  });
});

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
