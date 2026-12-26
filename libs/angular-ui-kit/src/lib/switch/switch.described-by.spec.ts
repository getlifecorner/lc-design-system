import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SwitchComponent } from './switch.component';

/**
 * 3.61: `describedBy` ties the switch to a text outside it (for example the
 * reason it is locked, below a list). The help id comes first, then the given ids.
 */
@Component({
  standalone: true,
  imports: [SwitchComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-switch label="Kontoauszüge" [helperText]="help()" [ariaDescribedBy]="ids()" [error]="error()" [disabled]="true" [checked]="true" />
    <p id="reason">Mindestens eine Quelle muss eingeschaltet bleiben.</p>
    <p id="other">Zweiter Satz.</p>
  `,
})
class HostComponent {
  readonly help = signal('');
  readonly ids = signal('');
  readonly error = signal<string | undefined>(undefined);
}

function setup() {
  TestBed.configureTestingModule({ imports: [HostComponent] });
  const fixture = TestBed.createComponent(HostComponent);
  fixture.detectChanges();
  const button = () => (fixture.nativeElement as HTMLElement).querySelector('button[role="switch"]') as HTMLButtonElement;
  const set = (help: string, ids: string) => {
    fixture.componentInstance.help.set(help);
    fixture.componentInstance.ids.set(ids);
    fixture.detectChanges();
  };
  return { fixture, button, set };
}

describe('SwitchComponent describedBy (3.61)', () => {
  it('unset and empty: no aria-describedby, as 3.60.1', () => {
    const { button, set } = setup();
    expect(button().hasAttribute('aria-describedby')).toBe(false);
    set('', '   ');
    expect(button().hasAttribute('aria-describedby')).toBe(false);
  });

  it('with helperText only: the help id alone, as 3.60.1', () => {
    const { button, set } = setup();
    set('Hilfe', '');
    expect(button().getAttribute('aria-describedby')).toBe(`${button().id}-help`);
  });

  it('without helperText: only the given ids (trimmed)', () => {
    const { button, set } = setup();
    set('', ' reason other ');
    expect(button().getAttribute('aria-describedby')).toBe('reason other');
  });

  it('with helperText: the help id first, then the given ids', () => {
    const { button, set } = setup();
    set('Hilfe', 'reason');
    expect(button().getAttribute('aria-describedby')).toBe(`${button().id}-help reason`);
  });

  it('follows changes of the input', () => {
    const { button, set } = setup();
    set('', 'reason');
    expect(button().getAttribute('aria-describedby')).toBe('reason');
    set('', 'other');
    expect(button().getAttribute('aria-describedby')).toBe('other');
    set('', '');
    expect(button().hasAttribute('aria-describedby')).toBe(false);
  });

  it('with an error (4.1): the help text and the given ids first, then the message', () => {
    const { fixture, button, set } = setup();
    fixture.componentInstance.error.set('Mindestens eine Quelle muss an sein.');
    set('Hilfe', 'reason');
    const ids = button().getAttribute('aria-describedby')?.split(' ') ?? [];
    const text = (id: string) => (fixture.nativeElement as HTMLElement).querySelector(`[id="${id}"]`)?.textContent?.trim();
    expect(ids.map(text)).toEqual(['Hilfe', 'Mindestens eine Quelle muss eingeschaltet bleiben.', 'Mindestens eine Quelle muss an sein.']);
    expect(button().getAttribute('aria-invalid')).toBe('true');
  });
});
