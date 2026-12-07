import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AccordionComponent } from './accordion/accordion.component';
import { AlertComponent } from './alert/alert.component';
import { ButtonComponent } from './button/button.component';
import { CalloutComponent } from './callout/callout.component';
import { CardComponent } from './card/card.component';
import { ChatComponent } from './chat/chat.component';
import { ConfirmDialogComponent } from './confirm-dialog/confirm-dialog.component';
import { ErrorDisplayComponent } from './error-display/error-display.component';
import { HeaderComponent } from './header/header.component';
import { NotificationCenterComponent } from './notification-center/notification-center.component';
import { PageHeaderComponent } from './page-header/page-header.component';

/**
 * 3.55 (request 076, D-14, owner decision 2026-12-07, review F-1): the 11
 * components with a `title` input keep no `title` attribute on their host, so
 * a static `title="…"` is no browser tooltip over the whole component. The
 * visible title is unchanged; `lc-button`'s inner `<button>` keeps its
 * documented native tooltip.
 */
@Component({
  standalone: true,
  imports: [
    AccordionComponent, AlertComponent, ButtonComponent, CalloutComponent, CardComponent, ChatComponent,
    ConfirmDialogComponent, ErrorDisplayComponent, HeaderComponent, NotificationCenterComponent, PageHeaderComponent,
  ],
  template: `
    <lc-accordion title="Probe" />
    <lc-alert title="Probe" message="Body" />
    <lc-button title="Probe">Go</lc-button>
    <lc-button id="bound-button" [title]="bound()">Go</lc-button>
    <lc-callout title="Probe">Body</lc-callout>
    <lc-card title="Probe">Body</lc-card>
    <lc-chat title="Probe" [messages]="[]" />
    <lc-confirm-dialog title="Probe" message="Sure?" [open]="true" />
    <lc-error-display title="Probe" message="Failed" />
    <lc-header title="Probe" [showUserMenu]="false" />
    <lc-notification-center title="Probe" [notifications]="[]" />
    <lc-page-header title="Probe" />
  `,
})
class TitleHostsComponent {
  readonly bound = signal('Probe');
}

const TAGS = [
  'lc-accordion', 'lc-alert', 'lc-button', 'lc-callout', 'lc-card', 'lc-chat', 'lc-confirm-dialog',
  'lc-error-display', 'lc-header', 'lc-notification-center', 'lc-page-header',
];

describe('title input hosts (3.55, request 076, D-14)', () => {
  let root: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TitleHostsComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(TitleHostsComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    root = fixture.nativeElement as HTMLElement;
  });

  it.each(TAGS.map((tag) => [tag]))('%s keeps no title attribute on its host', (tag) => {
    const hosts = Array.from(root.querySelectorAll(tag));
    expect(hosts.length).toBeGreaterThan(0);
    for (const host of hosts) expect(host.hasAttribute('title')).toBe(false);
  });

  it.each(TAGS.filter((tag) => tag !== 'lc-button').map((tag) => [tag]))('%s still shows the title as text', (tag) => {
    const host = root.querySelector(`:scope > ${tag}`) as HTMLElement;
    expect(host.textContent).toContain('Probe');
  });

  it('lc-button keeps the title on its inner button (static and bound), its native tooltip', () => {
    const buttons = Array.from(root.querySelectorAll(':scope > lc-button'));
    expect(buttons).toHaveLength(2);
    for (const host of buttons) {
      expect(host.querySelector('button')?.getAttribute('title')).toBe('Probe');
      expect(host.hasAttribute('title')).toBe(false);
    }
  });
});
