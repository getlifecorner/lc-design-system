import type { Meta, StoryObj } from '@storybook/angular';
import { AvatarGroupComponent } from './avatar-group.component';

const meta: Meta<AvatarGroupComponent> = {
  title: 'Data Display/Avatar Group',
  component: AvatarGroupComponent,
  argTypes: {
    avatars: {
      description:
      'Avatars to show (`AvatarGroupItem[]`: `name`, `src`, `alt`, `color` — `default` or a member colour `member-1` … `member-6`). Since 3.48: `bg` / `fg` set the item\'s identity colours (`--lc-avatar-bg` / `--lc-avatar-fg` on that avatar; any colour or `var()`), pick a 4.5:1 pair',
      table: { defaultValue: { summary: '[]' } },
    },
    size: {
      control: 'select',
      options: ['xs', 'xs-sm', 'sm', 'md', 'lg', 'lg-xl', 'xl'],
      description:
        'Size of every avatar and of the count; `xs-sm` (28 px) and `lg-xl` (56 px) since 4.1. `--lc-avatar-size` and `--lc-avatar-font-size` (see `lc-avatar`) reach the avatars, their overlap and the count',
      table: { defaultValue: { summary: 'md' } },
    },
    maxItems: { control: 'number', description: 'Maximum visible avatars before the "+N" count', table: { defaultValue: { summary: '5' } } },
    showRing: {
      control: 'boolean',
      description:
      'Separate the avatars with a ring in the page colour (`--lc-avatar-ring-color`, default `--lc-sheet`) instead of the 2 px surface border; later avatars sit on top',
      table: { defaultValue: { summary: 'false' } },
    },
    overlap: {
      control: 'text',
      description: 'How far each avatar overlaps the previous one (CSS length, e.g. `4px`); empty keeps the size default (2–12 px), which leaves the initials readable',
      table: { defaultValue: { summary: "''" } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Avatar group component for displaying multiple user avatars.

Use for several people overlapping, with a maximum and an overflow count (\`maxItems\`); one person is \`lc-avatar\`.

**Key Features:**
- Overlapping avatar display with configurable max visible count
- Overflow indicator showing remaining count
- One size for all avatars and the count (xs, xs-sm, sm, md, lg, lg-xl, xl)
- Automatic truncation after \`maxItems\`
- Member colours per item (\`color\`), later avatars on top
- \`showRing\` + \`overlap="4px"\`: a compact member row
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<AvatarGroupComponent>;

const teamMembers = [
  { name: 'Marlene Lindqvist' },
  { name: 'Ben Ito' },
  { name: 'Aylin Demir' },
  { name: 'Jonas Weber' },
  { name: 'Nora Castellan' },
  { name: 'Ravi Menon' },
  { name: 'Emil Sandoval' },
];

export const Default: Story = {
  args: { avatars: teamMembers, size: 'md', maxItems: 5 },
};

export const Small: Story = {
  args: { avatars: teamMembers.slice(0, 4), size: 'sm', maxItems: 4 },
};

export const Large: Story = {
  args: { avatars: teamMembers, size: 'lg', maxItems: 4 },
};

export const NoOverflow: Story = {
  args: { avatars: teamMembers.slice(0, 3), size: 'md', maxItems: 5 },
};

export const WithImages: Story = {
  args: {
    avatars: [
      { name: 'Marlene', src: '/sample/portrait.svg', alt: 'Marlene' },
      { name: 'Ben', src: '/sample/portrait.svg', alt: 'Ben' },
      { name: 'Aylin', src: '/sample/portrait.svg', alt: 'Aylin' },
      { name: 'Jonas', src: '/sample/portrait.svg', alt: 'Jonas' },
      { name: 'Nora', src: '/sample/portrait.svg', alt: 'Nora' },
    ],
    size: 'lg',
    maxItems: 4,
  },
};

/** A compact member row: member colours, a page-coloured ring and a 4 px overlap. */
export const MemberRow: Story = {
  args: {
    avatars: [
      { name: 'Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth', color: 'member-1' },
      { name: 'Ben Ito', color: 'member-2' },
      { name: 'Aylin Demir', color: 'member-3' },
    ],
    size: 'sm',
    showRing: true,
    overlap: '4px',
  },
};

/** Since 3.48: presence wears the tone of each person's chip. */
export const IdentityColours: Story = {
  name: 'Identity Colours',
  parameters: {
    docs: {
      description: {
        story:
        'Since 3.48: `AvatarGroupItem.bg` / `fg` give each avatar its identity colour (set as `--lc-avatar-bg` / `--lc-avatar-fg` on that avatar), so presence wears the same tone as the person\'s chip. The demo pairs are theme-independent: white on #0f5e74 (7.31:1), #9a4a14 (6.24:1) and #4b3f8f (8.73:1); the fourth avatar keeps a member colour.',
      },
    },
  },
  args: {
    avatars: [
      { name: 'Aylin Demir', bg: '#0f5e74', fg: '#ffffff' },
      { name: 'Ben Ito', bg: '#9a4a14', fg: '#ffffff' },
      { name: 'Kai von Stein', bg: '#4b3f8f', fg: '#ffffff' },
      { name: 'Ada Morgen', color: 'member-2' },
    ],
    size: 'md',
    showRing: true,
  },
};

