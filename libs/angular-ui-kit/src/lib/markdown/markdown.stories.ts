import type { Meta, StoryObj } from '@storybook/angular';
import { MarkdownComponent } from './markdown.component';

const meta: Meta<MarkdownComponent> = {
  title: 'Components/Markdown',
  component: MarkdownComponent,
  parameters: {
    docs: {
      description: {
        component: `
Renders GitHub-Flavored Markdown (GFM) to sanitized HTML with a built-in
renderer (no \`marked\` / \`markdown-it\` dependency).

**Block elements:** headings \`h1\`–\`h6\` (with optional anchor links via
\`showHeadingAnchors\`), paragraphs, ordered & unordered lists, **task lists**
(\`- [ ]\` / \`- [x]\` render an accessible checkbox; plain items keep their
bullet), blockquotes, horizontal rules, images, **GFM tables** (column
alignment via \`:--\` / \`:-:\` / \`--:\`, horizontally scrollable when wide), and
fenced code blocks rendered through \`<lc-code-block>\` (\`syntaxHighlight\`),
including \`mermaid\` diagrams.

**Inline:** bold, italic, \`~~strikethrough~~\`, inline \`code\`, explicit
\`[text](url)\` links, and **autolinks** — bare \`http(s)://\`, \`www.\`, and email
addresses become links (never inside code spans/fences).

**Change highlighting:** pass the pre-edit markdown as \`previousContent\` and set
\`highlightChanges\` to highlight added/edited blocks in place (block / list-item
level), with optional \`changeHighlightFadeMs\` fade and \`scrollToFirstChange\`.

**Sources:** raw markdown via \`content\`, or a URL via \`src\`. Output is
sanitized by default (\`sanitize\`); links honor \`linkTarget\` / \`baseUrl\` and emit
\`linkClick\`.

**Readable prose** (see *Readable Prose*):
- Links are **underlined by default** — told apart from the text by color alone they fail
  WCAG 1.4.1 — in the theme-aware \`--color-link\` / \`--color-link-hover\` tokens (light
  \`#1a6a79\`: 6.21:1 on the page and on a card; dark \`#a3d5df\`: 11.78:1 /
  10.81:1).
- \`hyphens: auto\` hyphenates long words in the page language — set \`lang\` on \`<html>\`
  (or on \`lc-markdown\`) — and \`overflow-wrap: anywhere\` breaks URLs and IDs that cannot
  be hyphenated, so prose never scrolls sideways on a phone. Code is never hyphenated;
  tables keep their columns and scroll.
- CSS hooks on \`lc-markdown\`: \`--lc-markdown-link-color\`, \`--lc-markdown-link-hover-color\`,
  \`--lc-markdown-link-decoration\` (e.g. \`none\` for a list of links that is clearly
  navigation), \`--lc-markdown-hyphens\`, \`--lc-markdown-overflow-wrap\`, and the heading
  sizes \`--lc-markdown-h1\` … \`--lc-markdown-h6\`.
        `,
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'compact'],
    },
    linkTarget: {
      control: 'select',
      options: ['_self', '_blank'],
    },
    highlightChanges: { control: 'boolean', description: 'Highlight changed blocks vs. previousContent' },
    changeHighlightFadeMs: { control: 'number', description: 'Fade highlights after N ms (0/undefined = persist)' },
    scrollToFirstChange: { control: 'boolean', description: 'Scroll the first changed block into view' },
  },
};

export default meta;
type Story = StoryObj<MarkdownComponent>;

const sampleMarkdown = `# Project Overview

This is a **design system** built with *Angular* and ~~jQuery~~ modern tooling.

## Features

- Component library with **75+** components
- Dark mode support
- Accessible by default (WCAG 2.1 AA)

### Code Example

\`\`\`typescript
import { ButtonComponent } from '@lifecorner/angular-ui-kit';

@Component({
  imports: [ButtonComponent],
  template: \\\`<lc-button variant="primary">Click me</lc-button>\\\`
})
export class MyComponent {}
\`\`\`

## Data Table

| Component | Status | Tests |
|-----------|--------|-------|
| Button    | Stable | 42    |
| Modal     | Stable | 18    |
| Combobox  | New    | 12    |

## Task List

- [x] Implement core components
- [x] Add dark mode
- [ ] Write documentation
- [ ] Publish to npm

> **Note:** This is a blockquote with \`inline code\` inside.

For more info, visit [the docs](https://example.com/docs).
`;

export const Default: Story = {
  args: { content: sampleMarkdown, variant: 'default', syntaxHighlight: true },
};

export const Compact: Story = {
  args: { content: sampleMarkdown, variant: 'compact', syntaxHighlight: true },
  parameters: {
    docs: { description: { story: 'Compact variant with tighter spacing for inline previews.' } },
  },
};

export const WithHeadingAnchors: Story = {
  args: { content: sampleMarkdown, showHeadingAnchors: true },
  parameters: {
    docs: { description: { story: 'Heading anchor links appear on hover for TOC navigation.' } },
  },
};

export const SimpleText: Story = {
  args: {
    content: `A short paragraph with **bold**, *italic*, and \`code\`. Also ~~strikethrough~~.\n\nSecond paragraph with a [link](https://example.com).`,
  },
  parameters: {
    docs: { description: { story: 'Minimal inline formatting.' } },
  },
};

const documentV1 = `## Section One

- First list item
- Second list item

## Section Two

A paragraph of body text that stays the same across edits.
`;

const documentV2 = `## Section One

- First list item
- Second list item, now revised
- A third list item that was added

## Section Two

A paragraph of body text that stays the same across edits.
`;

/** Long German compounds hyphenate in the page language; links are underlined. */
export const ReadableProse: Story = {
  name: 'Readable Prose (links, hyphenation)',
  render: () => ({
    props: {
      content: `## Deine Daten. Deine Entscheidung.

Wir lesen Daten aus den Diensten, die du verbindest – Verträge, Konten und
Dokumente – und zeigen dir **Vermittlungsprämien**, Kündigungsfristen und die
**Zwei-Faktor-Anmeldung** an einem Ort. Mehr dazu auf der Seite
[So bauen wir](#so-bauen-wir) oder unter
https://example.org/eine/sehr/lange/adresse/die/nicht/getrennt/werden/kann.`,
    },
    template: `
      <div lang="de" style="max-width: 320px; border: 1px dashed var(--color-border); padding: 12px;">
        <lc-markdown [content]="content" />
      </div>`,
  }),
};

export const ChangeHighlighting: Story = {
  args: {
    content: documentV2,
    previousContent: documentV1,
    highlightChanges: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'With `highlightChanges` + a differing `previousContent`, only the changed/added ' +
          'blocks are highlighted in place (a straight left accent bar + subtle tint). ' +
          'Diffing is block-level: a single edited or added list item is marked on its own, ' +
          'not the whole list.',
      },
    },
  },
};

export const ChangeHighlightingInteractive: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Click **Apply edit** to swap in an edited version. The changed blocks are ' +
          'highlighted, the first is scrolled into view (`scrollToFirstChange`), and the ' +
          'highlight fades after 3s (`changeHighlightFadeMs`). Toggling back recomputes ' +
          'from scratch (no stale highlights).',
      },
    },
  },
  render: () => ({
    props: {
      current: documentV1,
      previous: documentV1,
      lastCount: 0,
      applyEdit() {
        this['previous'] = this['current'];
        this['current'] = this['current'] === documentV1 ? documentV2 : documentV1;
      },
      onHighlighted(e: { changedBlocks: number }) {
        this['lastCount'] = e.changedBlocks;
      },
    },
    template: `
      <div style="display:flex; flex-direction:column; gap:12px; max-width:640px;">
        <div style="display:flex; align-items:center; gap:12px;">
          <button
            type="button"
            (click)="applyEdit()"
            style="padding:6px 12px; border-radius:8px; border:1px solid var(--color-border); background:var(--color-surface); color:var(--color-text-primary); cursor:pointer;"
          >Apply edit</button>
          <span style="font-family:monospace; color:var(--color-text-secondary);">
            changed blocks: {{ lastCount }}
          </span>
        </div>
        <lc-markdown
          [content]="current"
          [previousContent]="previous"
          [highlightChanges]="true"
          [changeHighlightFadeMs]="3000"
          [scrollToFirstChange]="true"
          (changesHighlighted)="onHighlighted($event)"
        ></lc-markdown>
      </div>
    `,
  }),
};

export const GfmFeatures: Story = {
  args: {
    content: `## Task list

- [x] Completed item
- [ ] Open item
- [ ] Another open item
- Plain bullet (keeps its disc)

## Aligned table

| Left | Center | Right |
|:-----|:------:|------:|
| a    | b      | 1     |
| cc   | dd     | 200   |

## Autolinks

Visit https://example.com or www.example.org, or email someone@example.com —
bare URLs become links automatically.
`,
  },
  parameters: {
    docs: {
      description: {
        story:
          'GFM coverage: task lists render a checkbox + label (no bullet; plain items keep ' +
          'their disc), pipe tables honor column alignment and scroll horizontally when wide, ' +
          'and bare URLs / emails are linkified.',
      },
    },
  },
};

export const NestedLists: Story = {
  args: {
    content: `## Budget 2027

- Personnel: +120,000 €
  - Two new positions
    - One of them part-time
    - Both from April
  - Salary increase 3 %
- External consulting: +61,000 €
  - Of which data centre 2027: 48,000 €
- Back at level 1

## Statement import

1. Prepare the statement
   - Export the bank CSV
   - Check the date range
2. Import it

- Release checklist
  1. Run the tests
  2. Build the library

## Tasks

- [ ] Ship the release
  - [x] Changelog written
  - [ ] Tag pushed
- [x] Review done
`,
  },
  parameters: {
    docs: {
      description: {
        story:
          'A list line indented two or more spaces deeper than the item before it (a tab counts ' +
          'four) is a list inside that item, after its text; the same indent is a sibling and less ' +
          'goes back to that level. The nested list follows its own marker (`-`/`*` or `1.`), task ' +
          'items keep their named checkbox at any depth. Markers: disc, circle, square. Markdown ' +
          'without indented list lines renders as before.',
      },
    },
  },
};

export const MermaidSupport: Story = {
  args: {
    content: `### Mermaid Example

\`\`\`mermaid
flowchart TD
  A[Client] --> B[API]
  B --> C[DB]
\`\`\`
`,
  },
  parameters: {
    docs: {
      description: {
        story: 'Small example to verify fenced `mermaid` blocks render as diagrams.',
      },
    },
  },
};

/** 3.62 (request 086): the same text with and without blank lines, default and chat variant. */
const listPairs = (lang: 'en' | 'de') => {
  const t =
    lang === 'de'
      ? {
          intro: 'Offene Punkte:',
          a: 'Kontoauszug für März hochladen',
          b: 'Zeitraum prüfen',
          c: 'Auszug importieren',
          d: 'Summen bestätigen',
          e: 'Rechenzentrumsdienstleistungsvereinbarung prüfen',
          after: 'Ein Absatz nach der Liste.',
          tasks: 'Aufgaben:',
          nested: 'Details:',
          captions: ['Ohne Leerzeilen', 'Mit Leerzeilen', 'Chat, ohne Leerzeilen', 'Chat, mit Leerzeilen'],
        }
      : {
          intro: 'Next steps:',
          a: 'Export the bank CSV',
          b: 'Check the date range',
          c: 'Import the statement',
          d: 'Confirm the totals',
          e: 'Check the data centre services agreement',
          after: 'A paragraph after the list.',
          tasks: 'Tasks:',
          nested: 'Details:',
          captions: ['Without blank lines', 'With blank lines', 'Chat, without blank lines', 'Chat, with blank lines'],
        };
  const tight =
    `${t.intro}\n- ${t.a}\n- ${t.b}\n1. ${t.c}\n2. ${t.d}\n\n${t.after}\n\n` +
    `${t.tasks}\n- [ ] ${t.a}\n- [x] ${t.e}\n\n${t.nested}\n- ${t.c}\n  - ${t.d}`;
  const loose =
    `${t.intro}\n\n- ${t.a}\n- ${t.b}\n\n1. ${t.c}\n2. ${t.d}\n\n${t.after}\n\n` +
    `${t.tasks}\n\n- [ ] ${t.a}\n- [x] ${t.e}\n\n${t.nested}\n\n- ${t.c}\n  - ${t.d}`;
  return { lang, captions: t.captions, tight, loose };
};

const listPairsTemplate = `
  <div [attr.lang]="lang" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px;">
    @for (card of [
      { caption: captions[0], md: tight, variant: 'default' },
      { caption: captions[1], md: loose, variant: 'default' },
      { caption: captions[2], md: tight, variant: 'chat' },
      { caption: captions[3], md: loose, variant: 'chat' }
    ]; track card.caption) {
      <section class="story-list-card" style="border: 1px solid var(--color-border); border-radius: var(--border-radius-md); padding: 12px; background: var(--color-surface); min-width: 0;">
        <h3 style="margin: 0 0 8px; font-size: var(--font-size-sm); color: var(--color-text-secondary);">{{ card.caption }}</h3>
        <lc-markdown [content]="card.md" [variant]="$any(card.variant)" />
      </section>
    }
  </div>
`;

export const ListsWithoutBlankLines: Story = {
  render: () => ({ props: listPairs('en'), template: listPairsTemplate }),
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.62 (request 086, 085-s1, 085-s2): a list needs no blank line before or after it. A list ' +
          'right after a paragraph line ends the paragraph (no line break inside the list), `- a` ' +
          'directly followed by `1. b` starts a numbered list, and text after a list and a blank line ' +
          'is a paragraph. Each pair renders the same, in the default and the `chat` variant: the ' +
          'gap between a paragraph and its list is the gap with a blank line.',
      },
    },
  },
};

export const ListsWithoutBlankLinesDE: Story = {
  name: 'Lists Without Blank Lines DE',
  render: () => ({ props: listPairs('de'), template: listPairsTemplate }),
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The same pairs in German (`lang="de"`), with a long compound in a task item that ' +
          'hyphenates at 360 px.',
      },
    },
  },
};
