import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent, ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DescriptionListComponent, type DescriptionListItem } from '@lifecorner/angular-ui-kit/description-list';
import { ListComponent, ListItemTemplateDirective, type ListItem } from '@lifecorner/angular-ui-kit/list';

/**
 * 3.60 (request 083), rendered on the server (AC-26):
 * - B10 (life-os G-WP1, AC-21): `fullWidth="mobile"` on `lc-button` and
 *   `a[lcButton]`: the class and its media rule are in the HTML, so the width
 *   is right before JavaScript.
 * - B9 (finance-intelligence datenlandkarte-build row 1, AC-18): `termLines`
 *   render inside the `dt`, the value with its `<time datetime>` after it.
 * - B7 (finance-intelligence services row 1, AC-14): `reserveChevron` keeps a
 *   hidden chevron on the plain template row, the rule in the page CSS.
 * - B2 (finligence datenlandkarte-prove row 1, AC-5): a collapsible
 *   `headerActionWrap` card; the chevron margin rules are in the page CSS.
 * Secondary entries only.
 */
@Component({
  selector: 'lc-compat-360',
  imports: [ButtonComponent, ButtonLinkComponent, CardComponent, DescriptionListComponent, ListComponent, ListItemTemplateDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div id="compat-button-360" lang="de">
      <lc-button variant="primary" size="lg" fullWidth="mobile">Auf die Warteliste</lc-button>
      <a lcButton variant="outline" size="lg" fullWidth="mobile" href="/de/warteliste">So funktioniert es</a>
    </div>
    <div id="compat-dl-360" lang="de">
      <lc-description-list [items]="sources" />
    </div>
    <div id="compat-list-360" lang="de">
      <lc-list [items]="costs" [showChevron]="true" [reserveChevron]="true">
        <ng-template lcListItem let-item>
          <span class="compat-label">{{ item.label }}</span>
          <span class="compat-amount">{{ item.metadata }}</span>
        </ng-template>
      </lc-list>
    </div>
    <div id="compat-card-360" lang="de">
      <lc-card title="Datenlandkarte" [collapsible]="true" [headerActionWrap]="true">
        <button card-header-action type="button">Exportieren</button>
        <p>8 Quellen.</p>
      </lc-card>
    </div>
  `,
})
export class Probe360 {
  protected readonly sources: DescriptionListItem[] = [
    {
      term: 'Kontoauszug Sparkasse',
      termLines: ['Primärquelle für Umsätze'],
      value: '12.03.2026, 08:15',
      datetime: '2026-03-12T08:15:00+01:00',
    },
  ];

  protected readonly costs: ListItem[] = [
    { id: 'leb', label: 'Lebensmittel', metadata: '1.234,56 €', href: '/de/kosten/lebensmittel' },
    { id: 'kto', label: 'Kontoführung', metadata: '9,90 €' },
  ];
}
