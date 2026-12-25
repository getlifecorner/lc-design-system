import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SelectComponent } from './select.component';

/**
 * 3.65 (request 090): `ariaDescribedBy` adds elements outside the field to its
 * description, before the field's own helper or error text.
 */
@Component({
  standalone: true,
  imports: [SelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span id="outside">Decides who sees the task.</span>
    <lc-select ariaLabel="Project" [ariaDescribedBy]="ids()" [helperText]="helper()" [error]="error()" [options]="[]" />
  `,
})
class Host {
  readonly ids = signal<string | undefined>(undefined);
  readonly helper = signal('');
  readonly error = signal<string | undefined>(undefined);
}

describe('lc-select ariaDescribedBy (3.65, request 090)', () => {
  const setup = (state: { ids?: string; helper?: string; error?: string } = {}) => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.ids.set(state.ids);
    fixture.componentInstance.helper.set(state.helper ?? '');
    fixture.componentInstance.error.set(state.error);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const ids = root.querySelector('[role="combobox"]')?.getAttribute('aria-describedby') ?? null;
    return { ids, texts: ids?.split(' ').map((id) => root.querySelector(`[id="${id}"]`)?.textContent?.trim()) };
  };

  it('adds no attribute by default, and an empty value counts as none', () => {
    expect(setup().ids).toBeNull();
    expect(setup({ ids: '  ' }).ids).toBeNull();
  });

  it('describes the field by the outside element alone', () => {
    expect(setup({ ids: 'outside' }).ids).toBe('outside');
  });

  it('keeps the helper text and the error message after it', () => {
    expect(setup({ ids: 'outside', helper: 'Optional' }).texts).toEqual(['Decides who sees the task.', 'Optional']);
    expect(setup({ ids: 'outside', helper: 'Optional', error: 'Choose a project' }).texts).toEqual(['Decides who sees the task.', 'Choose a project']);
  });
});
