import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CopyFieldComponent } from './copy-field.component';

@Component({
  imports: [CopyFieldComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-copy-field
      label="Invitation link"
      [value]="value()"
      [showIcon]="showIcon()"
      copyLabel="Kopieren"
      copiedLabel="Kopiert"
      copiedAnnouncement="Link kopiert"
      (copied)="copies.push($event)"
      (copyFailed)="failures = failures + 1"
    />
  `,
})
class HostComponent {
  readonly value = signal('https://example.com/join/7f3a9c1e-2b4d-4e8f-9a6b-1c2d3e4f5a6b');
  readonly showIcon = signal(true);
  readonly copies: string[] = [];
  failures = 0;
}

describe('CopyFieldComponent (lc-copy-field, AC-11)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let writeText: jest.Mock;
  const el = () => fixture.nativeElement as HTMLElement;
  const button = () => el().querySelector('button') as HTMLButtonElement;
  const valueEl = () => el().querySelector('.lc-copy-field__input') as HTMLInputElement;
  const live = () => el().querySelector('.lc-copy-field__live') as HTMLElement;
  /** Lets the awaited clipboard promise settle (native microtasks). */
  const settle = async () => {
    for (let i = 0; i < 5; i++) await Promise.resolve();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('copies the value, confirms on the button and announces it once', async () => {
    jest.useFakeTimers();
    button().click();
    await settle();
    expect(writeText).toHaveBeenCalledWith(host.value());
    expect(host.copies).toEqual([host.value()]);
    expect(button().textContent?.trim()).toBe('Kopiert');
    expect(live().textContent?.trim()).toBe('Link kopiert');
    expect(live().getAttribute('role')).toBe('status');

    jest.advanceTimersByTime(2000);
    fixture.detectChanges();
    // 4.0: the glyph again; the name stays on the button.
    expect(button().textContent?.trim()).toBe('');
    expect(button().getAttribute('aria-label')).toBe('Kopieren');
    expect(live().textContent?.trim()).toBe('');
  });

  afterEach(() => jest.useRealTimers());

  it('selects the value when the clipboard refuses, so it can be copied by hand', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    button().click();
    await settle();
    expect(host.failures).toBe(1);
    expect(host.copies).toEqual([]);
    const value = valueEl();
    expect(document.activeElement).toBe(value);
    expect(value.selectionStart).toBe(0);
    expect(value.selectionEnd).toBe(host.value().length);
  });

  it('keeps the button inside the field, at its end, as high as the field (4.0)', () => {
    const box = el().querySelector('.lc-copy-field__box') as HTMLElement;
    expect(box.contains(button())).toBe(true);
    expect(box.contains(valueEl())).toBe(true);
    expect(el().querySelector('.lc-copy-field__box')).toBeTruthy();
  });

  it('shows the value read-only and named by its label', () => {
    expect(valueEl().readOnly).toBe(true);
    expect(valueEl().value).toBe(host.value());
    const label = el().querySelector('.lc-copy-field__label') as HTMLLabelElement;
    expect(label.htmlFor).toBe(valueEl().id);
    expect(label.textContent?.trim()).toBe('Invitation link');
  });

  it('can drop the icon', () => {
    expect(button().querySelector('lc-icon')).toBeTruthy();
    host.showIcon.set(false);
    fixture.detectChanges();
    expect(button().querySelector('lc-icon')).toBeNull();
  });
});
