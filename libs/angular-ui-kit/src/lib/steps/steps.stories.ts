import type { Meta, StoryObj } from '@storybook/angular';
import { StepsComponent, type StepsItem } from './steps.component';

const EN: StepsItem[] = [
  { label: 'Waitlist', description: 'Enter your email address and confirm it.' },
  { label: 'Invitation', description: 'We invite you as soon as it is your turn.' },
  { label: 'Connect your bank', description: 'You sign in at your bank, read only.' },
  { label: 'First overview', description: 'Your accounts are there without typing anything.' },
];

const DE: StepsItem[] = [
  { label: 'Warteliste', description: 'Trag deine E-Mail ein und bestätige sie.' },
  { label: 'Einladung', description: 'Wir laden dich ein, sobald du dran bist.' },
  { label: 'Bank verbinden', description: 'Du meldest dich bei deiner Bank an, nur lesend.' },
  { label: 'Datenschutzerklärung', description: 'Deine Konten stehen da, ohne dass du etwas abtippst.' },
];

const meta: Meta<StepsComponent> = {
  title: 'Data Display/Steps',
  component: StepsComponent,
  parameters: {
    docs: {
      description: {
        component: `
A static numbered list of steps (3.55, life-os website one-pager, G-OP8): "how it works" or the start steps of a page.

**Key Features:**
- A semantic \`ol role="list"\` with one \`li\` per step: a 48 px numbered circle, the label and an optional sentence; dashed connectors between the circles
- The number is text, read once with its step ("1, Waitlist, …"); no list marker
- No state, no buttons, nothing focusable, not in the Tab order. For navigation use \`lc-stepper\`, for statuses \`lc-pipeline\`
- \`orientation="auto"\`: vertical while the component is narrower than \`--lc-steps-breakpoint\` (48rem), horizontal from it. Pure CSS (the host is an inline-size container), so prerendered HTML is laid out before JavaScript runs. The component takes its container's width (in a flex row give it \`flex: 1\`)
- \`headingLevel\` renders the labels as \`h2\`–\`h6\` with the same look; without it the component adds no headings
- CSS hook: \`--lc-steps-breakpoint\` (48rem) on the host or an ancestor, also inside your own media query; \`0\` = always horizontal
- Contrast (computed): number on its circle 8.48:1 light / 6.35:1 dark or more, circle border 4.15:1 / 7.57:1, label 16.88:1 / 13.15:1, sentence 7.19:1 / 9.25:1. Forced colours draw circles and connectors in CanvasText
        `,
      },
    },
  },
  argTypes: {
    steps: {
      control: 'object',
      description: 'The steps in order (`{ label, description? }[]`), numbered from 1. Required',
      table: { defaultValue: { summary: '—' } },
    },
    orientation: {
      control: 'inline-radio',
      options: ['auto', 'vertical', 'horizontal'],
      description: '`auto`: vertical while the host is narrower than `--lc-steps-breakpoint` (48rem), horizontal from it, without JavaScript. `vertical` / `horizontal` fix the layout',
      table: { defaultValue: { summary: 'auto' } },
    },
    headingLevel: {
      control: 'select',
      options: [undefined, 2, 3, 4, 5, 6],
      description: 'Renders each label as `h2`–`h6` with the same look. Without it the labels are paragraphs and the component adds no headings',
      table: { defaultValue: { summary: 'undefined' } },
    },
  },
};

export default meta;
type Story = StoryObj<StepsComponent>;

export const Default: Story = {
  args: { steps: EN, orientation: 'auto', headingLevel: undefined },
  parameters: {
    docs: {
      description: {
        story:
          'Four steps. At 360 px they run down (the label beside its circle, centred on it); from a 48rem (768 px) wide component they lie in one row, each a quarter of the row less the gaps. Resize the canvas to see the switch.',
      },
    },
  },
};

export const German: Story = {
  args: { steps: DE, orientation: 'auto', headingLevel: undefined },
  parameters: {
    docs: {
      description: {
        story:
          'German copy of the website\'s start steps, with the long word „Datenschutzerklärung“ as the fourth label: it fits the 232 px text column at 360 px and hyphenates in the page language where it must, never overflowing.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<div lang="de"><lc-steps [steps]="steps" [orientation]="orientation" [headingLevel]="headingLevel" /></div>`,
  }),
};

export const Orientations: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`orientation="vertical"` and `"horizontal"` fix the layout at any width; the third list keeps `auto` and sets `--lc-steps-breakpoint: 30rem` in a 32rem box, so it lies horizontally there (and runs down once the box is narrower, at 360 px).',
      },
    },
  },
  render: () => ({
    props: { steps: EN.slice(0, 3) },
    template: `
      <div style="display: flex; flex-direction: column; gap: 32px;">
        <lc-steps [steps]="steps" orientation="vertical" />
        <lc-steps [steps]="steps" orientation="horizontal" />
        <div style="max-width: 32rem; --lc-steps-breakpoint: 30rem;">
          <lc-steps [steps]="steps" />
        </div>
      </div>`,
  }),
};

export const WithHeadings: Story = {
  name: 'With Headings',
  args: { steps: EN.map(({ label }) => ({ label })), orientation: 'auto', headingLevel: 3 },
  parameters: {
    docs: {
      description: {
        story: '`headingLevel="3"`: each label is an `h3` with the same look, here without sentences. Use it when the steps belong in the page outline.',
      },
    },
  },
};
