import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
import { GanttChartComponent } from '@lifecorner/angular-ui-kit/gantt-chart';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { NotificationCenterComponent } from '@lifecorner/angular-ui-kit/notification-center';
import { PopoverComponent } from '@lifecorner/angular-ui-kit/popover';
import { TableComponent, type TableColumn } from '@lifecorner/angular-ui-kit/table';

@Component({
  selector: 'lc-test-part',
  standalone: true,
  imports: [TableComponent],
  template: `<div><lc-table class="part" [columns]="[]" [data]="[]" /></div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class PartComponent {}

@Component({
  standalone: true,
  imports: [CardComponent, DrawerComponent, ModalComponent, PopoverComponent, TableComponent, NotificationCenterComponent, PartComponent, GanttChartComponent],
  template: `
    <lc-table class="page" [columns]="columns" [data]="[]" [framed]="framed()" />
    <lc-notification-center class="page-notes" [notifications]="[]" />
    <lc-card>
      <lc-table class="card" [columns]="columns" [data]="[]" />
      <lc-table class="explicit" [columns]="columns" [data]="[]" [framed]="framed()" />
      <lc-notification-center class="card-notes" [notifications]="[]" />
      <lc-test-part />
      <lc-gantt-chart class="card-gantt" [tasks]="[]" />
    </lc-card>
    <lc-gantt-chart class="page-gantt" [tasks]="[]" [framed]="framed()" />
    <lc-drawer [open]="true"><lc-table class="drawer" [columns]="columns" [data]="[]" /></lc-drawer>
    <lc-modal [open]="true"><div slot="body"><lc-table class="modal" [columns]="columns" [data]="[]" /></div></lc-modal>
    <lc-popover><button popover-trigger>Open</button><lc-table popover-content class="popover" [columns]="columns" [data]="[]" /></lc-popover>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  framed = signal<boolean | undefined>(undefined);
  columns: TableColumn[] = [{ key: 'name', label: 'Name' }];
}

const FRAMED = 'lc-table-host--framed';
const BARE = 'lc-table-host--bare';

describe('no card in a card (since 4.0)', () => {
  let fixture: ComponentFixture<HostComponent>;
  const table = (name: string) => document.querySelector(`lc-table.${name}`) as HTMLElement;
  const state = (name: string) => [FRAMED, BARE].filter((name_) => table(name).classList.contains(name_));

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    (document.querySelector('[popover-trigger]') as HTMLElement).click();
    fixture.detectChanges();
  });

  afterEach(() => fixture.nativeElement.remove());

  it('a table has a frame on the page and none in a card, a drawer, a dialog and a popover', () => {
    expect(state('page')).toEqual([FRAMED]);
    for (const name of ['card', 'drawer', 'modal', 'popover']) expect([name, state(name)]).toEqual([name, [BARE]]);
  });

  it('sees the card through elements and components of the page', () => {
    expect(state('part')).toEqual([BARE]);
  });

  it('`framed` decides when it is set; off on the page is only rows', () => {
    fixture.componentInstance.framed.set(true);
    fixture.detectChanges();
    expect(state('explicit')).toEqual([FRAMED]);
    fixture.componentInstance.framed.set(false);
    fixture.detectChanges();
    expect(state('explicit')).toEqual([BARE]);
    expect(state('page')).toEqual([]);
  });

  it('so do the other parts with a frame, here a gantt chart', () => {
    const classes = (name: string) => ['lc-frameless', 'lc-on-card'].filter((one) => document.querySelector(`lc-gantt-chart.${name}`)?.classList.contains(one));
    expect([classes('page-gantt'), classes('card-gantt')]).toEqual([[], ['lc-frameless', 'lc-on-card']]);
    fixture.componentInstance.framed.set(false);
    fixture.detectChanges();
    expect(classes('page-gantt')).toEqual(['lc-frameless']);
  });

  it('the notification centre does the same', () => {
    const framed = (name: string) => !!document.querySelector(`lc-notification-center.${name} .lc-nc--framed`);
    expect(framed('page-notes')).toBe(true);
    expect(framed('card-notes')).toBe(false);
    expect(document.querySelector('.card-notes')?.classList).toContain('lc-nc-host--bare');
  });
});

describe('the padding of a body and what takes it back', () => {
  const css = (part: string) => compile(resolve(__dirname, `../../${part}/${part}.component.scss`)).css;
  const rule = (sheet: string, selector: string) => {
    const start = sheet.indexOf(`\n${selector} {`) + 1;
    return start ? sheet.slice(start, sheet.indexOf('}', start)) : '';
  };

  it('card: the property and the padding have one value; without padding it is unset', () => {
    const card = css('card');
    const sizes = { xs: '--lc-card-padding-xs', sm: '--lc-card-padding-sm', md: '--lc-card-padding', lg: '--lc-card-padding-lg' };
    for (const [size, name] of Object.entries(sizes)) {
      const padding = rule(card, `.card-padding-${size}`);
      expect(padding).toContain(`--_lc-surface-in: var(${name});`);
      expect(padding).toContain(`padding: var(${name});`);
    }
    expect(rule(card, '.card-padding-none')).toMatch(/--_lc-surface-in: initial;\s*--_lc-surface-rows: initial;/);
    // The ground of a list's row stands out by 8 px, but not beyond the card.
    expect(rule(card, '.card-padding-xs')).toContain('--_lc-surface-rows: min(var(--lc-card-padding-xs), var(--lc-space-2));');
    // The corners pass on to the part that ends in them, and `clip` lets a sticky bar in it reach the page.
    expect(rule(card, '.card__body')).toContain('border-radius: inherit;');
    expect(rule(card, '.card-padding-none')).toContain('overflow: clip;');
  });

  it('drawer, dialog and popover name the padding of their body too', () => {
    expect(rule(css('drawer'), '.lc-drawer__body')).toContain('--_lc-surface-in: var(--lc-drawer-header-padding-inline, var(--lc-card-padding));');
    expect(rule(css('drawer'), '.lc-drawer__panel--body-flush .lc-drawer__body')).toContain('--_lc-surface-in: initial;');
    expect(rule(css('modal'), '.lc-modal__body')).toContain('--_lc-surface-in: var(--lc-card-padding);');
    expect(rule(css('modal'), '.lc-modal--body-flush .lc-modal__body')).toContain('--_lc-surface-in: initial;');
    expect(rule(css('popover'), '.popover__panel')).toMatch(/padding: 0\.75rem;[^}]*--_lc-surface-in: 0\.75rem;/);
  });

  // Every other part with a frame of its own: one pair of classes on the host.
  const PARTS = ['assignment', 'calendar', 'chat', 'dependency-viewer', 'diff-viewer', 'gantt-chart', 'log-viewer', 'document-viewer'];
  it.each(PARTS)('%s: no frame on a card, the whole width of its body', (part) => {
    const source = readFileSync(resolve(__dirname, `../../${part}/${part}.component.ts`), 'utf8');
    expect(source).toContain('readonly framed = input<boolean | undefined>(undefined);');
    expect(source).toContain('protected readonly frame = injectFrame(this.framed);');
    expect(source).toContain("'[class.lc-frameless]': '!frame.on()'");
    expect(source).toContain("'[class.lc-on-card]': 'frame.onCard()'");
    const sheet = css(part);
    // The two viewers without encapsulation have no `:host`.
    const host = ['log-viewer', 'document-viewer'].includes(part) ? `lc-${part}.lc-on-card` : ':host(.lc-on-card)';
    expect(sheet).toContain(`.card__body > ${host},`);
    expect(sheet).toContain(`.lc-drawer__body > ${host},`);
    if (part !== 'chat') expect(sheet).toMatch(/\.lc-frameless\)?[^{]*\{\s*border: 0;\s*border-radius: (0|inherit);/);
  });

  it('tree-view: its rows line up with the text of the card, like those of a list', () => {
    const sheet = css('tree-view');
    expect(rule(sheet, ':host(.lc-on-card)')).toContain('margin-inline: calc(-1 * var(--_lc-surface-rows, 0px));');
    expect(rule(sheet, ':host(.lc-frameless)')).toContain('border: 0;');
  });

  it.each([['table', '.lc-table-host--bare'], ['notification-center', '.lc-nc-host--bare']])('%s: the whole width directly in a body, the corners at the ends of a card', (part, host) => {
    const sheet = css(part);
    const inline = sheet.match(new RegExp(`\\.card__body > :host\\(\\${host}\\),[^{]*\\{([^}]*)\\}`));
    expect(inline?.[0]).toContain(`.lc-drawer__body > :host(${host})`);
    expect(inline?.[0]).toContain(`.lc-modal__body > :host(${host})`);
    expect(inline?.[0]).toContain(`.popover__panel > :host(${host})`);
    expect(inline?.[1]).toContain('margin-inline: calc(-1 * var(--_lc-surface-in, 0px));');
    // Stated reason (4.1): in the table the hook `--lc-table-edge-padding` stands in front of the same value.
    expect(inline?.[1]).toMatch(
      part === 'table'
        ? /: var\(--lc-table-edge-padding, var\(--_lc-surface-in, var\(--lc-card-padding\)\)\);/
        : /: var\(--_lc-surface-in, var\(--lc-card-padding\)\);/,
    );
    expect(sheet).toMatch(new RegExp(`\\.card__body:last-child > :host\\(\\${host}:last-child\\),[^{]*\\{[^}]*flex-grow: 1;[^}]*margin-block-end: calc\\(-1 \\* var\\(--_lc-surface-in, 0px\\)\\);[^}]*border-end-end-radius: inherit;`));
    expect(sheet).toMatch(new RegExp(`\\.card__body:first-child > :host\\(\\${host}:first-child\\),[^{]*\\{[^}]*margin-block-start: calc\\(-1 \\* var\\(--_lc-surface-in, 0px\\)\\);[^}]*border-start-start-radius: inherit;`));
  });
});
