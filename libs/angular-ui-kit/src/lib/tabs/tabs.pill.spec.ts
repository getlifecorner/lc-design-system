import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { audit, violations } from '../../testing/axe-jsdom';
import { TabComponent, TabsComponent, type TabAccent, type TabsVariant } from './tabs.component';

interface OpenTab {
  key: string;
  label: string;
  group?: string;
  accent?: TabAccent;
  closable?: boolean;
}

@Component({
  imports: [TabsComponent, TabComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-tabs mode="links" [variant]="variant()" ariaLabel="Open pages" panelId="page">
      @for (tab of tabs(); track tab.key) {
        <lc-tab
          [label]="tab.label"
          [href]="'#' + tab.key"
          [current]="tab.key === current()"
          [group]="tab.group ?? ''"
          [accent]="tab.accent"
          [closable]="!!tab.closable"
          (closed)="close(tab.key)"
        />
      }
    </lc-tabs>
    <div id="page" role="tabpanel" aria-label="Page">Page</div>
  `,
})
class HostComponent {
  readonly variant = signal<TabsVariant>('pill');
  readonly current = signal('2041');
  readonly tabs = signal<OpenTab[]>([
    { key: 'start', label: 'Start', accent: 1 },
    { key: 'tickets', label: 'Tickets', group: 'support', accent: 2 },
    { key: '2041', label: '#2041', group: 'support', closable: true },
    { key: '2045', label: '#2045', group: 'support', closable: true },
    { key: 'invoices', label: 'Invoices', accent: 4, closable: true },
  ]);
  close(key: string): void {
    this.tabs.update((tabs) => tabs.filter((tab) => tab.key !== key));
  }
}

/** Since 4.0: `lc-tabs mode="links" variant="pill"`, the open documents of an app. */
describe('lc-tabs variant="pill" (4.0)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  const el = (): HTMLElement => fixture.nativeElement;
  const links = () => [...el().querySelectorAll<HTMLElement>('[role="tab"]')];
  const names = () => links().map((tab) => tab.textContent?.trim());
  const boxes = () => [...el().querySelectorAll<HTMLElement>('.lc-tabs__group')];
  const press = async (target: HTMLElement, key: string) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return event;
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });
  afterEach(() => fixture.nativeElement.remove());

  it('puts neighbouring tabs of a group in one box, in the colour of the first tab that has one', () => {
    expect(boxes().map((box) => box.querySelectorAll('[role="tab"]').length)).toEqual([1, 3, 1]);
    expect(boxes().map((box) => box.style.getPropertyValue('--_lc-tabs-accent'))).toEqual(['var(--lc-area-1)', 'var(--lc-area-2)', 'var(--lc-area-4)']);
  });

  it('is still one tab list with one current tab; boxes and crosses are not in it', () => {
    expect(names()).toEqual(['Start', 'Tickets', '#2041', '#2045', 'Invoices']);
    expect(links().filter((tab) => tab.getAttribute('aria-selected') === 'true').map((tab) => tab.textContent?.trim())).toEqual(['#2041']);
    expect(boxes().every((box) => box.getAttribute('role') === 'presentation')).toBe(true);
    expect([...el().querySelectorAll('.lc-tabs__close')].map((cross) => cross.getAttribute('aria-hidden'))).toEqual(['true', 'true', 'true']);
  });

  it('closes a tab by its cross', () => {
    el().querySelector<HTMLElement>('.lc-tabs__close')?.click();
    fixture.detectChanges();
    expect(names()).toEqual(['Start', 'Tickets', '#2045', 'Invoices']);
  });

  it('closes the focused tab with Delete and moves the focus to the tab in its place, else to the last one', async () => {
    links()[2].focus();
    expect((await press(links()[2], 'Delete')).defaultPrevented).toBe(true);
    expect(names()).toEqual(['Start', 'Tickets', '#2045', 'Invoices']);
    expect(document.activeElement).toBe(links()[2]);

    links()[3].focus();
    await press(links()[3], 'Delete');
    expect(names()).toEqual(['Start', 'Tickets', '#2045']);
    expect(document.activeElement).toBe(links()[2]);
  });

  it('Delete does nothing on a tab that cannot be closed, nor in the line variant', async () => {
    links()[1].focus();
    expect((await press(links()[1], 'Delete')).defaultPrevented).toBe(false);
    host.variant.set('line');
    fixture.detectChanges();
    expect(boxes()).toHaveLength(0);
    expect(el().querySelector('.lc-tabs__close')).toBeNull();
    links()[2].focus();
    await press(links()[2], 'Delete');
    expect(names()).toHaveLength(5);
  });

  it('has no axe violations', async () => {
    expect(violations(await audit(el()))).toEqual([]);
  });
});
