import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { HeroComponent } from '@lifecorner/angular-ui-kit/hero';
import { AreaMapComponent, type AreaMapGroup } from './area-map.component';

/** The DE reference content. */
const DE: AreaMapGroup[] = [
  {
    status: 'Als Nächstes',
    statusVariant: 'primary',
    areas: [
      { label: 'Angebote und Pflegeverträge', icon: 'shield-check' },
      { label: 'Pläne und Lieferscheine', icon: 'file-text' },
      { label: 'Baustellenbudget', icon: 'wallet' },
    ],
  },
  {
    status: 'Gebaut',
    statusVariant: 'success',
    chipVariant: 'default',
    areas: [
      { label: 'Projekte und Mitglieder', icon: 'folder' },
      { label: 'Kunden', icon: 'users' },
    ],
  },
  {
    status: 'Geplant',
    statusVariant: 'info',
    placement: 'below',
    areas: [
      { label: 'Kalender und Erinnerungen', icon: 'calendar' },
      { label: 'Material', icon: 'shopping-bag' },
    ],
  },
  {
    status: 'Später',
    placement: 'below',
    areas: [
      { label: 'Lager und Fuhrpark', icon: 'truck' },
      { label: 'Energie und Wasser', icon: 'bolt' },
      { label: 'Ziele und große Pläne', icon: 'target' },
      { label: 'Bewässerung, Licht, Bepflanzung', icon: 'sun' },
      { label: 'Wichtige Kontakte', icon: 'phone' },
      'Und mehr',
    ],
  },
];

/** The EN reference content. */
const EN: AreaMapGroup[] = [
  {
    status: 'Next',
    statusVariant: 'primary',
    areas: [
      { label: 'Proposals and contracts', icon: 'shield-check' },
      { label: 'Plans and delivery notes', icon: 'file-text' },
      { label: 'Site budget', icon: 'wallet' },
    ],
  },
  {
    status: 'Built',
    statusVariant: 'success',
    chipVariant: 'default',
    areas: [
      { label: 'Projects and members', icon: 'folder' },
      { label: 'Customers', icon: 'users' },
    ],
  },
  {
    status: 'Planned',
    statusVariant: 'info',
    placement: 'below',
    areas: [
      { label: 'Calendar and reminders', icon: 'calendar' },
      { label: 'Material', icon: 'shopping-bag' },
    ],
  },
  {
    status: 'Later',
    placement: 'below',
    areas: [
      { label: 'Yard and vehicles', icon: 'truck' },
      { label: 'Energy and water', icon: 'bolt' },
      { label: 'Goals and big plans', icon: 'target' },
      { label: 'Irrigation, lighting, planting', icon: 'sun' },
      { label: 'Key contacts', icon: 'phone' },
      'And more',
    ],
  },
];

const TEXT = {
  de: {
    title: 'Verbunden, für dich und dein Team nutzbar',
    line: 'Jede Angabe mit Quelle. Du bestimmst, wer was lesen darf.',
    ariaLabel: 'Bereiche und ihr Stand',
    layerAriaLabel: 'Gemeinsame Ebene: die Bereiche, verbunden und nutzbar für dich und dein Team',
    heroTitle: 'Ein Ort für alles, was euer Team organisiert',
    heroText: 'Heute Projekte und Kunden, als Nächstes Angebote, Dokumente und das Budget.',
  },
  en: {
    title: 'Connected, usable by you and your team',
    line: 'Every entry has its source. You decide who may read what.',
    heroTitle: 'One place for everything your team organises',
    heroText: 'Today projects and customers; next proposals, documents and the budget.',
  },
};

/** A compact map for the band overview: 2 + 1 lined chips, one group below. */
const COMPACT: AreaMapGroup[] = [
  { status: 'Als Nächstes', statusVariant: 'primary', areas: [{ label: 'Angebote', icon: 'shield-check' }, { label: 'Budget', icon: 'wallet' }] },
  { status: 'Gebaut', statusVariant: 'success', chipVariant: 'default', areas: [{ label: 'Kunden', icon: 'users' }] },
  { status: 'Später', placement: 'below', areas: [{ label: 'Beleuchtung', icon: 'bolt' }, { label: 'Wichtige Kontakte', icon: 'phone' }] },
];

/** Story layout only: the figure is 50 px, 60 px from 1024 px. */
const FIGURE_STYLE = `
  <style>
    .am-figure { width: 50px; height: 50px; }
    @media (min-width: 1024px) { .am-figure { width: 60px; height: 60px; } }
  </style>`;

const meta: Meta<AreaMapComponent> = {
  title: 'Data Display/Area Map',
  component: AreaMapComponent,
  decorators: [moduleMetadata({ imports: [HeroComponent] })],
  parameters: {
    docs: {
      description: {
        component: `
Status groups stacked top to bottom, each a badge and its areas as wrapping, centred chips; thin straight lines run from the chips of the upper groups into one translucent layer bar with a figure, a title and a line; quieter groups sit under a divider, without lines (since 3.40). Made for the \`[hero-media]\` slot of \`lc-hero\`; it works on a page too.

**Key Features:**
- Data in, markup out: \`groups\` (\`status\`, \`statusVariant\`, \`areas\`, \`placement: 'above' | 'below'\`, \`chipVariant\`), \`layerTitle\`, \`layerText\`; a figure goes into \`[area-map-figure]\`, anything else after the line
- No JavaScript for the layout: the lines are CSS anchor positioning and every class is in the prerendered HTML; no inline \`style\` (works under a CSP without \`unsafe-inline\`). Without anchor positioning, with \`lines\` off and in forced colours the lines are hidden and nothing else moves
- Several maps on one page: each host scopes its anchors (\`anchor-scope: all\`)
- In \`lc-hero\`: emphasis chips in the band's dark stop, quiet chips in its ink, the layer a dark glass (white 6.40:1 or more on all nine bands); on a light hero a white glass with neutral 800 (12.51:1 or more)
- Semantics: one \`<ul role="list">\` named by \`ariaLabel\`, each group a list item with its badge text and a list of its areas, then the layer as a named group; the lines are \`aria-hidden\`; nothing is focusable
- Limits: 11 groups and 8 lines; further chips of upper groups render without a line
- CSS hooks: \`--lc-area-map-line-color\` (\`currentColor\` 50 %), \`--lc-area-map-layer-bg\` (hero glass, else \`--color-surface-secondary\`), \`--lc-area-map-layer-border\` (\`currentColor\` 32 %), \`--lc-area-map-divider-color\` (\`currentColor\` 20 %)
`,
      },
    },
  },
  argTypes: {
    groups: {
      control: 'object',
      description:
        'Status groups in visual order. `above` groups sit over the layer and their chips get lines; `below` groups sit under the divider. Rendered above-first, each part in input order. At most 11 groups and 8 lined chips; further chips render without a line. Required',
      table: { defaultValue: { summary: '— (required)' } },
    },
    layerTitle: {
      control: 'text',
      description: 'Title of the layer bar (bold, balanced). Required',
      table: { defaultValue: { summary: '— (required)' } },
    },
    layerText: {
      control: 'text',
      description: 'Line under the title; nothing is rendered when empty',
      table: { defaultValue: { summary: "''" } },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible name of the area list',
      table: { defaultValue: { summary: "'Areas and their status'" } },
    },
    layerAriaLabel: {
      control: 'text',
      description: 'Accessible name of the layer group; `null` uses `layerTitle`',
      table: { defaultValue: { summary: 'null' } },
    },
    lines: {
      control: 'boolean',
      description: 'Draws the lines from the chips into the layer. `false` renders no line spans: the layout browsers without anchor positioning show',
      table: { defaultValue: { summary: 'true' } },
    },
  },
};

export default meta;
type Story = StoryObj<AreaMapComponent>;

/**
 * A full-width page band (as on a website) with the map in its media slot, driven
 * by the controls. With `layout: 'fullscreen'` the media column is 320 px at 360
 * px.
 */
const heroTemplate = (lang: string, text: { heroTitle: string; heroText: string }, attrs = '', figure = 'figure-on-dark.svg') => `${FIGURE_STYLE}
  <div lang="${lang}">
    <lc-hero title="${text.heroTitle}" borderRadius="none" ${attrs} style="--lc-hero-media-width: 34rem;">
      <p style="margin: 0;">${text.heroText}</p>
      <lc-area-map hero-media [groups]="groups" [layerTitle]="layerTitle" [layerText]="layerText" [ariaLabel]="ariaLabel" [layerAriaLabel]="layerAriaLabel" [lines]="lines">
        <img area-map-figure class="am-figure" src="/sample/${figure}" alt="" width="48" height="48" />
      </lc-area-map>
    </lc-hero>
  </div>`;

const DE_ARGS = {
  groups: DE,
  layerTitle: TEXT.de.title,
  layerText: TEXT.de.line,
  ariaLabel: TEXT.de.ariaLabel,
  layerAriaLabel: TEXT.de.layerAriaLabel,
  lines: true,
};

export const OnHeroBand: Story = {
  name: 'On Hero Band',
  args: DE_ARGS,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'A start page band in German: `lc-hero` primary, `md`, the map in `[hero-media]` with `--lc-hero-media-width: 34rem`, a decorative figure (an image with `alt=""`, 50 px, 60 px from 1024 px) in `[area-map-figure]`. Each line starts at the bottom centre of its chip and stops at the top edge of the layer, whatever the chips wrap to. Next: emphasis chips (the band\'s dark stop, white ink); Built: default chips (light palette); Planned and Later: quiet chips under the divider, without lines. A full-width page band (`borderRadius="none"`): at 360 px the map column is 320 px and the map 581 px high.',
      },
    },
  },
  render: (args) => ({ props: args, template: heroTemplate('de', TEXT.de) }),
};

export const English: Story = {
  args: { groups: EN, layerTitle: TEXT.en.title, layerText: TEXT.en.line, ariaLabel: 'Areas and their status', layerAriaLabel: null, lines: true },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'The same band in English: other words, other wraps; the lines still start at each chip\'s centre. `ariaLabel` keeps its English default, the layer group takes its name from `layerTitle`.',
      },
    },
  },
  render: (args) => ({ props: args, template: heroTemplate('en', TEXT.en) }),
};

export const TwoInstances: Story = {
  name: 'Two Instances',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A German and an English map on one page. Both use the same anchor names; each host is the lines\' containing block and sets `anchor-scope: all`, so every line binds to the chips of its own map.',
      },
    },
  },
  render: () => ({
    props: { de: DE, en: EN, text: TEXT },
    template: `${FIGURE_STYLE}
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <lc-hero lang="de" title="${TEXT.de.heroTitle}" [headingLevel]="2" style="--lc-hero-media-width: 34rem;">
          <lc-area-map hero-media [groups]="de" [layerTitle]="text.de.title" [layerText]="text.de.line" [ariaLabel]="text.de.ariaLabel">
            <img area-map-figure class="am-figure" src="/sample/figure-on-dark.svg" alt="" width="48" height="48" />
          </lc-area-map>
        </lc-hero>
        <lc-hero lang="en" color="success" title="${TEXT.en.heroTitle}" [headingLevel]="2" style="--lc-hero-media-width: 34rem;">
          <lc-area-map hero-media [groups]="en" [layerTitle]="text.en.title" [layerText]="text.en.line">
            <img area-map-figure class="am-figure" src="/sample/figure-on-dark.svg" alt="" width="48" height="48" />
          </lc-area-map>
        </lc-hero>
      </div>`,
  }),
};

const BANDS = ['primary', 'secondary', 'neutral', 'success', 'info', 'warning', 'accent-orange', 'accent-purple', 'accent-violet'];

export const AllBands: Story = {
  name: 'All Bands',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A compact map (two and one lined chips, one group below) on all nine bands, the same in both themes. The layer is a dark glass, `rgba(17, 24, 39, 0.24)`: white text reads 6.40:1 or more on every band end. Lines (white 50 %) and divider (white 20 %) are decorative.',
      },
    },
  },
  render: () => ({
    props: { groups: COMPACT, bands: BANDS, text: TEXT.de },
    template: `${FIGURE_STYLE}
      <div lang="de" style="display: flex; flex-direction: column; gap: 12px;">
        @for (band of bands; track band) {
          <lc-hero [color]="band" size="sm" [title]="band" [headingLevel]="2" style="--lc-hero-media-width: 24rem;">
            <lc-area-map hero-media [groups]="groups" [layerTitle]="text.title" [layerText]="text.line" [ariaLabel]="text.ariaLabel">
              <img area-map-figure class="am-figure" src="/sample/figure-on-dark.svg" alt="" width="48" height="48" />
            </lc-area-map>
          </lc-hero>
        }
      </div>`,
  }),
};

export const LightHero: Story = {
  name: 'Light Hero',
  args: DE_ARGS,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'On a light hero (`variant="light"`) the band\'s ink is neutral 800: quiet chips, lines, divider and layer border follow it, the layer is a white glass (white 50 %), its text 12.51:1 or more on every pastel band. The figure is the one for light surfaces (`figure.svg`).',
      },
    },
  },
  render: (args) => ({ props: args, template: heroTemplate('de', TEXT.de, 'variant="light"', 'figure.svg') }),
};

export const WithoutLines: Story = {
  name: 'Without Lines',
  args: { ...DE_ARGS, lines: false },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          '`[lines]="false"` renders no line spans. This is also the layout of a browser without CSS anchor positioning (`@supports not (anchor-name: --a)`) and of forced colours: groups, layer and divider stay exactly where they are.',
      },
    },
  },
  render: (args) => ({ props: args, template: heroTemplate('de', TEXT.de) }),
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';
type LargeTextStory = StoryObj<AreaMapComponent & { textSize: StoryTextSize }>;

export const LargeText: LargeTextStory = {
  name: 'Large Text (phone)',
  args: { ...DE_ARGS, textSize: '200%' },
  argTypes: {
    textSize: {
      control: 'inline-radio',
      options: ['200%', '100%'],
      description:
        "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
      table: { defaultValue: { summary: "'200%'" } },
    },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'The German band with the root text at 200 % (WCAG 1.4.4 / 1.4.10). The chips wrap (`lc-chip` `wrap`), long compounds hyphenate, no chip runs out of the column at 320 px, and the lines follow the taller chips. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize">${heroTemplate('de', TEXT.de)}</div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

export const OnPage: Story = {
  name: 'On Page',
  args: DE_ARGS,
  parameters: {
    docs: {
      description: {
        story:
          'Without a hero, on the page: the chips keep their off-band colours (emphasis: the primary fill, white ink, 6.21:1; quiet: secondary text, 7.56:1 light, 12.17:1 dark), the layer is `--color-surface-secondary` with primary text (16.12:1 / 16.60:1), lines and divider take the text colour at 50 % and 20 %.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `${FIGURE_STYLE}
      <div lang="de" style="max-width: 34rem; color: var(--color-text-primary);">
        <lc-area-map [groups]="groups" [layerTitle]="layerTitle" [layerText]="layerText" [ariaLabel]="ariaLabel" [layerAriaLabel]="layerAriaLabel" [lines]="lines">
          <img area-map-figure class="am-figure" src="/sample/figure.svg" alt="" width="48" height="48" />
        </lc-area-map>
      </div>`,
  }),
};
