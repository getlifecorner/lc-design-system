import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, Injector, ViewEncapsulation, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { expect, userEvent, waitFor } from 'storybook/test';
import { PageHeaderComponent } from './page-header.component';
import { ButtonComponent } from '../button/button.component';
import { ChipComponent } from '../chip/chip.component';
import { TabsComponent, TabComponent } from '../tabs/tabs.component';

/** The sample company's mark (served for the stories only), for a header without `logo="full"`. */
const SAMPLE_MARK =
  'logoEmblemSrc="/sample/mark.svg" logoDarkEmblemSrc="/sample/mark-dark.svg" logoEmblemSrcWidth="64" logoEmblemSrcHeight="64"';

const meta: Meta<PageHeaderComponent> = {
  title: 'Layout/Page Header',
  component: PageHeaderComponent,
  decorators: [
    moduleMetadata({
      imports: [
        PageHeaderComponent,
        ButtonComponent,
        ChipComponent,
        TabsComponent,
        TabComponent,
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component: `
The **Page Header** is the top-of-page title block that introduces a route. It combines
breadcrumbs, a title, a subtitle, an optional badge, a primary actions area, secondary
metadata and a free-form body region — all wired up with density-aware spacing so every
page in the app gets the same vertical rhythm out of the box.

Use for the title block of an app page; the start band of a website is lc-hero.

\`focusTitle()\` (since 3.60) moves the focus to the title's heading (\`tabindex="-1"\`, read with its level)
after an action replaced the page's state, e.g. „Erneut versuchen“ (see *Focus Title After Retry*).

It is **not** the global application header (use \`lc-header\` for that, which provides
chrome like logo, user menu, theme toggle). The page header lives **inside** the routing
outlet, the application header lives **outside** of it.

---

#### Slot structure

| Slot | Purpose | Position |
|------|---------|----------|
| \`[slot="breadcrumbs"]\` | Trail navigation (\`<lc-breadcrumbs>\`) | above the title row |
| \`[slot="actions"]\` | Primary page actions (buttons, menus) | right of the title row |
| \`[slot="meta"]\` | Secondary metadata (chips, tags, timestamps) | below the title row |
| default | Long-form description text or a short sub-nav line | bottom of the header |

> **Note:** the default slot is for short header-internal content (descriptions, an
> inline sub-nav). Full-blown navigation primitives like \`lc-tabs\` — which render
> both the tab strip **and** their panels — belong **below** the page header, not
> inside it. See the *Followed by tabs* story for the correct pattern.

Empty slots collapse automatically — they do not produce phantom gaps.

---

#### Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| \`title\` | \`string\` | — | Main heading text |
| \`subtitle\` | \`string\` | — | Short supporting line below the title |
| \`overline\` | \`string\` | — | 3.3: short label **above** the title, **after** it in the DOM (a date, a section) |
| \`headingLevel\` | \`1 \\| 2 \\| 3\` | \`1\` | Semantic heading level (\`h1\`/\`h2\`/\`h3\`) |
| \`size\` | \`'compact' \\| 'secondary' \\| 'default' \\| 'comfortable' \\| 'title-compact' \\| 'display' \\| 'auth'\` | \`'default'\` | Visual scale of the whole block |
| \`badge\` | \`string\` | — | Pill rendered next to the title (e.g. \`Beta\`, \`New\`) |
| \`showDivider\` | \`boolean\` | \`false\` | Render a border-bottom divider below the header |
| \`paddingTop\` | \`'default' \\| 'none' \\| 'sm' \\| 'md'\` | \`'default'\` | 3.15: only the top padding: the size's (\`'default'\`), 0, 8 or 16 px. The bottom keeps the size's padding |

---

#### Size variants

| Size | Typical use | Title size |
|------|-------------|------------|
| \`compact\` | Side panels, data-dense tools, modals | \`--lc-font-size-lg\` |
| \`secondary\` (since 3.9) | A second title under the page's main one, e.g. the other language of a bilingual page | \`--lc-font-size-xl\`: 20 px, the \`compact\` spacing |
| \`default\` | Standard application pages: the title on the title scale | \`--lc-title\`: 23 px compact; roomy 27 px below 768 px, 32 px above |
| \`comfortable\` | Landing / welcome / onboarding pages | \`--lc-font-size-3xl\` |
| \`display\` (since 3.3) | The one display greeting (a daily view) | \`--lc-display\`: 40 px, 52 / 56 / 60 / 72 px from 1024 / 1280 / 1440 / 1920 px |
| \`auth\` (since 3.3) | The sign-in and registration \`<h1>\` | \`--lc-auth-title\`: 30 px, 34 px from 1024 px |

The size also influences gap and padding locally, so a compact header is tighter and a
comfortable header breathes more — without changing your template.

---

#### Density-awareness

The header consumes \`--lc-gap-*\` and \`--lc-card-padding-*\` like every other
layout primitive. Wrap any ancestor with \`data-lc-density\` to rescale, or use the \`size\`
input for a header-specific override.

---

#### Accessibility

- Renders the title as a real \`<h1>\`, \`<h2>\` or \`<h3>\` so screen readers get a correct document outline
- Use \`headingLevel="1"\` for the top-level page heading; nest \`headingLevel="2"\` headers below if needed
- The badge is purely decorative — if it conveys state, also expose it through accessible text
- Keep the actions slot to ≤ 3 primary buttons; overflow into a dropdown for the rest

---

#### When to use what

| Need | Component |
|------|-----------|
| App-wide chrome (logo, user menu, theme toggle) | \`lc-header\` |
| The title of the **current page** | \`lc-page-header\` |
| A reusable row of controls anywhere on a page | \`lc-toolbar\` |

---

#### Typical page layout

\`\`\`html
<lc-header ${SAMPLE_MARK} />                          <!-- global, outside <router-outlet> -->
<router-outlet />                      <!-- route below -->
  └─ <lc-page-header title="…">        <!-- one per route -->
      └─ <lc-breadcrumbs slot="breadcrumbs" />
      └─ <lc-button slot="actions" />
  <lc-toolbar>…</lc-toolbar>           <!-- 0..n per page -->
  <lc-card>…</lc-card>
\`\`\`
        `,
      },
    },
  },
  argTypes: {
    title: { control: 'text', description: 'Main heading text.', table: { defaultValue: { summary: 'undefined' } } },
    subtitle: { control: 'text', description: 'Short supporting line below the title.', table: { defaultValue: { summary: 'undefined' } } },
    overline: {
      control: 'text',
      description:
        'Since 3.3: short label shown above the title (a date, a section), semibold in `--lc-mark`, 13 px at every width. Rendered right after the heading in the DOM, so the heading is read first.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    headingLevel: {
      control: 'inline-radio',
      options: [1, 2, 3],
      description: 'Semantic heading level (does not affect size — use `size` for that).',
      table: { defaultValue: { summary: '1' } },
    },
    size: {
      control: 'inline-radio',
      options: ['compact', 'secondary', 'default', 'comfortable', 'title-compact', 'display', 'auth'],
      description:
        'Visual scale of the whole header block. `default`: the page title on the title scale (`--lc-title`: 23 px compact; roomy 27 px below 768 px, 32 px above). `display` (40–72 px greeting, weight 700), `auth` (30 / 34 px sign-in heading) — responsive, from the type-scale tokens. Since 3.9: `secondary` (20 px, the `compact` spacing) for a second title under the main one. Since 3.65: `title-compact`, the title at 32 px at every window width.',
      table: { defaultValue: { summary: 'default' } },
    },
    showDivider: {
      control: 'boolean',
      description: 'Render a divider line below the header.',
      table: { defaultValue: { summary: 'false' } },
    },
    badge: { control: 'text', description: 'Optional pill next to the title (e.g. `Beta`).', table: { defaultValue: { summary: 'undefined' } } },
    icon: { control: 'text', description: 'Optional leading icon (Tabler name) shown as a tile before the title.', table: { defaultValue: { summary: 'undefined' } } },
    iconAccent: {
      control: { type: 'inline-radio' },
      options: [undefined, 0, 1, 2, 3, 4, 5, 6],
      description: 'The colour of an area on the icon tile (since 4.0), like `iconAccent` of a row in `lc-list`. Wins over `iconVariant`',
      table: { defaultValue: { summary: 'undefined' } },
    },
    iconVariant: {
      control: 'inline-radio',
      options: ['brand', 'subtle'],
      description: '`brand`: the solid brand tile (`--lc-fill`) with white ink (default). `subtle`: a tinted tile (`--lc-selected`) with `--lc-mark` ink.',
      table: { defaultValue: { summary: 'brand' } },
    },
    titleLoading: {
      control: 'boolean',
      description: 'Since 4.0: a placeholder in the title row while the title is not known yet (no heading, `aria-busy`).',
      table: { defaultValue: { summary: 'false' } },
    },
    iconSize: {
      control: 'inline-radio',
      options: ['sm', 'md'],
      description: 'Size of the leading icon tile: `md` (40 px, default) or `sm` (32 px).',
      table: { defaultValue: { summary: 'md' } },
    },
    paddingTop: {
      control: 'inline-radio',
      options: ['default', 'none', 'sm', 'md'],
      description:
        "Since 3.15: the top padding only. `'default'`: the size's padding (e.g. 40 px for `comfortable`); `'none'` 0, `'sm'` 8 px, `'md'` 16 px. The bottom keeps the size's padding.",
      table: { defaultValue: { summary: "'default'" } },
    },
  },
};
export default meta;
type Story = StoryObj<PageHeaderComponent>;

// ─── Stories ───────────────────────────────────────────────────────────────

export const Default: Story = {
  name: 'Default — title + subtitle + actions',
  args: {
    title: 'Reports',
    subtitle: 'Compare period-over-period metrics across all your projects.',
    headingLevel: 1,
    size: 'default',
    showDivider: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'The canonical page header: title, supporting subtitle, primary actions on the ' +
          'right, and a divider separating the header from the page content below.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-page-header
        [title]="title"
        [subtitle]="subtitle"
        [headingLevel]="headingLevel"
        [size]="size"
        [showDivider]="showDivider"
        [badge]="badge"
      >
        <lc-button slot="actions" variant="outline">Export</lc-button>
        <lc-button slot="actions" variant="primary">New report</lc-button>
      </lc-page-header>
    `,
  }),
};

/** Since 4.0: the icon in the colour of the project, on a phone as a smaller mark on the title's line. */
export const WithAreaIcon: Story = {
  name: 'Icon in the colour of an area',
  args: { title: 'Halmgrund green roof', subtitle: 'Halmgrund Housing · led by Jonas Weber', icon: 'home', iconAccent: 2 },
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.0: `iconAccent` (0 to 6) gives the icon tile the colour of an area, the same as in `lc-list` and `lc-icon-tile`, so a page carries the colour that its project has in every list. On a phone the icon stands on the line of the title, and the subtitle and the actions keep the edge.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-page-header [title]="title" [subtitle]="subtitle" [icon]="icon" [iconAccent]="iconAccent">
        <lc-button slot="actions" variant="outline">Assistant</lc-button>
        <lc-button slot="actions" variant="primary">New task</lc-button>
      </lc-page-header>`,
  }),
};

/** Since 4.2: a title row that doesn't fit wraps beside the icon, never below it. */
export const IconWithStatusAndActions: Story = {
  name: 'Icon, status and actions',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: the title starts beside the icon, however much stands in its row. Where the title, the status and the actions don\'t fit into one line (here up to about 800 px), the actions take the next one. Before, the whole block moved below the icon.',
      },
    },
  },
  render: () => ({
    template: `
      <lc-page-header lang="de" title="Dachgarten Morgenbucht" subtitle="Hotel Morgenbucht · geleitet von Ben Ito" icon="sun" [iconAccent]="3">
        <lc-chip slot="title-aside" size="sm" tone="info">In Umsetzung</lc-chip>
        <lc-button slot="actions" variant="outline">Assistent</lc-button>
        <lc-button slot="actions" variant="primary">Neue Aufgabe</lc-button>
      </lc-page-header>`,
  }),
};

export const WithIcon: Story = {
  name: 'With leading icon tile',
  args: {
    title: 'Repository',
    subtitle: 'Checkout & profile',
    icon: 'git-branch',
    iconVariant: 'subtle',
    showDivider: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Set `icon` to render a leading brand tile beside the title, mirroring `lc-card`. ' +
          'Combine with `iconVariant` (`brand`/`subtle`) and `iconSize` (`sm`/`md`), and pair ' +
          'with a status badge in the `title-suffix` slot.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-page-header
        [title]="title"
        [subtitle]="subtitle"
        [icon]="icon"
        [iconVariant]="iconVariant"
        [showDivider]="showDivider"
      >
        <lc-chip slot="title-suffix" size="sm" tone="success">Ready</lc-chip>
        <lc-button slot="actions" variant="primary">Open</lc-button>
      </lc-page-header>
    `,
  }),
};

/** Since 4.0: the title is not known yet; the header keeps its place until it is. */
export const TitleLoading: Story = {
  name: 'Title loading (placeholder in the title row)',
  args: {
    titleLoading: true,
    icon: 'git-branch',
    iconVariant: 'subtle',
    showDivider: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.0: `titleLoading` while the title is not known. A placeholder bar stands in the title row in the height of the title, so the icon, the `title-aside` and the actions keep their places; no empty heading is rendered and the header is `aria-busy` until the `title` comes.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-page-header
        [title]="title"
        [titleLoading]="titleLoading"
        [icon]="icon"
        [iconVariant]="iconVariant"
        [showDivider]="showDivider"
      >
        <lc-chip slot="title-aside" size="sm" tone="neutral">Draft</lc-chip>
        <lc-button slot="actions" variant="primary">Open</lc-button>
      </lc-page-header>
    `,
  }),
};

export const WithBreadcrumbs: Story = {
  name: 'With breadcrumbs',
  args: {
    title: 'Workspace settings',
    subtitle: 'Configure billing, members and integrations.',
    showDivider: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Breadcrumbs sit above the title row in their own slot. Pair with `<lc-breadcrumbs>` ' +
          'in production — a plain `<nav>` is shown here to keep the story self-contained.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-page-header [title]="title" [subtitle]="subtitle" [showDivider]="showDivider">
        <nav slot="breadcrumbs" style="font-size:.875rem;color: var(--lc-ink-2)">
          Home · Workspace · <span style="color: var(--lc-ink);font-weight:500">Settings</span>
        </nav>
        <lc-button slot="actions" variant="primary">Save changes</lc-button>
      </lc-page-header>
    `,
  }),
};

export const WithBadgeAndMeta: Story = {
  name: 'With badge + meta chips',
  args: {
    title: 'API console',
    subtitle: 'Test endpoints against the staging environment.',
    badge: 'Beta',
    showDivider: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'The `badge` input is great for surfacing release stage (Beta, Alpha, New). ' +
          'The meta slot below the title row is the right place for secondary metadata ' +
          'like environment chips, owner labels or unsaved-change indicators.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-page-header [title]="title" [subtitle]="subtitle" [badge]="badge" [showDivider]="showDivider">
        <lc-button slot="actions" variant="primary">Open docs</lc-button>
        <lc-chip slot="meta" tone="info" size="sm">env: staging</lc-chip>
        <lc-chip slot="meta" tone="warning" size="sm">3 unsaved</lc-chip>
      </lc-page-header>
    `,
  }),
};

export const TitleSuffixBadges: Story = {
  name: 'Multiple badges beside the title (title-suffix slot)',
  args: { title: 'Project Overview', subtitle: 'Migration & modernization', showDivider: false },
  parameters: {
    docs: {
      description: {
        story:
          'When one `badge` is not enough, project the `[slot="title-suffix"]` to place ' +
          'several chips/badges inline next to the title — e.g. an identifier chip plus a ' +
          'status pill. The slot wraps on narrow viewports and collapses when empty.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-page-header [title]="title" [subtitle]="subtitle" [showDivider]="showDivider">
        <lc-chip slot="title-suffix" size="sm">identifier</lc-chip>
        <lc-chip slot="title-suffix" size="sm" tone="success">Ready</lc-chip>
        <lc-button slot="actions" variant="primary">New item</lc-button>
      </lc-page-header>
    `,
  }),
};

export const WithBodyContent: Story = {
  name: 'Followed by tabs (tabs live below the header)',
  args: { title: 'Members', subtitle: '24 active across 3 teams', showDivider: false },
  parameters: {
    docs: {
      description: {
        story:
          '`lc-tabs` renders both the tab bar **and** its panel content, so it belongs ' +
          '*below* the page header — not inside it. The header stays focused on page ' +
          'identity (title, actions, meta), while tabs own the actual page content.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-page-header [title]="title" [subtitle]="subtitle" [showDivider]="showDivider">
        <lc-button slot="actions" variant="primary">Invite member</lc-button>
      </lc-page-header>

      <lc-tabs>
        <lc-tab label="All">All members</lc-tab>
        <lc-tab label="Owners">Owners</lc-tab>
        <lc-tab label="Admins">Admins</lc-tab>
        <lc-tab label="Pending">Pending invites</lc-tab>
      </lc-tabs>
    `,
  }),
};

export const Compact: Story = {
  name: 'Compact — for side panels / modals',
  args: { title: 'Inbox', subtitle: '42 unread', size: 'compact', showDivider: true },
  parameters: {
    docs: {
      description: {
        story:
          'Use the compact size inside drawers, side panels or modals where vertical real ' +
          'estate is scarce. Title shrinks to `--lc-font-size-lg`, gaps tighten globally.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-page-header [title]="title" [subtitle]="subtitle" [size]="size" [showDivider]="showDivider">
        <lc-button slot="actions" variant="outline" size="sm">Mark all read</lc-button>
      </lc-page-header>
    `,
  }),
};

export const Comfortable: Story = {
  name: 'Comfortable — for landing / onboarding',
  args: {
    title: 'Welcome back, Clara 👋',
    subtitle: 'Here is what changed since you were away.',
    size: 'comfortable',
  },
  parameters: {
    docs: {
      description: {
        story:
          'The comfortable size produces a near-hero feel for welcome and onboarding pages — ' +
          'larger title (`--lc-font-size-3xl`), more breathing room around the block.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-page-header [title]="title" [subtitle]="subtitle" [size]="size">
        <lc-button slot="actions" variant="primary" size="lg">Continue setup</lc-button>
      </lc-page-header>
    `,
  }),
};

export const HeadingLevels: Story = {
  name: 'Heading levels',
  parameters: {
    docs: {
      description: {
        story:
          'Use `headingLevel` to choose the semantic heading element. The visual size is controlled ' +
          'independently by `size` — so you can render a semantic `<h2>` at default visual size.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display:flex;flex-direction:column;gap:1.5rem">
        <lc-page-header [headingLevel]="1" title="headingLevel=1 → <h1>" subtitle="Top of page" />
        <lc-page-header [headingLevel]="2" title="headingLevel=2 → <h2>" subtitle="Section header" />
        <lc-page-header [headingLevel]="3" title="headingLevel=3 → <h3>" subtitle="Subsection header" />
      </div>
    `,
  }),
};

export const FullExample: Story = {
  name: 'Full example — every slot used',
  parameters: {
    docs: {
      description: {
        story:
          'A realistic page header using every slot: breadcrumbs, title, subtitle, badge, ' +
          'actions, meta chips and a tabs row in the body slot.',
      },
    },
  },
  render: () => ({
    template: `
      <lc-page-header
        title="Project Phoenix"
        subtitle="Internal tools for the Q3 rebrand initiative."
        badge="Active"
        [showDivider]="true"
      >
        <nav slot="breadcrumbs" style="font-size:.875rem;color: var(--lc-ink-2)">
          Workspaces · Engineering · <span style="color: var(--lc-ink)">Project Phoenix</span>
        </nav>

        <lc-button slot="actions" variant="outline">Share</lc-button>
        <lc-button slot="actions" variant="outline">Settings</lc-button>
        <lc-button slot="actions" variant="primary">Deploy</lc-button>

        <lc-chip slot="meta" tone="success" size="sm">on track</lc-chip>
        <lc-chip slot="meta" tone="info" size="sm">12 members</lc-chip>
        <lc-chip slot="meta" tone="warning" size="sm">3 blockers</lc-chip>
      </lc-page-header>

      <lc-tabs>
        <lc-tab label="Overview">Overview content</lc-tab>
        <lc-tab label="Tasks">Tasks content</lc-tab>
        <lc-tab label="Releases">Releases content</lc-tab>
        <lc-tab label="Activity">Activity content</lc-tab>
      </lc-tabs>
    `,
  }),
};

// ─── 3.3 ───────────────────────────────────────────────────────────────────

/** A daily view's greeting: the date as an overline above the display-size h1. */
export const DisplayWithOverline: Story = {
  name: 'Display with overline (since 3.3)',
  args: {
    title: 'Guten Abend, Lena',
    overline: 'Montag, 12. Oktober',
    headingLevel: 1,
    size: 'display',
    noPaddingX: true,
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-page-header [title]="title" [overline]="overline" [headingLevel]="headingLevel" [size]="size" [noPaddingX]="noPaddingX" />
    `,
  }),
};

/** Every other page title, on the responsive title scale, with an action. */
export const TitleScale: Story = {
  parameters: { lang: 'de' },
  name: 'Title scale (since 3.3)',
  render: () => ({
    template: `
      <lc-page-header title="Projekte" overline="Hotel Morgenbucht" size="default" [noPaddingX]="true">
        <lc-button slot="actions" variant="outline">Umbenennen</lc-button>
      </lc-page-header>
    `,
  }),
};

/** Since 3.65: 32 px at every window width, beside `default`. */
export const TitleCompact: Story = {
  name: 'Title Compact',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: `size="title-compact"` has the title scale\'s line height and letter spacing (1.15, −0.02em) and a subtitle at `--lc-text`, but the title stays 32 px at every window width, for app pages whose content should start high up. First `title-compact`, then `default` for comparison: its title is 23 px in compact and, in roomy, 27 px below 768 px and 32 px above. The hook `--lc-page-header-title-font-size` still wins.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px;">
        <lc-page-header title="Projekte" subtitle="12 laufende Projekte" size="title-compact" [noPaddingX]="true">
          <lc-button slot="actions" variant="outline">Projekt anlegen</lc-button>
        </lc-page-header>
        <lc-page-header title="Projekte" subtitle="12 laufende Projekte" size="default" [headingLevel]="2" [noPaddingX]="true" />
      </div>
    `,
  }),
};

/** Since 3.65 as a story: your own steps for the title, with the size hook. */
export const FixedScale: Story = {
  name: 'Fixed Scale',
  parameters: {
    docs: {
      description: {
        story:
          'A page with its own steps for the title sets the hook `--lc-page-header-title-font-size` (since 3.44) in its media queries, on the header or an ancestor; no selector on the title is needed. Here `size="display"` has 36 px from 1024 px, 40 px from 1280 px and 48 px from 1680 px. Below 1024 px the hook is not set, so the title keeps the 40 px of `display`. Use `rem`, so the title grows with the user\'s text size.',
      },
      source: {
        code: `.page-greeting {
  @media (min-width: 1024px) { --lc-page-header-title-font-size: 2.25rem; }
  @media (min-width: 1280px) { --lc-page-header-title-font-size: 2.5rem; }
  @media (min-width: 1680px) { --lc-page-header-title-font-size: 3rem; }
}

<lc-page-header class="page-greeting" size="display" title="Guten Morgen, Marlene" />`,
        language: 'html',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de">
        <lc-page-header class="page-greeting" title="Guten Morgen, Marlene" overline="Dienstag, 17. November" size="display" [noPaddingX]="true" />
      </div>`,
    styles: [
      `@media (min-width: 1024px) { .page-greeting { --lc-page-header-title-font-size: 2.25rem; } }
       @media (min-width: 1280px) { .page-greeting { --lc-page-header-title-font-size: 2.5rem; } }
       @media (min-width: 1680px) { .page-greeting { --lc-page-header-title-font-size: 3rem; } }`,
    ],
  }),
};

/** The sign-in heading: 30 px, 34 px from 1024 px. */
export const AuthTitle: Story = {
  name: 'Auth title (since 3.3)',
  render: () => ({
    template: `<lc-page-header title="Anmelden" size="auth" [noPaddingX]="true" />`,
  }),
};


/** Since 3.9: a second title under the page's main one, 20 px with the `compact` spacing. */
export const Secondary: Story = {
  name: 'Secondary (since 3.9)',
  args: {
    title: 'Workspace members',
    subtitle: 'Two people share this workspace',
    headingLevel: 2,
    size: 'secondary',
  },
  parameters: {
    docs: {
      description: {
        story:
          '`size="secondary"`: the title at `--lc-font-size-xl` (20 px, line height 25 px, bold), the subtitle at `--lc-text`, with the `compact` gaps and padding. The heading level stays a separate choice (`headingLevel`).',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<lc-page-header [title]="title" [subtitle]="subtitle" [headingLevel]="headingLevel" [size]="size" />`,
  }),
};

/**
 * Since 3.9: the bilingual error page: the German `<h1>` on the title scale and
 * the English `<h2>` under it at 20 px, each with its own `lang`.
 */
export const BilingualPage: Story = {
  name: 'Bilingual page (since 3.9)',
  parameters: {
    docs: {
      description: {
        story:
          'A static error page in two languages: `size="default"` for the German `<h1>`, `size="secondary"` for the English `<h2>` below it. `lang` on each header, so screen readers switch the voice and hyphenation follows the language. Both `noPaddingX`, in a padded page.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column;">
        <lc-page-header lang="de" [headingLevel]="1" size="default" title="Farnholm ist gerade nicht erreichbar"
                        subtitle="Wir arbeiten daran. Versuch es in ein paar Minuten noch einmal." [noPaddingX]="true" />
        <lc-page-header lang="en" [headingLevel]="2" size="secondary" title="Can't reach Farnholm right now"
                        subtitle="We're working on it. Try again in a few minutes." [noPaddingX]="true" />
      </div>
    `,
  }),
};

/** Since 3.9: `secondary` at every heading level, with and without a subtitle, in English and German. */
export const SecondaryLevels: Story = {
  name: 'Secondary at every level (since 3.9)',
  parameters: {
    docs: {
      description: {
        story:
          '`size="secondary"` with `headingLevel` 1, 2 and 3 (`<h1>`, `<h2>`, `<h3>`): the same 20 px title. "Projektmitgliedereinstellungen" is 289.9 px wide at 20 px and fits a 360 px phone on one line; a longer word hyphenates in the page language.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <lc-page-header lang="en" [headingLevel]="1" size="secondary" title="Settings" />
        <lc-page-header lang="de" [headingLevel]="2" size="secondary" title="Projektmitgliedereinstellungen"
                        subtitle="Wer gehört zu deinem Projektraum?" />
        <lc-page-header lang="en" [headingLevel]="3" size="secondary" title="Notifications"
                        subtitle="Choose what we tell you about" />
      </div>
    `,
  }),
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';
type LargeTextStory = StoryObj<PageHeaderComponent & { textSize: StoryTextSize }>;

const textSizeArgType = {
  control: 'inline-radio',
  options: ['200%', '100%'],
  description:
    "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
  table: { defaultValue: { summary: "'200%'" } },
} as const;

/** One language block: a greeting, a page title with one action, and the sign-in title. */
const largeTextHeaders = (lang = 'en', greeting = '', title = '', action = '', auth = '') => `
  <div lang="${lang}">
    <lc-page-header [headingLevel]="1" size="display" title="${greeting}" />
    <lc-page-header [headingLevel]="2" size="default" title="${title}">
      <lc-button slot="actions" variant="secondary" size="sm">${action}</lc-button>
    </lc-page-header>
    <lc-page-header [headingLevel]="2" size="auth" title="${auth}" [noPaddingX]="true" />
  </div>`;

/**
 * Since 3.11: titles with a word wider than the line at 320 px and 200 % text.
 * The root text size is raised in the canvas only (`#storybook-root`), so the
 * docs page keeps 100 %.
 */
export const LargeText: LargeTextStory = {
  name: 'Long Words at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.11: a greeting (`display`, `<h1>`), a page title with one action (`title`, `<h2>`) and the sign-in title (`auth`), with the root text at 200 %. The title uses `overflow-wrap: anywhere`: a word wider than the whole line ("Marlene-Wilhelmine", "Customers" at 320 px) breaks inside the word instead of running past the screen edge, after hyphenation was tried. The actions are never wider than the row, so they wrap below the title. At 100 % (`textSize`) nothing changes. German, then English. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 16px 24px; display: flex; flex-direction: column; gap: 32px;">
        ${largeTextHeaders('de', 'Hallo, Marlene-Wilhelmine', 'Projekte', 'Einladen', 'Im Projektraum anmelden')}
        ${largeTextHeaders('en', 'Hello, Marlene-Wilhelmine', 'Customers', 'Invite', 'Sign in to the portal')}
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

/**
 * Since 3.15: `paddingTop` sets only the top padding; the bottom keeps the
 * size's padding.
 */
export const PaddingTop: Story = {
  args: { paddingTop: 'md' },
  parameters: {
    docs: {
      description: {
        story:
          'Four `size="comfortable"` headers, each in a 1 px dashed frame: `paddingTop` `default` (40 px, the size\'s padding), `none` (0), `sm` (8 px) and `md` (16 px; the control sets this frame). The bottom stays 40 px. With `lc-app-page paddingTop="md"`, `paddingTop="none"` puts the `h1` 16 px below the app header (*Layout/App Shell → State Page Aligned*).',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="border: 1px dashed var(--lc-field-line);"><lc-page-header title="Standard" subtitle="paddingTop: default" size="comfortable" /></div>
        <div style="border: 1px dashed var(--lc-field-line);"><lc-page-header title="Ohne Abstand" subtitle="paddingTop: none" size="comfortable" paddingTop="none" /></div>
        <div style="border: 1px dashed var(--lc-field-line);"><lc-page-header title="Klein" subtitle="paddingTop: sm" size="comfortable" paddingTop="sm" /></div>
        <div style="border: 1px dashed var(--lc-field-line);"><lc-page-header title="Mittel" subtitle="paddingTop: {{ paddingTop }}" size="comfortable" [paddingTop]="paddingTop" /></div>
      </div>`,
  }),
};

/** Since 3.44: a slot beside the heading, outside it. */
export const TitleAside: Story = {
  name: 'Title Aside',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: `[slot="title-aside"]` sits beside the heading but outside it, so status chips and a live region (`role="status"`) there are not part of the heading’s accessible name: the `h1` is named „Rechnungsübersicht“ only. Hidden when empty. `title-suffix` keeps its place inside the heading (second header, for comparison: its name is „Rechnungsübersicht Entwurf“).',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px;">
        <lc-page-header title="Rechnungsübersicht" subtitle="Januar bis Dezember">
          <lc-chip slot="title-aside" size="sm" tone="warning">Entwurf</lc-chip>
          <span slot="title-aside" role="status" style="font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">Geändert</span>
          <lc-button slot="actions" variant="outline" size="sm">Teilen</lc-button>
          <lc-button slot="actions" variant="primary" size="sm">Neu</lc-button>
        </lc-page-header>
        <lc-page-header title="Rechnungsübersicht" subtitle="title-suffix (inside the heading)" [headingLevel]="2">
          <lc-chip slot="title-suffix" size="sm" tone="warning">Entwurf</lc-chip>
        </lc-page-header>
      </div>`,
  }),
};

/**
 * The wrap-order demo of 3.44: the app sets the hook in a container query on
 * its own wrapper (an app stylesheet, so no view encapsulation).
 */
@Component({
  selector: 'lc-page-header-aside-wrap-demo',
  standalone: true,
  imports: [PageHeaderComponent, ButtonComponent, ChipComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .story-aside-wrap { container-type: inline-size; }
    @container (30rem <= width < 56rem) {
      .story-aside-wrap lc-page-header { --lc-page-header-title-aside-below: 1; }
    }
  `,
  template: `
    <div class="story-aside-wrap" lang="de">
      <lc-page-header title="Rechnungsübersicht" subtitle="Januar bis Dezember">
        <lc-chip slot="title-aside" size="sm" tone="warning">Entwurf</lc-chip>
        <lc-chip slot="title-aside" size="sm">Geändert</lc-chip>
        <lc-button slot="actions" variant="outline" size="sm">Teilen</lc-button>
        <lc-button slot="actions" variant="primary" size="sm">Neu</lc-button>
      </lc-page-header>
    </div>
  `,
})
class PageHeaderAsideWrapDemoComponent {}

/** Since 3.44: the aside wraps before the actions. */
export const AsideWrapOrder: Story = {
  name: 'Aside Wrap Order',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: `--lc-page-header-title-aside-below: 1` puts `title-aside` on its own line under the title row, so the title and the actions keep line 1 (visual order title → actions → aside; keep the aside free of focusable content). The app sets it where the row gets tight; here a container query on the wrapper sets it from 30rem to below 56rem. At 1280 px everything fits on one line (hook 0); at 768 px the chips wrap below the title while „Teilen“ and „Neu“ stay beside it (hook 1); at 360 px the hook is 0 again and the row wraps in its default order. No ResizeObserver.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [PageHeaderAsideWrapDemoComponent] },
    template: `<lc-page-header-aside-wrap-demo />`,
  }),
};

/** Since 3.44: overline colour and title size hooks. */
export const OverlineAndTitleHooks: Story = {
  name: 'Overline And Title Hooks',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: `--lc-page-header-overline-fg` (default `--lc-mark`) and `--lc-page-header-title-font-size` (default: the size’s value, for `size="default"` the title scale), set on the host or an ancestor. First: the defaults. Second: overline in `--lc-ink-2`, title 20 px. Third: title 32 px.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px;">
        <lc-page-header overline="Arbeitsbereich" title="Kostenstellen" subtitle="Standard" />
        <lc-page-header overline="Arbeitsbereich" title="Kostenstellen" subtitle="Overline sekundär, Titel 20 px"
          style="--lc-page-header-overline-fg: var(--lc-ink-2); --lc-page-header-title-font-size: 1.25rem;" />
        <div style="--lc-page-header-title-font-size: 2rem;">
          <lc-page-header overline="Arbeitsbereich" title="Kostenstellen" subtitle="Titel 32 px über einen Vorfahren" />
        </div>
      </div>`,
  }),
};

/**
 * Since 3.60: the page „Kosten“ fails to load; „Erneut versuchen“ replaces the
 * error with the numbers, and `focusTitle()` moves the focus to the page title.
 */
@Component({
  selector: 'lc-page-header-retry-demo',
  standalone: true,
  imports: [PageHeaderComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" style="max-width: 640px;">
      <lc-page-header title="Kosten" subtitle="Dezember 2026" [headingLevel]="1" />
      @if (failed()) {
        <div role="alert" style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 16px; border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-control); background: var(--lc-surface);">
          <p style="margin: 0; flex: 1 1 14rem; color: var(--lc-ink);">Die Zahlen konnten nicht geladen werden.</p>
          <lc-button variant="outline" (clicked)="retry()">Erneut versuchen</lc-button>
        </div>
      } @else {
        <p style="margin: 0; color: var(--lc-ink);">Ausgaben im Dezember: 2.184,30 € (Vormonat 2.031,85 €).</p>
      }
    </div>
  `,
})
class PageHeaderRetryDemoComponent {
  private readonly header = viewChild.required(PageHeaderComponent);
  private readonly injector = inject(Injector);
  protected readonly failed = signal(true);

  protected retry(): void {
    this.failed.set(false);
    // The used button is gone after this render: focus the page title.
    afterNextRender(() => this.header().focusTitle(), { injector: this.injector });
  }
}

const FOCUS_TITLE_SNIPPET = `readonly header = viewChild.required(PageHeaderComponent);
private readonly injector = inject(Injector);

retry(): void {
  this.failed.set(false);
  afterNextRender(() => this.header().focusTitle(), { injector: this.injector });
}`;

export const FocusTitleAfterRetry: Story = {
  name: 'Focus Title After Retry',
  decorators: [moduleMetadata({ imports: [PageHeaderRetryDemoComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Since 3.60: the page „Kosten“ couldn't load its numbers; „Erneut versuchen“ replaces the error with them, so the button that had focus disappears. The page then calls `focusTitle()` after the render: the title's heading (`h1`; levels 1, 2 and 3 work alike) gets `tabindex=\"-1\"` and the focus (WCAG 2.4.3), stays out of the Tab order and is read with its level. After a keyboard action it shows the 2 px `--lc-mark` ring (offset 2 px); nothing moves. Without a `title` the call does nothing. The story presses „Erneut versuchen“ with the keyboard on load.",
      },
      source: { code: FOCUS_TITLE_SNIPPET, language: 'typescript' },
    },
  },
  render: () => ({ template: `<lc-page-header-retry-demo />` }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const button = await waitFor(() => {
      const b = canvasElement.querySelector<HTMLButtonElement>('lc-button button');
      expect(b).not.toBeNull();
      return b as HTMLButtonElement;
    });
    button.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => {
      const active = canvasElement.ownerDocument.activeElement as HTMLElement | null;
      expect(active?.tagName).toBe('H1');
      expect(active?.textContent?.trim()).toBe('Kosten');
      expect(active?.getAttribute('tabindex')).toBe('-1');
    });
  },
};
