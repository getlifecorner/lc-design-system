import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { By } from '@angular/platform-browser';
import { compile } from 'sass';
import { join } from 'path';
import { NotificationCenterComponent, Notification } from './notification-center.component';

const now = new Date();
const ago = (mins: number) => new Date(now.getTime() - mins * 60000);

@Component({
  standalone: true,
  imports: [NotificationCenterComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<lc-notification-center
    [notifications]="notifications()"
    [title]="title()"
    [framed]="framed()"
    [showSearch]="showSearch()"
    [showFilter]="showFilter()"
    [showTimestamp]="showTimestamp()"
    [showPriority]="showPriority()"
    [emptyMessage]="emptyMessage()"
    [groupByCategory]="groupByCategory()"
    [dateLocale]="dateLocale()"
    (notificationClick)="clicked = $event"
    (notificationDismiss)="dismissed = $event"
    (notificationAction)="actioned = $event"
    (markAllRead)="markedAll = true"
    (clearAll)="clearedAll = true"
  />`,
})
class TestHost {
  notifications = signal<Notification[]>([
    { id: '1', title: 'Deploy success', message: 'v2.1 deployed', tone: 'success', timestamp: ago(5), read: false, category: 'CI/CD' },
    { id: '2', title: 'Error in pipeline', tone: 'danger', timestamp: ago(10), read: false, priority: 'urgent', category: 'CI/CD' },
    { id: '3', title: 'New comment', message: 'Alice commented on PR #42', tone: 'info', timestamp: ago(30), read: true, category: 'Code Review', actionLabel: 'View' },
    { id: '4', title: 'Disk warning', tone: 'warning', timestamp: ago(120), read: true, priority: 'high' },
  ]);
  title = signal('Notifications');
  framed = signal(true);
  showSearch = signal(true);
  showFilter = signal(true);
  showTimestamp = signal(true);
  showPriority = signal(false);
  emptyMessage = signal('No notifications');
  groupByCategory = signal(false);
  dateLocale = signal('de-DE');
  clicked: Notification | null = null;
  dismissed: string | null = null;
  actioned: Notification | null = null;
  markedAll = false;
  clearedAll = false;
}

describe('NotificationCenterComponent', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost], providers: [provideHttpClient(withXhr())] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('should create', () => {
    expect(el.querySelector('lc-notification-center')).toBeTruthy();
  });

  it('should show title', () => {
    expect(el.querySelector('.lc-nc__title')?.textContent?.trim()).toBe('Notifications');
  });

  it('should show unread badge', () => {
    const badge = el.querySelector('.lc-nc__badge');
    expect(badge?.textContent?.trim()).toBe('2');
  });

  it('should render notification items', () => {
    expect(el.querySelectorAll('.lc-nc__item').length).toBe(4);
  });

  it('should show notification title', () => {
    const titles = el.querySelectorAll('.lc-nc__item-title');
    // Sorted by priority (urgent first), then timestamp
    expect(titles[0].textContent?.trim()).toBe('Error in pipeline');
  });

  it('should show notification message', () => {
    const messages = el.querySelectorAll('.lc-nc__item-message');
    expect(messages.length).toBeGreaterThan(0);
  });

  it('should highlight unread notifications', () => {
    const unread = el.querySelectorAll('.lc-nc__item--unread');
    expect(unread.length).toBe(2);
  });

  it('should highlight urgent notifications', () => {
    const urgent = el.querySelectorAll('.lc-nc__item--urgent');
    expect(urgent.length).toBe(1);
  });

  it('should show type icons', () => {
    const icons = el.querySelectorAll('.lc-nc__item-icon');
    expect(icons.length).toBe(4);
    // Now uses lc-icon instead of emoji
    expect(icons[0].tagName.toLowerCase()).toBe('lc-icon');
  });

  it('should show timestamps', () => {
    const times = el.querySelectorAll('.lc-nc__item-time');
    expect(times.length).toBe(4);
    expect(times[0].textContent?.trim()).toContain('m ago');
  });

  it('should show action button', () => {
    const action = el.querySelector('.lc-nc__item-action');
    expect(action?.textContent?.trim()).toBe('View');
  });

  it('should show dismiss button on hover', () => {
    const dismiss = el.querySelectorAll('.lc-nc__item-dismiss');
    expect(dismiss.length).toBe(4);
  });

  it('should show category tag', () => {
    const cats = el.querySelectorAll('.lc-nc__item-category');
    expect(cats.length).toBeGreaterThan(0);
  });

  // -- Filters --

  it('should show filter buttons', () => {
    const filters = el.querySelectorAll('.lc-nc__filter');
    expect(filters.length).toBeGreaterThan(1); // All + type filters
  });

  it('should filter by type', () => {
    const errorFilter = Array.from(el.querySelectorAll('.lc-nc__filter')).find(
      f => f.textContent?.includes('Error')
    ) as HTMLElement;
    errorFilter.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.lc-nc__item').length).toBe(1);
  });

  it('should reset filter to all', () => {
    const errorFilter = Array.from(el.querySelectorAll('.lc-nc__filter')).find(
      f => f.textContent?.includes('Error')
    ) as HTMLElement;
    errorFilter.click();
    fixture.detectChanges();
    const allFilter = el.querySelector('.lc-nc__filter') as HTMLElement;
    allFilter.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.lc-nc__item').length).toBe(4);
  });

  it('should hide filters when disabled', () => {
    host.showFilter.set(false);
    fixture.detectChanges();
    expect(el.querySelector('.lc-nc__filters')).toBeFalsy();
  });

  // -- Search --

  it('should filter by search query', () => {
    const searchCmp = fixture.debugElement.query(By.css('lc-search-input')).componentInstance;
    searchCmp.searchChange.emit('comment');
    fixture.detectChanges();
    expect(el.querySelectorAll('.lc-nc__item').length).toBe(1);
  });

  // -- Events --

  it('should emit click event', () => {
    const item = el.querySelector('.lc-nc__item') as HTMLElement;
    item.click();
    expect(host.clicked).toBeTruthy();
  });

  it('should emit dismiss event', () => {
    const dismiss = el.querySelector('.lc-nc__item-dismiss') as HTMLElement;
    dismiss.click();
    expect(host.dismissed).toBeTruthy();
  });

  it('should emit action event', () => {
    const action = el.querySelector('.lc-nc__item-action') as HTMLElement;
    action.click();
    expect(host.actioned).toBeTruthy();
  });

  it('should emit markAllRead', () => {
    const btn = Array.from(el.querySelectorAll('.lc-nc__action-btn')).find(
      b => b.textContent?.includes('Mark all read')
    ) as HTMLElement;
    btn.click();
    expect(host.markedAll).toBe(true);
  });

  it('should emit clearAll', () => {
    const btn = Array.from(el.querySelectorAll('.lc-nc__action-btn')).find(
      b => b.textContent?.includes('Clear all')
    ) as HTMLElement;
    btn.click();
    expect(host.clearedAll).toBe(true);
  });

  // -- Empty state --

  it('should show empty state when no notifications', () => {
    host.notifications.set([]);
    fixture.detectChanges();
    expect(el.querySelector('.lc-nc__empty')).toBeTruthy();
    expect(el.querySelector('.lc-nc__empty-text')?.textContent?.trim()).toBe('No notifications');
  });

  it('should hide badge when no unread', () => {
    host.notifications.set([
      { id: '1', title: 'Read one', tone: 'info', timestamp: ago(5), read: true },
    ]);
    fixture.detectChanges();
    expect(el.querySelector('.lc-nc__badge')).toBeFalsy();
  });

  // -- Priority --

  it('should show priority labels when enabled', () => {
    host.showPriority.set(true);
    fixture.detectChanges();
    const priorities = el.querySelectorAll('.lc-nc__item-priority');
    expect(priorities.length).toBeGreaterThan(0);
  });

  // -- Group by category --

  it('should group by category', () => {
    host.groupByCategory.set(true);
    fixture.detectChanges();
    const headers = el.querySelectorAll('.lc-nc__group-header');
    expect(headers.length).toBeGreaterThan(0);
  });

  // -- Sort --

  it('should sort urgent items first', () => {
    const titles = el.querySelectorAll('.lc-nc__item-title');
    expect(titles[0].textContent?.trim()).toBe('Error in pipeline'); // urgent priority
  });

  it('should not reorder the caller\'s notifications array while sorting', () => {
    const input = host.notifications();
    const idsBefore = input.map(n => n.id);
    // trigger a re-computation without a filter (the unfiltered path used to sort in place)
    host.showPriority.set(true);
    fixture.detectChanges();
    expect(input.map(n => n.id)).toEqual(idsBefore);
    expect(idsBefore).toEqual(['1', '2', '3', '4']);
  });

  it('should render a single list without group headers when not grouping', () => {
    expect(el.querySelectorAll('.lc-nc__group-header').length).toBe(0);
    expect(el.querySelectorAll('.lc-nc__item').length).toBe(4);
  });

  // -- Keyboard access --

  it('should render the title as a button that activates the row exactly once', () => {
    const title = el.querySelector('.lc-nc__item-title') as HTMLButtonElement;
    expect(title.tagName).toBe('BUTTON');
    const clicks: Notification[] = [];
    fixture.debugElement.query(By.directive(NotificationCenterComponent)).componentInstance
      .notificationClick.subscribe((n: Notification) => clicks.push(n));

    title.click(); // what Enter/Space on a focused button dispatches
    expect(clicks.length).toBe(1);
    expect(clicks[0].title).toBe('Error in pipeline');
  });

  it('should not activate the row when the dismiss or action button is used', () => {
    const clicks: Notification[] = [];
    fixture.debugElement.query(By.directive(NotificationCenterComponent)).componentInstance
      .notificationClick.subscribe((n: Notification) => clicks.push(n));

    (el.querySelector('.lc-nc__item-dismiss') as HTMLElement).click();
    (el.querySelector('.lc-nc__item-action') as HTMLElement).click();
    expect(clicks.length).toBe(0);
    expect(host.dismissed).toBe('2');
    expect(host.actioned?.id).toBe('3');
  });

  describe('focus after a press that removes the button (4.0)', () => {
    const press = (button: HTMLElement) => {
      button.focus();
      button.click();
      fixture.detectChanges();
    };
    const dismissButtons = () => Array.from(el.querySelectorAll<HTMLElement>('.lc-nc__item-dismiss'));
    const action = (label: string) =>
      Array.from(el.querySelectorAll<HTMLElement>('.lc-nc__action-btn')).find(button => button.textContent?.includes(label)) as HTMLElement;
    const center = () =>
      fixture.debugElement.query(By.directive(NotificationCenterComponent)).componentInstance as NotificationCenterComponent;

    beforeEach(() => document.body.appendChild(fixture.nativeElement));
    afterEach(() => (fixture.nativeElement as HTMLElement).remove());

    it('goes to the row that takes the place of the dismissed one, at the end to the last row', () => {
      center().notificationDismiss.subscribe(id => host.notifications.update(all => all.filter(n => n.id !== id)));
      press(dismissButtons()[1]);
      expect(document.activeElement).toBe(dismissButtons()[1]);
      press(dismissButtons()[2]);
      expect(dismissButtons()).toHaveLength(2);
      expect(document.activeElement).toBe(dismissButtons()[1]);
    });

    it('goes to the empty state when the list is cleared', () => {
      center().clearAll.subscribe(() => host.notifications.set([]));
      press(action('Clear all'));
      expect(document.activeElement).toBe(el.querySelector('.lc-nc__empty'));
      expect(document.activeElement?.textContent).toContain('No notifications');
    });

    it('goes to the first row, never to "Clear all", when all are marked as read', () => {
      center().markAllRead.subscribe(() => host.notifications.update(all => all.map(n => ({ ...n, read: true }))));
      press(action('Mark all'));
      expect(document.activeElement).toBe(el.querySelector('.lc-nc__item-title'));
    });

    it('stays where it is while the row stays, and is not taken from another control', () => {
      const first = dismissButtons()[0];
      press(first);
      expect(document.activeElement).toBe(first);
      const search = el.querySelector('input') as HTMLElement;
      search.focus();
      host.notifications.update(all => all.filter(n => n.id !== '2'));
      fixture.detectChanges();
      expect(document.activeElement).toBe(search);
    });
  });

  it('goes back to "All" when the last notification of the chosen filter is gone (4.0)', () => {
    const [, error] = Array.from(el.querySelectorAll('.lc-nc__filter')) as HTMLElement[];
    error.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.lc-nc__item')).toHaveLength(1);
    host.notifications.update(all => all.filter(n => n.tone !== 'danger'));
    fixture.detectChanges();
    expect(el.querySelectorAll('.lc-nc__item')).toHaveLength(3);
    expect(el.querySelector('.lc-nc__filter--all')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('should label each dismiss button with its notification title', () => {
    const dismiss = el.querySelector('.lc-nc__item-dismiss') as HTMLElement;
    expect(dismiss.getAttribute('aria-label')).toBe('Dismiss notification: Error in pipeline');
  });

  it('should expose the active filter via aria-pressed', () => {
    const [all, error] = Array.from(el.querySelectorAll('.lc-nc__filter')) as HTMLElement[];
    expect(all.getAttribute('aria-pressed')).toBe('true');
    expect(error.getAttribute('aria-pressed')).toBe('false');
    error.click();
    fixture.detectChanges();
    expect(all.getAttribute('aria-pressed')).toBe('false');
    expect(error.getAttribute('aria-pressed')).toBe('true');
  });

  // -- Locale --

  it('should format old dates with the configured locale', () => {
    host.notifications.set([
      { id: 'old', title: 'Old one', tone: 'info', timestamp: new Date(2024, 0, 31), read: true },
    ]);
    fixture.detectChanges();
    expect(el.querySelector('.lc-nc__item-time')?.textContent?.trim()).toBe('31.01.2024');

    host.dateLocale.set('en-US');
    fixture.detectChanges();
    expect(el.querySelector('.lc-nc__item-time')?.textContent?.trim()).toBe('01/31/2024');
  });

  // -- Search input --

  it('should show search input', () => {
    expect(el.querySelector('lc-search-input')).toBeTruthy();
  });

  // -- Since 4.0: in a drawer or a popover --

  describe('in a part with its own edge and heading', () => {
    const set = (change: () => void): void => {
      change();
      fixture.detectChanges();
    };

    it('is a card by itself, and only its rows without `framed`', () => {
      expect(el.querySelector('.lc-nc--framed')).toBeTruthy();
      set(() => host.framed.set(false));
      expect(el.querySelector('.lc-nc--framed')).toBeNull();
    });

    it('leaves out the heading and its count without a title, the actions stay', () => {
      set(() => host.title.set(''));
      expect(el.querySelector('h3, .lc-nc__badge')).toBeNull();
      expect([...el.querySelectorAll('.lc-nc__header--bare .lc-nc__action-btn')].map((b) => b.textContent)).toEqual(['Mark all read', 'Clear all']);
    });

    it('has no header at all without a title and without notifications', () => {
      set(() => { host.title.set(''); host.notifications.set([]); });
      expect(el.querySelector('.lc-nc__header')).toBeNull();
      expect(el.querySelector('.lc-nc__empty')).toBeTruthy();
    });

    it('leaves out the search, and the whole line with the filters', () => {
      set(() => host.showSearch.set(false));
      expect(el.querySelector('lc-search-input')).toBeNull();
      expect(el.querySelector('.lc-nc__tools .lc-nc__filters')).toBeTruthy();
      set(() => host.showFilter.set(false));
      expect(el.querySelector('.lc-nc__tools')).toBeNull();
    });
  });

  // -- Since 4.0: what a row says --

  it('says that a row is unread, which only the dot and the weight show', () => {
    const titles = [...el.querySelectorAll<HTMLElement>('.lc-nc__item-title')];
    const described = titles.map((title) => el.querySelector(`#${title.getAttribute('aria-describedby')}`)?.textContent ?? null);
    expect(described).toEqual(['Unread', null, 'Unread', null]);
    expect(el.querySelectorAll('[id$="-unread"]')).toHaveLength(1);
    expect(el.querySelector<HTMLElement>('[id$="-unread"]')?.hidden).toBe(true);
  });

  it('draws an own icon on the tile of the tone', () => {
    host.notifications.set([
      { id: 'i', title: 'Invoice overdue', tone: 'danger', icon: 'banknotes', timestamp: ago(5) },
      { id: 'n', title: 'No icon', tone: 'danger', timestamp: ago(6) },
    ]);
    fixture.detectChanges();
    const icons = fixture.debugElement.queryAll(By.css('.lc-nc__item-tile--danger lc-icon'));
    expect(icons.map((icon) => icon.componentInstance.name())).toEqual(['banknotes', 'x-circle']);
  });

  it('counts and filters a notification without a tone as information', () => {
    host.notifications.set([
      { id: 'a', title: 'No tone', timestamp: ago(5) },
      { id: 'b', title: 'Done', tone: 'success', timestamp: ago(6) },
    ]);
    fixture.detectChanges();
    const filters = [...el.querySelectorAll<HTMLElement>('.lc-nc__filter')];
    expect(filters.map((f) => f.textContent?.trim())).toEqual(['All 2', 'Success 1', 'Info 1']);
    filters[2].click();
    fixture.detectChanges();
    expect([...el.querySelectorAll('.lc-nc__item-title')].map((t) => t.textContent)).toEqual(['No tone']);
  });

  it('closes a row with the time, the category and the action', () => {
    const comment = [...el.querySelectorAll('.lc-nc__item')].find((item) => item.textContent?.includes('New comment'));
    expect([...(comment?.querySelector('.lc-nc__item-footer')?.children ?? [])].map((part) => part.textContent?.trim())).toEqual(['30m ago', 'Code Review', 'View']);
  });

  it('does not repeat the category under its group', () => {
    host.groupByCategory.set(true);
    fixture.detectChanges();
    expect(el.querySelectorAll('.lc-nc__item-category')).toHaveLength(0);
    expect([...el.querySelectorAll('.lc-nc__group-header')].map((h) => h.textContent)).toEqual(['CI/CD', 'Other', 'Code Review']);
  });

  it('has no last line when there is nothing to say in it', () => {
    host.showTimestamp.set(false);
    host.notifications.set([{ id: 'a', title: 'Only a title', timestamp: ago(5) }]);
    fixture.detectChanges();
    expect(el.querySelector('.lc-nc__item-footer')).toBeNull();
  });

  it('has nothing to search or filter while it is empty', () => {
    host.notifications.set([]);
    fixture.detectChanges();
    expect(el.querySelector('.lc-nc__tools')).toBeNull();
    expect(el.querySelector('.lc-nc__empty')).not.toBeNull();
  });
});

/**
 * Request 036 (review r1): with German labels the header actions need 324 of
 * 294 px at 360 and were clipped. The header wraps them onto a second line,
 * end-aligned; geometry is measured in the browser (build.md).
 */
describe('NotificationCenterComponent header wrap (036)', () => {
  const css = compile(join(__dirname, 'notification-center.component.scss')).css;
  const body = (selector: string) => {
    const found = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => m[1].trim() === selector);
    expect(found).toHaveLength(1);
    return found[0][2];
  };

  it('wraps the actions with a row gap only, so a header that fits stays on one line', () => {
    const header = body('.lc-nc__header');
    expect(header).toMatch(/flex-wrap:\s*wrap;/);
    expect(header).toMatch(/row-gap:\s*var\(--lc-space-1\);/);
    expect(header).not.toMatch(/(^|[\s;])(column-)?gap:/);
    expect(header).toMatch(/justify-content:\s*space-between;/);
    // 4.0: the edge of a card, so the header, the rows and the heading of a drawer share it (was 16px);
    // directly in a body it is the padding of that body (`--_lc-nc-in`).
    expect(header).toMatch(/padding:\s*var\(--lc-space-3\) var\(--_lc-nc-in, var\(--lc-card-padding\)\);/);
  });

  it('keeps the wrapped actions at the end of the line', () => {
    const actions = body('.lc-nc__header-actions');
    expect(actions).toMatch(/margin-inline-start:\s*auto;/);
    expect(actions).toMatch(/gap:\s*8px;/);
  });
});
