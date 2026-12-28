import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { AlertComponent } from './alert.component';
import { ButtonComponent } from '../button/button.component';
import { BottomNavComponent } from '../bottom-nav/bottom-nav.component';

/** Texts of the blocking question, English and German. */
const QUESTION_TEXTS = {
  en: {
    opener: 'Close window',
    title: 'Unsaved changes',
    message: 'The window has unsaved changes. If you close it now, they are lost.',
    cancel: 'Cancel',
    confirm: 'Close anyway',
    closed: 'Window closed.',
    kept: 'The window stays open.',
  },
  de: {
    opener: 'Fenster schließen',
    title: 'Ungespeicherte Änderungen',
    message: 'Das Fenster hat ungespeicherte Änderungen. Wenn Sie es jetzt schließen, gehen sie verloren.',
    cancel: 'Abbrechen',
    confirm: 'Trotzdem schließen',
    closed: 'Fenster geschlossen.',
    kept: 'Das Fenster bleibt offen.',
  },
};

/**
 * A message that must be answered: the opener shows an `role="alertdialog"` alert, which
 * takes the focus; either answer hides it and the focus returns to the opener.
 */
@Component({
  selector: 'lc-alert-blocking-question-demo',
  standalone: true,
  imports: [AlertComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [attr.lang]="lang()" style="display: flex; flex-direction: column; align-items: flex-start; gap: 16px;">
      <lc-button variant="outline" (click)="ask()">{{ texts().opener }}</lc-button>
      @if (open()) {
        <lc-alert role="alertdialog" tone="warning" [title]="texts().title" [message]="texts().message" actionsLayout="stacked">
          <lc-button slot="action" variant="outline" (click)="answer(false)">{{ texts().cancel }}</lc-button>
          <lc-button slot="action" variant="primary" (click)="answer(true)">{{ texts().confirm }}</lc-button>
        </lc-alert>
      }
      <p role="status" style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">{{ status() }}</p>
    </div>
  `,
})
class AlertBlockingQuestionDemoComponent {
  /** Language of the texts. */
  readonly lang = input<'en' | 'de'>('en');
  protected readonly texts = computed(() => QUESTION_TEXTS[this.lang()]);
  protected readonly open = signal(false);
  protected readonly status = signal('');

  protected ask(): void {
    this.status.set('');
    this.open.set(true);
  }

  protected answer(close: boolean): void {
    this.open.set(false);
    this.status.set(close ? this.texts().closed : this.texts().kept);
  }
}

const meta: Meta<AlertComponent> = {
  title: 'Feedback/Alert',
  component: AlertComponent,
  parameters: {
    docs: {
      description: {
        component: `
The Alert component displays inline notifications and messages.

Use it for a message about one event or result that stays until the reader acts. A message that leaves by itself is \`lc-toast\`.
Use it to inform users about important state changes, errors, warnings, or confirmations.

**Key Features:**
- Five tones: success, warning, danger, info, and neutral for a hint in a text
- Optional title and icon
- Dismissible option with close button; since 3.34: it takes taps on 44 × 44 px, keeps its 28 px box, and its glyph is in the text colour
- Action slot (\`slot="action"\`) for a button right of the body, e.g. retry;
  Since 3.3: \`actionsLayout="stacked"\` puts several actions in their own row below the text
- Since 3.12: a text link as the one way forward (\`<a slot="action" href="…">\`, e.g. an address): a 44 × 44 px target,
  link colour, an underline and a focus ring; inline it sits right of the text and drops below it under 576 px of
  alert width. For a link that looks like a button use \`<a lcButton slot="action">\`
- Since 3.13.1: when the space inside the alert's border is below 16rem (alerts under 258 px at 100 % text,
  514 px at 200 %), the alert switches to a narrow layout: the icon shares the first row with the title,
  message and actions take the full width below, and the padding is one density step smaller. There, long words
  hyphenate with \`hyphens: auto\`, which needs the page's \`lang\` (for example \`<html lang="de">\`). Without a
  \`lang\`, a word wider than the line still breaks, without a hyphen, so no text leaves the alert
- Since 4.1: from 16rem too, a word longer than its line (an address, a German compound) breaks inside the text
  box, there without a hyphen
- Since 3.3: the variant icon is decorative unless \`iconAriaLabel\` names it — no built-in English word
- Accessible: role="alert" for danger / warning, role="status" otherwise; \`visible\` is two-way bindable
        `,
      },
    },
  },
  argTypes: {
    tone: {
      control: 'select',
      options: ['neutral', 'success', 'warning', 'danger', 'info'],
      description: 'What the message means: colour of the icon box and the default icon',
      table: { defaultValue: { summary: "'info'" } },
    },
    title: { control: 'text', description: 'Optional bold title', table: { defaultValue: { summary: 'undefined' } } },
    message: { control: 'text', description: 'Alert message (alternative to ng-content)', table: { defaultValue: { summary: 'undefined' } } },
    dismissible: { control: 'boolean', description: 'Shows a close button', table: { defaultValue: { summary: 'false' } } },
    showIcon: { control: 'boolean', description: 'Whether the icon of the tone stands before the text. With the icon, title and text begin beside it, also in a centred parent (since 4.2)', table: { defaultValue: { summary: 'true' } } },
    iconAriaLabel: {
      control: 'text',
      description:
        'Since 3.3: accessible name of the variant icon (e.g. „Warnung“). Unset = decorative icon (`aria-hidden`); the title and colour carry the tone. The kit sets no default text.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    actionsLayout: {
      control: 'inline-radio',
      options: ['inline', 'stacked'],
      description:
        'Since 3.3: `inline` — one action right of the body (since 3.2); since 3.12: a text link (`<a slot="action">`) takes up to half the row and drops below the text under 576 px of alert width; since 3.35: from 16rem to 30rem inside the border (alerts of 258–481 px at 100 % text, 514–961 px at 200 %) a button action takes its own row below the text, lined up with it, at its natural width. `stacked` — the actions in their own row below the text; below 576 px of alert width one per line at full width, 8 px apart, from 576 px side by side at natural width (a text link keeps its text width).',
      table: { defaultValue: { summary: 'inline' } },
    },
    role: {
      control: 'select',
      options: [undefined, 'alert', 'status', 'alertdialog'],
      description:
        'Since 3.43: `AlertRole`. Unset = `alert` for danger / warning, `status` otherwise. `alertdialog` is a message that must be answered: named by the title, described by the message, no live region, `tabindex="-1"`; focus moves to it when it shows and returns to the element that had it when it hides or is destroyed. Put the answers in `slot="action"`.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    surface: {
      control: 'inline-radio',
      options: ['card', 'solid'],
      description:
        '`AlertSurface`. `card`: the alert in the page, a card with a hairline. `solid`: for an alert that floats over scrolling content, e.g. a bar above the bottom nav: the opaque `--lc-surface` with the floating bar\'s shadow (`--lc-shadow-float`, hook `--lc-alert-shadow`; `none` drops it). A translucent `--lc-alert-bg` is laid over it.',
      table: { defaultValue: { summary: 'card' } },
    },
  },
};

export default meta;
type Story = StoryObj<AlertComponent>;

export const Info: Story = {
  args: { tone: 'info', title: 'New Feature Available', message: 'You can now export your data as CSV. Check the settings page for more options.' },
};

export const Success: Story = {
  args: { tone: 'success', title: 'Payment Successful', message: 'Your subscription has been renewed. Next billing date: May 15, 2026.' },
};

export const Warning: Story = {
  args: { tone: 'warning', title: 'Storage Almost Full', message: 'You have used 90% of your storage quota. Consider upgrading your plan or deleting unused files.' },
};

export const Error: Story = {
  args: { tone: 'danger', title: 'Connection Failed', message: 'Unable to reach the server. Please check your internet connection and try again.' },
};

export const Dismissible: Story = {
  parameters: {
    docs: { description: { story: 'Dismissible alerts show a close button. The `dismissed` event fires when clicked; bind `[(visible)]` to show the alert again later.' } },
  },
  args: { tone: 'info', title: 'Cookie Consent', message: 'We use cookies to improve your experience. By continuing, you agree to our privacy policy.', dismissible: true },
};

export const WithAction: Story = {
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Project a button with `slot="action"` to render it right of the alert body — the standard "error state with retry" pattern. From 16rem to 30rem inside the border (alerts of 258–481 px at 100 % text) the button takes its own row below the text, lined up with it (since 3.35): at 360 px the message keeps the full width of the alert, not a strip beside the button; see *Inline Action, Narrow (since 3.35)*.',
      },
    },
  },
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  render: () => ({
    template: `
      <lc-alert tone="danger" title="Laden fehlgeschlagen" message="Die Vorhaben-Liste konnte nicht geladen werden.">
        <lc-button slot="action" variant="outline" size="sm">Erneut versuchen</lc-button>
      </lc-alert>`,
  }),
};

export const WithoutTitle: Story = {
  parameters: {
    docs: { description: { story: 'Alerts work without a title for simpler messages.' } },
  },
  args: { tone: 'success', message: 'Your changes have been saved.' },
};

export const WithoutIcon: Story = {
  args: { tone: 'info', title: 'Note', message: 'This alert has no icon for a minimal look.', showIcon: false },
};

export const AllVariants: Story = {
  parameters: {
    docs: { description: { story: 'All tones.' } },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <lc-alert tone="info" title="Information">This is a general informational message for the user.</lc-alert>
        <lc-alert tone="success" title="Success">The operation completed successfully.</lc-alert>
        <lc-alert tone="warning" title="Warning">Please review the following items before proceeding.</lc-alert>
        <lc-alert tone="danger" title="Error">Something went wrong. Please try again later.</lc-alert>
        <lc-alert tone="neutral" title="Good to know">Maintenance contracts are taken over from the projects.</lc-alert>
      </div>`,
  }),
};

/** A hint in a text column: no state, an icon of its own with a translated name. */
export const Hint: Story = {
  parameters: {
    docs: {
      description: {
        story: '`tone="neutral"` for a hint that reports no state, here with its own `icon` and a German name for it (`iconAriaLabel`); below without a title.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 12px; max-width: 640px;">
        <lc-alert tone="neutral" icon="light-bulb" iconAriaLabel="Tipp" title="Gut zu wissen">Pflegeverträge werden aus den Projekten übernommen.</lc-alert>
        <lc-alert tone="neutral">Ein einfacher Hinweis ohne Titel.</lc-alert>
      </div>`,
  }),
};

export const FormValidation: Story = {
  parameters: {
    docs: { description: { story: 'Common pattern: showing validation errors above a form.' } },
  },
  render: () => ({
    template: `
      <div style="max-width: 400px; display: flex; flex-direction: column; gap: 16px;">
        <lc-alert tone="danger" title="Please fix the following errors:">
          <ul style="margin: 4px 0 0; padding-left: 16px; font-size: 14px;">
            <li>Email address is required</li>
            <li>Password must be at least 8 characters</li>
          </ul>
        </lc-alert>
        <lc-input label="Email" placeholder="you@example.com" error="Email is required"></lc-input>
        <lc-password-input label="Password" placeholder="••••••••" error="Minimum 8 characters"></lc-password-input>
      </div>`,
  }),
};

/** Since 3.3: two answers below the text — full width on a phone, side by side from 576 px. */
export const StackedActions: Story = {
  parameters: { lang: 'de' },
  name: 'Stacked actions (since 3.3)',
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <div style="max-width: 312px;">
          <lc-alert tone="warning" title="Du hast nur einen Passkey" message="Ohne einen zweiten kommst du nicht mehr in dein Konto, wenn dieses Gerät fehlt." [showIcon]="false" actionsLayout="stacked">
            <lc-button slot="action" variant="outline" size="lg">Zweiten Passkey einrichten</lc-button>
            <lc-button slot="action" variant="ghost" size="lg">Später</lc-button>
          </lc-alert>
        </div>
        <lc-alert tone="warning" title="Du hast nur einen Passkey" message="Ohne einen zweiten kommst du nicht mehr in dein Konto, wenn dieses Gerät fehlt." iconAriaLabel="Warnung" actionsLayout="stacked">
          <lc-button slot="action" variant="outline" size="lg">Zweiten Passkey einrichten</lc-button>
          <lc-button slot="action" variant="ghost" size="lg">Später</lc-button>
        </lc-alert>
      </div>
    `,
  }),
};


const CONTACT_LINK = `<a slot="action" href="mailto:kontakt-formular-adresse@beispiel-firma.example">Schreiben Sie uns direkt an kontakt-formular-adresse@beispiel-firma.example</a>`;
const SHORT_LINK = `<a slot="action" href="mailto:kontakt@beispiel.example">kontakt@beispiel.example</a>`;

/**
 * Since 3.12: a text link as the one way forward, e.g. the address on a 503 /
 * 429 page. It takes taps on at least 44 × 44 px, and since 4.0 the height of
 * that area takes no room; link colour and an underline. From 576 px of alert width it sits right of the
 * text (up to half the row), below that it drops under the text.
 */
export const LinkAction: Story = {
  parameters: { lang: 'de' },
  name: 'Link Action',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <lc-alert tone="info" title="Lieber direkt?" message="Sie können uns auch ohne das Formular erreichen." [dismissible]="true" closeAriaLabel="Hinweis schließen">
          ${CONTACT_LINK}
        </lc-alert>
        <lc-alert tone="success" title="Nachricht gesendet" message="Wir antworten in der Regel innerhalb von zwei Werktagen.">
          ${CONTACT_LINK}
        </lc-alert>
        <lc-alert tone="warning" title="Zu viele Anfragen" message="Bitte versuchen Sie es in einer Stunde noch einmal.">
          ${CONTACT_LINK}
        </lc-alert>
        <lc-alert tone="danger" title="Senden gerade nicht möglich" message="Wir können Ihre Nachricht gerade nicht senden.">
          ${CONTACT_LINK}
        </lc-alert>
      </div>`,
  }),
};

/**
 * Since 3.12: text links in the stacked layout. The 503 alert offers a button
 * and the address side by side from 576 px; the link keeps its text width (a
 * short address stays short) and lines up with the text.
 */
export const LinkActionStacked: Story = {
  parameters: { lang: 'de' },
  name: 'Link Action, Stacked',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <lc-alert tone="info" title="Lieber direkt?" message="Sie können uns auch ohne das Formular erreichen." actionsLayout="stacked">
          ${SHORT_LINK}
        </lc-alert>
        <lc-alert tone="success" title="Nachricht gesendet" message="Wir antworten in der Regel innerhalb von zwei Werktagen." actionsLayout="stacked">
          ${SHORT_LINK}
        </lc-alert>
        <lc-alert tone="warning" title="Zu viele Anfragen" message="Bitte versuchen Sie es in einer Stunde noch einmal." actionsLayout="stacked">
          ${CONTACT_LINK}
        </lc-alert>
        <lc-alert tone="danger" title="Senden gerade nicht möglich" message="Wir können Ihre Nachricht gerade nicht senden." actionsLayout="stacked">
          <lc-button slot="action" variant="outline" size="lg">Erneut senden</lc-button>
          ${CONTACT_LINK}
        </lc-alert>
      </div>`,
  }),
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';
type LargeTextStory = StoryObj<AlertComponent & { textSize: StoryTextSize }>;

const textSizeArgType = {
  control: 'inline-radio',
  options: ['200%', '100%'],
  description:
    "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
  table: { defaultValue: { summary: "'200%'" } },
} as const;

/** Raises the root text in the canvas only (`#storybook-root`), so the docs page keeps 100 %. */
const TEXT_SIZE_STYLE = `<style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`;

/** One 123 px box (the alert in `lc-next-step-card` `[slot='body']` at 320 px and 200 % text). */
const narrowBox = (lang = 'de', title = '', message = '') => `
  <div lang="${lang}" style="width: 123px;">
    <lc-alert tone="danger" title="${title}" message="${message}" />
  </div>`;

/**
 * Since 3.13.1: a 123 px alert at 200 % text, as in a narrow card on a phone. Below 16rem inside the border the alert uses the
 * narrow layout, and long words hyphenate (with `lang`) or break (without)
 * instead of leaving the box.
 */
export const NarrowContainer: LargeTextStory = {
  name: 'Narrow Container at 200 % Text',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    docs: {
      description: {
        story:
          "Since 3.13.1: three 123 px boxes, as the alert sits in `lc-next-step-card` `[slot='body']` at 320 px and 200 % text after a failed sign-up: German (`lang=\"de\"`), English (`lang=\"en\"`) and the German text without a language (`lang=\"\"`). When the space inside the alert's border is below 16rem (alerts under 258 px at 100 % text, 514 px at 200 %), the alert switches to a narrow layout. There, long words hyphenate with `hyphens: auto`, which needs the page's `lang` (for example `<html lang=\"de\">`). Without a `lang`, a word wider than the line still breaks, without a hyphen, so no text leaves the alert. Open it in the canvas at 320 or 360 px.",
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="display: flex; flex-direction: column; gap: 16px;">
        ${narrowBox('de', 'Nicht eingetragen', 'Wir haben nichts gespeichert. Versuch es später noch einmal.')}
        ${narrowBox('en', 'Not registered', 'We kept nothing. Please try again later.')}
        ${narrowBox('', 'Nicht eingetragen', 'Wir haben nichts gespeichert. Versuch es später noch einmal.')}
      </div>
      ${TEXT_SIZE_STYLE}`,
  }),
};

/**
 * Since 3.13.1: the narrow layout on a phone at 200 % text with every optional
 * part — dismiss button, inline button, text link, stacked actions and no
 * title. At 100 % text the same alerts show the wide layout.
 */
export const NarrowLayout: LargeTextStory = {
  name: 'Narrow Layout (phone at 200 % text)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.13.1: at 200 % text a phone alert is below 16rem inside its border, so it uses the narrow layout: the icon shares the first row with the title (the title moves below the icon when its longest word does not fit beside it), the × stays at the end of that row, message and actions take the full width below, starting at the inner edge, and the padding is one density step smaller. DOM and focus order are unchanged. Plain, dismissible, an inline button, a text link, stacked actions and an alert without a title, in German. Switch `textSize` to `100%` to see the unchanged wide layout. Open it in the canvas at 320 or 360 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-alert tone="danger" title="Nicht eingetragen" message="Wir haben nichts gespeichert. Versuch es später noch einmal." />
        <lc-alert tone="info" title="Benachrichtigungseinstellungen gespeichert" message="Sie gelten ab sofort auf allen Geräten." [dismissible]="true" closeAriaLabel="Hinweis schließen" />
        <lc-alert tone="danger" title="Laden fehlgeschlagen" message="Die Vorhaben-Liste konnte nicht geladen werden.">
          <lc-button slot="action" variant="outline" size="sm">Erneut versuchen</lc-button>
        </lc-alert>
        <lc-alert tone="danger" title="Senden gerade nicht möglich" message="Wir können Ihre Nachricht gerade nicht senden.">
          ${CONTACT_LINK}
        </lc-alert>
        <lc-alert tone="warning" title="Du hast nur einen Passkey" message="Ohne einen zweiten kommst du nicht mehr in dein Konto, wenn dieses Gerät fehlt." iconAriaLabel="Warnung" actionsLayout="stacked">
          <lc-button slot="action" variant="outline" size="lg">Zweiten Passkey einrichten</lc-button>
          <lc-button slot="action" variant="ghost" size="lg">Später</lc-button>
        </lc-alert>
        <lc-alert tone="success" message="Ihre Änderungen wurden gespeichert." />
      </div>
      ${TEXT_SIZE_STYLE}`,
  }),
};

/** The first alert of the side column, in a box of the given width (the threshold). */
const thresholdBox = (width = '257px') => `
  <div style="width: ${width};">
    <lc-alert tone="info" title="Export ready" message="Your CSV file is ready to download." />
  </div>`;

/**
 * Since 3.13.1: the narrow layout at 100 % text in a 240 px side column, then
 * the threshold: a 257 px alert (narrow) and a 258 px alert (wide).
 */
export const NarrowColumn: Story = {
  name: 'Narrow Layout in a Side Column (100 % text)',
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.13.1: a 240 px side column at 100 % text — alerts under 258 px use the narrow layout at any text size. Then the threshold: the same alert at 257 px (narrow, 12 px padding) and at 258 px (wide, 16 px padding, as before 3.13.1).',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="en" style="display: flex; flex-direction: column; gap: 16px;">
        <div style="width: 240px; display: flex; flex-direction: column; gap: 16px;">
          <lc-alert tone="info" title="Export ready" message="Your CSV file is ready to download." />
          <lc-alert tone="warning" title="Storage almost full" message="You have used 90% of your quota." [dismissible]="true" />
          <lc-alert tone="danger" title="Connection failed" message="Unable to reach the server.">
            <lc-button slot="action" variant="outline" size="sm">Retry</lc-button>
          </lc-alert>
          <lc-alert tone="success" message="Your changes have been saved." />
        </div>
        ${thresholdBox('257px')}
        ${thresholdBox('258px')}
      </div>`,
  }),
};

/** A note without a title. */
const GONE_NOTE = 'Den gewählten Entwurf gibt es nicht mehr, gezeigt wird September 2026 · Fassung 1.';

/** A dismissible alert with the German close name; `extra` adds attributes, `content` the action slot. */
const closable = (extra = '', content = '') => `
  <lc-alert tone="info" ${extra} [dismissible]="true" closeAriaLabel="Hinweis schließen">${content}</lc-alert>`;

/**
 * Since 3.34: the × of a dismissible alert keeps its 28 px box and look, and
 * takes taps on a 44 × 44 px area centred on it.
 */
export const CloseTarget: Story = {
  name: 'Close Target (since 3.34)',
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'The × of a dismissible alert still paints a 28 × 28 px box (36 × 36 px at 200 % text), but a transparent area centred on it takes taps and clicks on 44 × 44 px. The glyph is in the text colour (`--lc-ink`) instead of the browser\'s button black, so in light and dark it is at least 4.5:1 in both themes at rest. The box, hover fill, focus ring and the height of every alert are unchanged. Where the area meets the action beside the ×, it touches it without covering it; in a compact alert below 16rem it reaches 3 px past the border. With a title and icon, a note without a title, without an icon, beside a button, beside a link, with stacked actions, then a 240 px column with the default density and with `data-density="compact"`.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        ${closable(`title="Monatsstand" message="${GONE_NOTE}"`)}
        ${closable(`message="${GONE_NOTE}"`)}
        ${closable(`title="Monatsstand" message="${GONE_NOTE}" [showIcon]="false"`)}
        ${closable(
          'title="Laden fehlgeschlagen" message="Die Vorhaben-Liste konnte nicht geladen werden."',
          '<lc-button slot="action" variant="outline" size="sm">Erneut versuchen</lc-button>',
        )}
        ${closable('title="Lieber direkt?" message="Sie können uns auch ohne das Formular erreichen."', SHORT_LINK)}
        ${closable(
          'title="Du hast nur einen Passkey" message="Ohne einen zweiten kommst du nicht mehr in dein Konto, wenn dieses Gerät fehlt." actionsLayout="stacked"',
          '<lc-button slot="action" variant="outline" size="lg">Zweiten Passkey einrichten</lc-button><lc-button slot="action" variant="ghost" size="lg">Später</lc-button>',
        )}
        <div style="width: 240px; display: flex; flex-direction: column; gap: 16px;">
          ${closable(`message="${GONE_NOTE}"`)}
          <div data-lc-density="compact">${closable(`message="${GONE_NOTE}"`)}</div>
        </div>
      </div>`,
  }),
};

/** The first alert of *Inline Action, Narrow (since 3.35)*: an error with a small retry button and the ×. */
const RETRY_ALERT = `
  <lc-alert tone="danger" title="Laden fehlgeschlagen" message="Die Vorhaben-Liste konnte nicht geladen werden." [dismissible]="true" closeAriaLabel="Hinweis schließen">
    <lc-button slot="action" variant="outline" size="sm">Erneut versuchen</lc-button>
  </lc-alert>`;

/**
 * Since 3.35: from 16rem to 30rem inside the border an inline button action
 * takes its own row below the text.
 */
export const InlineActionNarrow: Story = {
  name: 'Inline Action, Narrow (since 3.35)',
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.35: from 16rem to 30rem inside the border (alerts of 258–481 px at 100 % text, 514–961 px at 200 %) a button in `slot="action"` takes its own row below the text, lined up with it, 16 px below the message, at its natural width. At 360 px the message stays beside the ×; before 3.35 the button beside it left the message only a narrow strip. Each button size and the English strings, then the first alert in boxes of 481 px (button below) and 482 px (button beside the text, as before). From 1024 px the alerts are wider than 30rem and look as before. A text link keeps its own rule (below the text under 576 px), `actionsLayout="stacked"` and the narrow layout below 16rem keep theirs.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
          ${RETRY_ALERT}
          <lc-alert tone="warning" title="Entwurf nicht gespeichert">
            <lc-button slot="action" variant="outline" size="md">Jetzt speichern</lc-button>
          </lc-alert>
          <lc-alert tone="info" message="Für Oktober 2026 gibt es eine neue Fassung." [dismissible]="true" closeAriaLabel="Hinweis schließen">
            <lc-button slot="action" variant="outline" size="lg">Neue Fassung ansehen</lc-button>
          </lc-alert>
        </div>
        <lc-alert lang="en" tone="danger" title="Connection lost" message="We couldn't reach the server." [dismissible]="true" closeAriaLabel="Dismiss">
          <lc-button slot="action" variant="outline" size="sm">Try again</lc-button>
        </lc-alert>
        <div lang="de" style="width: 481px; max-width: 100%;">${RETRY_ALERT}
        </div>
        <div lang="de" style="width: 482px; max-width: 100%;">${RETRY_ALERT}
        </div>
      </div>`,
  }),
};

/** Opens the question as a click would (focus, then click), so the focus returns to the opener later. */
const askQuestion: Story['play'] = async ({ canvasElement, viewMode }) => {
  if (viewMode !== 'story') return;
  await new Promise((resolve) => setTimeout(resolve, 50));
  const opener = canvasElement.querySelector<HTMLButtonElement>('lc-alert-blocking-question-demo lc-button button');
  opener?.focus();
  opener?.click();
};

const BLOCKING_DOCS =
  'Since 3.43: `role="alertdialog"` makes the alert a message that must be answered. The opener shows it; the alert is named by its title (`aria-labelledby`) and described by its message (`aria-describedby`), it is no live region, and the focus moves to it (`tabindex="-1"`, the 2 px ring), so a screen reader reads the question and Tab reaches the answers. Either answer hides it and the focus returns to the opener; the page announces the outcome in its own `role="status"`. Not modal: no focus trap and no Escape (the answers decide); for a modal question use `lc-modal`, for a question in the flow of a page `lc-choice-prompt`. `actionsLayout="stacked"`: below 576 px of alert width one answer per line at full width. In the story view the opener is clicked on load.';

export const BlockingQuestion: Story = {
  name: 'Blocking Question',
  decorators: [moduleMetadata({ imports: [AlertBlockingQuestionDemoComponent] })],
  parameters: {
    controls: { include: ['role'] },
    docs: { description: { story: BLOCKING_DOCS } },
  },
  render: () => ({ template: `<lc-alert-blocking-question-demo lang="en" />` }),
  play: askQuestion,
};

export const BlockingQuestionDe: Story = {
  name: 'Blocking Question (DE)',
  decorators: [moduleMetadata({ imports: [AlertBlockingQuestionDemoComponent] })],
  parameters: {
    controls: { include: ['role'] },
    docs: {
      description: {
        story: `${BLOCKING_DOCS} German: „Fenster schließen“ → „Ungespeicherte Änderungen“, „Abbrechen“ / „Trotzdem schließen“.`,
      },
    },
  },
  render: () => ({ template: `<lc-alert-blocking-question-demo lang="de" />` }),
  play: askQuestion,
};

/**
 * A fifth meaning through the hooks. The violet is an app's own value per theme;
 * the amber is the kit's token.
 */
const CUSTOM_COLOR_STYLES = `
  <style>
    ::ng-deep .story-alert-recording {
      /* user-supplied colour: an app's own violet (light theme) through the hooks */
      --lc-alert-bg: color-mix(in srgb, #4e3f84 12%, transparent);
      --lc-alert-border: #4e3f84;
      --lc-alert-icon: #4e3f84;
    }
    ::ng-deep :root:not(.light) .story-alert-recording {
      /* user-supplied colour: an app's own violet (dark theme) through the hooks */
      --lc-alert-bg: color-mix(in srgb, #a38fc4 18%, transparent);
      --lc-alert-border: #a38fc4;
      --lc-alert-icon: #a38fc4;
    }
    ::ng-deep .story-alert-medium {
      --lc-alert-bg: color-mix(in srgb, var(--lc-area-4) 16%, transparent);
      --lc-alert-border: var(--lc-area-4);
      --lc-alert-icon: var(--lc-area-4);
    }
  </style>`;

export const CustomColorsDe: Story = {
  name: 'Custom Colors (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`--lc-alert-bg`, `--lc-alert-border`, `--lc-alert-fg` and `--lc-alert-icon`, set on the alert or any ancestor, draw a meaning the four tones lack. Unset, each is the tone\'s value. Since 4.0 `--lc-alert-icon` is the ground of the icon\'s box and `--lc-alert-on-icon` the icon on it. „In Aufnahme“ is an app\'s own violet (light `#4e3f84` with a 12 % tint, dark `#a38fc4` with 18 %); „Mittel“ uses `--lc-area-4` (light `#b07700`, dark `#cb8d18`) with its 16 % tint (`color-mix(in srgb, var(--lc-area-4) 16%, transparent)`). The text stays `--lc-ink`. In forced colours the 1 px border stays. No tone was added: the role and the icon come from the tone you pick.',
      },
    },
  },
  render: () => ({
    template: `${CUSTOM_COLOR_STYLES}
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        <lc-alert class="story-alert-recording" tone="info" icon="player-record" title="In Aufnahme" message="Ihr Vorgang wird gerade aufgenommen. Änderungen anderer erscheinen erst danach."></lc-alert>
        <lc-alert class="story-alert-medium" tone="info" icon="alert-circle" title="Mittel – Wartung geplant" message="Am Samstag zwischen 6 und 8 Uhr ist der Katalog nur lesbar."></lc-alert>
      </div>`,
  }),
};

// ── Since 3.62: surface="solid" ──

/** Five destinations, as in the app-shell stories. */
const floatingNav = (labels: [string, string, string, string, string]) =>
  [
    { id: 'overview', icon: 'home', route: '/' },
    { id: 'projects', icon: 'folder', route: '/projects' },
    { id: 'documents', icon: 'file-text', route: '/documents' },
    { id: 'tasks', icon: 'check-circle', route: '/tasks' },
    { id: 'settings', icon: 'settings', route: '/settings' },
  ].map((item, i) => ({ ...item, label: labels[i], displayOrder: i + 1 }));

const FLOATING_TEXTS = {
  en: {
    h1: 'Delivery note March 2026',
    p: 'The page keeps scrolling under the bar. Every row below is part of the page; the alert above the bottom bar floats over it.',
    title: 'Question in progress',
    message: 'The answer is being written. You can keep reading the page.',
    cancel: 'Cancel',
    close: 'Close',
    nav: floatingNav(['Overview', 'Projects', 'Documents', 'Tasks', 'Settings']),
    rows: ['Substrate', 'Plants', 'Irrigation', 'Lighting', 'Crane', 'Waste', 'Fees', 'Reserve'],
    navLabel: 'Main navigation',
  },
  de: {
    h1: 'Lieferschein März 2026',
    p: 'Die Seite scrollt unter der Leiste weiter. Jede Zeile darunter gehört zur Seite; der Hinweis über der unteren Leiste schwebt darüber.',
    title: 'Frage läuft',
    message: 'Die Antwort wird geschrieben. Sie können die Seite weiter lesen.',
    cancel: 'Abbrechen',
    close: 'Schließen',
    nav: floatingNav(['Übersicht', 'Projekte', 'Dokumente', 'Aufgaben', 'Einstellungen']),
    rows: ['Substrat', 'Pflanzen', 'Bewässerung', 'Beleuchtung', 'Kran', 'Entsorgung', 'Gebühren', 'Rücklage'],
    navLabel: 'Hauptnavigation',
  },
};

const FLOATING_STYLES = `
  <style>
    ::ng-deep .story-float-page { padding: 16px 16px 240px; min-height: 2000px; box-sizing: border-box; }
    ::ng-deep .story-float-page h1 { margin: 0 0 12px; font-size: var(--lc-font-size-2xl); }
    ::ng-deep .story-float-page p { margin: 0 0 16px; max-width: 40rem; }
    ::ng-deep .story-float-figure { height: 220px; margin: 0 0 16px; border-radius: var(--lc-radius-control);
      background: url('/sample/sketch-grasses.svg') center / cover; }
    ::ng-deep .story-float-band { height: 160px; margin: 0 0 16px; border-radius: var(--lc-radius-control); }
    ::ng-deep .story-float-table { width: 100%; border-collapse: collapse; }
    ::ng-deep .story-float-table td { padding: 12px 8px; border-bottom: 1px solid var(--lc-hairline); }
    ::ng-deep .story-float-table td:first-child { overflow-wrap: anywhere; hyphens: auto; }
    ::ng-deep .story-float-table td:last-child { white-space: nowrap; }
    ::ng-deep .story-float-stack { position: fixed; inset-inline: 16px; bottom: calc(16px + env(safe-area-inset-bottom, 0px));
      display: flex; flex-direction: column; gap: 8px; z-index: 10; }
    @media (min-width: 1024px) {
      ::ng-deep .story-float-stack { max-width: 560px; margin-inline: auto; }
    }
  </style>`;

const floatingTemplate = (lang: 'en' | 'de') => `${FLOATING_STYLES}
  <div lang="${lang}" class="story-float-page">
    <h1>{{ t.h1 }}</h1>
    <p>{{ t.p }}</p>
    <div class="story-float-figure" aria-hidden="true"></div>
    <div class="story-float-band lc-band" aria-hidden="true"></div>
    <table class="story-float-table">
      <tbody>
        @for (row of t.rows; track row; let i = $index) {
          <tr><td>{{ row }}</td><td style="text-align: end;">{{ (i + 1) * 123 }},00 €</td></tr>
        }
      </tbody>
    </table>
    <p style="margin-top: 16px;">{{ t.p }}</p>
    <div class="story-float-stack">
      <lc-alert [tone]="tone" [surface]="surface" [title]="t.title" [message]="t.message" [dismissible]="true" [closeAriaLabel]="t.close">
        <lc-button slot="action" variant="outline" size="sm">{{ t.cancel }}</lc-button>
      </lc-alert>
      <lc-bottom-nav variant="floating" [fixed]="false" [ariaLabel]="t.navLabel" [items]="t.nav" activeRoute="/" />
    </div>
  </div>`;

const FLOATING_DOCS =
  'An alert in a bar above the bottom nav floats over a page that scrolls under it. With `surface="solid"` (this story\'s default) it stands on the opaque `--lc-surface` with the floating bar\'s shadow, so the bar reads as one layer with the bottom nav. `tint` is the same card without the shadow. The stack is the app\'s: `position: fixed`, 16 px from the sides and the bottom (plus the safe area), 8 px gap; from 1024 px at most 560 px, centred.';

export const FloatingOverAScrollingPage: Story = {
  decorators: [moduleMetadata({ imports: [ButtonComponent, BottomNavComponent] })],
  args: { surface: 'solid', tone: 'info' },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['surface', 'tone'] },
    docs: { description: { story: FLOATING_DOCS } },
  },
  render: (args) => ({ props: { ...args, t: FLOATING_TEXTS.en }, template: floatingTemplate('en') }),
};

export const FloatingOverAScrollingPageDE: Story = {
  name: 'Floating Over A Scrolling Page DE',
  decorators: [moduleMetadata({ imports: [ButtonComponent, BottomNavComponent] })],
  args: { surface: 'solid', tone: 'info' },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['surface', 'tone'] },
    docs: { description: { story: `${FLOATING_DOCS} German: „Frage läuft“, „Abbrechen“, the nav as in the app-shell stories.` } },
  },
  render: (args) => ({ props: { ...args, t: FLOATING_TEXTS.de }, template: floatingTemplate('de') }),
};

const SOLID_STYLES = `
  <style>
    ::ng-deep .story-solid-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 16px; }
    ::ng-deep .story-solid-grid figure { margin: 0; min-width: 0; }
    ::ng-deep .story-solid-grid figcaption { margin: 0 0 4px; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2); }
    ::ng-deep .story-solid-panel { display: flex; flex-direction: column; gap: 8px; padding: 16px; border-radius: var(--lc-radius-control); }
    ::ng-deep .story-solid-panel--black { background: #000; }
    ::ng-deep .story-solid-panel--white { background: #fff; }
    ::ng-deep .story-solid-panel--stripes {
      background: repeating-linear-gradient(45deg, var(--lc-mark) 0 8px, var(--lc-surface) 8px 16px);
    }
    ::ng-deep .story-solid-hook-translucent {
      --lc-alert-bg: color-mix(in srgb, var(--lc-mark) 14%, transparent);
      --lc-alert-border: var(--lc-mark);
      --lc-alert-icon: var(--lc-on-selected);
    }
    ::ng-deep .story-solid-hook-opaque { --lc-alert-bg: var(--lc-sunken); }
  </style>`;

const SOLID_VARIANTS = `
  <lc-alert tone="info" [surface]="surface" title="Info" message="Nothing of the page shows through." />
  <lc-alert tone="success" [surface]="surface" title="Success" message="Nothing of the page shows through." />
  <lc-alert tone="warning" [surface]="surface" title="Warning" message="Nothing of the page shows through." />
  <lc-alert tone="danger" [surface]="surface" title="Error" message="Nothing of the page shows through." />`;

export const SolidSurface: Story = {
  args: { surface: 'solid' },
  parameters: {
    controls: { include: ['surface'] },
    docs: {
      description: {
        story:
          '`surface="solid"` on a black, a white and a striped page: each alert\'s pixels are the same on all three (`--lc-surface`, shadow `--lc-shadow-float`). The *Stripes, tint* panel shows the default without a shadow. *Hooks*: a translucent `--lc-alert-bg` (the primary at 14 %, with `--lc-alert-border` and `--lc-alert-icon`) is laid over the opaque surface too; an opaque one (`--lc-sunken`) shows as set. In forced colours the box is Canvas with its system-colour border.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `${SOLID_STYLES}
      <div class="story-solid-grid">
        <figure><figcaption>Black</figcaption><div class="story-solid-panel story-solid-panel--black">${SOLID_VARIANTS}</div></figure>
        <figure><figcaption>White</figcaption><div class="story-solid-panel story-solid-panel--white">${SOLID_VARIANTS}</div></figure>
        <figure><figcaption>Stripes</figcaption><div class="story-solid-panel story-solid-panel--stripes">${SOLID_VARIANTS}</div></figure>
        <figure><figcaption>Stripes, tint</figcaption><div class="story-solid-panel story-solid-panel--stripes">
          <lc-alert tone="info" surface="card" title="Info" message="The alert in the page." />
          <lc-alert tone="success" surface="card" title="Success" message="The alert in the page." />
          <lc-alert tone="warning" surface="card" title="Warning" message="The alert in the page." />
          <lc-alert tone="danger" surface="card" title="Error" message="The alert in the page." />
        </div></figure>
        <figure><figcaption>Hooks</figcaption><div class="story-solid-panel story-solid-panel--stripes">
          <lc-alert class="story-solid-hook-translucent" tone="info" [surface]="surface" title="Translucent --lc-alert-bg" message="Laid over the opaque surface." />
          <lc-alert class="story-solid-hook-opaque" tone="info" [surface]="surface" title="Opaque --lc-alert-bg" message="Shows as set." />
        </div></figure>
      </div>`,
  }),
};

/** Since 4.0: a request error with its title, the text of the failure and a ✕ to dismiss it. */
export const RequestError: Story = {
  name: 'Request error',
  parameters: {
    docs: { description: { story: 'A failed request: the danger tone, a title that says what failed, the reason in one sentence and a dismissible ✕.' } },
  },
  args: {
    tone: 'danger',
    title: "Changes couldn't be saved",
    message: 'The server did not respond. Your edits are kept on this page; try again in a moment.',
    dismissible: true,
    closeAriaLabel: 'Dismiss message',
  },
};

/** Since 4.2: with its icon an alert starts its text beside the icon, also in a centred column. */
export const InACentredParentDe: Story = {
  name: 'In a Centred Parent De',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: in a column with `text-align: center` title and text of an alert with an icon begin beside the icon. An alert without one follows the column.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: grid; gap: var(--lc-gap); max-width: 40rem; margin-inline: auto; text-align: center; color: var(--lc-ink);">
        <h2 style="margin: 0; font-size: var(--lc-title);">Anfrage gesendet</h2>
        <lc-alert tone="success" title="Vielen Dank, Aylin Demir" message="Wir melden uns bis Freitag mit einem Termin für die Dachbegrünung am Innenhof Ostkai." />
        <lc-alert tone="neutral" [showIcon]="false" message="Eine Kopie der Anfrage ist in deinem Postfach." />
      </div>`,
  }),
};
