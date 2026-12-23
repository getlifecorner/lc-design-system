import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, FormField } from '@angular/forms/signals';
import { DateRange, DateRangePickerComponent } from '@lifecorner/angular-ui-kit/date-range-picker';

const RANGE: DateRange = { start: new Date(2027, 2, 8), end: new Date(2027, 2, 10) };

@Component({
  imports: [DateRangePickerComponent, FormField],
  template: `<lc-date-range-picker label="Period" [formField]="f.period" (valueChange)="ranges.push($event)" />`,
})
class Host {
  readonly ranges: DateRange[] = [];
  readonly model = signal<{ period: DateRange }>({ period: RANGE });
  readonly f = form(this.model);
}

async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}
async function open() {
  const fixture = TestBed.createComponent(Host);
  await settle(fixture);
  const click = async (element: Element | null | undefined) => {
    (element as HTMLElement).click();
    await settle(fixture);
  };
  const host = fixture.nativeElement as HTMLElement;
  await click(host.querySelector('.lc-drp__trigger'));
  const day = (label: string) => Array.from(document.querySelectorAll('.lc-drp__day:not(.lc-drp__day--outside)')).find((e) => e.textContent?.trim() === label);
  return { it: fixture.componentInstance, click, day, host };
}

describe('lc-date-range-picker in forms (4.0)', () => {
  it('writes the range once, with its second day', async () => {
    const { it: host, click, day } = await open();
    await click(day('19'));
    expect([host.model().period, host.ranges]).toEqual([RANGE, []]);
    await click(day('15'));
    expect(host.model().period).toEqual({ start: new Date(2027, 2, 15), end: new Date(2027, 2, 19) });
    expect(host.ranges.length).toBe(1);
  });

  it('keeps the range when it is closed after the first day', async () => {
    const { it: host, click, day } = await open();
    await click(day('19'));
    await click(document.querySelector('.cdk-overlay-backdrop'));
    expect(document.querySelector('.lc-drp__dropdown')).toBeNull();
    expect([host.model().period, host.ranges, host.f.period().touched()]).toEqual([RANGE, [], true]);
  });
});
