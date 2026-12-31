import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Injector, afterNextRender, inject, input, signal } from '@angular/core';
import { type FieldTree, FormField, form, required, submit } from '@angular/forms/signals';
import { AccordionComponent } from './accordion.component';
import { AccordionHeaderDirective } from './accordion-header.directive';
import { AccordionContentDirective } from './accordion-content.directive';
import { BadgeComponent } from '../badge/badge.component';
import { CardComponent } from '../card/card.component';
import { DescriptionListComponent } from '../description-list/description-list.component';
import { ButtonComponent } from '../button/button.component';
import { DrawerComponent } from '../drawer/drawer.component';
import { InputComponent } from '../input/input.component';
import { ModalComponent } from '../modal/modal.component';
import { NoteComponent } from '../note/note.component';

interface VisitForm {
  project: string;
  key: string;
}

/** A form in two sections; sending it opens the section with the first wrong field (since 4.2). */
@Component({
  selector: 'lc-story-first-wrong-field',
  imports: [AccordionComponent, ButtonComponent, FormField, InputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate style="display: grid; gap: 16px; max-width: 480px" (submit)="send($event)">
      <lc-accordion title="Site visit" [(expanded)]="visitOpen">
        <lc-input label="Project" [formField]="f.project" />
      </lc-accordion>
      <lc-accordion title="Access to the roof" [(expanded)]="accessOpen">
        <lc-input label="Who has the key?" [formField]="f.key" />
      </lc-accordion>
      <div><lc-button type="submit">Save visit</lc-button></div>
      <p role="status" style="margin: 0">{{ sent() }}</p>
    </form>
  `,
})
class FirstWrongFieldStoryComponent {
  private readonly injector = inject(Injector);
  protected readonly visitOpen = signal(true);
  protected readonly accessOpen = signal(false);
  protected readonly sent = signal('');
  protected readonly f: FieldTree<VisitForm> = form(signal<VisitForm>({ project: 'Morgenbucht roof garden', key: '' }), (p) => {
    required(p.project, { message: 'Enter a project.' });
    required(p.key, { message: 'Enter who has the key.' });
  });

  protected send(event: Event) {
    event.preventDefault();
    this.sent.set('');
    void submit(this.f, {
      action: async () => this.sent.set('Visit saved.'),
      onInvalid: () => {
        const field = this.f().errorSummary()[0]?.fieldTree;
        (field === this.f.project ? this.visitOpen : this.accessOpen).set(true);
        afterNextRender(() => field?.().focusBoundControl(), { injector: this.injector });
      },
    });
  }
}

/** The same form in a dialog or a drawer, whose body scrolls on a phone. */
@Component({
  selector: 'lc-story-wrong-field-in-overlay',
  imports: [AccordionComponent, ButtonComponent, DescriptionListComponent, DrawerComponent, FormField, InputComponent, ModalComponent, NgTemplateOutlet, NoteComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-button (clicked)="open.set(true)">Plan the visit</lc-button>
    @if (place() === 'dialog') {
      <lc-modal ariaLabelledBy="visit-title" size="sm" [open]="open()" (closed)="open.set(false)">
        <h2 slot="header" id="visit-title">Site visit</h2>
        <ng-container [ngTemplateOutlet]="form" />
      </lc-modal>
    } @else {
      <lc-drawer title="Site visit" [open]="open()" (closed)="open.set(false)"><ng-container [ngTemplateOutlet]="form" /></lc-drawer>
    }
    <ng-template #form>
      <form novalidate style="display: grid; gap: 16px" (submit)="send($event)">
        <lc-accordion title="Site visit" [(expanded)]="visitOpen">
          <lc-input label="Project" [formField]="f.project" />
          <lc-description-list [items]="visit" />
        </lc-accordion>
        <lc-accordion title="Access to the roof" [(expanded)]="accessOpen">
          <lc-description-list [items]="access" />
          <lc-input label="Who has the key?" [formField]="f.key" />
        </lc-accordion>
        <lc-accordion title="Tools for the visit"><lc-description-list [items]="tools" /></lc-accordion>
        <lc-note title="Confirmation" tone="info">The customer gets the time by e-mail.</lc-note>
        <div><lc-button type="submit">Save visit</lc-button></div>
        <p role="status" style="margin: 0">{{ sent() }}</p>
      </form>
    </ng-template>
  `,
})
class WrongFieldInOverlayStoryComponent extends FirstWrongFieldStoryComponent {
  readonly place = input<'dialog' | 'drawer'>('dialog');
  protected readonly open = signal(false);
  protected readonly visit = [
    { term: 'Customer', value: 'Hotel Morgenbucht' },
    { term: 'Team', value: 'Aylin Demir, Ben Ito' },
  ];
  protected readonly access = [
    { term: 'Way up', value: 'Service lift' },
    { term: 'Door', value: 'Fifth floor' },
    { term: 'Parking', value: 'Courtyard' },
    { term: 'Water', value: 'Tap beside the door' },
  ];
  protected readonly tools = [
    { term: 'Soil', value: 'Probe' },
    { term: 'Edges', value: 'Tape measure' },
  ];
}

/** Opens the dialog or the drawer, in the story view only. */
const planVisit: Story['play'] = async ({ canvasElement, viewMode }) => {
  if (viewMode === 'story') canvasElement.querySelector<HTMLButtonElement>('lc-button button')?.click();
};

/**
 * Accordions expand and collapse sections of content, helping users focus on
 * relevant information without overwhelming the page. Perfect for FAQs,
 * settings panels, and long-form content.
 */
const meta: Meta<AccordionComponent> = {
  title: 'Components/Accordion',
  component: AccordionComponent,
  argTypes: {
    title: { description: 'Text of the header', table: { defaultValue: { summary: "''" } } },
    variant: {
      control: 'select',
      options: ['outlined', 'flat', 'plain'],
      description:
        '`outlined` is a card, `flat` has no frame, `plain` also has no inline inset, so its text lines up with the content around it. In a group with `outlined` or `plain` the group decides',
      table: { defaultValue: { summary: "'outlined'" } },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Padding and type size',
      table: { defaultValue: { summary: "'md'" } },
    },
    expanded: { description: 'Whether the content section is visible (supports two-way binding)', table: { defaultValue: { summary: 'false' } } },
    disabled: { description: 'Keeps the item as it is and takes its header out of the tab order', table: { defaultValue: { summary: 'false' } } },
    headingLevel: {
      control: 'select',
      options: [1, 2, 3, 4, 5, 6],
      description: 'Level of the heading (`h1` to `h6`) in the header',
      table: { defaultValue: { summary: '3' } },
    },
    chevronPosition: {
      control: 'select',
      options: ['start', 'end'],
      description:
        'Side of the chevron. `start` frees the end for an element of the header, e.g. a time',
      table: { defaultValue: { summary: "'end'" } },
    },
    lazy: {
      control: 'boolean',
      description:
        'With an `lcAccordionContent` template, defers body creation until the first open (kept afterwards). No effect on `<ng-content>` bodies.',
      table: { defaultValue: { summary: 'false' } },
    },
    destroyOnClose: {
      control: 'boolean',
      description:
        'With an `lcAccordionContent` template, discards the body on collapse and recreates it on reopen. Takes precedence over `lazy`.',
      table: { defaultValue: { summary: 'false' } },
    },
    animated: {
      control: 'boolean',
      description:
        'Lets the body grow and shrink (since 4.1). Off, it opens and closes at once, for long content that would push the page through many steps. A group that is not animated counts for all of its items. Shown in *Opens At Once*',
      table: { defaultValue: { summary: 'true' } },
    },
    ariaLabel: {
      description:
        "Start of the header's accessible name; falls back to `title`. A plain `title` is appended unless contained; with a rich template, the template's text follows it (`aria-labelledby`), so set it only for context the template doesn't show.",
      table: { defaultValue: { summary: "''" } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
A section that opens and closes, on the browser's own \`<details>\` and \`<summary>\`: it also
works before JavaScript runs, the page search of the browser finds and opens a closed item,
and Enter, Space and screen readers need nothing else.

- \`title\` as text, or a header of your own with \`<ng-template lcAccordionHeader>\`
- The body is always in the page. With \`<ng-template lcAccordionContent>\` and \`[lazy]\` or
  \`[destroyOnClose]\` it is built on opening; such a body needs JavaScript.
- \`[(expanded)]\` is the state; the title is a heading (\`headingLevel\`)
- \`variant="plain"\` lines title, chevron and body up with the text around them; the hover ground
  and the focus ring reach 8 px past it (\`--lc-accordion-header-bleed\`)
- Several items that belong together, e.g. an FAQ: \`lc-accordion-group\`
- An accordion in the body of another one keeps its own variant, size and state
- \`[animated]="false"\` opens and closes at once (since 4.1), for a body of many lines
- A field in the body can take the focus as soon as the section is open (since 4.2): set \`expanded\`,
  then focus it in \`afterNextRender\`, as in *First Wrong Field*
- A line in the body that never wraps doesn't widen the page (since 4.1). Give it its own
  \`overflow: hidden\`, in a flex row also \`min-width: 0\`

**Rich header + lazy body**

\`\`\`html
<lc-accordion variant="flat" chevronPosition="start" [lazy]="true">
  <ng-template lcAccordionHeader>
    <span>Item label</span>&ngsp;
    <lc-badge tone="success">Done</lc-badge>&ngsp;
    <span style="margin-left: auto;">12:04</span>
  </ng-template>
  <ng-template lcAccordionContent>
    <expensive-panel />
  </ng-template>
</lc-accordion>
\`\`\`

**No controls in the header:** the header itself is the control, so \`lcAccordionHeader\` holds text,
badges and other content that isn't interactive. The text names the header, so separate its parts
with \`&ngsp;\`. \`ariaLabel\` (or \`title\`) comes first in the name: set it only for context that
the template doesn't show.
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<AccordionComponent>;

export const Default: Story = {
  args: { title: 'What is Farnholm?', variant: 'outlined', size: 'md', disabled: false, expanded: true },
  render: (args) => ({
    props: args,
    template: `<lc-accordion [title]="title" [variant]="variant" [size]="size" [disabled]="disabled" [expanded]="expanded">
      <p style="margin: 0; color: var(--lc-ink-2);">Farnholm plans, builds and cares for roof gardens and courtyards. It keeps projects, costs and documents together in one place.</p>
    </lc-accordion>`,
  }),
};

export const Expanded: Story = {
  args: { title: 'Getting Started', variant: 'outlined', size: 'md', expanded: true },
  render: (args) => ({
    props: args,
    template: `<lc-accordion [title]="title" [variant]="variant" [size]="size" [expanded]="expanded">
      <div style="color: var(--lc-ink-2);">
        <p style="margin: 0 0 8px;">Follow these steps to get up and running:</p>
        <ol style="margin: 0; padding-left: 20px;">
          <li>Create your account</li>
          <li>Set up your first project</li>
          <li>Invite team members</li>
          <li>Start tracking tasks</li>
        </ol>
      </div>
    </lc-accordion>`,
  }),
};

export const FlatVariant: Story = {
  name: 'Flat Variant',
  args: { title: 'Advanced Settings', variant: 'flat', size: 'md', expanded: true },
  render: (args) => ({
    props: args,
    template: `<lc-accordion [title]="title" [variant]="variant" [size]="size" [expanded]="expanded">
      <p style="margin: 0; color: var(--lc-ink-2);">Flat accordions have no border and blend seamlessly into the surrounding content. Ideal for settings pages and nested layouts.</p>
    </lc-accordion>`,
  }),
};

export const Disabled: Story = {
  args: { title: 'Locked Section (Upgrade Required)', variant: 'outlined', size: 'md', disabled: true },
  render: (args) => ({
    props: args,
    template: `<lc-accordion [title]="title" [variant]="variant" [size]="size" [disabled]="disabled">
      <p style="margin: 0;">This content is not accessible.</p>
    </lc-accordion>`,
  }),
};

export const Sizes: Story = {
  name: 'Size Comparison',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <lc-accordion title="Small Accordion" size="sm" [expanded]="true">
          <p style="margin: 0; color: var(--lc-ink-2);">Compact size for dense UIs like sidebars and mobile views.</p>
        </lc-accordion>
        <lc-accordion title="Medium Accordion (Default)" size="md" [expanded]="true">
          <p style="margin: 0; color: var(--lc-ink-2);">Standard size suitable for most content sections.</p>
        </lc-accordion>
        <lc-accordion title="Large Accordion" size="lg" [expanded]="true">
          <p style="margin: 0; color: var(--lc-ink-2);">Larger touch targets and more breathing room for prominent sections.</p>
        </lc-accordion>
      </div>`,
  }),
};

export const SettingsPanel: Story = {
  name: 'Settings Panel (Composition)',
  render: () => ({
    template: `
      <div style="max-width: 480px;">
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <lc-accordion title="Notifications" variant="flat" [expanded]="true">
            <div style="display: flex; flex-direction: column; gap: 12px; padding: 4px 0;">
              <lc-checkbox label="Email notifications" [checked]="true" />
              <lc-checkbox label="Push notifications" [checked]="true" />
              <lc-checkbox label="Weekly digest" />
            </div>
          </lc-accordion>
          <lc-accordion title="Privacy" variant="flat">
            <div style="display: flex; flex-direction: column; gap: 12px; padding: 4px 0;">
              <lc-checkbox label="Show profile publicly" [checked]="true" />
              <lc-checkbox label="Allow search engines to index" />
            </div>
          </lc-accordion>
          <lc-accordion title="Danger Zone" variant="flat">
            <p style="margin: 0; color: var(--lc-ink-2);">Deleting your account is permanent and cannot be undone. All data will be lost.</p>
          </lc-accordion>
        </div>
      </div>`,
  }),
};

/**
 * Project rich, non-interactive content into the header with an
 * `<ng-template lcAccordionHeader>` — badges, meta text, a right-aligned value.
 * The accordion still owns the chevron, click/keyboard handling and focus ring.
 * Use `chevronPosition="start"` so a right-aligned element (here pinned with
 * `margin-left: auto`) stays at the edge. The header is named "Pipeline run,
 * Item One Complete Meta · detail · info 12:04": `ariaLabel` adds context the
 * template doesn't show, and `&ngsp;` between the parts keeps them words.
 */
export const RichHeader: Story = {
  name: 'Rich Header (Template)',
  decorators: [moduleMetadata({ imports: [AccordionHeaderDirective, BadgeComponent] })],
  render: () => ({
    template: `
      <div style="max-width: 560px;">
        <lc-accordion variant="outlined" chevronPosition="start" ariaLabel="Pipeline run">
          <ng-template lcAccordionHeader>
            <span style="font-weight: 600;">Item One</span>&ngsp;
            <lc-badge tone="success">Complete</lc-badge>&ngsp;
            <span style="color: var(--lc-ink-3); font-weight: 400;">Meta · detail · info</span>&ngsp;
            <span style="margin-left: auto; color: var(--lc-ink-3); font-weight: 400; font-variant-numeric: tabular-nums;">12:04</span>
          </ng-template>
          <p style="margin: 0; color: var(--lc-ink-2);">Body content revealed on expand. The header above is fully projected, while the chevron, keyboard handling and focus ring are owned by the component.</p>
        </lc-accordion>
      </div>`,
  }),
};

/**
 * With an `<ng-template lcAccordionContent>` body and `[lazy]="true"`, the body
 * is not created until the panel is first opened, then kept in the DOM on
 * collapse. Ideal for expensive or network-backed content. Use
 * `[destroyOnClose]="true"` instead to also discard it on every collapse.
 */
export const LazyBody: Story = {
  name: 'Lazy Body (Deferred Template)',
  decorators: [moduleMetadata({ imports: [AccordionContentDirective] })],
  render: () => ({
    template: `
      <div style="max-width: 560px;">
        <lc-accordion title="Deferred section" variant="outlined" [lazy]="true">
          <ng-template lcAccordionContent>
            <p style="margin: 0; color: var(--lc-ink-2);">This paragraph is only instantiated the first time the panel opens, then kept mounted. Swap in any expensive component here.</p>
          </ng-template>
        </lc-accordion>
      </div>`,
  }),
};

export const PlainVariant: Story = {
  name: 'Plain Variant',
  args: { title: 'Show source', variant: 'plain', size: 'md', disabled: false, expanded: true, chevronPosition: 'end' },
  parameters: {
    docs: {
      description: {
        story:
          '`variant="plain"` has no border, background or inline inset, so the title, the chevron and the body line up with the text above. The header keeps its block padding and at least 44 px of height; its hover background and focus ring reach 8 px past the text (`--lc-accordion-header-bleed`, a length; `0px` puts them on the text), so leave that much room before a clipping or scrolling edge: an `overflow-x: auto` box without inline padding would scroll 8 px sideways.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 560px;">
      <p style="margin: 0 0 4px; font-size: 14px; color: var(--lc-ink-2);">Booked on 2 Nov 2026 to the Ostkai courtyard project.</p>
      <lc-accordion [title]="title" [variant]="variant" [size]="size" [disabled]="disabled" [expanded]="expanded" [chevronPosition]="chevronPosition">
        <p style="margin: 0;">Farnholm keeps the imported raw data for 90 days, then only the booking itself.</p>
      </lc-accordion>
    </div>`,
  }),
};

export const PlainSizes: Story = {
  name: 'Plain Sizes and Chevron',
  parameters: {
    docs: {
      description: {
        story:
          'The plain form at `sm`, `md` and `lg`, then `chevronPosition="start"`: no inline padding at any size, open or closed.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="max-width: 560px; display: flex; flex-direction: column; gap: 8px;">
        <lc-accordion title="Small plain accordion" variant="plain" size="sm" [expanded]="true">
          <p style="margin: 0;">Body text starts at the same edge as the title.</p>
        </lc-accordion>
        <lc-accordion title="Medium plain accordion" variant="plain" size="md" [expanded]="true">
          <p style="margin: 0;">Body text starts at the same edge as the title.</p>
        </lc-accordion>
        <lc-accordion title="Large plain accordion" variant="plain" size="lg" [expanded]="true">
          <p style="margin: 0;">Body text starts at the same edge as the title.</p>
        </lc-accordion>
        <lc-accordion title="Leading chevron" variant="plain" size="md" chevronPosition="start">
          <p style="margin: 0;">Body text starts at the same edge as the title.</p>
        </lc-accordion>
      </div>`,
  }),
};

export const PlainInCard: Story = {
  name: 'Plain in a Card (Sheet Alignment)',
  decorators: [moduleMetadata({ imports: [CardComponent, DescriptionListComponent, ButtonComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'Plain accordions in `lc-card padding="lg"`, in German. The description list, the titles, the body and the link all start at the content edge of the card; the long title wraps and keeps the chevron at the end.',
      },
    },
  },
  render: () => ({
    props: {
      items: [
        { term: 'Betrag', value: '−42,90 €' },
        { term: 'Datum', value: '2. Nov. 2026' },
        { term: 'Projekt', value: 'Dachgarten Morgenbucht' },
      ],
    },
    template: `
      <div lang="de" style="max-width: 480px;">
        <lc-card padding="lg">
          <lc-description-list [items]="items" />
          <lc-accordion title="Quelle ansehen" variant="plain" [expanded]="true">
            <p style="margin: 0;">Quelle: Baumschule Immergrund (CSV)</p>
            <p style="margin: 0;">Abgerufen am 2.11.2026, 08:15</p>
            <lc-button variant="link" [flush]="true">Abrufprotokoll öffnen</lc-button>
          </lc-accordion>
          <lc-accordion title="Herkunft und Abrufzeitpunkt der Buchung" variant="plain">
            <p style="margin: 0;">Das Lager hat diese Buchung beim täglichen Abruf geliefert.</p>
          </lc-accordion>
        </lc-card>
      </div>`,
  }),
};

/** Since 3.46: budgets inside their cost centre. */
export const Nested: Story = {
  name: 'Nested (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Budgets as accordions in the body of their cost centre, all `plain`, `lg`, `chevronPosition="start"`, in German. Every item keeps its own state.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="max-width: 560px;">
        <lc-accordion title="Kostenstelle 4711 · Gartenpflege" variant="plain" size="lg" chevronPosition="start" [expanded]="true">
          <p style="margin: 0;">3 Budgets, eines über Plan.</p>
          <div style="padding-inline-start: 32px;">
            <lc-accordion title="Budget Software-Lizenzen" variant="plain" size="lg" chevronPosition="start">
              <p style="margin: 0;">Plan 48.000,00 € · Ist 45.210,00 €</p>
            </lc-accordion>
            <lc-accordion title="Budget Cloud-Dienste" variant="plain" size="lg" chevronPosition="start" [expanded]="true">
              <p style="margin: 0;">Plan 120.000,00 € · Ist 128.040,00 €</p>
            </lc-accordion>
            <lc-accordion title="Budget Hardware" variant="plain" size="lg" chevronPosition="start">
              <p style="margin: 0;">Plan 40.000,00 € · Ist 39.900,00 €</p>
            </lc-accordion>
          </div>
        </lc-accordion>
        <lc-accordion title="Kostenstelle 4712 · Planung" variant="plain" size="lg" chevronPosition="start">
          <p style="margin: 0;">1 Budget, im Plan.</p>
          <div style="padding-inline-start: 32px;">
            <lc-accordion title="Budget Leitungen" variant="plain" size="lg" chevronPosition="start" [expanded]="true">
              <p style="margin: 0;">Plan 64.000,00 € · Ist 61.300,00 €</p>
            </lc-accordion>
          </div>
        </lc-accordion>
      </div>`,
  }),
};

/** Since 3.46: a nested accordion with another variant, size and chevron side than its parent. */
export const NestedVariants: Story = {
  name: 'Nested Variants',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Three open parents, each with children of another variant, size and chevron side. Every title names its configuration; no child takes anything from its parent.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="max-width: 560px; display: flex; flex-direction: column; gap: 16px;">
        <lc-accordion title="outlined · lg · end (open)" variant="outlined" size="lg" [expanded]="true">
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <lc-accordion title="flat · sm · start (closed)" variant="flat" size="sm" chevronPosition="start">
              <p style="margin: 0;">Body of the flat child.</p>
            </lc-accordion>
            <lc-accordion title="plain · md · end (closed)" variant="plain" size="md">
              <p style="margin: 0;">Body of the plain child.</p>
            </lc-accordion>
            <lc-accordion title="outlined · sm · end (open)" variant="outlined" size="sm" [expanded]="true">
              <p style="margin: 0;">Body of the open outlined child.</p>
            </lc-accordion>
          </div>
        </lc-accordion>
        <lc-accordion title="flat · sm · start (open)" variant="flat" size="sm" chevronPosition="start" [expanded]="true">
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <lc-accordion title="outlined · lg · end (closed)" variant="outlined" size="lg">
              <p style="margin: 0;">Body of the outlined child.</p>
            </lc-accordion>
            <lc-accordion title="plain · lg · start (closed)" variant="plain" size="lg" chevronPosition="start">
              <p style="margin: 0;">Body of the plain child.</p>
            </lc-accordion>
          </div>
        </lc-accordion>
        <lc-accordion title="plain · md · start (open)" variant="plain" size="md" chevronPosition="start" [expanded]="true">
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <lc-accordion title="outlined · md · end (closed)" variant="outlined" size="md">
              <p style="margin: 0;">Body of the outlined child.</p>
            </lc-accordion>
            <lc-accordion title="flat · lg · end (closed)" variant="flat" size="lg">
              <p style="margin: 0;">Body of the flat child.</p>
            </lc-accordion>
          </div>
        </lc-accordion>
      </div>`,
  }),
};

/** Since 4.1: a projected element isn't hyphenated; the title and the app's own prose are. */
export const ProjectedFileNamesDe: Story = {
  name: 'Projected File Names (DE)',
  decorators: [moduleMetadata({ imports: [NoteComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A long file name on one line, in the body of an accordion and of a note: it ends with an ellipsis and gets no hyphen (since 4.1). The title hyphenates, and so does the paragraph, which has `hyphens: auto` from the app.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; max-width: 18rem;">
        <lc-accordion title="Dachgartenpflegedienstleistungsvereinbarung" [expanded]="true">
          <span style="display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">pflegeplan-dachgarten-morgenbucht-2026-11-17.pdf</span>
          <p style="margin: 8px 0 0; hyphens: auto;">Die Dachgartenpflegedienstleistungsvereinbarung gilt bis Dezember.</p>
        </lc-accordion>
        <lc-note title="Anhang zur Pflege im November">
          <span style="display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">pflegeplan-dachgarten-morgenbucht-2026-11-17.pdf</span>
        </lc-note>
      </div>`,
  }),
};

const LONG_NAME = 'Morgenbucht_roof_garden_planting_plan_north_terrace_2026-11-17_revision_4.pdf';

/** The three variants, each in a box with this layout. */
const longLineItems = (layout: string): string =>
  (['plain', 'outlined', 'flat'] as const)
    .map(
      (variant) => `
        <div style="${layout}">
          <lc-accordion title="Planting plan (${variant})" variant="${variant}" [headingLevel]="4" [expanded]="true">
            <div style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${LONG_NAME}</div>
            <p style="margin: 8px 0 0;">The site team works with ${LONG_NAME} from today.</p>
          </lc-accordion>
        </div>`,
    )
    .join('');

/** Since 4.1: a line that never wraps ends with an ellipsis and doesn't widen the page. */
export const LongLine: Story = {
  name: 'Long Line',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A file name of 77 characters in the body, once on one line (`white-space: nowrap` with its own `overflow: hidden`) and once in a paragraph. Since 4.1 the accordion never gets wider than its column, whether it stands in a grid, in a `1fr` column (here inside a box of its own) or in a flex row: at 360 px the page stays 360 px wide.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <h3 style="margin: 0; font-size: 1rem;">In a grid</h3>
        ${longLineItems('display: grid;')}
        <h3 style="margin: 0; font-size: 1rem;">In a 1fr column</h3>
        <div style="display: grid; grid-template-columns: 1fr; gap: 16px;">
          <div>${longLineItems('margin-block-end: 16px;')}</div>
        </div>
        <h3 style="margin: 0; font-size: 1rem;">In a flex row</h3>
        ${longLineItems('display: flex;')}
      </div>`,
  }),
};

const STEPS = [
  'Measure the roof and note every outlet',
  'Check the load with the structural engineer',
  'Agree on the planting plan with the customer',
  'Order the drainage layer and the substrate',
  'Book the crane for the first delivery',
  'Protect the facade and the stairwell',
  'Lay the root barrier',
  'Lay the drainage layer',
  'Set the edges and the paths',
  'Spread the substrate in two layers',
  'Plant the hedges along the north side',
  'Plant the perennials in groups of five',
  'Connect the irrigation and test each circuit',
  'Mulch the beds',
  'Walk through the garden with the customer',
  'Hand over the care plan',
];
const STEP_LIST = `<ol style="margin: 0; padding-inline-start: 1.5rem;">${STEPS.map((step) => `<li>${step}</li>`).join('')}</ol>`;

/** Since 4.1: long content without the steps between closed and open. */
export const OpensAtOnce: Story = {
  name: 'Opens At Once',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `[animated]="false"` opens and closes the section at once, so a long body doesn\'t push the rest of the page through many steps. The second section below grows and shrinks in 150 ms as before. With reduced motion both open at once.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 640px;">
        <lc-accordion title="All steps of the roof garden" [animated]="false" [expanded]="true">${STEP_LIST}</lc-accordion>
        <lc-accordion title="All steps, growing and shrinking" [expanded]="true">${STEP_LIST}</lc-accordion>
      </div>`,
  }),
};

/** Since 4.2: a field in a section that has just been opened takes the focus. */
export const FirstWrongField: Story = {
  name: 'First Wrong Field',
  decorators: [moduleMetadata({ imports: [FirstWrongFieldStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: `Since 4.2: "Save visit" opens the section with the first wrong field and puts the focus in it, so a
screen reader says what is wrong. No wait for the end of the opening is needed:

\`\`\`ts
this.accessOpen.set(true);
afterNextRender(() => field().focusBoundControl(), { injector: this.injector });
\`\`\``,
      },
    },
  },
  render: () => ({ template: '<lc-story-first-wrong-field />' }),
};

/** Since 4.3: the field and its message stand in view in the scrolling body of a dialog too. */
export const FirstWrongFieldInADialog: Story = {
  name: 'First Wrong Field In A Dialog',
  decorators: [moduleMetadata({ imports: [WrongFieldInOverlayStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.3: press Enter in "Project". The section with the wrong field opens, the field takes the focus and stands completely inside the scrolling body of the dialog, with the message below it, in every browser (before, the message could stay below the edge, in Firefox also a part of the field).',
      },
    },
  },
  render: () => ({ template: '<lc-story-wrong-field-in-overlay />' }),
  play: planVisit,
};

/** Since 4.3: and in a drawer. */
export const FirstWrongFieldInADrawer: Story = {
  ...FirstWrongFieldInADialog,
  name: 'First Wrong Field In A Drawer',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'Since 4.3: the same form in a drawer. Enter in "Project" opens the second section, and its field stands completely in the drawer\'s scrolling body, with its message.',
      },
    },
  },
  render: () => ({ template: '<lc-story-wrong-field-in-overlay place="drawer" />' }),
};
