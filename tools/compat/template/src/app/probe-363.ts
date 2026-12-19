import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BarChartComponent, type BarChartItem } from '@lifecorner/angular-ui-kit/bar-chart';
import { FileUploadComponent } from '@lifecorner/angular-ui-kit/file-upload';
import { PipelineComponent, type PipelineStep } from '@lifecorner/angular-ui-kit/pipeline';

/**
 * 3.63 (request 087), rendered on the server:
 * - AC-8: the bar chart's left band follows its widest formatted tick
 *   („3.000.000 Tokens“ → 98 px, ticks at x 92) before any browser measure.
 * - AC-13: `lc-file-upload variant="picker"` holds only the hidden input, its
 *   host carries `lc-file-upload--picker` (display: contents).
 * - AC-21, AC-22: `lc-pipeline [activeStep]` marks exactly one step
 *   `aria-current="step"` and reads the done step's word.
 * Secondary entries only.
 */
@Component({
  selector: 'lc-compat-363',
  imports: [BarChartComponent, FileUploadComponent, PipelineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div id="compat-chart-363" lang="de">
      <lc-bar-chart [data]="tokens" [formatValue]="format" [showValues]="false" [width]="400" ariaLabel="Tokens pro Tag" />
    </div>
    <div id="compat-picker-363" lang="de">
      <lc-file-upload variant="picker" accept=".pdf" [multiple]="true" />
    </div>
    <div id="compat-steps-363" lang="de">
      <lc-pipeline [steps]="steps" [activeStep]="1" [statusLabels]="words" />
    </div>
  `,
})
export class Probe363 {
  protected readonly tokens: BarChartItem[] = [
    { value: 1200000, label: 'Mo' },
    { value: 2800000, label: 'Di' },
    { value: 900000, label: 'Mi' },
  ];
  protected readonly format = (v: number) => `${v.toLocaleString('de-DE')} Tokens`;
  protected readonly steps: PipelineStep[] = [
    { label: 'Wählen', status: 'pending' },
    { label: 'Lesen', status: 'pending' },
    { label: 'Prüfen', status: 'pending' },
    { label: 'Fertig', status: 'pending' },
  ];
  protected readonly words = { complete: 'erledigt' };
}
