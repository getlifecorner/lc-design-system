import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';

@Component({
  selector: 'demo-import-page',
  imports: [AppPageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-app-page><h1>import</h1></lc-app-page>`,
})
export class ImportPage {}
