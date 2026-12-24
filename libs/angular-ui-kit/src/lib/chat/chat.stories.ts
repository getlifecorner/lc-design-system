import type { Meta, StoryObj } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, Injector, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { ChatComponent, ChatMessage } from './chat.component';
import { ModalComponent } from '../modal/modal.component';
import { ButtonComponent } from '../button/button.component';
import { DiffViewerComponent } from '../diff-viewer/diff-viewer.component';
import { MarkdownComponent } from '../markdown/markdown.component';

const now = new Date();
const t = (min: number) => new Date(now.getTime() - min * 60000);

// Neutral placeholder conversation — generic names and tasks only.
const conversationMessages: ChatMessage[] = [
  { id: '1', role: 'system', content: 'Chat begonnen', timestamp: t(10) },
  { id: '2', role: 'user', content: 'Hallo! Kannst du mir bei einer Aufgabe helfen?', name: 'Alex Example', timestamp: t(9) },
  { id: '3', role: 'agent', content: 'Natürlich! Worum geht es genau?', name: 'Assistant', timestamp: t(8) },
  { id: '4', role: 'user', content: 'Ich brauche eine kurze Zusammenfassung eines längeren Textes.', name: 'Alex Example', timestamp: t(7) },
  { id: '5', role: 'agent', content: 'Gern! Ich fasse den Text in drei Absätzen zusammen: Ausgangslage, Kernaussagen und Fazit.\n\nSoll ich zusätzlich eine Stichpunktliste anhängen?', name: 'Assistant', timestamp: t(6) },
  { id: '6', role: 'user', content: 'Nein, die Absätze reichen. Danke!', name: 'Alex Example', timestamp: t(5) },
];

const streamingMessages: ChatMessage[] = [
  ...conversationMessages,
  { id: '7', role: 'agent', content: 'Ich erstelle jetzt die Zusammenfassung und gliedere sie in drei Absätze…', name: 'Assistant', timestamp: new Date(), streaming: true },
];

const multiUserMessages: ChatMessage[] = [
  { id: '1', role: 'user', content: 'Hallo zusammen, der Entwurf ist fertig!', name: 'Alex Example', timestamp: t(15) },
  { id: '2', role: 'agent', content: 'Sieht gut aus! Ich habe die Notizen dazu zusammengestellt.', name: 'Assistant', timestamp: t(14) },
  { id: '3', role: 'system', content: 'Sam Sample hat den Chat betreten', timestamp: t(13) },
  { id: '4', role: 'user', content: 'Prima, ich übernehme die Durchsicht.', name: 'Sam Sample', timestamp: t(12) },
  { id: '5', role: 'agent', content: 'Die Prüfung ist abgeschlossen. Alle Punkte sind erledigt.', name: 'Assistant', timestamp: t(11) },
];

const statusMessages: ChatMessage[] = [
  { id: '1', role: 'user', content: 'Lege bitte ein neues Dokument an.', name: 'Alex Example', timestamp: t(6) },
  { id: '2', role: 'agent', content: 'Klar, ich lege das Dokument an und fülle die Standardabschnitte aus.', name: 'Assistant', timestamp: t(5) },
  { id: '3', role: 'system', content: 'Einstellungen aktualisiert', tone: 'info', timestamp: t(4) },
  { id: '4', role: 'agent', content: 'Dokument erstellt und gespeichert.', name: 'Assistant', tone: 'success', timestamp: t(3) },
  { id: '5', role: 'agent', content: 'Limit erreicht — neuer Versuch in 5 s …', name: 'Assistant', tone: 'warning', timestamp: t(2) },
  { id: '6', role: 'agent', content: 'Dienst nicht erreichbar — die Verbindung ist fehlgeschlagen.', name: 'Assistant', tone: 'danger', timestamp: t(1) },
];

const meta: Meta<ChatComponent> = {
  title: 'Components/Chat',
  component: ChatComponent,
  tags: ['autodocs'],

  parameters: {
    docs: {
      description: {
        component: `
Chat component for conversational user interfaces.

Compact, document-style layout: agent/system turns flow as full-width text on a
left timeline rail; user turns are right-aligned, accent-tinted bubbles (no name
label) with an optional avatar — an \`avatar\` image or an initials monogram from
\`name\`. Spacing is a single space-efficient scale (no roomy variant), tunable
via the \`--lc-chat-*\` custom properties.

**Key Features:**
- User, agent, and system message roles
- Right-aligned user bubbles with avatar / initials monogram (\`showAvatars\`)
- **Semantic status** per message (\`info\` / \`success\` / \`warning\` / \`error\`)
- Streaming cursor indicator for AI responses
- Typing indicator with animated dots
- Auto-scroll to the latest message (new turns, streamed tokens, history loads) — pauses while the reader has scrolled up
- Optional avatars and timestamps
- Configurable header with title
- Send on Enter with Shift+Enter for newline (IME compositions are respected)
- Accessible composer label (\`inputLabel\`) and a polite live region announcing completed assistant turns
- **File upload** via \`allowFileUpload\` with \`accept\` / \`maxFileSize\`
  constraints, pending-attachment chips, and rendered attachments
  (image thumbnails / file links) inside messages

**Status:** Set \`status\` on a \`ChatMessage\` to \`info\`, \`success\`,
\`warning\` or \`error\` to flag it semantically — orthogonal to \`role\`
(role = *who* speaks, status = *what kind* of message). It colours the rail
icon with a semantic token, pairs it with an icon and a visually-hidden label,
and sets the matching ARIA (\`error\` → \`role="alert"\` / \`aria-live="assertive"\`,
others → polite). \`error\` never pulses. Omitting \`status\` (or \`'default'\`)
is identical to today's role-coloured output. See the *Semantic status* story.

**Attachments:** Set \`allowFileUpload="true"\` to show the paperclip button.
Selected files appear as chips above the textarea and are emitted on
\`messageSend\` as \`event.attachments\` (\`ChatAttachment[]\`).
Historical messages can also carry \`attachments\` for replay.
See the *With File Upload* story for a full example.

**3.53:** \`maxLength\` limits a message (a paste is cut) and shows a counter from 80 %
(\`characterCountLabel\`); \`sendDisabled\` blocks sending while the field stays editable
(\`sendDisabledLabel\` says why); the public method \`focusInput()\` puts the cursor into the
field from outside, e.g. after opening an \`lc-modal\` with the chat.

**3.53 keyboard:** the message history is a named region (\`role="region"\`, \`regionLabel\`,
default "Message history") and a tab stop before the composer, so arrow keys, Page Up/Down,
Home/End and Space scroll it (WCAG 2.1.1). Keyboard focus shows a 2 px ring inside its edge
(\`Highlight\` in forced colours); a mouse click shows none.

**Texts:** every built-in text (\`placeholder\`, \`inputLabel\`, \`sendAriaLabel\`, \`stopLabel\`, the status
labels, …) is English by default. The German stories set them and \`locale="de-DE"\` themselves; the
English stories need no labels.
`,
      },
    },
  },
  argTypes: {
    framed: {
      control: 'boolean',
      description: 'A card of its own: hairline and card corners (since 4.0). Not set, it has no frame in a card, a drawer, a dialog or a popover (see *Components/Card → Parts in a card*)',
      table: { defaultValue: { summary: 'true, false on a card' } },
    },
    maxLength: {
      control: 'number',
      description:
        'Since 3.53: maximum characters of a message. The field takes no more (a paste is cut at the limit), and a counter shows from 80 % (`characterCountLabel`). `null`: no limit and no counter.',
      table: { defaultValue: { summary: 'null' } },
    },
    characterCountLabel: {
      control: 'text',
      description: 'Since 3.53: counter text, `{n}` = the typed characters, `{max}` = `maxLength`. German: „{n} von {max} Zeichen“.',
      table: { defaultValue: { summary: "'{n} of {max} characters'" } },
    },
    sendDisabled: {
      control: 'boolean',
      description:
        'Since 3.53: blocks sending while the field stays editable (e.g. while an answer is written): the send button is disabled, Enter sends nothing, and `sendDisabledLabel` tells assistive tech why. Turning it off sends nothing. `disabled` still locks everything.',
      table: { defaultValue: { summary: 'false' } },
    },
    sendDisabledLabel: {
      control: 'text',
      description: 'Since 3.53: why sending is blocked (`sendDisabled`); read with the field and the send button, not shown. German: „Senden ist gerade nicht möglich“.',
      table: { defaultValue: { summary: "'Sending is not possible right now'" } },
    },
    regionLabel: {
      control: 'text',
      description:
        'Since 3.53: accessible name of the scrollable message history. The history is a named region (`role="region"`) and a tab stop, so the keyboard can scroll it (WCAG 2.1.1). Use a short, localised name that is unique on the page if it holds several chats. `\'\'` falls back to the default. German: „Nachrichtenverlauf“.',
      table: { defaultValue: { summary: "'Message history'" } },
    },
    stoppable: {
      control: 'boolean',
      description:
        'Since 3.61: while `isStreaming`, the send button becomes a stop button in its place and size, named `stopLabel`, enabled also with an empty field or `sendDisabled`; it emits `stopRequest`. Enter in the field sends nothing and keeps the text. The send button returns when streaming ends.',
      table: { defaultValue: { summary: 'false' } },
    },
    stopActive: {
      control: 'boolean',
      description:
        'Since 3.63: with `stoppable`, the send button is the stop button while this is true, without the typing dots, the cursor or the streaming badge (they follow `isStreaming` only), for a run that shows its own working message. It stays enabled while `disabled` locks the field and attach; click, Enter and Space emit `stopRequest`. When stop mode ends with the focus on it, the focus goes to the field, or to the history region while `disabled`. Without `stoppable` it does nothing.',
      table: { defaultValue: { summary: 'false' } },
    },
    stopLabel: {
      control: 'text',
      description: 'Since 3.61: accessible name of the stop button (`stoppable`). German: „Antwort stoppen“.',
      table: { defaultValue: { summary: "'Stop response'" } },
    },
    actionSize: {
      control: 'inline-radio',
      options: ['sm', 'touch', 'lg'],
      description:
        "Since 3.61: size of send, attach and stop. `'sm'` 32 px at every width, `'touch'` 44 px below 1024 px and 32 px from 1024 px, `'lg'` 44 px at every width; every size keeps a 44 px hit area.",
      table: { defaultValue: { summary: "'sm'" } },
    },
    characterCountFrom: {
      control: { type: 'number', min: 0, max: 1, step: 0.05 },
      description: 'Since 3.61: share of `maxLength` from which the counter shows and is announced; `0.9` with 4,000 shows it from 3,600. Clamped to 0…1; `0` shows it always.',
      table: { defaultValue: { summary: '0.8' } },
    },
    stopRequest: {
      description: 'Since 3.61: the stop button was pressed (`stoppable`). Stop the stream and set `isStreaming` to false.',
      table: { category: 'Outputs', defaultValue: { summary: '—' } },
    },
    showAvatars: {
      control: 'boolean',
      description:
        'Avatars next to the messages (user image or monogram, agent dot). Since 3.62: `false` also hides the connector line of a status marker, since no rail column stands; the status icon, its halo, the screen-reader prefix and `role="alert"` / `aria-live` stay.',
      table: { defaultValue: { summary: 'true' } },
    },
  },
};
export default meta;
type Story = StoryObj<ChatComponent>;

export const Default: Story = {
  render: () => ({
    template: `
      <div style="height: 500px;">
        <lc-chat title="AI Chat" [messages]="messages"></lc-chat>
      </div>
    `,
    props: { messages: conversationMessages },
    moduleMetadata: { imports: [ChatComponent] },
  }),
};

// A tiny inline SVG avatar so the story stays self-contained (no network).
const sampleAvatar =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" rx="24" fill="#208497"/><text x="24" y="31" font-family="sans-serif" font-size="20" fill="#fff" text-anchor="middle">A</text></svg>`,
  );

/**
 * User turns render as a right-aligned accent bubble. With `showAvatars` (on by
 * default), a user turn shows its `avatar` image on the outer right edge, or a
 * monogram built from `name` when no image is set. Agent turns keep the left
 * rail. Set `showAvatars=false` to drop avatars entirely.
 */
export const UserAvatar: Story = {
  name: 'User avatar & monogram',
  render: () => ({
    template: `
      <div style="height: 500px;">
        <lc-chat title="Assistant" [messages]="messages"></lc-chat>
      </div>
    `,
    props: {
      messages: [
        { id: '1', role: 'user', content: 'Nachricht mit Avatar-Bild.', name: 'Sam Sample', avatar: sampleAvatar, timestamp: t(5) },
        { id: '2', role: 'agent', content: 'Alles klar, ich übernehme das.', name: 'Assistant', timestamp: t(4) },
        { id: '3', role: 'user', content: 'Diese hier fällt auf ein Monogramm zurück (kein Bild).', name: 'Alex Example', timestamp: t(3) },
      ] as ChatMessage[],
    },
    moduleMetadata: { imports: [ChatComponent] },
  }),
};

export const Streaming: Story = {
  render: () => ({
    template: `
      <div style="height: 500px;">
        <lc-chat title="AI Chat" [messages]="messages" [isStreaming]="true"></lc-chat>
      </div>
    `,
    props: { messages: streamingMessages },
    moduleMetadata: { imports: [ChatComponent] },
  }),
};

export const TypingIndicator: Story = {
  render: () => ({
    template: `
      <div style="height: 500px;">
        <lc-chat title="AI Chat" [messages]="messages" [isStreaming]="true"></lc-chat>
      </div>
    `,
    props: { messages: conversationMessages },
    moduleMetadata: { imports: [ChatComponent] },
  }),
};

export const Empty: Story = {
  render: () => ({
    template: `
      <div style="height: 500px;">
        <lc-chat title="New chat" [messages]="[]" placeholder="Ask a question…"></lc-chat>
      </div>
    `,
    moduleMetadata: { imports: [ChatComponent] },
  }),
};

export const MultiUser: Story = {
  render: () => ({
    template: `
      <div style="height: 500px;">
        <lc-chat title="Team Chat" [messages]="messages"></lc-chat>
      </div>
    `,
    props: { messages: multiUserMessages },
    moduleMetadata: { imports: [ChatComponent] },
  }),
};

/**
 * `status` marks a message as `info | success | warning | error`, orthogonal to
 * `role`. It colours the rail icon with a semantic token, pairs it with an icon
 * and a visually-hidden label, and sets the right ARIA (`error` → `role="alert"`
 * / `aria-live="assertive"`, others → polite). `error` never pulses. Omitting
 * `status` is identical to the default role-coloured behaviour.
 */
export const MessageStatus: Story = {
  name: 'Semantic status',
  render: () => ({
    template: `
      <div style="height: 500px;">
        <lc-chat title="Assistant" [messages]="messages"></lc-chat>
      </div>
    `,
    props: { messages: statusMessages },
    moduleMetadata: { imports: [ChatComponent] },
  }),
  parameters: {
    docs: {
      description: {
        story: 'Setze `status` auf einer `ChatMessage` (`info`, `success`, `warning`, `error`), um den Rail-Punkt semantisch einzufärben — z. B. für „Dienst nicht erreichbar" (`error`) oder „Dokument erstellt" (`success`). Unabhängig von `role`, voll abwärtskompatibel.',
      },
    },
  },
};

export const NoHeader: Story = {
  render: () => ({
    template: `
      <div style="height: 500px;">
        <lc-chat [showHeader]="false" [messages]="messages"></lc-chat>
      </div>
    `,
    props: { messages: conversationMessages.slice(1) },
    moduleMetadata: { imports: [ChatComponent] },
  }),
};

/**
 * `messageAnchor="bottom"` keeps a short conversation pinned to the bottom of
 * the message area (empty space above), like most messaging apps. Once messages
 * overflow the height it scrolls normally and the top stays reachable.
 */
export const BottomAnchored: Story = {
  name: 'Bottom-anchored',
  render: () => ({
    template: `
      <div style="height: 500px;">
        <lc-chat [showHeader]="false" messageAnchor="bottom" [messages]="messages"></lc-chat>
      </div>
    `,
    props: { messages: conversationMessages.slice(1, 4) },
    moduleMetadata: { imports: [ChatComponent] },
  }),
};

/**
 * `[framed]="false"` drops the card border + rounded corners so the chat fills its
 * container flush — e.g. as the full-height body of an `<lc-page-layout>` sitting
 * directly under a page header. See **Layout/PageLayout → Chat (full height)**.
 */
export const Borderless: Story = {
  name: 'Borderless (flush)',
  render: () => ({
    template: `
      <div style="height: 500px; border: 1px dashed var(--lc-hairline); border-radius: 8px; overflow: hidden;">
        <lc-chat [showHeader]="false" [framed]="false" [messages]="messages"></lc-chat>
      </div>
    `,
    props: { messages: conversationMessages.slice(1) },
    moduleMetadata: { imports: [ChatComponent] },
  }),
};

/**
 * By default the thread and composer span the full available width.
 * `contentWidth="narrow"` constrains them to a centered reading column (~46rem)
 * for a document-style chat.
 */
export const ReadingColumn: Story = {
  name: 'Narrow reading column',
  render: () => ({
    template: `
      <div style="height: 500px;">
        <lc-chat title="AI Chat" contentWidth="narrow" [messages]="messages"></lc-chat>
      </div>
    `,
    props: { messages: conversationMessages },
    moduleMetadata: { imports: [ChatComponent] },
  }),
};

// --- File upload ---

const fileUploadMessages: ChatMessage[] = [
  { id: '1', role: 'user', content: 'Hier ist das aktuelle Bild:', name: 'Alex Example', timestamp: t(5),
    attachments: [
      { id: 'a1', name: 'logo.png', type: 'image/png', size: 24_128,
        url: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=300&h=200&fit=crop' },
    ],
  },
  { id: '2', role: 'agent', content: 'Sieht gut aus! Anbei die Notizen als PDF.', name: 'Assistant', timestamp: t(4),
    attachments: [
      { id: 'a2', name: 'notizen.pdf', type: 'application/pdf', size: 184_322 },
      { id: 'a3', name: 'entwurf.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 56_120 },
    ],
  },
];

export const WithFileUpload: Story = {
  name: 'With File Upload',
  render: () => ({
    template: `
      <div style="height: 600px;">
        <lc-chat
          title="AI Chat"
          [messages]="messages"
          [allowFileUpload]="true"
          accept="image/*,.pdf,.docx,.txt"
          [maxFileSize]="5 * 1024 * 1024"
          (messageSend)="onSend($event)"
          (fileAttach)="onAttach($event)"
        ></lc-chat>
      </div>
    `,
    props: {
      messages: fileUploadMessages,
      onSend: (e: unknown) => console.log('send', e),
      onAttach: (e: unknown) => console.log('attach', e),
    },
    moduleMetadata: { imports: [ChatComponent] },
  }),
  parameters: {
    docs: {
      description: {
        story: 'Aktiviert den Datei-Upload-Button im Input-Bereich. Nutze `allowFileUpload`, `accept` und `maxFileSize`, um Dateitypen und -größen einzuschränken. Angehängte Dateien werden als Chips angezeigt und beim Senden via `messageSend` mitgegeben (`attachments`).',
      },
    },
  },
};

// --- Rich content stories ---

const docOld = `## Ziel\n\n_TBD_\n\n## Zielgruppe\n\n_TBD_`;
const docNew = `## Ziel\n\nEin Beispieldokument zur Demonstration des Diff-Viewers.\n\n## Zielgruppe\n\nLeserinnen und Leser dieser Storybook-Story.`;

const diffMessages: ChatMessage[] = [
  { id: '1', role: 'system', content: 'Bearbeitung gestartet', timestamp: t(5) },
  { id: '2', role: 'user', content: 'Bitte fülle Ziel und Zielgruppe im Beispieldokument aus.', name: 'Alex Example', timestamp: t(4) },
  {
    id: '3', role: 'agent',
    content: 'Ich habe Ziel und Zielgruppe in der Vorlage ausgefüllt:',
    name: 'Assistant',
    timestamp: t(3),
    data: {
      diff: true,
      diffLabel: 'Änderung: Ziel und Zielgruppe',
      oldText: docOld,
      newText: docNew,
    },
  },
  { id: '4', role: 'user', content: 'Passt! Kannst du noch eine Checkliste ergänzen?', name: 'Alex Example', timestamp: t(2) },
  {
    id: '5', role: 'agent',
    content: 'Checkliste hinzugefügt:',
    name: 'Assistant',
    timestamp: t(1),
    data: {
      diff: true,
      diffLabel: 'Änderung: Checkliste',
      oldText: docNew,
      newText: docNew + `\n\n## Checkliste\n\n- [ ] Erster Punkt\n- [ ] Zweiter Punkt\n- [ ] Dritter Punkt`,
    },
  },
];

const markdownMessages: ChatMessage[] = [
  { id: '1', role: 'user', content: 'Zeig mir eine Übersicht als Tabelle.', name: 'Alex Example', timestamp: t(3) },
  {
    id: '2', role: 'agent',
    content: '',
    name: 'Assistant',
    timestamp: t(2),
    data: {
      markdown: true,
      markdownContent: `### Übersicht\n\n| Spalte A | Spalte B | Beschreibung |\n|----------|----------|-------------|\n| \`eins\` | \`/beispiel/a\` | Erster Eintrag |\n| \`zwei\` | \`/beispiel/b\` | Zweiter Eintrag |\n| \`drei\` | \`/beispiel/c\` | Dritter Eintrag |\n\n> **Hinweis:** Dies ist Platzhalter-Inhalt.\n\n- Punkt: **eins**\n- Format: \`text/plain\``,
    },
  },
  { id: '3', role: 'user', content: 'Danke, kannst du den dritten Eintrag noch ergänzen?', name: 'Alex Example', timestamp: t(1) },
];

export const WithDiffViewer: Story = {
  name: 'With Diff Viewer',
  render: () => ({
    template: `
      <div style="height: 600px;">
        <lc-chat title="Assistant" [messages]="messages">
          <ng-template #messageTemplate let-msg>
            <ng-container>{{ msg.content }}</ng-container>
            @if (msg.data?.diff) {
              <div style="margin-top: 8px;">
                <lc-diff-viewer
                  [oldText]="msg.data.oldText"
                  [newText]="msg.data.newText"
                  mode="inline"
                  [showLineNumbers]="false"
                  [contextLines]="3"
                  [regionLabel]="msg.data.diffLabel"
                />
              </div>
            }
          </ng-template>
        </lc-chat>
      </div>
    `,
    props: { messages: diffMessages },
    moduleMetadata: { imports: [ChatComponent, DiffViewerComponent] },
  }),
  parameters: {
    docs: {
      description: {
        story: 'Agent-Nachrichten können einen eingebetteten Diff-Viewer enthalten, um Änderungen am Dokument direkt im Chat sichtbar zu machen. Nutze `data.diff`, `data.oldText` und `data.newText` auf der ChatMessage zusammen mit einem custom `#messageTemplate`. Since 3.53: `data.diffLabel` gibt jedem Diff über `regionLabel` einen eigenen Namen für seinen scrollbaren Bereich (Tab-Stopp).',
      },
    },
  },
};

export const WithMarkdown: Story = {
  name: 'With Markdown',
  render: () => ({
    template: `
      <div style="height: 600px;">
        <lc-chat title="Assistant" [messages]="messages">
          <ng-template #messageTemplate let-msg>
            @if (msg.data?.markdown) {
              <lc-markdown [content]="msg.data.markdownContent" variant="compact" />
            } @else {
              <ng-container>{{ msg.content }}</ng-container>
            }
          </ng-template>
        </lc-chat>
      </div>
    `,
    props: { messages: markdownMessages },
    moduleMetadata: { imports: [ChatComponent, MarkdownComponent] },
  }),
  parameters: {
    docs: {
      description: {
        story: 'Agent-Nachrichten können Markdown rendern — Tabellen, Listen, Codeblöcke und mehr. Nutze `data.markdown` und `data.markdownContent` zusammen mit `#messageTemplate`.',
      },
    },
  },
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  render: () => ({
    template: `
      <div style="height: 600px;">
        <lc-chat
          title="AI Chat"
          [messages]="messages"
          [allowFileUpload]="true"
          accept="image/*,.pdf,.docx,.txt"
        ></lc-chat>
      </div>
    `,
    props: { messages: fileUploadMessages },
    moduleMetadata: { imports: [ChatComponent] },
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.lc-chat__attachment--file')?.focus({ preventScroll: true });
  },
  parameters: {
    docs: {
      description: {
        story:
          'The first file attachment link is focused as Tab would focus it (in the story view). Attachment links (image and file), the attach, send and pending-remove buttons show the kit ring: 2 px `--lc-mark`, 2 px outside (5.45:1 light, 6.67:1 dark on a user bubble; 6.30:1 / 8.39:1 on the composer), `Highlight` in forced colours. A mouse click shows none (`:focus-visible`).',
      },
    },
  },
};

/** Since 3.27.1: the composer's 44 px hit areas and the monogram ink. */
export const TouchTargets: Story = {
  name: 'Touch Targets',
  render: () => ({
    template: `
      <div style="height: 420px;">
        <lc-chat title="Assistent" [messages]="messages" [allowFileUpload]="true" accept="image/*,.pdf"></lc-chat>
      </div>
    `,
    props: {
      messages: [
        { id: 't1', role: 'user', content: 'Kannst du die Reisekosten für das dritte Quartal zusammenfassen?', name: 'Alex Example', timestamp: new Date(2026, 10, 3, 9, 15) },
        { id: 't2', role: 'agent', content: 'Gern. Die Reisekosten liegen 4 % unter dem Budget.', name: 'Assistent', timestamp: new Date(2026, 10, 3, 9, 16) },
      ] as ChatMessage[],
    },
    moduleMetadata: { imports: [ChatComponent] },
  }),
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27.1: the send and attach buttons (32 px) have a 44 × 44 px hit area each (WCAG 2.5.8), centred and without paint, 2 px clear of the message input; they look as before. The user monogram uses `--lc-on-selected`: 4.82:1 in light and 5.48:1 in dark on its 18 % tint. Fixed message times, so the shot is stable.',
      },
    },
  },
};

/**
 * Selects four files through the hidden file input, as the attach button's file
 * dialog would: three PDFs with long names and a 56 × 56 PNG.
 */
async function addPendingFiles(root: HTMLElement): Promise<void> {
  const input = root.querySelector<HTMLInputElement>('.lc-chat__file-input');
  if (!input) return;
  const canvas = document.createElement('canvas');
  canvas.width = 56;
  canvas.height = 56;
  const paint = canvas.getContext('2d');
  if (paint) {
    // The picture's content (a teal square), not a kit colour.
    paint.fillStyle = '#208497';
    paint.fillRect(0, 0, 56, 56);
  }
  const png = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
  const files = new DataTransfer();
  files.items.add(new File(['x'.repeat(1_258_291)], 'Quarterly-travel-expense-report-2026-final.pdf', { type: 'application/pdf' }));
  files.items.add(new File(['x'.repeat(5_120)], 'Kostenstellen-Übersicht-Oktober-2026.pdf', { type: 'application/pdf' }));
  files.items.add(new File(['x'.repeat(245_760)], 'Reisekostenabrechnung-Q3-2026-Entwurf.pdf', { type: 'application/pdf' }));
  if (png) files.items.add(new File([png], 'beleg.png', { type: 'image/png' }));
  input.files = files.files;
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

/** Since 3.27.2: the remove buttons of pending attachments, in German. */
export const PendingAttachments: Story = {
  name: 'Pending Attachments (DE)',
  render: () => ({
    template: `
      <div lang="de" style="height: 560px;">
        <lc-chat ${chatDe} [messages]="messages" [allowFileUpload]="true" accept="image/*,.pdf"></lc-chat>
      </div>
    `,
    props: {
      messages: [
        { id: 't1', role: 'user', content: 'Kannst du die Reisekosten für das dritte Quartal zusammenfassen?', name: 'Alex Example', timestamp: new Date(2026, 10, 3, 9, 15) },
        { id: 't2', role: 'agent', content: 'Gern. Die Reisekosten liegen 4 % unter dem Budget.', name: 'Assistent', timestamp: new Date(2026, 10, 3, 9, 16) },
      ] as ChatMessage[],
    },
    moduleMetadata: { imports: [ChatComponent] },
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await addPendingFiles(canvasElement);
  },
  parameters: {
    docs: {
      description: {
        story:
          'The wrapper sets `lang="de"`, so the sizes read „1,2 MB“, „5,0 KB“, „240,0 KB“ and stay on one line (the chip is 30 px high; the name gives way with "…"); the *EN* story keeps „240.0 KB“. Since 3.27.2: four files are selected in the story view: three PDFs with long names and an image. Each remove button stays 20 × 20 px but has a 44 × 44 px hit area (WCAG 2.5.8), centred and without paint, so its hover fill shows anywhere in it; the focus ring stays round the 20 px button (`Highlight` in forced colours). Chips whose remove buttons line up in wrapped rows are now 14 px apart (were 6): the two hit areas meet in the middle of the gap instead of overlapping by 8 px, where the lower button won a click on the upper chip. Chip sizes and the 144 px names (ellipsis) are as before; at 1280 px all four chips share one row and nothing moves.',
      },
    },
  },
};

/** Since 3.27.2: the same pending attachments with English texts. */
export const PendingAttachmentsEnglish: Story = {
  name: 'Pending Attachments (EN)',
  render: () => ({
    template: `
      <div style="height: 560px;">
        <lc-chat
          title="Assistant"
          placeholder="Type a message…"
          inputLabel="Message"
          attachAriaLabel="Attach file"
          sendAriaLabel="Send"
          removeAttachmentAriaLabel="Remove:"
          [messages]="messages"
          [allowFileUpload]="true"
          accept="image/*,.pdf"
        ></lc-chat>
      </div>
    `,
    props: {
      messages: [
        { id: 't1', role: 'user', content: 'Can you sum up the travel expenses for the third quarter?', name: 'Alex Example', timestamp: new Date(2026, 10, 3, 9, 15) },
        { id: 't2', role: 'agent', content: 'Sure. Travel expenses are 4 % below budget.', name: 'Assistant', timestamp: new Date(2026, 10, 3, 9, 16) },
      ] as ChatMessage[],
    },
    moduleMetadata: { imports: [ChatComponent] },
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await addPendingFiles(canvasElement);
  },
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27.2: *Pending Attachments (DE)* with English texts. Each remove button is named "Remove: <file name>" and has a 44 × 44 px hit area round its 20 px button; wrapped chip rows are 14 px apart, so the areas never overlap.',
      },
    },
  },
};

/** A question dialog „Support“, with fixed times. */
const questionMessages: ChatMessage[] = [
  { id: 'q1', role: 'user', content: 'Wie hoch waren die IT-Kosten im Oktober?', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 4, 9, 15) },
  { id: 'q2', role: 'agent', content: 'Im Oktober 2026 lagen die IT-Kosten bei 4,82 Mio. € und damit 3,1 % über dem Plan.', name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 16) },
];

/**
 * German built-in texts and the locale of the German stories, as static
 * attributes: `${chatDe}` in a template. Message times and the counter's digits
 * follow `locale` (de-DE).
 */
const chatDe =
  'locale="de-DE" title="Support" placeholder="Frage eingeben …" inputLabel="Frage" sendAriaLabel="Senden" attachAriaLabel="Datei anhängen" removeAttachmentAriaLabel="Entfernen:" streamingLabel="Antwort wird geschrieben …" stopLabel="Antwort stoppen" statusInfoLabel="Info:" statusSuccessLabel="Erfolgreich:" statusWarningLabel="Warnung:" statusErrorLabel="Fehler:" characterCountLabel="{n} von {max} Zeichen" sendDisabledLabel="Senden ist gerade nicht möglich" regionLabel="Nachrichtenverlauf"';

/** Types `text` into the story's composer the way the browser reports it (one input event). */
const typeIntoComposer = async (canvasElement: HTMLElement, text: string) => {
  await new Promise((resolve) => setTimeout(resolve, 100));
  const field = canvasElement.querySelector<HTMLTextAreaElement>('.lc-chat__input');
  if (!field) return;
  field.focus();
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise((resolve) => setTimeout(resolve, 100));
};

/** Since 3.53: a 500-character limit with its counter. */
export const CharacterLimitDe: Story = {
  name: 'Character Limit (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.53: `[maxLength]="500"` sets `maxlength` on the field, so typing stops and a paste is cut at the limit, visibly, before sending (WCAG 3.3.1, 3.3.2). From 80 % (400 characters) a counter „420 von 500 Zeichen“ (`characterCountLabel="{n} von {max} Zeichen"`) shows before the send button, 12 px, tabular figures; at 500 it turns to the warning ink, 600. The field\'s `aria-describedby` points at it while it shows, and a separate polite live region speaks it only when it appears and when the limit is reached, never per keystroke. Sending works up to the limit. The story types 420 characters (in the story view).',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="height: 520px;">
        <lc-chat ${chatDe} [messages]="messages" [maxLength]="500"></lc-chat>
      </div>
    `,
    props: { messages: questionMessages },
    moduleMetadata: { imports: [ChatComponent] },
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const sentence = 'Wie haben sich die Kosten für Dachbegrünung, Lizenzen und Gartenpflegeservice seit Januar entwickelt? ';
    await typeIntoComposer(canvasElement, sentence.repeat(5).slice(0, 420));
  },
};

/** Since 3.53: typing on while an answer is written. */
export const SendDisabledDe: Story = {
  name: 'Send Disabled (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.53: while the answer is written (`isStreaming`), `[sendDisabled]="true"` blocks sending but leaves the field editable, so the next question can be typed („Und im Vorjahr?“). The send button is `disabled`; it and the field are described by the hidden reason „Senden ist gerade nicht möglich“ (`sendDisabledLabel`). Enter sends nothing (and adds no line break), Shift+Enter adds one. Turning `sendDisabled` off sends nothing by itself. `disabled` still locks the whole composer. The story types the question (in the story view).',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="height: 520px;">
        <lc-chat ${chatDe} [messages]="messages" [isStreaming]="true" [sendDisabled]="true"></lc-chat>
      </div>
    `,
    props: {
      messages: [
        ...questionMessages,
        { id: 'q3', role: 'agent', content: 'Die größten Treiber waren', name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 17), streaming: true },
      ] as ChatMessage[],
    },
    moduleMetadata: { imports: [ChatComponent] },
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await typeIntoComposer(canvasElement, 'Und im Vorjahr?');
  },
};

/** Since 3.53: a button opens the chat in an lc-modal and calls `focusInput()`. */
@Component({
  selector: 'lc-chat-focus-from-outside-demo',
  standalone: true,
  imports: [ChatComponent, ModalComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de">
      <lc-button variant="primary" (click)="openChat($any($event.currentTarget))">Frage stellen</lc-button>
      <lc-modal lang="de" [open]="open()" (openChange)="open.set($event)" size="lg" ariaLabelledBy="support-title" closeAriaLabel="Schließen" [returnFocusTo]="trigger()">
        <div slot="header"><h2 id="support-title">Support</h2></div>
        <div slot="body" style="height: 360px;">
          <lc-chat ${chatDe} [showHeader]="false" [messages]="messages"></lc-chat>
        </div>
      </lc-modal>
    </div>
  `,
})
class ChatFocusFromOutsideDemoComponent {
  protected readonly messages = questionMessages;
  protected readonly open = signal(false);
  protected readonly trigger = signal<HTMLElement | null>(null);
  private readonly chat = viewChild(ChatComponent);
  private readonly injector = inject(Injector);

  protected openChat(trigger: HTMLElement): void {
    this.trigger.set(trigger);
    this.open.set(true);
    // Once the dialog has rendered: the cursor goes into the message field.
    afterNextRender(() => this.chat()?.focusInput(), { injector: this.injector });
  }
}

/** Since 3.53: `focusInput()` from outside. */
export const FocusFromOutside: Story = {
  name: 'Focus From Outside',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.53: „Frage stellen“ opens the chat in an `lc-modal` and then calls the public method `focusInput()` (`viewChild(ChatComponent)`, in an `afterNextRender` after setting `open`), so the cursor is in the message field, not on the dialog\'s ×. The method repeats once after the next render when a focus trap took the focus meanwhile, works the same in `lc-drawer`, and does nothing while `disabled`; without the call nothing is focused by the chat. The story presses the button (in the story view).',
      },
      story: { inline: false, height: '520px' },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [ChatFocusFromOutsideDemoComponent] },
    template: `<lc-chat-focus-from-outside-demo />`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 100));
    canvasElement.querySelector<HTMLButtonElement>('lc-button button')?.click();
    await new Promise((resolve) => setTimeout(resolve, 400));
  },
};

/** The „Support“ dialog with eight turns, so the history overflows at 360 and 1280 px. */
const historyMessages: ChatMessage[] = [
  ...questionMessages,
  { id: 'q3', role: 'user', content: 'Welche Positionen haben die Abweichung verursacht?', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 4, 9, 18) },
  { id: 'q4', role: 'agent', content: 'Vor allem die Cloud-Lizenzen (+86.000 €) und externe Beratung im Projekt „Dachgarten 2027“ (+61.000 €). Der Gartenpflegeservice lag 12.000 € unter dem Plan.', name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 18) },
  { id: 'q5', role: 'user', content: 'Wie sieht der Vergleich zum Vorjahresmonat aus?', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 4, 9, 20) },
  { id: 'q6', role: 'agent', content: 'Im Oktober 2025 lagen die IT-Kosten bei 4,51 Mio. €. Das entspricht einem Anstieg um 6,9 %, getrieben vor allem durch die Lizenzpreise.', name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 21) },
  { id: 'q7', role: 'user', content: 'Und die Prognose für Dezember?', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 4, 9, 23) },
  { id: 'q8', role: 'agent', content: 'Für Dezember erwarten wir 5,04 Mio. €. Damit läge das Gesamtjahr bei 57,3 Mio. € und 1,8 % über dem Budget.', name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 24) },
];

/** Since 3.53: the message history as a named tab stop, focused. */
export const HistoryRegionDe: Story = {
  name: 'History Region (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.53 (WCAG 2.1.1): the message history is a tab stop and a region named „Nachrichtenverlauf“ (`regionLabel`; default „Message history“), in every state, so a keyboard user can scroll an overflowing history with the arrow keys, Page Up/Down, Home/End and Space; it comes before the links in the messages and the composer. Keyboard focus shows the kit ring, 2 px `--lc-mark` inside the edge (4.37:1 light, 9.13:1 dark on the history), and the scrolled messages pass under it; `Highlight` in forced colours. A mouse click focuses the history without a ring. It is `role="region"`, not `log`, so streamed text is not read token by token. The history is focused as Tab would focus it (in the story view).',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="height: 520px;">
        <lc-chat ${chatDe} [messages]="messages"></lc-chat>
      </div>
    `,
    props: { messages: historyMessages },
    moduleMetadata: { imports: [ChatComponent] },
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.lc-chat__messages')?.focus({ preventScroll: true });
  },
};

/**
 * Since 3.61: an answer being written, with the stop button in the send
 * button's place. Stopping ends the stream; the button below starts a new one.
 */
@Component({
  selector: 'lc-chat-stop-demo',
  standalone: true,
  imports: [ChatComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" style="display: flex; flex-direction: column; gap: 12px; height: 560px;">
      <lc-chat ${chatDe} [stoppable]="true" [isStreaming]="streaming()"
               [messages]="messages()" (stopRequest)="stop()" style="flex: 1 1 auto; min-height: 0;"></lc-chat>
      <div>
        <lc-button variant="secondary" size="sm" [disabled]="streaming()" (clicked)="start()">Neue Antwort starten</lc-button>
      </div>
    </div>
  `,
})
class ChatStopDemoComponent {
  protected readonly streaming = signal(true);
  protected readonly messages = signal<ChatMessage[]>(this.withStream(true));

  protected stop(): void {
    this.streaming.set(false);
    this.messages.set(this.withStream(false));
  }

  protected start(): void {
    this.streaming.set(true);
    this.messages.set(this.withStream(true));
  }

  private withStream(streaming: boolean): ChatMessage[] {
    return [
      ...questionMessages,
      { id: 'q3', role: 'user', content: 'Welche Positionen haben die Abweichung verursacht?', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 4, 9, 18) },
      { id: 'q4', role: 'agent', content: 'Vor allem die Cloud-Lizenzen (+86.000 €) und externe Beratung im Projekt', name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 18), streaming },
    ];
  }
}

export const StopStreamingDe: Story = {
  name: 'Stop Streaming DE',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.61: `[stoppable]="true"` while `isStreaming`: the send button becomes „Antwort stoppen“ (`stopLabel`) in its place and size, a 12 px square in `currentColor`, enabled also with an empty field. Click, Enter or Space emit `stopRequest`; the page ends the stream and the send button returns. Focus stays on the same button; if it would be disabled (empty field), focus moves to the field first. Enter in the field sends nothing while streaming and keeps the text.',
      },
    },
  },
  render: () => ({ template: `<lc-chat-stop-demo />`, moduleMetadata: { imports: [ChatStopDemoComponent] } }),
};

/**
 * Since 3.63: a run that shows its own working message and locks the field; the
 * stop button stays usable.
 */
@Component({
  selector: 'lc-chat-stop-active-demo',
  standalone: true,
  imports: [ChatComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" style="display: flex; flex-direction: column; gap: 12px; height: 560px;">
      <lc-chat ${chatDe} actionSize="touch" [stoppable]="true" [stopActive]="running()"
               [disabled]="running()" [messages]="messages()" (stopRequest)="stop()" style="flex: 1 1 auto; min-height: 0;"></lc-chat>
      <div>
        <lc-button variant="secondary" size="sm" [disabled]="running()" (clicked)="start()">Lauf neu starten</lc-button>
      </div>
    </div>
  `,
})
class ChatStopActiveDemoComponent {
  protected readonly running = signal(true);
  protected readonly messages = signal<ChatMessage[]>(this.withRun(true));

  protected stop(): void {
    this.running.set(false);
    this.messages.set(this.withRun(false));
  }

  protected start(): void {
    this.running.set(true);
    this.messages.set(this.withRun(true));
  }

  private withRun(running: boolean): ChatMessage[] {
    return [
      ...questionMessages,
      { id: 'q3', role: 'user', content: 'Lies bitte die drei Lieferscheine vom November ein.', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 4, 9, 18) },
      running
        ? { id: 'run', role: 'agent', tone: 'info', content: 'Ich lese die Lieferscheine … (Schritt 2 von 4: Buchungen erkennen)', name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 18) }
        : { id: 'run', role: 'agent', tone: 'warning', content: 'Abgebrochen. Bereits gelesene Buchungen sind verworfen.', name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 19) },
    ];
  }
}

export const StopActiveDe: Story = {
  name: 'Stop Active DE',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.63: `[stoppable]="true"` with `[stopActive]="true"` and `[disabled]="true"`: the run shows its own working message (a status message), so there are no typing dots, no cursor and no streaming badge. The field and attach are locked; „Antwort stoppen“ stays enabled (44 px with `actionSize="touch"` below 1024 px) and emits `stopRequest` on click, Enter or Space. When the run ends with the focus on the stop button, the focus goes to the field once the page enables it again, and to the history region while it stays `disabled`, never to <body>.',
      },
    },
  },
  render: () => ({ template: `<lc-chat-stop-active-demo />`, moduleMetadata: { imports: [ChatStopActiveDemoComponent] } }),
};

const reportAnswer = [
  '## IT-Kosten Oktober 2026',
  '',
  'Die Kosten lagen **3,1 %** über dem Plan.',
  '',
  '### Größte Abweichungen',
  '',
  '- Cloud-Lizenzen: +86.000 €',
  '- Externe Beratung: +61.000 €',
  '  - davon Dachgarten 2027: 48.000 €',
  '',
  '| Position | Plan | Ist | Abweichung |',
  '|---|---:|---:|---:|',
  '| Cloud-Lizenzen | 1,20 Mio. € | 1,29 Mio. € | +7,2 % |',
  '| Beratung | 0,40 Mio. € | 0,46 Mio. € | +15,3 % |',
  '| Gartenpflegeservice | 0,90 Mio. € | 0,89 Mio. € | −1,3 % |',
].join('\n');

/** Since 3.61: an answer with headings, lists and a table, its footer, and one answer still being written. */
export const MessageFooterDe: Story = {
  name: 'Message Footer DE',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.61: `<ng-template #messageFooter let-msg>` renders under each finished message inside its bubble (flex, wraps, 8 px apart), here „Herkunft“ and „Details“ on the agent\'s answers (the template decides per message; an empty footer takes no space); a message still being written (`streaming`) and status messages get none. The Markdown answer reads the chat hooks for its block gap, heading sizes, list indent and table cells (`--lc-chat-content-*`); without them it renders as before.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="height: 640px;">
        <lc-chat ${chatDe} renderMarkdown="agent" [messages]="messages" [isStreaming]="true">
          <ng-template #messageFooter let-msg>
            @if (msg.role === 'agent') {
              <lc-button variant="ghost" size="sm" (clicked)="0">Herkunft</lc-button>
              <lc-button variant="ghost" size="sm" (clicked)="0">Details</lc-button>
            }
          </ng-template>
        </lc-chat>
      </div>
    `,
    props: {
      messages: [
        ...questionMessages,
        { id: 'f3', role: 'user', content: 'Bitte mit Tabelle.', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 4, 9, 18) },
        { id: 'f4', role: 'agent', content: reportAnswer, name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 19) },
        { id: 'f5', role: 'user', content: 'Und im Vorjahr?', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 4, 9, 20) },
        { id: 'f6', role: 'agent', content: 'Im Oktober 2025 lagen die IT-Kosten', name: 'Assistent', timestamp: new Date(2026, 11, 4, 9, 20), streaming: true },
      ] satisfies ChatMessage[],
    },
    moduleMetadata: { imports: [ChatComponent, ButtonComponent] },
  }),
};

/** Since 3.61: 44 px actions on a phone, with attach and the counter. */
export const ActionSizeTouchDe: Story = {
  name: 'Action Size Touch DE',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.61: `actionSize="touch"`: attach, send and stop are 44 × 44 px below 1024 px (32 px from 1024 px; `\'lg\'` keeps 44 px everywhere). At 360 px attach, the counter „3.612 von 4.000 Zeichen“ and send fit the 284 px actions row with 8 px gaps. The story types 3,612 characters (in the story view).',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="height: 520px;">
        <lc-chat ${chatDe} [messages]="messages" [maxLength]="4000" [allowFileUpload]="true" actionSize="touch"></lc-chat>
      </div>
    `,
    props: { messages: questionMessages },
    moduleMetadata: { imports: [ChatComponent] },
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const sentence = 'Wie haben sich die Kosten für Dachbegrünung, Lizenzen und Gartenpflegeservice seit Januar entwickelt? ';
    await typeIntoComposer(canvasElement, sentence.repeat(40).slice(0, 3612));
  },
};

/** Since 3.61: the counter from 90 % of 4,000 characters. */
export const CharacterCountFromDe: Story = {
  name: 'Character Count From DE',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.61: `[characterCountFrom]="0.9"` with `[maxLength]="4000"`: the counter shows and is announced from 3,600 characters (default 0.8 = 3,200), with the numbers in the locale („3.600 von 4.000 Zeichen“). The story types 3,600 characters (in the story view).',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="height: 520px;">
        <lc-chat ${chatDe} [messages]="messages" [maxLength]="4000" [characterCountFrom]="0.9"></lc-chat>
      </div>
    `,
    props: { messages: questionMessages },
    moduleMetadata: { imports: [ChatComponent] },
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const sentence = 'Wie haben sich die Kosten für Dachbegrünung, Lizenzen und Gartenpflegeservice seit Januar entwickelt? ';
    await typeIntoComposer(canvasElement, sentence.repeat(40).slice(0, 3600));
  },
};

// ── 3.62 ──

const noAvatarMessages: ChatMessage[] = [
  { id: 'n1', role: 'user', content: 'Wie hoch waren die IT-Kosten im Oktober?', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 16, 9, 0) },
  {
    id: 'n2',
    role: 'agent',
    content: 'Abgebrochen. Bis hierher belegt: Die IT-Kosten lagen im Oktober bei 4,82 Mio. €, 3,1 % über dem Plan.',
    name: 'Assistent',
    tone: 'info',
    timestamp: new Date(2026, 11, 16, 9, 1),
  },
  { id: 'n3', role: 'user', content: 'Und wie viel davon entfällt auf die Dachbegrünung?', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 16, 9, 2) },
  { id: 'n4', role: 'agent', content: 'Diese Antwort konnte ich nicht mit Zahlen belegen.', name: 'Assistent', tone: 'info', timestamp: new Date(2026, 11, 16, 9, 3) },
  { id: 'n5', role: 'agent', content: 'Die Verbindung ist abgebrochen. Bitte fragen Sie erneut.', name: 'Assistent', tone: 'danger', timestamp: new Date(2026, 11, 16, 9, 4) },
];

/** Since 3.62: status answers without avatars draw no connector line. */
export const StatusWithoutAvatarsDe: Story = {
  name: 'Status Without Avatars DE',
  args: { showAvatars: false },
  parameters: {
    controls: { include: ['showAvatars'] },
    docs: {
      description: {
        story:
          'Since 3.62: with `showAvatars=false` agent turns have no dot, so a status message is the only marker and its line ran into the next turn. Now no connector is drawn; the status icon keeps its place and its 2 px halo, the screen-reader prefix („Info:“, „Fehler:“) and `role="alert"` (error) / `aria-live` stay. Switch `showAvatars` on to see the 3.61 rail with its line.',
      },
    },
  },
  render: (args) => ({
    template: `
      <div lang="de" style="height: 560px;">
        <lc-chat ${chatDe} [messages]="messages" [showAvatars]="showAvatars"></lc-chat>
      </div>
    `,
    props: { ...args, messages: noAvatarMessages },
  }),
};

/** Since 3.62: the spacing hooks are read on lc-chat or any ancestor. */
export const PaddingHooksDe: Story = {
  name: 'Padding Hooks DE',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.62: the spacing hooks `--lc-chat-thread-gap`, `-messages-pad-block`, `-messages-pad-inline`, `-bubble-font`, `-bubble-line`, `-bubble-pad-block`, `-bubble-pad-inline`, `-header-pad-block`, `-input-area-pad` and `-composer-pad` are read where they are used, so a value on `lc-chat` or on any ancestor wins (before 3.62 only a value on the inner `.lc-chat` did). Left: the defaults (messages 12 px inline, input area 12 px). Middle: `--lc-chat-messages-pad-inline: 16px` and `--lc-chat-input-area-pad: 16px` on `lc-chat`. Right: the same on an ancestor `div`. Lengths need a unit (`0px`, not `0`).',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px;">
        <figure style="margin: 0; min-width: 0;">
          <figcaption style="margin: 0 0 4px; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">Standard (12 px)</figcaption>
          <div style="height: 360px;"><lc-chat ${chatDe} [messages]="messages" [showHeader]="false"></lc-chat></div>
        </figure>
        <figure style="margin: 0; min-width: 0;">
          <figcaption style="margin: 0 0 4px; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">16 px am Element</figcaption>
          <div style="height: 360px;"><lc-chat ${chatDe} [messages]="messages" [showHeader]="false" style="--lc-chat-messages-pad-inline: 16px; --lc-chat-input-area-pad: 16px;"></lc-chat></div>
        </figure>
        <figure style="margin: 0; min-width: 0;">
          <figcaption style="margin: 0 0 4px; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">16 px am Vorfahren</figcaption>
          <div style="height: 360px; --lc-chat-messages-pad-inline: 16px; --lc-chat-input-area-pad: 16px;"><lc-chat ${chatDe} [messages]="messages" [showHeader]="false"></lc-chat></div>
        </figure>
      </div>
    `,
    props: { messages: noAvatarMessages.slice(0, 3) },
  }),
};

/** Since 3.64: actions in a message footer with a 44 px hit area on a phone. */
export const MessageFooterTouchDe: Story = {
  name: 'Message Footer Touch DE',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.64: two `sm` actions in `#messageFooter` with `hitArea="touch"` (an outline „Aufgabe öffnen“ and a ghost „Im Plan zeigen“), under a 16 px answer (`--lc-chat-bubble-font`). Below 1024 px each takes taps on a 44 px high area; the answer keeps its look. The chat itself needs no new input: `actionSize="touch"` covers its own attach, send and stop buttons.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="height: 520px; --lc-chat-bubble-font: var(--lc-font-size-base);">
        <lc-chat ${chatDe} [messages]="messages">
          <ng-template #messageFooter let-msg>
            @if (msg.role === 'agent') {
              <lc-button variant="outline" size="sm" hitArea="touch" (clicked)="0">Aufgabe öffnen</lc-button>
              <lc-button variant="ghost" size="sm" hitArea="touch" (clicked)="0">Im Plan zeigen</lc-button>
            }
          </ng-template>
        </lc-chat>
      </div>
    `,
    props: {
      messages: [
        { id: 't1', role: 'user', content: 'Ist der Kran für Halmgrund gebucht?', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 10, 9, 15) },
        {
          id: 't2',
          role: 'agent',
          content: 'Noch nicht: Die Aufgabe „Kran für Montag buchen“ ist offen und liegt bei Jonas Weber. Vorher nimmt Emil Sandoval die Abdichtung ab.',
          name: 'Assistent',
          timestamp: new Date(2026, 11, 10, 9, 15),
        },
      ] satisfies ChatMessage[],
    },
    moduleMetadata: { imports: [ChatComponent, ButtonComponent] },
  }),
};
