import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HeaderComponent } from '@lifecorner/angular-ui-kit/header';
import type { MenuItem } from '@lifecorner/angular-ui-kit/menu';

/**
 * 3.55 (request 076, item 6, AC-23): an app with only lc-header, as life-os's
 * cockpit uses it (avatar trigger, own entries); the `header` configuration.
 */
@Component({
  selector: 'lc-entries-shell',
  imports: [HeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-header title="Produkt" titleTag="span" userMenuTrigger="avatar" userName="Johanna Apfelbaum"
               userMenuAriaLabel="Menü für Johanna Apfelbaum" [userMenuItems]="entries" />
  `,
})
export class Shell {
  protected readonly entries: MenuItem[] = [{ id: 'settings', label: 'Einstellungen' }];
}
