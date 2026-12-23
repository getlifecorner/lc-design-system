import type { Meta, StoryObj } from '@storybook/angular';
import { applicationConfig, moduleMetadata } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, provideRouter, withHashLocation } from '@angular/router';
import { fn, expect, userEvent, within } from 'storybook/test';
import { TabComponent, TabsComponent, type TabAccent } from './tabs.component';

// `selectedIndex` is a model(); its `selectedIndexChange` output binding exists on
// the component but not as a class property, so Storybook's inferred arg type has
// to be widened for the action.
type TabsArgs = TabsComponent & { selectedIndexChange: (index: number) => void };

const meta: Meta<TabsArgs> = {
  title: 'Navigation/Tabs',
  component: TabsComponent,
  args: {
    selectedIndexChange: fn(),
  },
  parameters: {
    docs: {
      description: {
        component: `
The Tabs component organizes content into switchable panels.
Use it for settings pages, multi-section views, and content categorization.

**Key Features:**
- Horizontal and vertical orientation
- Icon support per tab
- Badge support per tab (counts or status labels)
- Disabled tabs
- Lazy content rendering
- Two-way selection binding via \`[(selectedIndex)]\`
- Keyboard navigation (arrow keys, Home, End) moves focus and selection together
- Tabs added or removed at runtime (e.g. via \`@for\`) are picked up automatically
- Since 3.44: a horizontal tab list that doesn't fit scrolls on its own (WCAG 1.4.10) and keeps the selected tab in view
- Since 3.44: \`mode="links"\`: a tab list of links (\`route\` + \`queryParams\`, or \`href\`) for a router outlet; the app marks the \`current\` tab
- Since 3.45: \`showIcons\` renders the tabs' icons; an overflowing horizontal list fades out at the side(s) that hide tabs; vertical tabs stack (list above the panel) in a container narrower than 31rem
- Since 4.0: \`variant="pill"\` with \`mode="links"\` for the open pages of an app: tabs in a \`group\` share a box in their \`accent\` colour, and a \`closable\` tab closes by its cross or the Delete key
        `,
      },
    },
  },
  argTypes: {
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      description: 'Tab bar direction',
      table: { defaultValue: { summary: 'horizontal' } },
    },
    mode: {
      control: 'inline-radio',
      options: ['panels', 'links'],
      description:
        'Since 3.44: `links` renders a tab list of links for content shown elsewhere (a router outlet), no panels. The `lc-tab` with `current` is `aria-selected`; clicks only navigate; arrows move the focus, Enter/Space follow the link. `lc-tab` inputs: `route`, `queryParams`, `queryParamsHandling`, `href`, `current`, `tabId`',
      table: { defaultValue: { summary: 'panels' } },
    },
    variant: {
      control: 'inline-radio',
      options: ['line', 'pill'],
      description:
        'Since 4.0: the look of `mode="links"`. `pill`: open pages in an app\'s header. `lc-tab` (since 4.0): `group` (neighbouring tabs share a box), `accent` (area colour 1 to 6 of the icon), `closable` and its output `closed`',
      table: { defaultValue: { summary: 'line' } },
    },
    showIcons: {
      control: 'boolean',
      description:
        'Since 3.45: renders each `lc-tab` `icon` (16 px, decorative) before its label; a tab grows by 24 px. Off: the `icon` input is not rendered (as before), so existing layouts don\'t move',
      table: { defaultValue: { summary: 'false' } },
    },
    panelId: {
      control: 'text',
      description: 'Since 3.44: `mode="links"`: `aria-controls` of every tab, the id of the element that shows the content. Empty renders none',
      table: { defaultValue: { summary: "''" } },
    },
    selectedIndex: {
      control: 'number',
      description: 'Selected tab index (two-way bindable)',
      table: { defaultValue: { summary: '0' } },
    },
    selectedIndexChange: { action: 'selectedIndexChange', description: 'Emitted when a tab is selected (index)' },
    ariaLabel: {
      control: 'text',
      description: 'Since 3.48: accessible name of the `role="tablist"` (both modes). Empty renders none',
      table: { defaultValue: { summary: "''" } },
    },
    replaceUrl: {
      control: 'boolean',
      description:
        'Since 3.48: `mode="links"`: route tabs navigate with `replaceUrl`, so Back leaves the tool. Ctrl/Cmd/Shift or middle clicks stay the browser\'s; `href` tabs ignore it. `lc-tab` (since 3.48): `tooltip`, `disabledReason` (a disabled tab stays arrow-reachable with the reason as tooltip), `muted` (quiet ink), `hint` (a quiet second text before the badge). CSS hooks: `--lc-tabs-gap`, `--lc-tabs-panel-padding` (default 16 px each)',
      table: { defaultValue: { summary: 'false' } },
    },
  },
};

export default meta;
type Story = StoryObj<TabsArgs>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <lc-tabs (selectedIndexChange)="selectedIndexChange($event)">
        <lc-tab label="Overview">
          <div style="padding: 16px;">
            <h3 style="margin: 0 0 8px; font-size: 16px; font-weight: 600;">Project Overview</h3>
            <p style="margin: 0; font-size: 14px; color: var(--color-text-secondary); line-height: 1.6;">
              This project is currently in the development phase. The team has completed 12 of 15 tasks
              for this sprint. Overall progress is at 75% with an expected completion date of May 15, 2026.
            </p>
          </div>
        </lc-tab>
        <lc-tab label="Activity">
          <div style="padding: 16px;">
            <h3 style="margin: 0 0 12px; font-size: 16px; font-weight: 600;">Recent Activity</h3>
            <div style="display: flex; flex-direction: column; gap: 12px; font-size: 14px;">
              <div style="display: flex; gap: 8px; color: var(--color-text-secondary);">
                <span style="color: var(--color-text-tertiary); min-width: 60px;">2h ago</span>
                <span>Mika pushed 3 commits to <strong>feature/auth</strong></span>
              </div>
              <div style="display: flex; gap: 8px; color: var(--color-text-secondary);">
                <span style="color: var(--color-text-tertiary); min-width: 60px;">5h ago</span>
                <span>Ben closed issue <strong>#142</strong></span>
              </div>
              <div style="display: flex; gap: 8px; color: var(--color-text-secondary);">
                <span style="color: var(--color-text-tertiary); min-width: 60px;">1d ago</span>
                <span>Mika merged PR <strong>#89</strong></span>
              </div>
            </div>
          </div>
        </lc-tab>
        <lc-tab label="Settings" icon="cog-6-tooth">
          <div style="padding: 16px;">
            <h3 style="margin: 0 0 12px; font-size: 16px; font-weight: 600;">Project Settings</h3>
            <div style="display: flex; flex-direction: column; gap: 12px; max-width: 400px;">
              <lc-input label="Project Name" placeholder="My Project"></lc-input>
              <lc-select label="Visibility" placeholder="Select..." [options]="[{value: 'public', label: 'Public'}, {value: 'private', label: 'Private'}]"></lc-select>
            </div>
          </div>
        </lc-tab>
      </lc-tabs>`,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const activityTab = canvas.getByRole('tab', { name: /activity/i });
    await userEvent.click(activityTab);
    await expect(args['selectedIndexChange']).toHaveBeenCalledWith(1);
  },
};

export const WithIcons: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Tabs with leading icons for visual context. Since 3.45: icons render only with `[showIcons]="true"` on `lc-tabs` (16 px, +24 px per tab); without it the `icon` inputs stay unrendered, as before.',
      },
    },
  },
  render: () => ({
    template: `
      <lc-tabs [showIcons]="true">
        <lc-tab label="Dashboard" icon="home">
          <div style="padding: 16px;">
            <p style="margin: 0; color: var(--color-text-secondary);">Dashboard content with analytics and metrics.</p>
          </div>
        </lc-tab>
        <lc-tab label="Users" icon="users">
          <div style="padding: 16px;">
            <p style="margin: 0; color: var(--color-text-secondary);">User management and team members.</p>
          </div>
        </lc-tab>
        <lc-tab label="Settings" icon="cog-6-tooth">
          <div style="padding: 16px;">
            <p style="margin: 0; color: var(--color-text-secondary);">Application configuration.</p>
          </div>
        </lc-tab>
      </lc-tabs>`,
  }),
};

export const WithBadges: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Tabs with badges for counts or status. Set content via `badge` and the color via `badgeVariant` (`default`, `primary`, `success`, `warning`, `error`, `info`).',
      },
    },
  },
  render: () => ({
    template: `
      <lc-tabs>
        <lc-tab label="Inbox" [badge]="12" badgeVariant="primary">
          <p style="padding: 16px; margin: 0; color: var(--color-text-secondary);">12 unread messages.</p>
        </lc-tab>
        <lc-tab label="Drafts" [badge]="3">
          <p style="padding: 16px; margin: 0; color: var(--color-text-secondary);">3 drafts pending.</p>
        </lc-tab>
        <lc-tab label="Errors" [badge]="2" badgeVariant="error">
          <p style="padding: 16px; margin: 0; color: var(--color-text-secondary);">2 failed deliveries.</p>
        </lc-tab>
        <lc-tab label="Updates" badge="New" badgeVariant="success">
          <p style="padding: 16px; margin: 0; color: var(--color-text-secondary);">Fresh product updates.</p>
        </lc-tab>
        <lc-tab label="Archive">
          <p style="padding: 16px; margin: 0; color: var(--color-text-secondary);">Archived conversations.</p>
        </lc-tab>
      </lc-tabs>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const inboxTab = canvas.getByRole('tab', { name: /inbox/i });
    await expect(inboxTab).toHaveTextContent('12');
  },
};

export const Vertical: Story = {
  parameters: {
    docs: { description: { story: 'Vertical tabs work well for settings pages with many sections.' } },
  },
  render: () => ({
    template: `
      <lc-tabs orientation="vertical">
        <lc-tab label="General" icon="identification">
          <div style="padding: 16px; max-width: 400px;">
            <h3 style="margin: 0 0 16px; font-size: 16px; font-weight: 600;">General Settings</h3>
            <div style="display: flex; flex-direction: column; gap: 12px;">
              <lc-input label="Display Name" placeholder="Clara Bennett"></lc-input>
              <lc-input label="Email" type="email" placeholder="john@example.com"></lc-input>
            </div>
          </div>
        </lc-tab>
        <lc-tab label="Security" icon="shield-check">
          <div style="padding: 16px; max-width: 400px;">
            <h3 style="margin: 0 0 16px; font-size: 16px; font-weight: 600;">Security</h3>
            <div style="display: flex; flex-direction: column; gap: 12px;">
              <lc-input label="Current Password" type="password" placeholder="••••••••"></lc-input>
              <lc-input label="New Password" type="password" placeholder="••••••••"></lc-input>
            </div>
          </div>
        </lc-tab>
        <lc-tab label="Notifications" icon="bell">
          <div style="padding: 16px;">
            <h3 style="margin: 0 0 16px; font-size: 16px; font-weight: 600;">Notifications</h3>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              <lc-checkbox label="Email notifications"></lc-checkbox>
              <lc-checkbox label="Push notifications"></lc-checkbox>
              <lc-checkbox label="Weekly digest"></lc-checkbox>
            </div>
          </div>
        </lc-tab>
        <lc-tab label="Billing" icon="credit-card">
          <div style="padding: 16px;">
            <h3 style="margin: 0 0 8px; font-size: 16px; font-weight: 600;">Billing</h3>
            <p style="margin: 0; font-size: 14px; color: var(--color-text-secondary);">Current plan: Pro ($29/month)</p>
          </div>
        </lc-tab>
      </lc-tabs>`,
  }),
};

export const WithDisabledTab: Story = {
  render: () => ({
    template: `
      <lc-tabs>
        <lc-tab label="Published">
          <p style="padding: 16px; margin: 0; color: var(--color-text-secondary);">Published content visible to everyone.</p>
        </lc-tab>
        <lc-tab label="Drafts">
          <p style="padding: 16px; margin: 0; color: var(--color-text-secondary);">Your unpublished drafts.</p>
        </lc-tab>
        <lc-tab label="Analytics" [disabled]="true">
          <p style="padding: 16px; margin: 0; color: var(--color-text-secondary);">Upgrade to Pro for analytics.</p>
        </lc-tab>
      </lc-tabs>`,
  }),
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27: the active panel is a tab stop (`tabindex="0"`, after the tab list) and is focused here as Tab would focus it (in the story view). It shows the kit ring inside its edge, because panels often sit flush in a card: 2 px `--color-primary-500`, 2 px inset (4.36:1 light, 9.95:1 dark on the page), `Highlight` in forced colours. A mouse click shows none (`:focus-visible`).',
      },
    },
  },
  render: () => ({
    template: `
      <lc-tabs>
        <lc-tab label="Overview">
          <p style="margin: 0; color: var(--color-text-secondary);">This project is in the development phase: 12 of 15 tasks of this sprint are done.</p>
        </lc-tab>
        <lc-tab label="Activity">
          <p style="margin: 0; color: var(--color-text-secondary);">Mika pushed 3 commits to feature/auth.</p>
        </lc-tab>
      </lc-tabs>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.lc-tabs__panel--active')?.focus({ preventScroll: true });
  },
};

/** The tabs of the router-links stories (since 3.44). */
const LINK_TABS = {
  en: [
    { key: 'overview', label: 'Overview' },
    { key: 'cost-centres', label: 'Cost centres' },
    { key: 'allocation', label: 'Allocation' },
    { key: 'history', label: 'History' },
  ],
  de: [
    { key: 'uebersicht', label: 'Übersicht' },
    { key: 'kostenstellen', label: 'Kostenstellen' },
    { key: 'leistungsverrechnung', label: 'Leistungsverrechnung' },
    { key: 'aenderungsverlauf', label: 'Änderungsverlauf' },
    { key: 'anhaenge', label: 'Anhänge' },
  ],
};

/** An empty routed page for the stories' own router. */
@Component({ standalone: true, template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class TabsRoutePageComponent {}

/**
 * The app side of `mode="links"`: the open tab is `?tab=` in the URL (a
 * reload or a shared link lands on it); the outlet sits in the tabpanel.
 */
@Component({
  selector: 'lc-tabs-router-links-demo',
  standalone: true,
  imports: [TabsComponent, TabComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [attr.lang]="lang()">
      <lc-tabs mode="links" panelId="demo-tab-panel" [replaceUrl]="replaceUrl()" [ariaLabel]="ariaLabel()">
        @for (t of tabs(); track t.key) {
          <lc-tab
            [label]="t.label"
            [tabId]="'demo-tab-' + t.key"
            route="."
            [queryParams]="{ tab: t.key }"
            queryParamsHandling="merge"
            [current]="t.key === currentKey()"
          ></lc-tab>
        }
      </lc-tabs>
      <div role="tabpanel" id="demo-tab-panel" [attr.aria-labelledby]="'demo-tab-' + currentKey()" style="padding: 16px; color: var(--color-text-secondary);">
        {{ lang() === 'de' ? 'Inhalt' : 'Content' }}: {{ currentLabel() }}
      </div>
    </div>
  `,
})
class TabsRouterLinksDemoComponent {
  /** Language of the tabs. */
  readonly lang = input<'en' | 'de'>('en');
  /** The tab shown when the URL has no `?tab=`. */
  readonly defaultKey = input('');
  /** Since 3.48: the tabs replace the history entry. */
  readonly replaceUrl = input(false);
  /** Since 3.48: the tab list's name. */
  readonly ariaLabel = input('');
  private readonly query = toSignal(inject(ActivatedRoute).queryParamMap);
  protected readonly tabs = computed(() => LINK_TABS[this.lang()]);
  protected readonly currentKey = computed(() => {
    const key = this.query()?.get('tab');
    const keys = this.tabs().map((t) => t.key);
    return key && keys.includes(key) ? key : this.defaultKey() || keys[0];
  });
  protected readonly currentLabel = computed(() => this.tabs().find((t) => t.key === this.currentKey())?.label ?? '');
}

const routerLinksDecorators = [
  applicationConfig({ providers: [provideRouter([{ path: '**', component: TabsRoutePageComponent }], withHashLocation())] }),
  moduleMetadata({ imports: [TabsRouterLinksDemoComponent] }),
];

/** Since 3.44: the tab strip is the navigation for a router outlet. */
export const RouterLinks: Story = {
  name: 'Router Links',
  decorators: routerLinksDecorators,
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: `mode="links"`. Each `lc-tab` is a link (`route="."`, `[queryParams]="{ tab: key }"`, `queryParamsHandling="merge"`), so the open tab lives in the URL (`?tab=`): a reload or a shared link shows the same tab, also in prerendered HTML (`aria-selected` and `href` are in it). The app reads `?tab=` and sets `current`; a click only navigates. The tab list is `role="tablist"` with `role="tab"` links; ←/→, Home and End move the focus, Enter or Space follow the link. The app’s outlet is `<div role="tabpanel" id="demo-tab-panel">`, the `panelId` of the tabs, labelled by the current tab’s `tabId`. The story has its own router on the hash.',
      },
    },
  },
  render: () => ({ template: `<lc-tabs-router-links-demo lang="en" />` }),
};

/** Since 3.44: German labels; the list scrolls at 360 px and keeps the current tab in view. */
export const RouterLinksGerman: Story = {
  name: 'Router Links (German)',
  decorators: routerLinksDecorators,
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: five German tabs; the current tab without `?tab=` is „Änderungsverlauf“. At 360 px the tabs don’t fit: the tab list scrolls on its own (the page doesn’t, WCAG 1.4.10), and the current tab is scrolled fully into view after the first render (`scrollLeft` only, no smooth scrolling). The focus ring is drawn inside the tab, so the scroller does not clip it.',
      },
    },
  },
  render: () => ({ template: `<lc-tabs-router-links-demo lang="de" defaultKey="aenderungsverlauf" />` }),
};

/** Since 3.48: a tool's tabs replace the address. */
export const RouterLinksReplaceUrl: Story = {
  name: 'Router Links Replace Url',
  decorators: routerLinksDecorators,
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.48: `[replaceUrl]="true"` on `lc-tabs mode="links"`: a plain click on a route tab navigates with `replaceUrl` (`RouterLink.replaceUrl`), so the browser\'s Back leaves the tool instead of walking back through its tabs. A Ctrl/Cmd/Shift or middle click stays the browser\'s (a new tab or window). The list is named „Bereiche“ (`ariaLabel`). Without `replaceUrl` every tab click pushes a history entry, as before.',
      },
    },
  },
  render: () => ({ template: `<lc-tabs-router-links-demo lang="de" [replaceUrl]="true" ariaLabel="Bereiche" />` }),
};

/** Since 3.48: the facet's part tabs. */
export const TabStatesGerman: Story = {
  name: 'Tab States (DE)',
  args: { ariaLabel: 'Facetten', selectedIndex: 0 },
  parameters: {
    controls: { include: ['ariaLabel', 'orientation', 'selectedIndex'] },
    docs: {
      description: {
        story:
          'Since 3.48: the list is named „Facetten“ (`ariaLabel`). „Ticket“ and „Problem“ carry a `hint` (12 px, tertiary ink: „12 Status“) before the badge („3 Treffer“); the tab\'s name is „Ticket 12 Status 3 Treffer“. „Änderung“ has a `tooltip` (on hover and keyboard focus). „Workflow“ is `disabled` with a `disabledReason`: dimmed, never selected, but the arrow keys reach it and show the reason (`aria-describedby`); „Archiv“ is disabled without a reason and is skipped, as before. „Regeln“ is `muted` (quiet ink, weight 400; 5.84:1 light, 7.31:1 dark): it names a place edited elsewhere and is still selectable. At 360 px the list scrolls.',
      },
    },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [TabComponent] },
    template: `
      <div lang="de">
        <lc-tabs [ariaLabel]="ariaLabel" [orientation]="orientation || 'horizontal'" [(selectedIndex)]="selectedIndex">
          <lc-tab label="Ticket" hint="12 Status" badge="3 Treffer" badgeVariant="primary">Statusmodell der Tickets: 12 Status, 3 Treffer.</lc-tab>
          <lc-tab label="Problem" hint="4 Status" badge="1 Treffer">Statusmodell der Probleme.</lc-tab>
          <lc-tab label="Änderung" tooltip="Änderungen folgen dem Ticket-Modell">Statusmodell der Änderungen.</lc-tab>
          <lc-tab label="Workflow" [disabled]="true" disabledReason="Wird im Rich Client bearbeitet">—</lc-tab>
          <lc-tab label="Archiv" [disabled]="true">—</lc-tab>
          <lc-tab label="Regeln" [muted]="true">Die Regeln werden in der Regelverwaltung gepflegt.</lc-tab>
        </lc-tabs>
      </div>`,
  }),
};

/** Since 3.48: a pane that is a card of its own sits flush. */
export const FlushPanel: Story = {
  name: 'Flush Panel',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.48: `--lc-tabs-gap` (list to panel) and `--lc-tabs-panel-padding` are read where they apply and never declared, so they can be set on the tabs or any ancestor. Here both are `0`: the pane is a card of its own and sits flush under the list. Defaults: 16 px each (`--lc-density-gap-md`, `--lc-density-padding-md`), as before.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [TabComponent] },
    template: `
      <div lang="de" style="--lc-tabs-gap: 0; --lc-tabs-panel-padding: 0;">
        <lc-tabs ariaLabel="Was aufgenommen wird">
          <lc-tab label="Felder">
            <div style="padding: 16px; border: 1px solid var(--color-border); border-top: 0; border-radius: 0 0 var(--border-radius-lg) var(--border-radius-lg); background: var(--color-surface); color: var(--color-text-primary);">
              Titel, Beschreibung, Priorität und Kategorie werden aufgenommen.
            </div>
          </lc-tab>
          <lc-tab label="Anhänge">
            <div style="padding: 16px; border: 1px solid var(--color-border); border-top: 0; border-radius: 0 0 var(--border-radius-lg) var(--border-radius-lg); background: var(--color-surface); color: var(--color-text-primary);">
              Anhänge bis 10 MB.
            </div>
          </lc-tab>
        </lc-tabs>
      </div>`,
  }),
};

/** Since 3.50: a muted tab keeps its muted ink on hover. */
export const MutedTabs: Story = {
  name: 'Muted Tabs',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.50: `muted` tabs („Regeln“, „Workflows“) name places edited elsewhere: tertiary ink at weight 400 (5.84:1 light, 7.31:1 dark on the page). On hover they take the hover fill and keep the tertiary ink (5.30:1 light, 6.65:1 dark on the fill), so they never look like the other tabs; before 3.50 hover switched to the primary ink. Selected and focus look as before: a selected muted tab looks selected. „Ticket“ carries a `hint`.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [TabComponent] },
    template: `
      <div lang="de">
        <lc-tabs ariaLabel="Teile der Facette">
          <lc-tab label="Ticket" hint="12 Status">Statusmodell der Tickets.</lc-tab>
          <lc-tab label="Regeln" [muted]="true">Die Regeln werden in der Regelverwaltung gepflegt.</lc-tab>
          <lc-tab label="Workflows" [muted]="true" hint="Rich Client">Workflows werden im Rich Client bearbeitet.</lc-tab>
          <lc-tab label="Felder">Felder der Facette.</lc-tab>
        </lc-tabs>
      </div>`,
  }),
};

/** The open pages of the sample app; closing one removes it from the list. */
@Component({
  selector: 'lc-tabs-open-pages-demo',
  imports: [TabsComponent, TabComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="lc-frame" [attr.lang]="lang()" style="padding: 8px; background: var(--color-sidebar);">
      <lc-tabs mode="links" variant="pill" panelId="open-page" [showIcons]="true" [ariaLabel]="lang() === 'de' ? 'Offene Seiten' : 'Open pages'">
        @for (tab of open(); track tab.key) {
          <lc-tab
            [label]="tab.label"
            [icon]="tab.icon"
            route="."
            [queryParams]="{ page: tab.key }"
            queryParamsHandling="merge"
            [tabId]="'open-tab-' + tab.key"
            [current]="tab.key === current()"
            [group]="tab.group"
            [accent]="tab.accent"
            [closable]="tab.closable"
            (closed)="close(tab.key)"
          />
        }
      </lc-tabs>
    </div>
    <div role="tabpanel" id="open-page" [attr.aria-labelledby]="'open-tab-' + current()" style="padding: 16px; color: var(--color-text-secondary);">{{ currentLabel() }}</div>
  `,
})
class TabsOpenPagesDemoComponent {
  /** Language of the tabs. */
  readonly lang = input<'en' | 'de'>('en');
  private readonly query = toSignal(inject(ActivatedRoute).queryParamMap);
  private readonly closed = signal<readonly string[]>([]);
  protected readonly open = computed(() => {
    const de = this.lang() === 'de';
    const tabs: { key: string; label: string; icon: string; group: string; accent: TabAccent | undefined; closable: boolean }[] = [
      { key: 'start', label: 'Start', icon: 'home', group: '', accent: undefined, closable: false },
      { key: 'support', label: de ? 'Supportanfragen' : 'Support tickets', icon: 'lifebuoy', group: 'support', accent: 2, closable: false },
      { key: '2041', label: '#2041', icon: '', group: 'support', accent: undefined, closable: true },
      { key: '2045', label: '#2045', icon: '', group: 'support', accent: undefined, closable: true },
      { key: 'invoices', label: de ? 'Rechnungen' : 'Invoices', icon: 'receipt', group: 'invoices', accent: 4, closable: true },
    ];
    return tabs.filter((tab) => !this.closed().includes(tab.key));
  });
  protected readonly current = computed(() => {
    const page = this.query()?.get('page');
    return this.open().find((tab) => tab.key === page)?.key ?? 'support';
  });
  protected readonly currentLabel = computed(() => this.open().find((tab) => tab.key === this.current())?.label ?? '');

  protected close(key: string): void {
    this.closed.update((keys) => [...keys, key]);
  }
}

/** Since 4.0: the open pages of an app, in its header. */
export const OpenPages: Story = {
  name: 'Open Pages',
  decorators: [
    applicationConfig({ providers: [provideRouter([{ path: '**', component: TabsRoutePageComponent }], withHashLocation())] }),
    moduleMetadata({ imports: [TabsOpenPagesDemoComponent] }),
  ],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: `mode="links" variant="pill"`. "Support tickets" and the two tickets opened from it share a box (`group`), in the area colour of the first tab that has an `accent`. A `closable` tab closes by its cross or by Delete while it has the focus; the app removes it on `closed`, and the focus goes to the tab in its place. The cross is not in the accessibility tree, because a tab list holds only tabs. The list scrolls on its own when it does not fit.',
      },
    },
  },
  render: () => ({ template: `<lc-tabs-open-pages-demo />` }),
};

/** Since 4.0: the same in German. */
export const OpenPagesDe: Story = {
  ...OpenPages,
  name: 'Open Pages (German)',
  render: () => ({ template: `<lc-tabs-open-pages-demo lang="de" />` }),
};
