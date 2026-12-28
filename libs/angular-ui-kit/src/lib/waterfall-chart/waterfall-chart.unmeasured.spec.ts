import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { WaterfallChartComponent, WaterfallItem } from './waterfall-chart.component';
import { columnsFrom } from './waterfall-columns';

const COSTS: WaterfallItem[] = [
  { label: 'Angebotssumme', value: 48200, type: 'total' },
  { label: 'Nachträge', value: 3150 },
  { label: 'Materialkosten', value: -21400 },
  { label: 'Subunternehmer', value: -9800 },
  { label: 'Deckungsbeitrag', value: 20150, type: 'total' },
];

function render(inputs: Record<string, unknown>, measured?: number) {
  const fixture = TestBed.createComponent(WaterfallChartComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  const width = (fixture.componentInstance as unknown as { _containerWidth: { set(n: number): void } })._containerWidth;
  if (measured) width.set(measured);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const look = () => ({
    both: host.querySelector<HTMLElement>('.lc-waterfall-chart__unmeasured'),
    columns: host.querySelector('svg.lc-waterfall-chart'),
    rows: host.querySelector('.lc-waterfall-chart__rows'),
    images: host.querySelectorAll('[role=img]').length,
  });
  return { ...look(), after: (px: number) => (width.set(px), fixture.detectChanges(), look()) };
}

/** From which width in px on the columns are shown before the chart has measured itself. */
const from = (inputs: Record<string, unknown>) => parseFloat(render(inputs).both?.style.getPropertyValue('--_columns-from') ?? 'NaN') * 16;

describe('lc-waterfall-chart before it has measured itself (4.2)', () => {
  it('carries both forms and the width in rem that decides, and one image for assistive technology', () => {
    const { both, columns, rows, images } = render({ data: COSTS });
    expect(both?.style.getPropertyValue('--_columns-from')).toMatch(/^[\d.]+rem$/);
    expect(columns?.getAttribute('aria-label')).toContain('Angebotssumme');
    expect(columns?.closest('[aria-hidden]')).toBeNull();
    expect(rows?.closest('[aria-hidden="true"]')).not.toBeNull();
    expect([rows?.getAttribute('role'), rows?.getAttribute('aria-label'), images]).toEqual([null, null, 1]);
  });

  it('the width is the one at which the measured chart changes its form', () => {
    for (const inputs of [{ data: COSTS }, { data: COSTS, showValues: false }, { data: COSTS, layout: 'columns' }]) {
      const px = from(inputs);
      expect(px).toBeGreaterThan(160);
      expect(render(inputs, px).rows).toBeNull();
      expect(render(inputs, px - 1).columns).toBeNull();
    }
  });

  it('columns that were asked for give way to touching amounts only, so they hold from a smaller width', () => {
    expect(from({ data: COSTS, layout: 'columns' })).toBeLessThan(from({ data: COSTS }));
    expect(render({ data: COSTS, layout: 'columns', showValues: false }).both).toBeNull();
  });

  it('one form once it is measured, on the element it always stood on', () => {
    const chart = render({ data: COSTS });
    expect(chart.after(300)).toMatchObject({ both: null, columns: null, images: 1 });
    expect(chart.after(700)).toMatchObject({ both: null, rows: null, images: 1 });
    expect(chart.after(700).columns?.parentElement?.tagName).toBe('DIV');
  });

  it('one form from the start where the width decides nothing', () => {
    const short = [{ label: 'Jan', value: 200, type: 'total' }, { label: 'Feb', value: 30 }];
    expect(render({ data: short })).toMatchObject({ both: null, rows: null });
    expect(render({ data: [] })).toMatchObject({ both: null, rows: null });
    expect(render({ data: COSTS, layout: 'rows' })).toMatchObject({ both: null, columns: null, images: 1 });
    const many = Array.from({ length: 40 }, (_, i) => ({ label: `Kostenstelle Nummer ${i}`, value: 1000000 + i }));
    expect(render({ data: many })).toMatchObject({ both: null, columns: null, images: 1 });
  });

  it('finds the least width in a few steps', () => {
    let asked = 0;
    expect(columnsFrom((width) => (asked++, width >= 362))).toBe(362);
    expect(asked).toBeLessThan(12);
    expect([columnsFrom(() => true), columnsFrom(() => false)]).toEqual([160, 1201]);
  });

  it('the sheet takes the height of the other form by a margin, and leaves the chart its natural width', () => {
    const scss = readFileSync(join(__dirname, 'waterfall-chart.component.scss'), 'utf8');
    expect(scss).toContain('.lc-waterfall-chart__if-columns { margin-block-end: clamp(-99999px, (100% - var(--_columns-from) + 0.1px) * 99999, 0px); }');
    expect(scss).toContain('.lc-waterfall-chart__if-rows { margin-block-end: clamp(-99999px, (var(--_columns-from) - 0.1px - 100%) * 99999, 0px); }');
    expect(scss).not.toContain('container-type');
  });
});
