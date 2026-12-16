import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AlertComponent } from '@lifecorner/angular-ui-kit/alert';
import { DescriptionListComponent, type DescriptionListItem } from '@lifecorner/angular-ui-kit/description-list';
import { MarkdownComponent } from '@lifecorner/angular-ui-kit/markdown';

/**
 * 3.62 (request 086), rendered on the server:
 * - AC-1/2: a list right after a paragraph line, and `- a` then `1. b`,
 *   are separate blocks in the HTML (no <br> inside the list).
 * - AC-7: `lc-alert surface="solid"` carries `lc-alert--solid` and its rules.
 * - AC-18: `iconLabel` puts `role="img"` + `aria-label` on the item's
 *   `lc-icon`, without `aria-hidden`; an item without it stays hidden.
 * Secondary entries only.
 */
@Component({
  selector: 'lc-compat-362',
  imports: [AlertComponent, DescriptionListComponent, MarkdownComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div id="compat-md-362" lang="de">
      <lc-markdown [content]="markdown" />
    </div>
    <div id="compat-alert-362" lang="de">
      <lc-alert surface="solid" variant="info" title="Frage läuft" message="Die Antwort wird geschrieben." />
    </div>
    <div id="compat-dl-362" lang="de">
      <lc-description-list [items]="facts" />
    </div>
  `,
})
export class Probe362 {
  protected readonly markdown = 'Offene Punkte:\n- Zeitraum prüfen\n- Summen bestätigen\n1. Auszug importieren';
  protected readonly facts: DescriptionListItem[] = [
    { term: 'Abweichung zum Plan', value: '+12.345,00 €', icon: 'calculator', iconLabel: 'von der KI berechnet' },
    { term: 'Ist-Kosten', value: '98.765,00 €', icon: 'calculator' },
  ];
}
