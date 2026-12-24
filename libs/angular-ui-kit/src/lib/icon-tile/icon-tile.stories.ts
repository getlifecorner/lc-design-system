import type { Meta, StoryObj } from '@storybook/angular';
import { IconTileComponent } from './icon-tile.component';

const meta: Meta<IconTileComponent> = {
  title: 'Components/Icon Tile',
  component: IconTileComponent,
  parameters: {
    docs: {
      description: {
        component: `
An icon on a small square in an area colour, in front of the name of a category, a list row or a table group. Since 4.0.

**Key Features:**
- \`accent\` 1 to 6: the project's area colours, the same numbers as on navigation items and tabs; 0 is neutral
- Two sizes: 38 px for cards and list rows, 26 px for table rows
- The icon keeps 3:1 on every area colour in both themes

It is decorative and hidden from assistive technology. Always write the name beside it.
        `,
      },
    },
  },
  argTypes: {
    name: { control: 'text', description: 'Name of the icon (as on `lc-icon`)', table: { defaultValue: { summary: '(required)' } } },
    accent: { control: 'select', options: [0, 1, 2, 3, 4, 5, 6], description: 'Area colour, 1 to 6; 0 is neutral', table: { defaultValue: { summary: '0' } } },
    size: { control: 'inline-radio', options: ['md', 'sm'], description: '`md` (38 px) for cards and list rows, `sm` (26 px) for table rows', table: { defaultValue: { summary: "'md'" } } },
  },
};

export default meta;
type Story = StoryObj<IconTileComponent>;

export const Default: Story = { args: { name: 'folder', accent: 1 } };

export const Sizes: Story = {
  name: 'Sizes',
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 16px">
        <lc-icon-tile name="folder" [accent]="1" size="sm" />
        <lc-icon-tile name="folder" [accent]="1" size="md" />
        <lc-icon-tile name="folder" [accent]="0" size="md" />
      </div>`,
  }),
};

export const AreasDe: Story = {
  name: 'Areas (DE)',
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      sizes: ['md', 'sm'],
      areas: [
        ['Planung', 'folder', 1], ['Bau', 'home', 2], ['Pflege', 'calendar', 3], ['Lager', 'package', 4],
        ['Beleuchtung', 'bulb', 5], ['Kundschaft', 'users', 6], ['Übriges', 'dots', 0],
      ],
    },
    template: `
      <div lang="de" style="display: grid; gap: 24px">
        @for (size of sizes; track size) {
          <ul style="display: flex; flex-wrap: wrap; gap: 12px 24px; margin: 0; padding: 0; list-style: none">
            @for (area of areas; track area[0]) {
              <li style="display: flex; align-items: center; gap: 10px"><lc-icon-tile [name]="area[1]" [accent]="area[2]" [size]="size" />{{ area[0] }}</li>
            }
          </ul>
        }
      </div>`,
  }),
};

export const InListRow: Story = {
  name: 'In a list row',
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <ul style="margin: 0; padding: 0; list-style: none; width: min(420px, 100%); background: var(--lc-surface); border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card);">
        <li style="display: flex; align-items: center; gap: 12px; min-height: var(--lc-row-height); padding: var(--lc-space-2) var(--lc-card-padding);">
          <lc-icon-tile name="folder" [accent]="1" />
          <span style="display: grid; min-width: 0;">
            <span style="font-weight: 600; color: var(--lc-ink);">Site plans</span>
            <span style="font-size: var(--lc-text-sm); color: var(--lc-ink-2);">Planning · 14 files</span>
          </span>
        </li>
        <li style="display: flex; align-items: center; gap: 12px; min-height: var(--lc-row-height); padding: var(--lc-space-2) var(--lc-card-padding); border-top: 1px solid var(--lc-divider);">
          <lc-icon-tile name="home" [accent]="2" />
          <span style="display: grid; min-width: 0;">
            <span style="font-weight: 600; color: var(--lc-ink);">Roof repair</span>
            <span style="font-size: var(--lc-text-sm); color: var(--lc-ink-2);">Construction · due Friday</span>
          </span>
        </li>
        <li style="display: flex; align-items: center; gap: 12px; min-height: var(--lc-row-height); padding: var(--lc-space-2) var(--lc-card-padding); border-top: 1px solid var(--lc-divider);">
          <lc-icon-tile name="package" [accent]="4" />
          <span style="display: grid; min-width: 0;">
            <span style="font-weight: 600; color: var(--lc-ink);">Timber delivery</span>
            <span style="font-size: var(--lc-text-sm); color: var(--lc-ink-2);">Storage · received</span>
          </span>
        </li>
      </ul>`,
  }),
};
