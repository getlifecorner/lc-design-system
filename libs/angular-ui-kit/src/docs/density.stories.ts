import type { Meta, StoryObj } from '@storybook/angular';

/**
 * The two densities. No component takes an input for it: `data-lc-density` on an
 * element above sets the measures, and every component below reads them.
 */
const meta: Meta = {
  title: 'Design Tokens/Density',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
\`data-lc-density\` on \`<html>\` sets the density of an app: \`compact\` (default) or \`roomy\`. On any other
element it sets the density of that part of the page. Below 1024 px and on a touch screen both give every
control at least 44 px. Below 768 px \`roomy\` has the spaces of \`compact\` (since 4.1).

The values and when to use which are on [Spacing and density](?path=/docs/design-tokens-spacing--docs).
        `,
      },
    },
  },
};

export default meta;
type Story = StoryObj;

const head = (title: string, note: string) => `
  <div style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px">
    <h2 style="margin: 0; font-size: var(--lc-heading)">${title}</h2>
    <code>${note}</code>
  </div>`;

const sample = (id: string) => `
  <lc-card>
    <div style="display: grid; gap: var(--lc-gap)">
      <lc-input label="Project" [value]="'Library roof'" />
      <lc-select label="Status" [options]="statuses" [value]="'progress'" />
      <div style="display: flex; flex-wrap: wrap; gap: var(--lc-gap-sm)">
        <lc-button variant="primary">Save</lc-button>
        <lc-button variant="outline">Cancel</lc-button>
      </div>
    </div>
  </lc-card>
  <lc-alert tone="info" title="Two offers are open">The roofer answers by Friday.</lc-alert>
  <lc-table caption="Projects, ${id}" [columns]="columns" [data]="rows" />`;

const props = {
  statuses: [
    { value: 'progress', label: 'In progress' },
    { value: 'review', label: 'In review' },
  ],
  columns: [
    { key: 'project', label: 'Project' },
    { key: 'due', label: 'Due' },
    { key: 'budget', label: 'Budget', align: 'end' },
  ],
  rows: [
    { project: 'Library roof', due: '15 October', budget: '€48,000' },
    { project: 'Harbour office', due: '3 November', budget: '€126,500' },
    { project: 'School canteen', due: '20 November', budget: '€32,900' },
  ],
};

const panel = 'display: grid; align-content: start; gap: var(--lc-gap); min-width: 0; padding: var(--lc-page-padding); background: var(--lc-sheet)';

export const SideBySide: Story = {
  name: 'Side By Side',
  parameters: {
    docs: { description: { story: 'The same components twice. Only `data-lc-density` differs. Below 768 px the gaps, the card paddings and the heights are the same in both (since 4.1); the headings stay larger in `roomy`.' } },
  },
  render: () => ({
    props,
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 1px; background: var(--lc-hairline)">
        <section data-lc-density="compact" style="${panel}">${head('Compact', 'data-lc-density="compact"')}${sample('compact')}</section>
        <section data-lc-density="roomy" style="${panel}">${head('Roomy', 'data-lc-density="roomy"')}${sample('roomy')}</section>
      </div>`,
  }),
};

export const PartOfAPage: Story = {
  name: 'Part Of A Page',
  parameters: {
    docs: { description: { story: 'A roomy page with one compact table. The nearest `data-lc-density` counts.' } },
  },
  render: () => ({
    props,
    template: `
      <main data-lc-density="roomy" style="${panel}">
        <h1 class="lc-title" style="margin: 0">Projects in autumn</h1>
        <lc-card>
          <p style="margin: 0">Three projects start before the end of the year. Their budgets are approved.</p>
        </lc-card>
        <section data-lc-density="compact">
          <lc-table caption="Projects in autumn" [columns]="columns" [data]="rows" />
        </section>
      </main>`,
  }),
};

const MEASURES = [
  'gap-xs', 'gap-sm', 'gap', 'gap-lg', 'gap-xl', 'section-gap',
  'card-padding-xs', 'card-padding-sm', 'card-padding', 'card-padding-lg', 'card-padding-xl', 'page-padding',
  'control-height-sm', 'control-height', 'control-height-lg', 'row-height',
];

export const Measures: Story = {
  parameters: {
    docs: { description: { story: 'Every measure at its size, read from the live tokens. Below 768 px the five gaps and the five card paddings of `roomy` are those of `compact` (since 4.1).' } },
  },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: 1px; background: var(--lc-hairline)">
        ${(['compact', 'roomy'] as const)
          .map(
            (density) => `
        <section data-lc-density="${density}" style="${panel}">
          ${head(density === 'compact' ? 'Compact' : 'Roomy', `data-lc-density="${density}"`)}
          <ul style="display: grid; gap: 6px; margin: 0; padding: 0; list-style: none">
            ${MEASURES.map(
              (name) => `
            <li style="display: flex; align-items: center; gap: 12px">
              <code style="flex: none; width: 13rem">--lc-${name}</code>
              <span aria-hidden="true" style="width: var(--lc-${name}); height: 10px; background: var(--lc-area-1); border-radius: 2px"></span>
            </li>`,
            ).join('')}
          </ul>
        </section>`,
          )
          .join('')}
      </div>`,
  }),
};
