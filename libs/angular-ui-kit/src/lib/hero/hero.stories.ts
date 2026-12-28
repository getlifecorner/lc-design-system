import { ChangeDetectionStrategy, Component, Injector, afterNextRender, inject, input, signal, viewChild } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, waitFor } from 'storybook/test';
import { HeroComponent, type HeroColor, type HeroEdge } from './hero.component';
import { ButtonLinkComponent } from '../button/button-link.component';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { PageHeaderComponent } from '../page-header/page-header.component';
import { BadgeComponent, type BadgeTone } from '../badge/badge.component';
import { CardComponent } from '../card/card.component';
import { DescriptionListComponent } from '../description-list/description-list.component';
import { ChipComponent } from '../chip/chip.component';
import { SectionComponent } from '../section/section.component';
import { NextStepCardComponent } from '../next-step-card/next-step-card.component';
import { InputComponent } from '../input/input.component';
import { TextareaComponent } from '../textarea/textarea.component';
import { SelectComponent } from '../select/select.component';
import { CheckboxComponent } from '../checkbox/checkbox.component';
import { CheckboxGroupComponent } from '../checkbox/checkbox-group.component';
import { RadioComponent } from '../radio/radio.component';
import { RadioGroupComponent } from '../radio/radio-group.component';
import { SwitchComponent } from '../switch/switch.component';
import { DatepickerComponent } from '../datepicker/datepicker.component';
import { ComboboxComponent } from '../combobox/combobox.component';
import { NumberInputComponent } from '../number-input/number-input.component';
import { SearchInputComponent } from '../search-input/search-input.component';
import { DeviceFrameComponent } from '../device-frame/device-frame.component';
import { PictureComponent } from '../picture/picture.component';
import { DESKTOP, DESKTOP_ALT, HOME, HOME_ALT } from '../../testing/stand-in-shots';

const meta: Meta<HeroComponent> = {
  title: 'Layout/Hero',
  component: HeroComponent,
  parameters: {
    docs: {
      description: {
        component: `
The Hero component creates a prominent page header with a gradient background.

Use for the start band of a website or a section; the one figure band of an app page is lc-summary-band.
Use it at the top of pages to introduce content, highlight key information, or set visual context.

**Key Features:**
- 6 band colours (aurora, primary, neutral, success, info, warning) and 6 project accents (\`accent\` 1–6, since 4.0)
- 3 visual variants: default (a dark gradient with white text; bright with dark text for \`warning\` and the accents 2 and 4), slim (compact banner), light (soft pastel with dark text)
- 3 size variants (sm, md, lg) with mobile-first responsive padding and typography
- Content projection for body text and a footer slot for metadata / stats
- A media slot (\`[hero-media]\`) for a visual: below the text on small screens, beside it from 1024 px
- \`contentWidth="lg"\` or \`"xl"\` (since 4.0): a full-bleed band whose content sits on the column of \`lc-container\`, so its text lines up with the page below
- Configurable border radius
- Since 3.36: \`headingLevel\` (\`h1\`–\`h6\`, the same look) and \`focusTitle()\`, which moves focus to the title after an action replaced the stage (see *Heading Level*, *Focus Title*); \`outline\` buttons beside \`primary\` ones (see *Stage Actions*)
- Since 3.37: components in the default slot keep full opacity, and badges in a hero take the colours of the band, the same in both themes (see *Badges in the Body*); \`fill\` takes the height of a stretching grid or flex row (see *Fill*)
- Since 3.38: label, title and body have the full strength of the band’s text colour. Since 4.0 every band is computed from one colour (\`--lc-band-1\` → \`--lc-band-2\`), and its text reads at least 4.5:1 at both ends: white on a dark band, dark on a bright one (see *All Colors*)
- Since 3.55: \`color="aurora"\`, two glows in the brand colour over a dark band, the same in both themes (text at least 4.5:1 everywhere; a pastel aurora in the light variant); \`showGrid\` draws a decorative 56 px line grid on it; \`edge="curve"\` lets the next surface rise into the band as a wide arc in \`--lc-hero-edge-color\` (default \`var(--lc-sheet)\`), inside the bottom padding, so the height stays. All CSS, right in prerendered HTML. The host keeps no \`title\` attribute, so a static \`title="…"\` shows no browser tooltip over the band (see *Aurora*, *Curved Edge*)
- Since 4.1: \`align="center"\` puts the text and the rows below it in the middle, and the media below the text at every width: for the closing band of a page (see *Centered*)
- Since 4.1: \`titleHighlight\` gives one part of the title a second colour, computed from the band (see *Title Highlight*); \`--lc-hero-title-font-size\` sets the size of the title at every width, also above \`size="lg"\` (see *Title Size of Your Own*)
- Since 4.1: \`mediaLayout="overlap"\` lays a phone over the lower corner of a laptop, two \`lc-device-frame\` in \`[hero-media]\` (see *Media Overlap*)
        `,
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Main headline text',
    },
    label: {
      control: 'text',
      description: 'Small label above the title',
      table: { defaultValue: { summary: 'undefined' } },
    },
    color: {
      control: 'select',
      options: [
        'primary',
        'neutral',
        'success',
        'info',
        'warning',
        'aurora',
      ],
      description: 'Colour of the band, the same in both themes: dark with white text, and with `warning` a bright amber with dark text. Since 3.55: `aurora`, radial glows over the band colour. A set `accent` wins over it.',
      table: { defaultValue: { summary: 'primary' } },
    },
    accent: {
      control: 'select',
      options: [0, 1, 2, 3, 4, 5, 6],
      description: 'Since 4.0: the project\'s area colour of the band, 1 to 6, as on `lc-icon-tile`; 0 is none. A set accent wins over `color`. The orange and the amber (2 and 4) are bright bands with dark text.',
      table: { defaultValue: { summary: '0' } },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Band padding and type size: `sm`, `md` (default) or `lg`. The curved edge reaches deeper with each step.',
      table: { defaultValue: { summary: 'md' } },
    },
    borderRadius: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg'],
      description: 'Corner of the band: `none`, `sm` (badge corner), `md` (control corner) or `lg` (card corner, default)',
      table: { defaultValue: { summary: 'lg' } },
    },
    variant: {
      control: 'select',
      options: ['default', 'slim', 'light'],
      description: 'Visual variant: default (dark gradient), slim (compact), light (pastel)',
      table: { defaultValue: { summary: 'default' } },
    },
    contentWidth: {
      control: 'select',
      options: ['full', 'lg', 'xl'],
      description:
        'Content box: full (to the hero padding), or the column of `lc-container` with the size lg (1024 px) or, since 4.0, xl (1280 px); the background stays full-bleed',
      table: { defaultValue: { summary: 'full' } },
    },
    headingLevel: {
      control: 'select',
      options: [1, 2, 3, 4, 5, 6],
      description:
        'Since 3.36: element of the title (`h1`–`h6`); the look is the same at every level, size and breakpoint. Use 2 under an `lc-page-header`, which holds the page\'s `h1`',
      table: { defaultValue: { summary: '1' } },
    },
    fill: {
      control: 'boolean',
      description:
        'Since 3.37: fill the height the container gives the hero. In a grid or flex row that stretches its items the band ends at the row\'s bottom edge; the content stays at the top and `[hero-footer]` sits at the bottom. Without it the hero is as tall as its content',
      table: { defaultValue: { summary: 'false' } },
    },
    showGrid: {
      control: 'boolean',
      description:
        'Since 3.55: a decorative 56 px line grid over the aurora band (`color="aurora"`, variant default or slim), behind the content and faded away from the top-end glow. Ignored on other colours and on `variant="light"`. Below 640 px a slim hero with a `titleHighlight` has no lines (since 4.1)',
      table: { defaultValue: { summary: 'false' } },
    },
    edge: {
      control: 'inline-radio',
      options: ['straight', 'curve'],
      description:
        'Since 3.55: shape of the bottom edge. `curve`: the next surface rises into the band as a wide arc in `--lc-hero-edge-color` (default `var(--lc-sheet)`). The hero keeps its height and its content its padding (the arc is the bottom padding less 8 px). Best with `borderRadius="none"`; flat in forced colours',
      table: { defaultValue: { summary: 'straight' } },
    },
    titleHighlight: {
      control: 'text',
      description:
        'Since 4.1: the part of `title` in a second colour, computed from the band. If it is not part of the title nothing is coloured; if it occurs more than once, the last one is. Colour only: the heading stays one text',
      table: { defaultValue: { summary: "''" } },
    },
    mediaLayout: {
      control: 'inline-radio',
      options: ['flow', 'overlap'],
      description:
        'Since 4.1: how the elements in `[hero-media]` stand. `flow`: one below the other. `overlap`, for exactly two: a laptop and then a phone, the phone over the lower start corner of the laptop, which takes 90 % of the width of the media; the phone takes 10rem, at least 27 % and at most 36 %. `--lc-device-frame-width` on a frame sets its own. To make the pair smaller, set `--lc-hero-media-width`',
      table: { defaultValue: { summary: 'flow' } },
    },
    align: {
      control: 'inline-radio',
      options: ['start', 'center'],
      description:
        'Since 4.1: where the text stands. `center`: label, title, body (at most 48rem) and the rows in it stand in the middle, and `[hero-media]` follows below the text at every width. A form in the body stands in the middle, its labels stay at their fields; a single field belongs in a `<form>` or `<fieldset>` for that',
      table: { defaultValue: { summary: 'start' } },
    },
  },
};

export default meta;
type Story = StoryObj<HeroComponent>;

const footerStatStyle =
  'display: flex; flex-direction: column; gap: 4px;';
// Since 3.38: no `opacity` — stat labels at 60 % fell below 4.5:1 on every band.
const statLabelStyle = 'font-size: var(--lc-text-sm);';
const statValueStyle = 'font-size: var(--lc-heading); font-weight: var(--lc-font-weight-semibold);';

export const Default: Story = {
  args: {
    label: 'Project',
    title: 'Halmgrund green roof',
    color: 'primary',
    size: 'md',
    borderRadius: 'lg',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-hero [label]="label" [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius">
        <p style="margin: 0;">
          A green roof for Halmgrund Housing. The substrate arrives on 24 November,
          and the planting follows in the same week.
        </p>
        <div hero-footer>
          <div style="${footerStatStyle}">
            <span style="${statLabelStyle}">Status</span>
            <span style="${statValueStyle}">Delayed</span>
          </div>
          <div style="${footerStatStyle}">
            <span style="${statLabelStyle}">Lead</span>
            <span style="${statValueStyle}">Jonas Weber</span>
          </div>
          <div style="${footerStatStyle}">
            <span style="${statLabelStyle}">Progress</span>
            <span style="${statValueStyle}">48%</span>
          </div>
          <div style="${footerStatStyle}">
            <span style="${statLabelStyle}">Due</span>
            <span style="${statValueStyle}">11 December 2026</span>
          </div>
        </div>
      </lc-hero>`,
  }),
};

export const Minimal: Story = {
  args: {
    title: 'Welcome, Marlene',
    color: 'neutral',
    size: 'sm',
    borderRadius: 'lg',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-hero [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius">
        <p style="margin: 0;">Five projects and nine open tasks.</p>
      </lc-hero>`,
  }),
};

export const WithLabel: Story = {
  args: {
    label: 'Overview',
    title: 'Projects',
    color: 'neutral',
    size: 'md',
    borderRadius: 'lg',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-hero [label]="label" [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius">
        <p style="margin: 0;">Progress, budget and dates of every project.</p>
      </lc-hero>`,
  }),
};

export const Large: Story = {
  args: {
    label: 'Roof gardens and green courtyards',
    title: 'More green for the roof.',
    color: 'primary',
    accent: 3,
    size: 'lg',
    borderRadius: 'lg',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-hero [label]="label" [title]="title" [color]="color" [accent]="accent" [size]="size" [borderRadius]="borderRadius">
        <p style="margin: 0;">
          Farnholm plans, builds and looks after roof gardens and green courtyards.
        </p>
        <div hero-footer>
          <div style="${footerStatStyle}">
            <span style="${statLabelStyle}">Projects this year</span>
            <span style="${statValueStyle}">5</span>
          </div>
          <div style="${footerStatStyle}">
            <span style="${statLabelStyle}">Services</span>
            <span style="${statValueStyle}">6</span>
          </div>
          <div style="${footerStatStyle}">
            <span style="${statLabelStyle}">Rating</span>
            <span style="${statValueStyle}">4.5 of 5</span>
          </div>
        </div>
      </lc-hero>`,
  }),
};

export const NoRadius: Story = {
  args: {
    title: 'Full width',
    color: 'info',
    size: 'md',
    borderRadius: 'none',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-hero [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius">
        <p style="margin: 0;">Without corners the band reaches both edges of the window.</p>
      </lc-hero>`,
  }),
};

export const AllColors: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The six colours and the six accents. A band is dark with white text; `warning` and the accents 2 and 4 are bright with dark text, because a dark shade of an amber or an orange is a brown. Every band is the same in both themes. Its text reads at least 4.5:1, its lines, icons and focus rings 3:1 (checked centrally).',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <lc-hero title="Primary" color="primary" size="sm" borderRadius="md">
          <p style="margin: 0;">Gradient preview</p>
        </lc-hero>
        <lc-hero title="Neutral" color="neutral" size="sm" borderRadius="md">
          <p style="margin: 0;">Gradient preview</p>
        </lc-hero>
        <lc-hero title="Success" color="success" size="sm" borderRadius="md">
          <p style="margin: 0;">Gradient preview</p>
        </lc-hero>
        <lc-hero title="Info" color="info" size="sm" borderRadius="md">
          <p style="margin: 0;">Gradient preview</p>
        </lc-hero>
        <lc-hero title="Warning" color="warning" size="sm" borderRadius="md">
          <p style="margin: 0;">Gradient preview</p>
        </lc-hero>
        ${[1, 2, 3, 4, 5, 6].map((n) => `<lc-hero title="Accent ${n}" color="primary" [accent]="${n}" size="sm" borderRadius="md">
          <p style="margin: 0;">Gradient preview</p>
        </lc-hero>`).join('')}
      </div>`,
  }),
};

export const Slim: Story = {
  parameters: {
    docs: { description: { story: 'Slim variant — a compact banner with reduced padding and smaller typography.' } },
  },
  args: {
    label: 'Overview',
    title: 'Quick Stats',
    color: 'primary',
    size: 'md',
    borderRadius: 'md',
    variant: 'slim',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-hero [label]="label" [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius" [variant]="variant">
        <p style="margin: 0;">A compact hero for secondary page sections or dashboards.</p>
      </lc-hero>`,
  }),
};

export const Light: Story = {
  parameters: {
    docs: { description: { story: 'Light variant — soft pastel gradient with dark text, ideal for less prominent headers.' } },
  },
  args: {
    label: 'Getting started',
    title: 'Welcome to your workspace',
    color: 'primary',
    size: 'md',
    borderRadius: 'lg',
    variant: 'light',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-hero [label]="label" [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius" [variant]="variant">
        <p style="margin: 0;">A softer, lighter hero that blends well with content-heavy pages.</p>
      </lc-hero>`,
  }),
};

export const LightSlim: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A subtle, compact section header: `variant="light"` with `size="sm"`. `slim` and `light` don’t combine (`variant` takes one value; since 3.45, the story used to pass "slim light", an invalid value that drew a slim dark band); for less height use `size="sm"` as here.',
      },
    },
  },
  args: {
    title: 'Note',
    color: 'info',
    size: 'sm',
    borderRadius: 'md',
    variant: 'light',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-hero [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius" [variant]="variant">
        <p style="margin: 0;">A very compact, pastel-colored callout-style hero.</p>
      </lc-hero>`,
  }),
};

export const AllLightColors: Story = {
  parameters: {
    docs: { description: { story: 'The five colours and the six accents with `variant="light"`: pastels with dark text, the same in both themes.' } },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <lc-hero title="Primary Light" color="primary" size="sm" borderRadius="md" variant="light"></lc-hero>
        <lc-hero title="Neutral Light" color="neutral" size="sm" borderRadius="md" variant="light"></lc-hero>
        <lc-hero title="Success Light" color="success" size="sm" borderRadius="md" variant="light"></lc-hero>
        <lc-hero title="Info Light" color="info" size="sm" borderRadius="md" variant="light"></lc-hero>
        <lc-hero title="Warning Light" color="warning" size="sm" borderRadius="md" variant="light"></lc-hero>
        ${[1, 2, 3, 4, 5, 6].map((n) => `<lc-hero title="Accent ${n} light" color="primary" [accent]="${n}" size="sm" borderRadius="md" variant="light"></lc-hero>`).join('')}
      </div>`,
  }),
};

// user-supplied colour: a stand-in for the consumer's media (an app screen), the same in both themes.
const mediaCardStyle =
  'display: flex; flex-direction: column; gap: 12px; padding: 20px; border-radius: 18px; background: #fff; color: #111827; box-shadow: 0 1px 3px rgba(16, 24, 40, 0.1);';
// user-supplied colour: the media stand-in's rows.
const mediaRowStyle = 'height: 12px; border-radius: 6px; background: #e0f1f4;';

export const WithMedia: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A visual in the `[hero-media]` slot: below the text with the footer rule on small screens, beside it from 1024 px. It is outside the body, at full opacity. `--lc-hero-media-width` sets its column (default 23rem; since 3.45 at most 62 % of the row, so large text never clips the media). With enlarged text the two stand side by side only while the hero has 54rem for both (see *With Media at 200 % Text*).',
      },
    },
  },
  args: {
    label: 'Media slot',
    title: 'Text on the left, a visual on the right',
    color: 'primary',
    size: 'md',
    borderRadius: 'lg',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-hero [label]="label" [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius">
        <p style="margin: 0;">One or two sentences of supporting text under the headline.</p>
        <div hero-media style="${mediaCardStyle}">
          <div style="${mediaRowStyle} width: 60%;"></div>
          <div style="${mediaRowStyle}"></div>
          <div style="${mediaRowStyle} width: 80%;"></div>
        </div>
      </lc-hero>`,
  }),
};

/** Root text size of a large-text story: `200%` is a browser set to large text (not zoom). */
type StoryTextSize = '200%' | '100%';

const textSizeArgType = {
  control: 'inline-radio',
  options: ['200%', '100%'],
  description:
    'Root font size of the canvas (`html { font-size }`), the way a large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %',
  table: { defaultValue: { summary: "'200%'" } },
} as const;

/** Raises the root text size in the canvas only (`#storybook-root`), so the docs page keeps 100 %. */
const largeTextStyle = `<style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`;

/** Since 4.1: at 200 % text the media stands below the text until the hero has room for both. */
export const WithMediaLargeText: StoryObj<HeroComponent & { textSize: StoryTextSize }> = {
  name: 'With Media at 200 % Text',
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.1: with enlarged text (from 125 %) the text and the visual stand side by side only while the hero has 54rem for both; below that the visual follows the text, as on a phone. At 200 % text in a 1024 px window the title has 736 px and takes two lines; beside the visual it had 168 px and took eleven. At 100 % (`textSize`) nothing changes. Open it in the canvas at 1024 and 1280 px.',
      },
    },
  },
  args: { ...WithMedia.args, variant: 'default', contentWidth: 'full', textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize">
        <lc-hero [label]="label" [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius" [variant]="variant" [contentWidth]="contentWidth">
          <p style="margin: 0;">One or two sentences of supporting text under the headline.</p>
          <div hero-media style="${mediaCardStyle}">
            <div style="${mediaRowStyle} width: 60%;"></div>
            <div style="${mediaRowStyle}"></div>
            <div style="${mediaRowStyle} width: 80%;"></div>
          </div>
        </lc-hero>
      </div>
      ${largeTextStyle}`,
  }),
};

export const PageBand: Story = {
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'A full-bleed page band: `borderRadius="none"` and `contentWidth="lg"`. Its label, title, body and media sit on the same column as the page content below (`lc-container size="lg"`), so the text lines up at every width.',
      },
    },
  },
  args: {
    label: 'The workspace for projects',
    title: 'Everything that keeps your projects running. Connected and at a glance.',
    color: 'primary',
    size: 'md',
    borderRadius: 'none',
    contentWidth: 'lg',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-hero [label]="label" [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius" [contentWidth]="contentWidth">
        <p style="margin: 0;">Shows you every day what matters, and why.</p>
        <div hero-media style="${mediaCardStyle}">
          <div style="${mediaRowStyle} width: 60%;"></div>
          <div style="${mediaRowStyle}"></div>
          <div style="${mediaRowStyle} width: 80%;"></div>
        </div>
      </lc-hero>
      <lc-container size="lg" spacing="md">
        <p style="margin: 0;">Page content on the same column.</p>
      </lc-container>`,
  }),
};

/** Since 4.1: the closing band of a page, with its text in the middle. */
export const Centered: Story = {
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 4.1: `align="center"` for the closing band of a page. Label, title, body and the rows in it (badges, actions) stand in the middle of the band; the body is at most 48rem wide. The cells of `[hero-footer]` keep their grid, and the text stands in the middle of each. The rows are flex rows of your own: they need no `justify-content`, and one you set wins.',
      },
    },
  },
  args: {
    label: 'Farnholm Workspace',
    title: 'More green for the roof.',
    color: 'primary',
    size: 'md',
    borderRadius: 'none',
    align: 'center',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ButtonComponent, BadgeComponent] },
    template: `
      <lc-hero [label]="label" [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius" [align]="align">
        <p style="margin: 0 0 16px;">
          Farnholm plans, builds and looks after roof gardens and green courtyards.
          The team and its customers follow every project in one place.
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-block: 0 24px;">
          <lc-badge tone="success">Green roofs</lc-badge>
          <lc-badge tone="info">Irrigation</lc-badge>
          <lc-badge>Garden care</lc-badge>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
          <lc-button variant="primary" size="lg">Request early access</lc-button>
          <lc-button variant="outline" size="lg">See the projects</lc-button>
        </div>
        <div hero-footer>
          <div style="${footerStatStyle}">
            <span style="${statLabelStyle}">Roof gardens</span>
            <span style="${statValueStyle}">128</span>
          </div>
          <div style="${footerStatStyle}">
            <span style="${statLabelStyle}">Courtyards</span>
            <span style="${statValueStyle}">46</span>
          </div>
          <div style="${footerStatStyle}">
            <span style="${statLabelStyle}">In garden care</span>
            <span style="${statValueStyle}">93%</span>
          </div>
        </div>
      </lc-hero>`,
  }),
};

/** The stand-in of a visual below centred text: two lines of text above the rows. */
const centeredMedia = (title: string, line: string) => `
        <div hero-media style="${mediaCardStyle}">
          <strong>${title}</strong>
          <span>${line}</span>
          <div style="${mediaRowStyle} width: 60%;"></div>
          <div style="${mediaRowStyle}"></div>
          <div style="${mediaRowStyle} width: 80%;"></div>
        </div>`;

/** Since 4.1: the visual follows below centred text at every width. */
export const CenteredWithMediaDe: Story = {
  name: 'Centered with Media (DE)',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: with `align="center"` the visual stands below the text at every width, in the middle and at most as wide as `--lc-hero-media-width` (23rem), without the line that separates it in a hero with `align="start"`. Its own content keeps the start edge.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [ButtonComponent] },
    template: `
      <div lang="de">
        <lc-hero label="Farnholm Projektraum" title="Alles, was eure Projekte am Laufen hält." color="aurora" size="md" borderRadius="none" align="center">
          <p style="margin: 0 0 24px;">Das Team und seine Kundschaft verfolgen dort Projekte, Aufgaben, Rechnungen und Supportanfragen.</p>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
            <lc-button variant="primary" size="lg">Frühzugang anfragen</lc-button>
            <lc-button variant="outline" size="lg">Projekte ansehen</lc-button>
          </div>${centeredMedia('Dachgarten Morgenbucht', 'Abnahme am 11. Dezember 2026')}
        </lc-hero>
      </div>`,
  }),
};

/** Since 4.1: a request form in a centred hero. */
export const CenteredWithFormDe: Story = {
  name: 'Centered with a Form (DE)',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: a form with a `max-width` of its own stands in the middle of a centred hero, while its labels, help and errors stay at the start edge of their fields. The paragraph above has a `max-width` of its own as well: a `p` needs `margin-inline: auto` from you, because the page\'s reset sets its margins.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [ButtonComponent, InputComponent] },
    template: `
      <div lang="de">
        <lc-hero label="Farnholm" title="Mehr Grün fürs Dach." color="primary" size="md" borderRadius="none" align="center">
          <p style="max-width: 30rem; margin: 0 auto 24px;">Farnholm plant, baut und pflegt Dachgärten und grüne Innenhöfe.</p>
          <form style="display: grid; gap: 16px; max-width: 34rem;" (submit)="$event.preventDefault()">
            <lc-input type="email" label="E-Mail-Adresse" placeholder="name@beispiel.de" [required]="true" helperText="Wir schreiben dir einmal zum Start." />
            <lc-input label="Vorname" value="Jo" error="Bitte gib deinen ganzen Vornamen ein." />
            <lc-button type="submit" variant="primary" size="lg" [fullWidth]="true">Frühzugang anfragen</lc-button>
          </form>
        </lc-hero>
      </div>`,
  }),
};

/** Since 4.1: a centred hero in a right-to-left page. */
export const CenteredRtl: Story = {
  name: 'Centered (RTL)',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: a centred hero under `dir="rtl"`. The text, the rows and the visual stand in the middle as in a left-to-right page, and the content of the visual starts at the right.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [ButtonComponent] },
    template: `
      <div lang="ar" dir="rtl">
        <lc-hero label="فارنهولم" title="المزيد من الخضرة على السطح" color="primary" size="md" borderRadius="none" align="center">
          <p style="margin: 0 0 24px;">نخطط حدائق الأسطح والأفنية الخضراء ونبنيها ونعتني بها.</p>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
            <lc-button variant="primary" size="lg">اطلب وصولا مبكرا</lc-button>
            <lc-button variant="outline" size="lg">عرض المشاريع</lc-button>
          </div>${centeredMedia('حديقة السطح', 'التسليم في 11 ديسمبر 2026')}
        </lc-hero>
      </div>`,
  }),
};

/** Since 4.1: one part of the title in the second colour of the band. */
export const TitleHighlightDe: Story = {
  name: 'Title Highlight (DE)',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 4.1: `titleHighlight` names the part of `title` that takes a second colour. The hero computes it from its band, so there is no colour to choose. The heading stays one text and is read once. It is a quiet second colour (about 1.4:1 beside the rest of the title), so nothing may depend on it; in forced colours both parts have the text colour of the system.',
      },
    },
  },
  args: {
    label: 'Farnholm Projektraum',
    title: 'Alles, was eure Projekte am Laufen hält. Verbunden und auf einen Blick.',
    titleHighlight: 'Verbunden und auf einen Blick.',
    color: 'primary',
    size: 'lg',
    borderRadius: 'none',
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de">
        <lc-hero [label]="label" [title]="title" [titleHighlight]="titleHighlight" [color]="color" [size]="size" [borderRadius]="borderRadius">
          <p style="margin: 0;">Pläne, Termine und Budgets eurer Gründächer an einem Ort, für das Team und für die Kundschaft.</p>
        </lc-hero>
      </div>`,
  }),
};

/** Since 4.1: a title in a size of its own, 46 px and 72 px, and a long word. */
export const TitleSizeOfYourOwnDe: Story = {
  name: 'Title Size of Your Own (DE)',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `--lc-hero-title-font-size` on the hero sets the size of the title at every width, whatever `size` is. `clamp(1.75rem, 4.2vw, 2.875rem)` gives 28 px on a phone, 43 px at 1024 px and 46 px from 1096 px. `clamp(2.25rem, 6vw, 4.5rem)` gives 36 px on a phone and 72 px from 1200 px, larger than `size="lg"` (56 px). Set it on the hero, not on the page, because it is inherited; a fixed large size takes many lines on a phone. A long word hyphenates in the `lang` of the hero.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px;">
        <lc-hero label="46 px" title="Alles, was eure Projekte am Laufen hält." borderRadius="none" style="--lc-hero-title-font-size: clamp(1.75rem, 4.2vw, 2.875rem);">
          <p style="margin: 0;">Verbunden und auf einen Blick.</p>
        </lc-hero>
        <lc-hero label="72 px" title="Mehr Grün fürs Dach." [headingLevel]="2" borderRadius="none" style="--lc-hero-title-font-size: clamp(2.25rem, 6vw, 4.5rem);">
          <p style="margin: 0;">Farnholm plant, baut und pflegt Dachgärten und grüne Innenhöfe.</p>
        </lc-hero>
        <lc-hero label="72 px, ein langes Wort" title="Dachbegrünungsförderprogramme für Wohnungsgesellschaften." [headingLevel]="2" borderRadius="none" style="--lc-hero-title-font-size: clamp(2.25rem, 6vw, 4.5rem);">
          <p style="margin: 0;">Welche Mittel es gibt und wer sie beantragt.</p>
        </lc-hero>
      </div>`,
  }),
};

/** The two frames of an overlap: the laptop first, then the phone. */
const overlapMedia = `
        <lc-device-frame hero-media device="laptop">
          <lc-picture [src]="desktop.light" [darkSrc]="desktop.dark" [alt]="desktopAlt" width="1280" height="800" />
        </lc-device-frame>
        <lc-device-frame hero-media size="sm" notch>
          <lc-picture [src]="home.light" [darkSrc]="home.dark" [alt]="homeAlt" width="360" height="780" />
        </lc-device-frame>`;
const overlapProps = { desktop: DESKTOP, desktopAlt: DESKTOP_ALT, home: HOME, homeAlt: HOME_ALT };

/** Since 4.1: a phone over the lower corner of a laptop, beside the text. */
export const MediaOverlapDe: Story = {
  name: 'Media Overlap (DE)',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 4.1: `mediaLayout="overlap"` with two `lc-device-frame` in `[hero-media]`, the laptop first and then the phone (`size="sm"`). The laptop takes 90 % of the width of the media and stands at its end, the phone 10rem (at least 27 %, at most 36 %) at its start, 14 % of the width lower: it covers the laptop by its own width less a tenth of the media. All of it is a share of the media, so the pair looks the same at every width. `--lc-hero-media-width` makes it larger, here `clamp(23rem, 46vw, 40rem)`. To make the pair smaller, set `--lc-hero-media-width` too; `--lc-device-frame-width` on a frame sets its own width, and two small ones stand apart (15rem and 6rem: 253 px at 1280 px).',
      },
    },
  },
  args: {
    label: 'Farnholm Projektraum',
    title: 'Alles, was eure Projekte am Laufen hält.',
    color: 'aurora',
    size: 'md',
    borderRadius: 'none',
    mediaLayout: 'overlap',
  },
  render: (args) => ({
    props: { ...args, ...overlapProps },
    moduleMetadata: { imports: [ButtonComponent, DeviceFrameComponent, PictureComponent] },
    template: `
      <div lang="de">
        <lc-hero [label]="label" [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius" [mediaLayout]="mediaLayout" style="--lc-hero-media-width: clamp(23rem, 46vw, 40rem);">
          <p style="margin: 0 0 24px;">Pläne, Termine und Budgets eurer Gründächer an einem Ort, für das Team und für die Kundschaft.</p>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
            <lc-button variant="primary" size="lg">Frühzugang anfragen</lc-button>
            <lc-button variant="outline" size="lg">Projekte ansehen</lc-button>
          </div>${overlapMedia}
        </lc-hero>
      </div>`,
  }),
};

/** Since 4.1: the pair in the middle below centred text. */
export const MediaOverlapCentered: Story = {
  name: 'Media Overlap, Centered',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `mediaLayout="overlap"` in a hero with `align="center"`. The pair stands below the text, in the middle of the band and at most as wide as `--lc-hero-media-width` (23rem).',
      },
    },
  },
  render: () => ({
    props: overlapProps,
    moduleMetadata: { imports: [ButtonComponent, DeviceFrameComponent, PictureComponent] },
    template: `
      <div lang="de">
        <lc-hero label="Farnholm Projektraum" title="Mehr Grün fürs Dach." color="primary" size="md" borderRadius="none" align="center" mediaLayout="overlap">
          <p style="margin: 0 0 24px;">Das Team und seine Kundschaft verfolgen dort Projekte, Aufgaben, Rechnungen und Supportanfragen.</p>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
            <lc-button variant="primary" size="lg">Frühzugang anfragen</lc-button>
          </div>${overlapMedia}
        </lc-hero>
      </div>`,
  }),
};

/** Since 4.1: the pair in a right-to-left page, mirrored. */
export const MediaOverlapRtl: Story = {
  name: 'Media Overlap (RTL)',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `mediaLayout="overlap"` under `dir="rtl"`. The pair is mirrored: the laptop stands at the left and the phone over its lower right corner.',
      },
    },
  },
  render: () => ({
    props: overlapProps,
    moduleMetadata: { imports: [ButtonComponent, DeviceFrameComponent, PictureComponent] },
    template: `
      <div lang="ar" dir="rtl">
        <lc-hero label="فارنهولم" title="المزيد من الخضرة على السطح" color="primary" size="md" borderRadius="none" mediaLayout="overlap">
          <p style="margin: 0 0 24px;">نخطط حدائق الأسطح والأفنية الخضراء ونبنيها ونعتني بها.</p>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
            <lc-button variant="primary" size="lg">اطلب وصولا مبكرا</lc-button>
          </div>${overlapMedia}
        </lc-hero>
      </div>`,
  }),
};

export const BandLink: StoryObj<HeroComponent & { linkLabel: string }> = {
  name: 'Band Link',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.13: one link button in the default body of a page band, for a start page with one action. `<a lcButton variant="primary" size="lg">` is a white button with dark text here (a dark button on a bright band); its fill and its focus ring hold 3:1 against the band and its label 4.5:1. The long label wraps onto two lines at 360 px and stays on one from 1024 px; the link is 44 px high on one line. A flex row with `align-items: flex-start` keeps the link as wide as its label.',
      },
    },
  },
  argTypes: {
    linkLabel: {
      control: 'text',
      description: 'Label of the link button in the band body',
      table: { defaultValue: { summary: 'Ask for your early access to the project space' } },
    },
  },
  args: {
    ...PageBand.args,
    linkLabel: 'Ask for your early access to the project space',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ButtonLinkComponent] },
    template: `
      <lc-hero [label]="label" [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius" [contentWidth]="contentWidth">
        <p style="margin: 0;">Shows you every day what matters, and why.</p>
        <div style="display: flex; align-items: flex-start; margin-top: 16px;">
          <a lcButton variant="primary" size="lg" href="#early-access">{{ linkLabel }}</a>
        </div>
        <div hero-media style="${mediaCardStyle}">
          <div style="${mediaRowStyle} width: 60%;"></div>
          <div style="${mediaRowStyle}"></div>
          <div style="${mediaRowStyle} width: 80%;"></div>
        </div>
      </lc-hero>
      <div id="early-access" style="max-width: 1024px; margin: 0 auto; padding: 32px 48px; box-sizing: border-box;">
        <p style="margin: 0;">Early access: where the link leads.</p>
      </div>`,
  }),
};

/** Since 3.36: the stage under a page header, its title an `h2`. */
export const HeadingLevel: Story = {
  name: 'Heading Level',
  args: { headingLevel: 2 },
  parameters: {
    controls: { include: ['headingLevel'] },
    docs: {
      description: {
        story:
          'Since 3.36: `[headingLevel]="2"`. The page title „Übersicht“ is the `h1` of the `lc-page-header`; the stage\'s title „522.530,00 €“ is an `h2`, so the page has exactly one `h1`. Only the element changes: size, weight, line height and spacing are those of the `h1` title at every level, `size`, `variant` and breakpoint. Default 1 (an `h1`, as before).',
      },
    },
  },
  render: (args) => ({
    props: { headingLevel: args.headingLevel },
    moduleMetadata: { imports: [PageHeaderComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-page-header title="Übersicht" subtitle="Oktober 2026 · Fassung 1" />
        <lc-hero label="Gesamtkosten Ist" title="522.530,00 €" color="primary" size="sm" [headingLevel]="headingLevel">
          <p style="margin: 0;">Plan 600.000,00 € · 87 % verbraucht</p>
        </lc-hero>
      </div>`,
  }),
};

/**
 * Since 3.36: „Freigeben“ replaces the stage's state and disappears; the page
 * then moves focus to the stage's title.
 */
@Component({
  selector: 'lc-hero-focus-title-demo',
  standalone: true,
  imports: [HeroComponent, ButtonComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de">
      <lc-hero
        [label]="released() ? 'Projektstand Oktober 2026 · Fassung 1 freigegeben' : 'Projektstand Oktober 2026 · Entwurf'"
        title="522.530,00 €"
        [color]="color()"
        size="sm"
        [headingLevel]="2"
      >
        <p style="margin: 0;">{{ released() ? 'Freigegeben am 07.11.2026 von Nora Castellan.' : 'Der Entwurf wartet auf die Freigabe.' }}</p>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px;">
          @if (!released()) {
            <lc-button variant="primary" size="lg" (clicked)="release()">Freigeben</lc-button>
          }
          <lc-button variant="outline" size="lg">
            <lc-icon slot="icon-before" name="info-circle" size="sm" [decorative]="true" />
            Herkunft
          </lc-button>
        </div>
      </lc-hero>
    </div>
  `,
})
class HeroFocusTitleDemoComponent {
  /** Passed to the hero's `color`. */
  readonly color = input<HeroColor>('primary');
  private readonly injector = inject(Injector);
  private readonly hero = viewChild.required(HeroComponent);
  protected readonly released = signal(false);

  protected release(): void {
    this.released.set(true);
    // After the render: the button that was used is gone, focus goes to the title.
    afterNextRender(() => this.hero().focusTitle(), { injector: this.injector });
  }
}

const FOCUS_TITLE_SNIPPET = `import { ChangeDetectionStrategy, Component, Injector, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { HeroComponent } from '@lifecorner/angular-ui-kit/hero';

@Component({
  selector: 'app-month-stage',
  imports: [HeroComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <lc-hero [label]="label()" title="522.530,00 €" [headingLevel]="2">
      @if (!released()) {
        <lc-button variant="primary" size="lg" (clicked)="release()">Freigeben</lc-button>
      }
      <lc-button variant="outline" size="lg">Herkunft</lc-button>
    </lc-hero>
  \`,
})
export class MonthStageComponent {
  private readonly injector = inject(Injector);
  private readonly hero = viewChild.required(HeroComponent);
  protected readonly released = signal(false);
  protected readonly label = computed(() =>
    this.released() ? 'Projektstand Oktober 2026 · Fassung 1 freigegeben' : 'Projektstand Oktober 2026 · Entwurf',
  );

  protected release(): void {
    this.released.set(true);
    afterNextRender(() => this.hero().focusTitle(), { injector: this.injector });
  }
}`;

export const FocusTitle: StoryObj<HeroComponent> = {
  name: 'Focus Title',
  args: { color: 'primary' },
  parameters: {
    controls: { include: ['color'] },
    docs: {
      description: {
        story:
          'Since 3.36: „Freigeben“ releases the draft; the stage shows the new state and the button is gone. The page calls `afterNextRender(() => this.hero().focusTitle(), { injector })`: the title gets `tabindex="-1"` (it stays out of the Tab order) and the focus, so it doesn\'t fall back to the page (WCAG 2.4.3). With a `label`, the title is named „label title“ (`aria-labelledby`), so a screen reader reads „Projektstand Oktober 2026 · Fassung 1 freigegeben 522.530,00 €“. The ring is white (at least 7.73:1 on every `color`), shown after a keyboard action. Without the call nothing changes. In the story view „Freigeben“ is pressed with Enter on load.',
      },
      source: { code: FOCUS_TITLE_SNIPPET, language: 'typescript' },
    },
  },
  render: (args) => ({
    props: { color: args.color },
    moduleMetadata: { imports: [HeroFocusTitleDemoComponent] },
    template: `<lc-hero-focus-title-demo [color]="color" />`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    const button = canvasElement.querySelector<HTMLButtonElement>('lc-hero-focus-title-demo lc-button button');
    button?.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(canvasElement.ownerDocument.activeElement?.classList.contains('hero__title')).toBe(true));
  },
};

/** A band of the stories: a colour, or a project accent (`accent`, since 4.0) on the primary band. */
interface StoryBand {
  key: string;
  color: HeroColor;
  accent: number;
}

const bandOf = (key: string, color: HeroColor, accent = 0): StoryBand => ({ key, color, accent });
const ACCENT_BANDS: StoryBand[] = [1, 2, 3, 4, 5, 6].map((n) => bandOf(`accent-${n}`, 'primary', n));
const STAGE_BANDS: StoryBand[] = [
  bandOf('primary', 'primary'),
  bandOf('neutral', 'neutral'),
  bandOf('success', 'success'),
  bandOf('info', 'info'),
  bandOf('warning', 'warning'),
  ...ACCENT_BANDS,
];

/** Since 4.1: the highlighted part of the title on every band, on the light grounds and on a slim band with the grid. */
export const TitleHighlightOnEveryBand: Story = {
  name: 'Title Highlight on Every Band',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `titleHighlight` on every colour and accent, then on the light variant. Each kind of ground has a formula of its own: a pale tint of the hue on a dark band, a dark shade on a bright one (`warning`, the accents 2 and 4) and a strong one on a light hero. It has at least 4.5:1 on every colour of the hero, light and dark, also with a brand colour of your own (checked centrally for 15 of them); on the thin lines of `showGrid` at least 3:1, because the title is large text there. The last band is a slim hero with `showGrid`: below 640 px its title is 18 px, no large text, so the band draws no lines there.',
      },
    },
  },
  render: () => ({
    props: {
      bands: [...STAGE_BANDS, bandOf('aurora', 'aurora')],
      light: [bandOf('light primary', 'primary'), bandOf('light neutral', 'neutral'), bandOf('light success', 'success'), bandOf('light info', 'info'), bandOf('light warning', 'warning'), bandOf('light aurora', 'aurora')],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        @for (band of bands; track band.key) {
          <lc-hero [label]="band.key" title="More green for the roof." titleHighlight="for the roof." [color]="band.color" [accent]="band.accent" size="sm" [headingLevel]="2" />
        }
        @for (band of light; track band.key) {
          <lc-hero [label]="band.key" title="More green for the roof." titleHighlight="for the roof." [color]="band.color" variant="light" size="sm" [headingLevel]="2" />
        }
        <lc-hero label="slim aurora with showGrid" title="More green for the roof." titleHighlight="for the roof." color="aurora" variant="slim" showGrid [headingLevel]="2" />
      </div>`,
  }),
};

/** Since 3.36: the main and the quieter action on every band. */
export const StageActions: Story = {
  name: 'Stage Actions',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.36: the main action „Freigeben“ (`variant="primary"`) and the quieter „Herkunft“ (`variant="outline"`) side by side on all eleven bands (the five colours and the six accents), `size="lg"`: both in one row at the same height, the outline one quieter. The primary is white on a dark band and dark on a bright one; the text keeps its contrast on every band (checked centrally).',
      },
    },
  },
  render: () => ({
    props: { bands: STAGE_BANDS },
    moduleMetadata: { imports: [ButtonComponent, IconComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        @for (band of bands; track band.key) {
          <lc-hero [label]="'Projektstand · ' + band.key" title="522.530,00 €" [color]="band.color" [accent]="band.accent" size="sm" [headingLevel]="2">
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
              <lc-button variant="primary" size="lg">Freigeben</lc-button>
              <lc-button variant="outline" size="lg">
                <lc-icon slot="icon-before" name="info-circle" size="sm" [decorative]="true" />
                Herkunft
              </lc-button>
            </div>
          </lc-hero>
        }
        <lc-hero label="Größen" title="sm · md · lg" color="warning" size="sm" [headingLevel]="2">
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
              <lc-button variant="primary" size="sm">Freigeben</lc-button>
              <lc-button variant="outline" size="sm">Herkunft</lc-button>
            </div>
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
              <lc-button variant="primary" size="md">Freigeben</lc-button>
              <lc-button variant="outline" size="md">Herkunft</lc-button>
            </div>
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
              <lc-button variant="primary" size="lg">Freigeben</lc-button>
              <lc-button variant="outline" size="lg">Herkunft</lc-button>
            </div>
          </div>
        </lc-hero>
      </div>`,
  }),
};

/** Since 3.56: the text link beside the main action on every band. */
export const TextLinkOnEveryBand: Story = {
  name: 'Text Link on Every Band',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.56: the main action „Frühzugang anfragen“ (`variant="primary"`) and the text link „So funktioniert’s →“ (`variant="link"`, `size="lg"`) on the eleven bands and the aurora, `variant="slim"`. The text link has no fill and no border and reads the band’s ink; hover and active add a tint and an underline. The same in both themes.',
      },
    },
  },
  render: () => ({
    props: { bands: [...STAGE_BANDS, bandOf('aurora', 'aurora')], names: BAND_NAMES_DE },
    moduleMetadata: { imports: [ButtonLinkComponent, IconComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        @for (band of bands; track band.key) {
          <lc-hero [label]="names[band.key]" title="Mehr Grün fürs Dach." [color]="band.color" [accent]="band.accent" variant="slim" size="sm" [headingLevel]="2">
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
              <a lcButton variant="primary" size="lg" [href]="'#fruehzugang-' + band.key">Frühzugang anfragen</a>
              <a lcButton variant="ghost" size="lg" [href]="'#so-gehts-' + band.key">
                So funktioniert's
                <lc-icon slot="icon-after" name="arrow-right" size="sm" [decorative]="true" />
              </a>
            </div>
          </lc-hero>
        }
      </div>`,
  }),
};

/** German names of the bands for story labels (since 3.45, no token names). */
const BAND_NAMES_DE: Record<string, string> = {
  primary: 'Petrol',
  neutral: 'Neutral',
  success: 'Erfolg',
  info: 'Info',
  warning: 'Warnung',
  aurora: 'Aurora',
  'accent-1': 'Akzent 1',
  'accent-2': 'Akzent 2',
  'accent-3': 'Akzent 3',
  'accent-4': 'Akzent 4',
  'accent-5': 'Akzent 5',
  'accent-6': 'Akzent 6',
};

const BADGE_TONES: [BadgeTone, string][] = [
  ['neutral', 'Neutral'],
  ['primary', 'Primär'],
  ['success', 'Erfolg'],
  ['warning', 'Warnung'],
  ['danger', 'Fehler'],
  ['info', 'Info'],
  ['pending', 'Ausstehend'],
];

/** Since 3.37: badges in the default slot at full opacity, on every band. */
export const BadgesInTheBody: Story = {
  name: 'Badges in the Body',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.37 (WCAG 1.4.3): the seal of the month, `lc-badge` `rounded` „Entwurf“ (`warning`) and „Freigegeben“ (`success`), in the default slot of all eleven bands and one light variant, with the seven tones at `sm` below. The slot has no `opacity` (before 3.37 it was 0.85 on the whole slot), so the badges keep their opaque fills and its text the full strength of the band\'s text colour. A badge takes the colours of the band, the same in both themes: a quiet ground mixed from the band and the tone, with text at least 4.5:1 on it.',
      },
    },
  },
  render: () => ({
    props: { bands: STAGE_BANDS, variants: BADGE_TONES, names: BAND_NAMES_DE },
    moduleMetadata: { imports: [BadgeComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        @for (band of bands; track band.key) {
          <lc-hero [label]="'Projektstand · ' + names[band.key]" title="522.530,00 €" [color]="band.color" [accent]="band.accent" size="sm" [headingLevel]="2">
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
              <span>September 2026</span>
              <lc-badge tone="warning" [rounded]="true">Entwurf</lc-badge>
              <lc-badge tone="success" [rounded]="true">Freigegeben</lc-badge>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px;">
              @for (v of variants; track v[0]) {
                <lc-badge size="sm" [tone]="v[0]">{{ v[1] }}</lc-badge>
              }
            </div>
          </lc-hero>
        }
        <lc-hero label="Projektstand · Petrol hell" title="522.530,00 €" color="primary" variant="light" size="sm" [headingLevel]="2">
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
            <span>September 2026</span>
            <lc-badge tone="warning" [rounded]="true">Entwurf</lc-badge>
            <lc-badge tone="success" [rounded]="true">Freigegeben</lc-badge>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px;">
            @for (v of variants; track v[0]) {
              <lc-badge size="sm" [tone]="v[0]">{{ v[1] }}</lc-badge>
            }
          </div>
        </lc-hero>
      </div>`,
  }),
};

const distributionItems = [
  { term: 'Bewässerung', value: '214.300,00 €' },
  { term: 'Gartenpflege', value: '175.730,00 €' },
  { term: 'Dachbegrünung', value: '98.410,00 €' },
  { term: 'Innenhöfe', value: '61.230,00 €' },
  { term: 'Beleuchtung', value: '24.500,00 €' },
  { term: 'Fuhrpark', value: '12.870,00 €' },
  { term: 'Planung', value: '9.400,00 €' },
  { term: 'Ohne Service', value: '132.500,00 €' },
];

/** Since 3.37: the hero fills its grid row beside a taller card. */
export const Fill: Story = {
  name: 'Fill',
  args: {
    fill: true,
    size: 'sm',
    color: 'primary',
    variant: 'default',
  },
  parameters: {
    controls: { include: ['fill', 'size', 'color', 'variant'] },
    docs: {
      description: {
        story:
          'Since 3.37: `fill` makes the hero take the height its container gives it. In a two-column grid (stretching its items) beside a taller `lc-card` with eight rows, the band ends exactly at the row\'s bottom edge, at every size, colour and variant; the label, title and body stay at the top and the `[hero-footer]` sits at the bottom. Without `fill` (switch it off) the hero is as tall as its content, as before. Content taller than the row makes the row grow.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, items: distributionItems },
    moduleMetadata: { imports: [CardComponent, DescriptionListComponent] },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; align-items: stretch;">
        <lc-hero label="Oktober 2026" title="Übersicht" [fill]="fill" [size]="size" [color]="color" [variant]="variant" [headingLevel]="2">
          <p style="margin: 0;">Ist-Kosten aller Services</p>
          <div hero-footer>
            <div style="${footerStatStyle}">
              <span style="${statLabelStyle}">IST</span>
              <span style="${statValueStyle}">729.940 €</span>
            </div>
            <div style="${footerStatStyle}">
              <span style="${statLabelStyle}">PLAN</span>
              <span style="${statValueStyle}">810.000 €</span>
            </div>
          </div>
        </lc-hero>
        <lc-card title="Verteilung" variant="outlined" [headingLevel]="2">
          <lc-description-list [items]="items" />
        </lc-card>
      </div>`,
  }),
};

// ---------------------------------------------------------------------------
// Since 3.55: aurora, grid and the curved edge
// ---------------------------------------------------------------------------

/** Every input the aurora stories bind (all bound, so a missing arg never reaches an input as `undefined`). */
const auroraArgs = {
  label: 'Farnholm',
  title: 'Everything that keeps your projects running.',
  color: 'aurora' as HeroColor,
  size: 'lg' as const,
  borderRadius: 'none' as const,
  variant: 'default' as const,
  contentWidth: 'lg' as const,
  headingLevel: 1 as const,
  showGrid: false,
  edge: 'straight' as HeroEdge,
};

const auroraBinding =
  '[label]="label" [title]="title" [color]="color" [size]="size" [borderRadius]="borderRadius" [variant]="variant" [contentWidth]="contentWidth" [headingLevel]="headingLevel" [showGrid]="showGrid" [edge]="edge"';

const auroraBody = `
  <p style="margin: 0;">Shows you every day what matters, and why. <a href="#how-it-works" style="text-decoration: underline;">How it works</a></p>
  <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px;">
    <lc-chip variant="quiet" size="sm">Private by design</lc-chip>
    <lc-chip variant="emphasis" size="sm">Made in Germany</lc-chip>
  </div>`;

/** Since 3.55: the aurora band of a start page. */
export const Aurora: Story = {
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.55: `color="aurora"`, two glows of the band colour over a band from the brand colour to a darker shade. The band is dark in both themes, so light and dark look the same, and the text on it reads the band’s roles (checked centrally). Pure CSS, no image file. Here `size="lg"`, `borderRadius="none"`, `contentWidth="lg"` and an `h1`, as on a start page.',
      },
    },
  },
  args: { ...auroraArgs },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ChipComponent] },
    template: `<lc-hero ${auroraBinding}>${auroraBody}</lc-hero>`,
  }),
};

/** Since 3.55: the 56 px line grid on the aurora band. */
export const AuroraGrid: Story = {
  name: 'Aurora Grid',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.55: `showGrid` draws 1 px lines every 56 px, centred, on the band’s `::before`: behind the content, no node in the accessibility tree, never a pointer target. A mask shows it at the top-end glow and fades it out towards the text. It stays 56 px at any text size (decoration). Forced colours: no grid, a flat band.',
      },
    },
  },
  args: { ...auroraArgs, showGrid: true },
  render: Aurora.render,
};

/** Since 3.55: a band further down a landing page, with a figure. */
export const AuroraBand: Story = {
  name: 'Aurora Band',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.55: a band further down the page: `size="md"`, `borderRadius="lg"`, `contentWidth="lg"` and an `h2`, with chips and a decorative figure (an image with `alt=""`) at 168 px in the media slot.',
      },
    },
  },
  args: {
    ...auroraArgs,
    label: 'Our vision',
    title: 'A calm place for everything your projects need.',
    size: 'md',
    borderRadius: 'lg',
    headingLevel: 2,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ChipComponent] },
    template: `
      <div style="padding: 16px;">
        <lc-hero ${auroraBinding}>
          ${auroraBody}
          <div hero-media style="display: flex; justify-content: center;">
            <img src="/sample/figure-on-dark.svg" alt="" width="168" height="168" />
          </div>
        </lc-hero>
      </div>`,
  }),
};

/** Since 3.55: the slim banner on the aurora band, with the grid. */
export const AuroraSlim: Story = {
  name: 'Aurora Slim',
  parameters: {
    docs: {
      description: {
        story: 'Since 3.55: `variant="slim"` with `borderRadius="lg"` and the grid: the compact banner keeps the aurora and its 56 px grid.',
      },
    },
  },
  args: {
    ...auroraArgs,
    label: 'Early access',
    title: 'Early access is open.',
    size: 'md',
    borderRadius: 'lg',
    variant: 'slim',
    contentWidth: 'full',
    headingLevel: 2,
    showGrid: true,
  },
  render: Aurora.render,
};

/** Since 3.55: the pastel aurora of the light variant. */
export const AuroraLight: Story = {
  name: 'Aurora Light',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.55: `variant="light"` turns the aurora pastel, tinted from the band colour, so the variant’s dark ink stays readable on it. `showGrid` is set here and ignored: the light variant draws no grid.',
      },
    },
  },
  args: {
    ...auroraArgs,
    label: 'Farnholm',
    size: 'md',
    borderRadius: 'lg',
    variant: 'light',
    contentWidth: 'full',
    headingLevel: 2,
    showGrid: true,
  },
  render: Aurora.render,
};

/** Since 3.55: the curved bottom edge of a start page's hero (DE). */
export const CurvedEdge: Story = {
  name: 'Curved Edge',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.55: `edge="curve"`. The page below rises into the band as a wide arc in `--lc-hero-edge-color` (default `var(--lc-sheet)`, so it follows the theme). The arc is the bottom padding less 8 px deep (here `lg`: 32 / 40 / 56 px at 360 / 640 / 1024 px) and meets both bottom corners, so the hero keeps its height and the footer its padding; switch `edge` to compare. CSS only (a pseudo-element), right in prerendered HTML. Forced colours: a flat edge.',
      },
    },
  },
  args: {
    ...auroraArgs,
    label: 'Farnholm',
    title: 'Alles, was eure Projekte am Laufen hält.',
    showGrid: true,
    edge: 'curve',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ButtonComponent] },
    template: `
      <div lang="de">
        <lc-hero ${auroraBinding}>
          <p style="margin: 0;">Du siehst, was wichtig ist. Aufgaben, Fristen und Kosten an einem Ort, mit Plan.</p>
          <div hero-footer>
            <div style="display: flex; flex-wrap: wrap; gap: 12px;">
              <lc-button variant="primary" size="lg">Frühzugang anfragen</lc-button>
              <lc-button variant="primary" size="lg">So funktioniert’s</lc-button>
            </div>
          </div>
        </lc-hero>
        <div style="max-width: 1024px; margin: 0 auto; padding: 32px 48px; box-sizing: border-box;">
          <p style="margin: 0;">Der nächste Abschnitt der Seite: seine Fläche steigt als Bogen in den Hero.</p>
        </div>
      </div>`,
  }),
};

const EDGE_BANDS: StoryBand[] = [...STAGE_BANDS, bandOf('aurora', 'aurora')];

/** Since 3.55: the curve on every colour, slim and light, and the hook before a grey section. */
export const CurvedEdgeColors: Story = {
  name: 'Curved Edge Colors',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.55: `edge="curve"` on all twelve bands (`size="sm"`: 16 / 24 / 32 px deep), on a slim and on a light band. The arc is the page colour in both themes. The last hero sits on an `lc-section background="sunken"` and sets `--lc-hero-edge-color: var(--lc-sunken)`, the section\'s fill, so the arc matches the surface it rises from.',
      },
    },
  },
  render: () => ({
    props: { bands: EDGE_BANDS },
    moduleMetadata: { imports: [SectionComponent] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        @for (band of bands; track band.key) {
          <lc-hero [title]="band.key" [color]="band.color" [accent]="band.accent" size="sm" borderRadius="none" edge="curve" [headingLevel]="2">
            <p style="margin: 0;">Curved edge</p>
          </lc-hero>
        }
        <lc-hero title="Slim" color="aurora" variant="slim" borderRadius="none" edge="curve" showGrid [headingLevel]="2">
          <p style="margin: 0;">Curved edge, slim</p>
        </lc-hero>
        <div>
          <lc-hero title="Light" color="aurora" variant="light" size="sm" borderRadius="none" edge="curve" [headingLevel]="2"
            style="--lc-hero-edge-color: var(--lc-sunken)">
            <p style="margin: 0;">Curved edge into a grey section</p>
          </lc-hero>
          <lc-section background="sunken" spacing="md">
            <p style="margin: 0; padding: 0 20px;">lc-section background="sunken"</p>
          </lc-section>
        </div>
      </div>`,
  }),
};

/**
 * Since 3.58.1: a focused primary CTA on the aurora, primary and pastel aurora
 * bands. The story view tabs to the first CTA.
 */
export const PrimaryActionFocus: Story = {
  name: 'Primary Action Focus',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.58.1: a focused `variant="primary"` button (`lc-button` and `a[lcButton]`) on an `lc-hero` band gets a ring that holds 3:1 against the band. The outline (2 px at a 2 px offset) is white on a dark band, dark on a bright one and the brand colour on `variant="light"`, the same in both themes. Forced colours: `Highlight`. Since 3.59 the ring of every other variant follows its surface: see *Focus Ring on Every Variant* and *Focus Ring on Surfaces*. In the story view the first CTA is focused with Tab on load; tab on to see the others.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [ButtonComponent, ButtonLinkComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-hero title="Alles, was eure Projekte am Laufen hält." label="Farnholm" color="aurora" size="lg" [showGrid]="true" edge="curve" borderRadius="none">
          <p style="margin: 0 0 24px;">Du siehst, was wichtig ist. Aufgaben, Fristen und Kosten an einem Ort, mit Plan.</p>
          <a lcButton variant="primary" size="lg" href="#fruehzugang">Jetzt kostenlos den Frühzugang anfragen</a>
        </lc-hero>
        <lc-hero title="Projektstand Oktober 2026" color="primary" size="md" [headingLevel]="2">
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
            <lc-button variant="primary" size="sm">Speichern</lc-button>
            <lc-button variant="primary" size="md">Speichern</lc-button>
            <lc-button variant="primary" size="lg">Freigeben</lc-button>
            <lc-button variant="primary" size="lg" [loading]="true">Wird gespeichert</lc-button>
          </div>
        </lc-hero>
        <lc-hero title="In zwei Minuten startklar" variant="light" color="aurora" size="md" [headingLevel]="2">
          <a lcButton variant="primary" size="lg" href="#los">Loslegen</a>
        </lc-hero>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await userEvent.tab();
    const cta = canvasElement.querySelector<HTMLElement>('lc-hero a.btn-primary');
    await waitFor(() => expect(canvasElement.ownerDocument.activeElement).toBe(cta));
  },
};

/** Tab to the first focusable element of the story, in the story view only (as *Primary Action Focus*). */
const tabToFirst: Story['play'] = async ({ canvasElement, viewMode }) => {
  if (viewMode !== 'story') return;
  await userEvent.tab();
  const first = canvasElement.querySelector<HTMLElement>('lc-hero .btn');
  await waitFor(() => expect(canvasElement.ownerDocument.activeElement).toBe(first));
};

const EVERY_VARIANT_ROW = `
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; --lc-button-overflow-wrap: anywhere;">
    <a lcButton variant="primary" href="#primaer">Primär</a>
    <a lcButton variant="secondary" href="#sekundaer">Sekundär</a>
    <a lcButton variant="outline" href="#kontur">Kontur</a>
    <a lcButton variant="ghost" href="#ghost">Ghost</a>
    <a lcButton tone="danger" href="#loeschen">Löschen</a>
    <a lcButton tone="warning" href="#warnung">Warnung</a>
    <a lcButton tone="info" href="#hinweis">Hinweis</a>
    <a lcButton variant="link" href="#mehr">Mehr erfahren</a>
    <a lcButton variant="primary" href="#invers">Invers</a>
    <a lcButton variant="outline" href="#invers-kontur">Invers Kontur</a>
    <a lcButton variant="ghost" href="#invers-ghost">Invers Ghost</a>
    <lc-button variant="secondary">Speichern</lc-button>
  </div>`;

export const FocusRingOnEveryVariant: Story = {
  name: 'Focus Ring on Every Variant',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.59: every button variant on an `lc-hero` band gets a focus ring in the focus role (`--lc-focus`) that holds 3:1 against the band and its fill. Outline, ghost and link take the band’s ink at rest (see *Text on the Band*). In the story view the first button is focused with Tab on load; tab on to see the others.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [ButtonComponent, ButtonLinkComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-hero title="Jede Variante auf dem Band" label="Farnholm" color="aurora" size="md" [showGrid]="true" borderRadius="none">
          <p style="margin: 0 0 24px;">Fokus mit der Tab-Taste: der Ring hält auf dem Band und auf der Füllung.</p>
          ${EVERY_VARIANT_ROW}
        </lc-hero>
        <lc-hero title="Auf einem hellen Band" variant="light" color="primary" size="md" [headingLevel]="2" borderRadius="none">
          ${EVERY_VARIANT_ROW}
        </lc-hero>
      </div>`,
  }),
  play: tabToFirst,
};

export const FocusRingOnSurfaces: Story = {
  name: 'Focus Ring on Surfaces',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.59: the ring follows the surface a button sits on. Inside `lc-card`, `lc-next-step-card` or an element with the class `lc-surface` (your own card that paints its own surface) the page\'s colours apply again, so the ring is `--lc-focus` of the page. Buttons directly on the band, also in `[hero-media]` and `[hero-footer]`, have the white ring of the band. In the story view the first button (on the `lc-surface` card in the body) is focused with Tab on load; tab on to see the others.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [ButtonComponent, ButtonLinkComponent, CardComponent, NextStepCardComponent] },
    template: `
      <div lang="de">
        <lc-hero title="Ringe folgen der Fläche" label="Farnholm" color="primary" [accent]="3" size="md" borderRadius="none">
          <div class="lc-surface" style="display: flex; flex-wrap: wrap; gap: 12px; padding: 16px; margin-bottom: 16px; border-radius: 12px; background: var(--lc-surface); color: var(--lc-ink); --lc-button-overflow-wrap: anywhere;">
            <lc-button variant="primary">Übernehmen</lc-button>
            <lc-button variant="ghost">Später</lc-button>
          </div>
          <div hero-media style="display: flex; flex-direction: column; gap: 16px; --lc-button-overflow-wrap: anywhere;">
            <div style="display: flex; flex-wrap: wrap; gap: 12px;">
              <lc-button variant="primary">Direkt auf dem Band</lc-button>
              <lc-button variant="secondary">Sekundär</lc-button>
            </div>
            <lc-card title="Projektstand">
              <div style="display: flex; flex-wrap: wrap; gap: 12px;">
                <lc-button variant="primary">Freigeben</lc-button>
                <lc-button variant="outline">Prüfen</lc-button>
              </div>
            </lc-card>
          </div>
          <div hero-footer>
            <lc-next-step-card title="Nächster Schritt" message="Lade den Pflanzplan hoch." primaryLabel="Hochladen" secondaryLabel="Später" />
          </div>
        </lc-hero>
      </div>`,
  }),
  play: tabToFirst,
};

const SETTLED_CHIPS = [
  'Projekte', 'Fristen', 'Kosten', 'Lieferscheine', 'Material', 'Termine', 'Baustellen',
  'Rechnungen', 'Pläne', 'Bepflanzung', 'Pflege', 'Kunden', 'Fotos', 'Protokolle',
];

export const SettledOnLoad: Story = {
  name: 'Settled on Load',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.59: an aurora band with 14 quiet chips, an `lc-input size="lg"`, a primary `a[lcButton]` and an inline link button. No CSS transition starts while it loads: measured 0 in Chromium and WebKit (`tools/agents/webkit-check.mjs --check=load`), as on a prerendered page. Kit styles arrive with their components, so every element is styled once. Transitions on load come from a dev server that adds component styles later (`ng serve` with component-style HMR): measure settled pages on a production build, serve with `--no-hmr`, or run e2e with `reducedMotion: \'reduce\'`. See *Foundations › Sizes & Animation › Transitions on load*. Hover, focus and press keep their transitions.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [ChipComponent, InputComponent, ButtonComponent, ButtonLinkComponent] },
    props: { chips: SETTLED_CHIPS },
    template: `
      <div lang="de">
        <lc-hero title="Alles, was eure Projekte am Laufen hält." label="Farnholm" color="aurora" size="lg" borderRadius="none">
          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 24px;">
            @for (chip of chips; track chip) {
              <lc-chip variant="quiet" size="sm">{{ chip }}</lc-chip>
            }
          </div>
          <div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; --lc-button-overflow-wrap: anywhere;">
            <lc-input size="lg" type="email" label="E-Mail-Adresse" placeholder="name@beispiel.de" style="flex: 1 1 16rem;" />
            <a lcButton variant="primary" size="lg" href="#fruehzugang">Frühzugang anfragen</a>
          </div>
          <p style="margin: 16px 0 0;"><lc-button variant="link" [inline]="true">So funktioniert's</lc-button></p>
        </lc-hero>
      </div>`,
  }),
};

const TEXT_ON_THE_BAND = `
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 0 0 16px; --lc-button-overflow-wrap: anywhere;">
    <lc-button variant="outline">Kontur</lc-button>
    <lc-button variant="outline" tone="primary">Kontur primär</lc-button>
    <lc-button variant="ghost">Ghost</lc-button>
    <lc-button variant="link">Mehr erfahren</lc-button>
    <lc-button variant="outline" [ariaPressed]="true">Kontur gedrückt</lc-button>
    <lc-button variant="ghost" [ariaPressed]="true">Ghost gedrückt</lc-button>
    <lc-button variant="ghost" [disabled]="true">Ghost deaktiviert</lc-button>
  </div>
  <p style="margin: 0 0 16px;">Ein Satz mit einem <lc-button variant="link" [inline]="true">eingebetteten Link</lc-button> auf dem Band.</p>
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); gap: 16px;">
    <lc-input type="email" label="E-Mail-Adresse" placeholder="name@beispiel.de" [required]="true" helperText="Wir schreiben dir einmal zum Start." />
    <lc-input label="Vorname" value="Jo" [maxLength]="40" [showCharacterCount]="true" error="Bitte gib deinen ganzen Vornamen ein." />
  </div>
  <div hero-footer>
    <lc-card title="Auf einer Karte">
      <div style="display: flex; flex-wrap: wrap; gap: 12px; --lc-button-overflow-wrap: anywhere;">
        <lc-button variant="outline">Prüfen</lc-button>
        <lc-button variant="ghost">Später</lc-button>
      </div>
    </lc-card>
  </div>`;

export const TextOnTheBand: Story = {
  name: 'Text on the Band',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Since 3.59: content that uses the page's text colours takes the band's ink on an `lc-hero` band, in both themes: outline, ghost and link buttons, and `lc-input` with its label, helper, error and counter. On a dark band text is white, the field is transparent with a light border, and an error keeps its own colour. On a bright band (`warning`, accents 2 and 4) and on `variant=\"light\"` text and border are dark, also on a dark page. Text reads at least 4.5:1 and a border 3:1 everywhere (checked centrally). Inside `lc-card`, `lc-next-step-card` and an element with the class `lc-surface` (here the card in `[hero-footer]`) the page's colours apply. Your `--lc-button-*` hooks still win.",
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [ButtonComponent, InputComponent, CardComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-hero title="Text auf dem Band" label="Farnholm" color="aurora" size="md" [showGrid]="true" borderRadius="none">
          ${TEXT_ON_THE_BAND}
        </lc-hero>
        <lc-hero title="Auf einem hellen Band" variant="light" color="primary" size="md" [headingLevel]="2" borderRadius="none">
          ${TEXT_ON_THE_BAND}
        </lc-hero>
      </div>`,
  }),
};

const FIELDS_ON_THE_BAND = `
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); gap: 16px; margin: 0 0 16px;">
    <lc-textarea label="Nachricht" [required]="true" helperText="Höchstens 200 Zeichen." [maxLength]="200" [showCharacterCount]="true" />
    <lc-select label="Thema" placeholder="Thema wählen" [required]="true" helperText="Wähle das passende Thema."
               [options]="[{ value: 'projekte', label: 'Projekte' }, { value: 'rechnungen', label: 'Rechnungen' }, { value: 'sonstiges', label: 'Sonstiges' }]" />
  </div>
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); gap: 16px;">
    <lc-checkbox-group legend="Was interessiert dich?" helperText="Mehrere Antworten sind möglich." [value]="['projekte']">
      <lc-checkbox value="projekte" label="Projekte" />
      <lc-checkbox value="rechnungen" label="Rechnungen" />
    </lc-checkbox-group>
    <lc-radio-group legend="Wie dürfen wir dich erreichen?" [value]="'email'">
      <lc-radio value="email" label="E-Mail" />
      <lc-radio value="telefon" label="Telefon" />
    </lc-radio-group>
    <lc-checkbox label="Ich stimme der Datenschutzerklärung zu" [required]="true" error="Bitte stimme zu, um fortzufahren." />
  </div>
  <div hero-footer>
    <lc-card title="Auf einer Karte">
      <lc-checkbox label="Newsletter abonnieren" [checked]="true" />
    </lc-card>
  </div>`;

export const FieldsOnTheBand: Story = {
  name: 'Fields on the Band',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Since 3.59: `lc-textarea`, `lc-select`, `lc-checkbox`, `lc-radio`, `lc-checkbox-group` and `lc-radio-group` on an `lc-hero` band, in both themes, as `lc-input` (*Text on the Band*). Labels, legends, help, errors, the counter and the required `*` take the band's colours (at least 4.5:1), the fields and boxes a border of at least 3:1. A checked box or radio looks like the band's main button: white on a dark band, dark on a bright one. Inside `lc-card`, `lc-next-step-card` and an element with the class `lc-surface` (here the card in `[hero-footer]`) the page's colours apply. The `lc-select` panel opens outside the hero and looks like every panel of the page.",
      },
    },
  },
  render: () => ({
    moduleMetadata: {
      imports: [CardComponent, TextareaComponent, SelectComponent, CheckboxComponent, CheckboxGroupComponent, RadioComponent, RadioGroupComponent],
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-hero title="Felder auf dem Band" label="Farnholm" color="aurora" size="md" [showGrid]="true" borderRadius="none">
          ${FIELDS_ON_THE_BAND}
        </lc-hero>
        <lc-hero title="Auf einem hellen Band" variant="light" color="primary" size="md" [headingLevel]="2" borderRadius="none">
          ${FIELDS_ON_THE_BAND}
        </lc-hero>
      </div>`,
  }),
};

const CONTROLS_ON_THE_BAND = `
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); gap: 16px; margin: 0 0 16px;">
    <div style="display: flex; flex-direction: column; gap: 8px;">
      <lc-switch label="Benachrichtigungen per E-Mail" />
      <lc-switch label="Wochenbericht" [checked]="true" />
      <lc-switch label="Erinnerungen" helperText="Einen Tag vor jeder Frist." [checked]="true" />
    </div>
    <lc-datepicker label="Stichtag" placeholder="Datum wählen" helperText="TT.MM.JJJJ" locale="de-DE" />
    <lc-combobox label="Kategorie" placeholder="Kategorie suchen" [required]="true" helperText="Tippe, um zu filtern."
                 [options]="[{ value: 'planung', label: 'Planung' }, { value: 'innenhoefe', label: 'Innenhöfe' }, { value: 'pflege', label: 'Pflege' }]" />
    <lc-number-input label="Monatliches Budget" helperText="In Euro, ohne Cent." suffix="€" [min]="0" [step]="50" />
    <lc-search-input placeholder="Buchungen durchsuchen" ariaLabel="Buchungen durchsuchen" />
    <lc-select label="Projekt" placeholder="Projekt wählen" helperText="Das Projekt für die Auswertung."
               [options]="[{ value: 'ostkai', label: 'Innenhof Ostkai' }, { value: 'rotkessel', label: 'Terrasse Rotkessel' }]" />
  </div>
  <div hero-footer>
    <lc-card title="Auf einer Karte">
      <lc-switch label="Newsletter abonnieren" [checked]="true" />
    </lc-card>
  </div>`;

export const ControlsOnTheBand: Story = {
  name: 'Controls on the Band',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Since 3.60: `lc-switch`, `lc-datepicker`, `lc-combobox`, `lc-number-input`, `lc-search-input` and the `lc-select` panel on an `lc-hero` band, as the 3.59 fields (*Fields on the Band*). Labels, help, errors, the combobox `*`, the switch's track and the focus rings take the band's colours. The select, combobox and datepicker panels open outside the hero and look like every panel of the page, light or dark. Inside `lc-card`, `lc-next-step-card` and an element with the class `lc-surface` (the card in `[hero-footer]`) the page's colours apply.",
      },
    },
  },
  render: () => ({
    moduleMetadata: {
      imports: [CardComponent, SwitchComponent, DatepickerComponent, ComboboxComponent, NumberInputComponent, SearchInputComponent, SelectComponent],
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-hero title="Steuerelemente auf dem Band" label="Farnholm" color="aurora" size="md" [showGrid]="true" borderRadius="none">
          ${CONTROLS_ON_THE_BAND}
        </lc-hero>
        <lc-hero title="Auf einem hellen Band" variant="light" color="primary" size="md" [headingLevel]="2" borderRadius="none">
          ${CONTROLS_ON_THE_BAND}
        </lc-hero>
      </div>`,
  }),
};
