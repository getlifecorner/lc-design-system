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
        [headingLevel]="2"
        [announce]="true"
        [tone]="current().tone"
        [icon]="current().icon"
        [title]="current().title"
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
      [headingLevel]="2"
      [announce]="true"
      [tone]="frozen() ? 'success' : 'warning'"
      [title]="frozen() ? 'Projektstand eingefroren' : 'Projektstand einfrieren'"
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
    tone: { control: 'select', options: ['neutral', 'primary', 'success', 'warning', 'info'], description: 'Tone of the icon tile, and of the card tint on `soft`. Colours come exclusively from the semantic roles of the tone.', table: { defaultValue: { summary: 'neutral' } } },
    variant: {
      control: 'select',
      options: ['default', 'soft'],
      description:
        'Since 3.3: `default` (a white card with a hairline and a filled icon tile in the tone) or `soft` (a tint of the tone, no line around it, a white icon tile).',
      table: { defaultValue: { summary: 'default' } },
    },
    headingLevel: {
      control: 'select',
      options: [undefined, 2, 3, 4, 5, 6],
      description:
        'Renders the title as `h2`–`h6` (since 4.0). Use a heading when the page has sections, so heading navigation reaches the most important item. Semantics only, the look stays the same. Unset, the title is a `div`.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    actionsLayout: {
      control: 'select',
      options: ['inline', 'stacked', 'below'],
      description:
        'Since 3.3: `inline` — side by side at the end of the card, below 480 px card width in their own row, aligned with the text. `stacked` — always in their own row, one per line, each as wide as the line, 8 px apart. `below` (since 4.1) — always under the body, each action at its own width, the primary first. For a card with a form, whose button follows the field it submits. Below 480 px card width only the title stands beside the icon tile; message, body, blockers, meta and actions have the full width.',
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
        'Since 3.16: `default`: a filled primary button after a quiet secondary one. `equal`: two answers of the same weight, both `outline` in the primary tone at `actionSize`, primary first. Use `actionSize="lg"` (dev warning otherwise). No effect on `[slot=\'actions\']`.',
      table: { defaultValue: { summary: 'default' } },
    },
    layout: {
      control: 'select',
      options: ['default', 'row'],
      description:
        'Since 3.65 for the soft card, since 4.0 for both variants. `row`: from a card width of 704 px (44rem), icon, text and actions stand in one row at least 80 px high; narrower, the card looks like `default`. No effect with `actionsLayout="below"`.',
      table: { defaultValue: { summary: 'default' } },
    },
    primaryLoading: { control: 'boolean', description: 'Shows a spinner on the primary action.', table: { defaultValue: { summary: 'false' } } },
    primaryDisabled: { control: 'boolean', description: 'Disables the primary action. A disabled primary REQUIRES `primaryDisabledReason`; disabled without a reason logs a dev warning.', table: { defaultValue: { summary: 'false' } } },
    primaryDisabledReason: {
      control: 'text',
      description:
        "Why the primary action is disabled, as the button's tooltip. With `showDisabledReason` a line under the buttons instead of the tooltip (since 4.1).",
      table: { defaultValue: { summary: "''" } },
    },
    secondaryDisabled: {
      control: 'boolean',
      description:
        'Since 3.61: disables the secondary action like `primaryDisabled`: no `secondaryClick`. Requires `secondaryDisabledReason` (dev warning without one).',
      table: { defaultValue: { summary: 'false' } },
    },
    secondaryDisabledReason: {
      control: 'text',
      description:
        "Since 3.61: why the secondary action is disabled, reachable on the button like the primary's reason (`lc-button` `disabledReason`). With `showDisabledReason` a line under the buttons instead of the tooltip (since 4.1).",
      table: { defaultValue: { summary: "''" } },
    },
    showDisabledReason: {
      control: 'boolean',
      description:
        'Since 4.1: shows `primaryDisabledReason` and `secondaryDisabledReason` as a line under the buttons while the button is disabled, instead of as its tooltip. The line is tied to its button by `aria-describedby` and read once.',
      table: { defaultValue: { summary: 'false' } },
    },
    announce: { control: 'boolean', description: 'Announce title changes to screen readers via `aria-live="polite"` — for cards whose state advances in place.', table: { defaultValue: { summary: 'false' } } },
    dismissible: {
      control: 'boolean',
      description: 'Since 4.0: shows the quiet ✕ that emits `dismissed`.',
      table: { defaultValue: { summary: 'false' } },
    },
    dismissAriaLabel: {
      control: 'text',
      description: 'Since 4.0: accessible name of the ✕.',
      table: { defaultValue: { summary: 'Dismiss' } },
    },
    // The hook, documented here (it is CSS, not an input).
    '--lc-next-step-card-min-height': {
      control: false,
      description:
        "CSS hook on `lc-next-step-card` (since 4.1): smallest height of the card in every layout, so a text that changes its length doesn't move the page. The card still grows with larger text, so with the density `roomy` take the height from there: from 768 px a long text needs more than in `compact`.",
      table: { category: 'CSS hooks', defaultValue: { summary: 'unset; `layout="row"` from 44rem: 5rem' } },
    },
  } as Meta<NextStepCardComponent>['argTypes'],
  parameters: {
    docs: {
      description: {
        component: `
Next-step card: the one place of a page that says where something stands and what comes next.

Use for the status of a page and its one next step; a message that reports one event is \`lc-alert\`, a region with no data yet is \`lc-empty-state\`.

**Key features:**
- A white card with a hairline and an icon tile in the tone; title, message and the actions in one line
- The message as a string, or as markup in the default slot
- A primary action with loading and disabled states (**\`primaryDisabled\` needs \`primaryDisabledReason\`**,
  without one there is a dev warning), a quiet secondary action, or a link (\`linkLabel\`, \`linkHref\`) instead of
  the primary button
- \`[slot='blockers']\`: what still stands in the way, one line per projected element
- \`[slot='meta']\`: one quiet line below the text, with an icon if you like
- \`[slot='actions']\`: replaces the built-in buttons. A button or button link with \`fullWidth\` fills a line of its
  own at every card width, with \`"mobile"\` below 481 px of window width; only in a row (\`layout="row"\` from 704 px)
  it stays as wide as its label. See *Full Width Action*
- \`[slot='actions-note']\` (since 4.1): a line under the buttons that starts where they start, in every layout. For
  a hint that belongs to the action, or for the reason of a projected disabled button. Shows only with actions
- \`[slot='body']\` (since 3.3): content below the message without its text styles, so form fields and lists keep
  their own look. For a form set \`actionsLayout="below"\`, so the button follows the field (since 4.1)
- \`role="region"\` with the title as its name; \`announce\` reports a new title (\`aria-live="polite"\`)
- **Narrow (since 3.3):** below 480 px of card width (a container query on the host) the actions move below the
  text and line up with it. The card follows its own width, not the window's, so it works in a side column and in a
  dialog. It takes the full width of its parent.
- **\`actionsLayout="below"\` (since 4.1):** for a card with a form: the actions stand under the body at every width,
  each at its own width, the primary first. Below 480 px of card width only the title stands beside the icon tile, so
  a field has the full width of the card. See *Actions Below*.
- **\`variant="soft"\` (since 3.3):** the same card on a tint of its tone, without a line around it;
  \`actionsLayout="stacked"\` for several actions of equal width; \`headingLevel\` for a heading; \`actionSize\` and
  \`linkTarget\` for the built-in actions
- **\`actionsStyle="equal"\` (since 3.16):** a question with two answers of the same weight:
  both built-in buttons \`outline\` in the primary tone at \`actionSize\` (use \`lg\`), the primary first.
  \`primaryClick\`, \`secondaryClick\`, \`primaryLoading\`, \`primaryDisabled\` and \`announce\` work as usual.
- **\`layout="row"\` (since 3.65; since 4.0 for both variants):** the card as one row at least 80 px high, for a page whose content should
  start high up, from 704 px of card width. A longer message wraps and the row
  grows. Narrower, and at 200 % text, the card looks as without the input.
- **\`showDisabledReason\` (since 4.1):** the reasons of the built-in buttons as a line under them while they are
  disabled, instead of as a tooltip that touch and keyboard don't reach.
- **\`--lc-next-step-card-min-height\` (since 4.1):** a CSS hook for the smallest height, in every layout. For a card
  whose text changes in place: what stands below it stays where it is.
- **\`dismissible\` (since 4.0):** a quiet × that emits \`dismissed\`; the page hides the card.
- **\`focusTitle()\` (since 3.33):** moves focus to the title (\`tabindex="-1"\`, out of the Tab order),
  e.g. after an action replaced the card's state, so focus doesn't fall back to the page
  (WCAG 2.4.3). Call it after the new state has rendered:
  \`afterNextRender(() => this.card().focusTitle(), { injector })\` with
  \`card = viewChild.required(NextStepCardComponent)\`. See *Focus After Action*.

**Rules of use:**
- One card per page: it is the page's one "next step".
- Blockers are lines **in** the card (\`[slot='blockers']\`), never extra banners above or below it.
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
    title: 'Waiting for approval',
    message: 'The planting plan is complete and Aylin Demir has checked it.',
    primaryLabel: 'Approve',
    secondaryLabel: 'Request changes',
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-next-step-card
        [tone]="tone" [icon]="icon" [title]="title" [message]="message"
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
        <lc-next-step-card tone="neutral" icon="information-circle" title="Nothing to do" message="Every project is on schedule." />
        <lc-next-step-card tone="primary" icon="pencil" title="Continue the proposal" message="Two sections of the Rotkessel terrace proposal are open." primaryLabel="Continue" />
        <lc-next-step-card tone="success" icon="circle-check" title="Talbrück reading garden is finished" message="All tasks are done." secondaryLabel="Open the summary" />
        <lc-next-step-card tone="warning" icon="clock" title="Waiting for approval" message="The planting plan is ready for review." primaryLabel="Approve" secondaryLabel="Request changes" />
        <lc-next-step-card tone="info" icon="refresh" title="Importing delivery notes" message="Step 2 of 4, this can take a few minutes." />
      </div>
    `,
  }),
};

export const WithBlockers: Story = {
  render: () => ({
    template: `
      <lc-next-step-card
        tone="warning" icon="clock" title="Building can start soon"
        message="Two things are missing."
        primaryLabel="Start building" [primaryDisabled]="true"
        primaryDisabledReason="Possible once both points are done"
      >
        <span slot="blockers">The crane is not booked yet.</span>
        <span slot="blockers">The waterproofing has not been signed off.</span>
      </lc-next-step-card>
    `,
  }),
};

export const WithMetaLine: Story = {
  render: () => ({
    template: `
      <lc-next-step-card
        tone="warning" icon="clock" title="Waiting for approval"
        message="The planting plan is ready for review."
        primaryLabel="Approve" secondaryLabel="Request changes"
      >
        <span slot="meta">
          <lc-icon name="circle-check" size="xs" [decorative]="true" />
          The roof load was checked on 3 November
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
          tone="success" icon="circle-check" title="Sent for review"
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
          tone="info" icon="information-circle" title="Your export is ready"
          message="The file stays available for seven days."
          primaryLabel="Download" [dismissible]="true" dismissAriaLabel="Dismiss"
        />
      </div>
    `,
  }),
};

export const CustomActionsSlot: Story = {
  render: () => ({
    template: `
      <lc-next-step-card
        tone="primary" icon="help-circle" title="A question is open"
        message="Which lights should Ben order for the roof garden?"
      >
        <div slot="actions" style="display: flex; gap: 0.5rem;">
          <lc-button variant="outline" size="sm">Path lights</lc-button>
          <lc-button variant="outline" size="sm">Spotlights</lc-button>
        </div>
      </lc-next-step-card>
    `,
  }),
};

export const LoadingPrimary: Story = {
  render: () => ({
    template: `
      <lc-next-step-card
        tone="primary" icon="pencil" title="Sending the invoice"
        message="Kontorhaus Ostkai receives it by email."
        primaryLabel="Send" [primaryLoading]="true"
      />
    `,
  }),
};

// ── 3.3 ────────────────────────────────────────────────────────────────────

/** The soft card: a tint of its tone, no line around it, a white icon tile. */
export const Soft: Story = {
  args: {
    variant: 'soft',
    tone: 'primary',
    icon: 'plus',
    title: 'Invite someone from your team',
    message: 'One person can use the link for 7 days.',
    headingLevel: 2,
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-next-step-card
        [variant]="variant" [tone]="tone" [icon]="icon" [title]="title"
        [message]="message" [headingLevel]="headingLevel" [announce]="true"
      >
        <lc-button slot="actions" variant="primary" size="lg" [fullWidth]="true">Invite</lc-button>
      </lc-next-step-card>
    `,
  }),
};

/** Every tone in the soft variant, with a meta line and an outline action. */
export const SoftTones: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <lc-next-step-card variant="soft" tone="neutral" icon="check" title="Everything is done" />
        <lc-next-step-card variant="soft" tone="primary" icon="clock" title="Your invitation is on its way">
          <span slot="meta">Valid until Tue 24 November, 20:30</span>
          <lc-button slot="actions" variant="outline" size="lg">Manage the invitation</lc-button>
        </lc-next-step-card>
        <lc-next-step-card variant="soft" tone="success" icon="check" title="The calendar is connected" message="The workspace reads it and never changes it." />
        <lc-next-step-card variant="soft" tone="warning" icon="home" title="You are already in a workspace" message="If you join this one, you leave the other." />
        <lc-next-step-card variant="soft" tone="info" icon="arrow-path" title="Reading the calendar" message="This usually takes less than a minute." />
      </div>
    `,
  }),
};

/**
 * Narrow layout at phone width: the text stays beside the icon tile, the action has a line
 * of its own under it, at its own width. Same markup, no input.
 */
export const NarrowOnPhone: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 2rem; flex-wrap: wrap; align-items: flex-start;">
        <div style="width: 312px;">
          <lc-next-step-card variant="soft" tone="primary" icon="user" title="Aylin Demir would like to join">
            <span slot="meta">aylin.demir&#64;example.com · by email · today, 18:05</span>
            <a lcButton slot="actions" variant="primary" size="lg" href="#">Review the request</a>
          </lc-next-step-card>
        </div>
        <div style="width: 312px;">
          <lc-next-step-card tone="warning" icon="clock" title="Waiting for approval"
            message="The planting plan is complete." primaryLabel="Approve" secondaryLabel="Later" actionSize="lg" />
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
        <lc-next-step-card variant="soft" tone="primary" icon="home" title="No workspace yet" actionsLayout="stacked">
          <lc-button slot="actions" variant="primary" size="lg">Set up a workspace</lc-button>
          <lc-button slot="actions" variant="outline" size="lg">Ask for an invitation</lc-button>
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
        <lc-next-step-card variant="soft" tone="primary" icon="home" title="What is your workspace called?">
          <lc-input slot="body" label="Name" autocomplete="off" />
          <lc-button slot="actions" variant="primary" size="lg" [fullWidth]="true">Save</lc-button>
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
        tone="primary" icon="light-bulb" title="New: maintenance contracts"
        message="They are taken over from your projects."
        linkLabel="Read more" linkHref="/news" linkTarget="_self"
        secondaryLabel="Later" actionSize="lg"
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
    <lc-next-step-card variant="soft" tone="neutral" icon="check" [headingLevel]="2" actionSize="lg"
      title="${soft}" message="${softMessage}" />
    <lc-next-step-card tone="warning" icon="clock" title="${title}" message="${message}"
      primaryLabel="${primary}" secondaryLabel="${secondary}" />
  </div>`;

/**
 * Since 3.11: the narrow card at 200 % text. The icon tile keeps its size, and the text
 * stays in the column beside it. The root text size is raised in the canvas only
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
          'Since 3.11: a soft card for an overview page (`variant="soft"`, `[headingLevel]="2"`, no actions) and a default card with two actions, each as wide as the viewport minus 48 px, with the root text at 200 %. The icon tile keeps its size, and since 4.0 the text stays in the column beside it; a word that is too long for the column gets a hyphen in the language of the page. With `actionsLayout="below"` only the title stands beside the tile, see *Actions Below Large Text*. German, then English. Open it in the canvas at 360 or 320 px.',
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
    title: 'Projektbuchungen freigeben?',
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
          [tone]="tone" [icon]="icon" [title]="title" [message]="message"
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
        <lc-next-step-card lang="de" variant="soft" tone="primary" icon="shield-lock" [headingLevel]="2"
          title="Projektbuchungen freigeben?" message="Andere Mitglieder im Projektraum sehen sie dann in der Übersicht."
          actionsStyle="equal" actionsLayout="stacked" actionSize="lg"
          primaryLabel="Ja, freigeben" secondaryLabel="Nein, nicht freigeben" />
        <lc-next-step-card lang="en" variant="soft" tone="primary" icon="shield-lock" [headingLevel]="2"
          title="Share project bookings?" message="Other members of your workspace then see them in the overview."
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
        <lc-next-step-card lang="de" tone="primary" icon="shield-lock" title="Projektbuchungen freigeben?"
          actionsStyle="equal" actionSize="lg" primaryLabel="Ja, freigeben" secondaryLabel="Nein, nicht freigeben" />
        <lc-next-step-card lang="en" tone="primary" icon="shield-lock" title="Share project bookings?"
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

const densityArgType = {
  control: 'inline-radio',
  options: ['compact', 'roomy'],
  description:
    '`data-lc-density` on the wrapper. On a phone the gutter and the card padding are 17 px in both densities (since 4.1), at both text sizes. Story only, not a component input',
  table: { defaultValue: { summary: "'roomy'" } },
} as const;

/** One language of an early-access sign-up: a card with a field and its action, in the page container. */
const joinCard = (lang: 'de' | 'en', title: string, message: string, label: string, action: string) => `
  <lc-container lang="${lang}" size="sm">
    <lc-next-step-card variant="default" tone="primary" icon="mail" [headingLevel]="2" [announce]="false"
      title="${title}" message="${message}">
      <lc-input slot="body" type="email" size="lg" label="${label}" autocomplete="email" />
      <lc-button slot="actions" size="lg">${action}</lc-button>
    </lc-next-step-card>
  </lc-container>`;

/**
 * Since 3.60.1: a form field in the card on a phone with large text. Below 481
 * px the gutter and the card padding keep their px value, so the field keeps
 * its width.
 */
export const FieldLargeText: StoryObj<NextStepCardComponent & { textSize: StoryTextSize; density: 'compact' | 'roomy' }> = {
  name: 'Form Field at 200 % Text (phone)',
  decorators: [moduleMetadata({ imports: [ContainerComponent, InputComponent, ButtonComponent] })],
  args: { textSize: '200%', density: 'roomy' },
  argTypes: {
    textSize: textSizeArgType,
    density: densityArgType,
  },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize', 'density'] },
    docs: {
      description: {
        story:
          'Since 3.60.1: an early-access sign-up, an `lc-input` in `[slot=body]` and an `lc-button` in `[slot=actions]` inside `lc-container size="sm"`, at 200 % root text in the `roomy` density. The gutter and the card padding (17 px each, since 4.1 as in `compact`) keep their size, so the field keeps its width. German, then English. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" [attr.data-lc-density]="density" style="background: var(--lc-sheet); padding: 24px 0; display: flex; flex-direction: column; gap: 24px; overflow-wrap: break-word;">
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
        <lc-next-step-card tone="primary" icon="arrow-up-tray" title="Lieferscheine importieren"
          message="3 von 5 Lieferscheinen sind fertig gelesen."
          primaryLabel="Import abschließen" secondaryLabel="Fehlende nachreichen"
          [secondaryDisabled]="true" secondaryDisabledReason="Erst wenn alle Uploads fertig sind." />
        <lc-next-step-card tone="primary" icon="arrow-up-tray" title="Lieferscheine importieren"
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
        <lc-next-step-card tone="primary" icon="arrow-up-tray" title="Lieferscheine hochladen"
          message="Lade die Lieferscheine der letzten zwölf Monate hoch." actionsLayout="stacked" actionSize="lg"
          primaryLabel="Lieferscheine hochladen" secondaryLabel="Später" />
        <lc-next-step-card tone="primary" icon="arrow-up-tray" title="Lieferscheine hochladen"
          message="Lade die Lieferscheine der letzten zwölf Monate hoch." actionSize="lg"
          primaryLabel="Lieferscheine hochladen" secondaryLabel="Später" />
      </div>
    `,
  }),
};

/** The labels of the *Stacked Cases* stories: short ones, and long ones that take two lines on a phone. */
const STACKED_CASES = {
  en: {
    title: 'Approve the substrate delivery?',
    short: ['Approve', 'Reject'],
    long: ['Approve the substrate delivery for this week', 'Ask the supplier for another delivery date'],
    link: ['Open the plan', 'Later'],
    longLink: ['Open the plan of the roof garden', 'Not now, remind me again next Monday'],
  },
  de: {
    title: 'Substratlieferung freigeben?',
    short: ['Freigeben', 'Ablehnen'],
    long: ['Substratlieferung für diese Woche freigeben', 'Beim Lieferanten einen anderen Termin anfragen'],
    link: ['Plan öffnen', 'Später'],
    longLink: ['Pflanzplan für den Dachgarten öffnen', 'Nicht jetzt, am Montag noch einmal erinnern'],
  },
} as const;

/** Every pair and every single action, once per `actionsStyle`. */
const stackedCases = (lang: keyof typeof STACKED_CASES) => {
  const t = STACKED_CASES[lang];
  const button = (label: string) => `primaryLabel="${label}"`;
  const link = (label: string) => `linkLabel="${label}" linkHref="#plan" linkTarget="_self"`;
  const second = (label: string) => `secondaryLabel="${label}"`;
  const actions = [
    [button(t.short[0]), second(t.short[1])],
    [button(t.long[0]), second(t.long[1])],
    [link(t.link[0]), second(t.link[1])],
    [link(t.longLink[0]), second(t.longLink[1])],
    [button(t.short[0])],
    [link(t.link[0])],
  ];
  const cards = (['default', 'equal'] as const).flatMap((style) =>
    actions.map(
      (inputs) => `
        <lc-next-step-card tone="primary" icon="truck" title="${t.title}"
          actionsLayout="stacked" actionsStyle="${style}" actionSize="lg" ${inputs.join(' ')} />`,
    ),
  );
  return `
      <div lang="${lang}" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 25rem), 1fr)); gap: 1rem; align-items: start;">${cards.join('')}
      </div>`;
};

/** Since 4.1: every built-in action fills the line, whatever its label, its kind and its style. */
export const StackedCases: Story = {
  name: 'Stacked Cases',
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.1: with `actionsLayout="stacked"` the built-in buttons and the link fill the line, so two actions are equally wide however long their labels are. First the six cases with `actionsStyle="default"`, then the same with `equal`: a short pair, a long pair, a link with a second action (short and long), one button alone and one link alone. A long label takes a second line on a phone and is never cut.',
      },
    },
  },
  render: () => ({ template: stackedCases('en') }),
};

/** Since 4.1: the same cases with German labels. */
export const StackedCasesDe: Story = {
  name: 'Stacked Cases DE',
  parameters: {
    docs: {
      description: {
        story: 'Since 4.1: the cases of *Stacked Cases* with German labels.',
      },
    },
  },
  render: () => ({ template: stackedCases('de') }),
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
          `<lc-next-step-card layout="row" variant="soft" tone="primary" icon="clipboard-document-check" [headingLevel]="2"
            title="Check 3 delivery notes" message="They arrived yesterday from two suppliers."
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
              `<lc-next-step-card layout="row" variant="soft" tone="${tone}" icon="${icon}" [headingLevel]="2"
                title="${title}" message="${message}" primaryLabel="${label}" actionSize="lg" />`,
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
          `<lc-next-step-card layout="row" variant="soft" tone="primary" icon="shield-lock" [headingLevel]="2"
            title="Projektbuchungen freigeben?" message="Andere Mitglieder im Projektraum sehen sie dann in der Übersicht."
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
          `<lc-next-step-card layout="row" variant="soft" tone="warning" icon="exclamation-triangle" [headingLevel]="2"
            title="Freigabe der Schlussrechnung"
            message="Die Schlussrechnung liegt seit zehn Tagen zur Freigabe bereit. Prüfe zuerst die Stundenzettel der letzten beiden Wochen, danach kannst du sie freigeben."
            primaryLabel="Stundenzettel prüfen" actionSize="lg" />`,
        )}
        <div style="max-width: 992px;">
          <lc-next-step-card layout="row" variant="soft" tone="primary" icon="arrow-up-tray" [headingLevel]="2"
            title="Lieferscheine importieren" message="3 von 5 Lieferscheinen sind fertig gelesen."
            primaryLabel="Import abschließen" actionSize="lg">
            <div slot="blockers"><span>Zwei Lieferscheine sind nicht lesbar.</span></div>
            <div slot="meta"><span>Zuletzt geprüft: heute, 08:15 Uhr</span></div>
          </lc-next-step-card>
        </div>
      </div>
    `,
  }),
};

/** The title at heading levels 2 to 6: the same look at each level, only the outline differs. */
export const HeadingLevels: Story = {
  name: 'Heading levels (since 4.0)',
  parameters: {
    docs: {
      description: {
        story:
          'Each card titles itself at another level (`[headingLevel]="2"` to `"6"`). The look is the same at every level; only the heading in the outline changes. Unset, the title is a `div`.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: grid; gap: 12px; max-width: 480px;">
        <lc-next-step-card variant="soft" tone="neutral" icon="check" title="Level 2" message="Sections of the page" [headingLevel]="2" />
        <lc-next-step-card variant="soft" tone="neutral" icon="check" title="Level 3" message="Sections of the page" [headingLevel]="3" />
        <lc-next-step-card variant="soft" tone="neutral" icon="check" title="Level 4" message="Sections of the page" [headingLevel]="4" />
        <lc-next-step-card variant="soft" tone="neutral" icon="check" title="Level 5" message="Sections of the page" [headingLevel]="5" />
        <lc-next-step-card variant="soft" tone="neutral" icon="check" title="Level 6" message="Sections of the page" [headingLevel]="6" />
      </div>`,
  }),
};

// ── 4.1 ────────────────────────────────────────────────────────────────────

/** The message of *Min Height De* while the import goes on: one, two and three lines. */
const IMPORT_MESSAGES = [
  '3 von 5 Lieferscheinen sind gelesen.',
  '4 von 5 Lieferscheinen sind gelesen, der letzte braucht noch einen Moment.',
  'Alle 5 Lieferscheine sind gelesen. Zwei passen zu keiner Bestellung, ordne sie zu, bevor du den Import abschließt.',
] as const;

/** Since 4.1: the hook for the smallest height, on a card, on a row and with the actions below, while the message changes its length. */
export const MinHeightDe: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Since 4.1: `--lc-next-step-card-min-height` on the card. „Nächster Stand“ goes through messages of one, two and three lines: all three cards keep their height, so nothing below them moves. Give the hook the height of the longest text you expect in each width, here with a container query: 13rem while the button stands below the text, 8rem beside it, 7rem for the row, and 12rem for the third card, whose button stands below the text in every width. With larger text the card grows past it and nothing is cut. So with the density `roomy` the longest text makes a card higher than these values from 768 px (156.5 px instead of 128 for the first card, 114.5 instead of 112 for the row); there they are 10rem and 7.25rem. Unset, the card is as high as its content, and the row at least 5rem.",
      },
    },
  },
  render: () => ({
    props: { messages: IMPORT_MESSAGES, step: 0 },
    template: `
      <div lang="de" class="import">
        <lc-button variant="outline" size="lg" (clicked)="step = (step + 1) % messages.length">Nächster Stand</lc-button>
        <lc-next-step-card class="import__card" tone="primary" icon="arrow-up-tray" title="Lieferscheine importieren"
          [message]="messages[step]" primaryLabel="Import abschließen" actionSize="lg" />
        <lc-next-step-card class="import__row" layout="row" variant="soft" tone="primary" icon="arrow-up-tray" title="Lieferscheine importieren"
          [message]="messages[step]" primaryLabel="Import abschließen" actionSize="lg" />
        <lc-next-step-card class="import__below" actionsLayout="below" tone="primary" icon="arrow-up-tray" title="Lieferscheine importieren"
          [message]="messages[step]" primaryLabel="Import abschließen" actionSize="lg" />
      </div>
      <style>
        .import { container-type: inline-size; display: flex; flex-direction: column; align-items: flex-start; gap: 1rem; }
        .import__card { max-inline-size: 560px; --lc-next-step-card-min-height: 13rem; }
        .import__row { max-inline-size: 800px; --lc-next-step-card-min-height: 13rem; }
        .import__below { max-inline-size: 560px; --lc-next-step-card-min-height: 13rem; }
        @container (width >= 35rem) {
          .import__card, .import__row { --lc-next-step-card-min-height: 8rem; }
          .import__below { --lc-next-step-card-min-height: 12rem; }
        }
        @container (width >= 44rem) {
          .import__row { --lc-next-step-card-min-height: 7rem; }
        }
      </style>
    `,
  }),
};

/** Since 4.1: why a button is disabled, as a line under the buttons. */
export const DisabledReason: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.1: `[showDisabledReason]="true"` shows the reason of a disabled built-in button as a line under the buttons instead of as its tooltip, which touch and keyboard never reach. The line stands only while the button is disabled ("Match them" switches that here) and is tied to it by `aria-describedby`, so it is read once. Two buttons with the same reason share one line. The second card has buttons of its own in `[slot=actions]`: render the reason in `[slot=actions-note]` under the condition that disables the button (`@if`), and name its `id` in the button\'s `ariaDescribedBy`. Remove it rather than hide it, because a hidden element is still read through `aria-describedby`. The third card is stacked, with a note below the reason.',
      },
    },
  },
  render: () => ({
    props: { open: true },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 560px;">
        <lc-next-step-card tone="primary" icon="arrow-up-tray" title="Import delivery notes"
          [message]="open ? '2 of 5 delivery notes match no order.' : 'All 5 delivery notes are matched.'"
          primaryLabel="Finish the import" [primaryDisabled]="open" primaryDisabledReason="Match 2 delivery notes first." [showDisabledReason]="true"
          secondaryLabel="Match them" (secondaryClick)="open = !open" actionSize="lg" />

        <lc-next-step-card tone="primary" icon="arrow-up-tray" title="Import delivery notes"
          [message]="open ? '2 of 5 delivery notes match no order.' : 'All 5 delivery notes are matched.'">
          <lc-button slot="actions" variant="outline" size="lg" (clicked)="open = !open">Match them</lc-button>
          <lc-button slot="actions" size="lg" [disabled]="open" [ariaDescribedBy]="open ? 'open-notes' : ''">Finish the import</lc-button>
          @if (open) {
            <span slot="actions-note" id="open-notes">Match 2 delivery notes first.</span>
          }
        </lc-next-step-card>

        <lc-next-step-card tone="primary" icon="arrow-up-tray" title="Import delivery notes" actionsLayout="stacked"
          [message]="open ? '2 of 5 delivery notes match no order.' : 'All 5 delivery notes are matched.'"
          primaryLabel="Finish the import" [primaryDisabled]="open" primaryDisabledReason="Match 2 delivery notes first." [showDisabledReason]="true"
          secondaryLabel="Match them" (secondaryClick)="open = !open" actionSize="lg">
          <span slot="actions-note">The approval goes to purchasing.</span>
        </lc-next-step-card>
      </div>
    `,
  }),
};

/** The same cards in German. */
export const DisabledReasonDe: Story = {
  render: () => ({
    props: { open: true },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 1rem; max-width: 560px;">
        <lc-next-step-card tone="primary" icon="arrow-up-tray" title="Lieferscheine importieren"
          [message]="open ? '2 von 5 Lieferscheinen passen zu keiner Bestellung.' : 'Alle 5 Lieferscheine sind zugeordnet.'"
          primaryLabel="Import abschließen" [primaryDisabled]="open" primaryDisabledReason="Ordne zuerst 2 Lieferscheine zu." [showDisabledReason]="true"
          secondaryLabel="Zuordnen" (secondaryClick)="open = !open" actionSize="lg" />

        <lc-next-step-card tone="primary" icon="arrow-up-tray" title="Lieferscheine importieren"
          [message]="open ? '2 von 5 Lieferscheinen passen zu keiner Bestellung.' : 'Alle 5 Lieferscheine sind zugeordnet.'">
          <lc-button slot="actions" variant="outline" size="lg" (clicked)="open = !open">Zuordnen</lc-button>
          <lc-button slot="actions" size="lg" [disabled]="open" [ariaDescribedBy]="open ? 'open-notes-de' : ''">Import abschließen</lc-button>
          @if (open) {
            <span slot="actions-note" id="open-notes-de">Ordne zuerst 2 Lieferscheine zu.</span>
          }
        </lc-next-step-card>

        <lc-next-step-card tone="primary" icon="arrow-up-tray" title="Lieferscheine importieren" actionsLayout="stacked"
          [message]="open ? '2 von 5 Lieferscheinen passen zu keiner Bestellung.' : 'Alle 5 Lieferscheine sind zugeordnet.'"
          primaryLabel="Import abschließen" [primaryDisabled]="open" primaryDisabledReason="Ordne zuerst 2 Lieferscheine zu." [showDisabledReason]="true"
          secondaryLabel="Zuordnen" (secondaryClick)="open = !open" actionSize="lg">
          <span slot="actions-note">Die Freigabe geht an den Einkauf.</span>
        </lc-next-step-card>
      </div>
    `,
  }),
};

/** Since 4.1: a hint that belongs to the action, under the buttons of a row and of a card. */
export const ActionsNote: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.1: `[slot=actions-note]` is a line under the buttons, for what belongs to the action rather than to the message. It starts where the buttons start, 8 px below them: in the row, in the card, and below the text of a narrow card. A line longer than the buttons wraps at 16rem. Without actions it is not shown. The last two cards stand in a right-to-left block.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <lc-next-step-card layout="row" variant="soft" tone="warning" icon="clock" title="Order the substrate" style="max-inline-size: 992px;"
          message="Jonas Weber has checked the quantity for the Halmgrund green roof."
          primaryLabel="Approve" secondaryLabel="Change it" actionSize="lg">
          <span slot="actions-note">The approval goes to purchasing.</span>
        </lc-next-step-card>
        <lc-next-step-card tone="warning" icon="clock" title="Order the substrate" style="max-inline-size: 560px;"
          message="Jonas Weber has checked the quantity for the Halmgrund green roof."
          primaryLabel="Approve" secondaryLabel="Change it" actionSize="lg">
          <span slot="actions-note">The approval goes to purchasing.</span>
        </lc-next-step-card>
        <div dir="rtl" style="display: flex; flex-direction: column; gap: 1rem;">
          <lc-next-step-card layout="row" variant="soft" tone="warning" icon="clock" title="Order the substrate" style="max-inline-size: 992px;"
            message="Jonas Weber has checked the quantity for the Halmgrund green roof."
            primaryLabel="Approve" secondaryLabel="Change it" actionSize="lg">
            <span slot="actions-note">The approval goes to purchasing.</span>
          </lc-next-step-card>
          <lc-next-step-card tone="warning" icon="clock" title="Order the substrate" style="max-inline-size: 560px;"
            message="Jonas Weber has checked the quantity for the Halmgrund green roof."
            primaryLabel="Approve" secondaryLabel="Change it" actionSize="lg">
            <span slot="actions-note">The approval goes to purchasing.</span>
          </lc-next-step-card>
        </div>
      </div>
    `,
  }),
};

/** The note in German. */
export const ActionsNoteDe: Story = {
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 1rem;">
        <lc-next-step-card layout="row" variant="soft" tone="warning" icon="clock" title="Substrat bestellen" style="max-inline-size: 992px;"
          message="Jonas Weber hat die Menge für das Gründach Halmgrund geprüft."
          primaryLabel="Freigeben" secondaryLabel="Ändern" actionSize="lg">
          <span slot="actions-note">Die Freigabe geht an den Einkauf.</span>
        </lc-next-step-card>
        <lc-next-step-card tone="warning" icon="clock" title="Substrat bestellen" style="max-inline-size: 560px;"
          message="Jonas Weber hat die Menge für das Gründach Halmgrund geprüft."
          primaryLabel="Freigeben" secondaryLabel="Ändern" actionSize="lg">
          <span slot="actions-note">Die Freigabe geht an den Einkauf.</span>
        </lc-next-step-card>
      </div>
    `,
  }),
};

/** Since 4.1: a card with a form. The button stands under the field it submits, at every card width. */
export const ActionsBelow: Story = {
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 4.1: `actionsLayout="below"` for a card with a form in `[slot=body]`. The button stands under the field it submits, at its own width, and the text column takes the room the button had beside it. Below 480 px card width only the title stands beside the icon tile; message, field and button have the full width of the card, so on a 360 px phone the field is 290 px wide instead of 240 px. With two buttons the primary comes first. The other two values are for cards without a form.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="padding-block: 24px;">
        <lc-container lang="en" size="sm">
          <lc-next-step-card tone="primary" icon="calendar" [headingLevel]="2" title="Ask for a site visit"
            message="We will call you and find a date." actionsLayout="below">
            <lc-stack slot="body" gap="sm">
              <lc-input type="tel" size="lg" label="Phone number" autocomplete="tel" />
              <p style="margin: 0; font-size: var(--lc-text-sm); line-height: var(--lc-line-height-normal); color: var(--lc-ink-2);">
                By sending this you agree that we call you about your request.
              </p>
            </lc-stack>
            <lc-button slot="actions" size="lg">Send request</lc-button>
          </lc-next-step-card>
        </lc-container>
      </div>
    `,
  }),
};

/** The same card in German. */
export const ActionsBelowDe: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `
      <div style="padding-block: 24px;">
        <lc-container lang="de" size="sm">
          <lc-next-step-card tone="primary" icon="calendar" [headingLevel]="2" title="Besichtigung anfragen"
            message="Wir rufen dich an und finden einen Termin." actionsLayout="below">
            <lc-stack slot="body" gap="sm">
              <lc-input type="tel" size="lg" label="Telefonnummer" autocomplete="tel" />
              <p style="margin: 0; font-size: var(--lc-text-sm); line-height: var(--lc-line-height-normal); color: var(--lc-ink-2);">
                Mit dem Absenden willigst du ein, dass wir dich zu deiner Anfrage anrufen.
              </p>
            </lc-stack>
            <lc-button slot="actions" size="lg">Anfrage senden</lc-button>
          </lc-next-step-card>
        </lc-container>
      </div>
    `,
  }),
};

/** Since 4.1: the form card on a phone with large text, and a title whose word has no room beside the tile. */
export const ActionsBelowLargeText: StoryObj<NextStepCardComponent & { textSize: StoryTextSize; density: 'compact' | 'roomy' }> = {
  args: { textSize: '200%', density: 'roomy' },
  argTypes: { textSize: textSizeArgType, density: densityArgType },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize', 'density'] },
    docs: {
      description: {
        story:
          'Since 4.1: the card of *Actions Below* at 200 % root text in the `roomy` density, German and English. The title stays beside the icon tile while its longest word fits there. The third card shows the other case: its language has no hyphenation (`lang="zxx"`), so a title of one long word moves under the tile as a whole; where the line under the tile is too short as well, it breaks. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" [attr.data-lc-density]="density" style="background: var(--lc-sheet); padding: 24px 0; display: flex; flex-direction: column; gap: 24px;">
        <lc-container lang="de" size="sm">
          <lc-next-step-card tone="primary" icon="calendar" [headingLevel]="2" title="Besichtigung anfragen"
            message="Wir rufen dich an und finden einen Termin." actionsLayout="below">
            <lc-stack slot="body" gap="sm">
              <lc-input type="tel" size="lg" label="Telefonnummer" autocomplete="tel" />
              <p style="margin: 0; font-size: var(--lc-text-sm); line-height: var(--lc-line-height-normal); color: var(--lc-ink-2);">
                Mit dem Absenden willigst du ein, dass wir dich zu deiner Anfrage anrufen.
              </p>
            </lc-stack>
            <lc-button slot="actions" size="lg">Anfrage senden</lc-button>
          </lc-next-step-card>
        </lc-container>
        <lc-container lang="en" size="sm">
          <lc-next-step-card tone="primary" icon="calendar" [headingLevel]="2" title="Ask for a site visit"
            message="We will call you and find a date." actionsLayout="below">
            <lc-stack slot="body" gap="sm">
              <lc-input type="tel" size="lg" label="Phone number" autocomplete="tel" />
              <p style="margin: 0; font-size: var(--lc-text-sm); line-height: var(--lc-line-height-normal); color: var(--lc-ink-2);">
                By sending this you agree that we call you about your request.
              </p>
            </lc-stack>
            <lc-button slot="actions" size="lg">Send request</lc-button>
          </lc-next-step-card>
        </lc-container>
        <lc-container lang="zxx" size="sm">
          <lc-next-step-card tone="primary" icon="calendar" [headingLevel]="2" title="Dachbegrünungsgenehmigungsverfahren"
            message="Wir rufen dich an und finden einen Termin." actionsLayout="below">
            <lc-stack slot="body" gap="sm">
              <lc-input type="tel" size="lg" label="Telefonnummer" autocomplete="tel" />
              <p style="margin: 0; font-size: var(--lc-text-sm); line-height: var(--lc-line-height-normal); color: var(--lc-ink-2);">
                Mit dem Absenden willigst du ein, dass wir dich zu deiner Anfrage anrufen.
              </p>
            </lc-stack>
            <lc-button slot="actions" size="lg">Anfrage senden</lc-button>
          </lc-next-step-card>
        </lc-container>
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

/** Since 4.1: `below` with the other inputs of the card. */
export const ActionsBelowCases: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.1: what `actionsLayout="below"` does together with the other inputs. With `layout="row"` it wins at every width, because one row would put the buttons beside the field again; the second card is the same from right to left. In the soft card a button of the page fills the line on a phone (`fullWidth="mobile"`) and has its own width on wider windows. With `dismissible` the × keeps the top corner and the title ends before it; the link stands where the primary stands. With `actionsStyle="equal"` both answers stand side by side, and the reason and the note are lines under them.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-inline-size: 800px;">
        <lc-next-step-card tone="primary" icon="calendar" title="Ask for a site visit" message="We will call you and find a date."
          layout="row" actionsLayout="below" primaryLabel="Send request" secondaryLabel="Write to us" actionSize="lg">
          <lc-input slot="body" type="tel" size="lg" label="Phone number" autocomplete="tel" />
        </lc-next-step-card>

        <div dir="rtl">
          <lc-next-step-card tone="primary" icon="calendar" title="Ask for a site visit" message="We will call you and find a date."
            layout="row" actionsLayout="below" primaryLabel="Send request" secondaryLabel="Write to us" actionSize="lg">
            <lc-input slot="body" type="tel" size="lg" label="Phone number" autocomplete="tel" />
          </lc-next-step-card>
        </div>

        <lc-next-step-card variant="soft" tone="primary" icon="home" title="What is your workspace called?" actionsLayout="below">
          <lc-input slot="body" size="lg" label="Name" autocomplete="off" />
          <lc-button slot="actions" size="lg" fullWidth="mobile">Save</lc-button>
        </lc-next-step-card>

        <lc-next-step-card tone="info" icon="light-bulb" title="New: maintenance contracts" message="They are taken over from your projects."
          [dismissible]="true" actionsLayout="below" linkLabel="Read more" linkHref="#" linkTarget="_self" secondaryLabel="Later" actionSize="lg" />

        <lc-next-step-card tone="warning" icon="clock" title="Can the customer read the site diary?" message="Choose the project first."
          actionsLayout="below" actionsStyle="equal" actionSize="lg" primaryLabel="Yes, share it" secondaryLabel="No, keep it"
          [primaryDisabled]="true" primaryDisabledReason="Enter the name of the project." [showDisabledReason]="true">
          <lc-input slot="body" size="lg" label="Project" autocomplete="off" />
          <span slot="actions-note">You can change this in the settings of the project.</span>
        </lc-next-step-card>
      </div>
    `,
  }),
};

/** A projected button with `fullWidth`: a line of its own in the card, filled from edge to edge. */
export const FullWidthAction: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A button or button link in `[slot=actions]` with `fullWidth` has a line of its own under the text and fills it, at every card width (again since 4.1; in 4.0 it was as wide as its label). A second action without `fullWidth` keeps the width of its label and stands at the start of the text, on the line after the button, or before it if it comes first in the markup (second and last card). Two buttons with `fullWidth` stand one below the other, here in a wrapper (third card). For two buttons side by side leave `fullWidth` out; for equal widths one below the other set `actionsLayout="stacked"`. A long label wraps in the button.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <lc-next-step-card tone="primary" icon="clipboard-document-check" title="Approve the planting plan"
          message="Aylin Demir has sent it for the Morgenbucht roof garden.">
          <lc-button slot="actions" size="lg" [fullWidth]="true">Approve</lc-button>
        </lc-next-step-card>

        <lc-next-step-card variant="soft" tone="primary" icon="clipboard-document-check" title="Approve the planting plan"
          message="Aylin Demir has sent it for the Morgenbucht roof garden.">
          <lc-button slot="actions" size="lg" [fullWidth]="true">Approve</lc-button>
          <lc-button slot="actions" variant="outline" size="lg">Ask a question</lc-button>
        </lc-next-step-card>

        <lc-next-step-card tone="primary" icon="clipboard-document-check" title="Approve the planting plan"
          message="Aylin Demir has sent it for the Morgenbucht roof garden.">
          <div slot="actions" style="display: flex; flex-direction: column; gap: var(--lc-gap-sm);">
            <lc-button size="lg" [fullWidth]="true">Approve</lc-button>
            <lc-button variant="outline" size="lg" [fullWidth]="true">Ask a question</lc-button>
          </div>
        </lc-next-step-card>

        <lc-next-step-card tone="primary" icon="clipboard-document-check" title="Approve the planting plan"
          message="Aylin Demir has sent it for the Morgenbucht roof garden." [dismissible]="true">
          <a lcButton slot="actions" size="lg" [fullWidth]="true" href="#">Open the plan</a>
          <span slot="actions-note">You can change it until Friday.</span>
        </lc-next-step-card>

        <lc-next-step-card lang="de" tone="primary" icon="clipboard-document-check" title="Pflege für den Dachgarten"
          message="Der Vertrag für das nächste Jahr liegt bereit.">
          <lc-button slot="actions" size="lg" [fullWidth]="true">Dachgartenpflegedienstleistungsvereinbarung ansehen</lc-button>
        </lc-next-step-card>

        <div dir="rtl">
          <lc-next-step-card variant="soft" tone="primary" icon="clipboard-document-check" title="Approve the planting plan"
            message="Aylin Demir has sent it for the Morgenbucht roof garden.">
            <lc-button slot="actions" size="lg" [fullWidth]="true">Approve</lc-button>
            <lc-button slot="actions" variant="outline" size="lg">Ask a question</lc-button>
          </lc-next-step-card>
        </div>
      </div>
    `,
  }),
};

/** `fullWidth="mobile"`: the button fills a line on a phone and stands beside the text on wider windows. */
export const FullWidthOnMobile: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'With `fullWidth="mobile"` the button fills a line of its own up to 480 px of window width. From 481 px it is as wide as its label and stands beside the text where the card has room. The switch follows the window, as in the button itself, not the card. Open it in the canvas at 360 px.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <lc-next-step-card tone="primary" icon="clipboard-document-check" title="Approve the planting plan"
          message="Aylin Demir has sent it for the Morgenbucht roof garden.">
          <lc-button slot="actions" size="lg" fullWidth="mobile">Approve</lc-button>
        </lc-next-step-card>

        <lc-next-step-card variant="soft" tone="primary" icon="clipboard-document-check" title="Approve the planting plan"
          message="Aylin Demir has sent it for the Morgenbucht roof garden.">
          <lc-button slot="actions" size="lg" fullWidth="mobile">Approve</lc-button>
          <lc-button slot="actions" variant="outline" size="lg">Ask a question</lc-button>
        </lc-next-step-card>
      </div>
    `,
  }),
};

/** In a row a button with `fullWidth` stays as wide as its label; below the threshold it fills a line of its own. */
export const RowLayoutFullWidth: Story = {
  // Written out, not through `rowDocs`: the MCP reads literal texts only.
  parameters: {
    docs: {
      description: {
        story:
          'A projected button with `fullWidth` and `layout="row"`. In the row, at card widths of 992 and 720 px, it stays as wide as its label at the end of the line, like the same button without `fullWidth` in the fourth and fifth card. The third card is 560 px wide, below the threshold of 704 px (44rem), so the button fills a line of its own; without `fullWidth` (last card) it stands beside the text.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        ${rowBoxes(
          `<lc-next-step-card layout="row" variant="soft" tone="primary" icon="clipboard-document-check" title="Approve the planting plan"
            message="Aylin Demir has sent it for the Morgenbucht roof garden.">
            <lc-button slot="actions" size="lg" [fullWidth]="true">Approve</lc-button>
          </lc-next-step-card>`,
          [992, 720, 560],
        )}
        ${rowBoxes(
          `<lc-next-step-card layout="row" variant="soft" tone="primary" icon="clipboard-document-check" title="Approve the planting plan"
            message="Aylin Demir has sent it for the Morgenbucht roof garden.">
            <lc-button slot="actions" size="lg">Approve</lc-button>
          </lc-next-step-card>`,
          [992, 720, 560],
        )}
      </div>
    `,
  }),
};
