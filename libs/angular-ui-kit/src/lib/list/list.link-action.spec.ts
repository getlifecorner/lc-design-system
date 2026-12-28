import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListComponent, type ListItem } from './list.component';
import { ListItemTemplateDirective } from './list-item-template.directive';
import { audit, computedName, outcome, violations } from '../../testing/axe-jsdom';
import { valuesOf } from '../../testing/css-rules';

/**
 * A row with `href` and an `action` (since 4.2; before, the action was left out with a warning).
 * A control can't stand in a link, so the row holds both: an empty link stretched over the row and
 * named by it, as the button of a clickable row with an action, and the action above it.
 */
@Component({
  standalone: true,
  imports: [ListComponent, ListItemTemplateDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (withTemplate()) {
      <lc-list [items]="items()"><ng-template lcListItem let-item>{{ item.label }}</ng-template></lc-list>
    } @else {
      <lc-list
        [items]="items()"
        [clickable]="clickable()"
        [showChevron]="true"
        (itemClick)="events.push('item:' + $event.id)"
        (linkClick)="events.push('link:' + $event.item.id); $event.event.preventDefault()"
        (actionClick)="events.push('action:' + $event.id)"
      />
    }
  `,
})
class Host {
  readonly list = viewChild(ListComponent);
  readonly withTemplate = signal(false);
  readonly clickable = signal(false);
  readonly items = signal<ListItem[]>([
    { id: 'plan', label: 'Bauplan Erdgeschoss', subtitle: 'Fassung 3', badge: 'Neu', metadata: '14.11.', href: '#plan', action: 'Teilen', actionAriaLabel: 'Bauplan Erdgeschoss teilen' },
    { id: 'offer', label: 'Angebot Dachbegrünung', href: '#offer', action: 'Teilen', selected: true },
    { id: 'photo', label: 'Fotos vom Aufmaß', href: '#photo' },
    { id: 'old', label: 'Altes Angebot', href: '#old', action: 'Teilen', disabled: true },
  ]);
  readonly events: string[] = [];
}

describe('lc-list, a link row with an action', () => {
  let fixture: ComponentFixture<Host>;
  let warn: jest.SpyInstance;
  const el = () => fixture.nativeElement as HTMLElement;
  const rows = () => Array.from(el().querySelectorAll<HTMLElement>('[role="list"] > [role="listitem"]'));
  const linkOf = (id: number) => rows()[id].querySelector('a') as HTMLAnchorElement;
  const actionOf = (id: number) => rows()[id].querySelector('.lc-list__action-area button') as HTMLButtonElement;
  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    TestBed.configureTestingModule({ imports: [Host] });
    fixture = TestBed.createComponent(Host);
    await render();
  });

  afterEach(() => {
    fixture?.destroy();
    warn.mockRestore();
  });

  it('holds an empty link and the action beside each other, no control inside the link, and warns about nothing', () => {
    const row = rows()[0].firstElementChild as HTMLElement;
    expect(row.tagName).toBe('DIV');
    expect(row.className).toBe('lc-list__item lc-list__item--link lc-list__item--split');
    expect(row.hasAttribute('role')).toBe(false);
    expect(row.hasAttribute('tabindex')).toBe(false);
    const link = linkOf(0);
    expect(link).toBe(row.firstElementChild);
    expect(link.className).toBe('lc-list__item-button');
    expect(link.getAttribute('href')).toBe('#plan');
    expect(link.childNodes).toHaveLength(0);
    expect(actionOf(0).textContent?.trim()).toBe('Teilen');
    expect(link.compareDocumentPosition(actionOf(0)) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(row.querySelector('.lc-list__chevron')).not.toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  it('is named by the row without the action; ariaLabel wins, and the current row says so', async () => {
    expect(computedName(el(), linkOf(0))).toBe('Bauplan Erdgeschoss, Fassung 3, Neu, 14.11.');
    expect(computedName(el(), actionOf(0))).toBe('Bauplan Erdgeschoss teilen');
    expect(linkOf(0).hasAttribute('aria-current')).toBe(false);
    expect(linkOf(1).getAttribute('aria-current')).toBe('true');
    fixture.componentInstance.items.update((items) => items.map((item) => ({ ...item, ariaLabel: `${item.label} öffnen` })));
    await render();
    expect(computedName(el(), linkOf(1))).toBe('Angebot Dachbegrünung öffnen');
  });

  it('two Tab stops: the link, then the action', () => {
    const stops = Array.from(rows()[0].querySelectorAll<HTMLElement>('a[href], button, [tabindex]')).filter((node) => node.tabIndex >= 0);
    expect(stops).toEqual([linkOf(0), actionOf(0)]);
  });

  it.each([false, true])('a click on the action emits actionClick only and follows no link (clickable: %s)', async (clickable) => {
    fixture.componentInstance.clickable.set(clickable);
    await render();
    const seen = jest.fn();
    linkOf(0).addEventListener('click', seen);
    actionOf(0).click();
    expect(fixture.componentInstance.events).toEqual(['action:plan']);
    expect(seen).not.toHaveBeenCalled();
    linkOf(0).click();
    expect(fixture.componentInstance.events).toEqual(['action:plan', 'link:plan']);
  });

  it('focusItem() reaches the link and the action', async () => {
    document.body.appendChild(el());
    fixture.componentInstance.list()?.focusItem('plan');
    await render();
    expect(document.activeElement).toBe(linkOf(0));
    fixture.componentInstance.list()?.focusItem('plan', 'action');
    await render();
    expect(document.activeElement).toBe(actionOf(0));
    el().remove();
  });

  it('a busy row: the link says so in its name, does nothing, and the row reads it once', async () => {
    fixture.componentInstance.items.update(([first, ...rest]) => [{ ...first, loading: true }, ...rest]);
    await render();
    expect(linkOf(0).getAttribute('aria-busy')).toBe('true');
    expect(linkOf(0).getAttribute('aria-disabled')).toBe('true');
    expect(computedName(el(), linkOf(0))).toMatch(/^Bauplan Erdgeschoss, Fassung 3, Neu, 14\.11\., \S/);
    expect(rows()[0].querySelector('.lc-list__sr-only')).toBeNull();
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    linkOf(0).dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.events).toEqual([]);
  });

  it('without an action, or drawn by a template, the row itself is the link; a disabled row has none', async () => {
    expect(rows()[2].firstElementChild?.tagName).toBe('A');
    expect(rows()[2].firstElementChild?.className).toBe('lc-list__item lc-list__item--link');
    expect(el().querySelectorAll('a')).toHaveLength(3);
    fixture.componentInstance.withTemplate.set(true);
    await render();
    expect(el().querySelectorAll('a.lc-list__item')).toHaveLength(3);
    expect(el().querySelector('.lc-list__item-button')).toBeNull();
  });

  it('has no axe violations', async () => {
    const results = await audit(el());
    expect(violations(results)).toEqual([]);
    expect(outcome(results, 'nested-interactive')).not.toBe('violation');
  });

  it('the link covers the row and the action stands above it', () => {
    const FILE = 'list/list.component.scss';
    expect(valuesOf(FILE, '.lc-list__item-button')).toMatchObject({ position: 'absolute', inset: '0' });
    // Without it the mirrored chevron of a page from right to left took the click and led nowhere.
    expect(valuesOf(FILE, '.lc-list__item--link > .lc-list__item-button')).toEqual({ 'z-index': '1' });
    expect(valuesOf(FILE, '.lc-list__item--split .lc-list__action-area')).toEqual({ position: 'relative', 'z-index': '1' });
  });
});
