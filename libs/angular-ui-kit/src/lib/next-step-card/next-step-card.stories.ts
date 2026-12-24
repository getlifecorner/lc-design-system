import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NextStepCardComponent, type NextStepCardTone } from './next-step-card.component';
import { ButtonComponent } from '../button/button.component';
import { ButtonLinkComponent } from '../button/button-link.component';
import { IconComponent } from '../icon/icon.component';
import { ContainerComponent } from '../container/container.component';
import { InputComponent } from '../input/input.component';

/** The three states of the monthly snapshot in the *Focus After Action* story. */
const SNAPSHOT_STEPS: readonly { tone: NextStepCardTone; icon: string; title: string; message: string; action: string }[] = [
  {
    tone: 'warning',
    icon: 'clock',
    title: 'Projektstand einfrieren',
    message: 'September 2026 · Fassung 1 ist vollständig und kann eingefroren werden.',
    action: 'Einfrieren',
  },
  {
    tone: 'success',
    icon: 'check-circle',
    title: 'Projektstand eingefroren',
    message: 'September 2026 · Fassung 1 ist eingefroren.',
    action: 'Freigeben',
  },
  {
    tone: 'primary',
    icon: 'check-circle',
    title: 'Projektstand freigegeben',
    message: 'September 2026 · Fassung 1 ist freigegeben.',
    action: 'Von vorn',
  },
];

/**
 * Since 3.33: the action replaces the card's state, so the button that had
 * focus is gone; the page moves focus to the new title.
 */
@Component({
  selector: 'lc-next-step-focus-demo',
  standalone: true,
  imports: [NextStepCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de">
      <lc-next-step-card
        titleTag="h2"
        [announce]="true"
        [tone]="current().tone"
        [icon]="current().icon"
        [cardTitle]="current().title"
        [message]="current().message"
        [primaryLabel]="current().action"
        (primaryClick)="next()"
      />
    </div>
  `,
})
class NextStepFocusDemoComponent {
  private readonly card = viewChild.required(NextStepCardComponent);
  private readonly injector = inject(Injector);
  private readonly step = signal(0);
  protected readonly current = computed(() => SNAPSHOT_STEPS[this.step()]);

  protected next(): void {
    this.step.update((s) => (s + 1) % SNAPSHOT_STEPS.length);
    // The used button is gone after this render: focus the new title.
    afterNextRender(() => this.card().focusTitle(), { injector: this.injector });
  }
}

const FOCUS_AFTER_ACTION_SNIPPET = `import { ChangeDetectionStrategy, Component, Injector, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { NextStepCardComponent } from '@lifecorner/angular-ui-kit/next-step-card';

@Component({
  selector: 'app-projektstand-page',
  imports: [NextStepCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <lc-next-step-card
      titleTag="h2"
      [announce]="true"
      [tone]="frozen() ? 'success' : 'warning'"
      [cardTitle]="frozen() ? 'Projektstand eingefroren' : 'Projektstand einfrieren'"
      [primaryLabel]="frozen() ? 'Freigeben' : 'Einfrieren'"
      (primaryClick)="frozen() ? release() : freeze()"
    />
  \`,
})
export class ProjektstandPage {
  private readonly card = viewChild.required(NextStepCardComponent);
  private readonly injector = inject(Injector);
  protected readonly frozen = signal(false);

  protected freeze(): void {
    this.frozen.set(true); // the result replaces the card's state and its button
    afterNextRender(() => this.card().focusTitle(), { injector: this.injector });
  }

  protected release(): void {
    // the next state, then focusTitle() the same way
  }
}`;

const meta: Meta<NextStepCardComponent> = {
  title: 'Feedback/Next Step Card',
  component: NextStepCardComponent,
  decorators: [
    moduleMetadata({
      imports: [ButtonComponent, ButtonLinkComponent, IconComponent, NextStepFocusDemoComponent],
    }),
  ],
  argTypes: {
    tone: { control: 'select', options: ['neutral', 'primary', 'success', 'warning', 'info'] },
    variant: {
      control: 'select',
      options: ['default', 'soft'],
      description:
        'Since 3.3: `default` (surface, border, 4 px rail, 36 px tinted bubble) or `soft` (tinted fill per tone, radius 24 px / 28 px from 1024 px, no rail, border or shadow, a 48 px white bubble with a 1 px ring; 56 px from 1024 px, 60 px from 1440 px; title 20 / 24 / 28 px bold).',
      table: { defaultValue: { summary: 'default' } },
    },
    titleTag: {
      control: 'select',
      options: ['div', 'h2', 'h3'],
      description:
        'Since 3.3: element of the title: `div`, `h2` or `h3`. Use a heading when the page has sections, so heading navigation reaches the most important item. Semantics only, the look stays the same.',
      table: { defaultValue: { summary: 'div' } },
    },
    actionsLayout: {
      control: 'select',
      options: ['inline', 'stacked'],
      description:
        'Since 3.3: `inline` — side by side at the end of the card, below 480 px card width in their own row and stretched. `stacked` — always in their own row, one per line at equal width, 8 px apart.',
      table: { defaultValue: { summary: 'inline' } },
    },
    actionSize: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description:
        'Since 3.3: size of the built-in buttons and link — `sm` 32 px (since 3.2), `md` 36 px, `lg` 44 px; to touch all are at least 44 px.',
      table: { defaultValue: { summary: 'sm' } },
    },
    linkTarget: {
      control: 'select',
      options: ['_blank', '_self'],
      description:
        'Since 3.3: where `linkHref` opens — `_blank` (new tab, `rel="noopener noreferrer"`, the 3.2 behaviour) or `_self`.',
      table: { defaultValue: { summary: '_blank' } },
    },
    actionsStyle: {
      control: 'select',
      options: ['default', 'equal'],
      description:
        'Since 3.16: `default` — filled primary, ghost secondary with a chevron, primary last. `equal` — two answers of the same weight, both `outline` in the primary tone at `actionSize`, primary first, no chevron. Use `actionSize="lg"` (dev warning otherwise). No effect on `[slot=\'actions\']`.',
      table: { defaultValue: { summary: 'default' } },
    },
    layout: {
      control: 'select',
      options: ['default', 'row'],
      description:
        'Since 3.65: arrangement of the soft card. `row`: from a card width of 704 px (44rem) icon, text and actions stand in one row about 80 px high; narrower, the card looks like `default`. Works with `variant="soft"`.',
      table: { defaultValue: { summary: 'default' } },
    },
    primaryLoading: { control: 'boolean' },
    primaryDisabled: { control: 'boolean' },
    secondaryDisabled: {
      control: 'boolean',
      description:
        'Since 3.61: disables the secondary action like `primaryDisabled`: no `secondaryClick`. Requires `secondaryDisabledReason` (dev warning without one).',
      table: { defaultValue: { summary: 'false' } },
    },
    secondaryDisabledReason: {
      control: 'text',
      description: 'Since 3.61: why the secondary action is disabled, reachable on the button like the primary\'s reason (`lc-button` `disabledReason`).',
      table: { defaultValue: { summary: "''" } },
    },
    announce: { control: 'boolean' },
    dismissible: {
      control: 'boolean',
      description: 'Since 4.0: shows the quiet ✕ that emits `dismissed`.',
      table: { defaultValue: { summary: 'false' } },
    },
    dismissLabel: {
      control: 'text',
      description: 'Since 4.0: accessible name of the ✕.',
      table: { defaultValue: { summary: 'Dismiss' } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `
Die eine Status- und Aktionsfläche einer Seite: „Wo steht das Ding, was ist der
eine nächste Schritt?"

**Key Features:**
- Tonale Akzent-Kante (4 px links) + getönte Icon-Bubble — ausschließlich Token-Farben
- Titel, Botschaft (String-Input oder Default-Slot für Markup)
- Primäraktion mit Loading/Disabled (**disabled ⇒ \`primaryDisabledReason\` ist Pflicht**,
  ohne Begründung gibt es eine Dev-Warnung), Ghost-Sekundäraktion mit Chevron,
  oder externer Link (\`linkLabel\`/\`linkHref\`) statt Primärbutton
- \`[slot='blockers']\`: Zeilenliste unter Subtle-Trenner (Punkt-Präfix) — jedes
  projizierte Element mit \`slot="blockers"\` wird eine eigene Zeile
- \`[slot='meta']\`: eine Fußzeile (Icon + Text)
- \`[slot='actions']\`: ersetzt die Button-Inputs vollständig
- \`[slot='body']\` (since 3.3): Inhalt unter der Botschaft ohne deren Textstile — Formularfelder,
  Listen und Beschreibungslisten behalten ihr eigenes Aussehen
- \`role="region"\` mit Titel als Label; \`announce\` meldet Titelwechsel via \`aria-live="polite"\`
- **Schmales Layout (since 3.3):** unter 480 px Kartenbreite (Container Query auf dem Host)
  steht das Icon neben dem Titel, Botschaft, Body, Blocker und Meta nutzen die volle Breite,
  das Innen-Padding sinkt auf \`padding-md\`, und die Aktionen bekommen eine eigene Zeile, jede
  gestreckt. Eine projizierte \`fullWidth\`-Aktion bekommt bei jeder Breite eine eigene Zeile.
- **\`variant="soft"\` (since 3.3):** die getönte Karte des Inhaltslooks; \`actionsLayout="stacked"\`
  für mehrere gleich breite Aktionen; \`titleTag\` für eine Überschrift; \`actionSize\` und
  \`linkTarget\` für die eingebauten Aktionen.
- **\`actionsStyle="equal"\` (since 3.16):** a question with two answers of the same weight:
  both built-in buttons \`outline\` in the primary tone at \`actionSize\` (use \`lg\`), the primary
  first, no chevron. \`primaryClick\`, \`secondaryClick\`, \`primaryLoading\`, \`primaryDisabled\`
  and \`announce\` work as before.
- **\`layout="row"\` (since 3.65):** the soft card as one row, for a page whose content should
  start high up: from 704 px of card width icon (40 px), title (18 px), message (14 px) and
  actions share one row of 80.5 px with \`actionSize="lg"\`. A longer message wraps and the row
  grows. Narrower, and at 200 % text, the card looks as without the input.
- **\`focusTitle()\` (since 3.33):** moves focus to the title (\`tabindex="-1"\`, out of the Tab order),
  e.g. after an action replaced the card's state, so focus doesn't fall back to the page
  (WCAG 2.4.3). Call it after the new state has rendered:
  \`afterNextRender(() => this.card().focusTitle(), { injector })\` with
  \`card = viewChild.required(NextStepCardComponent)\`. See *Focus After Action*.
- Der Host ist ein Size-Container (\`container-type: inline-size\`) und nimmt die volle Breite
  seines Elternelements ein.

**Nutzungsregeln:**
- Genau **eine** Karte pro Seite — sie ist die eine „nächster Schritt"-Fläche.
- Blocker sind Zeilen **in** der Karte (\`[slot='blockers']\`), nie zusätzliche Banner
  über oder unter der Karte.
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<NextStepCardComponent>;

export const Default: Story = {
  args: {
    tone: 'warning',
    icon: 'clock',
    cardTitle: 'Wartet auf Freigabe',
    message: 'Der Entwurf ist vollständig: 8 Abschnitte, alle Prüfungen bestanden.',
    primaryLabel: 'Freigeben',
    secondaryLabel: 'Änderungen anfordern',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-next-step-card
        [tone]="tone" [icon]="icon" [cardTitle]="cardTitle" [message]="message"
        [primaryLabel]="primaryLabel" [secondaryLabel]="secondaryLabel"
        [primaryLoading]="primaryLoading" [primaryDisabled]="primaryDisabled"
        [primaryDisabledReason]="primaryDisabledReason"
      />
    `,
  }),
};

export const AllTones: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <lc-next-step-card tone="neutral" icon="information-circle" cardTitle="Kein Handlungsbedarf" message="Alles läuft — es gibt gerade nichts zu tun." />
        <lc-next-step-card tone="primary" icon="pencil" cardTitle="Entwurf fortsetzen" message="Zwei Abschnitte sind noch offen." primaryLabel="Weiter bearbeiten" />
        <lc-next-step-card tone="success" icon="circle-check" cardTitle="Abgeschlossen" message="Alle Schritte sind erledigt." secondaryLabel="Zusammenfassung ansehen" />
        <lc-next-step-card tone="warning" icon="clock" cardTitle="Wartet auf Freigabe" message="Der Entwurf ist fertig und kann geprüft werden." primaryLabel="Freigeben" secondaryLabel="Änderungen anfordern" />
        <lc-next-step-card tone="info" icon="refresh" cardTitle="Verarbeitung läuft" message="Schritt 2 von 4 — das kann einige Minuten dauern." />
      </div>
    `,
  }),
};

export const WithBlockers: Story = {
  render: () => ({
    template: `
      <lc-next-step-card
        tone="warning" icon="clock" cardTitle="Startet, sobald die Voraussetzungen erfüllt sind"
        message="Zwei Punkte stehen noch aus."
        primaryLabel="Starten" [primaryDisabled]="true"
        primaryDisabledReason="Erst möglich, wenn beide Blocker gelöst sind"
      >
        <span slot="blockers">Abschnitt B wartet auf eine Entscheidung.</span>
        <span slot="blockers">Die Prüfung von Abschnitt C läuft noch.</span>
      </lc-next-step-card>
    `,
  }),
};

export const WithMetaLine: Story = {
  render: () => ({
    template: `
      <lc-next-step-card
        tone="warning" icon="clock" cardTitle="Wartet auf Freigabe"
        message="Der Entwurf ist fertig — jedes Kriterium ist abgedeckt."
        primaryLabel="Freigeben" secondaryLabel="Änderungen anfordern"
      >
        <span slot="meta">
          <lc-icon name="circle-check" size="xs" [decorative]="true" />
          Konsistenzprüfung: keine offenen Befunde
        </span>
      </lc-next-step-card>
    `,
  }),
};

export const ExternalLink: Story = {
  render: () => ({
    template: `
      <div style="max-width: 640px;">
        <lc-next-step-card
          tone="success" icon="circle-check" cardTitle="Sent for review"
          message="The result is ready in the external system."
          linkLabel="Open the request" linkHref="https://example.com/"
          secondaryLabel="Details"
        />
      </div>
    `,
  }),
};

// Since 4.0: a quiet ✕ that the page answers by hiding the card.
export const Dismissible: Story = {
  render: () => ({
    template: `
      <div style="max-width: 640px;">
        <lc-next-step-card
          tone="info" icon="information-circle" cardTitle="Your export is ready"
          message="The file stays available for seven days."
          primaryLabel="Download" [dismissible]="true" dismissLabel="Dismiss"
        />
      </div>
    `,
  }),
};

export const CustomActionsSlot: Story = {
  render: () => ({
    template: `
      <lc-next-step-card
        tone="primary" icon="help-circle" cardTitle="Eine Rückfrage ist offen"
        message="Die Antwort entscheidet, wie es weitergeht."
      >
        <div slot="actions" style="display: flex; gap: 0.5rem;">
          <lc-button variant="outline" size="sm">Option A</lc-button>
          <lc-button variant="outline" size="sm">Option B</lc-button>
        </div>
      </lc-next-step-card>
    `,
  }),
};

export const LoadingPrimary: Story = {
  render: () => ({
    template: `
      <lc-next-step-card
        tone="primary" icon="pencil" cardTitle="Wird gestartet"
        message="Die Aktion läuft bereits."
        primaryLabel="Starten" [primaryLoading]="true"
      />
    `,
  }),
};

// ── 3.3 ────────────────────────────────────────────────────────────────────

/** The soft card: tinted fill per tone, no rail, border or shadow, a white bubble with a ring. */
export const Soft: Story = {
  args: {
    variant: 'soft',
    tone: 'primary',
    icon: 'plus',
    cardTitle: 'Lade jemanden aus deinem Team ein',
    message: 'Eine Person kann den Link 7 Tage lang nutzen.',
    titleTag: 'h2',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-next-step-card
        [variant]="variant" [tone]="tone" [icon]="icon" [cardTitle]="cardTitle"
        [message]="message" [titleTag]="titleTag" [announce]="true"
      >
        <lc-button slot="actions" variant="primary" size="lg" [fullWidth]="true">Einladen</lc-button>
      </lc-next-step-card>
    `,
  }),
};

/** Every tone in the soft variant, with a meta line and an outline action. */
export const SoftTones: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <lc-next-step-card variant="soft" tone="neutral" icon="check" cardTitle="Alles erledigt" />
        <lc-next-step-card variant="soft" tone="primary" icon="clock" cardTitle="Deine Einladung ist unterwegs">
          <span slot="meta">Gültig bis Mo., 19. Okt., 20:30 Uhr</span>
          <lc-button slot="actions" variant="outline" size="lg">Einladung verwalten</lc-button>
        </lc-next-step-card>
        <lc-next-step-card variant="soft" tone="success" icon="check" cardTitle="Kalender ist verbunden" message="Er wird gelesen, aber nicht geändert." />
        <lc-next-step-card variant="soft" tone="warning" icon="home" cardTitle="Du bist schon in einem Projektraum" message="Wenn du beitrittst, verlässt du deinen Projektraum." />
        <lc-next-step-card variant="soft" tone="info" icon="arrow-path" cardTitle="Wird abgeglichen" message="Das dauert meist weniger als eine Minute." />
      </div>
    `,
  }),
};

/**
 * Narrow layout at phone width: icon beside the title, text at full width, the
 * action in its own row and stretched. Same markup, no input.
 */
export const NarrowOnPhone: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 2rem; flex-wrap: wrap; align-items: flex-start;">
        <div style="width: 312px;">
          <lc-next-step-card variant="soft" tone="primary" icon="user" cardTitle="Aylin Demir möchte beitreten">
            <span slot="meta">aylin.demir&#64;example.com · per E-Mail · heute 18:05</span>
            <a lcButton slot="actions" variant="primary" size="lg" href="#">Anfrage prüfen</a>
          </lc-next-step-card>
        </div>
        <div style="width: 312px;">
          <lc-next-step-card tone="warning" icon="clock" cardTitle="Wartet auf Freigabe"
            message="Der Entwurf ist vollständig." primaryLabel="Freigeben" secondaryLabel="Später" actionSize="lg" />
        </div>
      </div>
    `,
  }),
};

/** actionsLayout="stacked": several actions, one per line at equal width, 8 px apart. */
export const StackedActions: Story = {
  render: () => ({
    template: `
      <div style="max-width: 440px;">
        <lc-next-step-card variant="soft" tone="primary" icon="home" cardTitle="Noch kein Projektraum" actionsLayout="stacked">
          <lc-button slot="actions" variant="primary" size="lg">Projektraum einrichten</lc-button>
          <lc-button slot="actions" variant="outline" size="lg">Um eine Einladung bitten</lc-button>
        </lc-next-step-card>
      </div>
    `,
  }),
};

/** [slot='body'] for a form: the field keeps its own text styles. */
export const FormInBody: Story = {
  render: () => ({
    template: `
      <div style="max-width: 440px;">
        <lc-next-step-card variant="soft" tone="primary" icon="home" cardTitle="Wie heißt euer Projektraum?">
          <label slot="body" style="display: flex; flex-direction: column; gap: 0.25rem;">
            Name
            <input type="text" autocomplete="off" style="font: inherit; padding: 0.5rem;" />
          </label>
          <lc-button slot="actions" variant="primary" size="lg" [fullWidth]="true">Speichern</lc-button>
        </lc-next-step-card>
      </div>
    `,
  }),
};

/** Large built-in actions (`actionSize="lg"`) and a link that stays in the tab. */
export const LargeBuiltInActions: Story = {
  render: () => ({
    template: `
      <lc-next-step-card
        tone="primary" icon="light-bulb" cardTitle="Neu: Pflegeverträge"
        message="Pflegeverträge werden aus den Projekten übernommen."
        linkLabel="Mehr erfahren" linkHref="/neu" linkTarget="_self"
        secondaryLabel="Später" actionSize="lg"
      />
    `,
  }),
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';
type LargeTextStory = StoryObj<NextStepCardComponent & { textSize: StoryTextSize }>;

const textSizeArgType = {
  control: 'inline-radio',
  options: ['200%', '100%'],
  description:
    "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
  table: { defaultValue: { summary: "'200%'" } },
} as const;

/** One language block: a soft card for an overview page and a default card with two actions. */
const largeTextCards = (lang = 'en', soft = '', softMessage = '', title = '', message = '', primary = '', secondary = '') => `
  <div lang="${lang}" style="display: flex; flex-direction: column; gap: 16px;">
    <lc-next-step-card variant="soft" tone="neutral" icon="check" titleTag="h2" actionSize="lg"
      cardTitle="${soft}" message="${softMessage}" />
    <lc-next-step-card tone="warning" icon="clock" cardTitle="${title}" message="${message}"
      primaryLabel="${primary}" secondaryLabel="${secondary}" />
  </div>`;

/**
 * Since 3.11: the narrow card at 200 % text. When icon, gap and the title's
 * longest word don't fit on one line, the title moves below the icon instead of
 * breaking inside the word. The root text size is raised in the canvas only
 * (`#storybook-root`), so the docs page keeps 100 %.
 */
export const LargeText: LargeTextStory = {
  name: 'Narrow at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.11: a soft card for an overview page (`variant="soft"`, `titleTag="h2"`, no actions) and a default card with two actions, each as wide as the viewport minus 48 px, with the root text at 200 %. Below 30rem of card width the card is a wrapping row: the title shares the first line with the icon while its longest word fits there, and otherwise moves below the icon and takes the full width, so "Nichts zu tun" never breaks inside "Nichts". Where the title fits, the card looks exactly as before. German, then English. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 16px 24px; display: flex; flex-direction: column; gap: 32px;">
        ${largeTextCards('de', 'Nichts zu tun', 'Für heute ist alles erledigt.', 'Wartet auf Freigabe', 'Der Entwurf ist fertig und kann geprüft werden.', 'Freigeben', 'Änderungen anfordern')}
        ${largeTextCards('en', 'Nothing to do', 'Everything is done for today.', 'Waiting for approval', 'The draft is ready for review.', 'Approve', 'Request changes')}
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

/**
 * Since 3.16: a question with two answers of the same weight, asked
 * once. Both answers are
 * outline buttons in the primary tone at `actionSize="lg"`, the
 * primary first. Below 480 px card width they take their own row and stretch;
 * wider, they sit side by side at the end of the card.
 */
export const EqualAnswers: Story = {
  name: 'Equal Answers',
  args: {
    tone: 'primary',
    icon: 'shield-lock',
    cardTitle: 'Projektbuchungen freigeben?',
    message: 'Andere Mitglieder im Projektraum sehen sie dann in der Übersicht.',
    primaryLabel: 'Ja, freigeben',
    secondaryLabel: 'Nein, nicht freigeben',
    actionsStyle: 'equal',
    actionSize: 'lg',
    actionsLayout: 'inline',
    primaryLoading: false,
    primaryDisabled: false,
    announce: false,
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de">
        <lc-next-step-card
          [tone]="tone" [icon]="icon" [cardTitle]="cardTitle" [message]="message"
          [primaryLabel]="primaryLabel" [secondaryLabel]="secondaryLabel"
          [actionsStyle]="actionsStyle" [actionSize]="actionSize" [actionsLayout]="actionsLayout"
          [primaryLoading]="primaryLoading" [primaryDisabled]="primaryDisabled"
          [primaryDisabledReason]="primaryDisabledReason || ''" [announce]="announce"
        />
      </div>
    `,
  }),
};

/** The soft card with `actionsLayout="stacked"`: one answer per line at equal width, in German and English. */
export const EqualAnswersStacked: Story = {
  name: 'Equal Answers Stacked',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <lc-next-step-card lang="de" variant="soft" tone="primary" icon="shield-lock" titleTag="h2"
          cardTitle="Projektbuchungen freigeben?" message="Andere Mitglieder im Projektraum sehen sie dann in der Übersicht."
          actionsStyle="equal" actionsLayout="stacked" actionSize="lg"
          primaryLabel="Ja, freigeben" secondaryLabel="Nein, nicht freigeben" />
        <lc-next-step-card lang="en" variant="soft" tone="primary" icon="shield-lock" titleTag="h2"
          cardTitle="Share project bookings?" message="Other members of your workspace then see them in the overview."
          actionsStyle="equal" actionsLayout="stacked" actionSize="lg"
          primaryLabel="Yes, share" secondaryLabel="No, don't share" />
      </div>
    `,
  }),
};

/**
 * Since 3.16: the equal answers at 200 % text. The German labels break at
 * spaces only, with no horizontal overflow. The root text size is raised in the
 * canvas only (`#storybook-root`), so the docs page keeps 100 %.
 */
export const EqualAnswersAt200Text: LargeTextStory = {
  name: 'Equal Answers at 200 % Text',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 16px 24px; display: flex; flex-direction: column; gap: 32px;">
        <lc-next-step-card lang="de" tone="primary" icon="shield-lock" cardTitle="Projektbuchungen freigeben?"
          actionsStyle="equal" actionSize="lg" primaryLabel="Ja, freigeben" secondaryLabel="Nein, nicht freigeben" />
        <lc-next-step-card lang="en" tone="primary" icon="shield-lock" cardTitle="Share project bookings?"
          actionsStyle="equal" actionSize="lg" primaryLabel="Yes, share" secondaryLabel="No, don't share" />
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

/**
 * Since 3.33: after „Einfrieren“ the card shows its next state and the used
 * button is gone; `focusTitle()` moves focus to the new title.
 */
export const FocusAfterAction: Story = {
  name: 'Focus After Action',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.33: „Einfrieren“ replaces the card\'s state („Projektstand eingefroren“, „Freigeben“), so the button that had focus disappears. The page then calls `focusTitle()` after the new state has rendered: the title (`h2` here) gets `tabindex="-1"` and focus, so focus doesn\'t fall back to the page (WCAG 2.4.3) and a screen reader reads the new title, which also names the card\'s region. The title stays out of the Tab order. After a keyboard action the title shows the 2 px `--lc-mark` ring (offset 2 px; 6.30:1 light, 6.87:1 dark on the default card), after a click it takes focus without a ring; nothing moves. Without the call the card behaves as before. The story presses „Einfrieren“ with the keyboard on load.',
      },
      source: { code: FOCUS_AFTER_ACTION_SNIPPET, language: 'typescript' },
    },
  },
  render: () => ({
    template: `<lc-next-step-focus-demo />`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const button = await waitFor(() => {
      const b = canvasElement.querySelector<HTMLButtonElement>('lc-next-step-card lc-button button');
      expect(b).not.toBeNull();
      return b as HTMLButtonElement;
    });
    button.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(canvasElement.ownerDocument.activeElement?.textContent?.trim()).toBe('Projektstand eingefroren'));
  },
};

/** One language of an early-access sign-up: a card with a field and its action, in the page container. */
const joinCard = (lang: 'de' | 'en', title: string, message: string, label: string, action: string) => `
  <lc-container lang="${lang}" size="sm">
    <lc-next-step-card variant="default" tone="primary" icon="mail" titleTag="h2" [announce]="false"
      cardTitle="${title}" message="${message}">
      <lc-input slot="body" type="email" size="lg" label="${label}" autocomplete="email" />
      <lc-button slot="actions" size="lg">${action}</lc-button>
    </lc-next-step-card>
  </lc-container>`;

/**
 * Since 3.60.1: a form field in the card on a phone with large text. Below 481
 * px the gutter and the card padding keep their px value, so the field keeps
 * its width.
 */
export const FieldLargeText: StoryObj<NextStepCardComponent & { textSize: StoryTextSize; density: 'compact' | 'cosy' | 'comfortable' }> = {
  name: 'Form Field at 200 % Text (phone)',
  decorators: [moduleMetadata({ imports: [ContainerComponent, InputComponent, ButtonComponent] })],
  args: { textSize: '200%', density: 'comfortable' },
  argTypes: {
    textSize: textSizeArgType,
    density: {
      control: 'inline-radio',
      options: ['compact', 'cosy', 'comfortable'],
      description:
        "`data-density` on the wrapper: gutter and card padding 12 / 16 / 24 px below 481 px, at both text sizes. Story only, not a component input",
      table: { defaultValue: { summary: "'comfortable'" } },
    },
  },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize', 'density'] },
    docs: {
      description: {
        story:
          'Since 3.60.1: an early-access sign-up, an `lc-input` in `[slot=body]` and an `lc-button` in `[slot=actions]` inside `lc-container size="sm"`, at 200 % root text in the `comfortable` density. Below 481 px the gutter and the card padding (24 px each) no longer grow with the text, so the field is 259 px wide at 360 px (was 163) and 219 px at 320 px (was 123). At 100 % (`textSize`) and from 481 px nothing changes. German, then English. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" [attr.data-density]="density" style="background: var(--lc-sheet); padding: 24px 0; display: flex; flex-direction: column; gap: 24px; overflow-wrap: break-word;">
        ${joinCard('de', 'Frühzugang anfragen', 'Wir schreiben dir, sobald ein Platz frei ist.', 'E-Mail-Adresse', 'Eintragen')}
        ${joinCard('en', 'Request early access', 'We will write to you when there is a place.', 'Email address', 'Sign up')}
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

/** Since 3.61: the secondary answer disabled with its reason, inline and stacked. */
export const SecondaryDisabledDe: Story = {
  name: 'Secondary Disabled DE',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.61: `[secondaryDisabled]="true"` with `secondaryDisabledReason`: the secondary button is disabled like the primary with `primaryDisabled`, emits nothing, and its reason is the button\'s tooltip (its `title`, as `lc-button` `disabledReason` and the primary\'s `primaryDisabledReason`); the button is natively disabled, so it takes no focus. Inline (top) and stacked (bottom); without a reason a dev warning names the missing input.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 1rem; max-width: 560px;">
        <lc-next-step-card tone="primary" icon="arrow-up-tray" cardTitle="Lieferscheine importieren"
          message="3 von 5 Lieferscheinen sind fertig gelesen."
          primaryLabel="Import abschließen" secondaryLabel="Fehlende nachreichen"
          [secondaryDisabled]="true" secondaryDisabledReason="Erst wenn alle Uploads fertig sind." />
        <lc-next-step-card tone="primary" icon="arrow-up-tray" cardTitle="Lieferscheine importieren"
          message="3 von 5 Lieferscheinen sind fertig gelesen." actionsLayout="stacked" actionSize="lg"
          primaryLabel="Import abschließen" secondaryLabel="Fehlende nachreichen"
          [secondaryDisabled]="true" secondaryDisabledReason="Erst wenn alle Uploads fertig sind." />
      </div>
    `,
  }),
};

/** Since 3.61: stacked built-in actions, the primary first. */
export const StackedBuiltInActionsDe: Story = {
  name: 'Stacked Built-in Actions DE',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.61: with `actionsLayout="stacked"` the built-in primary (or link) comes first in the DOM, the focus order and the view, the secondary below it, at `actionSize="lg"`. The inline card below is unchanged: the secondary stands before the primary, which ends the row. CSS only, so the order holds in prerendered HTML.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 1rem; max-width: 560px;">
        <lc-next-step-card tone="primary" icon="arrow-up-tray" cardTitle="Lieferscheine hochladen"
          message="Lade die Lieferscheine der letzten zwölf Monate hoch." actionsLayout="stacked" actionSize="lg"
          primaryLabel="Lieferscheine hochladen" secondaryLabel="Später" />
        <lc-next-step-card tone="primary" icon="arrow-up-tray" cardTitle="Lieferscheine hochladen"
          message="Lade die Lieferscheine der letzten zwölf Monate hoch." actionSize="lg"
          primaryLabel="Lieferscheine hochladen" secondaryLabel="Später" />
      </div>
    `,
  }),
};

const rowBoxes = (card: string, widths = [992, 720]) =>
  widths.map((w) => `<div style="max-width: ${w}px;">${card}</div>`).join('\n');

const rowDocs = (story: string) => ({ docs: { description: { story } } });

/** Since 3.65: `layout="row"` at card widths of 992 and 720 px, and below the threshold. */
export const RowLayout: Story = {
  name: 'Row Layout',
  parameters: rowDocs(
    'Since 3.65: `layout="row"` with `variant="soft"` and `actionSize="lg"`. At card widths of 992 and 720 px icon, text and button stand in one row of 80.5 px; the button keeps its natural width at the end. The third card is 560 px wide, below the threshold of 704 px (44rem), and looks like the soft card without the input, as every card does on a phone.',
  ),
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        ${rowBoxes(
          `<lc-next-step-card layout="row" variant="soft" tone="primary" icon="clipboard-document-check" titleTag="h2"
            cardTitle="Check 3 delivery notes" message="They arrived yesterday from two suppliers."
            primaryLabel="Check now" actionSize="lg" />`,
          [992, 720, 560],
        )}
      </div>
    `,
  }),
};

/** Since 3.65: the row in all five tones, German. */
export const RowLayoutTonesDe: Story = {
  name: 'Row Layout Tones De',
  parameters: rowDocs(
    'Since 3.65: the row in the five tones. Fills, bubble and inks are those of the soft card; title and message keep at least 4.5:1 on every fill in both themes.',
  ),
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 1rem; max-width: 992px;">
        ${(
          [
            ['neutral', 'calendar', 'Nichts zu tun', 'Der nächste Termin ist am Montag.', 'Zum Kalender'],
            ['primary', 'arrow-up-tray', 'Lieferscheine hochladen', 'Zwei Lieferscheine fehlen noch.', 'Hochladen'],
            ['success', 'check-circle', 'Monatsbericht fertig', 'Du kannst ihn jetzt freigeben.', 'Freigeben'],
            ['warning', 'exclamation-triangle', 'Freigabe läuft bald ab', 'Noch zwei Tage bis zum Fristende.', 'Jetzt prüfen'],
            ['info', 'information-circle', 'Neue Projektvorlage', 'Sie gilt ab dem nächsten Projekt.', 'Ansehen'],
          ] as const
        )
          .map(
            ([tone, icon, title, message, label]) =>
              `<lc-next-step-card layout="row" variant="soft" tone="${tone}" icon="${icon}" titleTag="h2"
                cardTitle="${title}" message="${message}" primaryLabel="${label}" actionSize="lg" />`,
          )
          .join('\n')}
      </div>
    `,
  }),
};

/** Since 3.65: two answers of the same weight in the row, German labels. */
export const RowLayoutEqualDe: Story = {
  name: 'Row Layout Equal De',
  parameters: rowDocs(
    'Since 3.65: `layout="row"` with `actionsStyle="equal"`. At 992 px the message and both answers fit one row; at 720 px the answers stay side by side at their natural width, and the message wraps beside them. The actions take at most 60 % of the card; wider ones wrap.',
  ),
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 1rem;">
        ${rowBoxes(
          `<lc-next-step-card layout="row" variant="soft" tone="primary" icon="shield-lock" titleTag="h2"
            cardTitle="Projektbuchungen freigeben?" message="Andere Mitglieder im Projektraum sehen sie dann in der Übersicht."
            actionsStyle="equal" actionSize="lg" primaryLabel="Ja, freigeben" secondaryLabel="Nein, nicht freigeben" />`,
          [992, 720, 560],
        )}
      </div>
    `,
  }),
};

/** Since 3.65: a long German message and the slots under it: the row grows. */
export const RowLayoutLongMessageDe: Story = {
  name: 'Row Layout Long Message De',
  parameters: rowDocs(
    'Since 3.65: a message of two lines makes the row higher, and nothing is cut. `[slot=\'body\']`, `[slot=\'blockers\']` and `[slot=\'meta\']` stay under the message, 8 px apart.',
  ),
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 1rem;">
        ${rowBoxes(
          `<lc-next-step-card layout="row" variant="soft" tone="warning" icon="exclamation-triangle" titleTag="h2"
            cardTitle="Freigabe der Schlussrechnung"
            message="Die Schlussrechnung liegt seit zehn Tagen zur Freigabe bereit. Prüfe zuerst die Stundenzettel der letzten beiden Wochen, danach kannst du sie freigeben."
            primaryLabel="Stundenzettel prüfen" actionSize="lg" />`,
        )}
        <div style="max-width: 992px;">
          <lc-next-step-card layout="row" variant="soft" tone="primary" icon="arrow-up-tray" titleTag="h2"
            cardTitle="Lieferscheine importieren" message="3 von 5 Lieferscheinen sind fertig gelesen."
            primaryLabel="Import abschließen" actionSize="lg">
            <div slot="blockers"><span>Zwei Lieferscheine sind nicht lesbar.</span></div>
            <div slot="meta"><span>Zuletzt geprüft: heute, 08:15 Uhr</span></div>
          </lc-next-step-card>
        </div>
      </div>
    `,
  }),
};
