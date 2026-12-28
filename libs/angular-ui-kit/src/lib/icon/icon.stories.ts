import type { Meta, StoryObj } from '@storybook/angular';
import { applicationConfig } from '@storybook/angular';
import { Component, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { SearchInputComponent } from '@lifecorner/angular-ui-kit/search-input';
import { SwitchComponent } from '@lifecorner/angular-ui-kit/switch';
import { IconComponent, LC_ICON_BASE_PATH, type IconVariant } from './icon.component';
import { provideLcIcons } from './icon-registry';
// Since 3.6: the 3.5.1 maps live in the lazy internal entry; the constants in `icons`.
import { INLINE_ICON_SVGS, INLINE_TABLER_NAMES } from '@lifecorner/angular-ui-kit/internal/icon-set';
import {
  BUNDLED_ICONS,
  ICON_ADJUSTMENTS_HORIZONTAL,
  ICON_ADJUSTMENTS_HORIZONTAL_SOLID,
  ICON_CAR,
  ICON_CAR_SOLID,
  ICON_CHECKLIST,
  ICON_CHECK_CIRCLE,
  ICON_CHECK_CIRCLE_SOLID,
  ICON_CURRENCY_EURO,
  ICON_DEVICE_TABLET,
  ICON_GIFT,
  ICON_GIFT_SOLID,
  ICON_HEART,
  ICON_HEART_SOLID,
  ICON_HOME,
  ICON_HOME_SOLID,
  ICON_LOCK,
  ICON_MAIL,
  ICON_SHOPPING_BAG,
  ICON_STACK_2,
  ICON_STACK_2_SOLID,
  ICON_TARGET,
} from '@lifecorner/angular-ui-kit/icons';
import { HeroComponent } from '@lifecorner/angular-ui-kit/hero';
// The package's exports map only exposes ./icons/*, so the catalogue JSON has to be
// reached by path.
// eslint-disable-next-line @nx/enforce-module-boundaries
import tablerIcons from '../../../../../node_modules/@tabler/icons/icons.json';

const ALL_ICONS = Object.keys(tablerIcons).sort((a, b) => a.localeCompare(b));

@Component({
  selector: 'lc-icon-gallery',
  standalone: true,
  imports: [IconComponent, SearchInputComponent, SwitchComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: `
    .icon-gallery__item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 12px 4px;
      border: 0;
      border-radius: 8px;
      background-color: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
    }

    /* The place of a glyph that is not loaded yet, as large as the glyph. */
    .icon-gallery__glyph {
      inline-size: 24px;
      block-size: 24px;
    }

    .icon-gallery__item:hover {
      background-color: var(--lc-hover);
    }

    .icon-gallery__item:active {
      background-color: var(--lc-selected);
    }
  `,
  template: `
    <div style="margin-bottom: 16px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
      <lc-search-input [(value)]="search" placeholder="Search icons…" ariaLabel="Search icons" style="width: 260px;" />
      <span style="font-size: 13px; color: var(--lc-ink-2);">
        {{ filtered().length }} of {{ icons.length }} icons
      </span>
      <lc-switch label="Solid" [(checked)]="showSolid" style="margin-inline-start: auto;" />
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 4px;">
      <!-- A glyph is a request of its own, and a browser drops some of 5,000 at once. So a tile loads its
           glyph when it comes into view; the other variant starts with new tiles. -->
      @for (icon of filtered(); track icon + showSolid()) {
        <button
          type="button"
          class="icon-gallery__item"
          (click)="copyName(icon)"
          [title]="'Click to copy: ' + icon"
        >
          @defer (on viewport({ rootMargin: '100px' })) {
            <lc-icon [name]="icon" [variant]="showSolid() ? 'solid' : 'outline'" size="md" [decorative]="true"></lc-icon>
          } @placeholder {
            <span class="icon-gallery__glyph"></span>
          }
          <span style="font-size: 10px; color: var(--lc-ink-2); margin-top: 6px; text-align: center; word-break: break-all; line-height: 1.3;">{{ icon }}</span>
        </button>
      }
    </div>
    @if (filtered().length === 0) {
      <div style="text-align: center; padding: 48px 0; color: var(--lc-ink-3);">
        No icons match "{{ search() }}"
      </div>
    }
  `,
})
class IconGalleryComponent {
  readonly icons = ALL_ICONS;
  readonly search = signal('');
  readonly showSolid = signal(false);
  readonly filtered = computed(() => {
    const q = this.search().toLowerCase();
    return q ? this.icons.filter(n => n.includes(q)) : this.icons;
  });

  copyName(name: string) {
    navigator.clipboard.writeText(name);
  }
}

/**
 * Icons are SVG-based visual symbols from the Tabler Icons library.
 * This story reads the full icon catalog from the installed Tabler package and
 * supports outline plus solid (filled) variants.
 * Use them in buttons, navigation, lists, and status indicators.
 *
 * Usage: `<lc-icon name="home" variant="outline" size="md" />`
 */
const meta: Meta<IconComponent> = {
  title: 'Components/Icon',
  component: IconComponent,
  argTypes: {
    name: { description: 'Icon name from the Tabler set (e.g. "home", "user", "settings")', table: { defaultValue: { summary: "''" } } },
    fallback: {
      description:
        "Since 4.2: name of the glyph to show when `name` can't be fetched. One of the kit's inline set or one you registered; it is never fetched itself. Without it: the `?` box (see *Fallback*)",
      table: { defaultValue: { summary: "''" } },
    },
    variant: {
      control: 'select',
      options: ['outline', 'solid'],
      description: 'Outline has stroked paths, solid maps to filled icons',
      table: { defaultValue: { summary: 'outline' } },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description:
        'Icon dimensions — xs: 16px, sm: 20px, md: 24px, lg: 32px, xl: 40px. Set by the `icon-<size>` class in the component stylesheet; no inline size (since 3.11.1). Since 3.43: the CSS hook `--lc-icon-size` on the `lc-icon` element (e.g. `18px`) sets another box size; it does not inherit from a container (see *Size Hook*)',
      table: { defaultValue: { summary: "'md'" } },
    },
    color: {
      description:
        "Default: inherits the text colour through CSS, no style attribute (works under `style-src 'self'`). Other values (`#FF5733`, `var(--lc-mark)`) are an inline colour on the svg, set through CSSOM; in prerendered HTML that is a style attribute",
      table: { defaultValue: { summary: "'currentColor'" } },
    },
    mirrorInRtl: {
      control: 'boolean',
      description:
        "Since 4.1: mirrors the glyph where the text runs from right to left. For an icon that points sideways, such as an arrow to the next page; the kit's own arrows are mirrored already (see *Mirror In RTL*)",
      table: { defaultValue: { summary: 'false' } },
    },
    ariaLabel: { description: 'Accessible label for screen readers (omit for decorative icons)', table: { defaultValue: { summary: 'undefined' } } },
    decorative: { description: 'If true, icon is hidden from screen readers (aria-hidden)', table: { defaultValue: { summary: 'false' } } },
    strict: {
      control: 'boolean',
      description:
        'If true, an unknown icon name throws in development mode (CI guard). Default just warns + renders a visible placeholder.',
      table: { defaultValue: { summary: 'false' } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Icon component - Tabler Icons wrapper for displaying SVG icons

**Key Features:**
- Signal-based reactive API
- Support for outline and solid variants
- Multiple size options (xs, sm, md, lg, xl)
- Custom color support (CSS colors, variables)
- Accessibility attributes (ARIA labels, decorative icons)
- Dynamic SVG loading from Tabler Icons

**Valid names & fail-loud**

The component serves the **Tabler** icon set and also accepts a set of documented
**Heroicon/Material aliases**. An unknown name (a typo, or an un-aliased Heroicon
name like \`beaker\` / \`table-cells\`) no longer disappears silently: it always
renders a **visible placeholder** (a dashed frame with a "?") and logs one warning
per name. In development builds it is checked against the full name list, never
requested, and logs \`[lc-icon] Unknown icon "…"\`. Production builds leave the
~5,000 names out of the bundle (since 3.5) and check a name only by its form: a malformed
name logs \`Unknown icon\` as in development, a well-formed unknown name is requested
**once per page** and, when the answer is not an icon, logs
\`[lc-icon] "…": … could not be loaded (404)\` or \`… returned non-SVG content\`. Set
\`[strict]="true"\` to additionally throw in dev — useful as a CI guard (no effect in
production builds).

**Solid needs a filled glyph**

\`variant="solid"\` requests \`filled/<name>.svg\`. Many Tabler names have no filled
glyph (for example \`wallet\` and \`building-bank\`, in the inline set since 3.16); for
them the request fails and the placeholder shows, as for an unknown name. The
*Finance Icons* story shows which of the finance names have one (\`shield-lock\`).

**SPA-safe loading**

Icons loaded over HTTP are validated before they are rendered: a \`text/html\` or
non-SVG response is dropped. This matters because SPA deployments answer missing
asset paths with the \`index.html\` fallback and status 200 — without the gate,
that document would be injected into the page once per icon instance. An SVG
response is rebuilt node by node from an **allow-list**: basic shapes (\`g\`,
\`path\`, \`circle\`, \`ellipse\`, \`line\`, \`polyline\`, \`polygon\`, \`rect\`,
\`text\`) with paint and geometry attributes. Scripts, event handlers, references
(\`href\`, \`url(…)\`), a DOCTYPE or anything else drop the icon. Dropped responses
get a single console warning per name, and the placeholder is shown instead.

**Trusted Types**

Bundled icons go through one Trusted Types policy, \`lc-icon\`, created on the
first icon render; it accepts only the kit's own SVG strings (registered \`ICON_*\`
glyphs, the kit's lazily loaded set and the placeholder — since 3.6 each of them also
passes the allow-list below). If your Content Security Policy enforces Trusted Types, add
\`lc-icon\` to its \`trusted-types\` directive, for example
\`require-trusted-types-for 'script'; trusted-types angular lc-icon\`. Fetched
icons need no policy: they are rebuilt from the allow-list above. When the page
refuses the policy, bundled icons show the placeholder (with their size, colour and
label) and the console says so once. There is no sanitizer bypass and no HTML
binding, so \`angular#unsafe-bypass\` is not needed for icons.

**Register the glyphs you render (since 3.6)**

The kit's inline glyphs are tree-shakable: register the ones your app renders and
only those (plus the ones the kit's own components render) are bundled. Registered
glyphs render synchronously, in prerendered HTML too.

\`\`\`ts
// app.config.ts
import { provideLcIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_HOME, ICON_MAIL, ICON_X_MARK } from '@lifecorner/angular-ui-kit/icons';

providers: [provideLcIcons([ICON_HOME, ICON_MAIL, ICON_X_MARK], { unregistered: 'placeholder' })]
\`\`\`

An inline name nobody registered loads the kit's whole set once, as a lazy chunk
(\`unregistered: 'load'\`, the default — an app that opts into nothing renders as
in 3.5.1), or shows the placeholder and warns once (\`'placeholder'\`). See the
**Bundle Size** page for the constants, the warnings and the lazy side navigation.

The canonical set of valid names is exported for static checking:

\`\`\`ts
import { ICON_NAMES, isValidIconName } from '@lifecorner/angular-ui-kit/icon-names';
import { ICON_ALIASES } from '@lifecorner/angular-ui-kit/icon';
// or, for build tooling:
import iconNames from '@lifecorner/angular-ui-kit/icon-names.json';

isValidIconName('flask');  // true
isValidIconName('beaker'); // false — did you mean 'flask'?
\`\`\`
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<IconComponent>;

export const Default: Story = {
  args: { name: 'home', variant: 'outline', size: 'md', ariaLabel: 'Home' },
};

export const Solid: Story = {
  args: { name: 'heart', variant: 'solid', size: 'md', color: '#ef4444', ariaLabel: 'Favorite' },
};

export const Sizes: Story = {
  name: 'Size Comparison',
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 24px;">
        <div style="text-align: center;">
          <lc-icon name="star" size="xs" [decorative]="true"></lc-icon>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-top: 4px;">xs · 16px</div>
        </div>
        <div style="text-align: center;">
          <lc-icon name="star" size="sm" [decorative]="true"></lc-icon>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-top: 4px;">sm · 20px</div>
        </div>
        <div style="text-align: center;">
          <lc-icon name="star" size="md" [decorative]="true"></lc-icon>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-top: 4px;">md · 24px</div>
        </div>
        <div style="text-align: center;">
          <lc-icon name="star" size="lg" [decorative]="true"></lc-icon>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-top: 4px;">lg · 32px</div>
        </div>
        <div style="text-align: center;">
          <lc-icon name="star" size="xl" [decorative]="true"></lc-icon>
          <div style="font-size: 11px; color: var(--lc-ink-2); margin-top: 4px;">xl · 40px</div>
        </div>
      </div>`,
  }),
};

export const OutlineVsSolid: Story = {
  name: 'Outline vs Solid',
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: auto auto auto; gap: 16px 32px; align-items: center;">
        <div style="font-size: 12px; color: var(--lc-ink-2); font-weight: 600;">Icon</div>
        <div style="font-size: 12px; color: var(--lc-ink-2); font-weight: 600;">Outline</div>
        <div style="font-size: 12px; color: var(--lc-ink-2); font-weight: 600;">Solid</div>
        <span style="font-size: 13px;">Heart</span>
        <lc-icon name="heart" variant="outline" size="md" [decorative]="true"></lc-icon>
        <lc-icon name="heart" variant="solid" size="md" color="#ef4444" [decorative]="true"></lc-icon>
        <span style="font-size: 13px;">Star</span>
        <lc-icon name="star" variant="outline" size="md" [decorative]="true"></lc-icon>
        <lc-icon name="star" variant="solid" size="md" color="#f59e0b" [decorative]="true"></lc-icon>
        <span style="font-size: 13px;">Check Circle</span>
        <lc-icon name="check-circle" variant="outline" size="md" [decorative]="true"></lc-icon>
        <lc-icon name="check-circle" variant="solid" size="md" color="#22c55e" [decorative]="true"></lc-icon>
        <span style="font-size: 13px;">Bell</span>
        <lc-icon name="bell" variant="outline" size="md" [decorative]="true"></lc-icon>
        <lc-icon name="bell" variant="solid" size="md" color="#6366f1" [decorative]="true"></lc-icon>
        <span style="font-size: 13px;">Shield</span>
        <lc-icon name="shield-check" variant="outline" size="md" [decorative]="true"></lc-icon>
        <lc-icon name="shield-check" variant="solid" size="md" color="#208497" [decorative]="true"></lc-icon>
      </div>`,
  }),
};

export const CustomColors: Story = {
  name: 'Custom Colors',
  render: () => ({
    template: `
      <div style="display: flex; gap: 16px; align-items: center;">
        <lc-icon name="check-circle" ariaLabel="Success" variant="solid" size="lg" color="#8EA475"></lc-icon>
        <lc-icon name="exclamation-triangle" ariaLabel="Warning" variant="solid" size="lg" color="#E1A040"></lc-icon>
        <lc-icon name="x-circle" ariaLabel="Error" variant="solid" size="lg" color="#9D0E0E"></lc-icon>
        <lc-icon name="information-circle" ariaLabel="Information" variant="solid" size="lg" color="#208497"></lc-icon>
      </div>`,
  }),
};

/** Browse all installed Tabler icons. Click an icon to copy its name. Use the search field to filter. */
export const AllIcons: Story = {
  name: 'All Icons (Tabler Catalog)',
  render: () => ({
    moduleMetadata: { imports: [IconGalleryComponent] },
    template: `<lc-icon-gallery></lc-icon-gallery>`,
  }),
};

/**
 * Since 3.42: an app under a sub-path tells `lc-icon` where its Tabler set is
 * served.
 */
export const BasePath: Story = {
  name: 'Base Path',
  decorators: [applicationConfig({ providers: [{ provide: LC_ICON_BASE_PATH, useValue: 'tabler-icons/' }] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.42: names outside the inline set are fetched from `LC_ICON_BASE_PATH` (`@lifecorner/angular-ui-kit/icon`, default `\'/tabler-icons\'`) as `${base}/outline/<name>.svg` (`filled/` for solid); a trailing `/` is ignored. An app served under `<base href="/portal/">` provides `{ provide: LC_ICON_BASE_PATH, useValue: \'/portal/tabler-icons\' }`, or a relative value, which the browser resolves against `<base href>`. This story provides the relative `\'tabler-icons/\'` (with a trailing slash): the four glyphs below are not inline and load from it. Inline and registered names never touch the network.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; gap: 16px; align-items: center;">
        <lc-icon name="rocket" size="lg" ariaLabel="rocket"></lc-icon>
        <lc-icon name="flask" size="lg" ariaLabel="flask"></lc-icon>
        <lc-icon name="plant-2" size="lg" ariaLabel="plant-2"></lc-icon>
        <lc-icon name="compass" size="lg" ariaLabel="compass"></lc-icon>
      </div>`,
  }),
};

/**
 * Unknown names no longer vanish silently. A valid name renders its icon; an
 * unknown name (typo or un-aliased Heroicon name) renders a visible dashed "?"
 * placeholder and, in development, logs a `[lc-icon] Unknown icon "…"` warning.
 */
export const UnknownNameFallback: Story = {
  name: 'Unknown Name → Visible Fallback',
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: auto auto; gap: 12px 24px; align-items: center;">
        <span style="font-size: 12px; color: var(--lc-ink-2); font-weight: 600;">Name</span>
        <span style="font-size: 12px; color: var(--lc-ink-2); font-weight: 600;">Rendered</span>
        <span style="font-size: 13px; font-family: monospace;">flask (valid)</span>
        <lc-icon name="flask" size="lg" [decorative]="true"></lc-icon>
        <span style="font-size: 13px; font-family: monospace;">x-mark (alias)</span>
        <lc-icon name="x-mark" size="lg" [decorative]="true"></lc-icon>
        <span style="font-size: 13px; font-family: monospace;">beaker (unknown)</span>
        <lc-icon name="beaker" size="lg" [decorative]="true"></lc-icon>
        <span style="font-size: 13px; font-family: monospace;">table-cells (unknown)</span>
        <lc-icon name="table-cells" size="lg" [decorative]="true"></lc-icon>
      </div>`,
  }),
};

/** Since 4.2: a glyph of the kit stands in for an icon that can't be fetched. */
export const Fallback: Story = {
  decorators: [applicationConfig({ providers: [{ provide: LC_ICON_BASE_PATH, useValue: '/no-icons-here' }] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Since 4.2: `fallback` names a glyph of the kit, or one you registered, for an icon that can't be fetched: the app serves no Tabler folder, the file is missing, or the answer is not an icon. This story points `LC_ICON_BASE_PATH` at a folder that isn't there. The first two names show their fallback in the size and colour of the icon, the third has none and shows the `?` box. The fallback itself is never fetched. Use it where the name comes from data, such as the type of an attachment; the tree view does the same for its files and folders.",
      },
    },
  },
  render: () => ({
    template: `
      <ul style="list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; color: var(--lc-ink); font-size: var(--lc-text-sm);">
        <li style="display: flex; align-items: center; gap: 12px;"><lc-icon name="brand-typescript" fallback="file" [decorative]="true" /><code>brand-typescript</code> fallback "file"</li>
        <li style="display: flex; align-items: center; gap: 12px;"><lc-icon name="brand-figma" fallback="photo" [decorative]="true" /><code>brand-figma</code> fallback "photo"</li>
        <li style="display: flex; align-items: center; gap: 12px;"><lc-icon name="brand-docker" [decorative]="true" /><code>brand-docker</code> without a fallback</li>
      </ul>`,
  }),
};

/**
 * Since 3.3: icons that render without a request — offline, at once and in
 * prerendered HTML. The hand-picked set (looked up by the name as written, so
 * `x-mark` and `check-circle` work) plus the Tabler icons inlined at build time
 * for websites, app shells and sign-in. `isInlineIconName(name)` tells an app
 * or a static site whether a name is in it.
 */
export const InlineSet: Story = {
  name: 'Inline set (since 3.3)',
  render: () => ({
    props: { names: [...Object.keys(INLINE_ICON_SVGS), ...INLINE_TABLER_NAMES] },
    template: `
      <ul style="list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px;">
        @for (name of names; track name) {
          <li style="display: flex; align-items: center; gap: 8px; font: 12px monospace; color: var(--lc-ink-2);">
            <lc-icon [name]="name" size="md" [decorative]="true" />{{ name }}
          </li>
        }
      </ul>`,
  }),
};

/**
 * Since 3.16: `wallet`, `building-bank` and `shield-lock` are in the inline
 * set, so a finance destination in the navigation renders without a request.
 */
export const FinanceIcons: Story = {
  name: 'Finance Icons',
  parameters: {
    docs: {
      description: {
        story:
          '`wallet` (Rechnungen), `building-bank` (Buchhaltung, Verbindungen) and `shield-lock` (Einwilligung) in the five sizes, from the inline set since 3.16. ' +
          'Only `shield-lock` has a filled glyph; `variant="solid"` on `wallet` or `building-bank` requests `filled/<name>.svg`, which Tabler does not have, and shows the placeholder, as for every name without a filled glyph.',
      },
    },
  },
  render: () => ({
    props: { names: ['wallet', 'building-bank', 'shield-lock'], sizes: ['xs', 'sm', 'md', 'lg', 'xl'] },
    template: `
      <div style="display: grid; grid-template-columns: auto repeat(5, auto); gap: 16px 24px; align-items: center; justify-content: start; color: var(--lc-ink);">
        <span></span>
        @for (size of sizes; track size) {
          <span style="font: 11px monospace; color: var(--lc-ink-3);">{{ size }}</span>
        }
        @for (name of names; track name) {
          <span style="font: 12px monospace; color: var(--lc-ink-2);">{{ name }}</span>
          @for (size of sizes; track size) {
            <lc-icon [name]="name" [size]="size" [decorative]="true" />
          }
        }
        <span style="font: 12px monospace; color: var(--lc-ink-2);">shield-lock solid</span>
        @for (size of sizes; track size) {
          <lc-icon name="shield-lock" variant="solid" [size]="size" [decorative]="true" />
        }
      </div>
      <p style="margin: 16px 0 0; max-width: 560px; font-size: 13px; color: var(--lc-ink-2);">
        <code>wallet</code> and <code>building-bank</code> have no filled glyph: <code>variant="solid"</code> shows the placeholder.
      </p>`,
  }),
};

const caption = 'font-size: 11px; color: var(--lc-ink-3); margin-top: 4px; font-family: monospace;';

/**
 * Since 3.6: glyphs registered with `provideLcIcons` render synchronously — in
 * every size and both variants — and only they are bundled.
 */
export const RegisteredIcons: Story = {
  name: 'Registered icons',
  decorators: [
    applicationConfig({
      providers: [provideLcIcons([ICON_HOME, ICON_HOME_SOLID, ICON_MAIL, ICON_CHECK_CIRCLE, ICON_CHECK_CIRCLE_SOLID])],
    }),
  ],
  parameters: {
    docs: {
      description: {
        story:
          'This story registers `ICON_HOME`, `ICON_HOME_SOLID`, `ICON_MAIL`, `ICON_CHECK_CIRCLE` and `ICON_CHECK_CIRCLE_SOLID` (from `@lifecorner/angular-ui-kit/icons`) with `provideLcIcons([...])` in its application config. Glyphs add up along the injector tree: `app.config`, a route\'s `providers` or a component\'s `providers`. An alias finds the glyph of its target (`envelope` → `ICON_MAIL`).',
      },
    },
  },
  render: () => ({
    props: {
      rows: [
        { name: 'home', variant: 'outline', constant: 'ICON_HOME' },
        { name: 'home', variant: 'solid', constant: 'ICON_HOME_SOLID' },
        { name: 'envelope', variant: 'outline', constant: 'ICON_MAIL' },
        { name: 'check-circle', variant: 'outline', constant: 'ICON_CHECK_CIRCLE' },
        { name: 'check-circle', variant: 'solid', constant: 'ICON_CHECK_CIRCLE_SOLID' },
      ],
      sizes: ['xs', 'sm', 'md', 'lg', 'xl'],
      caption,
    },
    template: `
      <div style="display: grid; gap: 12px;">
        @for (row of rows; track row.constant) {
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px;">
          <div style="flex: 0 0 168px; font: 12px monospace; color: var(--lc-ink-2);">{{ row.constant }}<div [style]="caption">{{ row.name }} · {{ row.variant }}</div></div>
          <div style="display: grid; grid-template-columns: repeat(5, 48px); gap: 8px; align-items: center;">
            @for (size of sizes; track size) {
              <div style="display: flex; justify-content: center;"><lc-icon [name]="row.name" [variant]="row.variant" [size]="size" [ariaLabel]="row.name" /></div>
            }
          </div>
          </div>
        }
      </div>`,
  }),
};

/**
 * Since 3.6: with `unregistered: 'placeholder'` an inline name nobody
 * registered shows the placeholder (and warns once) instead of loading the
 * kit's set; a name outside the inline set is fetched as before. Same box.
 */
export const UnregisteredName: Story = {
  name: 'Unregistered name',
  decorators: [applicationConfig({ providers: [provideLcIcons([ICON_HOME], { unregistered: 'placeholder' })] })],
  parameters: {
    docs: {
      description: {
        story:
          '`provideLcIcons([ICON_HOME], { unregistered: \'placeholder\' })`. `home` is registered and renders at once; `sun` is a kit glyph nobody registered: the placeholder, and once per name `[lc-icon] "sun" is not registered. Add ICON_SUN from @lifecorner/angular-ui-kit/icons to provideLcIcons(). Rendering a placeholder instead.` in the console (development and production); `anchor` is not in the inline set and is fetched from the Tabler assets as before. All three boxes are 24 × 24 px. With the default `\'load\'` the kit\'s set loads once instead, and the warning (development only) ends with "Loading the kit\'s icon set instead."',
      },
    },
  },
  render: () => ({
    props: { caption },
    template: `
      <div style="display: flex; gap: 32px; align-items: flex-start;">
        <div style="text-align: center;"><lc-icon name="home" size="md" ariaLabel="home" /><div [style]="caption">home · registered</div></div>
        <div style="text-align: center;"><lc-icon name="sun" size="md" ariaLabel="sun" /><div [style]="caption">sun · placeholder</div></div>
        <div style="text-align: center;"><lc-icon name="anchor" size="md" ariaLabel="anchor" /><div [style]="caption">anchor · fetched</div></div>
      </div>`,
  }),
};

/**
 * Since 3.22: `search` (alias `magnifying-glass`), `lock` (aliases
 * `lock-closed`, `locked`) and `device-tablet` are in the inline set, with
 * their filled glyphs; so are the glyphs lc-log-viewer, lc-code-block,
 * lc-copy-field and lc-kanban-board draw, which those components now register.
 */
export const SearchLockTabletIcons: Story = {
  name: 'Search, Lock and Tablet Icons',
  parameters: {
    docs: {
      description: {
        story:
          '`magnifying-glass` (alias of `search`), `lock` (aliases `lock-closed`, `locked`) and `device-tablet` in the five sizes, outline and solid, from the inline set since 3.22: no request, prerendered. ' +
          'Register them with `ICON_SEARCH`, `ICON_LOCK`, `ICON_DEVICE_TABLET` (and `_SOLID`). Below, the glyphs kit components draw and register themselves: `player-play`, `player-pause` (lc-log-viewer), `clipboard-document` (alias of `clipboard`, lc-log-viewer) and `arrow-down` (lc-log-viewer, and the low priority of lc-kanban-board; no filled glyph).',
      },
    },
  },
  render: () => ({
    props: {
      rows: [
        { name: 'magnifying-glass', variant: 'outline' },
        { name: 'search', variant: 'outline' },
        { name: 'search', variant: 'solid' },
        { name: 'lock', variant: 'outline' },
        { name: 'lock-closed', variant: 'outline' },
        { name: 'lock', variant: 'solid' },
        { name: 'device-tablet', variant: 'outline' },
        { name: 'device-tablet', variant: 'solid' },
      ],
      kitRows: [
        { name: 'player-play', variant: 'outline' },
        { name: 'player-pause', variant: 'outline' },
        { name: 'clipboard-document', variant: 'outline' },
        { name: 'arrow-down', variant: 'outline' },
      ],
      sizes: ['xs', 'sm', 'md', 'lg', 'xl'],
      caption,
    },
    template: `
      <div style="display: grid; grid-template-columns: max-content repeat(5, auto); gap: 12px 8px; align-items: center; justify-content: start; color: var(--lc-ink);">
        @for (row of rows; track $index) {
          <div style="font: 12px monospace; color: var(--lc-ink-2);">{{ row.name }}<div style="font-size: 11px; color: var(--lc-ink-3);">{{ row.variant }}</div></div>
          @for (size of sizes; track size) {
            <lc-icon [name]="row.name" [variant]="row.variant" [size]="size" [decorative]="true" />
          }
        }
        <div style="grid-column: 1 / -1; font: 11px monospace; color: var(--lc-ink-3);">── kit components ──</div>
        @for (row of kitRows; track $index) {
          <div style="font: 12px monospace; color: var(--lc-ink-2);">{{ row.name }}<div style="font-size: 11px; color: var(--lc-ink-3);">{{ row.variant }}</div></div>
          @for (size of sizes; track size) {
            <lc-icon [name]="row.name" [variant]="row.variant" [size]="size" [decorative]="true" />
          }
        }
      </div>`,
  }),
};

/**
 * Since 3.22: registered icons in placeholder mode. The app registers `ICON_LOCK` and
 * `ICON_DEVICE_TABLET` with `unregistered: 'placeholder'`; the alias
 * `lock-closed` finds `ICON_LOCK`. No placeholder.
 */
export const RegisteredWithPlaceholderMode: Story = {
  name: 'Lock and Tablet, Registered (placeholder mode)',
  decorators: [
    applicationConfig({ providers: [provideLcIcons([ICON_LOCK, ICON_DEVICE_TABLET], { unregistered: 'placeholder' })] }),
  ],
  parameters: {
    docs: {
      description: {
        story:
          '`provideLcIcons([ICON_LOCK, ICON_DEVICE_TABLET], { unregistered: \'placeholder\' })`. A decorative `lock` beside the text „Nur für dich“, `lock-closed` (alias, finds `ICON_LOCK`) labelled "Gesperrt" and `device-tablet` labelled "Tablet": each draws its glyph. Decorative icons are `aria-hidden`; labelled ones are `role="img"` with their name. An app that draws `lock` without registering `ICON_LOCK` gets the placeholder and a console warning naming the constant.',
      },
    },
  },
  render: () => ({
    props: { caption },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px; color: var(--lc-ink);">
        <p style="display: flex; align-items: center; gap: 6px; margin: 0; font-size: 14px; color: var(--lc-ink-2);"><lc-icon name="lock" size="xs" [decorative]="true" />Nur für dich</p>
        <div style="display: flex; gap: 32px; align-items: flex-start;">
          <div style="text-align: center;"><lc-icon name="lock-closed" size="md" ariaLabel="Gesperrt" /><div [style]="caption">lock-closed · ICON_LOCK</div></div>
          <div style="text-align: center;"><lc-icon name="device-tablet" size="md" ariaLabel="Tablet" /><div [style]="caption">device-tablet · ICON_DEVICE_TABLET</div></div>
        </div>
      </div>`,
  }),
};

/**
 * Since 3.40: the glyphs of the areas on a public website, registered as
 * constants, at 20 and 24 px, labelled; on the page and on a hero band (the
 * icon takes the text colour).
 */
export const AreaIcons: Story = {
  name: 'Area Icons',
  decorators: [
    applicationConfig({
      providers: [
        provideLcIcons([ICON_SHOPPING_BAG, ICON_TARGET, ICON_HEART, ICON_HEART_SOLID, ICON_GIFT, ICON_GIFT_SOLID], { unregistered: 'placeholder' }),
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        story:
          '`shopping-bag` (material), `target` (goals), `heart` (favourites) and `gift` (events) are in the inline set since 3.40: no request, prerendered. Register them with `ICON_SHOPPING_BAG`, `ICON_TARGET`, `ICON_HEART` and `ICON_GIFT`; Tabler has filled `heart` and `gift`, so `ICON_HEART_SOLID` and `ICON_GIFT_SOLID` exist too. ' +
          'Each glyph at `sm` (20 px) and `md` (24 px), labelled (`role="img"` with its name; without a label pass `decorative`). On the band the glyphs take the white text colour.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [HeroComponent] },
    props: {
      glyphs: [
        { name: 'shopping-bag', variant: 'outline', label: 'Material', constant: 'ICON_SHOPPING_BAG' },
        { name: 'target', variant: 'outline', label: 'Ziele', constant: 'ICON_TARGET' },
        { name: 'heart', variant: 'outline', label: 'Favoriten', constant: 'ICON_HEART' },
        { name: 'gift', variant: 'outline', label: 'Wichtige Kontakte', constant: 'ICON_GIFT' },
        { name: 'heart', variant: 'solid', label: 'Favoriten', constant: 'ICON_HEART_SOLID' },
        { name: 'gift', variant: 'solid', label: 'Wichtige Kontakte', constant: 'ICON_GIFT_SOLID' },
      ],
      caption,
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; color: var(--lc-ink);">
        <ul style="list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 16px;">
          @for (g of glyphs; track g.constant) {
            <li style="display: flex; align-items: center; gap: 8px;">
              <lc-icon [name]="g.name" [variant]="g.variant" size="sm" [ariaLabel]="g.label" />
              <lc-icon [name]="g.name" [variant]="g.variant" size="md" [ariaLabel]="g.label" />
              <div style="font: 12px monospace; color: var(--lc-ink-2);">{{ g.constant }}<div [style]="caption">{{ g.label }}</div></div>
            </li>
          }
        </ul>
        <lc-hero title="Bereiche" size="sm" [headingLevel]="2">
          <ul style="list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 16px;">
            @for (g of glyphs; track g.constant) {
              <li style="display: flex; align-items: center; gap: 6px;">
                <lc-icon [name]="g.name" [variant]="g.variant" size="sm" [ariaLabel]="g.label" />
                <lc-icon [name]="g.name" [variant]="g.variant" size="md" [ariaLabel]="g.label" />
              </li>
            }
          </ul>
        </lc-hero>
      </div>`,
  }),
};

const NAVIGATION_CONSTANTS = [
  ICON_CHECKLIST,
  ICON_STACK_2,
  ICON_STACK_2_SOLID,
  ICON_CAR,
  ICON_CAR_SOLID,
  ICON_CURRENCY_EURO,
  ICON_ADJUSTMENTS_HORIZONTAL,
  ICON_ADJUSTMENTS_HORIZONTAL_SOLID,
];

/** The rows of *Navigation Icons*: outline and filled at `sm` and `md`. */
@Component({
  selector: 'lc-navigation-icon-rows',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: block; min-width: 0;' },
  template: `
    <ul style="list-style: none; margin: 0; padding: 0; display: grid; gap: 16px;">
      @for (row of rows; track row.name) {
        <li style="display: flex; align-items: center; gap: 8px; min-width: 0;">
          @for (variant of row.variants; track variant) {
            <lc-icon [name]="row.name" [variant]="variant" size="sm" [decorative]="true" />
            <lc-icon [name]="row.name" [variant]="variant" size="md" [decorative]="true" />
          }
          <div style="min-width: 0; overflow-wrap: anywhere;">
            {{ row.label }}
            <div style="font: var(--lc-font-size-xs) monospace; color: var(--lc-ink-2);">{{ row.name }}</div>
          </div>
        </li>
      }
    </ul>
  `,
})
class NavigationIconRowsComponent {
  protected readonly rows: { label: string; name: string; variants: IconVariant[] }[] = [
    { label: 'Tasks', name: 'checklist', variants: ['outline'] },
    { label: 'Materials', name: 'stack-2', variants: ['outline', 'solid'] },
    { label: 'Vehicles', name: 'car', variants: ['outline', 'solid'] },
    { label: 'Costs', name: 'currency-euro', variants: ['outline'] },
    { label: 'Display settings', name: 'adjustments-horizontal', variants: ['outline', 'solid'] },
  ];
}

/** The same rows in an app that registers the glyphs it draws. */
@Component({
  selector: 'lc-registered-navigation-icons',
  standalone: true,
  imports: [NavigationIconRowsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: block; min-width: 0;' },
  providers: [provideLcIcons(NAVIGATION_CONSTANTS, { unregistered: 'placeholder' })],
  template: `<lc-navigation-icon-rows />`,
})
class RegisteredNavigationIconsComponent {}

/** Since 4.1: the glyphs of a company workspace, by name and from their constants. */
export const NavigationIcons: Story = {
  name: 'Navigation Icons',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1 `car`, `currency-euro` and `adjustments-horizontal` are in the inline set, beside `checklist` and `stack-2` (since 4.0): the glyphs of tasks, materials, vehicles, costs and display settings in a workspace, without a request and in prerendered HTML. On the left by name alone; on the right registered from their constants, `provideLcIcons([ICON_CAR, …], { unregistered: \'placeholder\' })`. Each at `sm` (20 px) and `md` (24 px), then filled where Tabler has a filled glyph (`ICON_CAR_SOLID`, `ICON_ADJUSTMENTS_HORIZONTAL_SOLID`, `ICON_STACK_2_SOLID`); `checklist` and `currency-euro` have none. A glyph an app registers under one of these names wins over the one of the kit.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [NavigationIconRowsComponent, RegisteredNavigationIconsComponent] },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(256px, 100%), 1fr)); gap: 24px; color: var(--lc-ink); font-size: var(--lc-font-size-sm);">
        <section>
          <h3 style="margin: 0 0 16px; font-size: var(--lc-font-size-sm);">By name</h3>
          <lc-navigation-icon-rows />
        </section>
        <section>
          <h3 style="margin: 0 0 16px; font-size: var(--lc-font-size-sm);">Registered from constants</h3>
          <lc-registered-navigation-icons />
        </section>
      </div>`,
  }),
};

/** Upper snake case of the 3.5.1 key, `_SOLID` for the solid glyph. */
const constantOf = (name: string, variant: string) =>
  `ICON_${name.toUpperCase().replace(/-/g, '_')}${variant === 'solid' ? '_SOLID' : ''}`;

/**
 * Since 3.6: every constant of `@lifecorner/angular-ui-kit/icons` with its
 * glyph — "which constant do I need for this name?".
 */
export const IconConstants: Story = {
  name: 'Icon constants',
  decorators: [applicationConfig({ providers: [provideLcIcons(BUNDLED_ICONS)] })],
  parameters: {
    docs: {
      description: {
        story:
          'All 204 constants (`BUNDLED_ICONS` registers them all — for tests or a page that really shows every glyph; an app that imports it bundles all of them). A name that is an alias finds the constant of its target: `x-circle` → `ICON_CIRCLE_X`, `envelope` → `ICON_MAIL`, `cog-6-tooth` → `ICON_SETTINGS`.',
      },
    },
  },
  render: () => ({
    props: { icons: BUNDLED_ICONS.map((icon) => ({ ...icon, constant: constantOf(icon.name, icon.variant) })), caption },
    template: `
      <ul style="list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr)); gap: 12px;">
        @for (icon of icons; track icon.constant) {
          <li style="display: flex; align-items: center; gap: 10px; min-width: 0;">
            <lc-icon [name]="icon.name" [variant]="icon.variant" size="md" [decorative]="true" />
            <div style="font: 12px monospace; color: var(--lc-ink-2); min-width: 0; overflow-wrap: anywhere;">{{ icon.constant }}<div [style]="caption">{{ icon.name }} · {{ icon.variant }}</div></div>
          </li>
        }
      </ul>`,
  }),
};

/**
 * Since 3.11.1: with the default colour lc-icon renders no `style` attribute.
 * The box takes its size from the `icon-<size>` class and the glyph its colour
 * from the parent's text (`color: inherit` in the stylesheet), so it renders
 * under a `style-src 'self'` CSP. A custom `color` is the one opt-in that
 * writes an inline colour.
 */
export const InheritedColor: Story = {
  name: 'Inherited color, no inline style (since 3.11.1)',
  parameters: {
    docs: {
      description: {
        story:
          "Since 3.11.1: every icon here but the last two has the default `color` and renders **no `style` attribute** on `lc-icon`, its box or its `<svg>`, so a website under `style-src 'self'` (no `unsafe-inline`, no hashes) shows it as designed, before and after hydration. The size comes from the `icon-<size>` class (16 / 20 / 24 / 32 / 40 px) and the svg's `width`/`height` attributes; the colour from the parent: the page ink, secondary text, a link (`--lc-mark`) and error ink set by a class on the row. In forced-colors mode the glyph follows CanvasText, or LinkText in a link. The last two pass `color` (`var(--lc-mark)`, `#FF5733`): an inline colour on the svg, set through CSSOM, which that CSP allows in the browser; in prerendered HTML it is a `style` attribute, which it blocks until the app hydrates. Under a strict CSP, colour the icon from your stylesheet instead, as the rows above do.",
      },
    },
  },
  render: () => ({
    props: {
      sizes: [
        { size: 'xs', px: 16 },
        { size: 'sm', px: 20 },
        { size: 'md', px: 24 },
        { size: 'lg', px: 32 },
        { size: 'xl', px: 40 },
      ],
    },
    template: `
      <div class="ic-demo">
        <div class="ic-demo__sizes">
          @for (s of sizes; track s.size) {
            <div class="ic-demo__size"><lc-icon name="star" [size]="s.size" [decorative]="true" /><div class="ic-demo__caption">{{ s.size }} · {{ s.px }}px</div></div>
          }
        </div>
        <div class="ic-demo__row ic-demo__row--secondary"><lc-icon name="information-circle" [decorative]="true" />Secondary text: the icon takes the parent's colour</div>
        <div class="ic-demo__row"><a class="ic-demo__link" href="#"><lc-icon name="external-link" size="sm" [decorative]="true" />A link: the icon follows the link colour</a></div>
        <div class="ic-demo__row ic-demo__row--error"><lc-icon name="exclamation-triangle" [decorative]="true" />Error ink, set by a class on the row</div>
        <div class="ic-demo__row">
          <lc-icon name="check-circle" variant="solid" color="var(--lc-mark)" ariaLabel="Done (primary-500)" />
          <lc-icon name="check-circle" variant="solid" color="#FF5733" ariaLabel="Done (#FF5733)" />
          <span class="ic-demo__caption">color="…": inline colour through CSSOM; a style attribute in prerendered HTML</span>
        </div>
      </div>
      <style>
        .ic-demo { display: flex; flex-direction: column; gap: 16px; color: var(--lc-ink); font-size: 14px; }
        .ic-demo__sizes { display: flex; flex-wrap: wrap; align-items: center; gap: 24px; }
        .ic-demo__size { text-align: center; }
        .ic-demo__row { display: flex; align-items: center; gap: 8px; }
        .ic-demo__row--secondary { color: var(--lc-ink-2); }
        .ic-demo__row--error { color: var(--lc-tone-danger); }
        .ic-demo__link { display: inline-flex; align-items: center; gap: 8px; color: var(--lc-mark); }
        .ic-demo__caption { font-size: 12px; color: var(--lc-ink-2); margin-top: 4px; }
      </style>`,
  }),
};

/** Since 3.43: an 18 px icon through the size hook. */
export const SizeHook: Story = {
  name: 'Size Hook',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.43: `--lc-icon-size` set on the `lc-icon` element sizes its box, here `style="--lc-icon-size: 18px"` on `size="sm"` icons in a dense rail. The drawn icon is 18 × 18 px; the svg\'s `width`/`height` attributes keep the size (20px), `lc-icon` writes no style of its own, and nothing moves in the prerendered HTML (the size is CSS). Right: the references at `sm` (20) and `xs` (16), and a wrapper with `--lc-icon-size: 18px` whose icon stays at 20 px: the hook does not inherit (in Firefox before 128 it does). Without the hook every size is as before.',
      },
    },
  },
  render: () => ({
    props: {
      rows: [
        { icon: 'briefcase', label: 'Arbeitsbereich' },
        { icon: 'list-check', label: 'Vorgänge' },
        { icon: 'users', label: 'Kunden' },
        { icon: 'chart-bar', label: 'Berichte' },
        { icon: 'settings', label: 'Einstellungen' },
      ],
    },
    template: `
      <div lang="de" class="ic-hook">
        <ul class="ic-hook__rail lc-frame" aria-label="Navigation (18 px)">
          @for (row of rows; track row.icon) {
            <li class="ic-hook__row"><lc-icon [name]="row.icon" size="sm" style="--lc-icon-size: 18px" [decorative]="true" />{{ row.label }}</li>
          }
        </ul>
        <div class="ic-hook__refs">
          <div class="ic-hook__ref"><lc-icon name="briefcase" size="sm" [decorative]="true" /><span>sm · 20 px</span></div>
          <div class="ic-hook__ref"><lc-icon name="briefcase" size="sm" style="--lc-icon-size: 18px" [decorative]="true" /><span>sm + Hook · 18 px</span></div>
          <div class="ic-hook__ref"><lc-icon name="briefcase" size="xs" [decorative]="true" /><span>xs · 16 px</span></div>
          <div class="ic-hook__ref" style="--lc-icon-size: 18px"><lc-icon name="briefcase" size="sm" [decorative]="true" /><span>Hook am Container · bleibt 20 px</span></div>
        </div>
      </div>
      <style>
        .ic-hook { display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; color: var(--lc-ink); font-size: var(--lc-text-sm); }
        .ic-hook__rail { list-style: none; margin: 0; padding: 4px 0; width: 200px; border-radius: var(--lc-radius-control); }
        .ic-hook__row { display: flex; align-items: center; gap: 8px; min-height: 30px; padding: 0 12px; }
        .ic-hook__refs { display: flex; flex-direction: column; gap: 12px; }
        .ic-hook__ref { display: flex; align-items: center; gap: 8px; color: var(--lc-ink-2); }
      </style>`,
  }),
};

/** Since 4.1: an icon that points sideways follows the direction of the text. */
export const MirrorInRtl: Story = {
  name: 'Mirror In RTL',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `mirrorInRtl` turns the glyph round where the text runs from right to left. `arrow-right` with and without it, in `dir="ltr"` and in `dir="rtl"`: only the arrow with the input in the right-to-left row points to the left, the way that page is read. Use it for an icon that points sideways, such as an arrow to the next page. An icon without a direction (a gear, a clock) needs nothing, and the arrows the kit draws itself are mirrored already. In a menu, `iconMirrorInRtl` of the item does the same (Navigation/Menu, *Mirrored Icon RTL*).',
      },
    },
  },
  render: () => ({
    props: { rows: ['ltr', 'rtl'], caption },
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px; color: var(--lc-ink);">
        @for (dir of rows; track dir) {
          <div [attr.dir]="dir" style="display: flex; flex-wrap: wrap; gap: 24px;">
            <div><lc-icon name="arrow-right" [mirrorInRtl]="true" [decorative]="true" /><div [style]="caption">{{ dir }} · mirrorInRtl</div></div>
            <div><lc-icon name="arrow-right" [decorative]="true" /><div [style]="caption">{{ dir }} · without it</div></div>
          </div>
        }
      </div>`,
  }),
};
