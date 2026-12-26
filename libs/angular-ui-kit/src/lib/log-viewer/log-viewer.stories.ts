import type { Meta, StoryObj } from '@storybook/angular';
import { applicationConfig } from '@storybook/angular';
import { NEVER, interval, map } from 'rxjs';
import { provideLcIcons } from '@lifecorner/angular-ui-kit/icon';
import { LogViewerComponent, LogLine } from './log-viewer.component';

const meta: Meta<LogViewerComponent> = {
  title: 'Data Display/Log Viewer',
  component: LogViewerComponent,
  parameters: {
    docs: {
      description: {
        component: `
The LogViewer component displays streaming or static log lines with
virtualized rendering, ANSI color support, auto-scroll, level filtering,
and search. Supports a "log" variant (on the surface of a card) and a
"terminal" variant (on the ground of a code block).

Use for lines that stream or are filtered by level and searched. Source text the reader copies is \`lc-code-block\`.

- The virtual window is sized from the *measured* scroll area and lines, so any
  \`height\` (\`400px\`, \`50vh\`, \`100%\` in a flex parent) renders correctly.
- \`--lc-log-viewer-line-height\` on the viewer sets the height of a line (default
  \`22px\`; works from the host since 4.1). Give it in \`rem\`, so that it grows with the text.
- Enlarged text (since 4.1): the lines grow with it, the toolbar wraps, and at least
  three lines stay visible.
- \`autoScroll\` follows new lines only while the reader is at the bottom;
  scrolling up pauses it and shows a "Jump to bottom" button.
- Set \`clickableLines\` when binding \`(lineClick)\` so rows are keyboard-operable.
        `,
      },
    },
  },
  argTypes: {
    errorLabel: { control: 'text', description: 'Unit after a count of one error (since 4.0)', table: { defaultValue: { summary: 'error' } } },
    warningLabel: { control: 'text', description: 'Unit after a count of one warning (since 4.0)', table: { defaultValue: { summary: 'warning' } } },
    lineLabel: { control: 'text', description: 'Unit after a count of one line (since 4.0)', table: { defaultValue: { summary: 'line' } } },
    framed: {
      control: 'boolean',
      description: 'A card of its own: hairline and card corners (since 4.0). Not set, it has no frame in a card, a drawer, a dialog or a popover (see *Components/Card → Parts in a card*)',
      table: { defaultValue: { summary: 'true, false on a card' } },
    },
    liveLabel: { description: 'Status word while the stream runs', table: { defaultValue: { summary: 'Live' } } },
    pausedLabel: { description: 'Status word while the stream is paused', table: { defaultValue: { summary: 'Paused' } } },
    variant: {
      control: 'select',
      options: ['log', 'terminal'],
      description: "Visual variant: `log` (the page's surface) or `terminal` (the code surface).",
      table: { defaultValue: { summary: 'log' } },
    },
    height: { control: 'text', description: 'Height of the scroll container (any CSS length).', table: { defaultValue: { summary: '400px' } } },
    autoScroll: { control: 'boolean', description: 'Follow new lines: scroll to the bottom whenever the visible line count changes — but only while the reader is already at the bottom, so scrolling up to inspect older output is never fought.', table: { defaultValue: { summary: 'true' } } },
    showTimestamps: { control: 'boolean', description: 'Show the timestamp column.', table: { defaultValue: { summary: 'true' } } },
    showLineNumbers: { control: 'boolean', description: 'Show a line-number column.', table: { defaultValue: { summary: 'false' } } },
    ansiColors: { control: 'boolean', description: 'Parse ANSI colour codes in the text.', table: { defaultValue: { summary: 'true' } } },
    clickableLines: { control: 'boolean', description: 'Render lines as interactive rows (`role="button"`, focusable, Enter/Space emit `lineClick`). Set this whenever you bind `(lineClick)` so keyboard users can activate a line too; a plain click emits either way.', table: { defaultValue: { summary: 'false' } } },
  },
};

export default meta;
type Story = StoryObj<LogViewerComponent>;

function generateLogs(count: number): LogLine[] {
  const levels: LogLine['level'][] = ['debug', 'info', 'warn', 'error'];
  const sources = ['api', 'worker', 'scheduler', 'db'];
  const messages = [
    'Request received GET /api/users',
    'Processing batch job #4521',
    'Connection pool exhausted, waiting for release',
    'Failed to parse response: unexpected token',
    'Cache miss for key user:session:abc123',
    'Retrying operation (attempt 2/3)',
    'Health check passed',
    'Rate limit exceeded for client 10.0.0.5',
    'Transaction committed successfully',
    'Memory usage: 847MB / 2048MB (41.3%)',
  ];

  return Array.from({ length: count }, (_, i) => ({
    text: messages[i % messages.length],
    level: levels[i % levels.length],
    timestamp: new Date(Date.now() - (count - i) * 1000),
    source: sources[i % sources.length],
  }));
}

export const Default: Story = {
  args: {
    lines: generateLogs(50),
    variant: 'log',
    height: '400px',
    showTimestamps: true,
    showLineNumbers: false,
  },
};

export const Terminal: Story = {
  args: {
    lines: generateLogs(100),
    variant: 'terminal',
    height: '500px',
    showTimestamps: true,
    showLineNumbers: true,
  },
  parameters: {
    docs: { description: { story: 'Terminal variant with dark theme and line numbers.' } },
  },
};

export const WithAnsiColors: Story = {
  args: {
    lines: [
      { text: '\x1b[32m✓\x1b[0m All tests passed', level: 'info', timestamp: new Date() },
      { text: '\x1b[33m⚠\x1b[0m Deprecation warning: use \x1b[1mnewApi()\x1b[0m instead', level: 'warn', timestamp: new Date() },
      { text: '\x1b[31m✗\x1b[0m \x1b[1mERROR:\x1b[0m Connection refused to \x1b[36mdb:5432\x1b[0m', level: 'error', timestamp: new Date() },
      { text: '\x1b[90m[debug]\x1b[0m Loading config from \x1b[34m/etc/app/config.yml\x1b[0m', level: 'debug', timestamp: new Date() },
      { text: 'Build complete in \x1b[32m2.4s\x1b[0m — \x1b[35m47 modules\x1b[0m', level: 'info', timestamp: new Date() },
    ],
    variant: 'terminal',
    height: '200px',
    ansiColors: true,
  },
  parameters: {
    docs: { description: { story: 'ANSI color code parsing for terminal output.' } },
  },
};

export const ErrorsOnly: Story = {
  args: {
    lines: generateLogs(200),
    variant: 'log',
    height: '300px',
    levelFilter: ['error'],
  },
  parameters: {
    docs: { description: { story: 'Filtered to show only error-level lines.' } },
  },
};

/** Live stream: a new line every 400 ms; scroll up to pause following. */
export const Streaming: Story = {
  render: (args) => ({
    props: {
      ...args,
      stream$: interval(400).pipe(
        map((i): LogLine => ({
          text: `Tick ${i + 1}: ${['heartbeat ok', 'job processed', 'cache refreshed', 'queue drained'][i % 4]}`,
          level: i % 9 === 8 ? 'warn' : 'info',
          timestamp: new Date(),
          source: 'worker',
        })),
      ),
    },
    template: `
      <lc-log-viewer
        [stream$]="stream$"
        [variant]="variant"
        [height]="height"
        [showTimestamps]="showTimestamps"
        [showLineNumbers]="showLineNumbers"
        [autoScroll]="autoScroll"
        [maxLines]="maxLines"
      />
    `,
  }),
  args: {
    variant: 'terminal',
    height: '320px',
    showTimestamps: true,
    showLineNumbers: true,
    autoScroll: true,
    maxLines: 500,
  },
  parameters: {
    docs: { description: { story: 'Streaming mode with Pause/Resume and follow-mode auto-scroll.' } },
  },
};

/** `height="100%"` inside a fixed-height flex parent — the window fills it. */
export const FlexParent: Story = {
  render: (args) => ({
    props: { ...args, lines: generateLogs(500) },
    template: `
      <div style="display: flex; flex-direction: column; height: 60vh; gap: 8px;">
        <p style="margin: 0; font: 13px/1.4 var(--lc-font-sans)">The viewer below uses <code>height="100%"</code> and grows with its flex parent.</p>
        <lc-log-viewer
          style="display: block; flex: 1; min-height: 0;"
          [lines]="lines"
          height="100%"
          [variant]="variant"
          [showLineNumbers]="true"
        />
      </div>
    `,
  }),
  args: { variant: 'log' },
  parameters: {
    docs: { description: { story: 'Percentage / flex heights render a full virtual window (measured, not parsed).' } },
  },
};

export const LargeBuffer: Story = {
  args: {
    lines: generateLogs(5000),
    variant: 'terminal',
    height: '500px',
    showLineNumbers: true,
    maxLines: 5000,
  },
  parameters: {
    docs: { description: { story: '5000 lines with virtualized rendering for smooth scrolling.' } },
  },
};

/** 40 lines with fixed timestamps (2 Nov 2026, 08:00:00 UTC, one per second), so the shot is stable. */
const fixedLogs = (count: number): LogLine[] =>
  generateLogs(count).map((line, i) => ({ ...line, timestamp: new Date(Date.UTC(2026, 10, 2, 8, 0, i)) }));

/** 120 lines (30 per level) with fixed local timestamps (2 Nov 2026, 09:00:00, one per second). */
const hierarchyLogs = (count: number): LogLine[] =>
  generateLogs(count).map((line, i) => ({ ...line, timestamp: new Date(2026, 10, 2, 9, 0, i) }));

/**
 * Since 3.22.4: the log and the terminal variant with line numbers, timestamps
 * and German labels, for the text steps that replaced the opacities and the
 * pill hit areas.
 */
export const TextHierarchy: Story = {
  render: () => ({
    props: { lines: hierarchyLogs(120), variants: ['log', 'terminal'] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        @for (variant of variants; track variant) {
          <lc-log-viewer
            [lines]="lines"
            [variant]="variant"
            height="240px"
            [showTimestamps]="true"
            [showLineNumbers]="true"
            locale="de-DE"
            errorsLabel="Fehler"
            warningsLabel="Warnungen"
            linesLabel="Zeilen"
            searchPlaceholder="Logs durchsuchen…"
            jumpToBottomLabel="Zum Ende springen"
            pauseLabel="Pausieren"
            resumeLabel="Fortsetzen"
            pauseAriaLabel="Stream pausieren"
            resumeAriaLabel="Stream fortsetzen"
            clearLabel="Leeren"
            clearAriaLabel="Log leeren"
            copyLabel="Alle kopieren"
            copyAriaLabel="Alle Zeilen kopieren"
            searchLabel="Suchen (/)"
            searchAriaLabel="Log durchsuchen"
            searchInputLabel="Logs durchsuchen"
            outputAriaLabel="Log-Ausgabe"
          />
        }
      </div>
    `,
  }),
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.22.4 no opacity dims text. Three steps: the message in the primary text, line number, time and source (and the debug message) in `--lc-ink-2`, and on debug lines the meta, the debug level, the line count and the search placeholder in `--lc-ink-3`; the terminal uses `--lc-code-ink-2` and `--lc-code-ink-3`. Every step reaches 4.5:1 on its line, also on the warn and error tints and under hover (debug level was 2.53 in light). The level pills keep their size but get a 40 px tall hit area (WCAG 2.5.8). The German labels wrap the pills to two lines at 360 px. Since 3.25: every built-in string is German here; Tab shows a 2 px `--lc-focus` ring on the tool buttons (at full opacity), a clickable line (inset) and the jump pill ("Zum Ende springen", after scrolling up): 6.30:1 light and 6.87:1 dark on the toolbar, at least 5.28:1 on the line tints; `Highlight` in forced colours.',
      },
    },
  },
};

/**
 * Since 3.22: with an app that registers no icons and sets `unregistered:
 * 'placeholder'`, every glyph lc-log-viewer draws is its own registration —
 * pause/play, trash, clipboard, the magnifier (toolbar and search row) and
 * jump-to-bottom.
 */
export const AppRegistersNoIcons: Story = {
  name: 'App Registers No Icons',
  decorators: [applicationConfig({ providers: [provideLcIcons([], { unregistered: 'placeholder' })] })],
  render: (args) => ({
    props: { ...args, lines: fixedLogs(40), stream$: NEVER },
    template: `
      <lc-log-viewer
        [lines]="lines"
        [stream$]="stream$"
        [variant]="variant"
        [height]="height"
        [showTimestamps]="showTimestamps"
      />
    `,
  }),
  args: { variant: 'log', height: '240px', showTimestamps: true },
  parameters: {
    docs: {
      description: {
        story:
          "`provideLcIcons([], { unregistered: 'placeholder' })`: the app registers nothing. lc-log-viewer registers `ICON_PLAYER_PAUSE`, `ICON_PLAYER_PLAY`, `ICON_TRASH`, `ICON_CLIPBOARD`, `ICON_SEARCH` and `ICON_ARROW_DOWN` itself, so none of them shows the placeholder (before 3.22 every glyph but the trash did). Open the search (magnifier button or `/`) for the second magnifier, scroll up for the jump-to-bottom arrow, and pause for the play glyph.",
      },
    },
  },
};

/** Gray ANSI text on a debug, info, warn and error line, with fixed local timestamps (2 Nov 2026, 09:00:00, one per second). */
const ansiGrayLines: Pick<LogLine, 'text' | 'level'>[] = [
  { text: '\x1b[90m[debug]\x1b[0m cache warm-up', level: 'debug' },
  { text: 'Request served \x1b[90m· 34 ms\x1b[0m', level: 'info' },
  { text: 'Slow query \x1b[90m· 812 ms\x1b[0m', level: 'warn' },
  { text: 'Upstream timeout \x1b[90m· 30 s\x1b[0m', level: 'error' },
  { text: '\x1b[30mblack\x1b[0m \x1b[90mgray\x1b[0m \x1b[37mwhite\x1b[0m \x1b[97mbright white\x1b[0m', level: 'info' },
];
const ansiGrayLogs: LogLine[] = ansiGrayLines.map((line, i) => ({ ...line, timestamp: new Date(2026, 10, 2, 9, 0, i) }));

/**
 * Since 3.23.1: gray ANSI text (`\x1b[90m`) on every line tint, in the log and
 * the terminal variant.
 */
export const AnsiGrayOnEveryLine: Story = {
  name: 'ANSI gray on every line',
  render: () => ({
    props: { lines: ansiGrayLogs, variants: ['log', 'terminal'] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        @for (variant of variants; track variant) {
          <lc-log-viewer
            [lines]="lines"
            [variant]="variant"
            height="160px"
            [showTimestamps]="true"
            [ansiColors]="true"
          />
        }
      </div>
    `,
  }),
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.23.1 gray ANSI text reaches 4.5:1 on every line. In the log the ANSI colours are the inks and tones of the page, in the terminal the code colours of the kit (`--lc-code-*`). A search match is an opaque marker with its own ink (10.08:1), over any ANSI colour.',
      },
    },
  },
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  args: {
    lines: generateLogs(20),
    variant: 'log',
    height: '240px',
    showTimestamps: false,
    showLineNumbers: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          'The error level pill is focused as Tab would focus it (in the story view). The level pills show the kit ring: 2 px `--lc-focus`, 2 px outside (6.30:1 light, 6.87:1 dark on the toolbar), `Highlight` in forced colours; a pressed pill keeps its inset ring. A mouse click shows none (`:focus-visible`). No timestamps, so the shot is stable.',
      },
    },
  },
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.lc-log-viewer__level-pill--error')?.focus({ preventScroll: true });
  },
};

/** Since 4.1: the height of a line from the hook on the host, in `rem`. */
export const LineHeightHook: StoryObj<LogViewerComponent & { '--lc-log-viewer-line-height': string }> = {
  argTypes: {
    '--lc-log-viewer-line-height': {
      control: false,
      description:
        'CSS hook on `lc-log-viewer` or around it: the height of a line. Not set, a line is 22 px high, and with enlarged text as much higher as the text (since 4.1). Give it in `rem`, so that it grows with the text.',
      table: { category: 'CSS hooks', defaultValue: { summary: '22px' } },
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.1 `--lc-log-viewer-line-height` works from the host; until 4.0 the viewer declared it again inside, so a value on the host did nothing. Here `style="--lc-log-viewer-line-height: 2rem"` gives lines of 32 px instead of 22 px. The viewer measures its lines, so the scrollbar, the lines it draws and the jump to the end fit any value, also when the text size changes on the open page.',
      },
    },
  },
  render: () => ({
    props: { lines: hierarchyLogs(40) },
    template: `<lc-log-viewer style="--lc-log-viewer-line-height: 2rem" [lines]="lines" height="320px" />`,
  }),
};

/** 30 lines at fixed times (3 errors, 5 warnings), so the shots are stable. */
const touchTargetLines: LogLine[] = Array.from({ length: 30 }, (_, i): LogLine => ({
  text: [
    'Anfrage empfangen GET /api/belege',
    'Stapelverarbeitung #4521 gestartet',
    'Zwischenspeicher für Sitzung erneuert',
    'Integritätsprüfung bestanden',
    'Transaktion erfolgreich abgeschlossen',
  ][i % 5],
  level: [2, 11, 23].includes(i) ? 'error' : [5, 9, 15, 19, 27].includes(i) ? 'warn' : 'info',
  timestamp: new Date(2026, 10, 3, 9, 15, i * 2),
  source: ['api', 'worker', 'db'][i % 3],
}));

/** The German labels of every built-in text. */
const germanLogLabels = {
  locale: 'de-DE',
  pauseLabel: 'Pausieren',
  resumeLabel: 'Fortsetzen',
  liveLabel: 'Läuft',
  pausedLabel: 'Pausiert',
  pauseAriaLabel: 'Pausieren',
  resumeAriaLabel: 'Fortsetzen',
  clearLabel: 'Leeren',
  clearAriaLabel: 'Leeren',
  copyLabel: 'Alles kopieren',
  copyAriaLabel: 'Alles kopieren',
  searchLabel: 'Suchen (/)',
  searchAriaLabel: 'Protokoll durchsuchen',
  searchInputLabel: 'Protokoll durchsuchen',
  searchPlaceholder: 'Protokoll durchsuchen …',
  errorsLabel: 'Fehler',
  warningsLabel: 'Warnungen',
  linesLabel: 'Zeilen',
  outputAriaLabel: 'Protokollausgabe',
  jumpToBottomLabel: 'Zum Ende springen',
};

/** Since 3.27.1: the level pills' 44 px hit areas, in German. */
export const TouchTargets: Story = {
  name: 'Touch Targets (DE)',
  args: {
    lines: touchTargetLines,
    variant: 'log',
    height: '320px',
    showTimestamps: true,
    showLineNumbers: false,
    ...germanLogLabels,
  },
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Since 3.27.1: every built-in text German. The level pills ("3 Fehler", "5 Warnungen", 22 px high, taller when the label wraps) have a 44 × 44 px hit area each, without paint: half of each 4 px gap, so neighbouring pills touch without overlapping, and at least 44 px wide. The pill looks as before; the 2.5.8 spacing exception of 3.23 is no longer needed. The toolbar is 45 px high (was 41): 8 px padding holds the hit areas. The line count is not a target. Fixed times, so the shot is stable.',
      },
    },
  },
};

/** Since 3.27.1: the scrolling output is a keyboard stop with the kit ring. */
export const OutputRegionFocus: Story = {
  name: 'Output Region Focus',
  args: {
    lines: touchTargetLines,
    variant: 'log',
    height: '240px',
    showTimestamps: true,
    showLineNumbers: false,
  },
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Since 3.27.1: the log output is focused as Tab would focus it (in the story view). It is the viewer\'s one keyboard stop after the toolbar (`tabindex="0"`, `role="log"`, named by `outputAriaLabel`), so the arrow and page keys scroll it (axe `scrollable-region-focusable`); until 3.27 the whole viewer was the stop. It draws the kit ring inset, because the viewer clips: 2 px `--lc-focus` (6.30:1 light, 6.87:1 dark on the surface; the terminal has its own light ring), `Highlight` in forced colours. With `clickableLines` the lines are the stops and the output adds none. `/`, `g` and `G` work from any control inside.',
      },
    },
  },
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.lc-log-viewer__content')?.focus({ preventScroll: true });
  },
};
