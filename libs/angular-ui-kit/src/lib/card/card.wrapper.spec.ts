import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { CardComponent, provideSurface } from '@lifecorner/angular-ui-kit/card';
import { GanttChartComponent } from '@lifecorner/angular-ui-kit/gantt-chart';
import { provideSurface as internalProvideSurface } from '@lifecorner/angular-ui-kit/internal/surface';
import { ListComponent, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { TableComponent, type TableColumn } from '@lifecorner/angular-ui-kit/table';

/** A component of a page around the card, as *Design Tokens/Surfaces* writes it. */
@Component({
  selector: 'lc-test-panel',
  imports: [CardComponent],
  providers: [provideSurface()],
  template: `<lc-card title="Aufgaben"><ng-content /></lc-card>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class PanelComponent {}

/** The same without the provider. The table of its own template needs none. */
@Component({
  selector: 'lc-test-panel-without',
  imports: [CardComponent, TableComponent],
  template: `<lc-card title="Aufgaben"><ng-content /><lc-table class="own" [columns]="[]" [data]="[]" /></lc-card>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class PanelWithoutComponent {}

/** The provider without a card in the component. */
@Component({
  selector: 'lc-test-no-card',
  providers: [provideSurface()],
  template: `<section><ng-content /></section>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class NoCardComponent {}

@Component({
  imports: [CardComponent, ListComponent, TableComponent, GanttChartComponent, PanelComponent, PanelWithoutComponent, NoCardComponent],
  template: `
    <lc-card class="direct">
      <lc-list [items]="items" />
      <lc-table [columns]="columns" [data]="[]" />
      <lc-gantt-chart [tasks]="[]" />
    </lc-card>
    <lc-test-panel class="with">
      <lc-list [items]="items" />
      <lc-table [columns]="columns" [data]="[]" />
      <lc-gantt-chart [tasks]="[]" />
    </lc-test-panel>
    <lc-test-panel-without class="without">
      <lc-list [items]="items" />
      <lc-table [columns]="columns" [data]="[]" />
      <lc-gantt-chart [tasks]="[]" />
    </lc-test-panel-without>
    <lc-test-panel class="framed"><lc-table [columns]="columns" [data]="[]" [framed]="true" /></lc-test-panel>
    <lc-test-no-card class="no-card"><lc-table [columns]="columns" [data]="[]" /></lc-test-no-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  items: ListItem[] = [{ label: 'Kran für Montag buchen' }];
  columns: TableColumn[] = [{ key: 'task', label: 'Aufgabe' }];
}

/** The classes that say whether a part draws its frame. */
const FRAME_CLASSES = ['lc-list-host--bare', 'lc-table-host--framed', 'lc-table-host--bare', 'lc-frameless', 'lc-on-card'];

describe('a component around lc-card (4.1)', () => {
  let fixture: ComponentFixture<HostComponent>;
  const state = (part: string): string[] => {
    const host = (fixture.nativeElement as HTMLElement).querySelector(part);
    if (!host) throw new Error(`${part} is missing`);
    return FRAME_CLASSES.filter((name) => host.classList.contains(name));
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('with provideSurface() a projected list, table and chart look as directly in the card', () => {
    expect(['lc-list', 'lc-table', 'lc-gantt-chart'].map((part) => state(`.with ${part}`))).toEqual([
      ['lc-list-host--bare'],
      ['lc-table-host--bare'],
      ['lc-frameless', 'lc-on-card'],
    ]);
    for (const part of ['lc-list', 'lc-table', 'lc-gantt-chart']) expect([part, state(`.with ${part}`)]).toEqual([part, state(`.direct ${part}`)]);
  });

  it('without it they keep their own frame, as before', () => {
    expect(['lc-list', 'lc-table:not(.own)', 'lc-gantt-chart'].map((part) => state(`.without ${part}`))).toEqual([[], ['lc-table-host--framed'], []]);
  });

  it('what stands in the template of the component needs no provider', () => {
    expect(state('.without lc-table.own')).toEqual(['lc-table-host--bare']);
  });

  it('`framed` still decides for one part', () => {
    expect(state('.framed lc-table')).toEqual(['lc-table-host--framed']);
  });

  it('with the provider and no card in the component, nothing draws a frame: the docs warn of it', () => {
    expect(state('.no-card lc-table')).toEqual(['lc-table-host--bare']);
  });

  it('is one function in the entry of the card and in the internal one, and the primary entry passes the card on', () => {
    expect(provideSurface).toBe(internalProvideSurface);
    expect(readFileSync(resolve(__dirname, '../../index.ts'), 'utf8')).toContain("export * from '@lifecorner/angular-ui-kit/card';");
  });
});
