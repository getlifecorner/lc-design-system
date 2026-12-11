import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { fn, expect, userEvent, within } from 'storybook/test';
import { ButtonComponent } from './button.component';
import { ButtonLinkComponent } from './button-link.component';
import { IconComponent } from '../icon/icon.component';
import { HeroComponent } from '../hero/hero.component';
import { ProgressBarComponent } from '../progress-bar/progress-bar.component';
import { MenuComponent } from '../menu/menu.component';
import { CheckboxComponent } from '../checkbox/checkbox.component';
import { CheckboxGroupComponent } from '../checkbox/checkbox-group.component';

const meta: Meta<ButtonComponent> = {
  title: 'Components/Button',
  component: ButtonComponent,
  parameters: {
    docs: {
      description: {
        component: `
The Button component is the primary interactive element for triggering actions.
It supports multiple variants, sizes, states, and slots for icons.

**Key Features:**
- 11 visual variants for different contexts, including \`inverse\` for the dark \`lc-hero\` bands (since 3.13), the quieter \`inverse-outline\` beside it (since 3.36) and the text link \`inverse-ghost\` (since 3.56)
- A shorter visible label below 768 px, \`shortLabel\` (since 3.56; the accessible name stays the full label)
- 4 sizes (xs, sm, md, lg)
- Loading state with spinner; since 3.17 a loading button keeps focus (\`aria-disabled\`, clicks ignored)
- Icon slots (before/after)
- Full-width option
- Accessible with ARIA attributes
- Labels wrap onto centred lines when there is no room (since 3.3; WCAG 1.4.4 and 1.4.10), as on \`a[lcButton]\`
- Only colours and the shadow animate (150 ms); padding, font size and size change at once, so a button never grows on load (G-41)

**Navigation?** Use a link, not a button: \`<a lcButton href="…">\` gives an anchor the
same variants and sizes and works without JavaScript (see **Components / Button Link**).
        `,
      },
    },
  },
  args: {
    clicked: fn(),
    focused: fn(),
    blurred: fn(),
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'link', 'danger', 'warning', 'info', 'inverse', 'inverse-outline', 'inverse-ghost'],
      description:
        'Visual style variant. `inverse` (3.13, G-WL1): a white pill with dark ink and a white focus ring for dark, coloured or image backgrounds that don\'t follow the theme, such as the default `lc-hero` bands; the same in both themes. CSS hook `--lc-button-inverse-fg` (default `#0d353d`) sets its ink. `inverse-outline` (3.36): the quieter action beside it on the same bands, white text and border on a dark translucent fill. `inverse-ghost` (3.56, G-OP19): the text link on the same bands and on a dark header, white text and icons without fill or border; hover and active add a 24 % / 36 % #111827 tint and an underline',
      table: { defaultValue: { summary: 'primary' } },
    },
    tone: {
      control: 'inline-radio',
      options: ['neutral', 'primary'],
      description:
        "3.15: the colour of `variant=\"outline\"`. `'neutral'`: as before. `'primary'`: border `--color-primary-600`, text `--color-primary-700` (≥ 7.86:1 text, ≥ 5.34:1 border in both themes), hover `--color-surface-selected`, pressed `--color-primary-200`. Ignored on the other variants",
      table: { defaultValue: { summary: "'neutral'" } },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Button size',
      table: { defaultValue: { summary: 'md' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Natively disabled: the button leaves the focus order and ignores clicks. For a busy state that keeps focus, use `loading`',
      table: { defaultValue: { summary: 'false' } },
    },
    loading: {
      control: 'boolean',
      description:
        '3.17: shows a spinner and ignores clicks, Enter and Space (no `clicked`, no form submit) while keeping focus: `aria-disabled="true"` and `aria-busy="true"` instead of the native `disabled`. Same look (50 % opacity, no hover). The page announces the outcome (a live region); with `disabled` too, the native `disabled` wins',
      table: { defaultValue: { summary: 'false' } },
    },
    ariaDescribedBy: {
      control: 'text',
      description:
        '3.26 (gap row 7): id, or space-separated ids, of elements that describe the button, set as `aria-describedby` on the inner `<button>`. A screen reader reads the name and then their text, also while `disabled` or `loading`: tie a visible reason line to a disabled button. `disabledReason` stays a tooltip for pointers. Empty renders no attribute; the kit does not check the ids',
      table: { defaultValue: { summary: "''" } },
    },
    ariaPressed: {
      control: 'select',
      options: [null, true, false, 'mixed'],
      description:
        '3.42 (usm-x row 3): `aria-pressed` on the inner `<button>` for a toggle (`false` renders `"false"`); `null` renders none. 3.48 (usm-x row 70): `true` on `outline` or `ghost` draws a pressed look (the selected tint, primary ink, a 2 px primary border; Highlight in forced colours); hooks `--lc-button-pressed-bg`, `-fg`, `-border`, `--lc-button-pressed-hover-bg`. Other variants: bind `variant`',
      table: { defaultValue: { summary: 'null' } },
    },
    ariaExpanded: {
      control: 'select',
      options: [null, true, false],
      description:
        '3.42: `aria-expanded` on the inner `<button>` (a disclosure or popup trigger); `null` renders none. Inside `lc-menu` leave it unset: the menu sets it',
      table: { defaultValue: { summary: 'null' } },
    },
    ariaHasPopup: {
      control: 'select',
      options: [null, true, false, 'menu', 'listbox', 'tree', 'grid', 'dialog'],
      description: '3.42: `aria-haspopup` on the inner `<button>`; `null` renders none. Not needed inside `lc-menu`',
      table: { defaultValue: { summary: 'null' } },
    },
    ariaControls: {
      control: 'text',
      description: '3.42: id(s) for `aria-controls` on the inner `<button>` (the panel it opens); empty renders none',
      table: { defaultValue: { summary: "''" } },
    },
    fullWidth: {
      control: 'select',
      options: [false, true, 'mobile'],
      description:
        "Stretches the button to its container's width. `'mobile'` (3.60, life-os G-WP1): full width below 481 px viewport width, natural from 481 px (the mail rule); CSS only, so prerendered HTML is right",
      table: { type: { summary: "boolean | 'mobile'" }, defaultValue: { summary: 'false' } },
    },
    iconOnly: { control: 'boolean', description: 'Renders as a square icon-only button' },
    flush: {
      control: 'boolean',
      description:
        '3.9 (AS-26): drops the inline padding so a `variant="link"` button sits flush with the content edge; it keeps its height and a 44 × 44 px minimum target. The label starts at the edge; `--lc-btn-flush-align: end` puts it at the end edge (a link at the end of a row). Ignored on other variants and with `iconOnly`',
      table: { defaultValue: { summary: 'false' } },
    },
    type: {
      control: 'select',
      options: ['button', 'submit', 'reset'],
      description: 'HTML button type attribute',
      table: { defaultValue: { summary: 'button' } },
    },
    shape: {
      control: 'inline-radio',
      options: ['pill', 'row'],
      description:
        '3.44 (usm-x row 27): `row` makes the button the body of a row: full width, start-aligned, inherited font and ink, no fill, border or hover fill, radius `--border-radius-sm`, inset focus ring. Overrides `size` padding/font, `inline`, `flush`, `iconOnly`, `fullWidth`. Hooks `--lc-button-row-padding` (default `var(--spacing-2) var(--spacing-3)`) and `--lc-button-row-min-height` (default `44px`)',
      table: { defaultValue: { summary: 'pill' } },
    },
    accessKey: {
      control: 'text',
      description: '3.44 (usm-x row 29): `accesskey` on the inner `<button>`; empty renders none. Pair it with `ariaKeyShortcuts`',
      table: { defaultValue: { summary: "''" } },
    },
    ariaKeyShortcuts: {
      control: 'text',
      description: '3.44: `aria-keyshortcuts` on the inner `<button>` (e.g. `Alt+Shift+S`); empty renders none',
      table: { defaultValue: { summary: "''" } },
    },
    shortLabel: {
      control: 'text',
      description:
        '3.56 (G-OP17): a shorter visible label below a 768 px viewport (CSS only, right in prerendered HTML), e.g. "Warteliste" for "Auf die Warteliste". The accessible name stays the full label (or `ariaLabel`) at every width: the short text is `aria-hidden`, the full label visually hidden but read. For an abbreviation ("EN") set an `ariaLabel` with both, e.g. "Open this page in English, EN" (not in parentheses). Ignored with `iconOnly`; blank = none',
      table: { defaultValue: { summary: "''" } },
    },
    clicked: { action: 'clicked', description: 'Emitted when the button is clicked' },
    focused: { action: 'focused', description: 'Emitted when the button receives focus' },
    blurred: { action: 'blurred', description: 'Emitted when the button loses focus' },
  },
};

export default meta;
type Story = StoryObj<ButtonComponent>;

// --- Basic Variants ---

export const Primary: Story = {
  args: { variant: 'primary', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-button [variant]="variant" [size]="size" (clicked)="clicked($event)" (focused)="focused($event)" (blurred)="blurred($event)">Save Changes</lc-button>`,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: /save changes/i });
    await userEvent.click(button);
    await expect(args['clicked']).toHaveBeenCalled();
  },
};

export const Secondary: Story = {
  args: { variant: 'secondary', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-button [variant]="variant" [size]="size" (clicked)="clicked($event)" (focused)="focused($event)" (blurred)="blurred($event)">Learn More</lc-button>`,
  }),
};

export const Outline: Story = {
  args: { variant: 'outline', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-button [variant]="variant" [size]="size" (clicked)="clicked($event)" (focused)="focused($event)" (blurred)="blurred($event)">Edit Profile</lc-button>`,
  }),
};

export const Ghost: Story = {
  args: { variant: 'ghost', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-button [variant]="variant" [size]="size" (clicked)="clicked($event)" (focused)="focused($event)" (blurred)="blurred($event)">Cancel</lc-button>`,
  }),
};

export const LinkButton: Story = {
  name: 'Link',
  args: { variant: 'link', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-button [variant]="variant" [size]="size" (clicked)="clicked($event)" (focused)="focused($event)" (blurred)="blurred($event)">View Documentation</lc-button>`,
  }),
};

export const InlineLink: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`inline` makes the button flow with the surrounding text and inherit its typography — for links inside copy, linked counters and clickable row titles. Pair with `variant="link"`. Since 3.6 (AS-19, WCAG 1.4.1) it is underlined at rest, so it differs from the text by more than colour; hover makes the line thicker. `--lc-btn-inline-text-decoration` (default `underline`) switches the line off outside running text.',
      },
    },
  },
  render: () => ({
    template: `
      <p style="max-width: 48ch; font-size: 14px; line-height: 1.6;">
        Im aktuellen Sprint sind
        <lc-button variant="link" [inline]="true">3 Vorhaben blockiert</lc-button>
        und <lc-button variant="link" [inline]="true">2 warten auf Review</lc-button>.
      </p>
      <h4 style="margin: 16px 0 0; font-size: 16px; font-weight: 600;">
        <lc-button variant="link" [inline]="true" style="--lc-button-link-fg: inherit;">Clickable row title</lc-button>
      </h4>`,
  }),
};

/**
 * 3.6 (AS-19): outside running text — a linked counter in a table cell, a
 * clickable row title — the underline can go: `--lc-btn-inline-text-decoration: none`.
 */
export const InlineWithoutUnderline: Story = {
  name: 'Inline without underline',
  argTypes: {
    // The hook, documented here (it is CSS, not an input).
    '--lc-btn-inline-text-decoration': {
      control: false,
      description:
        'CSS hook on `lc-button` / `a[lcButton]` with `inline`: the `text-decoration` of the inline link. Set it to `none` for a non-text use such as a linked counter in a table cell; hover then underlines it. Keep the default in running text (WCAG 1.4.1).',
      table: { category: 'CSS hooks', defaultValue: { summary: 'underline' } },
    },
  } as Meta<ButtonComponent>['argTypes'],
  parameters: {
    docs: {
      description: {
        story:
          'Linked counters in a table, with `--lc-btn-inline-text-decoration: none` on the table. Only outside running text: there the cell, the column and the number already say "this is a control", and a line under every count would be noise. In a sentence keep the underline (AS-19, WCAG 1.4.1).',
      },
    },
  },
  render: () => ({
    template: `
      <table style="--lc-btn-inline-text-decoration: none; border-collapse: collapse; font-size: 14px; min-width: 280px;">
        <thead>
          <tr>
            <th style="text-align: left; padding: 8px 12px; border-bottom: 1px solid var(--color-border); color: var(--color-text-secondary); font-weight: 600;">Liste</th>
            <th style="text-align: right; padding: 8px 12px; border-bottom: 1px solid var(--color-border); color: var(--color-text-secondary); font-weight: 600;">Offen</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 8px 12px; border-bottom: 1px solid var(--color-border); color: var(--color-text-primary);">Einkauf</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid var(--color-border); text-align: right;"><lc-button variant="link" [inline]="true" ariaLabel="12 offene Einträge in Einkauf">12</lc-button></td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; border-bottom: 1px solid var(--color-border); color: var(--color-text-primary);">Haushaltsaufgaben</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid var(--color-border); text-align: right;"><lc-button variant="link" [inline]="true" ariaLabel="3 offene Einträge in Haushaltsaufgaben">3</lc-button></td>
          </tr>
        </tbody>
      </table>`,
  }),
};

/**
 * 3.9 (AS-26): `flush` on a `variant="link"` button: the label starts at the
 * content edge, the height (46.5 px at `lg`) and the 44 × 44 px minimum target
 * stay. Default, disabled and loading (the spinner at the edge).
 */
export const FlushLink: Story = {
  name: 'Flush link',
  args: { variant: 'link', size: 'lg', flush: true },
  argTypes: {
    // The hook, documented here (it is CSS, not an input).
    '--lc-btn-flush-align': {
      control: false,
      description:
        'CSS hook on `lc-button` / `a[lcButton]` with `flush`: the edge the label sits on, `start` or `end`. `end` puts the label and every wrapped line at the end edge, for a button at the end of a row (`justify-content: space-between`). It inherits: set it on the `lc-button` host or an ancestor, no `::ng-deep`. The end-edge row is in Button Link › Flush.',
      table: { category: 'CSS hooks', defaultValue: { summary: 'start' } },
    },
  } as Meta<ButtonComponent>['argTypes'],
  parameters: {
    docs: {
      description: {
        story:
          '`lc-button variant="link" size="lg" [flush]="true"` under a paragraph in a 312 px column: default, `disabled` (opacity 0.5) and `loading`. All three start at the paragraph\'s x. Hover underlines the label, `:focus-visible` draws the 2 px ring with a 10 px radius, 4 px past the edge.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="width: 312px; display: flex; flex-direction: column; align-items: flex-start; gap: 4px;">
        <p style="margin: 0 0 8px; font-size: 16px; line-height: 1.5; color: var(--color-text-primary);">Wir haben dir einen Code geschickt.</p>
        <lc-button [variant]="variant" [size]="size" [flush]="flush" (clicked)="clicked($event)">Code erneut senden</lc-button>
        <lc-button [variant]="variant" [size]="size" [flush]="flush" [disabled]="true" disabledReason="Erst in 30 Sekunden wieder möglich">Code erneut senden</lc-button>
        <lc-button [variant]="variant" [size]="size" [flush]="flush" [loading]="true">Code wird gesendet</lc-button>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole('button');
    await expect(buttons).toHaveLength(3);
    for (const button of buttons) await expect(button.classList.contains('btn-flush')).toBe(true);
  },
};

export const Danger: Story = {
  args: { variant: 'danger', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-button [variant]="variant" [size]="size" (clicked)="clicked($event)" (focused)="focused($event)" (blurred)="blurred($event)">Delete Account</lc-button>`,
  }),
};

export const Warning: Story = {
  args: { variant: 'warning', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-button [variant]="variant" [size]="size" (clicked)="clicked($event)" (focused)="focused($event)" (blurred)="blurred($event)">Reset Settings</lc-button>`,
  }),
};

export const InfoButton: Story = {
  name: 'Info',
  args: { variant: 'info', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-button [variant]="variant" [size]="size" (clicked)="clicked($event)" (focused)="focused($event)" (blurred)="blurred($event)">Show Details</lc-button>`,
  }),
};

export const Inverse: Story = {
  name: 'Inverse (G-WL1)',
  parameters: {
    docs: {
      description: {
        story:
          '3.13 (G-WL1): `variant="inverse"` is a white pill with dark ink (`#0d353d`) and a white focus ring, for dark, coloured or image backgrounds that don\'t follow the theme, such as the default `lc-hero` bands. It looks the same in both themes. On every band the label reads 13.17:1 on the pill, the pill and the two-tone ring at least 4.58:1. It also passes on the neutral, info, accent-purple and accent-violet bands; not on light backgrounds. Use `lg` (48.5 px) for the 44 px target. CSS hook `--lc-button-inverse-fg` (default `#0d353d`) sets the ink. In forced colours the border becomes `ButtonText`.',
      },
    },
  },
  args: { variant: 'inverse', size: 'lg' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [HeroComponent, IconComponent] },
    template: `
      <lc-hero title="Lightweight, private, yours" color="primary" size="sm">
        <p style="margin: 0;">The inverse button on the teal band.</p>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px;">
          <lc-button [variant]="variant" [size]="size" (clicked)="clicked($event)" (focused)="focused($event)" (blurred)="blurred($event)">To the waitlist</lc-button>
          <lc-button [variant]="variant" [size]="size" (clicked)="clicked($event)">
            <lc-icon slot="icon-before" name="plus" size="sm" [decorative]="true"></lc-icon>
            Zur Warteliste
          </lc-button>
          <lc-button [variant]="variant" [size]="size" [loading]="true">Sending…</lc-button>
          <lc-button [variant]="variant" [size]="size" [disabled]="true">Not available</lc-button>
          <lc-button [variant]="variant" [size]="size" [iconOnly]="true" ariaLabel="Add" (clicked)="clicked($event)">
            <lc-icon name="plus" size="sm" [decorative]="true"></lc-icon>
          </lc-button>
        </div>
      </lc-hero>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'To the waitlist' });
    await expect(button.classList.contains('btn-inverse')).toBe(true);
    await expect(canvas.getByRole('button', { name: 'Add' }).classList.contains('btn-icon-only')).toBe(true);
  },
};

/** 3.36 (request 056, monatsstand row 2): the quieter action beside `inverse` on a dark band. */
export const InverseOutline: Story = {
  name: 'Inverse Outline',
  parameters: {
    docs: {
      description: {
        story:
          '3.36 (request 056, finance-intelligence monatsstand row 2): `variant="inverse-outline"`, the quieter action beside an `inverse` button on the `lc-hero` bands (see *Layout / Hero / Stage Actions*). White text and a white 1 px border on a 50 % `#111827` scrim, with a 1 px `#111827` line outside the border, so the boundary holds on every band: text at least 9.30:1, border and two-tone ring at least 4.58:1 on all nine bands. Hover darkens the scrim to 62 %, active to 74 %; the focus ring is white over a 2 px dark band, as on `inverse` since 3.36. Same sizes, height, icon slots, `loading` and `disabled` as `inverse`; the same in both themes. In forced colours the border becomes `ButtonText`.',
      },
    },
  },
  args: { variant: 'inverse-outline', size: 'lg' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [HeroComponent, IconComponent] },
    template: `
      <lc-hero title="Monatsstand Oktober 2026" color="primary" size="sm">
        <p style="margin: 0;">The inverse outline button on the teal band.</p>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px;">
          <lc-button [variant]="variant" [size]="size" (clicked)="clicked($event)" (focused)="focused($event)" (blurred)="blurred($event)">Provenance</lc-button>
          <lc-button [variant]="variant" [size]="size" (clicked)="clicked($event)">
            <lc-icon slot="icon-before" name="info-circle" size="sm" [decorative]="true"></lc-icon>
            Herkunft
          </lc-button>
          <lc-button [variant]="variant" [size]="size" [loading]="true">Loading…</lc-button>
          <lc-button [variant]="variant" [size]="size" [disabled]="true">Not available</lc-button>
          <lc-button [variant]="variant" [size]="size" [iconOnly]="true" ariaLabel="Add" (clicked)="clicked($event)">
            <lc-icon name="plus" size="sm" [decorative]="true"></lc-icon>
          </lc-button>
        </div>
      </lc-hero>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Provenance' }).classList.contains('btn-inverse-outline')).toBe(true);
    await expect(canvas.getByRole('button', { name: 'Add' }).classList.contains('btn-icon-only')).toBe(true);
  },
};

/** 3.56 (request 077, G-OP19): the text link on a dark band. */
export const InverseGhost: Story = {
  name: 'Inverse Ghost',
  parameters: {
    docs: {
      description: {
        story:
          '3.56 (request 077, life-os G-OP19): `variant="inverse-ghost"`, the text link beside an `inverse` button on the `lc-hero` bands and on a dark header (`theme="dark"`). White label and icons, no fill and no border at rest; hover adds a 24 % and active a 36 % `#111827` tint plus an underline, so the state shows by more than colour. White text reads at least 4.58:1 at rest, 6.41 on hover and 7.62 when pressed on all nine bands (accent-purple is the lowest); the focus ring is the inverse one, white over a 2 px dark band (two-tone at least 4.58:1). The same `.btn` box as `inverse`: `lg` is 48.5 px high. The same in both themes; in forced colours the text takes the system colour and the ring `Highlight`. Not for light bands. At 200 % text on a phone the hero lets a long label break inside a word instead of cutting it (3.56).',
      },
    },
  },
  args: { variant: 'inverse-ghost', size: 'lg' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [HeroComponent, IconComponent] },
    template: `
      <lc-hero title="Weniger Papierkram." color="primary" size="sm" lang="de">
        <p style="margin: 0;">The text link beside the inverse button on the teal band.</p>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px;">
          <lc-button variant="inverse" size="lg">Auf die Warteliste</lc-button>
          <lc-button [variant]="variant" [size]="size" (clicked)="clicked($event)" (focused)="focused($event)" (blurred)="blurred($event)">
            So funktioniert's
            <lc-icon slot="icon-after" name="arrow-right" size="sm" [decorative]="true"></lc-icon>
          </lc-button>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 12px;">
          <lc-button [variant]="variant" size="sm">Klein</lc-button>
          <lc-button [variant]="variant" size="md">Mittel</lc-button>
          <lc-button [variant]="variant" size="lg">Groß</lc-button>
          <lc-button [variant]="variant" [size]="size" [loading]="true">Lädt…</lc-button>
          <lc-button [variant]="variant" [size]="size" [disabled]="true">Nicht verfügbar</lc-button>
        </div>
      </lc-hero>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: "So funktioniert's" }).classList.contains('btn-inverse-ghost')).toBe(true);
  },
};

/** 3.56 (request 077, G-OP17): a shorter visible label below 768 px. */
export const ShortLabel: Story = {
  name: 'Short Label',
  parameters: {
    docs: {
      description: {
        story:
          '3.56 (request 077, life-os G-OP17): `shortLabel` shows a shorter text below a 768 px viewport, CSS only, so it is right in prerendered HTML before JavaScript. The accessible name stays the full label at every width: the short text is `aria-hidden`, and below 768 px the full label is visually hidden but still read (once). "Warteliste" is a word of "Auf die Warteliste"; for the abbreviation "EN" the button gets an `ariaLabel` that contains both, "Open this page in English, EN" (WCAG 2.5.3; not in parentheses, which axe drops). Below: with an icon after it, loading, full width, and `iconOnly`, which ignores it. Resize the canvas across 768 px to see the switch.',
      },
    },
  },
  args: { variant: 'primary', size: 'lg', shortLabel: 'Warteliste' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [IconComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; align-items: flex-start; gap: 16px;">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
          <lc-button [variant]="variant" [size]="size" [shortLabel]="shortLabel" (clicked)="clicked($event)">Auf die Warteliste</lc-button>
          <lc-button variant="primary" size="lg" shortLabel="Waitlist" lang="en">Join the waitlist</lc-button>
          <lc-button variant="ghost" size="lg" shortLabel="EN" ariaLabel="Open this page in English, EN" lang="en">English</lc-button>
          <lc-button variant="ghost" size="lg" shortLabel="DE" ariaLabel="Diese Seite auf Deutsch öffnen, DE">Deutsch</lc-button>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
          <lc-button variant="outline" size="lg" shortLabel="Weiter">
            Weiter zur Anmeldung
            <lc-icon slot="icon-after" name="arrow-right" size="sm" [decorative]="true"></lc-icon>
          </lc-button>
          <lc-button variant="primary" size="lg" shortLabel="Senden" [loading]="true">Anfrage senden</lc-button>
          <lc-button variant="ghost" size="lg" shortLabel="Neu" [iconOnly]="true" ariaLabel="Hinzufügen">
            <lc-icon name="plus" size="sm" [decorative]="true"></lc-icon>
          </lc-button>
        </div>
        <div style="width: 100%; max-width: 320px;">
          <lc-button variant="secondary" size="lg" shortLabel="Warteliste" [fullWidth]="true">Auf die Warteliste</lc-button>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cta = canvas.getAllByRole('button', { name: 'Auf die Warteliste' })[0];
    await expect(cta.querySelector('.btn__label-short')?.textContent).toBe('Warteliste');
    await expect(canvas.getByRole('button', { name: 'Open this page in English, EN' }).querySelector('.btn__label-short')?.getAttribute('aria-hidden')).toBe('true');
    await expect(canvas.getByRole('button', { name: 'Hinzufügen' }).querySelector('.btn__label-short')).toBeNull();
  },
};

// --- States ---

export const Loading: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The loading state replaces the icon slots with a spinner and ignores clicks, Enter and Space: `clicked` is not emitted and a submit button does not submit. ' +
          'Since 3.17 the button keeps focus: it is `aria-disabled="true"` and `aria-busy="true"`, not natively `disabled`. ' +
          'It looks the same (50 % opacity, no hover); the focus ring takes the text colour. ' +
          'Announcing the result is the page\'s job, for example with a polite live region (see *Loading Keeps Focus*).',
      },
    },
  },
  args: { variant: 'primary', loading: true },
  render: (args) => ({
    props: args,
    template: `<lc-button [variant]="variant" [loading]="loading" (clicked)="clicked($event)">Saving...</lc-button>`,
  }),
  // 3.17 (request 021, AC-5): aria-disabled instead of disabled; the click is ignored and focus stays.
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');
    await expect(button).not.toBeDisabled();
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    await expect(args['clicked']).not.toHaveBeenCalled();
    await expect(button).toHaveFocus();
    button.blur();
  },
};

/** 3.17 (request 021): a source card whose load button keeps focus while the page announces the status. */
export const LoadingKeepsFocus: Story = {
  name: 'Loading Keeps Focus',
  parameters: {
    docs: {
      description: {
        story:
          'A source card while its data loads. The button stays focused under `loading` (`aria-disabled`, not `disabled`), so a keyboard or screen reader user stays where they were; ' +
          'clicks and keys are ignored and `disabledReason` („Wird gerade geladen“) is the tooltip. ' +
          'The button does not announce the outcome: the page does, in the card\'s `role="status"` line („USM wird geladen …“, then the result). ' +
          'The progress bar is decoration next to that text; its `ariaLabel` uses the same words.',
      },
    },
  },
  args: { loading: true },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ProgressBarComponent] },
    template: `
      <section lang="de" aria-labelledby="usm-heading" style="max-width: 420px; display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 1px solid var(--color-border); border-radius: var(--border-radius-lg); background: var(--color-surface);">
        <h3 id="usm-heading" style="margin: 0; font-size: var(--typography-font-size-lg); color: var(--color-text-primary);">USM</h3>
        <p role="status" style="margin: 0; color: var(--color-text-secondary);">{{ loading ? 'USM wird geladen …' : 'Zuletzt geladen: heute, 09:12' }}</p>
        @if (loading) {
          <lc-progress-bar [indeterminate]="true" size="sm" ariaLabel="USM wird geladen" />
        }
        <div>
          <lc-button variant="outline" [loading]="loading" disabledReason="Wird gerade geladen" (clicked)="clicked($event)">Daten von USM laden</lc-button>
        </div>
      </section>
    `,
  }),
};

export const Disabled: Story = {
  args: { variant: 'primary', disabled: true },
  render: (args) => ({
    props: args,
    template: `<lc-button [variant]="variant" [disabled]="disabled" (clicked)="clicked($event)">Not Available</lc-button>`,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args['clicked']).not.toHaveBeenCalled();
  },
};

export const DisabledWithReason: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`disabledReason` shows a tooltip explaining *why* the button is disabled — it appears on hover even in the disabled state.',
      },
    },
  },
  args: { variant: 'primary', disabled: true },
  render: (args) => ({
    props: args,
    template: `<lc-button [variant]="variant" [disabled]="disabled" disabledReason="Erst alle Pflichtfelder ausfüllen" (clicked)="clicked($event)">Freigeben</lc-button>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('title', 'Erst alle Pflichtfelder ausfüllen');
  },
};

/** 3.26 (request 041, gap row 7): the upload dialog's disabled button tied to its visible reason line. */
export const DisabledWithVisibleReason: Story = {
  name: 'Disabled with a visible reason (3.26)',
  parameters: {
    docs: {
      description: {
        story:
          'The upload dialog of the Finance Intelligence sources page (gap row 7): „Hochladen“ stays disabled until a file is chosen, and the reason is a visible line below the buttons, so it also helps on a phone. ' +
          '`ariaDescribedBy="upload-reason"` sets `aria-describedby` on the inner `<button>`: a screen reader reads „Hochladen“ and then „Wählen Sie zuerst eine Datei.“ (in browse mode, since a natively disabled button leaves the Tab order). ' +
          '`disabledReason` with the same text stays the tooltip for pointers; the description comes from the line, so it is not read twice.',
      },
    },
  },
  args: { variant: 'primary', disabled: true, ariaDescribedBy: 'upload-reason' },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 8px;">
        <div style="display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px;">
          <lc-button variant="outline">Abbrechen</lc-button>
          <lc-button [variant]="variant" [disabled]="disabled" [ariaDescribedBy]="ariaDescribedBy" disabledReason="Wählen Sie zuerst eine Datei." (clicked)="clicked($event)">Hochladen</lc-button>
        </div>
        <p id="upload-reason" style="margin: 0; font-size: var(--font-size-sm); color: var(--color-text-secondary); text-align: end;">Wählen Sie zuerst eine Datei.</p>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Hochladen' });
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('aria-describedby', 'upload-reason');
    await expect(button).toHaveAccessibleName('Hochladen');
    await expect(button).toHaveAccessibleDescription('Wählen Sie zuerst eine Datei.');
  },
};

/** 3.26 (request 041, gap row 7): a loading button described by the page's status line. */
export const LoadingWithDescription: Story = {
  name: 'Loading with a description (3.26)',
  parameters: {
    docs: {
      description: {
        story:
          'The same dialog while the file uploads. The loading button keeps focus (`aria-disabled`, `aria-busy`, not natively `disabled`), and `ariaDescribedBy="upload-status"` ties it to the page\'s `role="status"` line: on focus a screen reader reads „Hochladen“ and then „Die Datei wird hochgeladen …“. ' +
          'Announcing the result stays the page\'s job (the status line).',
      },
    },
  },
  args: { variant: 'primary', loading: true, ariaDescribedBy: 'upload-status' },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 8px;">
        <div style="display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px;">
          <lc-button variant="outline">Abbrechen</lc-button>
          <lc-button [variant]="variant" [loading]="loading" [ariaDescribedBy]="ariaDescribedBy" (clicked)="clicked($event)">Hochladen</lc-button>
        </div>
        <p id="upload-status" role="status" style="margin: 0; font-size: var(--font-size-sm); color: var(--color-text-secondary); text-align: end;">Die Datei wird hochgeladen …</p>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Hochladen' });
    await expect(button).not.toBeDisabled();
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).toHaveAttribute('aria-describedby', 'upload-status');
    await expect(button).toHaveAccessibleDescription('Die Datei wird hochgeladen …');
  },
};

// --- Sizes ---

export const Sizes: Story = {
  parameters: {
    docs: { description: { story: 'Buttons come in 4 sizes. Use `xs` for tight spaces, `lg` for prominent CTAs.' } },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
        <lc-button size="xs" variant="primary" (clicked)="clicked($event)">Extra Small</lc-button>
        <lc-button size="sm" variant="primary" (clicked)="clicked($event)">Small</lc-button>
        <lc-button size="md" variant="primary" (clicked)="clicked($event)">Medium</lc-button>
        <lc-button size="lg" variant="primary" (clicked)="clicked($event)">Large</lc-button>
      </div>`,
  }),
};

// --- With Icons ---

export const WithIconBefore: Story = {
  parameters: {
    docs: { description: { story: 'Use `slot="icon-before"` for a leading icon.' } },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [IconComponent] },
    template: `
      <lc-button variant="primary" (clicked)="clicked($event)">
        <lc-icon slot="icon-before" name="plus" size="sm"></lc-icon>
        Add Item
      </lc-button>`,
  }),
};

export const WithIconAfter: Story = {
  parameters: {
    docs: { description: { story: 'Use `slot="icon-after"` for a trailing icon.' } },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [IconComponent] },
    template: `
      <lc-button variant="outline" (clicked)="clicked($event)">
        Next Step
        <lc-icon slot="icon-after" name="arrow-right" size="sm"></lc-icon>
      </lc-button>`,
  }),
};

export const IconOnly: Story = {
  parameters: {
    docs: { description: { story: 'Icon-only buttons render as squares. Always provide `ariaLabel` for accessibility.' } },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [IconComponent] },
    template: `
      <div style="display: flex; gap: 8px;">
        <lc-button variant="outline" [iconOnly]="true" ariaLabel="Edit" (clicked)="clicked($event)">
          <lc-icon name="pencil" size="sm"></lc-icon>
        </lc-button>
        <lc-button variant="outline" [iconOnly]="true" ariaLabel="Delete" (clicked)="clicked($event)">
          <lc-icon name="trash" size="sm"></lc-icon>
        </lc-button>
        <lc-button variant="outline" [iconOnly]="true" ariaLabel="Settings" (clicked)="clicked($event)">
          <lc-icon name="cog-6-tooth" size="sm"></lc-icon>
        </lc-button>
        <lc-button variant="primary" [iconOnly]="true" ariaLabel="Add" (clicked)="clicked($event)">
          <lc-icon name="plus" size="sm"></lc-icon>
        </lc-button>
      </div>`,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const editBtn = canvas.getByRole('button', { name: /edit/i });
    await userEvent.click(editBtn);
    await expect(args['clicked']).toHaveBeenCalled();
  },
};

// --- Layout ---

export const FullWidth: Story = {
  parameters: {
    docs: { description: { story: 'Full width buttons stretch to fill their container. Useful in modals and mobile layouts.' } },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 320px; display: flex; flex-direction: column; gap: 8px;">
        <lc-button variant="primary" [fullWidth]="true" (clicked)="clicked($event)">Sign In</lc-button>
        <lc-button variant="outline" [fullWidth]="true" (clicked)="clicked($event)">Create Account</lc-button>
      </div>`,
  }),
};

// --- Showcase ---

export const WrappingLabel: Story = {
  name: 'Wrapping Label',
  parameters: {
    docs: {
      description: {
        story:
          'A label that does not fit wraps onto centred lines instead of overflowing (since 3.3, gap SI-7): long German labels at 320 px or with 200 % text stay inside the button. A label that fits stays on one line.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="width: 200px; display: flex; flex-direction: column; gap: 8px;">
        <lc-button variant="primary" size="lg" [fullWidth]="true" (clicked)="clicked($event)">Haushalt einrichten und Mitglieder einladen</lc-button>
        <lc-button variant="outline" size="lg" [fullWidth]="true" (clicked)="clicked($event)">Mit Passkey anmelden</lc-button>
      </div>`,
  }),
};

export const AllVariants: Story = {
  parameters: {
    docs: { description: { story: 'Complete overview of all button variants in their default, disabled, and loading states.' } },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div>
          <p style="margin-bottom: 8px; font-weight: 600; font-size: 14px; color: var(--color-text-secondary);">Active</p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <lc-button variant="primary" (clicked)="clicked($event)">Primary</lc-button>
            <lc-button variant="secondary" (clicked)="clicked($event)">Secondary</lc-button>
            <lc-button variant="outline" (clicked)="clicked($event)">Outline</lc-button>
            <lc-button variant="ghost" (clicked)="clicked($event)">Ghost</lc-button>
            <lc-button variant="link" (clicked)="clicked($event)">Link</lc-button>
            <lc-button variant="danger" (clicked)="clicked($event)">Danger</lc-button>
            <lc-button variant="warning" (clicked)="clicked($event)">Warning</lc-button>
            <lc-button variant="info" (clicked)="clicked($event)">Info</lc-button>
          </div>
        </div>
        <div>
          <p style="margin-bottom: 8px; font-weight: 600; font-size: 14px; color: var(--color-text-secondary);">Disabled</p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <lc-button variant="primary" [disabled]="true">Primary</lc-button>
            <lc-button variant="secondary" [disabled]="true">Secondary</lc-button>
            <lc-button variant="outline" [disabled]="true">Outline</lc-button>
            <lc-button variant="ghost" [disabled]="true">Ghost</lc-button>
            <lc-button variant="link" [disabled]="true">Link</lc-button>
            <lc-button variant="danger" [disabled]="true">Danger</lc-button>
            <lc-button variant="warning" [disabled]="true">Warning</lc-button>
            <lc-button variant="info" [disabled]="true">Info</lc-button>
          </div>
        </div>
        <div>
          <p style="margin-bottom: 8px; font-weight: 600; font-size: 14px; color: var(--color-text-secondary);">Loading</p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <lc-button variant="primary" [loading]="true">Primary</lc-button>
            <lc-button variant="secondary" [loading]="true">Secondary</lc-button>
            <lc-button variant="outline" [loading]="true">Outline</lc-button>
            <lc-button variant="danger" [loading]="true">Danger</lc-button>
          </div>
        </div>
      </div>`,
  }),
};

// --- Real-world Examples ---

export const ButtonGroup: Story = {
  parameters: {
    docs: { description: { story: 'Common pattern: a group of buttons for form actions.' } },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [IconComponent] },
    template: `
      <div style="display: flex; gap: 8px; justify-content: flex-end; padding: 16px; border-top: 1px solid var(--color-border);">
        <lc-button variant="ghost" (clicked)="clicked($event)">Cancel</lc-button>
        <lc-button variant="outline" (clicked)="clicked($event)">Save Draft</lc-button>
        <lc-button variant="primary" (clicked)="clicked($event)">
          <lc-icon slot="icon-before" name="check" size="sm"></lc-icon>
          Publish
        </lc-button>
      </div>`,
  }),
};

export const DestructiveAction: Story = {
  parameters: {
    docs: { description: { story: 'Danger variant paired with context for destructive actions.' } },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [IconComponent] },
    template: `
      <div style="padding: 16px; border: 1px solid var(--color-border); border-radius: 8px; background: var(--color-error-subtle);">
        <p style="margin: 0 0 12px; font-weight: 600; color: var(--color-on-error-subtle);">Danger Zone</p>
        <p style="margin: 0 0 12px; font-size: 14px; color: var(--color-on-error-subtle);">Once you delete your account, there is no going back.</p>
        <lc-button variant="danger" (clicked)="clicked($event)">
          <lc-icon slot="icon-before" name="trash" size="sm" [decorative]="true"></lc-icon>
          Delete Account
        </lc-button>
      </div>`,
  }),
};

/**
 * A scoped accent as design 064 §5 defines it: the scale steps re-pointed to
 * the violet accent, then the four derived tokens re-declared (they resolve
 * where they are declared, so a subtree must re-declare them; pitfall 043).
 */
const STORY_ACCENT = [
  '--color-primary-300: color-mix(in srgb, var(--color-accent-violet) 45%, white)',
  '--color-primary-400: color-mix(in srgb, var(--color-accent-violet) 65%, white)',
  '--color-primary-500: color-mix(in srgb, var(--color-accent-violet) 85%, white)',
  '--color-primary-600: color-mix(in srgb, var(--color-accent-violet) 100%, white)',
  '--color-primary-wash: color-mix(in srgb, var(--color-primary-400) 6%, transparent)',
  '--color-brand-tile-subtle: color-mix(in srgb, var(--color-primary-500) 14%, transparent)',
  '--gradient-brand-tile: linear-gradient(135deg, var(--color-primary-400), var(--color-primary-600))',
  '--shadow-brand-glow: 0 0 0 1px color-mix(in srgb, var(--color-primary-500) 18%, transparent)',
].join('; ');

/** 3.44 (request 064, usm-x row 26): the outline ground follows a scoped accent. */
export const OutlineInAScopedAccent: Story = {
  name: 'Outline In A Scoped Accent',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.44 (usm-x row 26): the outline ground is `var(--lc-button-outline-bg, var(--color-primary-wash))`, and the wash is 6 % of the light primary step (rgba(132, 199, 212, .06) in both themes, as the old literal). Row 1: default, `tone="neutral"` and `tone="primary"`. Row 2: the same inside a scoped accent (a wrapper that re-points `--color-primary-300…600` to the violet accent and re-declares the four derived tokens, as usm-x’s customizing area does): the ground and the hover fill turn violet. Row 3: `--lc-button-outline-bg` set on a wrapper.',
      },
    },
  },
  render: () => ({
    props: { accent: STORY_ACCENT },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
          <lc-button variant="outline">Speichern</lc-button>
          <lc-button variant="outline" tone="primary">Speichern</lc-button>
        </div>
        <div [attr.style]="accent + '; display: flex; flex-wrap: wrap; align-items: center; gap: 12px;'">
          <lc-button variant="outline">Speichern</lc-button>
          <lc-button variant="outline" tone="primary">Speichern</lc-button>
        </div>
        <div style="--lc-button-outline-bg: var(--color-surface-selected); display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
          <lc-button variant="outline">Speichern</lc-button>
          <lc-button variant="outline" tone="primary">Speichern</lc-button>
        </div>
      </div>`,
  }),
};

/** 3.44 (request 064, usm-x row 27): `shape="row"`, the body of a consumer row. */
export const RowShape: Story = {
  name: 'Row Shape',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.44 (usm-x row 27): three `shape="row"` buttons as the bodies of rows in a bordered list (the list paints the rows and their hover). Full width, start-aligned, the list’s font and ink, no fill, border or hover fill, radius 10 px, padding 8/12, at least 44 px high. The second row is focused (inset ring, 2 px at −2 px, not clipped by the list’s `overflow: hidden`), the third is disabled. German labels; the long one wraps start-aligned.',
      },
    },
  },
  render: () => ({
    template: `
      <ul lang="de" style="list-style: none; margin: 0; padding: 4px; max-width: 360px; border: 1px solid var(--color-border); border-radius: var(--border-radius-md); overflow: hidden; color: var(--color-text-primary); font-size: var(--font-size-sm); display: flex; flex-direction: column; gap: 2px;">
        <li><lc-button shape="row" variant="ghost">Kostenstellen</lc-button></li>
        <li><lc-button shape="row" variant="outline" class="story-row-focus">Leistungsverrechnung zwischen Kostenstellen</lc-button></li>
        <li><lc-button shape="row" [disabled]="true">Berichte</lc-button></li>
      </ul>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const button = canvasElement.querySelector<HTMLButtonElement>('.story-row-focus button');
    button?.focus();
    // A key after focus() gives keyboard modality (:focus-visible); the row has no action.
    await userEvent.keyboard('{Enter}');
  },
};

/** 3.44 (request 064, usm-x row 29): `accessKey` and `ariaKeyShortcuts` on the inner button. */
export const AccessKeys: Story = {
  name: 'Access Keys',
  args: { accessKey: 's', ariaKeyShortcuts: 'Alt+Shift+S', variant: 'outline' },
  parameters: {
    controls: { include: ['accessKey', 'ariaKeyShortcuts', 'variant'] },
    docs: {
      description: {
        story:
          '3.44 (usm-x row 29): `accessKey="s"` and `ariaKeyShortcuts="Alt+Shift+S"` land on the inner `<button>` as `accesskey` and `aria-keyshortcuts` (empty: no attribute). The visible letter is the page’s choice (here underlined). Avoid letters the browser or a screen reader takes; on `a[lcButton]` set the attributes on the link itself.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-button lang="de" [variant]="variant" [accessKey]="accessKey" [ariaKeyShortcuts]="ariaKeyShortcuts"><span><u>S</u>peichern</span></lc-button>`,
  }),
};

/** 3.15 (finance-intelligence app-shell-prove 6): `tone="primary"` on the outline variant. */
export const OutlinePrimaryTone: Story = {
  args: { tone: 'primary' },
  parameters: {
    docs: {
      description: {
        story:
          'Row 1: `variant="outline"` with the default `tone="neutral"`. Row 2: the same with the control\'s `tone` (`primary`: border `--color-primary-600`, text `--color-primary-700`; hover `--color-surface-selected`, pressed `--color-primary-200`). Each row: sm, md, lg, lg with an icon, disabled, loading. Row 3: `tone` on `variant="primary"` is ignored. The geometry, focus ring and spinner are unchanged.',
      },
    },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [IconComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
          <lc-button variant="outline" size="sm">Abmelden</lc-button>
          <lc-button variant="outline" size="md">Abmelden</lc-button>
          <lc-button variant="outline" size="lg">Abmelden</lc-button>
          <lc-button variant="outline" size="lg"><lc-icon slot="icon-before" name="logout" size="sm" [decorative]="true" />Abmelden</lc-button>
          <lc-button variant="outline" size="lg" [disabled]="true">Abmelden</lc-button>
          <lc-button variant="outline" size="lg" [loading]="true">Abmelden</lc-button>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
          <lc-button variant="outline" [tone]="tone" size="sm">Abmelden</lc-button>
          <lc-button variant="outline" [tone]="tone" size="md">Abmelden</lc-button>
          <lc-button variant="outline" [tone]="tone" size="lg">Abmelden</lc-button>
          <lc-button variant="outline" [tone]="tone" size="lg"><lc-icon slot="icon-before" name="logout" size="sm" [decorative]="true" />Abmelden</lc-button>
          <lc-button variant="outline" [tone]="tone" size="lg" [disabled]="true">Abmelden</lc-button>
          <lc-button variant="outline" [tone]="tone" size="lg" [loading]="true">Abmelden</lc-button>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
          <lc-button variant="primary" [tone]="tone" size="lg">Abmelden</lc-button>
        </div>
      </div>`,
  }),
};

/** 3.42 (usm-x row 3): toggles and popup triggers as `lc-button`. */
export const ToggleAndMenuTrigger: Story = {
  name: 'Toggle / Menu Trigger (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.42 (usm-x row 3, WCAG 4.1.2): `ariaPressed`, `ariaExpanded`, `ariaHasPopup` and `ariaControls` set their attributes on the inner `<button>` (never on the host); unset, none renders. „Assistent“ is a toggle: `[ariaPressed]` follows the state and the page swaps the look (`outline` ↔ `secondary`; the kit adds no pressed style). „Spalten“ opens a panel: `[ariaExpanded]` and `ariaControls` name it. „Ansicht“ is an `lc-menu` trigger without the inputs: the menu sets `aria-haspopup`, `aria-expanded` and `aria-controls` itself. The play test presses „Assistent“ and opens „Spalten“.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [MenuComponent, CheckboxGroupComponent, CheckboxComponent] },
    props: {
      assistant: false,
      columnsOpen: false,
      viewOpen: false,
      viewItems: [
        { id: 'list', label: 'Liste' },
        { id: 'cards', label: 'Karten' },
        { id: 'table', label: 'Tabelle' },
      ],
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
          <lc-button [variant]="assistant ? 'secondary' : 'outline'" [ariaPressed]="assistant" (clicked)="assistant = !assistant">Assistent</lc-button>
          <lc-button variant="outline" [ariaExpanded]="columnsOpen" ariaControls="toggle-story-columns" (clicked)="columnsOpen = !columnsOpen">Spalten</lc-button>
          <lc-menu [items]="viewItems" position="bottom-left" [isOpen]="viewOpen" (closed)="viewOpen = false" (itemClick)="viewOpen = false">
            <lc-button trigger variant="outline" (clicked)="viewOpen = !viewOpen">Ansicht</lc-button>
          </lc-menu>
        </div>
        <div id="toggle-story-columns" [hidden]="!columnsOpen">
          <lc-checkbox-group legend="Sichtbare Spalten" orientation="horizontal" size="sm">
            <lc-checkbox label="Name" [checked]="true"></lc-checkbox>
            <lc-checkbox label="Status" [checked]="true"></lc-checkbox>
            <lc-checkbox label="Geändert"></lc-checkbox>
          </lc-checkbox-group>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const assistant = canvas.getByRole('button', { name: 'Assistent' });
    await expect(assistant.getAttribute('aria-pressed')).toBe('false');
    await userEvent.click(assistant);
    await expect(assistant.getAttribute('aria-pressed')).toBe('true');
    const columns = canvas.getByRole('button', { name: 'Spalten' });
    await userEvent.click(columns);
    await expect(columns.getAttribute('aria-expanded')).toBe('true');
    await expect(columns.getAttribute('aria-controls')).toBe('toggle-story-columns');
    columns.blur();
  },
};

/** 3.48 (request 068, usm-x row 70): a toggle that is on can be told at a glance. */
export const PressedLook: Story = {
  name: 'Pressed Look',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.48 (usm-x row 70): `[ariaPressed]="true"` on an `outline` or `ghost` button draws the pressed look: the selected tint behind a 2 px primary border (1 px + an inset 1 px) and primary ink (7.85:1 light, 10.57:1 dark; border 6.21 / 11.78 against the page); hover deepens the tint (`--color-primary-200`). Each row: off, on, on and disabled. `false`, `mixed`, no `ariaPressed` and the filled variants look as before. In forced colours the pressed button is Highlight with HighlightText. The last row overrides the hooks (`--lc-button-pressed-bg`, `-fg`, `-border`, `--lc-button-pressed-hover-bg`), e.g. for an app that tints itself.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [IconComponent] },
    template: `
      <div lang="de" style="display: grid; gap: 16px;">
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
          <lc-button variant="outline" [ariaPressed]="false">Master/Detail</lc-button>
          <lc-button variant="outline" [ariaPressed]="true">Master/Detail</lc-button>
          <lc-button variant="outline" [ariaPressed]="true" [disabled]="true">Master/Detail</lc-button>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
          <lc-button variant="outline" tone="primary" [ariaPressed]="false">Gruppiert</lc-button>
          <lc-button variant="outline" tone="primary" [ariaPressed]="true">Gruppiert</lc-button>
          <lc-button variant="outline" tone="primary" [ariaPressed]="true" [disabled]="true">Gruppiert</lc-button>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
          <lc-button variant="ghost" [iconOnly]="true" ariaLabel="Favorit" [ariaPressed]="false"><lc-icon slot="icon-before" name="star" size="sm" [decorative]="true" /></lc-button>
          <lc-button variant="ghost" [iconOnly]="true" ariaLabel="Favorit" [ariaPressed]="true"><lc-icon slot="icon-before" name="star" size="sm" [decorative]="true" /></lc-button>
          <lc-button variant="ghost" [iconOnly]="true" ariaLabel="Favorit" [ariaPressed]="true" [disabled]="true"><lc-icon slot="icon-before" name="star" size="sm" [decorative]="true" /></lc-button>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; --lc-button-pressed-bg: var(--color-surface-2); --lc-button-pressed-fg: var(--color-text-primary); --lc-button-pressed-border: var(--color-text-secondary); --lc-button-pressed-hover-bg: var(--color-surface-hover);">
          <lc-button variant="outline" [ariaPressed]="false">Eigene Farben</lc-button>
          <lc-button variant="outline" [ariaPressed]="true">Eigene Farben</lc-button>
        </div>
      </div>`,
  }),
};

/**
 * 3.60 (request 083, finligence services-prove row 2, AC-16, AC-17): the
 * `--lc-btn-flush-min-height` hook lets a flush link be as high as its
 * neighbour button (`calc(2.09375rem + 2px)` for sm) or its own text (`0`).
 */
export const FlushLinkHeight: Story = {
  name: 'Flush Link Height',
  argTypes: {
    '--lc-btn-flush-min-height': {
      control: false,
      description:
        'CSS hook on `lc-button` / `a[lcButton]` with `flush` (3.60): the minimum height of the flush link. `0` makes it as high as its text and block padding (sm 33.5 px, md 40), 2 px lower than a bordered button of the same size; as high as that button: sm `calc(2.09375rem + 2px)` (35.5 px), md `calc(2.5rem + 2px)` (42), lg `calc(2.90625rem + 2px)` (48.5), exact at any root font size. It never goes below 24 px (WCAG 2.5.8). It inherits: set it on the link, the host or an ancestor, inside your own media query for desktop-only use, e.g. `@media (min-width: 1024px) and (pointer: fine)`.',
      table: { category: 'CSS hooks', defaultValue: { summary: 'var(--size-min-touch-height, 2.75rem)' } },
    },
  } as Meta<ButtonComponent>['argTypes'],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "3.60 (request 083, finligence services-prove row 2): an `sm` button beside a flush `sm` link. Row 1: the default, the flush link keeps its 44 px touch box (unchanged). Row 2: `--lc-btn-flush-min-height: calc(2.09375rem + 2px)` on the row, the flush link is as high as the `sm` button beside it (35.5 px, exact at any root font size). Row 3: `--lc-btn-flush-min-height: 0`, the link is as high as its text and block padding (33.5 px), 2 px lower than the bordered button. Its label still starts at the edge and the focus ring (4 px past it) is not clipped. Opt-in only: set it inside your own media query where a 44 px target isn't needed.",
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px;">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 16px;">
          <lc-button variant="outline" size="sm">Vertrag prüfen</lc-button>
          <lc-button variant="link" size="sm" [flush]="true">Alle Verträge anzeigen</lc-button>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 16px; --lc-btn-flush-min-height: calc(2.09375rem + 2px);">
          <lc-button variant="outline" size="sm">Vertrag prüfen</lc-button>
          <lc-button variant="link" size="sm" [flush]="true">Alle Verträge anzeigen</lc-button>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 16px; --lc-btn-flush-min-height: 0;">
          <lc-button variant="outline" size="sm">Vertrag prüfen</lc-button>
          <lc-button variant="link" size="sm" [flush]="true">Alle Verträge anzeigen</lc-button>
        </div>
      </div>`,
  }),
};

/**
 * 3.60 (request 083, life-os G-WP1, AC-21, AC-22): `fullWidth="mobile"`
 * stretches the button below 481 px only.
 */
export const FullWidthOnMobile: Story = {
  name: 'Full Width On Mobile',
  decorators: [moduleMetadata({ imports: [ButtonLinkComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "3.60 (request 083, life-os G-WP1): `fullWidth=\"mobile\"` on `lc-button` and `a[lcButton]`: full width below 481 px viewport width, natural width from 481 px, the rule LifeCorner's mails use. A media query (`max-width: 480.98px`), so the prerendered page is right before JavaScript. `true` and `false` behave as before; `iconOnly` keeps its square and `inline` its text flow; `loading` keeps the width. German label, both themes.",
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <div><lc-button variant="primary" size="lg" fullWidth="mobile">Auf die Warteliste</lc-button></div>
        <div><a lcButton variant="outline" size="lg" fullWidth="mobile" href="#so-funktioniert-es">So funktioniert es</a></div>
        <div><lc-button variant="primary" size="lg" fullWidth="mobile" [loading]="true">Wird eingetragen</lc-button></div>
      </div>`,
  }),
};
