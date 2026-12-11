import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { CharacterComponent } from '../lib/character/character.component';

/**
 * The horizon block (`.lc-horizon`, 3.3, gap LK-1) — the "Weite" page ending.
 * Global CSS from the kit's stylesheet, no component: put the class on the
 * last block of a page that is a flex column.
 */
const meta: Meta = {
  title: 'Design Tokens/Horizon',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
The **horizon block** closes a page in the "Weite" look: the sky fades towards
the horizon, a 2 px line fades out at both ends, a half sun rises on it with one
ring and a soft halo, and the land lies below. It is pure CSS (gradients only, no
image), anchored to the bottom of its own box, so it fits any height. In the
dark theme the same geometry draws the **night horizon** (switch the theme in
the toolbar).

**Use:** the global class \`.lc-horizon\` (from the kit's stylesheet) on the
**last block** of a page whose container is a flex column. It takes the
remaining height (\`flex: 1 0 auto\`) and never shrinks below land + sun + 47 px
(3.60, G-WP3: the sun's outer ring, r + 46 px, shows whole; 3.59: + 22 px);
with more content it moves below the fold by itself. Use it only where a page
has room to breathe (a daily overview, sign-in and registration, not-found and
offline pages), never behind text. Only a compact footer may sit on the land:
put it in a child with \`.lc-horizon__land\` (pinned to the bottom edge). Mark an
empty block \`aria-hidden="true"\`.

| Input (custom property, on the block or an ancestor) | Default |
|---|---|
| \`--lc-horizon-land\` — height of the land below the line | 112 px (phone), 72 · 80 · 96 · 128 px from 1024 · 1280 · 1440 · 1920 px (3.9, LK-12; 3.8: 100 · 120 · 140 · 184); add the footer's height when a footer sits on the land (136 px on a phone). In \`lc-app-shell\` with a \`[shell-footer]\` the shell adds the footer's height below it |
| \`--lc-horizon-sun-radius\` | 58 px (phone), 70 · 90 · 120 · 166 px |
| \`--lc-horizon-sun-x\` — the sun's centre from the left edge | 72% |
| \`--lc-horizon-figure-size\` — the figure's size in \`.lc-horizon__figure\` | 64 px (phone), 96 px from 1024 px, 128 px from 1920 px |
| \`--lc-horizon-figure-gap\` — the figure's right edge to the sun's left edge | 16 px (phone), 24 px from 1024 px |

**Figure (3.8, G-4):** Edu stands on the line, left of the sun. Put him in a
**direct child** with \`.lc-horizon__figure\` (\`<lc-character>\`, an \`<img>\`, a
\`<picture>\`, or an element holding an inline \`<svg>\`), **before**
\`.lc-horizon__land\`. The slot sizes him (the \`size\` input doesn't apply); his
feet stand on the line (the box bottom lies 12.5 % of his size below it, where
the standing poses' feet end), and the block's height above the line becomes
max(sun + 47 px, figure + 8 px); at 1024 px the sun term (189 px) is the larger,
so a block with him is as tall as one without (3.60; 3.59: 176 px with him,
164 px without). He is
decorative and never a pointer target; forced-colour modes hide him. In
\`lc-app-shell\` (3.9, AS-29) the attribute \`shell-horizon-figure\` does the same:
\`<lc-character shell-horizon-figure pose="comforts" />\`.

\`\`\`html
<div class="lc-horizon" aria-hidden="true">
  <lc-character class="lc-horizon__figure" pose="comforts" />
</div>
\`\`\`

**Colours** (theme tokens, see *Design Tokens / Colors → Horizon*):
\`--color-background-low\`, \`--color-horizon-line\`, \`--color-land-1\`…\`-3\`,
\`--color-sun-1\`…\`-3\`, \`--color-sun-ring\`, \`--color-sun-halo\`. The page
behind it is the sky: \`background-color: var(--color-background);
background-image: var(--app-background-image)\`. Forced-colour modes drop the
decoration.
        `,
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const Phone: Story = {
  name: 'Phone (360 px)',
  parameters: {
    docs: {
      description: {
        story:
          'A phone page: the date as an overline, the greeting in display type, and the horizon filling the rest. Default geometry (land 112 px, sun 58 px) leaves room for a floating bottom bar on the land.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="width: 360px; height: 640px; display: flex; flex-direction: column; overflow: hidden; background-color: var(--color-background); font-family: var(--font-family-base)">
        <main style="display: flex; flex-direction: column-reverse; gap: 12px; padding: 32px 24px 16px">
          <h1 class="lc-display" style="font-size: 40px; line-height: 1.05; letter-spacing: -0.035em">Good morning, Johanna</h1>
          <p class="lc-overline" style="font-size: 13px">Wednesday, 15 October</p>
        </main>
        <div class="lc-horizon" aria-hidden="true" style="--lc-horizon-land: 112px; --lc-horizon-sun-radius: 58px"></div>
      </div>`,
  }),
};

export const FooterOnTheLand: Story = {
  name: 'Footer on the Land',
  parameters: {
    docs: {
      description: {
        story:
          'A sign-in page on the phone: the compact footer sits on the land in a `.lc-horizon__land` child; the land grows by the footer height (`--lc-horizon-land: 136px`). The block is not aria-hidden here, so the footer stays reachable.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="width: 360px; height: 640px; display: flex; flex-direction: column; overflow: hidden; background-color: var(--color-background); font-family: var(--font-family-base)">
        <main style="display: flex; flex-direction: column; gap: 10px; padding: 48px 24px 16px; text-align: center">
          <h1 class="lc-auth-title" style="font-size: 30px">Sign in</h1>
          <p style="margin: 0; color: var(--color-text-secondary)">One tap with your passkey.</p>
        </main>
        <div class="lc-horizon" style="--lc-horizon-land: 136px; --lc-horizon-sun-radius: 58px">
          <footer class="lc-horizon__land" style="display: flex; gap: 8px; padding: 8px 16px 16px">
            <a href="#" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 8px; color: var(--color-link); text-decoration: underline; font-size: 14px">Privacy policy</a>
            <a href="#" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 8px; color: var(--color-link); text-decoration: underline; font-size: 14px">Legal notice</a>
          </footer>
        </div>
      </div>`,
  }),
};

export const Desktop: Story = {
  name: 'Desktop Geometry',
  parameters: {
    docs: {
      description: {
        story:
          "A wide page with its geometry set explicitly (land 120 px, sun 90 px: 3.8's 1280 px defaults) and the sun moved under the content column with `--lc-horizon-sun-x`.",
      },
    },
  },
  render: () => ({
    template: `
      <div style="height: 520px; display: flex; flex-direction: column; overflow: hidden; background-color: var(--color-background); background-image: var(--app-background-image); font-family: var(--font-family-base)">
        <main style="display: flex; flex-direction: column-reverse; gap: 12px; padding: 64px 56px 24px; max-width: 880px">
          <h1 class="lc-display" style="font-size: 56px; line-height: 1.02; letter-spacing: -0.04em">Good morning, Johanna</h1>
          <p class="lc-overline" style="font-size: 14px">Wednesday, 15 October</p>
        </main>
        <div class="lc-horizon" aria-hidden="true" style="--lc-horizon-land: 120px; --lc-horizon-sun-radius: 90px; --lc-horizon-sun-x: 60%"></div>
      </div>`,
  }),
};

export const WithFigure: Story = {
  name: 'With Figure',
  decorators: [moduleMetadata({ imports: [CharacterComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'Edu (`comforts`) in `.lc-horizon__figure` with the default geometry: full width, no fixed height, so the block is at its minimum height. 64 px and a 16 px gap to the sun on the phone, 96 px and 24 px from 1024 px, 128 px from 1920 px.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; background-color: var(--color-background); background-image: var(--app-background-image)">
        <div class="lc-horizon" aria-hidden="true">
          <lc-character class="lc-horizon__figure" pose="comforts" />
        </div>
      </div>`,
  }),
};

export const FigureAndFooter: Story = {
  name: 'Figure and Footer',
  decorators: [moduleMetadata({ imports: [CharacterComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'A phone page with Edu (`in-his-corner`) and the compact footer on the land (`--lc-horizon-land: 136px`). The figure comes before `.lc-horizon__land`, is aria-hidden and never takes a pointer, so the two links stay the only tab stops. The block is not aria-hidden here.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="width: 360px; height: 640px; display: flex; flex-direction: column; overflow: hidden; background-color: var(--color-background); font-family: var(--font-family-base)">
        <main style="display: flex; flex-direction: column; gap: 10px; padding: 48px 24px 16px; text-align: center">
          <h1 class="lc-auth-title" style="font-size: 30px">You're offline</h1>
          <p style="margin: 0; color: var(--color-text-secondary)">We'll try again as soon as you're back.</p>
        </main>
        <div class="lc-horizon" style="--lc-horizon-land: 136px; --lc-horizon-sun-radius: 58px">
          <lc-character class="lc-horizon__figure" pose="in-his-corner" />
          <footer class="lc-horizon__land" style="display: flex; gap: 8px; padding: 8px 16px 16px">
            <a href="#" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 8px; color: var(--color-link); text-decoration: underline; font-size: 14px">Privacy policy</a>
            <a href="#" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 8px; color: var(--color-link); text-decoration: underline; font-size: 14px">Legal notice</a>
          </footer>
        </div>
      </div>`,
  }),
};
