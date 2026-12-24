import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';

@Component({
  selector: 'demo-visits-page',
  imports: [AppPageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-app-page><h1>visits</h1></lc-app-page>`,
})
export class VisitsPage {}
