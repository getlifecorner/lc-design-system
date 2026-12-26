import type { Meta, StoryObj } from '@storybook/angular';
import { DiffViewerComponent } from './diff-viewer.component';

const meta: Meta<DiffViewerComponent> = {
  title: 'Data Display/Diff Viewer',
  component: DiffViewerComponent,
  tags: ['autodocs'],
  argTypes: {
    framed: {
      control: 'boolean',
      description: 'A card of its own: hairline and card corners (since 4.0). Not set, it has no frame in a card, a drawer, a dialog or a popover (see *Components/Card → Parts in a card*)',
      table: { defaultValue: { summary: 'true, false on a card' } },
    },
    mode: {
      control: 'radio',
      options: ['side-by-side', 'inline'],
      description: '`side-by-side` (two columns, default) or `inline` (one column with the removed and the added lines)',
      table: { defaultValue: { summary: 'side-by-side' } },
    },
    showLineNumbers: { control: 'boolean', description: 'Show line numbers alongside the diff', table: { defaultValue: { summary: 'true' } } },
    contextLines: { control: 'number', description: 'Number of surrounding unchanged lines to show (Infinity = all)', table: { defaultValue: { summary: 'Infinity' } } },
    maxLines: { control: 'number', description: 'Per-side line cap; above it a "diff too large" notice is shown instead of a diff', table: { defaultValue: { summary: '20000' } } },
    oldLabel: { control: 'text', description: 'Heading of the old side (default `Original`)', table: { defaultValue: { summary: "'Original'" } } },
    newLabel: { control: 'text', description: 'Heading of the new side (default `Modified`)', table: { defaultValue: { summary: "'Modified'" } } },
    regionLabel: {
      control: 'text',
      description:
        'Since 3.53: accessible name of the scrollable diff. The inline body and each side-by-side pane are named regions (`role="region"`) and tab stops, so the keyboard can scroll long lines sideways (WCAG 2.1.1). Unset or `\'\'`: the inline body is named „{oldLabel} → {newLabel}“ and each pane by its own label. When set, the inline body is named `regionLabel` and each pane „{regionLabel}: {label}“. Use a short, localised name that is unique on the page, such as „Änderung an greet.ts“.',
      table: { defaultValue: { summary: 'undefined' } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `
Diff viewer for comparing two texts, highlighting additions and removals.

**Key Features:**
- Side-by-side and inline display modes
- Minimal line diff (Myers, linear space) — large inputs stay responsive; a per-side \`maxLines\` cap (default 20 000) degrades to a "too large" notice
- Line numbers with synchronized scrolling
- Change statistics (+additions / −deletions)
- Configurable context lines (collapse unchanged regions)
- Custom panel labels (old / new)
- Color-coded lines (green = added, red = removed)
- Dark mode compatible

**3.53 keyboard:** the inline body and each side-by-side pane are named regions
(\`role="region"\`, \`regionLabel\`) and tab stops, so Left/Right, Home/End and Space scroll
long lines sideways (WCAG 2.1.1). Keyboard focus shows a 2 px ring inside the edge
(\`Highlight\` in forced colours); a mouse click shows none. The line tints span the whole
scroll width.
        `,
      },
    },
  },
};
export default meta;
type Story = StoryObj<DiffViewerComponent>;

const oldCode = `function greet(name) {
  console.log("Hello, " + name);
  return true;
}

function add(a, b) {
  return a + b;
}`;

const newCode = `function greet(name: string) {
  console.log(\`Hello, \${name}!\`);
  return true;
}

function add(a: number, b: number): number {
  return a + b;
}

function subtract(a: number, b: number): number {
  return a - b;
}`;

export const SideBySide: Story = {
  parameters: {
    docs: { description: { story: 'Side-by-side comparison of JavaScript to TypeScript migration with added function.' } },
  },
  args: {
    oldText: oldCode,
    newText: newCode,
    oldLabel: 'Before',
    newLabel: 'After',
    mode: 'side-by-side',
  },
};

export const Inline: Story = {
  parameters: {
    docs: { description: { story: 'Inline mode shows changes in a single column, similar to git diff output.' } },
  },
  args: {
    oldText: oldCode,
    newText: newCode,
    oldLabel: 'v1.0',
    newLabel: 'v2.0',
    mode: 'inline',
  },
};

export const NoLineNumbers: Story = {
  parameters: {
    docs: { description: { story: 'Line numbers hidden for a cleaner, prose-focused comparison.' } },
  },
  args: {
    oldText: 'First line\nSecond line\nThird line',
    newText: 'First line\nModified second\nThird line\nFourth line',
    showLineNumbers: false,
    mode: 'inline',
  },
};

export const ContextLines: Story = {
  parameters: {
    docs: { description: { story: 'Only 2 context lines shown around changes — unchanged regions are collapsed.' } },
  },
  args: {
    oldText: Array.from({ length: 20 }, (_, i) => `Line ${i + 1}: unchanged content`).join('\n'),
    newText: Array.from({ length: 20 }, (_, i) =>
      i === 9 ? 'Line 10: MODIFIED content' : `Line ${i + 1}: unchanged content`
    ).join('\n'),
    contextLines: 2,
    mode: 'inline',
  },
};

export const Identical: Story = {
  parameters: {
    docs: { description: { story: 'When both texts are identical, no line is marked: every line is unchanged and the counts read +0 and −0. The diff shows no message of its own.' } },
  },
  args: {
    oldText: 'Same content\non both sides',
    newText: 'Same content\non both sides',
    oldLabel: 'File A',
    newLabel: 'File B',
  },
};

/** Since 3.53: both side-by-side panes as named tab stops, the new one focused. */
export const KeyboardRegionDe: Story = {
  name: 'Keyboard Region (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.53 (WCAG 2.1.1): each pane is a tab stop and a region, named „Änderung an greet.ts: Vorher“ and „Änderung an greet.ts: Nachher“ (`regionLabel="Änderung an greet.ts"`; unset, each pane is named by its own label), so a keyboard user can scroll long lines sideways with Left/Right, Home/End and Space: first the old pane, then the new one. An inline diff has one stop. Keyboard focus shows the kit ring, 2 px `--lc-mark` inside the edge (≥ 3.54:1 light, ≥ 6.79:1 dark on every ground it touches), with rounded corners where it meets the frame; `Highlight` in forced colours. A mouse click focuses a pane without a ring. The line tints and the pane header span the whole scroll width. The new pane is focused as Tab would focus it (in the story view).',
      },
    },
  },
  args: {
    oldText: oldCode,
    newText: newCode,
    mode: 'side-by-side',
    oldLabel: 'Vorher',
    newLabel: 'Nachher',
    regionLabel: 'Änderung an greet.ts',
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de">
        <lc-diff-viewer
          [oldText]="oldText"
          [newText]="newText"
          [mode]="mode"
          [oldLabel]="oldLabel"
          [newLabel]="newLabel"
          [regionLabel]="regionLabel"
        />
      </div>
    `,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.lc-diff__pane--right')?.focus({ preventScroll: true });
  },
};
