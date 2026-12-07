import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { DeviceFrameNotesComponent } from './device-frame-notes.component';
import { DeviceFrameComponent } from './device-frame.component';
import { PictureComponent } from '../picture/picture.component';
import { NoteComponent } from '../note/note.component';
import { HeroComponent } from '../hero/hero.component';
import { ButtonComponent } from '../button/button.component';
import { CharacterComponent } from '../character/character.component';

/** A labelled stand-in screenshot (an SVG data URI): the kit ships no binary assets. */
function shot(label: string, theme: 'light' | 'dark', width: number, height: number): string {
  const c = theme === 'light' ? { bg: '#f9fafb', fg: '#111827', card: '#ffffff' } : { bg: '#0a121b', fg: '#f1f6f8', card: '#1a2c3a' };
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<rect width="${width}" height="${height}" fill="${c.bg}"/>` +
    `<rect x="40" y="40" width="${width - 80}" height="112" rx="28" fill="${c.card}"/>` +
    `<text x="48" y="300" font-family="sans-serif" font-size="64" font-weight="700" fill="${c.fg}">Heute</text>` +
    `<rect x="40" y="380" width="${width - 80}" height="360" rx="36" fill="${c.card}"/>` +
    `<text x="48" y="${height - 60}" font-family="sans-serif" font-size="40" fill="${c.fg}">${label}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const PHONE = { light: shot('hell · 360 × 780', 'light', 720, 1560), dark: shot('dunkel · 360 × 780', 'dark', 720, 1560) };
const PHONE_ALT = 'Die App am Morgen: „Heute“ mit den Fristen und Abbuchungen der Woche.';
const LAPTOP = { light: shot('hell · 1280 × 800', 'light', 1280, 800), dark: shot('dunkel · 1280 × 800', 'dark', 1280, 800) };
const LAPTOP_ALT = 'Die App am Laptop: „Heute“ mit den Fristen und Abbuchungen der Woche.';

/** The three example notes of the one-pager (life-os G-OP11 table). */
const NOTES = `
  <ul frame-notes role="list" aria-label="Beispiele">
    <li><lc-note title="Kündigen bis 31. Januar" detail="Fitnessstudio-Vertrag" example exampleLabel="Beispiel" /></li>
    <li><lc-note title="Strom: höhere Abbuchung" detail="89 € statt 74 € im Monat" example exampleLabel="Beispiel" /></li>
    <li><lc-note title="Fixkosten: 1.312 € im Monat" detail="18 Verträge, jeder mit Quelle" example exampleLabel="Beispiel" /></li>
  </ul>`;

const meta: Meta<DeviceFrameNotesComponent> = {
  title: 'Data Display/Device Frame Notes',
  component: DeviceFrameNotesComponent,
  decorators: [moduleMetadata({ imports: [DeviceFrameComponent, PictureComponent, NoteComponent] })],
  parameters: {
    docs: {
      description: {
        component: `
One \`lc-device-frame\` with notes on its edge (3.55, life-os website one-pager, G-OP11), in the \`device-frame\` entry.

**Key Features:**
- Where there is room, the notes column (16rem) sits beside the frame, centred on it and painted above it, and overlaps the frame's side bezel (and a laptop's base overhang) but never its screen: 2 px of bezel stay free
- Narrower than frame + notes − overlap (phone \`sm\` 452, \`md\` 498, \`lg\` 568 px; laptop \`sm\` 560, \`md\` 714, \`lg\` 864 px of component width), the notes stack below the frame at full width, in normal flow
- CSS only (an inline-size container and a wrapping flex row): no JavaScript, no resize observer, right in prerendered HTML. \`lc-device-frame\` itself is unchanged
- Slots: the default slot takes the frame, \`[frame-notes]\` the notes container (best a \`ul role="list"\` with an \`aria-label\`, \`li\` > \`lc-note\`); the kit resets its list style and stacks the items
- \`side\`: \`end\` (default) or \`start\` (left in LTR); stacked, the notes are always below. The DOM order is frame, then notes
- Frame width, bezel and overhang follow \`--lc-device-frame-width\`, \`-bezel\` and \`-overhang\` set on this element or an ancestor
- CSS hooks: \`--lc-device-frame-notes-width\` (16rem), \`--lc-device-frame-notes-overlap\` (overhang + bezel − 2 px: phone 4 / 6 / 8, laptop 16 / 22 / 32 px), \`--lc-device-frame-notes-gap\` (\`var(--spacing-3)\`)
        `,
      },
    },
  },
  argTypes: {
    side: {
      control: 'inline-radio',
      options: ['end', 'start'],
      description: 'Side of the frame the notes sit on when there is room (`start` = left in LTR, right in RTL). Stacked, they are always below the frame',
      table: { defaultValue: { summary: 'end' } },
    },
  },
};

export default meta;
type Story = StoryObj<DeviceFrameNotesComponent>;

export const Default: Story = {
  args: { side: 'end' },
  parameters: {
    docs: {
      description: {
        story:
          'Phone `sm` (200 px, notch) and `md` (248 px) with the three German notes. From 452 / 498 px of width the notes overlap the right bezel by 4 / 6 px and keep 2 px of it free; at 360 px they stack below the frame at full width.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, phone: PHONE, alt: PHONE_ALT },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 48px;">
        <lc-device-frame-notes [side]="side">
          <lc-device-frame size="sm" notch>
            <lc-picture [src]="phone.light" [darkSrc]="phone.dark" [alt]="alt" width="360" height="780" />
          </lc-device-frame>
          ${NOTES}
        </lc-device-frame-notes>
        <lc-device-frame-notes [side]="side">
          <lc-device-frame size="md">
            <lc-picture [src]="phone.light" [darkSrc]="phone.dark" [alt]="alt" width="360" height="780" />
          </lc-device-frame>
          ${NOTES}
        </lc-device-frame-notes>
      </div>`,
  }),
};

export const Start: Story = {
  args: { side: 'start' },
  parameters: {
    docs: {
      description: {
        story: '`side="start"`: the notes overlap the left bezel of a phone `md`. Stacked (at 360 px) they are below the frame as with `end`.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, phone: PHONE, alt: PHONE_ALT },
    template: `
      <div lang="de">
        <lc-device-frame-notes [side]="side">
          <lc-device-frame size="md">
            <lc-picture [src]="phone.light" [darkSrc]="phone.dark" [alt]="alt" width="360" height="780" />
          </lc-device-frame>
          ${NOTES}
        </lc-device-frame-notes>
      </div>`,
  }),
};

export const Laptop: Story = {
  args: { side: 'end' },
  parameters: {
    docs: {
      description: {
        story:
          'Laptop `sm` (320 px) and `md` (480 px) in a 760 px box: side by side from 560 / 714 px, the notes overlap the base overhang and the bezel by 16 / 22 px and keep 2 px of the bezel free. Narrower, they stack below.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, laptop: LAPTOP, alt: LAPTOP_ALT },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 48px; max-width: 760px;">
        <lc-device-frame-notes [side]="side">
          <lc-device-frame device="laptop" size="sm">
            <lc-picture [src]="laptop.light" [darkSrc]="laptop.dark" [alt]="alt" width="1280" height="800" />
          </lc-device-frame>
          ${NOTES}
        </lc-device-frame-notes>
        <lc-device-frame-notes [side]="side">
          <lc-device-frame device="laptop" size="md">
            <lc-picture [src]="laptop.light" [darkSrc]="laptop.dark" [alt]="alt" width="1280" height="800" />
          </lc-device-frame>
          ${NOTES}
        </lc-device-frame-notes>
      </div>`,
  }),
};

export const InTheHero: Story = {
  name: 'In The Hero',
  args: { side: 'end' },
  decorators: [moduleMetadata({ imports: [HeroComponent, ButtonComponent, CharacterComponent] })],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'The one-pager hero (G-OP1, G-OP4, G-OP11): `lc-hero` aurora with grid and curved edge, `size="lg"`, `--lc-hero-media-width: 34rem`, a phone `sm` with notch and three example notes in the media slot, Edu `hello` (dark) at 80 px at the end. From 1024 px the notes overlap the phone\'s right bezel beside the text; below, they stack under the phone. The notes stay white cards on the band in both themes.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, phone: PHONE, alt: PHONE_ALT },
    template: `
      <div lang="de">
        <lc-hero label="LIFECORNER" title="Alles, was deine Familie am Laufen hält." color="aurora" size="lg" borderRadius="none"
          contentWidth="lg" grid edge="curve" style="--lc-hero-media-width: 34rem">
          <p style="margin: 0;">Du siehst, was wichtig ist. Verträge, Fristen und Kosten an einem Ort, mit Quelle.</p>
          <div style="display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px;">
            <lc-button variant="inverse" size="lg">Auf die Warteliste</lc-button>
          </div>
          <lc-device-frame-notes hero-media [side]="side">
            <lc-device-frame size="sm" notch>
              <lc-picture [src]="phone.light" [darkSrc]="phone.dark" [alt]="alt" width="360" height="780" />
            </lc-device-frame>
            ${NOTES}
          </lc-device-frame-notes>
          <div hero-footer style="display: flex; justify-content: flex-end;">
            <lc-character pose="hello" colorMode="dark" [size]="80" />
          </div>
        </lc-hero>
      </div>`,
  }),
};
