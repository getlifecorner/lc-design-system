import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ToolbarComponent } from './toolbar.component';
import { ButtonComponent } from '../button/button.component';

const meta: Meta<ToolbarComponent> = {
  title: 'Layout/Toolbar',
  component: ToolbarComponent,
  decorators: [moduleMetadata({ imports: [ToolbarComponent, ButtonComponent] })],
  parameters: {
    docs: {
      description: {
        component: `
The **Toolbar** is a horizontal strip for grouping related controls — filters, search, sort,
primary actions — above a table, inside a card, on top of a drawer, or anywhere a row of
buttons needs consistent visual rhythm.

It is **not** the global application header (use \`lc-header\` for that) and it is **not** a
page title block (use \`lc-page-header\` for that). It is a generic control bar that can
appear multiple times on the same screen.

---

#### Slot structure

| Slot | Purpose | Alignment |
|------|---------|-----------|
| \`[slot="start"]\` | Leading content — title stub, primary filter, icon | left |
| default | Middle content — search, secondary filters; grows to fill | flexible |
| \`[slot="end"]\` | Trailing actions — buttons, menus | right (auto) |

Empty slots collapse automatically (\`:empty { display: none }\`) so they do not produce
phantom gaps. If you only fill \`start\` and \`end\`, the middle becomes a flex spacer and
the end slot pushes itself to the right edge — no manual \`lc-spacer\` needed.

---

#### Density-awareness

The toolbar reads \`--lc-density-gap-*\` and \`--lc-density-padding-*\` from the cascade.
Wrapping any ancestor with \`data-density="compact|cosy|comfortable"\` automatically
rescales gap and padding without changing the template.

The local \`density\` input lets a single toolbar override the cascade — useful when one
toolbar (e.g. inside a card) should be tighter than the surrounding page.

---

#### Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| \`density\` | \`'compact' \\| 'cosy' \\| 'comfortable'\` | \`'cosy'\` | Local override of density tokens |
| \`background\` | \`'transparent' \\| 'surface' \\| 'muted'\` | \`'transparent'\` | Fill color from theme tokens |
| \`border\` | \`'none' \\| 'bottom' \\| 'top' \\| 'around'\` | \`'none'\` | Divider placement |
| \`align\` | \`'start' \\| 'center' \\| 'end' \\| 'stretch' \\| 'baseline'\` | \`'center'\` | Cross-axis alignment of children |
| \`wrap\` | \`boolean\` | \`true\` | Allow children to wrap on narrow viewports; the start and end groups wrap inside too (3.60.1) |
| \`sticky\` | \`boolean\` | \`false\` | Pin to top of scroll container (\`position: sticky\`) |

---

#### Accessibility

- Renders with \`role="toolbar"\` on the host element
- Provide an \`aria-label\` on the host if the toolbar's purpose is not obvious from
  context (e.g. \`<lc-toolbar aria-label="Table filters">\`)
- Left / Right (and Home / End) move focus between the toolbar's controls, as the role
  promises; arrows are left alone inside text fields, selects and nested composite widgets
- Slot projection preserves DOM order, so tab order matches visual order; every control
  stays reachable via Tab (no roving tabindex over the projected content)

---

#### When to use what

| Need | Component |
|------|-----------|
| App-wide chrome (logo, user menu, theme toggle) | \`lc-header\` |
| The title of the current page | \`lc-page-header\` |
| A reusable row of controls anywhere on a page | \`lc-toolbar\` |
        `,
      },
    },
  },
  argTypes: {
    density: {
      control: 'inline-radio',
      options: ['compact', 'cosy', 'comfortable'],
      description: 'Visual density — controls local gap and padding tokens.',
      table: { defaultValue: { summary: 'cosy' } },
    },
    background: {
      control: 'inline-radio',
      options: ['transparent', 'surface', 'muted'],
      description: 'Background fill from semantic color tokens.',
      table: { defaultValue: { summary: 'transparent' } },
    },
    border: {
      control: 'inline-radio',
      options: ['none', 'bottom', 'top', 'around'],
      description: 'Divider placement around the toolbar.',
      table: { defaultValue: { summary: 'none' } },
    },
    align: {
      control: 'inline-radio',
      options: ['start', 'center', 'end', 'stretch', 'baseline'],
      description: 'Cross-axis alignment of projected content.',
      table: { defaultValue: { summary: 'center' } },
    },
    wrap: {
      control: 'boolean',
      description: 'Allow children to wrap on narrow viewports. The start and end groups wrap inside too (3.60.1).',
      table: { defaultValue: { summary: 'true' } },
    },
    sticky: {
      control: 'boolean',
      description: 'Pin to top of scroll container.',
      table: { defaultValue: { summary: 'false' } },
    },
    inset: {
      control: 'boolean',
      description:
        'Inline padding (3.61, fragen-2026-12-15 row 6). `false`: no inline padding at any density, so the first control lines up with a page title or cards. Only on an unpainted toolbar: with `background="surface"`/`"muted"` or `border="around"` the padding stays. Block padding is unchanged.',
      table: { defaultValue: { summary: 'true' } },
    },
  },
};
export default meta;
type Story = StoryObj<ToolbarComponent>;

// ─── Stories ───────────────────────────────────────────────────────────────

export const Default: Story = {
  name: 'Default — title + actions',
  args: {
    density: 'cosy',
    background: 'transparent',
    border: 'none',
    wrap: true,
    align: 'center',
    sticky: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          'The most common pattern: a title on the left and primary actions on the right. ' +
          'The middle slot is empty, so the end slot is auto-pushed to the right edge.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-toolbar
        [density]="density"
        [background]="background"
        [border]="border"
        [wrap]="wrap"
        [align]="align"
        [sticky]="sticky"
      >
        <strong slot="start">Reports</strong>
        <lc-button slot="end" variant="secondary">Export</lc-button>
        <lc-button slot="end" variant="primary">New report</lc-button>
      </lc-toolbar>
    `,
  }),
};

export const WithMiddleContent: Story = {
  name: 'With search / filter in middle',
  args: { density: 'cosy', background: 'muted', border: 'around' },
  parameters: {
    docs: {
      description: {
        story:
          'When the middle slot is filled, it grows to fill the remaining space — perfect ' +
          'for a search field flanked by a label on the left and actions on the right.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-toolbar [density]="density" [background]="background" [border]="border">
        <strong slot="start">Users</strong>
        <input
          placeholder="Search users…"
          style="flex:1;min-width:0;padding:.375rem .625rem;border:1px solid var(--color-border);border-radius:.375rem;"
        />
        <lc-button slot="end" variant="secondary" size="sm">Filter</lc-button>
        <lc-button slot="end" variant="primary" size="sm">Add user</lc-button>
      </lc-toolbar>
    `,
  }),
};

export const Compact: Story = {
  name: 'Compact — above a data table',
  args: { density: 'compact', background: 'surface', border: 'bottom' },
  parameters: {
    docs: {
      description: {
        story:
          'Tight spacing for data-dense tools — pairs naturally with a data table directly ' +
          'below. Uses `border="bottom"` to merge visually with the content underneath.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-toolbar [density]="density" [background]="background" [border]="border">
        <span slot="start">42 items</span>
        <lc-button slot="end" variant="ghost" size="sm">Sort</lc-button>
        <lc-button slot="end" variant="ghost" size="sm">Group</lc-button>
        <lc-button slot="end" variant="ghost" size="sm">Filter</lc-button>
      </lc-toolbar>
    `,
  }),
};

export const Sticky: Story = {
  name: 'Sticky inside a scroll container',
  parameters: {
    docs: {
      description: {
        story:
          'With `sticky="true"` the toolbar pins to the top of its nearest scrolling ancestor. ' +
          'A subtle backdrop blur improves readability when content scrolls beneath it.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="height:200px;overflow:auto;border:1px solid var(--color-border);border-radius:.5rem">
        <lc-toolbar background="surface" border="bottom" [sticky]="true">
          <strong slot="start">Sticky toolbar</strong>
          <lc-button slot="end" variant="primary" size="sm">Action</lc-button>
        </lc-toolbar>
        <div style="padding:1rem;line-height:1.6">
          <p>Scroll this container — the toolbar above stays pinned.</p>
          ${'<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>'.repeat(20)}
        </div>
      </div>
    `,
  }),
};

export const Borders: Story = {
  name: 'Border variants',
  parameters: {
    docs: { description: { story: 'All four border options side-by-side.' } },
  },
  render: () => ({
    template: `
      <div style="display:flex;flex-direction:column;gap:1rem">
        <lc-toolbar border="none" background="muted">
          <span slot="start">border="none"</span>
          <lc-button slot="end" variant="secondary" size="sm">Action</lc-button>
        </lc-toolbar>
        <lc-toolbar border="bottom" background="muted">
          <span slot="start">border="bottom"</span>
          <lc-button slot="end" variant="secondary" size="sm">Action</lc-button>
        </lc-toolbar>
        <lc-toolbar border="top" background="muted">
          <span slot="start">border="top"</span>
          <lc-button slot="end" variant="secondary" size="sm">Action</lc-button>
        </lc-toolbar>
        <lc-toolbar border="around" background="muted">
          <span slot="start">border="around"</span>
          <lc-button slot="end" variant="secondary" size="sm">Action</lc-button>
        </lc-toolbar>
      </div>
    `,
  }),
};

export const DensityCascade: Story = {
  name: 'Inherits ancestor [data-density]',
  parameters: {
    docs: {
      description: {
        story:
          'Setting `data-density` on any ancestor automatically rescales the toolbar — ' +
          'no template changes required. The local `density` input always wins if set.',
      },
    },
  },
  render: () => ({
    template: `
      <div data-density="compact" style="border:1px dashed var(--color-border);padding:1rem;margin-bottom:1rem;border-radius:.5rem">
        <p style="margin:0 0 .5rem;font-family:system-ui;overflow-wrap:anywhere">data-density="compact" (ancestor)</p>
        <lc-toolbar background="muted" border="around">
          <strong slot="start">Compact</strong>
          <lc-button slot="end" variant="secondary" size="sm">Action</lc-button>
        </lc-toolbar>
      </div>
      <div data-density="cosy" style="border:1px dashed var(--color-border);padding:1rem;margin-bottom:1rem;border-radius:.5rem">
        <p style="margin:0 0 .5rem;font-family:system-ui;overflow-wrap:anywhere">data-density="cosy" (ancestor)</p>
        <lc-toolbar background="muted" border="around">
          <strong slot="start">Cosy</strong>
          <lc-button slot="end" variant="secondary" size="sm">Action</lc-button>
        </lc-toolbar>
      </div>
      <div data-density="comfortable" style="border:1px dashed var(--color-border);padding:1rem;border-radius:.5rem">
        <p style="margin:0 0 .5rem;font-family:system-ui;overflow-wrap:anywhere">data-density="comfortable" (ancestor)</p>
        <lc-toolbar background="muted" border="around">
          <strong slot="start">Comfortable</strong>
          <lc-button slot="end" variant="secondary" size="sm">Action</lc-button>
        </lc-toolbar>
      </div>
    `,
  }),
};

export const InsideCard: Story = {
  name: 'Composed inside a card',
  parameters: {
    docs: {
      description: {
        story:
          'A card with a toolbar in its header and another toolbar as a footer action bar — ' +
          'demonstrates that toolbar is a generic primitive that composes well.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="border:1px solid var(--color-border);border-radius:.5rem;background:var(--color-surface);overflow:hidden;max-width:560px">
        <lc-toolbar background="surface" border="bottom">
          <strong slot="start">Project settings</strong>
          <lc-button slot="end" variant="ghost" size="sm" iconOnly="true" ariaLabel="More">⋯</lc-button>
        </lc-toolbar>
        <div style="padding:1rem">
          <p style="margin:0;color:var(--color-text-secondary)">Card body content goes here.</p>
        </div>
        <lc-toolbar background="muted" border="top">
          <lc-button slot="end" variant="secondary">Cancel</lc-button>
          <lc-button slot="end" variant="primary">Save</lc-button>
        </lc-toolbar>
      </div>
    `,
  }),
};

/** Root text size of the large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';

/** A compact bar above a list and a footer with two actions, in one language. */
const actionBars = (lang: 'de' | 'en', count: string, tools: string[], cancel: string, save: string) => `
  <div lang="${lang}" style="display: flex; flex-direction: column; gap: 16px;">
    <lc-toolbar density="compact" background="surface" border="bottom">
      <span slot="start">${count}</span>
      ${tools.map((tool) => `<lc-button slot="end" variant="ghost" size="sm">${tool}</lc-button>`).join('\n      ')}
    </lc-toolbar>
    <lc-toolbar background="muted" border="top">
      <lc-button slot="end" variant="secondary">${cancel}</lc-button>
      <lc-button slot="end" variant="primary">${save}</lc-button>
    </lc-toolbar>
  </div>`;

/**
 * 3.60.1 (request 084, WCAG 1.4.4): a group of actions wider than the toolbar
 * wraps inside it, so no button leaves the toolbar or is cut by a card.
 */
export const ActionsLargeText: StoryObj<ToolbarComponent & { textSize: StoryTextSize }> = {
  name: 'Actions at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: {
    textSize: {
      control: 'inline-radio',
      options: ['200%', '100%'],
      description:
        "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
      table: { defaultValue: { summary: "'200%'" } },
    },
  },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize'] },
    docs: {
      description: {
        story:
          '3.60.1 (request 084): a `compact` bar with three `[slot=end]` actions and a footer with two, at 200 % root text. With `wrap` (the default) the start and end groups now wrap inside the toolbar too, at the end edge, so every button stays in it. Before, the three actions scrolled a 360 px page by 51 px, and inside a card „Speichern“ was cut. A group that fits looks as before. German, then English. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--color-background); padding: 16px 0; display: flex; flex-direction: column; gap: 32px;">
        ${actionBars('de', '42 Einträge', ['Sortieren', 'Gruppieren', 'Filtern'], 'Abbrechen', 'Speichern')}
        ${actionBars('en', '42 items', ['Sort', 'Group', 'Filter'], 'Cancel', 'Save')}
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

/** 3.61 (request 085, fragen-2026-12-15 row 6): a toolbar without inline padding under a page title, above cards. */
const flushBlock = (dir: 'ltr' | 'rtl', title: string, filter: string, add: string, card: string) => `
  <section dir="${dir}" style="display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 1px dashed var(--color-border);">
    <h2 style="margin: 0; font-size: 24px; line-height: 1.25; color: var(--color-text-primary);">${title}</h2>
    <lc-toolbar [inset]="inset" [density]="density" background="transparent" border="none">
      <lc-button slot="start" variant="secondary" size="sm">${filter}</lc-button>
      <lc-button slot="end" variant="primary" size="sm">${add}</lc-button>
    </lc-toolbar>
    <div style="padding: 16px; border: 1px solid var(--color-border); border-radius: 12px; background: var(--color-surface); color: var(--color-text-secondary);">${card}</div>
  </section>`;

export const FlushWithPageTitle: Story = {
  name: 'Flush With Page Title',
  args: { inset: false, density: 'cosy' },
  parameters: {
    controls: { include: ['inset', 'density'] },
    docs: {
      description: {
        story:
          '3.61 (request 085, fragen-2026-12-15 row 6, AC-17): `[inset]="false"` on a transparent toolbar between a page title and cards: no inline padding at `compact`, `cosy` and `comfortable`, so the first button starts at the title\'s and the card\'s edge (14 px further out than before at `cosy`). The second block is `dir="rtl"`: the edges mirror. Block padding and gaps are unchanged; `inset` defaults to `true` (as before).',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px;">
        ${flushBlock('ltr', 'Fragen', 'Filter', 'Neue Frage', 'Frühere Gespräche')}
        ${flushBlock('rtl', 'أسئلة', 'تصفية', 'سؤال جديد', 'محادثات سابقة')}
      </div>`,
  }),
};

export const FlushOnPaint: Story = {
  name: 'Flush On Paint',
  args: { inset: false, density: 'cosy' },
  parameters: {
    controls: { include: ['inset', 'density'] },
    docs: {
      description: {
        story:
          '3.61 (request 085, AC-18): `[inset]="false"` on a painted toolbar has no effect: with `background="muted"` and with `border="around"` the inline padding stays, so the controls never touch a painted or bordered edge. The transparent toolbar at the top is flush, for comparison.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-toolbar [inset]="inset" [density]="density" background="transparent" border="none">
          <lc-button slot="start" variant="secondary" size="sm">Filter</lc-button>
          <lc-button slot="end" variant="primary" size="sm">Neue Frage</lc-button>
        </lc-toolbar>
        <lc-toolbar [inset]="inset" [density]="density" background="muted" border="none">
          <lc-button slot="start" variant="secondary" size="sm">Filter</lc-button>
          <lc-button slot="end" variant="primary" size="sm">Neue Frage</lc-button>
        </lc-toolbar>
        <lc-toolbar [inset]="inset" [density]="density" background="transparent" border="around">
          <lc-button slot="start" variant="secondary" size="sm">Filter</lc-button>
          <lc-button slot="end" variant="primary" size="sm">Neue Frage</lc-button>
        </lc-toolbar>
      </div>`,
  }),
};
