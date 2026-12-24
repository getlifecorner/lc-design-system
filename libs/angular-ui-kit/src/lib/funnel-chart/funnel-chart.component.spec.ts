import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { FunnelChartComponent, type FunnelStep } from './funnel-chart.component';

@Component({
  imports: [FunnelChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-funnel-chart [steps]="steps()" [showValues]="showValues()" [showPercentage]="showPercentage()" [showRates]="showRates()" [rateLabel]="rateLabel()" [ariaLabel]="ariaLabel()" />`,
})
class HostComponent {
  readonly steps = signal<FunnelStep[]>([
    { label: 'Visitors', value: 1000 },
    { label: 'Leads', value: 600 },
    { label: 'Sales', value: 100, color: 'var(--lc-tone-success)' },
  ]);
  readonly showValues = signal(true);
  readonly showPercentage = signal(true);
  readonly showRates = signal(true);
  readonly rateLabel = signal('{rate}% continue');
  readonly ariaLabel = signal('');
}

describe('FunnelChartComponent', () => {
  const setup = () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement, host: fixture.componentInstance };
  };
  const rows = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>('.lc-funnel-chart__step'));

  it('renders one list item per step, from the first to the last', () => {
    const { el } = setup();
    expect(el.querySelector('ol')).not.toBeNull();
    expect(rows(el).map((row) => row.querySelector('.lc-funnel-chart__name')?.textContent)).toEqual(['Visitors', 'Leads', 'Sales']);
  });

  it('writes the number and the share of the first step', () => {
    const { el } = setup();
    expect(rows(el).map((row) => row.querySelector('.lc-funnel-chart__value')?.textContent)).toEqual(['1000', '600', '100']);
    expect(rows(el).map((row) => row.querySelector('.lc-funnel-chart__share')?.textContent)).toEqual(['100%', '60%', '10%']);
  });

  it('writes the rate to the next step between two rows, not after the last', () => {
    const { el } = setup();
    expect(rows(el).map((row) => row.querySelector('.lc-funnel-chart__rate')?.textContent ?? null)).toEqual(['60% continue', '17% continue', null]);
  });

  it('scales the bars to the largest step and gives the last one its colour', () => {
    const { el } = setup();
    const bars = rows(el).map((row) => row.querySelector<HTMLElement>('.lc-funnel-chart__bar'));
    expect(bars[0]?.style.inlineSize).toBe('max(2px, 100.00%)');
    expect(bars[1]?.style.inlineSize).toBe('max(2px, 60.00%)');
    expect(bars[2]?.style.getPropertyValue('--_lc-funnel-color')).toBe('var(--lc-tone-success)');
    expect(bars[0]?.style.getPropertyValue('--_lc-funnel-color')).toBe('var(--lc-area-1)');
  });

  it('hides figures, shares and rates on request, and replaces the rate text', () => {
    const { fixture, el, host } = setup();
    host.showValues.set(false);
    host.showPercentage.set(false);
    host.showRates.set(false);
    fixture.detectChanges();
    expect(el.querySelector('.lc-funnel-chart__figures')).toBeNull();
    expect(el.querySelector('.lc-funnel-chart__rate')).toBeNull();

    host.showValues.set(true);
    host.showRates.set(true);
    host.rateLabel.set('{rate} % gehen weiter');
    fixture.detectChanges();
    expect(el.querySelector('.lc-funnel-chart__rate')?.textContent).toBe('60 % gehen weiter');
  });

  it('builds a summary for the list, or takes ariaLabel', () => {
    const { fixture, el, host } = setup();
    expect(el.querySelector('ol')?.getAttribute('aria-label')).toBe('Funnel chart: Visitors 1000 (100%), Leads 600 (60%), Sales 100 (10%)');
    host.ariaLabel.set('Sales funnel');
    fixture.detectChanges();
    expect(el.querySelector('ol')?.getAttribute('aria-label')).toBe('Sales funnel');
  });

  it('survives zero, negative and missing values', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.steps.set([{ label: 'A', value: 0 }, { label: 'B', value: -4 }, { label: 'C', value: Number.NaN }]);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(rows(el).map((row) => row.querySelector('.lc-funnel-chart__bar'))).toEqual([null, null, null]);
    expect(rows(el).map((row) => row.querySelector('.lc-funnel-chart__share')?.textContent)).toEqual(['0%', '0%', '0%']);
  });

  describe('styles', () => {
    const css = compile(resolve(__dirname, 'funnel-chart.component.scss')).css;

    it('keeps the name above the bar when narrow; from 28rem of its own width the steps share one grid', () => {
      expect(css).toMatch(/grid-template-columns: minmax\(0, 1fr\);/);
      expect(css).toMatch(/@container \(min-width: 28rem\)/);
      expect(css).toMatch(/minmax\(7rem, 12rem\) minmax\(0, 1fr\) 7\.5rem;/);
      expect(css).toMatch(/grid-template-columns: subgrid;/);
    });

    it('draws the bars in the step colour with a forced-colours fallback', () => {
      expect(css).toMatch(/background-color: var\(--_lc-funnel-color\);/);
      expect(css).toMatch(/forced-color-adjust: none;\s*background-color: Highlight;/);
    });

    it('uses no raw colours', () => {
      expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    });
  });
});
