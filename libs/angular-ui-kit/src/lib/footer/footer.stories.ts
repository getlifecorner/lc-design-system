import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { FooterComponent, type FooterSection } from './footer.component';
import { ButtonLinkComponent } from '../button/button-link.component';
import { ContainerComponent } from '../container/container.component';
import { HeaderComponent } from '../header/header.component';

/** The sample company's lockup (served for the stories only), for `logo="full"` and an expanded sidenav. */
const SAMPLE_LOGO = 'logoSrc="/sample/logo.svg" logoDarkSrc="/sample/logo-dark.svg" logoSrcWidth="485" logoSrcHeight="100"';

const meta: Meta<FooterComponent> = {
  title: 'Layout/Footer',
  component: FooterComponent,
  argTypes: {
    showBorder: { control: 'boolean', description: 'Whether to show a top border', table: { defaultValue: { summary: 'true' } } },
    compact: {
      control: 'boolean',
      description: 'Compact layout (single row): drops the sections and centres the bottom line. Does not apply to `layout="row"`',
      table: { defaultValue: { summary: 'false' } },
    },
    contentWidth: {
      control: 'inline-radio',
      options: ['full', 'lg', 'xl'],
      description:
        'Since 4.0: the width of the content. `lg` and `xl` put it on the column of `lc-container` with the same size (1024 or 1280 px); the ground stays as wide as the window. `lc-header` and `lc-hero` have the same input',
      table: { defaultValue: { summary: 'full' } },
    },
    layout: {
      control: 'inline-radio',
      options: ['columns', 'row'],
      description:
        "How the links are laid out. `'columns'`: a column per section with its title. `'row'`: the links of all sections in one wrapping row without titles; the copyright at the end of the row from 768 px, below the links on narrower screens",
      table: { defaultValue: { summary: "'columns'" } },
    },
    variant: { control: 'select', options: ['default', 'primary', 'dark', 'neutral'], description: "Colour of the footer: `default`, `primary` (the brand band), `dark` (a dark ground) or `neutral` (the sunken ground). `--lc-footer-bg` (since 4.1) gives each of them a ground of your own; the text keeps the variant's colour", table: { defaultValue: { summary: 'default' } } },
    headingLevel: {
      control: 'select',
      options: [2, 3, 4, 5, 6],
      description: 'Heading level of the section titles — continue the page outline',
      table: { defaultValue: { summary: '4' } },
    },
    navAriaLabel: { description: 'Accessible name of the `<nav>` around the sections', table: { defaultValue: { summary: 'Footer' } } },
    externalLinkHint: {
      description: 'Visually hidden text read after the label of an `external` link',
      table: { defaultValue: { summary: '(opens in a new tab)' } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Footer component for the foot of a website: link groups in sections, a copyright line, or one row of links.

Use for the link sections and copyright line at the end of a website; the phone navigation of an app is lc-bottom-nav.

**Key Features:**
- Multi-section navigation with link groups inside a labelled \`<nav>\` (\`navAriaLabel\`, default \`Footer\`)
- Section titles at a configurable heading level (\`headingLevel\`, \`2–6\`, default \`4\`) — the level changes the outline, not the look
- Copyright text display (plus a default slot for extra content in the bottom row)
- Compact single-row layout option (drops the sections)
- Row layout (\`layout="row"\`): the links of all sections in one wrapping row with the copyright, no titles (a legal footer)
- Color variants (\`default\`, \`primary\`, \`dark\`, \`neutral\`)
- Optional top border
- One side edge with \`lc-header\` and \`lc-container\` (since 4.1): the first link stands under the logo at every width;
  \`--lc-content-padding-inline\` on an ancestor moves all of them
- CSS hook \`--lc-footer-bg\` (since 4.1), on the footer or any ancestor: a ground of your own in every variant,
  a colour or a gradient. The text keeps the variant's colour, so take \`primary\` or \`dark\` on a dark ground,
  and \`default\` or \`neutral\` on a light ground that follows the theme

**Links** (\`FooterLink\`: \`{ label, href, external?, current?, rel? }\`)
- On phones (up to 640 px) every link is at least 44 px high (\`--lc-touch\`).
- Ink is \`--lc-ink-2\`: 7.29:1 on the page (8.77:1 in dark). Hover and the current page add an underline,
  so no state is marked by color alone.
- \`current: true\` → \`aria-current="page"\`, primary ink and an underline.
- \`external: true\` opens a new tab; screen readers hear \`externalLinkHint\` after the
  label (default "(opens in a new tab)") and \`rel\` defaults to \`noopener noreferrer\`.
- \`rel\` sets the attribute explicitly, e.g. \`me\` for your own social profiles (plain
  links named after the platform — the footer has no icon links).
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<FooterComponent>;

const sampleSections = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '/features' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Changelog', href: '/changelog' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', href: '/about' },
      { label: 'Careers', href: '/careers' },
      { label: 'Blog', href: '/blog' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'API reference', href: '/api', external: true },
      { label: 'GitHub', href: 'https://github.com', external: true },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy', href: '/privacy' },
      { label: 'Imprint', href: '/imprint' },
      { label: 'Terms', href: '/terms' },
    ],
  },
];

export const Default: Story = {
  args: {
    showBorder: true,
    compact: false,
    variant: 'default',
  },
  render: (args) => ({
    props: {
      ...args,
      sections: sampleSections,
      copyright: '© 2026 Farnholm. All rights reserved.',
    },
    template: `<lc-footer [sections]="sections" [copyright]="copyright" [showBorder]="showBorder" [compact]="compact" [variant]="variant" />`,
  }),
};

export const Compact: Story = {
  args: {
    compact: true,
    variant: 'default',
  },
  render: (args) => ({
    props: {
      ...args,
      copyright: '© 2026 Farnholm. All rights reserved.',
    },
    template: `<lc-footer [copyright]="copyright" [compact]="compact" [variant]="variant" />`,
  }),
};

export const NoBorder: Story = {
  args: {
    showBorder: false,
    variant: 'default',
  },
  render: (args) => ({
    props: {
      ...args,
      sections: sampleSections.slice(0, 2),
      copyright: '© 2026 Farnholm',
    },
    template: `<lc-footer [sections]="sections" [copyright]="copyright" [showBorder]="showBorder" [variant]="variant" />`,
  }),
};

export const CopyrightOnly: Story = {
  args: {
    compact: true,
    variant: 'default',
  },
  render: (args) => ({
    props: {
      ...args,
      copyright: '© 2026 Farnholm',
    },
    template: `<lc-footer [copyright]="copyright" [compact]="compact" [variant]="variant" />`,
  }),
};

export const Primary: Story = {
  args: {
    variant: 'primary',
  },
  render: (args) => ({
    props: {
      ...args,
      sections: sampleSections,
      copyright: '© 2026 Farnholm. All rights reserved.',
    },
    template: `<lc-footer [sections]="sections" [copyright]="copyright" [variant]="variant" />`,
  }),
};

export const Dark: Story = {
  args: {
    variant: 'dark',
  },
  render: (args) => ({
    props: {
      ...args,
      sections: sampleSections,
      copyright: '© 2026 Farnholm. All rights reserved.',
    },
    template: `<lc-footer [sections]="sections" [copyright]="copyright" [variant]="variant" />`,
  }),
};

export const Neutral: Story = {
  args: {
    variant: 'neutral',
  },
  render: (args) => ({
    props: {
      ...args,
      sections: sampleSections.slice(0, 3),
      copyright: '© 2026 Farnholm',
    },
    template: `<lc-footer [sections]="sections" [copyright]="copyright" [variant]="variant" />`,
  }),
};

export const PublicSite: Story = {
  name: 'Public Site (heading level, current page, rel)',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Footer of a public site whose pages use `h1` + `h2`: section titles as `h2`, a German nav label, the current page marked, `rel="me"` on the profile link and an external link with a translated hint.',
      },
    },
  },
  render: () => ({
    props: {
      sections: [
        {
          title: 'Seiten',
          links: [
            { label: 'Sicherheit', href: '#sicherheit', current: true },
            { label: 'So bauen wir', href: '#so-bauen-wir' },
            { label: 'Roadmap', href: '#roadmap' },
            { label: 'Neuigkeiten', href: '#neuigkeiten' },
          ],
        },
        {
          title: 'Rechtliches',
          links: [
            { label: 'Impressum', href: '#impressum' },
            { label: 'Datenschutz', href: '#datenschutz' },
          ],
        },
        {
          title: 'Mitverfolgen',
          links: [
            { label: 'LinkedIn', href: '#linkedin', rel: 'me' },
            { label: 'GitHub', href: '#github', external: true },
          ],
        },
      ],
    },
    template: `
      <lc-footer
        [sections]="sections"
        [headingLevel]="2"
        navAriaLabel="Fußzeile"
        externalLinkHint="(öffnet in neuem Tab)"
        copyright="© 2026 Produkt · Keine Cookies, kein Tracking"
      />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation', { name: 'Fußzeile' });
    await expect(within(nav).getAllByRole('heading', { level: 2 }).length).toBe(3);
    await expect(within(nav).getByRole('link', { name: 'Sicherheit' }).getAttribute('aria-current')).toBe('page');
    await expect(within(nav).getByRole('link', { name: 'GitHub (öffnet in neuem Tab)' })).toBeTruthy();
  },
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';
type LargeTextStory = StoryObj<FooterComponent & { textSize: StoryTextSize }>;

const textSizeArgType = {
  control: 'inline-radio',
  options: ['200%', '100%'],
  description:
    "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
  table: { defaultValue: { summary: "'200%'" } },
} as const;

/** One language block: a shell footer with two `link`/`lg` links and the copyright. */
const shellFooter = (lang = 'en', privacy = '', legal = '') => `
  <lc-footer lang="${lang}" variant="default" [compact]="true" [showBorder]="false" copyright="© 2026 Farnholm">
    <a lcButton variant="link" size="lg" href="#privacy">${privacy}</a>
    <a lcButton variant="link" size="lg" href="#legal">${legal}</a>
  </lc-footer>`;

/**
 * Since 3.11: a shell footer on a phone at 200 % text. The root text
 * size is raised in the canvas only (`#storybook-root`), so the docs page keeps
 * 100 %.
 */
export const LinksLargeText: LargeTextStory = {
  name: 'Links at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  decorators: [moduleMetadata({ imports: [ButtonLinkComponent] })],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.11: an app shell\'s footer (`compact`, no border) with two `a[lcButton]` links (`link`, `lg`) and the copyright, with the root text at 200 %. The bottom row sets `--lc-button-overflow-wrap: anywhere`, so "Datenschutz" (with its padding wider than the 224 px line at 320 px) breaks inside the word and stays inside the footer, on two lines. Links that fit render as before. At 100 % (`textSize`) nothing changes. German, then English. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 0; display: flex; flex-direction: column; gap: 32px;">
        ${shellFooter('de', 'Datenschutz', 'Farnholm')}
        ${shellFooter('en', 'Privacy policy', 'Farnholm')}
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

/** Four sections in German; "Unter­nehmen" carries a soft hyphen (U+00AD), where it may break. */
const sectionsDe: FooterSection[] = [
  {
    title: 'Produkt',
    links: [
      { label: 'Funktionen', href: '#funktionen' },
      { label: 'Preise', href: '#preise' },
      { label: 'Changelog', href: '#changelog' },
    ],
  },
  {
    title: 'Unter­nehmen',
    links: [
      { label: 'Über uns', href: '#ueber-uns' },
      { label: 'Karriere', href: '#karriere' },
      { label: 'Blog', href: '#blog' },
    ],
  },
  {
    title: 'Ressourcen',
    links: [
      { label: 'Dokumentation', href: '#dokumentation' },
      { label: 'API-Referenz', href: '#api', external: true },
      { label: 'GitHub', href: '#github', external: true },
    ],
  },
  {
    title: 'Rechtliches',
    links: [
      { label: 'Datenschutzerklärung', href: '#datenschutz' },
      { label: 'Impressum', href: '#impressum' },
      { label: 'Barrierefreiheit', href: '#barrierefreiheit' },
    ],
  },
];

/** The same four sections in English. */
const sectionsEn: FooterSection[] = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Changelog', href: '#changelog' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', href: '#about' },
      { label: 'Careers', href: '#careers' },
      { label: 'Blog', href: '#blog' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: '#docs' },
      { label: 'API reference', href: '#api', external: true },
      { label: 'GitHub', href: '#github', external: true },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy policy', href: '#privacy' },
      { label: 'Imprint', href: '#imprint' },
      { label: 'Accessibility', href: '#accessibility' },
    ],
  },
];

/**
 * Since 3.11.1: four sections on a phone at 200 % text. The root text size is
 * raised in the canvas only (`#storybook-root`), so the docs page keeps 100 %.
 */
export const SectionsLargeText: LargeTextStory = {
  name: 'Sections at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          "Since 3.11.1 (WCAG 1.4.10): four sections with the root text at 200 %. The column minimum is `min(10rem, 100%)`: at 320 px, 10rem (320 px at 200 %) is wider than the 272 px content box, so the sections stack in one full-width column instead of scrolling the page sideways; from 10rem up the columns are as in 3.11.0. A word wider than the column breaks inside the word (`overflow-wrap: anywhere` on the sections), here \"Datenschutzerklärung\", with no hyphen. To choose the break, put a soft hyphen (U+00AD) into a compound, as \"Unter­nehmen\" has: the browser hyphenates there only when it has to. At 100 % (`textSize`) nothing changes. German, then English. Open it in the canvas at 320 or 360 px.",
      },
    },
  },
  render: (args) => ({
    props: { ...args, sectionsDe, sectionsEn },
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 0; display: flex; flex-direction: column; gap: 32px;">
        <lc-footer lang="de" [sections]="sectionsDe" navAriaLabel="Fußzeile" externalLinkHint="(öffnet in neuem Tab)" copyright="© 2026 Farnholm" />
        <lc-footer lang="en" [sections]="sectionsEn" copyright="© 2026 Farnholm" />
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

/** A legal footer: one section, four German links. */
const legalDe: FooterSection[] = [
  {
    title: 'Rechtliches',
    links: [
      { label: 'Impressum', href: '#impressum' },
      { label: 'Datenschutz', href: '#datenschutz' },
      { label: 'Kontakt', href: '#kontakt' },
      { label: 'LinkedIn', href: '#linkedin', external: true, rel: 'me' },
    ],
  },
];

/** The same links in English, with the current page marked. */
const legalEn: FooterSection[] = [
  {
    title: 'Legal',
    links: [
      { label: 'Legal notice', href: '#legal-notice' },
      { label: 'Privacy', href: '#privacy' },
      { label: 'Contact', href: '#contact', current: true },
      { label: 'LinkedIn', href: '#linkedin', external: true, rel: 'me' },
    ],
  },
];

/**
 * Since 3.59: the links in one row with the copyright, no section title.
 */
export const Row: Story = {
  name: 'Row',
  args: { layout: 'row', variant: 'dark', compact: true, showBorder: true },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.59: `layout="row"` shows the links of all sections in one wrapping row, without titles, inside the labelled `<nav>`. The copyright sits at the end of the row from 768 px (one 71 px footer at 1024 px) and below the links on narrower screens (at 360 px: three links, then LinkedIn, then the copyright). Links stay 44 px targets with `rel`, `current` and the external hint as in the columns. `compact` is ignored for the row (set here on purpose). German, `variant="dark"`.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, legalDe },
    template: `
      <lc-footer
        lang="de"
        [sections]="legalDe"
        [layout]="layout"
        [variant]="variant"
        [compact]="compact"
        [showBorder]="showBorder"
        navAriaLabel="Rechtliches und Kontakt"
        externalLinkHint="(öffnet in neuem Tab)"
        copyright="© 2026 Farnholm"
      />`,
  }),
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Rechtliches und Kontakt' });
    await expect(within(nav).queryAllByRole('heading')).toHaveLength(0);
    await expect(within(nav).getAllByRole('link')).toHaveLength(4);
  },
};

export const RowVariants: Story = {
  name: 'Row Variants',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.59: `layout="row"` in the four variants (`default`, `primary`, `dark`, `neutral`), English, "Contact" marked as the current page. Inks and the 2 px focus ring (`--lc-mark`, at least 3:1 on every variant ground) are the columns ones.',
      },
    },
  },
  render: () => ({
    props: { legalEn, variants: ['default', 'primary', 'dark', 'neutral'] },
    template: `
      <div lang="en" style="display: flex; flex-direction: column; gap: 24px;">
        @for (variant of variants; track variant) {
          <lc-footer [sections]="legalEn" layout="row" [variant]="variant" navAriaLabel="Legal and contact" [copyright]="'© 2026 Farnholm · ' + variant" />
        }
      </div>`,
  }),
};

/** Since 4.1: a ground of your own, and the variant whose text belongs on it. */
export const GroundOfYourOwn: Story = {
  name: 'Ground Of Your Own',
  decorators: [moduleMetadata({ imports: [ContainerComponent] })],
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `--lc-footer-bg` on the footer or any element above it replaces the ground in every variant, with a colour or a gradient. The text keeps the colour of the variant, so the variant says what the ground is like: `dark` or `primary` for a ground that is dark in both themes, `default` or `neutral` for one that is light in the light theme and dark in the dark theme. Links and the copyright then reach at least 5.5:1; with the wrong variant the text falls below 2.2:1. In forced colours the ground is the one of the system. A picture would stay there, so take a colour or a gradient.',
      },
    },
  },
  render: () => ({
    props: {
      legalEn,
      grounds: [
        { variant: 'dark', ground: 'var(--lc-frame)', why: 'The ground of the header and the side navigation, dark in both themes:' },
        { variant: 'primary', ground: 'linear-gradient(112deg, #12353d, #1f3d2b)', why: 'A gradient of your own, dark in both themes too:' },
        { variant: 'default', ground: 'var(--lc-selected)', why: 'The tint of a selected entry, which follows the theme:' },
        { variant: 'neutral', ground: 'light-dark(#e7f1ea, #1f3f3a)', why: 'A colour of your own, with a value for each theme:' },
      ],
    },
    template: `
      <div lang="en" style="display: flex; flex-direction: column; gap: 24px; padding-block: 16px;">
        @for (row of grounds; track row.variant) {
          <div [style.--lc-footer-bg]="row.ground">
            <lc-container size="full"><p style="margin: 0 0 8px; color: var(--lc-ink-2);">{{ row.why }} <code>{{ row.variant }}</code></p></lc-container>
            <lc-footer [sections]="legalEn" layout="row" [variant]="row.variant" navAriaLabel="Legal and contact" [copyright]="'© 2026 Farnholm · ' + row.variant" />
          </div>
        }
      </div>`,
  }),
};

export const RowGutter: Story = {
  name: 'Row Gutter',
  decorators: [moduleMetadata({ imports: [HeaderComponent] })],
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Since 4.1: the header, the footer (columns and row) and `lc-container` stand on one side edge: 17 px, 24 px from 640 px and 32 px from 1024 px (in the roomy density 30 px from 768 px and 40 px from 1024 px). `--lc-content-padding-inline` on a wrapper around them moves the edge of all (here 40 px), so the first link starts at the logo's x at every width.",
      },
    },
  },
  render: () => ({
    props: { legalDe },
    template: `
      <div lang="de" style="--lc-content-padding-inline: 40px; display: flex; flex-direction: column; min-height: 320px; justify-content: space-between;">
        <lc-header ${SAMPLE_LOGO} size="sm" logo="full" brandHref="#start" brandAriaLabel="Zur Startseite" [showUserMenu]="false" [sticky]="false" />
        <lc-footer [sections]="legalDe" layout="row" navAriaLabel="Rechtliches und Kontakt" externalLinkHint="(öffnet in neuem Tab)" copyright="© 2026 Farnholm" />
      </div>`,
  }),
};

export const RowLargeText: LargeTextStory = {
  name: 'Row Large Text',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.59: the row footer with the root text at 200 % (German, then English). Links wrap link by link and a word wider than the line breaks inside the word (`overflow-wrap: anywhere` on the nav), so the page never scrolls sideways at 320 or 360 px. At 100 % (`textSize`) the row is as in *Row*.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, legalDe, legalEn },
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 0; display: flex; flex-direction: column; gap: 32px;">
        <lc-footer lang="de" [sections]="legalDe" layout="row" navAriaLabel="Rechtliches und Kontakt" externalLinkHint="(öffnet in neuem Tab)" copyright="© 2026 Farnholm" />
        <lc-footer lang="en" [sections]="legalEn" layout="row" navAriaLabel="Legal and contact" copyright="© 2026 Farnholm" />
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};
