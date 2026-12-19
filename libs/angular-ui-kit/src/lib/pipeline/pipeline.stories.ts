import type { Meta, StoryObj } from '@storybook/angular';
import { PipelineComponent } from './pipeline.component';

const meta: Meta<PipelineComponent> = {
  title: 'Components/Pipeline',
  component: PipelineComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
Pipeline — a status timeline of connected process nodes.

Unlike the **Stepper** (a navigation stepper whose states derive from the active
index), each pipeline node carries its own explicit status, so completed,
current, pending, warning and error nodes can appear in the same chain — with an
optional caption under each label.

**Statuses:** \`complete\` · \`current\` · \`pending\` · \`warning\` · \`error\`

**Progress line (3.63):** \`activeStep\` makes the chain a read-only progress line of a flow the system
advances: steps before it are done, it is current (\`aria-current="step"\`, semibold label), the rest
pending. Nothing is focusable. Every step's state is read after its label (\`statusLabels\`).
`,
      },
    },
  },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    clickable: { control: 'boolean' },
    activeStep: {
      control: 'number',
      description:
        '3.63 (ST-11): the current step of a flow the system advances. A number makes the chain a read-only progress line: steps before it are done (check), it is current (`aria-current="step"`, semibold label), the rest pending (medium labels); `status`, `icon` and `clickable` are ignored and nothing is focusable. Below 0 every step is pending, from `steps.length` every step is done (then none is current). Below a host width of 16rem the horizontal line stacks. `null`: the steps\' own statuses',
      table: { defaultValue: { summary: 'null' } },
    },
    statusLabels: {
      control: 'object',
      description:
        '3.63: words read after a label by assistive technology, merged over `DEFAULT_PIPELINE_STATUS_LABELS` (`done`, `in progress`, none for pending, `needs attention`, `failed`); an empty word reads nothing. With `activeStep` the current step\'s word is not used (`aria-current` is announced). German: `erledigt`, `läuft`, `braucht Aufmerksamkeit`, `fehlgeschlagen`',
      table: { defaultValue: { summary: '{}' } },
    },
  },
};

export default meta;
type Story = StoryObj<PipelineComponent>;

const steps = [
  { label: 'Connect', caption: 'Token valid', status: 'complete' as const },
  { label: 'Checkout', caption: '2 hours ago', status: 'complete' as const },
  { label: 'Profile', caption: 'Detected', status: 'complete' as const },
  { label: 'Analyze', caption: 'Running…', status: 'current' as const },
  { label: 'Graph', caption: 'Out of date', status: 'warning' as const },
];

export const Horizontal: Story = {
  args: { steps, orientation: 'horizontal', clickable: false },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 760px;"><lc-pipeline [steps]="steps" [orientation]="orientation" [clickable]="clickable" /></div>`,
  }),
};

export const Vertical: Story = {
  args: { steps, orientation: 'vertical', clickable: false },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 320px;"><lc-pipeline [steps]="steps" [orientation]="orientation" [clickable]="clickable" /></div>`,
  }),
};

export const Compact: Story = {
  name: 'Compact (size="sm")',
  args: { steps, orientation: 'horizontal', size: 'sm', clickable: false },
  parameters: {
    docs: { description: { story: 'Use `size="sm"` for a dense status spine — e.g. under a panel header. Nodes, connectors and the grid all tighten; captions stay legible.' } },
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 640px;"><lc-pipeline [steps]="steps" [orientation]="orientation" [size]="size" [clickable]="clickable" /></div>`,
  }),
};

export const AllStatuses: Story = {
  args: {
    orientation: 'horizontal',
    steps: [
      { label: 'Complete', status: 'complete' },
      { label: 'Current', status: 'current' },
      { label: 'Warning', status: 'warning' },
      { label: 'Error', status: 'error' },
      { label: 'Pending', status: 'pending' },
    ],
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 760px;"><lc-pipeline [steps]="steps" [orientation]="orientation" /></div>`,
  }),
};

// ── 3.63 (request 087, life-os ST-11): a read-only progress line ──────────

const PROGRESS_EN = [
  { label: 'Choose', status: 'pending' as const },
  { label: 'Read', status: 'pending' as const },
  { label: 'Check', status: 'pending' as const },
  { label: 'Done', status: 'pending' as const },
];

const PROGRESS_DE = [
  { label: 'Wählen', status: 'pending' as const },
  { label: 'Lesen', status: 'pending' as const },
  { label: 'Prüfen', status: 'pending' as const },
  { label: 'Fertig', status: 'pending' as const },
];

const STATUS_LABELS_DE = { complete: 'erledigt', current: 'läuft', warning: 'braucht Aufmerksamkeit', error: 'fehlgeschlagen' };

export const Progress: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '3.63 (request 087, life-os ST-11, AC-20…AC-24): `[activeStep]="1"` on four steps: „Choose“ is done (check, read „Choose, done“), „Read“ is current (`aria-current="step"`, semibold), „Check“ and „Done“ are pending (medium, dashed node in `--color-field-border`). No button and no tab stop; the system moves `activeStep` on.',
      },
    },
  },
  args: { steps: PROGRESS_EN, activeStep: 1, size: 'md', orientation: 'horizontal' },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 480px;"><lc-pipeline [steps]="steps" [activeStep]="activeStep" [size]="size" [orientation]="orientation" /></div>`,
  }),
};

export const ProgressDe: Story = {
  name: 'Progress DE',
  parameters: {
    docs: {
      description: {
        story:
          '3.63 (request 087, ST-11): the statement import\'s line „Wählen · Lesen · Prüfen · Fertig“ with German `statusLabels` (a screen reader hears „Wählen, erledigt“, „Lesen“ as the current step, „Prüfen“, „Fertig“), in `md` and in `size="sm"`. Four labels fit one row at 320 px; at 200 % text on a phone the line stacks vertically.',
      },
    },
  },
  args: { steps: PROGRESS_DE, activeStep: 1, statusLabels: STATUS_LABELS_DE, orientation: 'horizontal' },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="max-width: 480px; display: flex; flex-direction: column; gap: 24px;">
        <lc-pipeline [steps]="steps" [activeStep]="activeStep" [statusLabels]="statusLabels" [orientation]="orientation" />
        <lc-pipeline [steps]="steps" [activeStep]="activeStep" [statusLabels]="statusLabels" [orientation]="orientation" size="sm" />
      </div>`,
  }),
};
