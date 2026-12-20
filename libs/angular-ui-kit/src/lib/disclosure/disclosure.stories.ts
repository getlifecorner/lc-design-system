import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { DisclosureComponent } from './disclosure.component';
import { DisclosureGroupComponent } from './disclosure-group.component';

const FAQ_DE: readonly { q: string; a: string }[] = [
  { q: 'Wer kann meine Daten sehen?', a: 'Nur du und die Menschen, die du in euren Projektraum einlädst. Wir lesen deine Daten nicht und verkaufen sie nicht.' },
  { q: 'Was kostet Farnholm nach der Testphase?', a: 'Während der Testphase ist der Projektraum kostenlos. Danach gibt es einen Basistarif ohne Kosten und einen Tarif für Teams mit mehr Bedarf.' },
  { q: 'Muss ich meinen Kalender verbinden?', a: 'Nein. Du kannst Termine, Fristen und Kosten auch von Hand eintragen. Die Verbindung zum Kalender ist freiwillig.' },
  { q: 'Kann ich ihn mit meiner Kundin oder meinem Kunden zusammen nutzen?', a: 'Ja. Lade sie oder ihn in euren Projektraum ein; ihr seht dann dieselben Aufgaben und Fristen.' },
  { q: 'Wo werden meine Daten gespeichert?', a: 'Auf Servern in Deutschland, verschlüsselt bei der Übertragung und im Ruhezustand.' },
  { q: 'Wie lösche ich mein Konto?', a: 'In den Einstellungen unter „Konto“. Deine Daten werden dann innerhalb von 30 Tagen gelöscht.' },
];

const FAQ_EN: readonly { q: string; a: string }[] = [
  { q: 'Who can see my data?', a: 'Only you and the people you invite to your workspace. We neither read nor sell your data.' },
  { q: 'What does Farnholm cost after the trial period?', a: 'The workspace is free during the trial period. After it there is a free basic plan and a paid plan for teams that need more.' },
  { q: 'Do I need to connect my calendar?', a: 'No. You can enter dates, deadlines and costs by hand. Connecting your calendar is entirely optional.' },
  { q: 'Can I use it with my customer?', a: 'Yes. Invite them to your workspace; you then see the same tasks and the same deadlines.' },
  { q: 'Where are my data stored?', a: 'On servers in Germany, encrypted in transit and at rest.' },
  { q: 'How do I delete my account?', a: 'In the settings under “Account”. Your data are then deleted within 30 days.' },
];

const meta: Meta<DisclosureComponent> = {
  title: 'Components/Disclosure',
  component: DisclosureComponent,
  decorators: [moduleMetadata({ imports: [DisclosureComponent, DisclosureGroupComponent] })],
  parameters: {
    docs: {
      description: {
        component: `
A question and its answer that open and close **without JavaScript** (since 3.59), for example in a website FAQ: \`lc-disclosure\` is a native \`<details>\` / \`<summary>\` with the look of \`lc-accordion\`; \`lc-disclosure-group\` draws one frame with dividers around several.

**Key Features:**
- Click, Enter and Space on the summary open and close it in every engine, also in prerendered HTML before (or without) JavaScript; find-in-page opens a closed item. No listener, no \`aria-expanded\` / \`aria-controls\`: the browser exposes the state of \`<summary>\`
- The question (\`summary\`) sits in an \`h1\`–\`h6\` inside the summary (\`headingLevel\`, default \`3\`): it is in the page outline and is the summary's accessible name. The chevron is decorative
- \`open\` sets the initial state (\`<details open>\` in prerendered HTML); the answer is projected content (text, links, lists)
- The chevron turns with the open state in CSS (no transition with reduced motion, none on load)
- The summary is full width and at least 44 px high in every size (sm 45.5, md 50.5, lg 61.5); the kit focus ring (\`--color-primary\`, 4.36:1 light / 9.12:1 dark on the card); forced colours: \`Highlight\`
- \`lc-disclosure-group\`: \`outlined\` (one card, 1 px dividers) or \`plain\` (dividers and a rule above and below); the group's \`variant\` wins; items stay independent (several can be open)
- CSS hook: \`--lc-disclosure-border\` (\`var(--color-border)\`), frame and dividers
- Contrast (computed, on the card): question 17.73:1 light / 15.85:1 dark, answer and chevron 7.55:1 / 11.15:1
- For a disclosure an app controls (events, exclusive groups, disabled), use \`lc-accordion\`
        `,
      },
    },
  },
  argTypes: {
    summary: {
      control: 'text',
      description: "The question or label in the `<summary>`; it is also the summary's accessible name. Required",
      table: { defaultValue: { summary: '—' } },
    },
    headingLevel: {
      control: 'select',
      options: [1, 2, 3, 4, 5, 6],
      description: 'The heading element (`h1`–`h6`) that holds the summary text inside `<summary>`, so the question is in the page outline',
      table: { defaultValue: { summary: '3' } },
    },
    open: {
      control: 'boolean',
      description: 'Initial state: renders `<details open>` (also in prerendered HTML). The reader opens and closes it natively; a later change of the input sets the state again',
      table: { defaultValue: { summary: 'false' } },
    },
    variant: {
      control: 'radio',
      options: ['outlined', 'plain'],
      description: "`'outlined'`: a card as `lc-accordion`'s; `'plain'`: no frame, flush with the text column. Ignored inside `lc-disclosure-group`",
      table: { defaultValue: { summary: "'outlined'" } },
    },
    size: {
      control: 'radio',
      options: ['sm', 'md', 'lg'],
      description: "Type and padding, as `lc-accordion`'s sizes; the summary is at least 44 px high in every size",
      table: { defaultValue: { summary: "'md'" } },
    },
  },
};

export default meta;
type Story = StoryObj<DisclosureComponent>;

export const Default: Story = {
  args: { summary: 'Who can see my data?', headingLevel: 3, open: false, variant: 'outlined', size: 'md' },
  parameters: {
    docs: {
      description: {
        story:
          'One item, closed: the question as an `h3` in the summary (15 px semibold, 14 / 18 px padding, 50.5 px high), the chevron at the end. Click it, or Tab to it and press Enter or Space: the browser opens it, with or without JavaScript. The answer holds a link.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="en" style="max-width: 640px;">
        <lc-disclosure [summary]="summary" [headingLevel]="headingLevel" [open]="open" [variant]="variant" [size]="size">
          Only you and the people you invite to your workspace. <a href="#privacy">Read the privacy notice</a>.
        </lc-disclosure>
      </div>`,
  }),
};

export const Open: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`[open]="true"`: rendered as `<details open>`, so the answer shows in prerendered HTML; the chevron points up (turned 180° in CSS, no transition on load). German.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="max-width: 640px;">
        <lc-disclosure summary="Wer kann meine Daten sehen?" [open]="true">
          Nur du und die Menschen, die du in euren Projektraum einlädst. <a href="#datenschutz">Zur Datenschutzerklärung</a>.
        </lc-disclosure>
      </div>`,
  }),
};

export const Sizes: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: '`sm` (13 px, summary 45.5 px high), `md` (15 px, 50.5 px) and `lg` (17 px, 61.5 px): at least 44 px in every size. The second item of each is open.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="en" style="max-width: 640px; display: flex; flex-direction: column; gap: 16px;">
        <lc-disclosure size="sm" summary="Small: who can see my data?">Only you and the people you invite.</lc-disclosure>
        <lc-disclosure size="sm" summary="Small: where are my data stored?" [open]="true">On servers in Germany.</lc-disclosure>
        <lc-disclosure size="md" summary="Medium: who can see my data?">Only you and the people you invite.</lc-disclosure>
        <lc-disclosure size="md" summary="Medium: where are my data stored?" [open]="true">On servers in Germany.</lc-disclosure>
        <lc-disclosure size="lg" summary="Large: who can see my data?">Only you and the people you invite.</lc-disclosure>
        <lc-disclosure size="lg" summary="Large: where are my data stored?" [open]="true">On servers in Germany.</lc-disclosure>
      </div>`,
  }),
};

export const FaqGroup: Story = {
  name: 'FAQ Group (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A website FAQ: `lc-disclosure-group` (outlined) with six German questions as `h3` under the section\'s `h2`; one card, 1 px dividers, 18 px radius, the second item open. Items are independent: open several. The whole group works in prerendered HTML without JavaScript.',
      },
    },
  },
  render: () => ({
    props: { faq: FAQ_DE },
    template: `
      <section lang="de" style="max-width: 640px;" aria-labelledby="faq-de">
        <h2 id="faq-de" style="margin: 0 0 16px;">Häufige Fragen</h2>
        <lc-disclosure-group>
          @for (item of faq; track item.q; let i = $index) {
            <lc-disclosure [summary]="item.q" [open]="i === 1">{{ item.a }}</lc-disclosure>
          }
        </lc-disclosure-group>
      </section>`,
  }),
};

export const FaqGroupEnglish: Story = {
  name: 'FAQ Group (EN)',
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'The same FAQ in English.' } },
  },
  render: () => ({
    props: { faq: FAQ_EN },
    template: `
      <section lang="en" style="max-width: 640px;" aria-labelledby="faq-en">
        <h2 id="faq-en" style="margin: 0 0 16px;">Frequently asked questions</h2>
        <lc-disclosure-group>
          @for (item of faq; track item.q; let i = $index) {
            <lc-disclosure [summary]="item.q" [open]="i === 1">{{ item.a }}</lc-disclosure>
          }
        </lc-disclosure-group>
      </section>`,
  }),
};

export const PlainGroup: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`variant="plain"`: no card, only the dividers and a rule above the first and below the last item, flush with the heading of the text column. Hover underlines the question; the focus ring sits just outside the text. German.',
      },
    },
  },
  render: () => ({
    props: { faq: FAQ_DE.slice(0, 4) },
    template: `
      <section lang="de" style="max-width: 640px;" aria-labelledby="faq-plain">
        <h2 id="faq-plain" style="margin: 0 0 16px;">Häufige Fragen</h2>
        <lc-disclosure-group variant="plain">
          @for (item of faq; track item.q) {
            <lc-disclosure [summary]="item.q">{{ item.a }}</lc-disclosure>
          }
        </lc-disclosure-group>
      </section>`,
  }),
};

export const LongGermanWords: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Long German words at 360 px: the question hyphenates (`lang="de"`, `hyphens: auto`), the answer breaks a word wider than its line (`overflow-wrap: break-word`); nothing scrolls sideways.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="max-width: 640px;">
        <lc-disclosure-group>
          <lc-disclosure summary="Wie läuft die Datenschutzgrundverordnungskonformitätsprüfung ab?" [open]="true">
            Du findest alles unter Dachbegrünungskategorienverwaltungseinstellungen, dort kannst du jede Kategorie prüfen.
          </lc-disclosure>
          <lc-disclosure summary="Wer kann meine Daten sehen?">Nur du und die Menschen, die du einlädst.</lc-disclosure>
        </lc-disclosure-group>
      </div>`,
  }),
};
