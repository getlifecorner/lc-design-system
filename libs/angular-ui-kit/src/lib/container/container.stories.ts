import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ContainerComponent } from './container.component';
import { FooterComponent, type FooterSection } from '../footer/footer.component';
import { HeaderComponent, type HeaderNavItem } from '../header/header.component';

/**
 * Container constrains content width and centers it horizontally.
 * Provides consistent max-widths across breakpoints (sm, md, lg, xl, xxl, full)
 * with optional horizontal padding removal.
 */
const meta: Meta<ContainerComponent> = {
  title: 'Layout/Container',
  component: ContainerComponent,
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl', 'xxl', 'full'],
      description:
        'Maximum width — sm (640px), md (768px), lg (1024px), xl (1280px), xxl (1536px), full (100%)',
      table: { defaultValue: { summary: 'lg' } },
    },
    noPaddingX: { description: 'Removes horizontal padding', table: { defaultValue: { summary: 'false' } } },
    spacing: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg', 'xl'],
      description: 'Vertical padding, the scale of `lc-section` `spacing` (`md` = `--lc-card-padding-lg`)',
      table: { defaultValue: { summary: "'none'" } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Container component for responsive max-width content layout.

Use for a max-width wrapper of content; the main column of an app page inside lc-app-shell is lc-app-page.

**Key Features:**
- Max-width presets (sm, md, lg, xl, xxl, full)
- Optional horizontal padding removal
- Vertical padding in the scale of \`lc-section\` (\`spacing\`)
- Centered content alignment
- One side edge with \`lc-header\`, \`lc-footer\` and \`lc-page-header\` (since 4.1): 17 px, 24 px from 640 px and
  32 px from 1024 px (in the roomy density 30 px from 768 px and 40 px from 1024 px).
  \`--lc-content-padding-inline\` on \`:root\` or any ancestor moves all of them

**Choosing between \`xxl\` and \`full\`:** \`xxl\` caps content at the
\`--lc-content-max-width\` token (1536px) and keeps it centred — the right choice for
data-dense pages that \`xl\` squeezes but \`full\` stretches across ultrawide displays.
Reach for \`full\` only when content genuinely should bleed to the viewport edge.

An app shell that centres content outside of \`lc-container\` should reference the same
token rather than hard-coding a width, so both stay in lockstep:

\`\`\`scss
.app-content {
  max-width: var(--lc-content-max-width);
  margin-inline: auto;
}
\`\`\`
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<ContainerComponent>;

const block = 'background: var(--lc-surface); border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card); padding: var(--lc-card-padding); font-size: var(--lc-text-sm); color: var(--lc-ink-2);';
const sheet = 'background: var(--lc-sheet); padding: var(--lc-gap-lg, 16px) 0;';

export const Default: Story = {
  args: { size: 'lg', noPaddingX: false },
  render: (args) => ({
    props: args,
    template: `<div style="${sheet}">
      <lc-container [size]="size" [noPaddingX]="noPaddingX">
        <div style="${block}">Content inside a <strong>{{size}}</strong> container</div>
      </lc-container>
    </div>`,
  }),
};

export const AllSizes: Story = {
  name: 'Size Comparison',
  render: () => ({
    template: `
      <div style="${sheet} display: flex; flex-direction: column; gap: 8px;">
        <lc-container size="sm"><div style="${block}">sm · 640 px</div></lc-container>
        <lc-container size="md"><div style="${block}">md · 768 px</div></lc-container>
        <lc-container size="lg"><div style="${block}">lg · 1024 px (default)</div></lc-container>
        <lc-container size="xl"><div style="${block}">xl · 1280 px</div></lc-container>
        <lc-container size="xxl"><div style="${block}">xxl · 1536 px (--lc-content-max-width)</div></lc-container>
        <lc-container size="full"><div style="${block}">full · 100 % of the viewport</div></lc-container>
      </div>`,
  }),
};

export const NoPadding: Story = {
  name: 'No Padding',
  args: { size: 'lg', noPaddingX: true },
  render: (args) => ({
    props: args,
    template: `<div style="${sheet}">
      <lc-container [size]="size" [noPaddingX]="noPaddingX">
        <div style="background: var(--lc-surface); border-block: 1px solid var(--lc-hairline); padding: var(--lc-card-padding); font-size: var(--lc-text-sm); color: var(--lc-ink-2);">
          No horizontal padding: the band reaches the edges of its container.
        </div>
      </lc-container>
    </div>`,
  }),
};

export const Spacing: Story = {
  name: 'Vertical Spacing',
  parameters: {
    docs: {
      description: {
        story: 'The `spacing` scale is the one of `lc-section`. The bands are the same width; only their vertical padding differs.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="${sheet} display: flex; flex-direction: column; gap: 8px;">
        <lc-container spacing="none"><div style="${block}">spacing none (default)</div></lc-container>
        <lc-container spacing="sm"><div style="${block}">spacing sm</div></lc-container>
        <lc-container spacing="md"><div style="${block}">spacing md</div></lc-container>
        <lc-container spacing="lg"><div style="${block}">spacing lg</div></lc-container>
        <lc-container spacing="xl"><div style="${block}">spacing xl</div></lc-container>
      </div>`,
  }),
};

export const PageLayout: Story = {
  name: 'Page Layout (Composition)',
  render: () => ({
    template: `
      <div style="${sheet}">
        <lc-container size="lg">
          <h2 style="margin: 0 0 4px; font-size: var(--lc-title, 20px); font-weight: 600; color: var(--lc-ink);">Farnholm workspace</h2>
          <p style="margin: 0 0 16px; font-size: var(--lc-text-sm); color: var(--lc-ink-2);">Overview of tasks, budgets and documents.</p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px;">
            <div style="${block}"><div>Open tasks</div><div style="font-size: var(--lc-title, 24px); font-weight: 700; color: var(--lc-ink); font-variant-numeric: tabular-nums;">42</div></div>
            <div style="${block}"><div>Completed</div><div style="font-size: var(--lc-title, 24px); font-weight: 700; color: var(--lc-ink); font-variant-numeric: tabular-nums;">28</div></div>
            <div style="${block}"><div>Team</div><div style="font-size: var(--lc-title, 24px); font-weight: 700; color: var(--lc-ink); font-variant-numeric: tabular-nums;">7</div></div>
          </div>
        </lc-container>
      </div>`,
  }),
};

/** The sample company's lockup (served for the stories only). */
const SAMPLE_LOGO = 'logoSrc="/sample/logo.svg" logoDarkSrc="/sample/logo-dark.svg" logoSrcWidth="485" logoSrcHeight="100"';

const NAV: HeaderNavItem[] = [
  { label: 'Services', href: '#services', current: true },
  { label: 'Projects', href: '#projects' },
  { label: 'About us', href: '#about' },
];

const SECTIONS: FooterSection[] = [
  { title: 'Services', links: [{ label: 'Planning', href: '#planning' }, { label: 'Green roofs', href: '#green-roofs' }, { label: 'Garden care', href: '#garden-care' }] },
  { title: 'Company', links: [{ label: 'About us', href: '#about' }, { label: 'Contact', href: '#contact' }] },
];

/** A page of a website from edge to edge: no part has a `contentWidth`. */
const website = (style: string) => `
      <div style="${style}display: flex; flex-direction: column; min-height: 100dvh; background: var(--lc-sheet);">
        <lc-header logo="full" ${SAMPLE_LOGO} logoAlt="Farnholm" brandHref="#start" brandAriaLabel="Farnholm, start page" [showUserMenu]="false" [sticky]="false" [navItems]="nav" />
        <lc-container size="full" spacing="lg" style="flex: 1 1 auto;">
          <h1 style="margin: 0 0 8px; font-size: var(--lc-title); line-height: var(--lc-title-line-height); color: var(--lc-ink);">More green for the roof.</h1>
          <p style="margin: 0; max-width: 60ch; color: var(--lc-ink-2);">Farnholm plans, builds and looks after roof gardens and green courtyards. Site visit, plant list and a plan the building can carry.</p>
        </lc-container>
        <lc-footer [sections]="sections" [headingLevel]="2" copyright="© 2026 Farnholm" />
      </div>`;

export const OneEdge: Story = {
  name: 'One Edge',
  decorators: [moduleMetadata({ imports: [HeaderComponent, FooterComponent] })],
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `lc-header`, `lc-container` and `lc-footer` stand on one side edge without any setting. The logo, the text and the first link of the footer share a line at every width: 17 px, 24 px from 640 px and 32 px from 1024 px (in the roomy density 30 px from 768 px and 40 px from 1024 px).',
      },
    },
  },
  render: () => ({ props: { nav: NAV, sections: SECTIONS }, template: website('') }),
};

export const ContentPaddingHook: Story = {
  name: 'Content Padding Hook',
  decorators: [moduleMetadata({ imports: [HeaderComponent, FooterComponent] })],
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `--lc-content-padding-inline` on `:root` or on an element around the page (here 40 px) moves the edge of the header, the content and the footer together, at every width and in both densities.',
      },
    },
  },
  render: () => ({ props: { nav: NAV, sections: SECTIONS }, template: website('--lc-content-padding-inline: 40px; ') }),
};
