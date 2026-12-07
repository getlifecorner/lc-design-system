import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HeroComponent } from '@lifecorner/angular-ui-kit/hero';
import { DeviceFrameComponent, DeviceFrameNotesComponent } from '@lifecorner/angular-ui-kit/device-frame';
import { NoteComponent } from '@lifecorner/angular-ui-kit/note';
import { StepsComponent, type StepsItem } from '@lifecorner/angular-ui-kit/steps';

/**
 * 3.55 (request 076, AC-22, website one-pager), rendered on the server: an
 * aurora hero with grid and curved edge, notes on a device frame's edge in
 * its media slot, and `lc-steps`, all laid out by CSS before JavaScript.
 * The static `title="…"` leaves no attribute on the hosts (D-13, D-9).
 * Secondary entries only.
 */
@Component({
  selector: 'lc-compat-355',
  imports: [HeroComponent, DeviceFrameComponent, DeviceFrameNotesComponent, NoteComponent, StepsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de">
      <lc-hero id="compat-hero-355" title="Alles, was deine Familie am Laufen hält." color="aurora" grid edge="curve" size="lg" borderRadius="none">
        <p>Du siehst, was wichtig ist.</p>
        <lc-device-frame-notes hero-media id="compat-frame-notes-355">
          <lc-device-frame size="sm" notch>
            <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='780'/%3E" alt="Startseite" width="360" height="780" />
          </lc-device-frame>
          <ul frame-notes role="list" aria-label="Beispiele">
            <li><lc-note title="Kündigen bis 31. Januar" detail="Fitnessstudio-Vertrag" example exampleLabel="Beispiel" /></li>
            <li><lc-note title="Strom: höhere Abbuchung" detail="89 € statt 74 € im Monat" /></li>
          </ul>
        </lc-device-frame-notes>
      </lc-hero>
      <div id="compat-steps-355">
        <lc-steps [steps]="steps" />
      </div>
    </div>
  `,
})
export class Probe355 {
  protected readonly steps: StepsItem[] = [
    { label: 'Warteliste', description: 'Trag deine E-Mail ein und bestätige sie.' },
    { label: 'Einladung', description: 'Wir laden dich ein, sobald du dran bist.' },
    { label: 'Datenschutzerklärung' },
  ];
}
