import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { AvatarComponent, avatarInitials } from './avatar.component';
import { AvatarGroupComponent } from '../avatar-group/avatar-group.component';

/**
 * Avatars represent users or entities with initials, images, or status indicators.
 * Used in headers, comments, team lists, and anywhere you need to identify a person.
 */
const meta: Meta<AvatarComponent> = {
  title: 'Data Display/Avatar',
  component: AvatarComponent,
  argTypes: {
    size: {
      control: 'select',
      options: ['xs', 'xs-sm', 'sm', 'md', 'lg', 'lg-xl', 'xl'],
      table: { defaultValue: { summary: 'md' } },
      description:
        'Box from 24 px (`xs`) to 64 px (`xl`); between them `xs-sm` (28 px) and `lg-xl` (56 px) since 4.1. A box and text size of your own, e.g. `32px` and `12px` that don\'t grow with the text (since 4.1): set `--lc-avatar-size` and `--lc-avatar-font-size`, both, on the avatar or on its row, not on the page. Dot, corner, person, group overlap and counter follow; `size` then only sets their proportions',
    },
    status: {
      control: 'select',
      options: [undefined, 'online', 'offline', 'away', 'busy'],
      description:
        'Shows a dot for user presence, a shape per status (since 3.59): online solid, away crescent, busy bar, offline hollow, each at least 3:1 against its ring. The status word is announced after the name (`statusLabels`): „Jonas Weber, online“',
      table: { defaultValue: { summary: 'undefined' } },
    },
    statusLabels: {
      control: 'object',
      description:
        "Since 3.59: the status words after the name in the accessible name, over the English defaults (`DEFAULT_AVATAR_STATUS_LABELS`: online, offline, away, busy). German: `{ online: 'online', offline: 'offline', away: 'abwesend', busy: 'beschäftigt' }`. Only read with a `status`",
      table: { defaultValue: { summary: '{}' } },
    },
    name: { description: 'Full name — initials are extracted automatically (e.g. "Clara Bennett" → "CB")', table: { defaultValue: { summary: 'undefined' } } },
    src: { description: 'URL for the avatar image. Falls back to initials if the image fails to load', table: { defaultValue: { summary: 'undefined' } } },
    color: {
      control: 'select',
      options: ['default', 'member-1', 'member-2', 'member-3', 'member-4', 'member-5', 'member-6'],
      description:
        'Background of the initials: `default` (neutral) or a member colour `member-1` … `member-6` (teal, rust, violet, sage, berry, slate) with white initials, each at least 4.5:1. Assign per person in a stable order; `AVATAR_MEMBER_COLORS` lists them',
      table: { defaultValue: { summary: 'default' } },
    },
    showRing: {
      control: 'boolean',
      description:
        'A ring in the page colour around the avatar (3 px; 2 px up to `sm`) so stacked avatars stay apart. Colour: `--lc-avatar-ring-color` (default `--lc-sheet`)',
      table: { defaultValue: { summary: 'false' } },
    },
    loading: {
      control: 'inline-radio',
      options: ['eager', 'lazy'],
      description:
        'How the browser loads the image. `lazy`: for an avatar below the fold; writes `loading="lazy"`. `eager` writes no attribute (the browser default). The initials still replace an image that fails.',
      table: { defaultValue: { summary: "'eager'" } },
    },
    fallback: {
      control: 'inline-radio',
      options: ['initials', 'person'],
      description:
        "Since 3.15: what shows without an image and without a `name`. `'initials'`: \"?\" (as before). `'person'`: a person glyph (60 % of the circle, `--lc-ink-2` on `--lc-hairline`), neutral whatever the `color`. A `name` still shows its initials; a failed image falls back to the person",
      table: { defaultValue: { summary: "'initials'" } },
    },
    shape: {
      control: 'inline-radio',
      options: ['circle', 'square'],
      description:
        "Since 3.48: `'square'` draws a rounded square (`--lc-avatar-square-radius`, default 25 %: 6 px at xs, 16 px at xl) for a thing (a ticket, a CI) beside round people; image, ring and person glyph follow it, colours are unchanged",
      table: { defaultValue: { summary: "'circle'" } },
    },
    letters: {
      control: 'text',
      description:
        "Since 3.50: letters shown instead of the name's initials, e.g. `'IN'` or `'CRM'` (at most 3, three at 0.75 em); the accessible name stays `alt` / `name`. Empty: the initials of `name`",
      table: { defaultValue: { summary: "''" } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Avatar component for a person's photo or initials, round or square.

Use for one person (a photo or initials); a category or an area is \`lc-icon-tile\`, several people overlapping are \`lc-avatar-group\`.

**Key Features:**
- Image display with fallback to initials
- Auto-generated initials from user name
- Status indicator (online, offline, busy, away)
- Seven sizes from 24 to 64 px (xs, xs-sm, sm, md, lg, lg-xl, xl; \`xs-sm\` and \`lg-xl\` since 4.1)
- \`--lc-avatar-size\` and \`--lc-avatar-font-size\`: a box and text size of your own that don't grow with the text (since 4.1)
- Member colours (\`color\`: \`member-1\` … \`member-6\`) with white initials — colour is never the only cue, the initials and the name stay
- \`showRing\`: a gap in the page colour, for stacks and avatars on tints
- Accessible with alt text support
- The \`<img>\` carries the size's px as \`width\`/\`height\` (xs 24 … xl 64; since 3.11.2), and \`loading="lazy"\` defers an avatar below the fold
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<AvatarComponent>;

export const WithInitials: Story = {
  name: 'Initials',
  args: { name: 'Clara Bennett', size: 'md' },
};

export const WithImage: Story = {
  name: 'Image',
  args: { src: '/sample/portrait.svg', alt: 'Clara Bennett', name: 'Clara Bennett', size: 'md' },
};

export const OnlineStatus: Story = {
  args: { name: 'Jonas Weber', size: 'md', status: 'online' },
};

export const BusyStatus: Story = {
  args: { name: 'Nora Castellan', size: 'md', status: 'busy' },
};

export const AllSizes: Story = {
  name: 'Size Comparison',
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 16px;">
        <div style="text-align: center;">
          <lc-avatar name="Marlene Lindqvist" size="xs"></lc-avatar>
          <div style="margin-top: 4px; font-size: 11px; color: var(--lc-ink-2);">xs</div>
        </div>
        <div style="text-align: center;">
          <lc-avatar name="Ben Ito" size="sm"></lc-avatar>
          <div style="margin-top: 4px; font-size: 11px; color: var(--lc-ink-2);">sm</div>
        </div>
        <div style="text-align: center;">
          <lc-avatar name="Clara Bennett" size="md"></lc-avatar>
          <div style="margin-top: 4px; font-size: 11px; color: var(--lc-ink-2);">md</div>
        </div>
        <div style="text-align: center;">
          <lc-avatar name="Jonas Weber" size="lg"></lc-avatar>
          <div style="margin-top: 4px; font-size: 11px; color: var(--lc-ink-2);">lg</div>
        </div>
        <div style="text-align: center;">
          <lc-avatar name="Nora Castellan" size="xl"></lc-avatar>
          <div style="margin-top: 4px; font-size: 11px; color: var(--lc-ink-2);">xl</div>
        </div>
      </div>`,
  }),
};

export const StatusVariants: Story = {
  name: 'All Status Indicators',
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 24px;">
        <div style="text-align: center;">
          <lc-avatar name="Online User" size="lg" status="online"></lc-avatar>
          <div style="margin-top: 8px; font-size: 12px; color: var(--lc-ink-2);">Online</div>
        </div>
        <div style="text-align: center;">
          <lc-avatar name="Away User" size="lg" status="away"></lc-avatar>
          <div style="margin-top: 8px; font-size: 12px; color: var(--lc-ink-2);">Away</div>
        </div>
        <div style="text-align: center;">
          <lc-avatar name="Busy User" size="lg" status="busy"></lc-avatar>
          <div style="margin-top: 8px; font-size: 12px; color: var(--lc-ink-2);">Busy</div>
        </div>
        <div style="text-align: center;">
          <lc-avatar name="Offline User" size="lg" status="offline"></lc-avatar>
          <div style="margin-top: 8px; font-size: 12px; color: var(--lc-ink-2);">Offline</div>
        </div>
      </div>`,
  }),
};

export const TeamList: Story = {
  name: 'Team Members (Composition)',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 320px;">
        <div style="display: flex; align-items: center; gap: 12px; padding: 8px;">
          <lc-avatar name="Marlene Lindqvist" size="md" status="online"></lc-avatar>
          <div>
            <div style="font-weight: 500;">Marlene Lindqvist</div>
            <div style="font-size: 12px; color: var(--lc-ink-2);">Product Manager</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 12px; padding: 8px;">
          <lc-avatar name="Ben Ito" size="md" status="busy"></lc-avatar>
          <div>
            <div style="font-weight: 500;">Ben Ito</div>
            <div style="font-size: 12px; color: var(--lc-ink-2);">Senior Engineer</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 12px; padding: 8px;">
          <lc-avatar name="Aylin Demir" size="md" status="away"></lc-avatar>
          <div>
            <div style="font-weight: 500;">Aylin Demir</div>
            <div style="font-size: 12px; color: var(--lc-ink-2);">UX Designer</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 12px; padding: 8px;">
          <lc-avatar name="Jonas Weber" size="md" status="offline"></lc-avatar>
          <div>
            <div style="font-weight: 500;">Jonas Weber</div>
            <div style="font-size: 12px; color: var(--lc-ink-2);">QA Engineer</div>
          </div>
        </div>
      </div>`,
  }),
};

export const AvatarStack: Story = {
  name: 'Stacked Avatars',
  render: () => ({
    template: `
      <div style="display: flex;">
        <lc-avatar name="User One" size="md" style="margin-left: 0; border: 2px solid var(--lc-surface); border-radius: 50%;"></lc-avatar>
        <lc-avatar name="User Two" size="md" style="margin-left: -8px; border: 2px solid var(--lc-surface); border-radius: 50%;"></lc-avatar>
        <lc-avatar name="User Three" size="md" style="margin-left: -8px; border: 2px solid var(--lc-surface); border-radius: 50%;"></lc-avatar>
        <lc-avatar name="+5" size="md" style="margin-left: -8px; border: 2px solid var(--lc-surface); border-radius: 50%;"></lc-avatar>
      </div>`,
  }),
};

/** The six member colours in join order, white initials on each. */
export const MemberColors: Story = {
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
        <lc-avatar name="Marlene Lindqvist" color="member-1" />
        <lc-avatar name="Ben Ito" color="member-2" />
        <lc-avatar name="Aylin Demir" color="member-3" />
        <lc-avatar name="Jonas Weber" color="member-4" />
        <lc-avatar name="Nora Castellan" color="member-5" />
        <lc-avatar name="Ravi Menon" color="member-6" />
      </div>`,
  }),
};

/** A member colour with the ring, as in a stack on the page. */
export const MemberWithRing: Story = {
  args: { name: 'Ben Ito', size: 'lg', color: 'member-2', showRing: true },
};

/**
 * The image at every size (since 3.11.2): the `<img>` carries the size's px as
 * `width`/`height`, equal to the box.
 */
export const ImageSizes: Story = {
  name: 'Image Size Comparison',
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 16px;">
        <div style="text-align: center;">
          <lc-avatar src="/sample/portrait.svg" alt="Clara Bennett" size="xs"></lc-avatar>
          <div style="margin-top: 4px; font-size: 11px; color: var(--lc-ink-2);">xs</div>
        </div>
        <div style="text-align: center;">
          <lc-avatar src="/sample/portrait.svg" alt="Clara Bennett" size="sm"></lc-avatar>
          <div style="margin-top: 4px; font-size: 11px; color: var(--lc-ink-2);">sm</div>
        </div>
        <div style="text-align: center;">
          <lc-avatar src="/sample/portrait.svg" alt="Clara Bennett" size="md"></lc-avatar>
          <div style="margin-top: 4px; font-size: 11px; color: var(--lc-ink-2);">md</div>
        </div>
        <div style="text-align: center;">
          <lc-avatar src="/sample/portrait.svg" alt="Clara Bennett" size="lg"></lc-avatar>
          <div style="margin-top: 4px; font-size: 11px; color: var(--lc-ink-2);">lg</div>
        </div>
        <div style="text-align: center;">
          <lc-avatar src="/sample/portrait.svg" alt="Clara Bennett" size="xl"></lc-avatar>
          <div style="margin-top: 4px; font-size: 11px; color: var(--lc-ink-2);">xl</div>
        </div>
      </div>`,
  }),
  parameters: {
    docs: {
      description: {
        story:
          'The `<img>` carries `width`/`height` 24, 32, 40, 48 and 64, so the browser reserves the circle before the file loads. CSS sizes the box (1.5 … 4 rem), so at 200 % text the box grows and the attributes only give the 1:1 ratio.',
      },
    },
  },
};

/** `loading="lazy"` for an avatar below the fold (since 3.11.2). */
export const LazyImage: Story = {
  name: 'Lazy Image',
  args: { src: '/sample/portrait.svg', alt: 'Clara Bennett', name: 'Clara Bennett', size: 'lg', loading: 'lazy' },
  parameters: {
    docs: {
      description: {
        story:
          'The `<img>` carries `loading="lazy"` and `width`/`height` 48: the browser fetches it only near the viewport, into a reserved circle. The initials still replace an image that fails. `eager` (the default) writes no attribute.',
      },
    },
  },
};

/** Since 3.15: a person instead of "?" when there is no name. */
export const PersonFallback: Story = {
  args: { fallback: 'person' },
  parameters: {
    docs: {
      description: {
        story:
          'Row 1: `fallback` (the control) without a `name`, xs to xl (24 … 64 px, glyph 60 %). Row 2: with a `name` the initials show; `color="member-1"` without a name stays neutral; a broken `src` without a name falls back to the person; `decorative` drops `role="img"` and the label. Without `alt` the accessible name stays "Avatar".',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div style="display: flex; align-items: center; gap: 16px;">
          <lc-avatar size="xs" [fallback]="fallback" />
          <lc-avatar size="sm" [fallback]="fallback" />
          <lc-avatar size="md" [fallback]="fallback" />
          <lc-avatar size="lg" [fallback]="fallback" />
          <lc-avatar size="xl" [fallback]="fallback" />
        </div>
        <div style="display: flex; align-items: center; gap: 16px;">
          <lc-avatar size="lg" name="Clara Bennett" [fallback]="fallback" />
          <lc-avatar size="lg" color="member-1" [fallback]="fallback" />
          <lc-avatar size="lg" src="/assets/avatar-does-not-exist.png" [fallback]="fallback" />
          <lc-avatar size="lg" [decorative]="true" [fallback]="fallback" />
        </div>
      </div>`,
  }),
};

/**
 * Since 3.45: an app's identity colours through `--lc-avatar-bg` and
 * `--lc-avatar-fg`, on the avatar itself or on any ancestor.
 */
export const IdentityColours: Story = {
  name: 'Identity Colours',
  parameters: {
    docs: {
      description: {
        story:
          'Row 1: the hooks on each avatar (`style="--lc-avatar-bg: …; --lc-avatar-fg: …"`): `--lc-fill-neutral` + `--lc-on-fill`, `--lc-selected` + `--lc-on-selected`. Row 2: the same pair on a wrapper, so every avatar inside takes it, also one with `color="member-3"` (the hooks win over a member colour). Row 3: no hooks, the defaults (neutral, member-1). The `person` fallback keeps its neutral disc. Pick a pair at 4.5:1 or more.',
      },
    },
    controls: { include: [] },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap;">
          <lc-avatar size="lg" name="Marlene Lindqvist" style="--lc-avatar-bg: var(--lc-fill-neutral); --lc-avatar-fg: var(--lc-on-fill);" />
          <lc-avatar size="lg" name="Ben Ito" style="--lc-avatar-bg: var(--lc-selected); --lc-avatar-fg: var(--lc-on-selected);" />
        </div>
        <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap; --lc-avatar-bg: var(--lc-selected); --lc-avatar-fg: var(--lc-on-selected);">
          <lc-avatar size="lg" name="Aylin Demir" />
          <lc-avatar size="lg" name="Jonas Weber" color="member-3" />
          <lc-avatar size="lg" fallback="person" />
        </div>
        <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap;">
          <lc-avatar size="lg" name="Nora Castellan" />
          <lc-avatar size="lg" name="Ravi Menon" color="member-1" />
        </div>
      </div>`,
  }),
};

/** Since 3.45: the one initials rule, `avatarInitials(name)`. */
export const InitialsRule: Story = {
  name: 'Initials Rule',
  parameters: {
    docs: {
      description: {
        story:
          '`avatarInitials(name)` (exported from `@lifecorner/angular-ui-kit/avatar`) is the rule of `lc-avatar`, `lc-avatar-group` and `lc-header`: the first letter of the first and of the last whitespace-separated word, upper case; one word gives its first letter; empty gives "?". Use it wherever the app shows initials next to the kit’s.',
      },
    },
    controls: { include: [] },
  },
  render: () => ({
    props: {
      rows: ['Aylin Maria Demir', 'ben ito', 'Administrator', '  Kai   von Stein  ', ''].map((name) => ({
        name,
        initials: avatarInitials(name),
      })),
    },
    template: `
      <ul style="display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; color: var(--lc-ink); font-size: 14px;">
        @for (row of rows; track $index) {
          <li style="display: flex; align-items: center; gap: 12px;">
            <lc-avatar size="md" [name]="row.name" [decorative]="true" />
            <code style="color: var(--lc-ink-2);">"{{ row.name }}"</code> → <strong>{{ row.initials }}</strong>
          </li>
        }
      </ul>`,
  }),
};

/** Since 3.48: things wear a rounded square beside round people. */
export const SquareShape: Story = {
  name: 'Square Shape',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.48: `shape="square"` at every size with an image, initials (a ticket „T4“, a member colour) and the person fallback; the round person avatar on the left of each row for comparison. The radius is 25 % of the box (6/8/10/12/16 px at xs…xl, `--lc-avatar-square-radius`); the ring follows it; colours and the initials\' contrast are unchanged.',
      },
    },
    controls: { include: [] },
  },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg', 'xl'] },
    template: `
      <div lang="de" style="display: grid; gap: 16px;">
        @for (size of sizes; track size) {
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
            <lc-avatar [size]="size" name="Aylin Demir" color="member-1" />
            <lc-avatar [size]="size" shape="square" src="/sample/mark.svg" alt="Server FH-01" />
            <lc-avatar [size]="size" shape="square" name="T4" alt="Ticket 4711" />
            <lc-avatar [size]="size" shape="square" name="Change Request" color="member-4" [showRing]="true" />
            <lc-avatar [size]="size" shape="square" fallback="person" />
          </div>
        }
      </div>`,
  }),
};

/** Since 3.50: a key („IN“, „CI“, „CRM“) instead of the name's initials. */
export const SquareLetters: Story = {
  name: 'Square Letters',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.50: `letters` shows a key instead of the initials of `name`: „IN“ (Incident), „CI“ (Configuration Item), „CRM“ (three letters at 0.75 em, so they fit every size). Square and circle, neutral and member colours, every size. The accessible name stays `alt` / `name` („Incident Nord“), not the letters.',
      },
    },
    controls: { include: [] },
  },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg', 'xl'] },
    template: `
      <div lang="de" style="display: grid; gap: 16px;">
        @for (size of sizes; track size) {
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
            <lc-avatar [size]="size" shape="square" letters="IN" name="Incident Nord" />
            <lc-avatar [size]="size" shape="square" letters="CI" name="Configuration Item" color="member-3" />
            <lc-avatar [size]="size" shape="square" letters="CRM" name="CRM-System" color="member-6" />
            <lc-avatar [size]="size" letters="IN" name="Incident Nord" />
            <lc-avatar [size]="size" letters="CRM" name="CRM-System" color="member-1" />
          </div>
        }
      </div>`,
  }),
};

/** Since 3.59: the status word follows the name in the accessible name, in German. */
export const StatusLabelsDe: Story = {
  name: 'Status Labels (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.59: the status word follows the name in the avatar\'s accessible name („Jonas Weber, abwesend“). `statusLabels` gives the German words; the dot itself is hidden from assistive technology.',
      },
    },
    controls: { include: [] },
  },
  render: () => ({
    props: {
      labels: { online: 'online', offline: 'offline', away: 'abwesend', busy: 'beschäftigt' },
      people: [
        { name: 'Aylin Demir', status: 'online', role: 'Landschaftsarchitektin' },
        { name: 'Jonas Weber', status: 'away', role: 'Bauleiter' },
        { name: 'Nora Castellan', status: 'busy', role: 'Buchhalterin' },
        { name: 'Ben Ito', status: 'offline', role: 'Projektleiter' },
      ],
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 12px; max-width: 320px;">
        @for (person of people; track person.name) {
          <div style="display: flex; align-items: center; gap: 12px; padding: 8px;">
            <lc-avatar [name]="person.name" size="lg" [status]="person.status" [statusLabels]="labels"></lc-avatar>
            <div>
              <div style="font-weight: 500;">{{ person.name }}</div>
              <div style="font-size: 12px; color: var(--lc-ink-2);">{{ person.role }}</div>
            </div>
          </div>
        }
      </div>`,
  }),
};

/** Since 3.59: the status dot at every size, square, on a member colour and on an image. */
export const StatusSizes: Story = {
  name: 'Status Sizes',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.59 (WCAG 1.4.1 / 1.4.11): each status has its own shape (online solid, away crescent, busy bar, offline hollow) and holds 3:1 against its ring in both themes; in forced colours the shapes stay. The dot shows whole over the edge of the disc. Rows: xs–xl, a square lg, an lg on an identity colour (`--lc-avatar-bg`) and lg images.',
      },
    },
    controls: { include: [] },
  },
  render: () => ({
    props: {
      statuses: ['online', 'away', 'busy', 'offline'],
      sizes: ['xs', 'sm', 'md', 'lg', 'xl'],
      names: { online: 'Aylin Demir', away: 'Jonas Weber', busy: 'Nora Castellan', offline: 'Ben Ito' },
      headers: { online: 'Online', away: 'Away', busy: 'Busy', offline: 'Offline' },
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(4, minmax(64px, max-content)); gap: 16px 24px; align-items: center; justify-items: center;">
        @for (status of statuses; track status) {
          <div style="font-size: 12px; color: var(--lc-ink-2);">{{ headers[status] }}</div>
        }
        @for (size of sizes; track size) {
          @for (status of statuses; track status) {
            <lc-avatar [size]="size" [name]="names[status]" [status]="status"></lc-avatar>
          }
        }
        @for (status of statuses; track status) {
          <lc-avatar size="lg" shape="square" [name]="names[status]" [status]="status"></lc-avatar>
        }
        @for (status of statuses; track status) {
          <lc-avatar size="lg" style="--lc-avatar-bg: var(--lc-member-3); --lc-avatar-fg: var(--lc-on-member);" [name]="names[status]" [status]="status"></lc-avatar>
        }
        @for (status of statuses; track status) {
          <lc-avatar size="lg" src="/sample/portrait.svg" alt="Clara Bennett" [name]="names[status]" [status]="status"></lc-avatar>
        }
      </div>`,
  }),
};

/** Since 4.1: 28 and 56 px, for a layout drawn between two of the older sizes. */
export const InBetweenSizes: Story = {
  name: 'In-Between Sizes',
  decorators: [moduleMetadata({ imports: [AvatarGroupComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.1: `xs-sm` is 28 px and `lg-xl` 56 px (1.75 and 3.5 rem), between the sizes in their names. Row 1: all seven sizes. Below, each new size with a picture, initials and a status, a member colour, the ring, a square, the person and a group; text (12 and 20 px), dot (9 and 16 px), ring and corner lie on the same scale.',
      },
    },
    controls: { include: [] },
  },
  render: () => ({
    props: {
      sizes: ['xs', 'xs-sm', 'sm', 'md', 'lg', 'lg-xl', 'xl'],
      between: ['xs-sm', 'lg-xl'],
      crew: [{ name: 'Ben Ito' }, { name: 'Aylin Demir', color: 'member-3' }, { name: 'Jonas Weber' }, { name: 'Ravi Menon' }, { name: 'Emil Sandoval' }],
    },
    template: `
      <div style="display: grid; gap: 24px; color: var(--lc-ink);">
        <div style="display: flex; flex-wrap: wrap; align-items: end; gap: 4px;">
          @for (size of sizes; track size) {
            <div style="display: grid; gap: 4px; justify-items: center; font-size: 0.75rem; color: var(--lc-ink-2);">
              <lc-avatar name="Marlene Lindqvist" [size]="size" />
              {{ size }}
            </div>
          }
        </div>
        @for (size of between; track size) {
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
            <lc-avatar [size]="size" src="/sample/portrait.svg" alt="Clara Bennett" />
            <lc-avatar [size]="size" name="Marlene Lindqvist" status="online" />
            <lc-avatar [size]="size" name="Ben Ito" color="member-2" status="away" />
            <lc-avatar [size]="size" name="Aylin Demir" color="member-3" [showRing]="true" />
            <lc-avatar [size]="size" name="Substrate delivery" shape="square" />
            <lc-avatar [size]="size" fallback="person" alt="Not assigned" />
            <lc-avatar-group [size]="size" [avatars]="crew" [maxItems]="size === 'xs-sm' ? 3 : 1" />
          </div>
        }
      </div>`,
  }),
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';
type LargeTextStory = StoryObj<AvatarComponent & { textSize: StoryTextSize }>;

/** Since 4.1: a box and text size of the app's own, which the reader's text size doesn't change. */
export const FixedSizeLargeText: LargeTextStory = {
  name: 'Fixed Size at 200 % Text',
  decorators: [moduleMetadata({ imports: [AvatarGroupComponent] })],
  args: { textSize: '200%' },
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
    controls: { include: ['textSize'] },
    docs: {
      description: {
        story:
          'Since 4.1: `--lc-avatar-size: 32px` and `--lc-avatar-font-size: 12px` on a list keep every avatar in it at 32 × 32 px, whatever the reader\'s text size: picture, initials, member colour, status, square, person, and a group with its overlap and count. Names and roles grow with the text. The last row has no hooks, so its avatars double with the text. Use them where the box is part of a drawn measure (a plan, a dense table); elsewhere let the avatar grow.',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      people: [
        { name: 'Clara Bennett', role: 'Gardener', src: '/sample/portrait.svg' },
        { name: 'Ben Ito', role: 'Project lead' },
        { name: 'Aylin Demir', role: 'Landscape architect', color: 'member-3', status: 'online' },
        { name: 'Substrate delivery', role: 'Tue 24 Nov, 10:00', shape: 'square' },
        { name: '', role: 'Site manager, not assigned yet' },
      ],
      crew: [{ name: 'Ben Ito' }, { name: 'Aylin Demir', color: 'member-3' }, { name: 'Jonas Weber' }, { name: 'Ravi Menon' }, { name: 'Emil Sandoval' }],
    },
    template: `
      <div [attr.data-lc-story-text]="textSize" style="display: grid; gap: 1rem; padding: 1rem; color: var(--lc-ink); font-size: 1rem; line-height: 1.5;">
        <ul style="--lc-avatar-size: 32px; --lc-avatar-font-size: 12px; display: grid; gap: 0.75rem; margin: 0; padding: 0; list-style: none;">
          @for (person of people; track $index) {
            <li style="display: flex; align-items: center; gap: 12px;">
              <lc-avatar size="sm" [src]="person.src" [name]="person.name" [color]="person.color ?? 'default'" [shape]="person.shape ?? 'circle'"
                [status]="person.status" fallback="person" [decorative]="!person.status" />
              <span style="min-width: 0;">{{ person.name }} <span style="color: var(--lc-ink-2);">{{ person.role }}</span></span>
            </li>
          }
          <li style="display: flex; align-items: center; gap: 12px;">
            <lc-avatar-group size="sm" [avatars]="crew" [maxItems]="3" />
            <span style="min-width: 0;">Crew on the roof garden</span>
          </li>
        </ul>
        <div style="display: flex; align-items: center; gap: 12px;">
          <lc-avatar size="sm" name="Ben Ito" [decorative]="true" />
          <span style="min-width: 0;">Ben Ito <span style="color: var(--lc-ink-2);">without the hooks</span></span>
        </div>
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};
