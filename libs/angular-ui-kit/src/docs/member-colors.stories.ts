import type { Meta, StoryObj } from '@storybook/angular';

/**
 * One colour per member of a team, as tokens. Shown here as plain swatches; the
 * avatar components take them as an input.
 */
const meta: Meta = {
  title: 'Design Tokens/Member Colours',
  parameters: {
    docs: {
      description: {
        component: `
Six **member colours** for the people in a team, \`--lc-member-1\` …
\`--lc-member-6\`: teal \`#1A6A79\`, rust \`#B04A22\`, violet \`#4E3F84\`,
sage \`#5F7150\`, berry \`#9E3846\`, slate \`#5A798C\`. The same in light and dark,
each with **white initials** (\`--lc-on-member\`) at 6.21 · 5.46 · 8.87 · 5.30 ·
6.76 · 4.62:1. In a template: \`<lc-avatar name="Marlene Lang" color="member-1" />\`.

**Rules:** assign them in join order and keep a person's colour stable while
they are a member (never reuse one meanwhile). Use them only on avatars (initials), never for text or actions. Colour is
never the only cue: the initials and the name always sit beside it. Overlapping
avatars get a ring in the page colour so each one stays readable.
        `,
      },
    },
  },
};

export default meta;
type Story = StoryObj;

const members = [
  ['ML', 'Marlene', 1],
  ['BI', 'Ben', 2],
  ['AD', 'Aylin', 3],
  ['JW', 'Jonas', 4],
  ['NC', 'Nora', 5],
  ['RM', 'Ravi', 6],
] as const;

const avatar = (initials: string, n: number, size = 48, ring = 0) =>
  `<span aria-hidden="true" style="display: inline-flex; align-items: center; justify-content: center; width: ${size}px; height: ${size}px; border-radius: 9999px; background: var(--lc-member-${n}); color: var(--lc-on-member); font: 700 ${Math.round(size * 0.36)}px/1 var(--lc-font-sans); letter-spacing: .02em;${ring ? ` box-shadow: 0 0 0 ${ring}px var(--lc-sheet);` : ''}">${initials}</span>`;

export const Palette: Story = {
  name: 'Palette',
  render: () => ({
    template: `
      <ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 24px; font-family: var(--lc-font-sans)">
        ${members
          .map(
            ([initials, name, n]) => `
          <li style="display: flex; flex-direction: column; align-items: center; gap: 8px; color: var(--lc-ink-2); font-size: 13px">
            ${avatar(initials, n)}
            <span style="color: var(--lc-ink); font-weight: 600">${name}</span>
            <code>--lc-member-${n}</code>
          </li>`,
          )
          .join('')}
      </ul>`,
  }),
};

export const StackedRow: Story = {
  name: 'Stacked Row',
  parameters: {
    docs: {
      description: {
        story:
          'Overlapping avatars (−4 px), later members on top, each with a 3 px ring in the page colour; the count as text beside them.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 12px; font-family: var(--lc-font-sans)">
        <span style="display: flex">
          ${members
            .slice(0, 3)
            .map(
              ([initials, , n], i) =>
                `<span style="display: inline-flex; position: relative; z-index: ${i + 1}; margin-left: ${i ? -4 : 0}px">${avatar(initials, n, 34, 3)}</span>`,
            )
            .join('')}
        </span>
        <span style="font-size: 15px; font-weight: 600; color: var(--lc-ink-2)">3 members</span>
      </div>`,
  }),
};
