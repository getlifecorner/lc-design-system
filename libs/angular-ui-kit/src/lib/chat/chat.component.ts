import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  NgZone,
  TemplateRef,
  ContentChild,
  ViewChild,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  untracked,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { MarkdownComponent } from '@lifecorner/angular-ui-kit/markdown';
import { markdownToPlainText } from './chat-plain-text';
import { closestLang } from '@lifecorner/angular-ui-kit/internal/a11y';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import {
  ICON_CHECK_CIRCLE,
  ICON_CIRCLE_X,
  ICON_EXCLAMATION_TRIANGLE,
  ICON_INFORMATION_CIRCLE,
} from '@lifecorner/angular-ui-kit/icons';

export type ChatMessageRole = 'user' | 'agent' | 'system';

/**
 * Semantic status of a chat message — orthogonal to `role` (role = *who*
 * speaks; status = *what kind* of message). Reuses the semantic vocabulary of
 * `lc-alert` / `lc-callout` and drives the rail dot/accent colour + a status
 * icon. `'default'` (or omitted) reproduces the role-coloured behaviour exactly.
 */
export type ChatMessageStatus = 'default' | 'info' | 'success' | 'warning' | 'error';

/**
 * Controls which messages are rendered as Markdown via `<lc-markdown>`.
 * - `false` (default): plain text rendering (legacy behavior)
 * - `true` / `'all'`: render every role as Markdown
 * - `'agent'`: only agent messages are rendered as Markdown (recommended)
 */
export type ChatRenderMarkdown = boolean | 'agent' | 'all';

/**
 * Represents a file attached to a chat message or pending in the input.
 *
 * The `file` reference is only available for attachments produced by the
 * input (i.e. emitted via `messageSend` / `fileAttach`). Attachments
 * coming from the server or message history typically rely on `url` only.
 */
export interface ChatAttachment {
  id: string;
  name: string;
  /** MIME type, e.g. `image/png`, `application/pdf`. */
  type?: string;
  /** Size in bytes. */
  size?: number;
  /** Object URL or remote URL to preview / download the file. */
  url?: string;
  /** Raw browser File reference (set for newly uploaded files). */
  file?: File;
}

export interface ChatMessage {
  id: string;
  role: ChatMessageRole;
  content: string;
  timestamp?: Date | string;
  avatar?: string;
  name?: string;
  streaming?: boolean;
  /**
   * Semantic status — colours the rail dot/accent and shows a status icon.
   * Independent of `role`: a `role: 'agent'` message can be `status: 'error'`
   * (failed reply) or `status: 'success'` (tool finished). Defaults to
   * `'default'`, which reproduces today's role-coloured behaviour exactly.
   * An `'error'` message never pulses and is announced assertively (`role="alert"`).
   */
  status?: ChatMessageStatus;
  /** Optional file attachments associated with the message. */
  attachments?: ChatAttachment[];
  /** Arbitrary data passed to a custom messageTemplate. */
  data?: Record<string, unknown>;
}

/**
 * Size of the chat's built-in actions (send, attach, stop; since 3.61).
 * - `sm`: 32 × 32 px at every width (with a 44 px hit area), as before.
 * - `touch`: 44 × 44 px below 1024 px, 32 px from 1024 px.
 * - `lg`: 44 × 44 px at every width.
 */
export type ChatActionSize = 'sm' | 'touch' | 'lg';

export interface ChatSendEvent {
  content: string;
  /** Files attached to the outgoing message, if any. */
  attachments?: ChatAttachment[];
}

export interface ChatFileAttachEvent {
  attachments: ChatAttachment[];
  /** Files rejected because of `accept` / `maxFileSize` constraints. */
  rejected: { file: File; reason: 'type' | 'size' }[];
}

@Component({
  selector: 'lc-chat',
  standalone: true,
  imports: [NgTemplateOutlet, MarkdownComponent, IconComponent],
  viewProviders: [ɵprovideKitIcons([ICON_INFORMATION_CIRCLE, ICON_CHECK_CIRCLE, ICON_EXCLAMATION_TRIANGLE, ICON_CIRCLE_X])],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Since 3.55: `title` is an input, so a static `title="…"` stayed on the host
    // as a browser tooltip over the whole component.
    '[attr.title]': 'null',
    // Since 3.64: a tap on the composer's frame focuses the message field.
    '(click)': 'onComposerClick($event)',
  },
})
/**
 * Chat component for conversational user interfaces.
 *
 * Compact, document-style layout: agent/system turns flow as full-width text on
 * a left timeline rail, while user turns render as right-aligned, accent-tinted
 * bubbles (no name label) with the timestamp on a muted line beneath. Spacing is
 * a single space-efficient scale (tunable via the `--lc-chat-*` custom
 * properties); there is no separate roomy variant.
 *
 * Features:
 * - User, agent, and system message roles
 * - Right-aligned user bubbles with an optional avatar: `msg.avatar` image, or a
 *   monogram built from `msg.name` initials (gated by `showAvatars`)
 * - Agent/system turns on a left rail with a status dot, avatar or semantic icon
 * - Streaming cursor indicator for AI responses
 * - Typing indicator with animated dots
 * - Auto-scroll to the latest message (new turns, streamed tokens, history
 *   loads; since 3.63: the history re-wrapping or resizing) — only while the
 *   reader is at the bottom; scrolling up pauses it
 * - Optional avatars and timestamps
 * - Configurable header with title
 * - Send on Enter with Shift+Enter for newline
 * - Optional file upload (`allowFileUpload`) with `accept`/`maxFileSize`
 *   constraints, preview chips, and image/file thumbnails inside messages.
 * - Since 3.53: `maxLength` with a counter from 80 % (`characterCountLabel`),
 *   `sendDisabled` (the field stays editable, `sendDisabledLabel` says why),
 *   and the public method `focusInput()`, which puts the cursor into the
 *   message field, e.g. after opening an `lc-modal` or `lc-drawer` with the
 *   chat (`viewChild(ChatComponent)` then `chat.focusInput()`; no effect while
 *   `disabled`).
 * - Since 3.61: `stoppable` turns the send button into a stop button while
 *   `isStreaming` (`stopLabel`, `stopRequest`); `#messageFooter` renders below
 *   each completed message (e.g. link buttons); `actionSize` gives send, attach
 *   and stop 44 px targets; `characterCountFrom` sets where the counter starts,
 *   and the counter groups digits by `locale` („3.612 von 4.000“). Markdown
 *   hooks (set on `lc-chat` or higher; each default is the look before):
 *   `--lc-chat-content-h1-size` (1.25rem), `-h2-size` (1.125rem), `-h3-size`
 *   (1rem), `-h4-size` (0.9375rem, also h5, h6), `-heading-margin` (8px 0 4px),
 *   `-block-gap` (6px, below paragraphs, lists, tables), `-list-indent`
 *   (1.25em), `-table-font-size` (`var(--font-size-sm)`), `-table-cell-padding`
 *   (0.5rem 0.75rem).
 * - Since 3.62: the spacing hooks are read on `lc-chat` or any ancestor
 *   (before, only on the inner `.lc-chat`), each default the look before:
 *   `--lc-chat-thread-gap` (12px), `-messages-pad-block` (16px),
 *   `-messages-pad-inline` (12px), `-bubble-font` (`var(--font-size-sm)`),
 *   `-bubble-line` (1.5), `-bubble-pad-block` (8px), `-bubble-pad-inline`
 *   (12px), `-header-pad-block` (8px), `-input-area-pad` (12px),
 *   `-composer-pad` (8px). Lengths need a unit (`0px`, not `0`: the thread gap
 *   is used in `calc()`); `-input-area-pad` and `-composer-pad` take a
 *   `padding` shorthand (`12px 0px`). With `showAvatars=false` a status message
 *   draws no connector line (no rail column stands).
 * - Since 3.63: `stopActive` with `stoppable` shows the stop button without
 *   `isStreaming` (no typing dots, cursor or badge) and keeps it enabled while
 *   `disabled` locks the field and attach.
 * - Since 3.64: a tap inside the composer, outside its actions and pending
 *   attachments, puts the cursor into the message field.
 *
 * @example Basic
 * ```html
 * <lc-chat [messages]="messages" title="Support" (messageSend)="onSend($event)" />
 * ```
 *
 * @example With file upload
 * ```html
 * <lc-chat
 *   [messages]="messages"
 *   [allowFileUpload]="true"
 *   accept="image/*,.pdf"
 *   [maxFileSize]="5 * 1024 * 1024"
 *   (messageSend)="onSend($event)"
 *   (fileAttach)="onAttach($event)" />
 * ```
 */
export class ChatComponent {
  private static nextId = 0;
  /** Id of the composer textarea (links the visually-hidden label). */
  protected readonly inputId = `lc-chat-input-${++ChatComponent.nextId}`;

  /** Messages to display. */
  messages = input<ChatMessage[]>([]);

  /** Placeholder text for the input. */
  placeholder = input<string>('Nachricht eingeben…');

  /** Accessible name of the composer textarea (visually hidden label). */
  inputLabel = input<string>('Nachricht');

  /**
   * Title displayed in the header. Since 3.55: the host keeps no `title`
   * attribute, so a static `title="…"` shows no browser tooltip over the whole
   * component.
   * @default 'Chat'
   */
  title = input<string>('Chat');

  /** Whether the agent is currently streaming / typing. */
  isStreaming = input<boolean>(false);

  /** Show the header bar. */
  showHeader = input<boolean>(true);

  /**
   * Draw the chat's own border + rounded corners. Defaults to `true` (card
   * style). Set `false` to render flush/edge-to-edge — e.g. when the chat is
   * the full-height body of an `<lc-page-layout>` and should sit directly under
   * a page header without a nested box.
   */
  bordered = input<boolean>(true);

  /**
   * Where messages stack when they don't fill the height.
   * - `'top'` (default): messages grow from the top down.
   * - `'bottom'`: messages anchor to the bottom (empty space above), like most
   *   messaging apps. Still scrolls to reveal the top once they overflow.
   */
  messageAnchor = input<'top' | 'bottom'>('top');

  /**
   * Width of the message thread and composer.
   * - `'full'` (default): messages span the full available width.
   * - `'narrow'`: a centered, readable column (~46rem) like a document-style chat.
   */
  contentWidth = input<'narrow' | 'full'>('full');

  /** Disable the input. */
  disabled = input<boolean>(false);

  /**
   * Show avatars next to messages. Since 3.62: `false` also hides the connector
   * line of a status marker (no rail column stands); its icon stays.
   * @default true
   */
  showAvatars = input<boolean>(true);

  /** Show timestamps. */
  showTimestamps = input<boolean>(true);

  /**
   * Render message content as Markdown using `<lc-markdown variant="chat">`.
   * Defaults to `'agent'` so agent replies get rich formatting while user
   * input stays as plain text. Pass `false` to opt out, or `true`/`'all'`
   * to render every role as Markdown.
   */
  renderMarkdown = input<ChatRenderMarkdown>('agent');

  /** Enable the file-upload (paperclip) button in the input area. */
  allowFileUpload = input<boolean>(false);

  /**
   * Comma-separated list of accepted file types, forwarded to the native
   * `<input accept>` attribute. Examples: `image/*`, `.pdf,.docx`.
   */
  accept = input<string>('');

  /** Allow selecting multiple files at once. Defaults to `true`. */
  multiple = input<boolean>(true);

  /** Maximum file size in bytes. `0` disables the check. */
  maxFileSize = input<number>(0);

  /**
   * BCP 47 locale of the message times (hour and minute). Attachment sizes
   * follow the host's language (closest `lang`, since 3.33), English without
   * one: `240,0 KB` under `lang="de"`.
   * @default 'de-DE'
   */
  locale = input('de-DE');

  /** Header badge while a message is streaming. */
  streamingLabel = input('Streaming…');

  /** Accessible name of the attach button (`allowFileUpload`). */
  attachAriaLabel = input('Datei anhängen');

  /** Accessible name of the send button. */
  sendAriaLabel = input('Send');

  /** Screen-reader prefix of messages with status `info`. */
  statusInfoLabel = input('Info:');

  /** Screen-reader prefix of messages with status `success`. */
  statusSuccessLabel = input('Erfolg:');

  /** Screen-reader prefix of messages with status `warning`. */
  statusWarningLabel = input('Warnung:');

  /** Screen-reader prefix of messages with status `error`. */
  statusErrorLabel = input('Fehler:');

  /** Accessible name prefix of a pending attachment's remove button, followed by the file name. */
  removeAttachmentAriaLabel = input('Entfernen:');

  /**
   * Maximum characters of a message (since 3.53). The field takes no more (a
   * paste is cut at the limit), and a counter shows from 80 %
   * (`characterCountLabel`). `null`: no limit and no counter.
   * @default null
   */
  readonly maxLength = input<number | null>(null);

  /**
   * Counter text (`maxLength`): `{n}` = the typed characters, `{max}` =
   * `maxLength`. German: „{n} von {max} Zeichen“.
   * @default '{n} of {max} characters'
   */
  readonly characterCountLabel = input('{n} of {max} characters');

  /**
   * Blocks sending while the field stays editable (since 3.53), e.g. while an
   * answer is written: the send button is disabled, Enter sends nothing, and
   * `sendDisabledLabel` tells assistive tech why. Turning it off sends nothing.
   * `disabled` still locks everything.
   * @default false
   */
  readonly sendDisabled = input<boolean>(false);

  /**
   * Why sending is blocked (`sendDisabled`); read with the field and the send
   * button, not shown. German: „Senden ist gerade nicht möglich“.
   * @default 'Sending is not possible right now'
   */
  readonly sendDisabledLabel = input('Sending is not possible right now');

  /**
   * Accessible name of the scrollable message history (since 3.53). The history
   * is a named region (`role="region"`) and a tab stop, so the keyboard can
   * scroll it (WCAG 2.1.1). Use a short, localised name that is unique on the
   * page if it holds several chats. `''` falls back to the default. German:
   * „Nachrichtenverlauf“.
   * @default 'Message history'
   */
  readonly regionLabel = input('Message history');

  /**
   * While `isStreaming`, the send button becomes a stop button in its place and
   * size (since 3.61): named `stopLabel`, enabled also with an empty field or
   * `sendDisabled`, it emits `stopRequest` on click, Enter and Space. Enter in
   * the field then sends nothing and keeps the text. The send button returns
   * when streaming ends.
   * @default false
   */
  readonly stoppable = input<boolean>(false);
  /**
   * With `stoppable`, the send button is the stop button while this is true
   * (since 3.63), without the typing dots, the cursor or the streaming badge
   * (they follow `isStreaming` only), for a run that shows its own working
   * message. It stays enabled while `disabled` locks the field and attach;
   * click, Enter and Space emit `stopRequest`. When stop mode ends while the
   * stop button has the focus, the focus goes to the field, or to the history
   * region while `disabled`. Without `stoppable` it does nothing.
   * @default false
   */
  readonly stopActive = input<boolean>(false);
  /**
   * Accessible name of the stop button (`stoppable`). German: „Antwort stoppen“.
   * @default 'Stop response'
   */
  readonly stopLabel = input('Stop response');
  /**
   * Size of send, attach and stop (since 3.61): `'sm'` 32 px at every width,
   * `'touch'` 44 px below 1024 px (phones and tablets) and 32 px from 1024 px,
   * `'lg'` 44 px at every width. Every size keeps a hit area of at least 44 px.
   * @default 'sm'
   */
  readonly actionSize = input<ChatActionSize>('sm');
  /**
   * Share of `maxLength` from which the counter shows and is announced
   * (since 3.61): `0.9` with 4,000 shows it from 3,600. Clamped to 0…1; `0`
   * shows it always.
   * @default 0.8
   */
  readonly characterCountFrom = input<number>(0.8);
  /** Emits when user sends a message. */
  messageSend = output<ChatSendEvent>();
  /** Emits when the stop button is pressed (`stoppable`): stop the stream and set `isStreaming` to false. */
  readonly stopRequest = output<void>();

  /** Emits whenever files are added to the pending attachments list. */
  fileAttach = output<ChatFileAttachEvent>();

  /**
   * Custom template for rendering message content. Context: { $implicit:
   * ChatMessage }. The content keeps line breaks (`white-space: pre-wrap`), so
   * whitespace around a text interpolation shows: write `<ng-container>{{
   * msg.content }}</ng-container>`, not `{{ msg.content }}` on a line of its own (4
   * px indent, since 3.62).
   */
  @ContentChild('messageTemplate') messageTemplate?: TemplateRef<{ $implicit: ChatMessage }>;
  /**
   * Template below each completed message (since 3.61), e.g. link buttons
   * („Herkunft“, „Details“). Context: { $implicit: ChatMessage }. Rendered after
   * the content, attachments and time, with the built-in markdown and with
   * `#messageTemplate`; not on a streaming message (it appears when the message
   * completes) and not on status messages (`info`… `error`). Not part of the live
   * announcement.
   */
  @ContentChild('messageFooter') messageFooter?: TemplateRef<{ $implicit: ChatMessage }>;

  protected readonly inputValue = signal('');
  protected readonly pendingAttachments = signal<ChatAttachment[]>([]);
  private attachmentCounter = 0;

  /** Ids of the counter and of the hidden reason (`aria-describedby`, since 3.53). */
  protected readonly counterId = `${this.inputId}-counter`;
  protected readonly reasonId = `${this.inputId}-reason`;

  /** The history region's name: `regionLabel`, `''` falls back to the default (since 3.53). */
  protected readonly regionName = computed(() => this.regionLabel() || 'Message history');

  /**
   * 0 below `characterCountFrom` of `maxLength` (80 % by default), 1 from
   * there, 2 at the limit (since 3.53, since 3.61).
   */
  private readonly countStage = computed(() => {
    const max = this.maxLength();
    if (max === null) return 0;
    const count = this.inputValue().length;
    const raw = Number(this.characterCountFrom());
    const from = Number.isFinite(raw) ? Math.min(1, Math.max(0, raw)) : 0.8;
    // Rounded, so 4000 × 0.9 is 3600 and not 3600.0000000000005.
    const threshold = Math.round(max * from * 1e6) / 1e6;
    return count >= max ? 2 : count >= threshold ? 1 : 0;
  });

  /** The visible counter shows from 80 % of `maxLength` (since 3.53). */
  protected readonly counterVisible = computed(() => this.countStage() > 0);

  /** At the limit: the counter in the warning ink (since 3.53). */
  protected readonly atLimit = computed(() => this.countStage() === 2);

  /** Digits of the counter in `locale` (since 3.61): „3.612“ in `de-DE`; plain digits for an invalid locale. */
  private readonly countFormat = computed<(n: number) => string>(() => {
    try {
      const format = new Intl.NumberFormat(this.locale() || undefined);
      return (n: number) => format.format(n);
    } catch {
      return (n: number) => String(n);
    }
  });
  /** `characterCountLabel` with the count and the limit, grouped by `locale` (since 3.53, since 3.61). */
  protected readonly counterText = computed(() => {
    const max = this.maxLength();
    const format = this.countFormat();
    return this.characterCountLabel()
      .replace(/\{n\}/g, format(this.inputValue().length))
      .replace(/\{max\}/g, max === null ? '' : format(max));
  });

  /**
   * Text of the counter's live region (since 3.53): set only when the count
   * crosses 80 % upwards and when it reaches the limit, never per keystroke.
   */
  protected readonly counterAnnouncement = signal('');
  private lastCountStage = 0;

  /** The field's description: the visible counter, and the reason while `sendDisabled` (since 3.53). */
  protected readonly composerDescribedBy = computed(
    () => [this.counterVisible() ? this.counterId : '', this.sendDisabled() ? this.reasonId : ''].filter(Boolean).join(' ') || null,
  );

  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ngZone = inject(NgZone);

  /**
   * Whether the reader is (near) the bottom of the thread. Auto-scroll only
   * follows new content while this is true, so scrolling up to re-read is
   * never fought. Plain field: updated from a passive scroll listener outside
   * the zone, read untracked by the follow effect.
   */
  private atBottom = true;

  /** Distance from the bottom (px) still counted as "at the bottom". */
  private static readonly AT_BOTTOM_THRESHOLD = 32;

  private readonly scrollContainer = viewChild.required<ElementRef<HTMLDivElement>>('scrollContainer');
  private readonly sendButton = viewChild<ElementRef<HTMLButtonElement>>('sendButton');

  /**
   * The send button is the stop button (since 3.61): `stoppable` while
   * `isStreaming` or (since 3.63) `stopActive`.
   */
  protected readonly stopMode = computed(() => this.stoppable() && (this.isStreaming() || this.stopActive()));

  /** Stop mode through `stopActive` (since 3.63): the stop button stays enabled under `disabled`. */
  private readonly stopAlwaysEnabled = computed(() => this.stoppable() && this.stopActive());

  /** Whether the send button (not in stop mode) is disabled. */
  private readonly sendBlocked = computed(
    () => (!this.inputValue().trim() && !this.pendingAttachments().length) || this.disabled() || this.sendDisabled(),
  );

  /** The button's `disabled`: in stop mode only `disabled` (since 3.61), never through `stopActive` (since 3.63). */
  protected readonly actionDisabled = computed(() =>
    this.stopMode() ? this.disabled() && !this.stopAlwaysEnabled() : this.sendBlocked(),
  );

  /** Stop mode on the previous run of the focus effect. */
  private wasStopMode = false;
  @ViewChild('fileInput') private fileInput?: ElementRef<HTMLInputElement>;
  @ViewChild('composerInput') private composerInput?: ElementRef<HTMLTextAreaElement>;

  /** Upper bound for the auto-growing composer before it starts scrolling (px). */
  private static readonly INPUT_MAX_HEIGHT = 192;

  protected readonly formattedMessages = computed(() =>
    this.messages().map(m => ({
      ...m,
      timestamp: m.timestamp instanceof Date ? m.timestamp : m.timestamp ? new Date(m.timestamp) : undefined,
    }))
  );

  /**
   * Text for the visually-hidden live region: the most recent *completed*
   * non-user message. Streaming turns are announced once they finish (a
   * token-by-token live region would be unusable); user turns were typed by the
   * reader; semantic-status messages carry their own `aria-live`/`alert`. A
   * message rendered as Markdown is announced without its syntax (since 3.61).
   */
  protected readonly announcement = computed(() => {
    const msgs = this.messages();
    for (let i = msgs.length - 1; i >= 0; i--) {
      const m = msgs[i];
      if (m.role === 'user' || m.streaming || this.isSemanticStatus(m.status)) continue;
      // Since 3.61: a Markdown message is spoken without its syntax (no „#“, „**“, „|“).
      const text = !this.messageTemplate && this.shouldRenderMarkdown(m.role) ? markdownToPlainText(m.content) : m.content;
      return m.name ? `${m.name}: ${text}` : text;
    }
    return '';
  });

  constructor() {
    // Passive scroll tracking outside the zone — no CD per scroll frame.
    afterNextRender(() => {
      const el = this.scrollContainer().nativeElement;
      const onScroll = () => {
        this.atBottom =
          el.scrollHeight - el.scrollTop - el.clientHeight < ChatComponent.AT_BOTTOM_THRESHOLD;
      };
      this.ngZone.runOutsideAngular(() => el.addEventListener('scroll', onScroll, { passive: true }));
      this.destroyRef.onDestroy(() => el.removeEventListener('scroll', onScroll));
      // Since 3.63: the history scrolls without a new message — it
      // narrows or gets shorter (a page's padding or a panel arrives late, a
      // phone turns, a keyboard opens) and the turns re-wrap, or a turn grows
      // on its own (an image or a Markdown block loads). No scroll event fires
      // then, so a reader at the bottom was left short of the latest message
      // (21–41 px at 360; 120 px for a 120 px image). Follow those size
      // changes, only at the bottom. The thread is clamped to the history's
      // height (`min-height: 0`), so its own size does not change when a turn
      // grows: every turn (and the typing row) is observed too, and a
      // MutationObserver keeps that set in step with the `@for`.
      if (typeof ResizeObserver === 'undefined') return;
      const thread = el.querySelector('.lc-chat__thread');
      const ro = new ResizeObserver(() => {
        if (this.atBottom) this.scrollToBottom();
      });
      this.ngZone.runOutsideAngular(() => {
        ro.observe(el);
        if (!thread) return;
        ro.observe(thread);
        for (const turn of Array.from(thread.children)) ro.observe(turn);
        if (typeof MutationObserver === 'undefined') return;
        const mo = new MutationObserver((records) => {
          for (const record of records) {
            record.removedNodes.forEach((n) => n instanceof Element && ro.unobserve(n));
            record.addedNodes.forEach((n) => n instanceof Element && ro.observe(n));
          }
        });
        mo.observe(thread, { childList: true });
        this.destroyRef.onDestroy(() => mo.disconnect());
      });
      this.destroyRef.onDestroy(() => ro.disconnect());
    });

    // Follow the conversation: a new turn, a streamed token on the last turn
    // (the parent hands in a new `messages` array), a history load or the
    // typing indicator appearing all grow the thread — scroll after render,
    // but only if the reader was already at the bottom.
    effect(() => {
      this.messages();
      this.isStreaming();
      if (!this.atBottom) return;
      afterNextRender(() => this.scrollToBottom(), { injector: this.injector });
    });
    // Since 3.61: stop mode ends while the stop button has the focus and the
    // send button that returns is disabled (empty field): the focus goes to the
    // field first, so it never falls to <body>. A component effect runs before
    // this component's template is refreshed, so before the button is disabled.
    effect(() => {
      const stop = this.stopMode();
      if (this.wasStopMode && !stop) untracked(() => this.keepFocusOffDisabledButton());
      this.wasStopMode = stop;
    });
  }

  /**
   * Moves the focus from the send button to the field when the button is (about
   * to be) disabled; to the history region when the field is disabled too
   * (since 3.63: a `stopActive` stop button under `disabled`), never to <body>.
   */
  private keepFocusOffDisabledButton(): void {
    const button = this.sendButton()?.nativeElement;
    const field = this.composerInput?.nativeElement;
    if (!button || !field || button.ownerDocument.activeElement !== button) return;
    if (!this.sendBlocked()) return;
    if (!field.disabled) {
      field.focus();
      return;
    }
    // The field is disabled (still, in this render): the history region holds
    // the focus; a field enabled with the same change takes it after render.
    const region = this.scrollContainer().nativeElement;
    region.focus();
    if (this.disabled()) return;
    afterNextRender(
      () => {
        if (region.ownerDocument.activeElement === region && !field.disabled) field.focus();
      },
      { injector: this.injector },
    );
  }

  /** Click on the send button: stop in stop mode (since 3.61), else send. */
  protected onActionClick(): void {
    if (this.stopMode()) {
      if (!this.disabled() || this.stopAlwaysEnabled()) this.stopRequest.emit();
      return;
    }
    const button = this.sendButton()?.nativeElement;
    const hadFocus = !!button && button.ownerDocument.activeElement === button;
    this.send();
    // Since 3.61: the field is empty now, so the button is disabled with the
    // next render; the focus moves to the field first, never to <body>.
    if (hadFocus) this.keepFocusOffDisabledButton();
  }

  protected onInput(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    // Since 3.53: `maxlength` cuts typing and pasting natively; this also cuts
    // a value set some other way, so the field never holds more than the limit.
    const max = this.maxLength();
    if (max !== null && el.value.length > max) el.value = el.value.slice(0, max);
    this.inputValue.set(el.value);
    this.announceCount();
    this.autoGrow(el);
  }

  /** Updates the counter's live region when the count reaches 80 % or the limit (since 3.53). */
  private announceCount(): void {
    const stage = this.countStage();
    if (stage > this.lastCountStage) this.counterAnnouncement.set(this.counterText());
    this.lastCountStage = stage;
  }

  /**
   * Puts the cursor into the message field (since 3.53), e.g. after opening an
   * `lc-modal` or `lc-drawer` with the chat. It repeats once after the next
   * render, in case a focus trap took the focus. No effect while `disabled`.
   */
  focusInput(): void {
    if (this.disabled()) return;
    const focus = () => {
      const el = this.composerInput?.nativeElement;
      if (el && !el.disabled && el.ownerDocument.activeElement !== el) el.focus();
    };
    focus();
    afterNextRender(focus, { injector: this.injector });
  }

  /**
   * A click inside the composer, outside its actions and pending attachments,
   * puts the cursor into the message field (since 3.64): the whole composer box
   * is the field's target, not only its 32 px line.
   */
  protected onComposerClick(event: MouseEvent): void {
    if (this.disabled()) return;
    const target = event.target as Element | null;
    if (!target?.closest('.lc-chat__composer')) return;
    if (target.closest('.lc-chat__composer-actions, .lc-chat__pending-attachments, textarea')) return;
    const field = this.composerInput?.nativeElement;
    if (field && field.ownerDocument.activeElement !== field) field.focus();
  }

  /** Resize the textarea to fit its content so the composer hugs the text. */
  private autoGrow(el: HTMLTextAreaElement): void {
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, ChatComponent.INPUT_MAX_HEIGHT)}px`;
  }

  protected onKeydown(event: KeyboardEvent): void {
    // Enter while an IME composition is open commits the composition, not the message.
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      // Since 3.61: while the stop button shows, Enter sends nothing and the text stays.
      if (this.stopMode()) return;
      this.send();
    }
  }

  protected send(): void {
    const content = this.inputValue().trim();
    const attachments = this.pendingAttachments();
    if ((!content && attachments.length === 0) || this.disabled() || this.sendDisabled()) return;
    this.messageSend.emit({
      content,
      attachments: attachments.length ? attachments : undefined,
    });
    this.inputValue.set('');
    this.lastCountStage = 0;
    this.pendingAttachments.set([]);
    // Sending re-engages follow mode: the reader wants to see their own turn
    // and the reply, even if they had scrolled up before.
    this.atBottom = true;
    afterNextRender(() => this.scrollToBottom(), { injector: this.injector });
    // Collapse the auto-grown textarea back to a single row.
    const el = this.composerInput?.nativeElement;
    if (el) el.style.height = 'auto';
  }

  protected openFilePicker(): void {
    if (this.disabled() || !this.allowFileUpload()) return;
    this.fileInput?.nativeElement.click();
  }

  protected onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    this.addFiles(Array.from(input.files));
    // Reset so the same file can be re-selected later.
    input.value = '';
  }

  protected removeAttachment(id: string): void {
    this.pendingAttachments.update(list => {
      const removed = list.find(a => a.id === id);
      if (removed?.url && removed.file) {
        URL.revokeObjectURL(removed.url);
      }
      return list.filter(a => a.id !== id);
    });
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * Attachment size with one decimal in the host's language (since 3.33): the
   * closest `lang`, English without one (or when it is empty or invalid), so
   * `240.0 KB` by default and `240,0 KB` under `lang="de"`. No digit grouping,
   * as before.
   */
  protected formatBytes(size: number | undefined): string {
    if (!size && size !== 0) return '';
    if (size < 1024) return `${size} B`;
    const decimal = this.decimalFormat();
    if (size < 1024 * 1024) return `${decimal.format(size / 1024)} KB`;
    return `${decimal.format(size / (1024 * 1024))} MB`;
  }

  private decimalFormat(): Intl.NumberFormat {
    const options: Intl.NumberFormatOptions = { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false };
    const lang = closestLang(this.host.nativeElement);
    try {
      return new Intl.NumberFormat(lang || 'en', options);
    } catch {
      return new Intl.NumberFormat('en', options);
    }
  }

  protected isImage(att: ChatAttachment): boolean {
    return !!att.type?.startsWith('image/');
  }

  private addFiles(files: File[]): void {
    const max = this.maxFileSize();
    const acceptList = this.accept()
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const accepted: ChatAttachment[] = [];
    const rejected: { file: File; reason: 'type' | 'size' }[] = [];

    for (const file of files) {
      if (max > 0 && file.size > max) {
        rejected.push({ file, reason: 'size' });
        continue;
      }
      if (acceptList.length > 0 && !this.matchesAccept(file, acceptList)) {
        rejected.push({ file, reason: 'type' });
        continue;
      }
      accepted.push({
        id: `att-${Date.now()}-${this.attachmentCounter++}`,
        name: file.name,
        type: file.type,
        size: file.size,
        url: URL.createObjectURL(file),
        file,
      });
    }

    if (accepted.length) {
      this.pendingAttachments.update(list => [...list, ...accepted]);
    }
    if (accepted.length || rejected.length) {
      this.fileAttach.emit({ attachments: accepted, rejected });
    }
  }

  private matchesAccept(file: File, acceptList: string[]): boolean {
    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();
    return acceptList.some(rule => {
      const r = rule.toLowerCase();
      if (r.startsWith('.')) return name.endsWith(r);
      if (r.endsWith('/*')) return type.startsWith(r.slice(0, -1));
      return type === r;
    });
  }

  protected formatTime(date: Date | undefined): string {
    if (!date) return '';
    return date.toLocaleTimeString(this.locale(), { hour: '2-digit', minute: '2-digit' });
  }

  /**
   * Up to two uppercase initials from a name (first + last word), used for the
   * user avatar monogram when no `avatar` image is provided. Returns `''` for an
   * empty/whitespace name so the caller can skip rendering.
   */
  protected initials(name: string | undefined): string {
    if (!name) return '';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '';
    const first = parts[0][0] ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] ?? '' : '';
    return (first + last).toUpperCase();
  }

  /**
   * Whether to show an avatar on a user turn: only when avatars are enabled and
   * the message carries either an image or a name we can build a monogram from.
   * Keeps the labelless bubble clean when there's nothing to show.
   */
  protected showUserAvatar(msg: ChatMessage): boolean {
    return (
      msg.role === 'user' &&
      this.showAvatars() &&
      !!(msg.avatar || this.initials(msg.name))
    );
  }

  protected shouldRenderMarkdown(role: ChatMessageRole): boolean {
    const mode = this.renderMarkdown();
    if (mode === false) return false;
    if (mode === true || mode === 'all') return true;
    return role === mode;
  }

  /** Whether a message carries a semantic (non-`default`) status. */
  protected isSemanticStatus(status: ChatMessageStatus | undefined): boolean {
    return !!status && status !== 'default';
  }

  /** Rail icon for a semantic status — reuses the `lc-alert` icon names. */
  protected statusIcon(status: ChatMessageStatus | undefined): string {
    switch (status) {
      case 'info':
        return 'information-circle';
      case 'success':
        return 'check-circle';
      case 'warning':
        return 'exclamation-triangle';
      case 'error':
        return 'x-circle';
      default:
        return '';
    }
  }

  /** Semantic token colour for a status dot/icon. */
  protected statusColor(status: ChatMessageStatus | undefined): string {
    switch (status) {
      case 'info':
        return 'var(--color-info-500)';
      case 'success':
        return 'var(--color-success-500)';
      case 'warning':
        return 'var(--color-warning-500)';
      case 'error':
        return 'var(--color-error-500)';
      default:
        return 'currentColor';
    }
  }

  /** Visually-hidden prefix so colour/icon is never the only signal. */
  protected statusLabel(status: ChatMessageStatus | undefined): string {
    switch (status) {
      case 'info':
        return this.statusInfoLabel();
      case 'success':
        return this.statusSuccessLabel();
      case 'warning':
        return this.statusWarningLabel();
      case 'error':
        return this.statusErrorLabel();
      default:
        return '';
    }
  }

  /** ARIA live priority: assertive for `error`, polite for other statuses. */
  protected statusAriaLive(status: ChatMessageStatus | undefined): 'assertive' | 'polite' | null {
    if (status === 'error') return 'assertive';
    if (this.isSemanticStatus(status)) return 'polite';
    return null;
  }

  private scrollToBottom(): void {
    const el = this.scrollContainer().nativeElement;
    el.scrollTop = el.scrollHeight;
  }
}
