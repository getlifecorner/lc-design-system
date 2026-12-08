import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { DisclosureComponent, DisclosureGroupComponent } from '@lifecorner/angular-ui-kit/disclosure';
import { FooterComponent, type FooterSection } from '@lifecorner/angular-ui-kit/footer';
import { HeroComponent } from '@lifecorner/angular-ui-kit/hero';

/**
 * 3.59 (request 082), rendered on the server:
 * - A (life-os kit-gap-footer-row, AC-7): `lc-footer layout="row"`; the row
 *   classes and the row rule are in the HTML, so the links sit in one row
 *   before JavaScript runs.
 * - D (080-s3, AC-19): a primary button on a white `[hero-surface]` card in
 *   the hero body; the surface ring rule is in the page CSS (CSS only).
 * - G (life-os G-OP28, AC-23, AC-25): an `lc-disclosure-group` with two
 *   items, the second `[open]="true"`: native details/summary, so the
 *   prerendered page opens and closes them without JavaScript
 *   (`tools/agents/webkit-check.mjs --check=details`).
 * Secondary entries only.
 */
@Component({
  selector: 'lc-compat-359',
  imports: [ButtonComponent, DisclosureComponent, DisclosureGroupComponent, FooterComponent, HeroComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div id="compat-footer-359" lang="de">
      <lc-footer
        [sections]="legal"
        layout="row"
        variant="dark"
        navAriaLabel="Rechtliches und Kontakt"
        externalLinkHint="(öffnet in neuem Tab)"
        copyright="© 2026 LifeCorner"
      />
    </div>
    <div id="compat-hero-359" lang="de">
      <lc-hero title="Ringe folgen der Fläche" color="accent-purple" [headingLevel]="2">
        <div hero-surface style="background: var(--color-surface); padding: 16px;">
          <lc-button variant="primary">Übernehmen</lc-button>
        </div>
      </lc-hero>
    </div>
    <div id="compat-disclosure-359" lang="de">
      <lc-disclosure-group>
        <lc-disclosure summary="Wer kann meine Daten sehen?">Nur du und die Menschen, die du einlädst.</lc-disclosure>
        <lc-disclosure summary="Wie lösche ich mein Konto?" [open]="true">In den Einstellungen unter „Konto“.</lc-disclosure>
      </lc-disclosure-group>
    </div>
  `,
})
export class Probe359 {
  protected readonly legal: FooterSection[] = [
    {
      title: 'Rechtliches',
      links: [
        { label: 'Impressum', href: '/impressum' },
        { label: 'Datenschutz', href: '/datenschutz' },
        { label: 'Kontakt', href: '/kontakt' },
        { label: 'LinkedIn', href: 'https://www.linkedin.com/', external: true, rel: 'me' },
      ],
    },
  ];
}
