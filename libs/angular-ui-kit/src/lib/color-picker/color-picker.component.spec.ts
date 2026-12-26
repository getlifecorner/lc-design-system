import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { parseRgb, readableInk } from '@lifecorner/angular-ui-kit/internal/chart';
import { ColorPickerComponent } from './color-picker.component';

@Component({
  standalone: true,
  imports: [ColorPickerComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-color-picker
      [label]="label()"
      [swatches]="swatches()"
      [showInput]="showInput()"
      [disabled]="disabled()"
      (valueChange)="onColor($event)"
    />
  `,
})
class TestHostComponent {
  label = signal('');
  // The third one is the default value (4.0: the default brand colour, before #3b82f6).
  swatches = signal(['#ef4444', '#22c55e', '#1a6a79', '#000000']);
  showInput = signal(true);
  disabled = signal(false);
  lastColor: string | null = null;
  onColor(val: string) {
    this.lastColor = val;
  }
}

@Component({
  standalone: true,
  imports: [ColorPickerComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-color-picker label="Primary" [formControl]="primary" [swatches]="['#ef4444', '#22c55e']" />
    <lc-color-picker label="Secondary" [formControl]="secondary" [swatches]="['#ef4444', '#22c55e']" />
  `,
})
class FormHostComponent {
  primary = new FormControl<string>('#22c55e', { nonNullable: true });
  secondary = new FormControl<string>('#ef4444', { nonNullable: true });
}

describe('ColorPickerComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  const swatches = (): HTMLButtonElement[] => Array.from(fixture.nativeElement.querySelectorAll('.color-picker__swatch'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent, FormHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render swatches', () => {
    fixture.detectChanges();
    expect(swatches().length).toBe(4);
  });

  it('should emit color on swatch click', () => {
    fixture.detectChanges();
    swatches()[0].click();
    expect(host.lastColor).toBe('#ef4444');
  });

  it('should render native color input', () => {
    fixture.detectChanges();
    const native = fixture.nativeElement.querySelector('input[type="color"]');
    expect(native).toBeTruthy();
  });

  it('should render hex input when showInput is true', () => {
    fixture.detectChanges();
    const hexInput = fixture.nativeElement.querySelector('.color-picker__hex-input');
    expect(hexInput).toBeTruthy();
  });

  it('should not render hex input when showInput is false', () => {
    host.showInput.set(false);
    fixture.detectChanges();
    const hexInput = fixture.nativeElement.querySelector('.color-picker__hex-input');
    expect(hexInput).toBeNull();
  });

  it('should render label when provided', () => {
    host.label.set('Farbe wählen');
    fixture.detectChanges();
    const label = fixture.nativeElement.querySelector('.color-picker__label');
    expect(label.textContent.trim()).toBe('Farbe wählen');
  });

  it('should apply disabled class', () => {
    host.disabled.set(true);
    fixture.detectChanges();
    const picker = fixture.nativeElement.querySelector('.color-picker');
    expect(picker.classList).toContain('color-picker--disabled');
  });

  it('should not emit when disabled', () => {
    host.disabled.set(true);
    fixture.detectChanges();
    swatches()[0].click();
    expect(host.lastColor).toBeNull();
  });

  it('should mark selected swatch', () => {
    fixture.detectChanges();
    swatches()[2].click(); // #1a6a79
    fixture.detectChanges();
    expect(swatches()[2].classList).toContain('color-picker__swatch--selected');
  });

  describe('accessibility', () => {
    it('should link the label to the native colour input via for/id, unique per instance', () => {
      const formFixture = TestBed.createComponent(FormHostComponent);
      formFixture.detectChanges();
      const root: HTMLElement = formFixture.nativeElement;
      const labels = Array.from(root.querySelectorAll('label')) as HTMLLabelElement[];
      const natives = Array.from(root.querySelectorAll('input[type="color"]')) as HTMLInputElement[];
      expect(natives[0].id).toMatch(/^lc-color-picker-\d+$/);
      expect(natives[0].id).not.toBe(natives[1].id);
      expect(labels[0].htmlFor).toBe(natives[0].id);
      expect(labels[1].htmlFor).toBe(natives[1].id);
      // The visible label names the field — no competing aria-label.
      expect(natives[0].getAttribute('aria-label')).toBeNull();
    });

    it('should fall back to an aria-label on the native input when there is no label', () => {
      fixture.detectChanges();
      const native = fixture.nativeElement.querySelector('input[type="color"]') as HTMLInputElement;
      expect(native.getAttribute('aria-label')).toBe('Color picker');
      expect(fixture.nativeElement.querySelector('.color-picker__hex-input').getAttribute('aria-label')).toBe('Hex color value');
    });

    it('should expose the swatches as a radiogroup with aria-checked on the selected one', () => {
      fixture.detectChanges();
      const group = fixture.nativeElement.querySelector('.color-picker__swatches') as HTMLElement;
      expect(group.getAttribute('role')).toBe('radiogroup');
      for (const s of swatches()) expect(s.getAttribute('role')).toBe('radio');
      expect(swatches().map(s => s.getAttribute('aria-label'))).toEqual(['#ef4444', '#22c55e', '#1a6a79', '#000000']);
      // default value #1a6a79 is the third swatch
      expect(swatches().map(s => s.getAttribute('aria-checked'))).toEqual(['false', 'false', 'true', 'false']);
      expect(swatches().map(s => s.tabIndex)).toEqual([-1, -1, 0, -1]);

      swatches()[0].click();
      fixture.detectChanges();
      expect(swatches().map(s => s.getAttribute('aria-checked'))).toEqual(['true', 'false', 'false', 'false']);
      expect(swatches().map(s => s.tabIndex)).toEqual([0, -1, -1, -1]);
    });

    it('should move selection and focus with the arrow keys', () => {
      fixture.detectChanges();
      const first = swatches()[0];
      first.click();
      fixture.detectChanges();
      first.focus();
      const event = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });
      first.dispatchEvent(event);
      fixture.detectChanges();
      expect(event.defaultPrevented).toBe(true);
      expect(host.lastColor).toBe('#22c55e');
      expect(document.activeElement).toBe(swatches()[1]);

      swatches()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
      fixture.detectChanges();
      expect(host.lastColor).toBe('#000000');
      swatches()[3].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      fixture.detectChanges();
      expect(host.lastColor).toBe('#ef4444');
    });
  });

  describe('the palette (4.0)', () => {
    const own = (inputs: Record<string, unknown> = {}): ComponentFixture<ColorPickerComponent> => {
      const picker = TestBed.createComponent(ColorPickerComponent);
      for (const [name, value] of Object.entries(inputs)) picker.componentRef.setInput(name, value);
      picker.detectChanges();
      return picker;
    };
    const buttons = (picker: ComponentFixture<unknown>): HTMLButtonElement[] =>
      Array.from(picker.nativeElement.querySelectorAll('.color-picker__swatch'));
    const luminance = (hex: string): number => {
      const [r, g, b] = parseRgb(hex)!.map((c) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: string, b: string): number => {
      const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
      return (high + 0.05) / (low + 0.05);
    };

    it('has twelve named colours of at least 3:1 on white, and a check of at least 3:1 on each', () => {
      const picker = own();
      const colours = picker.componentInstance.swatches();
      const names = buttons(picker).map((b) => b.getAttribute('aria-label'));
      expect(colours.length).toBe(12);
      expect(new Set(names).size).toBe(12);
      expect(names.some((name) => name?.startsWith('#'))).toBe(false);
      for (const [i, colour] of colours.entries()) {
        expect([names[i], contrast(colour, '#ffffff') >= 3]).toEqual([names[i], true]);
        expect([names[i], contrast(colour, readableInk(colour, 3)!) >= 3]).toEqual([names[i], true]);
      }
    });

    it('puts dark ink on a light colour, so the check of a near white is visible', () => {
      const picker = own({ swatches: ['#fdf6d8', '#1a6a79'], value: '#fdf6d8' });
      const dot = buttons(picker)[0].querySelector<HTMLElement>('.color-picker__dot')!;
      expect(dot.querySelector('lc-icon')).toBeTruthy();
      expect(contrast('#fdf6d8', readableInk('#fdf6d8', 3)!)).toBeGreaterThanOrEqual(4.5);
      expect(dot.style.color).toBe('rgb(17, 24, 39)');
    });

    it('finds the chosen colour in upper and lower case', () => {
      const picker = own({ value: '#1A6A79' });
      expect(buttons(picker).filter((b) => b.getAttribute('aria-checked') === 'true').map((b) => b.title)).toEqual(['Petrol']);
      expect(buttons(picker).filter((b) => b.tabIndex === 0).map((b) => b.title)).toEqual(['Petrol']);
    });

    it('without the field ends in the dialog of the browser, which shows a colour of its own', () => {
      const picker = own({ showInput: false, label: 'Project colour', value: '#1a6a79' });
      const native = picker.nativeElement.querySelector('.color-picker__palette > input[type="color"]') as HTMLInputElement;
      expect(native.previousElementSibling?.getAttribute('role')).toBe('radiogroup');
      expect(native.classList).toContain('color-picker__native--dot');
      expect(native.classList).not.toContain('color-picker__native--own');
      expect(picker.nativeElement.querySelector('label').htmlFor).toBe(native.id);

      picker.componentRef.setInput('value', '#9a4f2e');
      picker.detectChanges();
      expect(native.classList).toContain('color-picker__native--own');
      expect(buttons(picker).some((b) => b.getAttribute('aria-checked') === 'true')).toBe(false);
      expect(buttons(picker)[0].tabIndex).toBe(0);
    });

    it('is described by the helper text, then by the error in its place (4.1)', () => {
      const picker = own({ label: 'Project colour', helperText: 'Marks the project in every list.' });
      const root = picker.nativeElement as HTMLElement;
      const parts = () => Array.from(root.querySelectorAll('.color-picker__swatches, .color-picker__hex-input, .color-picker__native'));
      const described = () => parts().map((part) => root.querySelector(`[id="${part.getAttribute('aria-describedby')}"]`)?.textContent?.trim());
      expect(parts().length).toBe(3);
      expect(described()).toEqual(Array(3).fill('Marks the project in every list.'));
      picker.componentRef.setInput('error', 'This colour is taken.');
      picker.detectChanges();
      expect(described()).toEqual(Array(3).fill('This colour is taken.'));
      expect(root.textContent).not.toContain('Marks the project');
    });
  });

  describe('the hex field (4.0)', () => {
    const hex = (): HTMLInputElement => fixture.nativeElement.querySelector('.color-picker__hex-input');
    const write = (text: string): void => {
      hex().value = text;
      hex().dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
    };
    const leave = (): void => {
      hex().dispatchEvent(new FocusEvent('blur'));
      fixture.detectChanges();
    };

    it('takes a value without the #', () => {
      fixture.detectChanges();
      write('2f8f5b');
      expect(host.lastColor).toBe('#2f8f5b');
    });

    it('reads a short value when the field is left, not while it is typed', () => {
      fixture.detectChanges();
      write('#abc');
      expect(host.lastColor).toBeNull();
      leave();
      expect(host.lastColor).toBe('#aabbcc');
      expect(hex().value).toBe('#aabbcc');
    });

    it('goes back to the colour in use when it is left unfinished', () => {
      fixture.detectChanges();
      write('#12');
      leave();
      expect(host.lastColor).toBeNull();
      expect(hex().value).toBe('#1a6a79');
    });

    it('shows no colour while the value is empty', () => {
      const picker = TestBed.createComponent(ColorPickerComponent);
      picker.componentRef.setInput('value', '');
      picker.detectChanges();
      expect(picker.nativeElement.querySelector('.color-picker__hex-input').value).toBe('');
      expect(picker.nativeElement.querySelector('.color-picker__native--empty')).toBeTruthy();
      expect(picker.nativeElement.querySelector('[aria-checked="true"]')).toBeNull();
    });
  });

  describe('forms integration', () => {
    it('should reflect the control value, follow disable() and mark touched on blur', () => {
      const formFixture = TestBed.createComponent(FormHostComponent);
      formFixture.detectChanges();
      const root: HTMLElement = formFixture.nativeElement;
      const firstSwatches = Array.from(root.querySelectorAll('lc-color-picker')[0].querySelectorAll('.color-picker__swatch')) as HTMLButtonElement[];
      expect(firstSwatches[1].getAttribute('aria-checked')).toBe('true');

      const control = formFixture.componentInstance.primary;
      firstSwatches[0].click();
      formFixture.detectChanges();
      expect(control.value).toBe('#ef4444');

      expect(control.touched).toBe(false);
      (root.querySelector('input[type="color"]') as HTMLInputElement).dispatchEvent(new Event('blur'));
      expect(control.touched).toBe(true);

      control.disable();
      formFixture.detectChanges();
      expect((root.querySelector('input[type="color"]') as HTMLInputElement).disabled).toBe(true);
      for (const s of firstSwatches) expect(s.disabled).toBe(true);
      expect(root.querySelector('.color-picker--disabled')).toBeTruthy();
    });
  });
});
