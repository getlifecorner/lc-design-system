import type { Meta, StoryObj } from '@storybook/angular';
import { ChoicePromptComponent } from './choice-prompt.component';

/**
 * German built-in texts for the German stories (the sample content is German
 * too): the badge, the free-text toggle, the placeholder and the submit button.
 * The English defaults are `Recommended`, `Your own answer …`, empty and `Apply`.
 */
const deTexts = 'recommendedLabel="Empfehlung" customToggleLabel="Eigene Antwort …" customPlaceholder="Eigene Lösung beschreiben …" submitLabel="Übernehmen" lang="de"';

const meta: Meta<ChoicePromptComponent> = {
  title: 'Feedback/Choice Prompt',
  component: ChoicePromptComponent,
  argTypes: {
    loading: { control: 'boolean', description: 'Set after a decision while it is being processed: the chosen element shows a spinner, every other interaction is blocked (including Enter in the free-text input).', table: { defaultValue: { summary: 'false' } } },
    disabled: { control: 'boolean', description: 'Disables the whole prompt. Requires `disabledReason`.', table: { defaultValue: { summary: 'false' } } },
    allowCustom: { control: 'boolean', description: 'Whether the free-text lane is offered.', table: { defaultValue: { summary: 'true' } } },
    size: { control: 'select', options: ['sm', 'md'], description: '`sm`: the dense variant for list rows (smaller text and padding; the targets stay 44 px high below 1024 px). `md`: the default.', table: { defaultValue: { summary: 'md' } } },
  },
  parameters: {
    docs: {
      description: {
        component: `
Inline decision: predefined answer options (with a marked recommendation)
plus an optional free-text answer, without a modal, directly in the flow.

Use it for an inline decision with a recommendation and an optional free answer. A form question is \`lc-radio-group\`.

**Key Features:**
- Options as buttons; \`recommended\` shows the badge (\`recommendedLabel\`, English default "Recommended") and comes first
- The free-text field sits behind a toggle link (\`allowCustom\`, default "Your own answer …"), submitted with the button (\`submitLabel\`, default "Apply") or Enter; an empty text is never submitted
- \`loading\` after a choice: the clicked option shows a loading state, everything else is disabled (also Enter in the free text), which prevents a double submit; focus stays on the triggering element after busy ends
- \`disabled\` needs a \`disabledReason\` (shown as a tooltip); without one a development warning is logged
- Secondary exits through \`secondaryActions\` → \`(secondaryActionClick)\`
- \`(decided)\` emits \`{ value?: string; customText?: string }\`
- \`role="group"\` with \`ariaLabel\` as its label; the question itself sits in the surrounding content

The German stories set the built-in texts themselves (\`lang="de"\`, \`recommendedLabel="Empfehlung"\`, …).
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<ChoicePromptComponent>;

const sampleOptions = [
  { value: 'a', label: 'Variante A übernehmen', recommended: true },
  { value: 'b', label: 'Beide Varianten zulassen' },
];

export const Default: Story = {
  name: 'Ruhe',
  args: {
    options: sampleOptions,
    ariaLabel: 'Welche Variante soll gelten?',
    allowCustom: true,
    loading: false,
    disabled: false,
    disabledReason: '',
    size: 'md',
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de">
        <p style="margin: 0 0 0.625rem; font-weight: 600; font-size: 0.875rem;">
          Zwei Abschnitte definieren denselben Begriff unterschiedlich
        </p>
        <lc-choice-prompt
          ${deTexts}
          [options]="options" [ariaLabel]="ariaLabel"
          [loading]="loading" [disabled]="disabled" [disabledReason]="disabledReason"
          [allowCustom]="allowCustom" [size]="size"
        />
      </div>
    `,
  }),
};

export const FreitextOffen: Story = {
  name: 'Freitext offen',
  render: () => ({
    props: { options: sampleOptions },
    template: `
      <div lang="de">
        <lc-choice-prompt
          ${deTexts}
          [options]="options"
          ariaLabel="Welche Variante soll gelten?"
        />
        <p style="margin-top: 0.75rem; font-size: 0.8125rem; color: var(--lc-ink-3);">
          „Eigene Antwort …" öffnet die Freitext-Strecke; Enter oder „Übernehmen" sendet.
        </p>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    canvasElement
      .querySelector<HTMLButtonElement>('.lc-choice-prompt__custom-toggle')
      ?.click();
  },
};

export const Busy: Story = {
  render: () => ({
    props: {
      options: sampleOptions,
      loading: false,
      onDecided() {
        (this as { loading: boolean }).loading = true;
      },
    },
    template: `
      <div lang="de">
        <lc-choice-prompt
          ${deTexts}
          [options]="options" [loading]="loading"
          ariaLabel="Welche Variante soll gelten?"
          (decided)="onDecided()"
        />
        <p style="margin-top: 0.75rem; font-size: 0.8125rem; color: var(--lc-ink-3);">
          Nach einem Klick zeigt die gewählte Option den Spinner; alles andere ist gesperrt.
        </p>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    canvasElement.querySelector<HTMLButtonElement>('.lc-choice-prompt__option')?.click();
  },
};

export const DisabledMitBegruendung: Story = {
  name: 'Disabled mit Begründung',
  args: {
    options: sampleOptions,
    disabled: true,
    disabledReason: 'Bereits entschieden — die Antwort wird gerade übernommen',
    ariaLabel: 'Welche Variante soll gelten?',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-choice-prompt
        ${deTexts}
        [options]="options" [disabled]="disabled" [disabledReason]="disabledReason"
        [ariaLabel]="ariaLabel"
      />
    `,
  }),
};

export const MitSekundaerAusgaengen: Story = {
  name: 'Mit sekundären Ausgängen',
  args: {
    options: sampleOptions,
    secondaryActions: [
      { id: 'solved', label: 'Selbst gelöst', tooltip: 'Ohne Auswahl schließen' },
      { id: 'ignore', label: 'Ignorieren' },
    ],
    ariaLabel: 'Welche Variante soll gelten?',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-choice-prompt
        ${deTexts}
        [options]="options" [secondaryActions]="secondaryActions" [ariaLabel]="ariaLabel"
      />
    `,
  }),
};

export const DichteListe: Story = {
  name: 'Dichte Liste (sm)',
  render: () => ({
    props: {
      rows: [
        {
          question: 'Zeile eins: Begriff X ist doppelt definiert',
          options: [
            { value: 'a', label: 'Definition A übernehmen', recommended: true },
            { value: 'b', label: 'Beide zulassen' },
          ],
        },
        {
          question: 'Zeile zwei: Abschnitt ohne Zuordnung',
          options: [
            { value: 'c', label: 'Abschnitt eins zuordnen', recommended: true },
            { value: 'd', label: 'Offen lassen' },
          ],
        },
      ],
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 0.375rem;">
        @for (row of rows; track row.question) {
          <div style="border: 1px solid var(--lc-hairline); border-radius: 0.75rem; padding: 0.75rem 1rem;">
            <p style="margin: 0 0 0.5rem; font-weight: 600; font-size: 0.8125rem;">{{ row.question }}</p>
            <lc-choice-prompt ${deTexts} [options]="row.options" size="sm" [ariaLabel]="row.question" />
          </div>
        }
      </div>
    `,
  }),
};
