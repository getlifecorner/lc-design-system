import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NoteComponent } from './note.component';
import { HeroComponent } from '../hero/hero.component';

const meta: Meta<NoteComponent> = {
  title: 'Components/Note',
  component: NoteComponent,
  parameters: {
    docs: {
      description: {
        component: `
An example note (3.55, life-os website one-pager, G-OP11): a title, a detail line and an optional example chip on a card with a large shadow, such as the notes beside the phone in the website hero.

**Key Features:**
- A plain block (\`div\`): put several in a \`ul role="list"\` with an \`aria-label\`, one \`li\` each. The title is a paragraph unless \`headingLevel\` is set (\`h2\`–\`h6\`, the same look)
- \`example\` shows a chip above the title, read first; its text is \`exampleLabel\` (default \`Example\`, German \`Beispiel\`)
- \`detail\` is the second line; projected content (an amount, a link) follows it
- Follows the theme (white card in light, \`--color-surface-raised\` in dark); **in \`lc-hero\` it is a white card in both themes**
- The host keeps no \`title\` attribute, so the \`title\` input shows no browser tooltip
- Beside an \`lc-device-frame\`: \`lc-device-frame-notes\` (see *Data Display / Device Frame Notes*)
- CSS hooks: \`--lc-note-bg\` (\`var(--color-surface-raised)\`), \`--lc-note-shadow\` (\`var(--elevation-4)\`, \`none\` turns it off), \`--lc-note-radius\` (\`var(--border-radius-md)\`)
- Contrast (computed): title 17.73:1 light / 13.15:1 dark, detail 7.55:1 / 9.25:1, chip 8.48:1 / 6.35:1. Forced colours: border and chip outline in CanvasText, no shadow
        `,
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: "The note's first line. A paragraph unless `headingLevel` is set. Required",
      table: { defaultValue: { summary: '—' } },
    },
    detail: {
      control: 'text',
      description: 'The second line. Content projected into the note follows it',
      table: { defaultValue: { summary: "''" } },
    },
    example: {
      control: 'boolean',
      description: 'Shows the example chip (`exampleLabel`) above the title, read first',
      table: { defaultValue: { summary: 'false' } },
    },
    exampleLabel: {
      control: 'text',
      description: "Text of the example chip. German: 'Beispiel'",
      table: { defaultValue: { summary: "'Example'" } },
    },
    headingLevel: {
      control: 'select',
      options: [undefined, 2, 3, 4, 5, 6],
      description: 'Renders the title as `h2`–`h6` with the same look. Without it the note adds no heading',
      table: { defaultValue: { summary: 'undefined' } },
    },
  },
};

export default meta;
type Story = StoryObj<NoteComponent>;

export const Default: Story = {
  args: { title: 'Cancel by 31 January', detail: 'Gym contract', example: false, exampleLabel: 'Example', headingLevel: undefined },
  parameters: {
    docs: { description: { story: 'Title and detail on the card: 14 px semibold over 12 px secondary text, 12 / 16 px padding, 12 px radius, `--elevation-4`.' } },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 20rem;">
        <lc-note [title]="title" [detail]="detail" [example]="example" [exampleLabel]="exampleLabel" [headingLevel]="headingLevel" />
      </div>`,
  }),
};

export const Example: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With the example chip: English default „Example“; German „Beispiel“ with long German words; a projected detail (an amount in `<strong>`) and `headingLevel="3"`. Several notes sit in a `ul role="list" aria-label`, as on the one-pager.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px; max-width: 20rem;">
        <lc-note title="Electricity debit is higher" detail="€89 instead of €74 a month" example />
        <ul role="list" aria-label="Beispiele" lang="de" style="display: flex; flex-direction: column; gap: 12px;">
          <li><lc-note title="Kündigen bis 31. Januar" detail="Fitnessstudio-Vertrag" example exampleLabel="Beispiel" /></li>
          <li><lc-note title="Datenschutzerklärung aktualisiert" detail="Versicherungsbedingungen der Hausratversicherung" example exampleLabel="Beispiel" /></li>
          <li>
            <lc-note title="Fixkosten im Monat" example exampleLabel="Beispiel" [headingLevel]="3">
              <strong>1.312 €</strong> · 18 Verträge, jeder mit Quelle
            </lc-note>
          </li>
        </ul>
      </div>`,
  }),
};

export const OnABand: Story = {
  name: 'On A Band',
  decorators: [moduleMetadata({ imports: [HeroComponent] })],
  parameters: {
    controls: { disable: true },
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Three notes in an aurora hero: inside `lc-hero` the note takes the light palette in both themes, so it stays a white card on the dark band (switch the theme: the card does not change). Its texts keep their light contrast (17.73 / 7.55 / 8.48:1).',
      },
    },
  },
  render: () => ({
    template: `
      <lc-hero lang="de" title="Alles, was deine Familie am Laufen hält." color="aurora" size="md" borderRadius="none" [headingLevel]="2">
        <p style="margin: 0 0 16px;">Du siehst, was wichtig ist.</p>
        <ul role="list" aria-label="Beispiele" style="display: flex; flex-direction: column; gap: 12px; max-width: 20rem;">
          <li><lc-note title="Kündigen bis 31. Januar" detail="Fitnessstudio-Vertrag" example exampleLabel="Beispiel" /></li>
          <li><lc-note title="Strom: höhere Abbuchung" detail="89 € statt 74 € im Monat" example exampleLabel="Beispiel" /></li>
          <li><lc-note title="Fixkosten: 1.312 € im Monat" detail="18 Verträge, jeder mit Quelle" example exampleLabel="Beispiel" /></li>
        </ul>
      </lc-hero>`,
  }),
};
