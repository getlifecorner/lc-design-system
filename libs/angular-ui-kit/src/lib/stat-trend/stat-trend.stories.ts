import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { StatTrendComponent, StatTrendDirection, StatTrendLabels, StatTrendTone } from './stat-trend.component';
import { SparklineComponent } from '../sparkline/sparkline.component';
import { CardComponent } from '../card/card.component';
import { BadgeComponent } from '../badge/badge.component';

const meta: Meta<StatTrendComponent> = {
  title: 'Charts/Stat Trend',
  component: StatTrendComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [SparklineComponent],
    }),
  ],
  argTypes: {
    direction: {
      control: 'select',
      options: [undefined, 'up', 'down', 'neutral'],
      description: 'Trend direction (arrow and, without `tone`, the colour). Auto-detected from `change` if not set.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    tone: {
      control: 'select',
      options: [undefined, 'success', 'danger', 'neutral'],
      description:
        'Whether the change is good or bad, independent of its direction (a rise in costs is bad). Colours the change and the default sparkline; the arrow keeps the direction. Adds a screen-reader text ", up, unfavourable".',
      table: { defaultValue: { summary: 'undefined' } },
    },
    labels: {
      control: 'object',
      description:
        'Words of the screen-reader text when `tone` is set: `up`, `down`, `unchanged`, `success`, `danger`, `neutral`. Missing keys fall back to English (up, down, unchanged, favourable, unfavourable, neutral).',
      table: { defaultValue: { summary: '{}' } },
    },
    sparklineAriaLabel: {
      control: 'text',
      description:
        'Accessible name and tooltip of the sparkline (since 3.64), for example `Last 6 months: min 2, max 4, last 4`. Empty: the generated summary, see `sparklineSummaryLabel`.',
      table: { defaultValue: { summary: "''" } },
    },
    sparklineSummaryLabel: {
      control: 'text',
      description:
        'Since 4.2: generated name and tooltip of the sparkline. `{n}` is the number of points, `{min}`, `{max}` and `{last}` are values in the form of `sparklineFormatValue`. German „Verlauf: {n} Punkte, min. {min}, max. {max}, zuletzt {last}“. Not used with `sparklineAriaLabel`.',
      table: { defaultValue: { summary: "'Sparkline: {n} points, min {min}, max {max}, last {last}'" } },
    },
    sparklineFormatValue: {
      control: false,
      description:
        'Since 4.2: formats the values in the generated name of the sparkline, for example with a decimal comma. Default: float-safe `String(value)`.',
      table: { defaultValue: { summary: 'formatChartValue' } },
    },
    iconPosition: {
      control: 'select',
      options: ['end', 'after-label'],
      description:
        "Since 3.52: where the header `icon` sits. `'end'` at the end of the header, before a `[stat-trend-end]` element (as before); `'after-label'` 8 px after the label, also in a wide (`fullWidth`) header.",
      table: { defaultValue: { summary: 'end' } },
    },
    iconVariant: {
      control: 'select',
      options: ['tile', 'plain'],
      description:
        "Since 4.1: look of the header `icon`. `'tile'` on a tinted 26 px tile; `'plain'` the glyph alone, as large as the label's text and in its colour, for a row of figures whose values should lead.",
      table: { defaultValue: { summary: 'tile' } },
    },
    fullWidth: {
      control: 'boolean',
      description:
        'Since 3.52: the tile takes the full width of its container (`display: block; inline-size: 100%`), so the header reaches the container\'s end edge. The value and the change keep their size and start position, and the sparkline is as wide as the tile (since 4.0).',
      table: { defaultValue: { summary: 'false' } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Stat trend component for displaying KPI values with change indicators.

Use for each figure of a grid with a change, for pages with more than four figures; the one main number of a page is \`lc-summary-band\`.

**Key Features:**
- Value display with label and optional icon
- Change percentage with auto-detected trend direction (up/down/neutral)
- Color-coded trend indicator (green for up, red for down)
- \`tone\` colours by good or bad instead (costs rising = \`danger\`); the arrow keeps the direction and a screen-reader text names both
- Optional embedded sparkline chart
- Configurable sparkline color theme
- Since 4.1: \`iconVariant="plain"\` shows the header icon without its tile, for a row of figures
- Since 3.60.1: from 125 % text size the change moves under the value where both don't fit, so a tile keeps its text inside a narrow card
- Since 3.52: header arrangement. \`fullWidth\` fills the container, \`iconPosition="after-label"\` puts the icon 8 px after the label, and the \`[stat-trend-end]\` slot takes one element (a state \`lc-badge\`) at the end of the header, vertically centred on the label row

**Header slot \`[stat-trend-end]\` (since 3.52):**
- Order is always label, icon, slot: the slot is the last item at the end edge, \`iconPosition\` moves only the icon (\`end\` = just before the slot, \`after-label\` = after the label). Reading and focus order equal the visual order.
- The slot renders only with a \`label\` or \`icon\`: the header needs one, and a state badge without a label has no context.
- When label, icon and slot don't fit on one row, the slot moves to a second header row at the start; the label hyphenates only when it alone is wider than its row (set \`lang\`). A long badge text needs \`lc-badge [wrap]="true"\`.
- Start the slot's text with a space (\`&ngsp;\` or the text on its own line), also inside an \`lc-badge\`: axe's WCAG 2.5.3 check joins the label and the slot text without one ("MaßnahmenTeilweise"). In a clickable \`lc-card\`, the card's \`ariaLabel\` holds the badge text in order ("Offene Maßnahmen: Teilweise umgesetzt, 27") and the slot holds no control.
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<StatTrendComponent>;

export const UpTrend: Story = {
  args: {
    label: 'Revenue',
    value: '$42,350',
    change: '+12.5%',
    sparklineData: [20, 25, 22, 30, 28, 35, 32, 40, 38, 42],
  },
};

export const DownTrend: Story = {
  args: {
    label: 'Churn Rate',
    value: '3.2%',
    change: '-0.8%',
    sparklineData: [8, 7, 7.5, 6, 5.5, 5, 4.5, 4, 3.5, 3.2],
  },
};

export const Neutral: Story = {
  args: {
    label: 'Users Online',
    value: '1,234',
    change: '0%',
    sparklineData: [120, 125, 118, 122, 120, 123, 119, 121, 124, 123],
  },
};

export const NoSparkline: Story = {
  args: {
    label: 'Total Orders',
    value: '8,421',
    change: '+3.1%',
  },
};

export const ValueOnly: Story = {
  args: {
    value: '99.9%',
    label: 'Uptime',
  },
};

/**
 * Since 3.44: with neither `label` nor `icon` there is no header row: no
 * element and no gap, so the value row starts at the top.
 */
export const WithoutHeader: Story = {
  name: 'Without Header',
  parameters: {
    docs: {
      description: {
        story:
          'Value and change only (left): no header element and no gap above the value row, so the tile is as high as its row. Right, for comparison, the same tile with a `label`. Before 3.44 the left tile rendered an empty header and a gap.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: flex-start;">
        <lc-stat-trend value="48,210" change="+3.1%"></lc-stat-trend>
        <lc-stat-trend label="Open items" value="48,210" change="+3.1%"></lc-stat-trend>
      </div>
    `,
  }),
};

export const DashboardRow: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
        <lc-stat-trend
          label="Revenue"
          value="$42,350"
          change="+12.5%"
          [sparklineData]="revenueData"
        ></lc-stat-trend>

        <lc-stat-trend
          label="Users"
          value="12,842"
          change="+5.2%"
          [sparklineData]="usersData"
        ></lc-stat-trend>

        <lc-stat-trend
          label="Bounce Rate"
          value="24.3%"
          change="-2.1%"
          [sparklineData]="bounceData"
        ></lc-stat-trend>

        <lc-stat-trend
          label="Avg Session"
          value="4m 32s"
          change="0%"
          [sparklineData]="sessionData"
        ></lc-stat-trend>
      </div>
    `,
    props: {
      revenueData: [20, 25, 22, 30, 28, 35, 32, 40, 38, 42],
      usersData: [100, 110, 105, 115, 120, 118, 125, 128, 130, 128],
      bounceData: [35, 32, 30, 28, 27, 26, 25, 24, 25, 24],
      sessionData: [4.2, 4.5, 4.3, 4.6, 4.4, 4.5, 4.3, 4.5, 4.6, 4.5],
    },
    moduleMetadata: {
      imports: [StatTrendComponent],
    },
  }),
};

export const WithIcon: Story = {
  args: {
    label: 'Portfolio Equity',
    value: '$125,430',
    change: '+2.4%',
    icon: 'arrow-trending-up',
    sparklineData: [100, 105, 102, 110, 115, 112, 120, 118, 125],
  },
};

export const CardWrapped: Story = {
  render: () => ({
    template: `
      <lc-card variant="outlined" padding="md" borderRadius="md">
        <lc-stat-trend
          label="Revenue"
          value="$42,350"
          change="+12.5%"
          icon="currency-dollar"
          [sparklineData]="data"
        ></lc-stat-trend>
      </lc-card>
    `,
    props: {
      data: [20, 25, 22, 30, 28, 35, 32, 40, 38, 42],
    },
    moduleMetadata: {
      imports: [StatTrendComponent, CardComponent],
    },
  }),
};

export const CardDashboard: Story = {
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
        <lc-card variant="outlined" padding="md" borderRadius="md">
          <lc-stat-trend
            label="Revenue"
            value="$42,350"
            change="+12.5%"
            icon="currency-dollar"
            [sparklineData]="revenueData"
          ></lc-stat-trend>
        </lc-card>

        <lc-card variant="outlined" padding="md" borderRadius="md">
          <lc-stat-trend
            label="Users"
            value="12,842"
            change="+5.2%"
            icon="users"
            [sparklineData]="usersData"
          ></lc-stat-trend>
        </lc-card>

        <lc-card variant="outlined" padding="md" borderRadius="md">
          <lc-stat-trend
            label="Bounce Rate"
            value="24.3%"
            change="-2.1%"
            icon="arrow-trending-down"
            [sparklineData]="bounceData"
          ></lc-stat-trend>
        </lc-card>

        <lc-card variant="outlined" padding="md" borderRadius="md">
          <lc-stat-trend
            label="Avg Session"
            value="4m 32s"
            change="0%"
            icon="clock"
            [sparklineData]="sessionData"
          ></lc-stat-trend>
        </lc-card>
      </div>
    `,
    props: {
      revenueData: [20, 25, 22, 30, 28, 35, 32, 40, 38, 42],
      usersData: [100, 110, 105, 115, 120, 118, 125, 128, 130, 128],
      bounceData: [35, 32, 30, 28, 27, 26, 25, 24, 25, 24],
      sessionData: [4.2, 4.5, 4.3, 4.6, 4.4, 4.5, 4.3, 4.5, 4.6, 4.5],
    },
    moduleMetadata: {
      imports: [StatTrendComponent, CardComponent],
    },
  }),
};

/** German words of the screen-reader text. */
const DE_LABELS: StatTrendLabels = {
  up: 'gestiegen',
  down: 'gesunken',
  unchanged: 'unverändert',
  success: 'günstig',
  danger: 'ungünstig',
  neutral: 'neutral',
};

/**
 * Costs: a rise in costs is bad, so `tone="danger"` colours "+3,1 %" in the
 * error colours while the arrow still points up. A screen reader hears
 * "+3,1 %, gestiegen, ungünstig" (German `labels`), and `sparklineAriaLabel`
 * (since 3.64) names the line in German.
 */
export const Costs: Story = {
  args: {
    label: 'Kosten (Monat)',
    value: '48,2 Mio. €',
    change: '+3,1 %',
    tone: 'danger',
    labels: DE_LABELS,
    sparklineData: [44.1, 44.8, 45.2, 45.0, 45.9, 46.4, 46.1, 47.0, 47.6, 48.2],
    sparklineAriaLabel: 'Letzte 10 Monate: Minimum 44,1, Maximum 48,2, zuletzt 48,2',
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de">
        <lc-card variant="outlined" padding="md" borderRadius="md" style="display: inline-block;">
          <lc-stat-trend
            [label]="label"
            [value]="value"
            [change]="change"
            [tone]="tone"
            [labels]="labels"
            [sparklineData]="sparklineData"
            [sparklineAriaLabel]="sparklineAriaLabel"
          ></lc-stat-trend>
        </lc-card>
      </div>
    `,
    moduleMetadata: {
      imports: [StatTrendComponent, CardComponent],
    },
  }),
};

/**
 * Since 4.2: the generated summary of the sparkline in German. `sparklineSummaryLabel` holds
 * the words and `sparklineFormatValue` the decimal comma, so a screen reader and the tooltip
 * give „Verlauf: 10 Punkte, min. 44,1, max. 48,2, zuletzt 48,2“ and follow the data.
 */
export const SparklineSummaryDe: Story = {
  name: 'Sparkline Summary (DE)',
  args: {
    ...Costs.args,
    sparklineAriaLabel: '',
    sparklineSummaryLabel: 'Verlauf: {n} Punkte, min. {min}, max. {max}, zuletzt {last}',
    sparklineFormatValue: (value: number) => value.toLocaleString('de-DE'),
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de">
        <lc-card variant="outlined" padding="md" borderRadius="md" style="display: inline-block;">
          <lc-stat-trend
            [label]="label"
            [value]="value"
            [change]="change"
            [tone]="tone"
            [labels]="labels"
            [sparklineData]="sparklineData"
            [sparklineSummaryLabel]="sparklineSummaryLabel"
            [sparklineFormatValue]="sparklineFormatValue"
          ></lc-stat-trend>
        </lc-card>
      </div>
    `,
    moduleMetadata: {
      imports: [StatTrendComponent, CardComponent],
    },
  }),
};

/**
 * Inside a clickable card (WCAG 2.5.3 Label in Name): a KPI tile as `lc-card
 * [clickable]="true"` (`role="button"`) named by `ariaLabel`. Since 3.22.1 the
 * stat trend keeps a space between label, value and change in its text, so the
 * name can contain the visible text: "Gesamtkosten Plan 2026: 571.000,00 €.
 * Herkunft anzeigen" passes axe `label-content-name-mismatch`. Rule: the name
 * holds the tile's visible text in order (label, value, change, then the
 * sparkline's name if there is one); other words ("Herkunft anzeigen", the
 * words of the tone) go before or after that run. A sparkline's name ("Sparkline:
 * 10 points, …") counts as content of the card and has to be repeated in the
 * name. Bind `[clickable]="true"`: a bare `clickable` attribute is an empty
 * string and leaves the card static.
 */
export const InsideAClickableCard: Story = {
  name: 'Inside a clickable card',
  parameters: {
    docs: {
      description: {
        story: `
A KPI tile as a clickable card (\`role="button"\`, named by \`ariaLabel\`). The stat trend keeps a space between label, value and change in its text (since 3.22.1), so a name such as "Gesamtkosten Plan 2026: 571.000,00 €. Herkunft anzeigen" contains the visible text and passes WCAG 2.5.3 (axe \`label-content-name-mismatch\`).

**Naming rule:** the \`ariaLabel\` holds the tile's visible text in order: label, value, change, then the sparkline's name if there is one. Other words, such as "Herkunft anzeigen" or the words of the tone ("gestiegen, ungünstig"), go before or after that run, not inside it.

**Sparkline:** its generated name ("Sparkline: 10 points, min 20, max 42, last 42") counts as content of the card, so a tile with a sparkline repeats it in the card's name.

Bind \`[clickable]="true"\`: a bare \`clickable\` attribute is an empty string and leaves the card static.
`,
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
        <lc-card
          variant="outlined"
          padding="md"
          borderRadius="md"
          [clickable]="true"
          ariaLabel="Total cost plan 2026: €571,000.00. Show source"
        >
          <lc-stat-trend label="Total cost plan 2026" value="€571,000.00" icon="wallet"></lc-stat-trend>
        </lc-card>

        <lc-card
          lang="de"
          variant="outlined"
          padding="md"
          borderRadius="md"
          [clickable]="true"
          ariaLabel="Gesamtkosten Plan 2026: 571.000,00 €. Herkunft anzeigen"
        >
          <lc-stat-trend label="Gesamtkosten Plan 2026" value="571.000,00 €" icon="wallet"></lc-stat-trend>
        </lc-card>

        <lc-card
          lang="de"
          variant="outlined"
          padding="md"
          borderRadius="md"
          [clickable]="true"
          ariaLabel="Gesamtkosten Plan 2026 einschließlich Rückstellungen: 1.234.567,89 €, +3,1 %, gestiegen, ungünstig. Herkunft anzeigen"
        >
          <lc-stat-trend
            label="Gesamtkosten Plan 2026 einschließlich Rückstellungen"
            value="1.234.567,89 €"
            change="+3,1 %"
            tone="danger"
            [labels]="de"
            icon="wallet"
          ></lc-stat-trend>
        </lc-card>
      </div>
    `,
    props: { de: DE_LABELS },
    moduleMetadata: {
      imports: [StatTrendComponent, CardComponent],
    },
  }),
};

/**
 * Sentiment: the same arrows, coloured by what the change means. Costs +3.1% is
 * negative, churn -0.8% positive, a budget variance of +0.4% neutral. Each pill
 * carries a hidden ", up, unfavourable" text.
 */
export const Sentiment: Story = {
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
        <lc-card variant="outlined" padding="md" borderRadius="md">
          <lc-stat-trend
            label="Costs"
            value="€48.2m"
            change="+3.1%"
            tone="danger"
            [sparklineData]="costsData"
          ></lc-stat-trend>
        </lc-card>

        <lc-card variant="outlined" padding="md" borderRadius="md">
          <lc-stat-trend
            label="Churn"
            value="3.2%"
            change="-0.8%"
            tone="success"
            [sparklineData]="churnData"
          ></lc-stat-trend>
        </lc-card>

        <lc-card variant="outlined" padding="md" borderRadius="md">
          <lc-stat-trend
            label="Budget variance"
            value="€0.2m"
            change="+0.4%"
            tone="neutral"
            [sparklineData]="varianceData"
          ></lc-stat-trend>
        </lc-card>
      </div>
    `,
    props: {
      costsData: [44.1, 44.8, 45.2, 45.0, 45.9, 46.4, 46.1, 47.0, 47.6, 48.2],
      churnData: [8, 7, 7.5, 6, 5.5, 5, 4.5, 4, 3.5, 3.2],
      varianceData: [0.1, 0.15, 0.12, 0.18, 0.14, 0.16, 0.2, 0.17, 0.19, 0.2],
    },
    moduleMetadata: {
      imports: [StatTrendComponent, CardComponent],
    },
  }),
};

/** The revenue series of the *Header Arrangement* cards. */
const REVENUE_DATA = [20, 25, 22, 30, 28, 35, 32, 40, 38, 42];

/**
 * KPI tiles (since 3.52): `fullWidth` tiles with a state badge in
 * `[stat-trend-end]`. Tile A is a clickable card whose name holds the badge
 * text in order.
 */
export const KpiTile: Story = {
  name: 'KPI Tile (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: `
Since 3.52: KPI tiles with \`fullWidth\`, so the header reaches the card's end edge, and a state \`lc-badge\` in the \`[stat-trend-end]\` slot. Tiles A and C put the icon after the label (\`iconPosition="after-label"\`), tile B keeps it at the end, just before the badge.

At 360 px and in the three columns at 1024 px, "OFFENE MASSNAHMEN", the icon and "Teilweise umgesetzt" don't fit on one row, so the badge moves to a second header row at the start (header 48 px); at 1280 px each header is one row with the badge at the card's end edge, centred on the label. Tile A is a clickable card named "Offene Maßnahmen: Teilweise umgesetzt, 27": the badge text is part of the name, in order, and its text starts with a space (\`&ngsp;\`), so axe's WCAG 2.5.3 check reads two words.
`,
      },
    },
  },
  render: () => ({
    props: { de: DE_LABELS },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
        <lc-card
          variant="outlined"
          padding="md"
          borderRadius="md"
          [clickable]="true"
          ariaLabel="Offene Maßnahmen: Teilweise umgesetzt, 27"
        >
          <lc-stat-trend label="Offene Maßnahmen" value="27" icon="info-circle" iconPosition="after-label" [fullWidth]="true">
            <lc-badge stat-trend-end tone="warning" [rounded]="true" [wrap]="true">&ngsp;Teilweise umgesetzt</lc-badge>
          </lc-stat-trend>
        </lc-card>

        <lc-card variant="outlined" padding="md" borderRadius="md">
          <lc-stat-trend
            label="Einsparung 2026"
            value="1,2 Mio. €"
            change="+4,0 %"
            tone="success"
            [labels]="de"
            icon="chart-bar"
            [fullWidth]="true"
          >
            <lc-badge stat-trend-end tone="success" [rounded]="true">&ngsp;Im Plan</lc-badge>
          </lc-stat-trend>
        </lc-card>

        <lc-card variant="outlined" padding="md" borderRadius="md">
          <lc-stat-trend label="Budgetabweichung" value="−3,4 %" icon="info-circle" iconPosition="after-label" [fullWidth]="true">
            <lc-badge stat-trend-end tone="danger" [rounded]="true">&ngsp;Kritisch</lc-badge>
          </lc-stat-trend>
        </lc-card>
      </div>
    `,
    moduleMetadata: {
      imports: [StatTrendComponent, CardComponent, BadgeComponent],
    },
  }),
};

/** One *Header Arrangement* card: `fullWidth`, `iconPosition`, slot. */
const arrangementCard = (attrs: string, slot: boolean) => `
        <lc-card variant="outlined" padding="md" borderRadius="md">
          <lc-stat-trend label="Revenue" value="$42,350" change="+12.5%" icon="currency-dollar" [sparklineData]="data" ${attrs}>${
            slot ? `
            <lc-badge stat-trend-end tone="success" [rounded]="true">&ngsp;On track</lc-badge>
          ` : ''
          }</lc-stat-trend>
        </lc-card>`;

/**
 * Header arrangement (since 3.52): the combinations of `fullWidth`,
 * `iconPosition` and the `[stat-trend-end]` slot in a 400 px column.
 */
export const HeaderArrangement: Story = {
  name: 'Header Arrangement',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: `
Since 3.52: six cards in a 400 px column, top to bottom.

1. Default: the header is as wide as the tile's content (unchanged).
2. \`fullWidth\`: the icon sits at the card's end edge.
3. \`fullWidth\` + \`iconPosition="after-label"\`: the icon 8 px after the label.
4. \`fullWidth\` + slot: the icon 8 px before the badge, both at the end edge.
5. \`fullWidth\` + \`after-label\` + slot: the icon after the label, the badge at the end edge.
6. Slot without \`fullWidth\`: label, icon and badge as wide as their content; free space only when the value row or the sparkline is wider.

The order is always label, icon, slot. The value and the change keep their size and start position. The sparkline is 120 px wide, or as wide as a \`fullWidth\` tile (since 4.0).
`,
      },
    },
  },
  render: () => ({
    props: { data: REVENUE_DATA },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 400px;">${[
        arrangementCard('', false),
        arrangementCard('[fullWidth]="true"', false),
        arrangementCard('[fullWidth]="true" iconPosition="after-label"', false),
        arrangementCard('[fullWidth]="true"', true),
        arrangementCard('[fullWidth]="true" iconPosition="after-label"', true),
        arrangementCard('', true),
      ].join('')}
      </div>
    `,
    moduleMetadata: {
      imports: [StatTrendComponent, CardComponent, BadgeComponent, SparklineComponent],
    },
  }),
};

/** Header arrangement in a right-to-left page (since 3.52): cards 4 and 5 mirrored. */
export const HeaderRtl: Story = {
  name: 'Header RTL',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.52: cards 4 and 5 of *Header Arrangement* in `dir="rtl"`. The header mirrors: the label starts at the right edge, the badge sits at the left edge, and with `iconPosition="after-label"` the icon follows the label to its left. All new rules use logical properties.',
      },
    },
  },
  render: () => ({
    props: { data: REVENUE_DATA },
    template: `
      <div dir="rtl" style="display: flex; flex-direction: column; gap: 1rem; max-width: 400px;">${[
        arrangementCard('[fullWidth]="true"', true),
        arrangementCard('[fullWidth]="true" iconPosition="after-label"', true),
      ].join('')}
      </div>
    `,
    moduleMetadata: {
      imports: [StatTrendComponent, CardComponent, BadgeComponent, SparklineComponent],
    },
  }),
};

/** One figure of *Six Figures with Plain Icons*. */
interface PlainFigure {
  icon: string;
  label: string;
  value: string;
  change: string;
  direction: StatTrendDirection;
  tone: StatTrendTone;
}

const figure = (icon: string, label: string, value: string, change: string, direction: StatTrendDirection, tone: StatTrendTone): PlainFigure => ({
  icon,
  label,
  value,
  change,
  direction,
  tone,
});

const FIGURES_EN: readonly PlainFigure[] = [
  figure('folder', 'Projects', '5', '+1', 'up', 'success'),
  figure('file-text', 'Open invoices', '9', '−2', 'down', 'success'),
  figure('wallet', 'Budget used', '63%', '+5%', 'up', 'neutral'),
  figure('clock', 'Hours', '412', '+3.0%', 'up', 'neutral'),
  figure('checklist', 'Open tasks', '18', '−4', 'down', 'success'),
  figure('target', 'On time', '96%', '+1%', 'up', 'success'),
];

const FIGURES_DE: readonly PlainFigure[] = [
  figure('folder', 'Projekte', '5', '+1', 'up', 'success'),
  figure('file-text', 'Offene Rechnungen', '9', '−2', 'down', 'success'),
  figure('wallet', 'Budget verbraucht', '63\u00A0%', '+5\u00A0%', 'up', 'neutral'),
  figure('clock', 'Stunden', '412', '+3,0\u00A0%', 'up', 'neutral'),
  figure('checklist', 'Offene Aufgaben', '18', '−4', 'down', 'success'),
  figure('target', 'Termingerecht', '96\u00A0%', '+1\u00A0%', 'up', 'success'),
];

/** Six figures of one language in cards, as many in a row as fit. */
const plainFigures = (lang: 'en' | 'de') => `
        <div lang="${lang}" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr)); gap: var(--lc-gap);">
          @for (figure of ${lang}; track figure.icon) {
            <lc-card variant="outlined">
              <lc-stat-trend
                [fullWidth]="true"
                [icon]="figure.icon"
                [iconVariant]="iconVariant"
                [label]="figure.label"
                [value]="figure.value"
                [change]="figure.change"
                [direction]="figure.direction"
                [tone]="figure.tone"${lang === 'de' ? `
                [labels]="deLabels"` : ''}
              />
            </lc-card>
          }
        </div>`;

/** A row of figures with their icons (since 4.1): without the tiles the values lead. */
export const PlainIcons: Story = {
  name: 'Six Figures with Plain Icons (EN, DE)',
  args: { iconVariant: 'plain' },
  parameters: {
    controls: { include: ['iconVariant'] },
    docs: {
      description: {
        story:
          'Since 4.1: `iconVariant="plain"` shows the header icon without its tile, as large as the label\'s text and in its colour, so in a row of figures the values lead. The header is as high as one without an icon. Switch the control to `tile` to compare: label, value and change keep their start edge. Six figures stand in a row at 1280 px and in two columns at 360 px.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, en: FIGURES_EN, de: FIGURES_DE, deLabels: DE_LABELS },
    template: `
      <div style="display: flex; flex-direction: column; gap: 2rem;">${plainFigures('en')}${plainFigures('de')}
      </div>
    `,
    moduleMetadata: {
      imports: [StatTrendComponent, CardComponent],
    },
  }),
};

/** Long labels beside the icon (since 4.2): the label wraps, the tile stays inside its card. */
export const LongLabels: Story = {
  name: 'Long Labels (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Since 4.2: a label that is longer than its card wraps beside the icon, and a word that is longer than the line breaks at a syllable (it needs the page's `lang`), so the icon keeps its size and stays inside the card's padding. Before, a long label pushed the icon up to 23 px out of its place. Three cards: a label of 61 letters, one of a single long word, and one with a badge in the `[stat-trend-end]` slot. German, at 320 px width and more.",
      },
    },
  },
  render: () => ({
    props: { de: DE_LABELS },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: var(--lc-gap);">
        <lc-card variant="outlined">
          <lc-stat-trend label="Durchschnittliche Bearbeitungszeit je Angebot in Arbeitstagen" value="4,5" change="−0,5" direction="down" tone="success" [labels]="de" icon="clock" [fullWidth]="true" />
        </lc-card>
        <lc-card variant="outlined">
          <lc-stat-trend label="Grünflächenpflegevereinbarungen" value="38" change="+4" tone="success" [labels]="de" icon="file-text" />
        </lc-card>
        <lc-card variant="outlined">
          <lc-stat-trend label="Durchschnittliche Bearbeitungszeit je Angebot in Arbeitstagen" value="4,5" icon="clock" iconPosition="after-label" [fullWidth]="true">
            <lc-badge stat-trend-end tone="success" [rounded]="true">&ngsp;Im Plan</lc-badge>
          </lc-stat-trend>
        </lc-card>
      </div>
    `,
    moduleMetadata: {
      imports: [StatTrendComponent, CardComponent, BadgeComponent],
    },
  }),
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';

const LARGE_TEXT_STYLE = `<style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`;

/** Two KPI tiles in cards: a short change and, with a tone, a long one. */
const largeTextTiles = (
  lang: 'de' | 'en',
  first: { label: string; value: string; change: string },
  second: { label: string; value: string; change: string },
) => {
  const trend = lang === 'de' ? ' sparklineAriaLabel="Letzte 10 Monate: Minimum 20, Maximum 42, zuletzt 42"' : '';
  return `
  <div lang="${lang}" style="display: flex; flex-direction: column; gap: 16px;">
    <lc-card variant="outlined">
      <lc-stat-trend label="${first.label}" value="${first.value}" change="${first.change}" icon="chart-bar" [sparklineData]="data"${trend} />
    </lc-card>
    <lc-card variant="outlined">
      <lc-stat-trend label="${second.label}" value="${second.value}" change="${second.change}" tone="success" ${lang === 'de' ? '[labels]="deLabels" ' : ''}icon="file-text" [sparklineData]="data"${trend} />
    </lc-card>
  </div>`;
};

/**
 * Since 3.60.1 (WCAG 1.4.4): KPI tiles in cards at enlarged text. The change
 * moves under the value where both don't fit.
 */
export const LargeText: StoryObj<StatTrendComponent & { textSize: StoryTextSize }> = {
  name: 'KPI Cards at 200 % Text (phone)',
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
          "Since 3.60.1: tiles with an `icon` and a sparkline in cards at 200 % root text. From 125 % text size (a 20 px root), at every width, the change moves under the value where both don't fit, a long change wraps inside its pill, and a long `label` hyphenates in the page's `lang`. Before, value or change could run past the card. At 100 % (`textSize`) nothing changes. A value wider than its tile breaks between two digits, so use a compact value („48,2 Mio. €“) for long numbers. German, then English. Open it in the canvas at 360 or 320 px.",
      },
    },
  },
  render: (args) => ({
    props: { ...args, data: REVENUE_DATA, deLabels: DE_LABELS },
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 16px; display: flex; flex-direction: column; gap: 32px;">
        ${largeTextTiles(
          'de',
          { label: 'Umsatz', value: '482.350&nbsp;€', change: '+12,5&nbsp;%' },
          { label: 'Auftragseingang', value: '48,2&nbsp;Mio.&nbsp;€', change: '+3,1&nbsp;% zum Vormonat' },
        )}
        ${largeTextTiles(
          'en',
          { label: 'Revenue', value: '$482,350', change: '+12.5%' },
          { label: 'Order intake', value: '$48.2m', change: '+3.1% on last month' },
        )}
      </div>
      ${LARGE_TEXT_STYLE}`,
    moduleMetadata: {
      imports: [StatTrendComponent, CardComponent],
    },
  }),
};
