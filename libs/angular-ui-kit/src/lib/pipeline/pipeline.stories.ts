import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { CardComponent } from '../card/card.component';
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

Use it for the stages of one flow, each with its own status. Dated entries of a history are \`lc-timeline\`.

Unlike the **Stepper** (a navigation stepper whose states derive from the active
index), each pipeline node carries its own explicit status, so completed,
current, pending, warning and error nodes can appear in the same chain — with an
optional caption under each label.

**Statuses:** \`complete\` · \`current\` · \`pending\` · \`warning\` · \`error\`

**Progress line (since 3.63):** \`activeStep\` makes the chain a read-only progress line of a flow the system
advances: steps before it are done, it is current (\`aria-current="step"\`, semibold label), the rest
pending. Nothing is focusable. Every step's state is read after its label (\`statusLabels\`).
`,
      },
    },
  },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical', 'auto'], description: 'Layout direction. A horizontal line needs the room of its nodes and gaps: five `md` steps 172 px, five `sm` steps 116 px. In a narrower place it widens the page: put the cards below each other, or use `vertical`, or `auto` (since 4.3): horizontal, and upright where a step has less than 2.75rem, so five steps below 252 px (`md`) or 236 px (`sm`). Below 7rem `auto` puts the labels under the nodes, which `vertical` doesn\'t', table: { defaultValue: { summary: 'horizontal' } } },
    size: { control: 'inline-radio', options: ['sm', 'md'], description: 'Scale of the nodes: `md`, or `sm` for a compact line with smaller nodes and thinner connectors', table: { defaultValue: { summary: 'md' } } },
    clickable: { control: 'boolean', description: 'Whether nodes are clickable (emits `stepClick`). Ignored with `activeStep`.', table: { defaultValue: { summary: 'false' } } },
    activeStep: {
      control: 'number',
      description:
        'Since 3.63: the current step of a flow the system advances. A number makes the chain a read-only progress line: steps before it are done (check), it is current (`aria-current="step"`, semibold label), the rest pending (medium labels); `status`, `icon` and `clickable` are ignored and nothing is focusable. Below 0 every step is pending, from `steps.length` every step is done (then none is current). Below a host width of 16rem the horizontal line stacks. `null`: the steps\' own statuses',
      table: { defaultValue: { summary: 'null' } },
    },
    statusLabels: {
      control: 'object',
      description:
        'Since 3.63: words read after a label by assistive technology, merged over `DEFAULT_PIPELINE_STATUS_LABELS` (`done`, `in progress`, none for pending, `needs attention`, `failed`); an empty word reads nothing. With `activeStep` the current step\'s word is not used (`aria-current` is announced). German: `erledigt`, `läuft`, `braucht Aufmerksamkeit`, `fehlgeschlagen`',
      table: { defaultValue: { summary: '{}' } },
    },
  },
};

export default meta;
type Story = StoryObj<PipelineComponent>;

// A garden project from first visit to care (since 3.64: short labels, so every
// label fits its column at 320 px; the widest is 35.1 px).
const steps = [
  { label: 'Visit', caption: '12 Oct', status: 'complete' as const },
  { label: 'Plan', caption: '2 Nov', status: 'complete' as const },
  { label: 'Offer', caption: 'Signed', status: 'complete' as const },
  { label: 'Build', caption: 'Week 3 of 6', status: 'current' as const },
  { label: 'Care', caption: 'Reply due', status: 'warning' as const },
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
  parameters: {
    docs: {
      description: {
        story:
          'The five statuses in order: `complete` („Done“, check), `current` („Now“), `warning` („Late“), `error` („Error“) and `pending` („Next“, on the track). Since 3.64 the labels are short, so they stand apart at 360 px.',
      },
    },
  },
  args: {
    orientation: 'horizontal',
    steps: [
      { label: 'Done', status: 'complete' },
      { label: 'Now', status: 'current' },
      { label: 'Late', status: 'warning' },
      { label: 'Error', status: 'error' },
      { label: 'Next', status: 'pending' },
    ],
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 760px;"><lc-pipeline [steps]="steps" [orientation]="orientation" /></div>`,
  }),
};

// ── Since 3.63: a read-only progress line ──────────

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
          'Since 3.63: `[activeStep]="1"` on four steps: „Choose“ is done (check, read „Choose, done“), „Read“ is current (`aria-current="step"`, semibold), „Check“ and „Done“ are pending (medium labels, nodes on the track). No button and no tab stop; the system moves `activeStep` on.',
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
          'Since 3.63: a file import\'s line „Wählen · Lesen · Prüfen · Fertig“ with German `statusLabels` (a screen reader hears „Wählen, erledigt“, „Lesen“ as the current step, „Prüfen“, „Fertig“), in `md` and in `size="sm"`. Four labels fit one row at 320 px; at 200 % text on a phone the line stacks vertically.',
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

export const ProgressInColumns: Story = {
  name: 'Progress in columns',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'Two progress lines in cards that share a row (`grid-template-columns: 1fr 1fr`), and one in a place that gives it no width. In a column the line gets as narrow as the column and stands upright below 16rem, so it never widens the page, at 200 % text either. Below 7rem (a column of 104 px at 200 % text on a phone) the label stands below its node and has the whole column, since 4.3. Where nothing sets its width (a centred box, a flex row, `width: fit-content`) it asks for 16rem, since 4.2.',
      },
    },
  },
  args: { steps: PROGRESS_EN, activeStep: 1 },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 16px;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <lc-card title="Plant list"><lc-pipeline [steps]="steps" [activeStep]="activeStep" /></lc-card>
          <lc-card title="Price list"><lc-pipeline [steps]="steps" [activeStep]="activeStep + 1" /></lc-card>
        </div>
        <div style="display: flex; justify-content: center;">
          <lc-pipeline [steps]="steps" [activeStep]="steps.length" />
        </div>
      </div>`,
  }),
};

// ── Since 3.64: long words break inside their column ──────────

const LONG_LABELS_DE = [
  { label: 'Bestandsaufnahme', status: 'complete' as const },
  { label: 'Pflanzplanung', status: 'complete' as const },
  { label: 'Angebot', caption: 'Wartet auf Antwort', status: 'current' as const },
  { label: 'Bewässerung', status: 'pending' as const },
  { label: 'Pflegevertrag', status: 'pending' as const },
];

export const LongLabelsDe: Story = {
  name: 'Long Labels DE',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.64: a horizontal label or caption wider than its column breaks inside the column instead of running into the next step. A word breaks only when it alone is wider than its column, at a syllable, with a hyphen, since 4.1; at 360 px „Bestandsaufnahme“, „Pflanzplanung“ and „Pflegevertrag“ break inside their columns and every label ends at least 12 px plus the gap before the next one. At 1280 px each label is one line. Keep horizontal labels short: a word wider than its column is cut. The vertical orientation is unchanged.',
      },
    },
  },
  args: { steps: LONG_LABELS_DE, statusLabels: STATUS_LABELS_DE, size: 'md', orientation: 'horizontal' },
  render: (args) => ({
    props: args,
    template: `<div lang="de" style="max-width: 760px;"><lc-pipeline [steps]="steps" [statusLabels]="statusLabels" [size]="size" [orientation]="orientation" /></div>`,
  }),
};

// ── Since 4.3: a line that finds its direction itself ─────────

/** Two cards side by side, four columns, one card over the whole width: only the place differs. */
const autoInColumns = `
      <div [attr.lang]="lang" style="display: grid; gap: 24px;">
        <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px;">
          <lc-card [title]="titles[0]"><lc-pipeline orientation="auto" [steps]="steps" [statusLabels]="statusLabels" /></lc-card>
          <lc-card [title]="titles[1]"><lc-pipeline orientation="auto" [steps]="steps" [statusLabels]="statusLabels" /></lc-card>
        </div>
        <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px;">
          @for (column of [1, 2, 3, 4]; track column) {
            <lc-pipeline orientation="auto" [steps]="steps" [statusLabels]="statusLabels" />
          }
        </div>
        <lc-card [title]="titles[2]"><lc-pipeline orientation="auto" [steps]="steps" [statusLabels]="statusLabels" /></lc-card>
      </div>`;

export const AutoInColumns: Story = {
  name: 'Auto in columns',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.3: `orientation="auto"` with five steps in two cards side by side, in four columns and in one card over the whole width. Five `md` steps need 172 px for their nodes; `auto` keeps at least 44 px per step, so it turns below 252 px. Where the line has more, it is horizontal, as without `auto`. On a phone of 360 px each of the two cards has 122 px for it: there it stands upright. A column of 70 px has no room beside a node, so the label stands below it. The page never gets wider, and it works before a script runs.',
      },
    },
  },
  args: { steps: [...steps.slice(0, 4), { label: 'Care', status: 'pending' as const }], statusLabels: {} },
  render: (args) => ({ props: { ...args, titles: ['Roof garden', 'Courtyard', 'Company garden'], lang: null }, template: autoInColumns }),
};

export const AutoInColumnsDe: Story = {
  name: 'Auto in columns DE',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.3: the same three places with the long German labels of *Long Labels DE*. In an upright line a label has the room beside its node, below 7rem the whole column: „Bestandsaufnahme“ breaks at a syllable.',
      },
    },
  },
  args: { steps: LONG_LABELS_DE, statusLabels: STATUS_LABELS_DE },
  render: (args) => ({ props: { ...args, titles: ['Dachgarten', 'Innenhof', 'Firmengarten'], lang: 'de' }, template: autoInColumns }),
};

export const MonthsDeCompact: Story = {
  name: 'Months DE (compact, 360 px)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.0: four month steps with the caption „Freigegeben“ in `size="sm"` in a 360 px column. Whole words stay whole: „September“ and „Oktober“ fit their step, the text uses the full width of the step, and no word is hyphenated.',
      },
    },
  },
  render: () => ({
    props: {
      steps: [
        { label: 'August', caption: 'Freigegeben', status: 'complete' },
        { label: 'September', caption: 'Freigegeben', status: 'complete' },
        { label: 'Oktober', caption: 'Freigegeben', status: 'current' },
        { label: 'November', caption: 'Freigegeben', status: 'pending' },
      ],
    },
    template: `<div lang="de" style="inline-size: 360px; max-inline-size: 100%;"><lc-pipeline [steps]="steps" size="sm" /></div>`,
  }),
};

export const NarrowDe: Story = {
  name: 'Narrow DE (292 px)',
  parameters: {
    docs: {
      description: {
        story:
          'Four steps in the room of a card on a 360 px page. A word wider than its step breaks at a syllable, with a hyphen („Freigege-ben“, since 4.1); one that fits stays whole. The page or a part of it has to name the language of the words (`lang`): without it a single word breaks into even halves, in Safari where the step ends. In a text of several words Firefox and Safari may also hyphenate a word that would fit the next line. Six `md` steps in less than 290 px have no room for a syllable with its hyphen: use `size="sm"`. In a step under about 45 px Safari lets such a syllable stand out, where the other browsers break it: there `orientation="auto"` stands upright.',
      },
    },
  },
  render: () => ({
    props: {
      phases: [
        { label: 'Angebot', caption: 'Genehmigt', status: 'complete' },
        { label: 'Planung', caption: 'Freigegeben', status: 'complete' },
        { label: 'Pflanzung', caption: 'Freigegeben', status: 'current' },
        { label: 'Abnahme', caption: 'Offen', status: 'pending' },
      ],
      months: [
        { label: 'August', caption: 'Freigegeben', status: 'complete' },
        { label: 'September', caption: 'Freigegeben', status: 'complete' },
        { label: 'Oktober', caption: 'Genehmigt', status: 'complete' },
        { label: 'November', caption: 'In Prüfung', status: 'current' },
      ],
      statusLabels: STATUS_LABELS_DE,
    },
    template: `
      <div lang="de" style="inline-size: 292px; max-inline-size: 100%; display: flex; flex-direction: column; gap: 24px;">
        <lc-pipeline [steps]="phases" [statusLabels]="statusLabels" />
        <lc-pipeline [steps]="months" [statusLabels]="statusLabels" size="sm" />
      </div>`,
  }),
};
