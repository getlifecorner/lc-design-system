import { ChangeDetectionStrategy, Component, afterNextRender, viewChild } from '@angular/core';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { ListComponent, ListItemTemplateDirective, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { DescriptionListComponent, type DescriptionListItem } from '@lifecorner/angular-ui-kit/description-list';

/**
 * 3.54 (request 075, AC-12), rendered on the server: `lc-card.focusTitle()`
 * called in `afterNextRender` (client only: no server crash), an
 * `lcListItem` template list with `showChevron` (the chevron after the
 * template in `clickable` and `href` rows, none in a plain row) and a
 * description-list badge with `badgeIcon`, all final before JavaScript.
 * Secondary entries only.
 */
@Component({
  selector: 'lc-compat-354',
  imports: [CardComponent, ListComponent, ListItemTemplateDirective, DescriptionListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de">
      <div id="compat-card-354">
        <lc-card variant="outlined" [headingLevel]="2" title="Monatsstand Oktober 2026 freigegeben">
          <p>Änderungen brauchen eine neue Fassung.</p>
        </lc-card>
      </div>
      <div id="compat-list-354">
        <lc-list [items]="posts" [clickable]="true" [showChevron]="true">
          <ng-template lcListItem let-item><span class="compat-own-354">{{ item.label }}</span></ng-template>
        </lc-list>
      </div>
      <div id="compat-links-354">
        <lc-list [items]="stands" [showChevron]="true">
          <ng-template lcListItem let-item><span class="compat-own-354">{{ item.label }}</span></ng-template>
        </lc-list>
      </div>
      <div id="compat-dl-354">
        <lc-description-list [items]="origin" />
      </div>
    </div>
  `,
})
export class Probe354 {
  private readonly card = viewChild.required(CardComponent);
  protected readonly posts: ListItem[] = [
    { id: 'compat-354-rz', label: 'Rechenzentrumsbetrieb' },
    { id: 'compat-354-liz', label: 'Lizenzen Arbeitsplatz' },
  ];
  protected readonly stands: ListItem[] = [
    { id: 'compat-354-sep', label: 'Monatsstand September 2026', href: '/compat-354/staende/2026-09' },
    { id: 'compat-354-plain', label: 'Nur Text' },
  ];
  protected readonly origin: DescriptionListItem[] = [
    { term: 'Herkunft', value: 'Monatsstand: November 2026 · Fassung 1', badge: 'Entwurf', badgeVariant: 'warning', badgeIcon: 'pencil' },
  ];

  constructor() {
    // Runs in the browser only; on the server the call never happens.
    afterNextRender(() => this.card().focusTitle());
  }
}
