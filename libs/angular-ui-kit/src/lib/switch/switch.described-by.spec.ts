import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SwitchComponent } from './switch.component';

/**
 * 3.61 (request 085 AC-2, finligence datenlandkarte-prove-2026-12-12 row 2):
 * `describedBy` ties the switch to a text outside it (the reason a switch is
 * locked, below the list). The help id comes first, then the given ids.
 */
@Component({
  standalone: true,
  imports: [SwitchComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-switch label="Kontoauszüge" [helpText]="help()" [describedBy]="ids()" [disabled]="true" [checked]="true" />
    <p id="reason">Mindestens eine Quelle muss eingeschaltet bleiben.</p>
    <p id="other">Zweiter Satz.</p>
  `,
})
class HostComponent {
  readonly help = signal('');
  readonly ids = signal('');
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

describe('SwitchComponent describedBy (3.61, request 085 AC-2)', () => {
  it('unset and empty: no aria-describedby, as 3.60.1', () => {
    const { button, set } = setup();
    expect(button().hasAttribute('aria-describedby')).toBe(false);
    set('', '   ');
    expect(button().hasAttribute('aria-describedby')).toBe(false);
  });

  it('with helpText only: the help id alone, as 3.60.1', () => {
    const { button, set } = setup();
    set('Hilfe', '');
    expect(button().getAttribute('aria-describedby')).toBe(`${button().id}-help`);
  });

  it('without helpText: only the given ids (trimmed)', () => {
    const { button, set } = setup();
    set('', ' reason other ');
    expect(button().getAttribute('aria-describedby')).toBe('reason other');
  });

  it('with helpText: the help id first, then the given ids', () => {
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
});
