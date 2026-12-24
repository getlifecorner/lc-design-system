import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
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
  imports: [CardComponent, DrawerComponent, ModalComponent, PopoverComponent, TableComponent, NotificationCenterComponent, PartComponent],
  template: `
    <lc-table class="page" [columns]="columns" [data]="[]" [framed]="framed()" />
    <lc-notification-center class="page-notes" [notifications]="[]" />
    <lc-card>
      <lc-table class="card" [columns]="columns" [data]="[]" />
      <lc-table class="explicit" [columns]="columns" [data]="[]" [framed]="framed()" />
      <lc-notification-center class="card-notes" [notifications]="[]" />
      <lc-test-part />
    </lc-card>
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
    expect(rule(card, '.card-elevated')).toContain('overflow: clip;');
  });

  it('drawer, dialog and popover name the padding of their body too', () => {
    expect(rule(css('drawer'), '.lc-drawer__body')).toContain('--_lc-surface-in: var(--lc-drawer-header-padding-inline, var(--lc-card-padding));');
    expect(rule(css('drawer'), '.lc-drawer__panel--body-flush .lc-drawer__body')).toContain('--_lc-surface-in: initial;');
    expect(rule(css('modal'), '.lc-modal__body')).toContain('--_lc-surface-in: var(--lc-card-padding);');
    expect(rule(css('modal'), '.lc-modal--body-flush .lc-modal__body')).toContain('--_lc-surface-in: initial;');
    expect(rule(css('popover'), '.popover__panel')).toMatch(/padding: 0\.75rem;[^}]*--_lc-surface-in: 0\.75rem;/);
  });

  it.each([['table', '.lc-table-host--bare'], ['notification-center', '.lc-nc-host--bare']])('%s: the whole width directly in a body, the corners at the ends of a card', (part, host) => {
    const sheet = css(part);
    const inline = sheet.match(new RegExp(`\\.card__body > :host\\(\\${host}\\),[^{]*\\{([^}]*)\\}`));
    expect(inline?.[0]).toContain(`.lc-drawer__body > :host(${host})`);
    expect(inline?.[0]).toContain(`.lc-modal__body > :host(${host})`);
    expect(inline?.[0]).toContain(`.popover__panel > :host(${host})`);
    expect(inline?.[1]).toContain('margin-inline: calc(-1 * var(--_lc-surface-in, 0px));');
    expect(inline?.[1]).toContain('var(--_lc-surface-in, var(--lc-card-padding));');
    expect(sheet).toMatch(new RegExp(`\\.card__body:last-child > :host\\(\\${host}:last-child\\),[^{]*\\{[^}]*margin-block-end: calc\\(-1 \\* var\\(--_lc-surface-in, 0px\\)\\);[^}]*border-end-end-radius: inherit;`));
    expect(sheet).toMatch(new RegExp(`\\.card__body:first-child > :host\\(\\${host}:first-child\\),[^{]*\\{[^}]*margin-block-start: calc\\(-1 \\* var\\(--_lc-surface-in, 0px\\)\\);[^}]*border-start-start-radius: inherit;`));
  });
});
