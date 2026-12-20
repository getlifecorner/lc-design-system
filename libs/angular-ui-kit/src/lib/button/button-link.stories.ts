import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { ButtonLinkComponent } from './button-link.component';
import { HeroComponent } from '../hero/hero.component';
import { IconComponent } from '../icon/icon.component';

const meta: Meta<ButtonLinkComponent> = {
  title: 'Components/Button Link',
  component: ButtonLinkComponent,
  parameters: {
    docs: {
      description: {
        component: `
\`a[lcButton]\` — the \`lc-button\` look on a native link. Use it for navigation that
should look like a button: calls to action, "read more" links, a language switch,
links to social profiles.

\`\`\`html
<a lcButton variant="primary" size="lg" href="/de/neuigkeiten">Schau uns beim Bauen zu</a>
<a lcButton variant="ghost" href="/en/security" hreflang="en" lang="en">English</a>
\`\`\`

**How it differs from \`lc-button\`**
- The host *is* the \`<a>\`: there is no wrapper and no inner \`<button>\`. Every native
  link attribute — \`href\`, \`hreflang\`, \`lang\`, \`rel\`, \`target\`, \`download\`,
  \`title\`, \`aria-*\` — passes through untouched (they are not inputs). For a
  description, set \`aria-describedby\` on the anchor itself; unlike \`lc-button\` there
  is no \`ariaDescribedBy\` input (since 3.26).
- No event listeners: navigation is the browser's. After SSR or prerendering the
  markup is a plain \`<a class="btn btn-primary btn-lg" href="…">\`, so it works with
  JavaScript disabled. \`routerLink\` may sit on the same anchor for in-app navigation.
- Same variants (\`primary | secondary | outline | ghost | link | danger | warning | info | inverse | inverse-outline | inverse-ghost\`),
  sizes (\`xs | sm | md | lg\`) and modifiers (\`fullWidth\`, \`iconOnly\`, \`inline\`, \`flush\`, \`tone\` since 3.15) as
  \`lc-button\`, from the same stylesheet. Icon slots: \`[slot='icon-before']\`,
  \`[slot='icon-after']\`.
- Since 3.56: \`shortLabel\` shows a shorter text below a 768 px viewport (CSS only); the accessible name stays the full label or the \`aria-label\`.
- Labels wrap instead of overflowing the viewport (WCAG 1.4.10 reflow).
- A link cannot be disabled or busy — render plain text or an \`lc-button\` for those
  states. \`iconOnly\` links need an \`aria-label\`.

**Touch target:** \`size="lg"\` is 48.5 px high (2 × 12 px padding + 18 px × 1.25 line
height + 2 × 1 px border) and meets the 44 px target; \`md\` is 42 px, \`sm\` 35.5 px.
        `,
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'link', 'danger', 'warning', 'info', 'inverse', 'inverse-outline', 'inverse-ghost'],
      description:
        'Visual style variant (same as lc-button). `inverse` (since 3.13): a white pill with dark ink and a white focus ring for dark, coloured or image backgrounds that don\'t follow the theme, such as the default `lc-hero` bands; the same in both themes. CSS hook `--lc-button-inverse-fg` (default `#0d353d`) sets its ink. `inverse-outline` (since 3.36): the quieter link beside it on the same bands. `inverse-ghost` (since 3.56): the text link on the same bands and on a dark header, white text and icons without fill or border; hover and active add a 24 % / 36 % #111827 tint and an underline',
      table: { defaultValue: { summary: 'primary' } },
    },
    tone: {
      control: 'inline-radio',
      options: ['neutral', 'primary'],
      description:
        "Since 3.15 (same as lc-button): the colour of `variant=\"outline\"`. `'neutral'`: as before. `'primary'`: border `--color-primary-600`, text `--color-primary-700`, hover `--color-surface-selected`, pressed `--color-primary-200`. Ignored on the other variants",
      table: { defaultValue: { summary: "'neutral'" } },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Size (same as lc-button); lg meets the 44 px touch target',
      table: { defaultValue: { summary: 'md' } },
    },
    fullWidth: {
      control: 'select',
      options: [false, true, 'mobile'],
      description:
        "Stretches the link to its container's width. `'mobile'` (since 3.60): full width below 481 px viewport width, natural from 481 px (the mail rule); CSS only, so prerendered HTML is right",
      table: { type: { summary: "boolean | 'mobile'" }, defaultValue: { summary: 'false' } },
    },
    iconOnly: { control: 'boolean', description: 'Square icon-only link (needs aria-label)' },
    inline: { control: 'boolean', description: 'Flows with surrounding text (pair with variant="link")' },
    flush: {
      control: 'boolean',
      description:
        'Since 3.9: drops the inline padding so a `variant="link"` link sits flush with the content edge; it keeps its height and a 44 × 44 px minimum target. The label starts at the edge; `--lc-btn-flush-align: end` puts it at the end edge (a link at the end of a row). Ignored on other variants and with `iconOnly`',
      table: { defaultValue: { summary: 'false' } },
    },
    hitArea: {
      control: 'inline-radio',
      options: ['visual', 'touch'],
      description:
        "Since 3.64 (same as lc-button): the hit area below 1024 px viewport width. `'touch'` extends the area that takes taps and clicks to at least 44 × 44 px, centred on the link, without changing its look or the layout (sm 35.5 px gains 4.25 px above and below, md 42 px 1 px, an icon-only sm 7 px on every side). From 1024 px, and where the link is 44 px or more, the area is the link. Links closer than 44 px share the overlap `44 − (size + gap)` and the later one takes it: give every link of a row the same value. An ancestor with `overflow: hidden` clips the extension. Ignored with `inline` and on a flush link",
      table: { type: { summary: "'visual' | 'touch'" }, defaultValue: { summary: "'visual'" } },
    },
    shortLabel: {
      control: 'text',
      description:
        'Since 3.56 (same as lc-button): a shorter visible label below a 768 px viewport (CSS only, right in prerendered HTML), e.g. "Frühzugang" for "Frühzugang anfragen". The accessible name stays the full label or the `aria-label` at every width; for an abbreviation ("EN") set an `aria-label` with both, e.g. "Open this page in English, EN" (not in parentheses). Ignored with `iconOnly`; blank = none',
      table: { defaultValue: { summary: "''" } },
    },
  },
};

export default meta;
type Story = StoryObj<ButtonLinkComponent>;

export const Primary: Story = {
  args: { variant: 'primary', size: 'lg' },
  render: (args) => ({
    props: args,
    template: `<a lcButton [variant]="variant" [size]="size" href="#neuigkeiten">Schau uns beim Bauen zu</a>`,
  }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: /schau uns beim bauen zu/i });
    await expect(link.tagName).toBe('A');
    await expect(link.getAttribute('href')).toBe('#neuigkeiten');
    await expect(link.classList.contains('btn-lg')).toBe(true);
  },
};

export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
        <a lcButton variant="primary" href="#primary">Primary</a>
        <a lcButton variant="secondary" href="#secondary">Secondary</a>
        <a lcButton variant="outline" href="#outline">Outline</a>
        <a lcButton variant="ghost" href="#ghost">Ghost</a>
        <a lcButton variant="link" href="#link">Link</a>
        <a lcButton variant="danger" href="#danger">Danger</a>
        <a lcButton variant="warning" href="#warning">Warning</a>
        <a lcButton variant="info" href="#info">Info</a>
      </div>
    `,
  }),
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
        <a lcButton size="xs" href="#xs">Extra small</a>
        <a lcButton size="sm" href="#sm">Small</a>
        <a lcButton size="md" href="#md">Medium (42 px)</a>
        <a lcButton size="lg" href="#lg">Large (48.5 px, touch target)</a>
      </div>
    `,
  }),
};

/** Language switch: `hreflang` names the target language, `lang` the language of the label. */
export const LanguageSwitch: Story = {
  render: () => ({
    template: `
      <a lcButton variant="ghost" size="lg" href="#en-security" hreflang="en" lang="en"
         aria-label="Open this page in English">English</a>
    `,
  }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: /open this page in english/i });
    await expect(link.getAttribute('hreflang')).toBe('en');
    await expect(link.getAttribute('lang')).toBe('en');
  },
};

/** Secondary links at the end of a page: outline, large, full width on phones. */
export const SecondaryLinks: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 12px; max-width: 360px;">
        <a lcButton variant="outline" size="lg" [fullWidth]="true" href="#sicherheit">Sind meine Daten sicher?</a>
        <a lcButton variant="outline" size="lg" [fullWidth]="true" href="#so-bauen-wir">Wer das baut, und wie?</a>
      </div>
    `,
  }),
};

export const WithIcons: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
        <a lcButton variant="primary" href="#weiter">
          Weiter
          <lc-icon slot="icon-after" name="arrow-right" size="sm" [decorative]="true" />
        </a>
        <a lcButton variant="outline" href="#profil" rel="me">
          <lc-icon slot="icon-before" name="external-link" size="sm" [decorative]="true" />
          LinkedIn
        </a>
        <a lcButton variant="ghost" [iconOnly]="true" href="#start" aria-label="Startseite">
          <lc-icon name="home" size="sm" [decorative]="true" />
        </a>
      </div>
    `,
  }),
};

/**
 * Since 3.13: `variant="inverse"` on a link in an `lc-hero` band — the white pill
 * with dark ink and a white focus ring that stays visible on the teal band (on
 * every band the label reads 13.17:1 on the pill, the pill and the two-tone ring at
 * least 4.58:1). Use `lg` for the 44 px target.
 */
export const Inverse: Story = {
  name: 'Inverse',
  render: () => ({
    moduleMetadata: { imports: [HeroComponent, IconComponent] },
    template: `
      <lc-hero title="Planned, built, cared for" color="primary" size="sm">
        <p style="margin: 0;">Inverse links on the teal band: sm, md, lg and one with an icon after the label.</p>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px;">
          <a lcButton variant="inverse" size="sm" href="#fruehzugang-sm">Small</a>
          <a lcButton variant="inverse" size="md" href="#fruehzugang-md">Medium</a>
          <a lcButton variant="inverse" size="lg" href="#fruehzugang">Frühzugang anfragen</a>
          <a lcButton variant="inverse" size="lg" href="#weiter">
            Request early access
            <lc-icon slot="icon-after" name="arrow-right" size="sm" [decorative]="true" />
          </a>
        </div>
      </lc-hero>
    `,
  }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Frühzugang anfragen' });
    await expect(link.getAttribute('href')).toBe('#fruehzugang');
    await expect([...link.classList].filter((c) => c.startsWith('btn'))).toEqual(['btn', 'btn-inverse', 'btn-lg']);
  },
};

/**
 * Since 3.36: `variant="inverse-outline"` on a link, the quieter link beside an
 * `inverse` one on an `lc-hero` band.
 */
export const InverseOutline: Story = {
  name: 'Inverse Outline',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.36: `variant="inverse-outline"` on a link, beside an `inverse` link on the teal band. White text and border on a 50 % `#111827` scrim with a 1 px `#111827` line outside the border: text at least 9.30:1, border and two-tone ring at least 4.58:1 on all nine `lc-hero` bands. sm, md, lg, one with an icon after the label and an icon-only link; the same height as `inverse` at every size. A link cannot be disabled or busy: use `lc-button` for those states.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [HeroComponent, IconComponent] },
    template: `
      <lc-hero title="Monatsstand Oktober 2026" color="primary" size="sm">
        <p style="margin: 0;">Inverse outline links on the teal band: sm, md, lg, one with an icon and an icon-only link.</p>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px;">
          <a lcButton variant="inverse-outline" size="sm" href="#herkunft-sm">Small</a>
          <a lcButton variant="inverse-outline" size="md" href="#herkunft-md">Medium</a>
          <a lcButton variant="inverse-outline" size="lg" href="#herkunft">Herkunft</a>
          <a lcButton variant="inverse-outline" size="lg" href="#weiter">
            Provenance
            <lc-icon slot="icon-after" name="arrow-right" size="sm" [decorative]="true" />
          </a>
          <a lcButton variant="inverse-outline" size="lg" [iconOnly]="true" href="#info" aria-label="Info">
            <lc-icon name="info-circle" size="sm" [decorative]="true" />
          </a>
        </div>
      </lc-hero>
    `,
  }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Herkunft' });
    await expect(link.getAttribute('href')).toBe('#herkunft');
    await expect([...link.classList].filter((c) => c.startsWith('btn'))).toEqual(['btn', 'btn-inverse-outline', 'btn-lg']);
  },
};

/** Since 3.56: the hero's second action as a text link on the band. */
export const InverseGhost: Story = {
  name: 'Inverse Ghost',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.56: `variant="inverse-ghost"` on a link, the borderless text link on a dark band, here "So funktioniert\'s →" beside the primary CTA, and beside an `inverse` link below. White text and icon, no fill or border at rest; hover and active add a 24 % / 36 % `#111827` tint and an underline. Text at least 4.58:1 at rest on all nine `lc-hero` bands, the inverse two-tone focus ring at least 4.58:1. `lg` is 48.5 px high, as `inverse`. At 200 % text on a phone the hero lets a long label break inside a word instead of cutting it (since 3.56).',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [HeroComponent, IconComponent] },
    template: `
      <lc-hero title="Mehr Grün fürs Dach." color="primary" size="sm" lang="de">
        <p style="margin: 0;">Du siehst, was wichtig ist.</p>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px;">
          <a lcButton variant="primary" size="lg" href="#fruehzugang">Frühzugang anfragen</a>
          <a lcButton variant="inverse-ghost" size="lg" href="#so-gehts">
            So funktioniert's
            <lc-icon slot="icon-after" name="arrow-right" size="sm" [decorative]="true" />
          </a>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 12px;">
          <a lcButton variant="inverse" size="lg" href="#fruehzugang-2">Frühzugang anfragen</a>
          <a lcButton variant="inverse-ghost" size="lg" href="#so-gehts-2">
            So funktioniert's
            <lc-icon slot="icon-after" name="arrow-right" size="sm" [decorative]="true" />
          </a>
        </div>
      </lc-hero>
    `,
  }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getAllByRole('link', { name: "So funktioniert's" })[0];
    await expect([...link.classList].filter((c) => c.startsWith('btn'))).toEqual(['btn', 'btn-inverse-ghost', 'btn-lg']);
  },
};

/** Since 3.56: four header links with their short labels. */
export const ShortLabel: Story = {
  name: 'Short Label',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.56: `shortLabel` on a link. Below a 768 px viewport the CTA reads "Frühzugang" / "Join early" and the language link "EN" / "DE"; from 768 px the full labels show. CSS only, so the prerendered page is right before JavaScript. The accessible name is the full label or the `aria-label` at every width ("Open this page in English, EN" contains both texts, WCAG 2.5.3). The last link has an arrow after its label.',
      },
    },
  },
  args: { variant: 'primary', size: 'lg', shortLabel: 'Frühzugang' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [IconComponent] },
    template: `
      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
        <a lcButton [variant]="variant" [size]="size" [shortLabel]="shortLabel" href="#fruehzugang" lang="de">Frühzugang anfragen</a>
        <a lcButton variant="primary" size="lg" shortLabel="Join early" href="#early-access" lang="en">Request early access</a>
        <a lcButton variant="ghost" size="lg" shortLabel="EN" href="#en" hreflang="en" lang="en"
           aria-label="Open this page in English, EN">English</a>
        <a lcButton variant="ghost" size="lg" shortLabel="DE" href="#de" hreflang="de" lang="de"
           aria-label="Diese Seite auf Deutsch öffnen, DE">Deutsch</a>
        <a lcButton variant="outline" size="lg" shortLabel="Weiter" href="#weiter" lang="de">
          Weiter zur Anmeldung
          <lc-icon slot="icon-after" name="arrow-right" size="sm" [decorative]="true" />
        </a>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'Frühzugang anfragen' }).querySelector('.btn__label-short')?.textContent).toBe('Frühzugang');
    await expect(canvas.getByRole('link', { name: 'Open this page in English, EN' }).querySelector('.btn__label')?.textContent).toBe('English');
  },
};

/** `variant="link"` with `inline` reads as a link inside running text — underlined at rest since 3.6. */
export const InlineInText: Story = {
  render: () => ({
    template: `
      <p style="max-width: 420px; line-height: 1.6;">
        Alle Entscheidungen stehen auf der Seite
        <a lcButton variant="link" [inline]="true" href="#so-bauen-wir">So bauen wir</a>,
        jede mit Datum.
      </p>
    `,
  }),
};

const wrapCopy = {
  en: { before: 'By signing in you accept the', link: 'privacy policy and the terms of use of the workspace app', after: 'for everyone in it.' },
  de: { before: 'Mit der Anmeldung stimmst du der', link: 'Datenschutzerklärung und den Nutzungsbedingungen der Projektraum-App', after: 'für alle Mitglieder zu.' },
};

/**
 * Since 3.6: the underline is decoration — it takes no space, so a link that wraps
 * over two lines keeps the paragraph's line boxes. Each paragraph twice: with the
 * default underline and with `--lc-btn-inline-text-decoration: none`.
 */
export const InlineLinkWrapping: Story = {
  name: 'Inline link wrapping',
  argTypes: {
    '--lc-btn-inline-text-decoration': {
      control: false,
      description:
        'CSS hook on `a[lcButton]` / `lc-button` with `inline`: the `text-decoration` of the inline link. `none` only for a non-text use (a linked counter in a table); keep the default in running text (WCAG 1.4.1).',
      table: { category: 'CSS hooks', defaultValue: { summary: 'underline' } },
    },
  } as Meta<ButtonLinkComponent>['argTypes'],
  parameters: {
    docs: {
      description: {
        story:
          'A sign-in page at 360 px (312 px of text), English and German, the link wrapping over two lines. The left paragraph of each pair has the default underline, the right one `--lc-btn-inline-text-decoration: none`: both are the same height, so the line changes neither line height nor wrapping.',
      },
    },
  },
  render: () => ({
    props: { copy: [wrapCopy.en, wrapCopy.de] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px;">
        @for (text of copy; track text.link) {
          <div style="display: flex; flex-wrap: wrap; gap: 24px;">
            <p class="wrap-default" style="max-width: 312px; margin: 0; font-size: 16px; line-height: 1.5; color: var(--color-text-primary);">
              {{ text.before }} <a lcButton variant="link" [inline]="true" href="#datenschutz">{{ text.link }}</a> {{ text.after }}
            </p>
            <p class="wrap-none" style="max-width: 312px; margin: 0; font-size: 16px; line-height: 1.5; color: var(--color-text-primary); --lc-btn-inline-text-decoration: none;">
              {{ text.before }} <a lcButton variant="link" [inline]="true" href="#datenschutz">{{ text.link }}</a> {{ text.after }}
            </p>
          </div>
        }
      </div>
    `,
  }),
};

/**
 * Since 3.9: `flush` on a `variant="link"` link drops the inline padding, so
 * the label starts at the content edge, like the paragraph above it. The link
 * keeps its height (46.5 px at `lg`) and a 44 × 44 px minimum target. At the
 * end edge of a row, `--lc-btn-flush-align: end` puts every line at that edge.
 */
export const Flush: Story = {
  argTypes: {
    // The hook, documented here (it is CSS, not an input).
    '--lc-btn-flush-align': {
      control: false,
      description:
        'CSS hook on `a[lcButton]` / `lc-button` with `flush`: the edge the label sits on, `start` or `end`. `end` puts the label and every wrapped line at the end edge, for a link at the end of a row (`justify-content: space-between`). It inherits: set it on the link, the `lc-button` host or an ancestor, no `::ng-deep`.',
      table: { category: 'CSS hooks', defaultValue: { summary: 'start' } },
    },
  } as Meta<ButtonLinkComponent>['argTypes'],
  parameters: {
    docs: {
      description: {
        story:
          'A sign-in step at 360 px (a 312 px column): the paragraph and the three flush `lg` links start at the same x, also the one with an icon and the two-letter "Ja", which stays 44 px wide. The fourth link is without `flush`, for comparison: its label starts 24 px in. Below, a row with `justify-content: space-between`: "Neu senden in 25 s" on the start edge and "Anders anmelden" with `--lc-btn-flush-align: end` on the end edge; it wraps to two lines, and both end at the row\'s edge. The focus ring reaches 4 px past the edge, so leave that room (no `overflow: hidden` at the edge).',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="width: 312px; display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
        <p style="margin: 0 0 8px; font-size: 16px; line-height: 1.5; color: var(--color-text-primary);">Wir haben dir einen Code geschickt.</p>
        <a lcButton variant="link" size="lg" [flush]="true" href="#code">Code erneut senden</a>
        <a lcButton variant="link" size="lg" [flush]="true" href="#anderer-weg">
          <lc-icon slot="icon-before" name="arrow-left" size="sm" [decorative]="true" />
          Anderen Weg wählen
        </a>
        <a lcButton variant="link" size="lg" [flush]="true" href="#ja">Ja</a>
        <a lcButton variant="link" size="lg" href="#ohne">Ohne flush</a>
        <div style="width: 312px; margin-top: 24px; display: flex; justify-content: space-between; gap: 8px;">
          <a lcButton variant="link" size="lg" [flush]="true" href="#neu-senden" style="flex: 0 0 auto;">Neu senden in 25 s</a>
          <a lcButton variant="link" size="lg" [flush]="true" href="#anders-anmelden" style="flex: 0 1 auto; min-width: 0; --lc-btn-flush-align: end;">Anders anmelden</a>
        </div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'Code erneut senden' }).classList.contains('btn-flush')).toBe(true);
    await expect(canvas.getByRole('link', { name: 'Ohne flush' }).classList.contains('btn-flush')).toBe(false);
    const endLink = canvas.getByRole('link', { name: 'Anders anmelden' });
    await expect(getComputedStyle(endLink).textAlign).toBe('end');
    await expect(getComputedStyle(endLink).justifyContent).toBe('end');
  },
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';

const textSizeArgType = {
  control: 'inline-radio',
  options: ['200%', '100%'],
  description:
    "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
  table: { defaultValue: { summary: "'200%'" } },
} as const;

/** One block with the hook set: the link is alone on its line. */
const overlongWordBlock = (lang = 'en', label = '') => `
  <div lang="${lang}" style="--lc-btn-overflow-wrap: anywhere;">
    <a lcButton variant="secondary" size="lg" href="#privacy-statement">${label}</a>
  </div>`;

/**
 * Since 3.11: `--lc-btn-overflow-wrap: anywhere` on a block that holds a link
 * whose one word is wider than the line at 320 px and 200 % text. The root text
 * size is raised in the canvas only (`#storybook-root`).
 */
export const OverlongWord: StoryObj<ButtonLinkComponent & { textSize: StoryTextSize }> = {
  name: 'Overlong Word at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: {
    textSize: textSizeArgType,
    // The hook, documented here (it is CSS, not an input).
    '--lc-btn-overflow-wrap': {
      control: false,
      description:
        'CSS hook on `a[lcButton]` / `lc-button`: `anywhere` lets a single word wider than the button\'s line break inside the word, so the button stays inside its container (WCAG 1.4.10). Set it on the button, the `lc-button` host or an ancestor that is a wrapping row or a column; it inherits, no `::ng-deep`. The kit sets it in `lc-footer`\'s link row, the page-header actions, the next-step-card\'s narrow actions and the narrow alert\'s actions.',
      table: { category: 'CSS hooks', defaultValue: { summary: 'break-word' } },
    },
  } as Meta<ButtonLinkComponent>['argTypes'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.11: a secondary `lg` link alone in a block with `--lc-btn-overflow-wrap: anywhere`, with the root text at 200 %. "Datenschutzerklärung" is wider than the 272 px line at 320 px, so it breaks inside the word and stays on screen. Why the default stays `break-word`: `anywhere` drops the minimum width of every button to one character, so in a row that does not wrap a one-word button shrinks with its neighbours. Measured at 312 px next to a long German `<h3>`: "Bearbeiten" (`md`) is 116.7 × 42 px with `break-word` and 93.8 × 62 px ("Bearbeit/en") with `anywhere`. Set it on wrapping rows and columns only. German, then English. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--color-background); padding: 16px 24px; display: flex; flex-direction: column; gap: 32px;">
        ${overlongWordBlock('de', 'Datenschutzerklärung')}
        ${overlongWordBlock('en', 'Privacy statement')}
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

/** Since 3.15: `tone="primary"` on an outline link. */
export const OutlinePrimaryTone: Story = {
  args: { tone: 'primary' },
  parameters: {
    docs: {
      description: {
        story:
          'Row 1: `a[lcButton] variant="outline"` with the default `tone="neutral"`. Row 2: the same with the control\'s `tone` (`primary`: border `--color-primary-600`, text `--color-primary-700`; hover `--color-surface-selected`, pressed `--color-primary-200`). Each row: sm, md, lg, lg with an icon; a link has no disabled or loading state (see *Components / Button → Outline Primary Tone*). Row 3: `tone` on `variant="primary"` is ignored.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
          <a lcButton variant="outline" size="sm" href="#abmelden">Abmelden</a>
          <a lcButton variant="outline" size="md" href="#abmelden">Abmelden</a>
          <a lcButton variant="outline" size="lg" href="#abmelden">Abmelden</a>
          <a lcButton variant="outline" size="lg" href="#abmelden"><lc-icon slot="icon-before" name="logout" size="sm" [decorative]="true" />Abmelden</a>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
          <a lcButton variant="outline" [tone]="tone" size="sm" href="#abmelden">Abmelden</a>
          <a lcButton variant="outline" [tone]="tone" size="md" href="#abmelden">Abmelden</a>
          <a lcButton variant="outline" [tone]="tone" size="lg" href="#abmelden">Abmelden</a>
          <a lcButton variant="outline" [tone]="tone" size="lg" href="#abmelden"><lc-icon slot="icon-before" name="logout" size="sm" [decorative]="true" />Abmelden</a>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
          <a lcButton variant="primary" [tone]="tone" size="lg" href="#abmelden">Abmelden</a>
        </div>
      </div>`,
  }),
};

/** Story aid of the hit-area story: the switch and the outline it draws (not a component input). */
const showHitAreaArgType = {
  control: 'boolean',
  description:
    'Story aid, not a component input: draws the extended hit area as a 1 px dashed outline in `--color-field-border` (4.83:1 light, 7.31:1 dark on the background). Below 1024 px only, where the area exists',
  table: { defaultValue: { summary: 'false' } },
} as const;

/**
 * Since 3.64: `hitArea="touch"` on `a[lcButton]`: a 44 × 44 px hit area below
 * 1024 px, without changing the link's look.
 */
export const HitAreaTouch: StoryObj<ButtonLinkComponent & { showHitArea: boolean }> = {
  name: 'Hit Area Touch',
  args: { hitArea: 'touch', showHitArea: false },
  argTypes: { showHitArea: showHitAreaArgType } as Meta<ButtonLinkComponent>['argTypes'],
  parameters: {
    controls: { include: ['hitArea', 'showHitArea'] },
    docs: {
      description: {
        story:
          "Since 3.64: `a[lcButton]` with the control's `hitArea` (`touch`): an `sm` link, an `md` link and an icon-only `sm` link, 8 px apart. Below 1024 px each takes taps and clicks on at least 44 × 44 px, centred on the link; look, height and positions stay as with `'visual'`, the focus ring follows the visible link. `showHitArea` outlines the extension. From 1024 px the hit area is the link. See *Components / Button → Hit Area Touch* for the overlap rule.",
      },
    },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [IconComponent] },
    template: `
      <div [attr.data-lc-show-hit]="showHitArea ? '' : null" style="max-width: 328px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
        <a lcButton variant="outline" size="sm" [hitArea]="hitArea" href="#projects">Projects</a>
        <a lcButton variant="outline" size="md" [hitArea]="hitArea" href="#invoices">Invoices</a>
        <a lcButton variant="ghost" size="sm" [iconOnly]="true" [hitArea]="hitArea" href="#settings" aria-label="Settings"><lc-icon name="settings" size="sm" [decorative]="true" /></a>
      </div>
      <style>::ng-deep [data-lc-show-hit] .btn-hit-touch::before { outline: 1px dashed var(--color-field-border); }</style>`,
  }),
};
