import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NoteComponent } from './note.component';
import { AvatarComponent } from '../avatar/avatar.component';
import { HeroComponent } from '../hero/hero.component';
import { IconTileComponent } from '../icon-tile/icon-tile.component';

const meta: Meta<NoteComponent> = {
  title: 'Components/Note',
  component: NoteComponent,
  parameters: {
    docs: {
      description: {
        component: `
An example note (since 3.55): a title, a detail line and an optional example chip on a flat card with a hairline, such as the notes beside the phone in a website hero.

Use for a short title with a detail line and an example chip, on a card with a hairline; a card with header and actions is lc-card.

**Key Features:**
- A plain block (\`div\`): put several in a \`ul role="list"\` with an \`aria-label\`, one \`li\` each. The title is a paragraph unless \`headingLevel\` is set (\`h2\`–\`h6\`, the same look)
- \`example\` shows a chip above the title, read first; its text is \`exampleLabel\` (default \`Example\`, German \`Beispiel\`)
- \`detail\` is the second line; projected content (an amount, a link) follows it
- \`slot="start"\` takes a picture before the title and the detail line (since 4.1): an image with \`width\` and \`height\`, \`lc-icon-tile\` or \`lc-avatar\`. Give an image an empty \`alt\`, unless it says something the text doesn't
- Follows the theme; on a band (\`lc-hero\`) it returns to the page's theme, as a card does
- The host keeps no \`title\` attribute, so the \`title\` input shows no browser tooltip
- Beside an \`lc-device-frame\`: \`lc-device-frame-notes\` (see *Data Display / Device Frame Notes*)
- CSS hooks: \`--lc-note-bg\` (\`var(--lc-surface)\`), \`--lc-note-radius\` (\`var(--lc-radius-card)\`)
- Contrast: checked centrally (role-contrast). Forced colours: border and chip outline in CanvasText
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
  args: { title: 'Offer ends 31 January', detail: 'Greenhouse lease', example: false, exampleLabel: 'Example', headingLevel: undefined },
  parameters: {
    docs: { description: { story: 'Title and detail on the card: small semibold over xs secondary text, a hairline, the card radius, no shadow.' } },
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
          'With the example chip: English default „Example“; German „Beispiel“ with long German words; a projected detail (an amount in `<strong>`) and `headingLevel="3"`. Several notes sit in a `ul role="list" aria-label`, as on a landing page.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px; max-width: 20rem;">
        <lc-note title="Substrate price is higher" detail="€89 instead of €74 a pallet" example />
        <ul role="list" aria-label="Beispiele" lang="de" style="display: flex; flex-direction: column; gap: 12px;">
          <li><lc-note title="Angebot gilt bis 31. Januar" detail="Dachgarten Hof Nord" example exampleLabel="Beispiel" /></li>
          <li><lc-note title="Pflegeplan aktualisiert" detail="Innenhof Süd, Bewässerung ab April" example exampleLabel="Beispiel" /></li>
          <li>
            <lc-note title="Pflegekosten im Monat" example exampleLabel="Beispiel" [headingLevel]="3">
              <strong>1.312 €</strong> · 18 Pflegepläne
            </lc-note>
          </li>
        </ul>
      </div>`,
  }),
};

/** Since 4.1: a picture of the page's own before the title and the detail line. */
export const WithAPicture: Story = {
  name: 'With a Picture',
  decorators: [moduleMetadata({ imports: [AvatarComponent, IconTileComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `slot="start"` takes a picture before the title and the detail line. It keeps its size, and the text wraps 12 px beside it: a taller text starts at the top of the picture, a shorter one stands at its middle. The example chip stays above this row, projected content below it. From top to bottom: an image with the chip, an `lc-icon-tile` with a title only, an `lc-avatar` with projected content. None of them says more than the text, so the image has an empty `alt`, the avatar is `decorative`, and the tile is hidden from screen readers anyway.',
      },
    },
  },
  render: () => ({
    template: `
      <ul role="list" aria-label="Examples" style="display: flex; flex-direction: column; gap: 12px; max-width: 20rem;">
        <li>
          <lc-note title="The raised beds are planted" detail="Morgenbucht roof garden" example>
            <img slot="start" src="/sample/sketch-raised-beds.svg" alt="" width="56" height="56" style="border-radius: var(--lc-radius-control); object-fit: cover;" />
          </lc-note>
        </li>
        <li>
          <lc-note title="Keys at the reception">
            <lc-icon-tile slot="start" icon="key" [accent]="5" />
          </lc-note>
        </li>
        <li>
          <lc-note title="Clara Bennett looks after the plants" detail="Every second week from April to October">
            <lc-avatar slot="start" name="Clara Bennett" [decorative]="true" />
            <strong>€1,312</strong> a month
          </lc-note>
        </li>
      </ul>`,
  }),
};

/** Since 4.1: long German words beside a picture, and the row mirrored in a right-to-left text. */
export const WithAPictureDe: Story = {
  name: 'With a Picture DE',
  decorators: [moduleMetadata({ imports: [AvatarComponent, IconTileComponent] })],
  parameters: {
    lang: 'de',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: long German words beside an image, a tile and an avatar. The picture keeps its size, and the words hyphenate in the room that is left, also on a phone at 200 % text. The last note is in Arabic: the picture stands at the right.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 20rem;">
        <ul role="list" aria-label="Beispiele" style="display: flex; flex-direction: column; gap: 12px;">
          <li>
            <lc-note title="Bewässerungsplanänderung für den Innenhof und die Dachterrasse" detail="Gewächshaus-Mietvertrag, Verlängerung bis zum 31. Dezember" example exampleLabel="Beispiel">
              <img slot="start" src="/sample/sketch-irrigation.svg" alt="" width="56" height="56" style="border-radius: var(--lc-radius-control); object-fit: cover;" />
            </lc-note>
          </li>
          <li>
            <lc-note title="Schlüsselübergabe am Empfang">
              <lc-icon-tile slot="start" icon="key" [accent]="5" />
            </lc-note>
          </li>
          <li>
            <lc-note title="Clara Bennett betreut die Dachbepflanzung" detail="Alle zwei Wochen von April bis Oktober">
              <lc-avatar slot="start" name="Clara Bennett" [decorative]="true" />
              <strong>1.312 €</strong> im Monat
            </lc-note>
          </li>
        </ul>
        <div lang="ar" dir="rtl">
          <lc-note title="الدخول عبر الفناء" detail="المفاتيح في الاستقبال من الساعة 7:00" example exampleLabel="مثال">
            <lc-icon-tile slot="start" icon="key" [accent]="5" />
          </lc-note>
        </div>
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
          'Three notes in an aurora hero. On the band the note returns to the page\'s theme, as a card does: switch the theme and the notes follow it, with their text contrast checked on the page roles.',
      },
    },
  },
  render: () => ({
    template: `
      <lc-hero lang="de" title="Alles, was eure Projekte am Laufen hält." color="aurora" size="md" borderRadius="none" [headingLevel]="2">
        <p style="margin: 0 0 16px;">Du siehst, was wichtig ist.</p>
        <ul role="list" aria-label="Beispiele" style="display: flex; flex-direction: column; gap: 12px; max-width: 20rem;">
          <li><lc-note title="Angebot gilt bis 31. Januar" detail="Dachgarten Hof Nord" example exampleLabel="Beispiel" /></li>
          <li><lc-note title="Substrat: höherer Preis" detail="89 € statt 74 € je Palette" example exampleLabel="Beispiel" /></li>
          <li><lc-note title="Pflege: 1.312 € im Monat" detail="18 Pflegepläne" example exampleLabel="Beispiel" /></li>
        </ul>
      </lc-hero>`,
  }),
};
