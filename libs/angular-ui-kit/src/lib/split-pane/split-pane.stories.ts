import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { SplitPaneComponent } from './split-pane.component';
import { TreeViewComponent, type TreeNode } from '../tree-view/tree-view.component';

/**
 * Resizable two-pane layout container. The start pane has a fixed,
 * user-adjustable width (drag the separator, double-click to reset,
 * arrow keys when focused); the end pane fills the remaining space.
 */
const meta: Meta<SplitPaneComponent> = {
  title: 'Layout/Split Pane',
  component: SplitPaneComponent,
  argTypes: {
    initialSize: { description: 'Initial start-pane width in px (restored on double-click)', table: { defaultValue: { summary: '320' } } },
    minSize: { description: 'Minimum start-pane width in px', table: { defaultValue: { summary: '0' } } },
    maxSize: {
      description: "Maximum start-pane width: px number or percentage string like '55%'",
      table: { defaultValue: { summary: 'null' } },
    },
    step: { description: 'Keyboard resize step in px (←/→ on the focused separator)', table: { defaultValue: { summary: '16' } } },
    storageKey: { description: 'Persists the width to localStorage under this key', table: { defaultValue: { summary: 'undefined' } } },
    stackBelow: {
      description: 'Viewport width in px below which panes stack and the resizer disables',
      table: { defaultValue: { summary: '0' } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `
Resizable two-pane layout container.

**Key Features:**
- Drag the separator with mouse / touch (pointer capture), bounded by \`minSize\` / \`maxSize\`
- Double-click the separator to restore \`initialSize\`
- Keyboard accessible: focusable separator with \`role="separator"\`, ←/→ resize, Home/End jump to the bounds
- Optional persistence via \`storageKey\`
- Stacks vertically below the \`stackBelow\` viewport breakpoint
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<SplitPaneComponent>;

const paneStyle =
  'height: 100%; padding: 16px; box-sizing: border-box; font-size: 14px;';

export const Default: Story = {
  args: { initialSize: 280, minSize: 180, maxSize: '60%' },
  render: (args) => ({
    props: args,
    template: `
      <div style="height: 320px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-split-pane [initialSize]="initialSize" [minSize]="minSize" [maxSize]="maxSize">
          <div slot="start" style="${paneStyle} background: var(--lc-sunken);">
            <strong>Start pane</strong>
            <p style="color: var(--lc-ink-2);">Fixed, adjustable width. Drag the separator, double-click it to reset, or focus it and use the arrow keys.</p>
          </div>
          <div slot="end" style="${paneStyle}">
            <strong>End pane</strong>
            <p style="color: var(--lc-ink-2);">Fills the remaining space.</p>
          </div>
        </lc-split-pane>
      </div>`,
  }),
};

export const Persistent: Story = {
  name: 'Persistent Width',
  render: () => ({
    template: `
      <div style="height: 260px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-split-pane [initialSize]="240" [minSize]="160" [maxSize]="'50%'" storageKey="storybook-demo">
          <div slot="start" style="${paneStyle} background: var(--lc-sunken);">
            Resize me, then reload the page — the width is restored from localStorage.
          </div>
          <div slot="end" style="${paneStyle}">Content area</div>
        </lc-split-pane>
      </div>`,
  }),
};

export const StackedBreakpoint: Story = {
  name: 'Stacked Below Breakpoint',
  render: () => ({
    template: `
      <p style="font-size: 13px; color: var(--lc-ink-2);">
        Narrow the viewport below 720px: the panes stack vertically and the
        resizer disappears.
      </p>
      <div style="height: 320px; border: 1px solid var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-split-pane [initialSize]="260" [minSize]="180" [stackBelow]="720">
          <div slot="start" style="${paneStyle} background: var(--lc-sunken);">Start pane</div>
          <div slot="end" style="${paneStyle}">End pane</div>
        </lc-split-pane>
      </div>`,
  }),
};

const projectTree: TreeNode[] = [
  {
    name: 'Farnholm',
    expanded: true,
    children: [
      { name: 'Projects', expanded: true, children: [{ name: 'Garden roof' }, { name: 'Atrium' }] },
      { name: 'Documents', children: [{ name: 'Contract.pdf' }, { name: 'Plans.pdf' }] },
      { name: 'Archive' },
    ],
  },
];

/** Since 4.0: a tree (lc-tree-view) in the start pane and its detail text in the end pane. */
export const TreeAndText: Story = {
  name: 'Tree and text',
  decorators: [moduleMetadata({ imports: [TreeViewComponent] })],
  args: { initialSize: 240, minSize: 160, maxSize: '60%' },
  render: (args) => ({
    props: { ...args, nodes: projectTree },
    template: `
      <div style="height: 320px; border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card); overflow: hidden; background: var(--lc-surface);">
        <lc-split-pane [initialSize]="initialSize" [minSize]="minSize" [maxSize]="maxSize">
          <div slot="start" style="${paneStyle} padding: 12px 8px;">
            <lc-tree-view [nodes]="nodes" [showToolbar]="false" [framed]="false" />
          </div>
          <div slot="end" style="${paneStyle}">
            <strong>Garden roof</strong>
            <p style="color: var(--lc-ink-2);">Selected project: the plans and the contract are in the folder beside it.</p>
          </div>
        </lc-split-pane>
      </div>`,
  }),
};
