import type { Meta, StoryObj } from '@storybook/angular';
import { applicationConfig } from '@storybook/angular';
import { LC_ICON_BASE_PATH } from '@lifecorner/angular-ui-kit/icon';
import { TreeViewComponent, type TreeNode } from './tree-view.component';

/**
 * TreeView visualizes file / folder hierarchies — ideal for rendering a
 * complete GitHub project. Folders expand and collapse, and each file
 * automatically gets an icon matching its type (TypeScript, JSON, image,
 * Markdown, …). You can also surface git-style status badges per node.
 */
const meta: Meta<TreeViewComponent> = {
  title: 'Components/Tree View',
  component: TreeViewComponent,
  argTypes: {
    framed: {
      control: 'boolean',
      description: 'A card of its own: hairline and card corners (since 4.0). Not set, it has no frame in a card, a drawer, a dialog or a popover (see *Components/Card → Parts in a card*)',
      table: { defaultValue: { summary: 'true, false on a card' } },
    },
    nodes: { description: 'Root-level nodes of the tree (recursive file/folder structure)' },
    selectedId: { description: 'Id (or path) of the selected node — supports two-way binding', table: { defaultValue: { summary: 'null' } } },
    showGuides: { control: 'boolean', description: 'Show indentation guide lines', table: { defaultValue: { summary: 'true' } } },
    showToolbar: { control: 'boolean', description: 'Show the expand-all / collapse-all toolbar', table: { defaultValue: { summary: 'true' } } },
    iconSize: {
      control: 'select',
      options: ['xs', 'sm', 'md'],
      description: 'Size of the node icons: `xs`, `sm` (default) or `md`',
      table: { defaultValue: { summary: 'sm' } },
    },
    nodeClick: { description: 'Emitted when a node is activated' },
    dropTargetId: { description: 'Id of the row that is the current drop place of a drag (dashed outline)', table: { defaultValue: { summary: 'null' } } },
    expandAllLabel: { description: 'Text of the toolbar button that expands all folders', table: { defaultValue: { summary: 'Expand all' } } },
    collapseAllLabel: { description: 'Text of the toolbar button that collapses all folders', table: { defaultValue: { summary: 'Collapse all' } } },
    expandAriaLabel: { description: 'Accessible name of a folder\'s expand toggle, before the node name', table: { defaultValue: { summary: 'Expand' } } },
    collapseAriaLabel: { description: 'Accessible name of a folder\'s collapse toggle, before the node name', table: { defaultValue: { summary: 'Collapse' } } },
  },
  parameters: {
    docs: {
      description: {
        component: `
Tree view component for visualizing file / folder hierarchies, such as the source tree of a project.

Use for a tree of one-name nodes with icons, selection or drop targets; nodes with values in columns are \`lc-table\` in tree mode.

**Key Features:**
- Recursive folder / file rendering from a single \`nodes\` input
- Automatic file-type icons by extension and well-known file name (with open / closed folder icons)
- Expand / collapse folders, plus expand-all / collapse-all
- Two-way bound selection and a \`nodeClick\` event
- Indentation guide lines and optional status badges (added, modified, removed)
- Keyboard accessible (single tab stop, Arrow keys / Home / End move focus, Enter / Space select, Left / Right collapse / expand) and theme-aware
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<TreeViewComponent>;

/** A trimmed-down view of a typical GitHub project. */
const githubProject: TreeNode[] = [
  {
    name: '.github',
    expanded: false,
    children: [
      {
        name: 'workflows',
        children: [
          { name: 'ci.yml' },
          { name: 'release.yml' },
        ],
      },
      { name: 'ISSUE_TEMPLATE.md' },
    ],
  },
  {
    name: 'src',
    expanded: true,
    children: [
      {
        name: 'app',
        expanded: true,
        children: [
          { name: 'app.component.ts', status: 'modified', badge: 'M' },
          { name: 'app.component.html' },
          { name: 'app.component.scss' },
          { name: 'app.config.ts' },
        ],
      },
      {
        name: 'assets',
        children: [
          { name: 'logo.svg', status: 'added', badge: 'A' },
          { name: 'banner.png' },
        ],
      },
      { name: 'main.ts' },
      { name: 'styles.scss' },
    ],
  },
  {
    name: 'docs',
    children: [
      { name: 'getting-started.md' },
      { name: 'architecture.md' },
    ],
  },
  { name: '.gitignore' },
  { name: '.editorconfig' },
  { name: 'Dockerfile' },
  { name: 'package.json' },
  { name: 'tsconfig.json' },
  { name: 'README.md' },
  { name: 'LICENSE' },
];

export const Default: Story = {
  args: {
    nodes: githubProject,
    showGuides: true,
    showToolbar: true,
    iconSize: 'sm',
    selectedId: '/src/app/app.component.ts',
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 420px;">
      <lc-tree-view
        [nodes]="nodes"
        [showGuides]="showGuides"
        [showToolbar]="showToolbar"
        [iconSize]="iconSize"
        [(selectedId)]="selectedId"
      />
    </div>`,
  }),
};

/** The toolbar and the toggles' names in German: the labels are inputs, English by default. */
export const GermanLabels: Story = {
  name: 'German Labels',
  args: {
    nodes: githubProject,
    showGuides: true,
    showToolbar: true,
    iconSize: 'sm',
    expandAllLabel: 'Alle öffnen',
    collapseAllLabel: 'Alle schließen',
    expandAriaLabel: 'Öffnen',
    collapseAriaLabel: 'Schließen',
  },
  render: (args) => ({
    props: args,
    template: `<div lang="de" style="max-width: 420px;">
      <lc-tree-view
        [nodes]="nodes"
        [showGuides]="showGuides"
        [showToolbar]="showToolbar"
        [iconSize]="iconSize"
        [expandAllLabel]="expandAllLabel"
        [collapseAllLabel]="collapseAllLabel"
        [expandAriaLabel]="expandAriaLabel"
        [collapseAriaLabel]="collapseAriaLabel"
      />
    </div>`,
  }),
};

/** Without guide lines or toolbar — a compact embedded variant. */
export const Minimal: Story = {
  args: {
    nodes: githubProject,
    showGuides: false,
    showToolbar: false,
    iconSize: 'sm',
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 420px;">
      <lc-tree-view [nodes]="nodes" [showGuides]="showGuides" [showToolbar]="showToolbar" [iconSize]="iconSize" />
    </div>`,
  }),
};

/** One file of each of many types. */
const mixedFiles: TreeNode[] = [
  {
    name: 'mixed-files',
    expanded: true,
    children: [
      { name: 'index.ts' },
      { name: 'styles.css' },
      { name: 'theme.scss' },
      { name: 'data.json' },
      { name: 'config.yaml' },
      { name: 'script.py' },
      { name: 'server.go' },
      { name: 'notes.md' },
      { name: 'report.pdf' },
      { name: 'photo.jpg' },
      { name: 'icon.svg' },
      { name: 'archive.zip' },
      { name: 'song.mp3' },
      { name: 'clip.mp4' },
      { name: 'unknown.xyz' },
    ],
  },
];

/** A variety of file types showing automatic icon resolution. */
export const FileTypes: Story = {
  args: { showGuides: true, showToolbar: false, iconSize: 'sm' },
  render: (args) => ({
    props: {
      ...args,
      nodes: mixedFiles,
    },
    template: `<div style="max-width: 420px;">
      <lc-tree-view [nodes]="nodes" [showGuides]="showGuides" [showToolbar]="showToolbar" [iconSize]="iconSize" />
    </div>`,
  }),
};

/** Since 4.2: the files of *File Types* in an app that serves no Tabler folder. */
export const WithoutTheIconFolder: Story = {
  name: 'Without the Icon Folder',
  decorators: [applicationConfig({ providers: [{ provide: LC_ICON_BASE_PATH, useValue: '/no-icons-here' }] })],
  parameters: {
    docs: {
      description: {
        story:
          "Since 4.2: the glyphs of folders, documents, images and settings come with the tree view. The glyphs of developer files, archives, tables and media are fetched from the Tabler folder the app serves (`LC_ICON_BASE_PATH`), and where that folder is missing, as in this story, the row shows the plain file. The same holds for an `icon` you name yourself: a file or folder row falls back to the plain file or folder.",
      },
    },
  },
  args: { showGuides: true, showToolbar: false, iconSize: 'sm' },
  render: (args) => ({
    props: { ...args, nodes: mixedFiles },
    template: `<div style="max-width: 420px;">
      <lc-tree-view [nodes]="nodes" [showGuides]="showGuides" [showToolbar]="showToolbar" [iconSize]="iconSize" />
    </div>`,
  }),
};

/**
 * Beyond file trees, the tree view renders arbitrary object hierarchies:
 * custom `type` strings show a colored type dot (or explicit `icon`),
 * `status: 'success' | 'busy'` adds a ✓ or a spinner, and `badge`
 * carries a count such as a dependency count.
 */
export const ObjectTree: Story = {
  name: 'Object Tree (custom types)',
  render: () => ({
    props: {
      nodes: [
        {
          name: 'Collection North',
          id: 'col-1',
          type: 'collection',
          color: 'var(--lc-mark)',
          expanded: true,
          children: [
            {
              name: 'Group One',
              id: 'grp-1',
              type: 'group',
              color: 'var(--lc-tone-info)',
              expanded: true,
              badge: '2',
              children: [
                {
                  name: 'Entry Alpha',
                  id: 'ent-1',
                  type: 'entry',
                  status: 'success',
                },
                {
                  name: 'Entry Beta — currently being generated',
                  id: 'ent-2',
                  type: 'entry',
                  status: 'busy',
                },
              ],
            },
            {
              name: 'Group Two',
              id: 'grp-2',
              type: 'group',
              color: 'var(--lc-tone-info)',
              badge: '1',
              children: [
                { name: 'Entry Gamma', id: 'ent-3', type: 'entry' },
              ],
            },
          ],
        },
      ],
      selectedId: 'ent-1',
    },
    template: `
      <div style="max-width: 380px;">
        <lc-tree-view [nodes]="nodes" [selectedId]="selectedId" [showToolbar]="false" />
      </div>`,
  }),
};

const changedFiles: TreeNode[] = [
  {
    name: 'src',
    expanded: true,
    children: [
      { name: 'app.component.ts', status: 'modified', badge: 'M' },
      { name: 'app.routes.ts', status: 'added', badge: 'A' },
      { name: 'legacy-nav.ts', status: 'removed', badge: 'D' },
      { name: 'styles.scss' },
    ],
  },
  { name: 'README.md', status: 'modified', badge: 'M' },
];

/** Git-style changes: a word on a soft pill, so the state is not told by colour alone. */
export const Changes: Story = {
  name: 'Changes (status pills)',
  args: { showGuides: true, showToolbar: false, iconSize: 'sm' },
  render: (args) => ({
    props: { ...args, nodes: changedFiles },
    template: `<div style="max-width: 420px;">
      <lc-tree-view [nodes]="nodes" [showGuides]="showGuides" [showToolbar]="showToolbar" [iconSize]="iconSize" />
    </div>`,
  }),
};

/** A folder whose children are still loading: the spinner sits on its row. */
export const Loading: Story = {
  name: 'Loading children',
  args: { showGuides: true, showToolbar: false },
  render: (args) => ({
    props: {
      ...args,
      nodes: [
        {
          name: 'Farnholm archive',
          expanded: true,
          children: [
            { name: '2025', expanded: true, children: [{ name: 'Q1.pdf' }, { name: 'Q2.pdf' }] },
            { name: '2026', status: 'busy', children: [] },
          ],
        },
      ] satisfies TreeNode[],
    },
    template: `<div style="max-width: 420px;">
      <lc-tree-view [nodes]="nodes" [showGuides]="showGuides" [showToolbar]="showToolbar" />
    </div>`,
  }),
};

/** The row under a drag: the dashed drop place, set by the consumer's drag handlers. */
export const DropTarget: Story = {
  name: 'Drop target',
  args: { showGuides: true, showToolbar: false, dropTargetId: '/src/assets' },
  render: (args) => ({
    props: { ...args, nodes: githubProject },
    template: `<div style="max-width: 420px;">
      <lc-tree-view [nodes]="nodes" [showGuides]="showGuides" [showToolbar]="showToolbar" [dropTargetId]="dropTargetId" />
    </div>`,
  }),
};

/** Long names end with an ellipsis; the count and the status stay whole. */
export const LongNames: Story = {
  name: 'Long names in a narrow tree',
  args: { showGuides: true, showToolbar: false },
  render: (args) => ({
    props: {
      ...args,
      nodes: [
        {
          name: 'Farnholm-Quarterly-Report-Final-Version-Revised',
          expanded: true,
          children: [
            { name: 'Kostenplanung-Abteilung-Nordwest-2026-Entwurf.xlsx', status: 'modified', badge: 'M' },
            { name: 'Kurzbeschreibung.md', badge: '12' },
          ],
        },
      ] satisfies TreeNode[],
    },
    template: `<div style="max-width: 280px;">
      <lc-tree-view [nodes]="nodes" [showGuides]="showGuides" [showToolbar]="showToolbar" />
    </div>`,
  }),
};
