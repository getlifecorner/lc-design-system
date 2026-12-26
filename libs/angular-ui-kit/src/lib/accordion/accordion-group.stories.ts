import type { Meta, StoryObj } from '@storybook/angular';
import { AccordionGroupComponent } from './accordion-group.component';
import { AccordionComponent } from './accordion.component';
import { AccordionHeaderDirective } from './accordion-header.directive';
import { AccordionContentDirective } from './accordion-content.directive';
import { BadgeComponent } from '../badge/badge.component';

const FAQ_EN = [
  { q: 'Who can see my projects?', a: 'Only you and the people you invite to your workspace.' },
  { q: 'Where is the data stored?', a: 'On servers in Germany. Backups stay in the same region.' },
  { q: 'Can I export a project?', a: 'Yes, as CSV or PDF, from the menu of the project.' },
  { q: 'What does the Starter plan include?', a: 'Three projects with ten tasks each, without a time limit.' },
];

const FAQ_DE = [
  { q: 'Wer kann meine Projekte sehen?', a: 'Nur du und die Menschen, die du in deinen Arbeitsbereich einlädst.' },
  { q: 'Wo liegen die Daten?', a: 'Auf Servern in Deutschland. Auch die Sicherungen bleiben dort.' },
  { q: 'Wie läuft die Datenschutzgrundverordnungskonformitätsprüfung ab?', a: 'Du findest alles unter Dachbegrünungskategorienverwaltungseinstellungen, dort kannst du jede Kategorie prüfen.' },
  { q: 'Kann ich ein Projekt exportieren?', a: 'Ja, als CSV oder PDF, im Menü des Projekts.' },
];

/** Several `lc-accordion` items that belong together, e.g. an FAQ. */
const meta: Meta<AccordionGroupComponent> = {
  title: 'Components/Accordion Group',
  component: AccordionGroupComponent,
  argTypes: {
    multiple: {
      control: 'boolean',
      description: 'Whether several items can be open. By default opening one closes the others',
      table: { defaultValue: { summary: 'false' } },
    },
    variant: {
      control: 'radio',
      options: ['separate', 'outlined', 'plain'],
      description:
        "`'separate'`: every item keeps its own `variant`, with a gap between them. `'outlined'`: one card with 1 px dividers. `'plain'`: only the dividers, with a rule above the first and below the last item",
      table: { defaultValue: { summary: "'separate'" } },
    },
    animated: {
      control: 'boolean',
      description:
        "Lets the bodies of the group's items grow and shrink (since 4.1). Off, all of them open and close at once. Shown in *Opens At Once*",
      table: { defaultValue: { summary: 'true' } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `
Several \`lc-accordion\` items that belong together. One is open at a time, or several with
\`[multiple]="true"\`; both also work before JavaScript runs, because the items share a \`name\`.

The group has no role and is no landmark: put its heading before it, the items are the next level.
\`collapseAll()\` and \`expandAll()\` set all of them. Items from an \`@for\` that change later are followed.
\`[animated]="false"\` opens and closes every item at once (since 4.1), for long bodies.
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<AccordionGroupComponent>;

export const Default: Story = {
  name: 'Single Expand (Default)',
  args: { multiple: false },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [AccordionGroupComponent, AccordionComponent] },
    template: `
      <lc-accordion-group [multiple]="multiple">
        <lc-accordion title="Section 1" [expanded]="true">
          <p style="margin: 0; color: var(--lc-ink-2);">Content of section 1. Opening another section will close this one.</p>
        </lc-accordion>
        <lc-accordion title="Section 2">
          <p style="margin: 0; color: var(--lc-ink-2);">Content of section 2.</p>
        </lc-accordion>
        <lc-accordion title="Section 3">
          <p style="margin: 0; color: var(--lc-ink-2);">Content of section 3.</p>
        </lc-accordion>
      </lc-accordion-group>`,
  }),
};

export const MultiExpand: Story = {
  name: 'Multi Expand',
  args: { multiple: true },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [AccordionGroupComponent, AccordionComponent] },
    template: `
      <lc-accordion-group [multiple]="multiple">
        <lc-accordion title="Section 1" [expanded]="true">
          <p style="margin: 0; color: var(--lc-ink-2);">This panel can stay open while others open too.</p>
        </lc-accordion>
        <lc-accordion title="Section 2" [expanded]="true">
          <p style="margin: 0; color: var(--lc-ink-2);">Multiple panels open simultaneously.</p>
        </lc-accordion>
        <lc-accordion title="Section 3">
          <p style="margin: 0; color: var(--lc-ink-2);">Click to expand — others stay open.</p>
        </lc-accordion>
      </lc-accordion-group>`,
  }),
};

export const FaqOutlined: Story = {
  name: 'FAQ in One Card',
  parameters: {
    controls: { disable: true },
    docs: { description: { story: '`variant="outlined"`: one card, 1 px dividers. The questions are `h3` under the `h2` of the section.' } },
  },
  render: () => ({
    props: { faq: FAQ_EN },
    moduleMetadata: { imports: [AccordionGroupComponent, AccordionComponent] },
    template: `
      <section lang="en" style="max-width: 640px;" aria-labelledby="faq-outlined">
        <h2 id="faq-outlined" style="margin: 0 0 16px;">Frequently asked questions</h2>
        <lc-accordion-group variant="outlined" [multiple]="true">
          @for (item of faq; track item.q; let first = $first) {
            <lc-accordion [title]="item.q" [expanded]="first">{{ item.a }}</lc-accordion>
          }
        </lc-accordion-group>
      </section>`,
  }),
};

export const FaqPlain: Story = {
  name: 'FAQ Without a Frame (DE)',
  parameters: {
    controls: { disable: true },
    docs: { description: { story: '`variant="plain"`: only the dividers, flush with the heading, in German. One answer is open at a time. The long words hyphenate at 360 px and nothing scrolls sideways.' } },
  },
  render: () => ({
    props: { faq: FAQ_DE },
    moduleMetadata: { imports: [AccordionGroupComponent, AccordionComponent] },
    template: `
      <section lang="de" style="max-width: 640px;" aria-labelledby="faq-plain">
        <h2 id="faq-plain" style="margin: 0 0 16px;">Häufige Fragen</h2>
        <lc-accordion-group variant="plain">
          @for (item of faq; track item.q; let first = $first) {
            <lc-accordion [title]="item.q" [expanded]="first">{{ item.a }}</lc-accordion>
          }
        </lc-accordion-group>
      </section>`,
  }),
};

export const FlatVariant: Story = {
  name: 'Flat Variant',
  render: () => ({
    moduleMetadata: { imports: [AccordionGroupComponent, AccordionComponent] },
    template: `
      <div style="max-width: 480px;">
        <lc-accordion-group>
          <lc-accordion title="Notifications" variant="flat" [expanded]="true">
            <div style="display: flex; flex-direction: column; gap: 12px; padding: 4px 0;">
              <lc-checkbox label="Email notifications" [checked]="true" />
              <lc-checkbox label="Push notifications" />
            </div>
          </lc-accordion>
          <lc-accordion title="Privacy" variant="flat">
            <p style="margin: 0; color: var(--lc-ink-2);">Control who can see your profile and activity.</p>
          </lc-accordion>
          <lc-accordion title="Appearance" variant="flat">
            <p style="margin: 0; color: var(--lc-ink-2);">Customize theme, font size, and layout.</p>
          </lc-accordion>
        </lc-accordion-group>
      </div>`,
  }),
};

export const WithDisabled: Story = {
  name: 'With Disabled Panel',
  render: () => ({
    moduleMetadata: { imports: [AccordionGroupComponent, AccordionComponent] },
    template: `
      <lc-accordion-group>
        <lc-accordion title="Available Section" [expanded]="true">
          <p style="margin: 0; color: var(--lc-ink-2);">This section is accessible.</p>
        </lc-accordion>
        <lc-accordion title="Locked Section (Upgrade Required)" [disabled]="true">
          <p style="margin: 0;">This content requires a premium plan.</p>
        </lc-accordion>
        <lc-accordion title="Another Section">
          <p style="margin: 0; color: var(--lc-ink-2);">Click to expand.</p>
        </lc-accordion>
      </lc-accordion-group>`,
  }),
};

/**
 * The full composition: a single-open group of flat rows, each with a rich
 * projected header (label, status badge, meta, right-aligned value) and a lazy
 * templated body that only mounts when its row is first opened. Opening one row
 * collapses the others. Without `ariaLabel`, each header is named by its
 * template's text ("Item One Complete Meta · detail · info 12:04"); `&ngsp;`
 * between the parts keeps them words.
 */
export const RichHeaderList: Story = {
  name: 'Rich Header List (Lazy, Single Expand)',
  render: () => ({
    moduleMetadata: {
      imports: [
        AccordionGroupComponent,
        AccordionComponent,
        AccordionHeaderDirective,
        AccordionContentDirective,
        BadgeComponent,
      ],
    },
    template: `
      <div style="max-width: 600px;">
        <lc-accordion-group [multiple]="false">
          <lc-accordion variant="flat" chevronPosition="start" [lazy]="true">
            <ng-template lcAccordionHeader>
              <span style="font-weight: 600;">Item One</span>&ngsp;
              <lc-badge tone="success">Complete</lc-badge>&ngsp;
              <span style="color: var(--lc-ink-3); font-weight: 400;">Meta · detail · info</span>&ngsp;
              <span style="margin-left: auto; color: var(--lc-ink-3); font-weight: 400; font-variant-numeric: tabular-nums;">12:04</span>
            </ng-template>
            <ng-template lcAccordionContent>
              <p style="margin: 0; color: var(--lc-ink-2);">Body for item one — created lazily on first open.</p>
            </ng-template>
          </lc-accordion>

          <lc-accordion variant="flat" chevronPosition="start" [lazy]="true">
            <ng-template lcAccordionHeader>
              <span style="font-weight: 600;">Item Two</span>&ngsp;
              <lc-badge tone="info">Running</lc-badge>&ngsp;
              <span style="color: var(--lc-ink-3); font-weight: 400;">Meta · detail · info</span>&ngsp;
              <span style="margin-left: auto; color: var(--lc-ink-3); font-weight: 400; font-variant-numeric: tabular-nums;">12:07</span>
            </ng-template>
            <ng-template lcAccordionContent>
              <p style="margin: 0; color: var(--lc-ink-2);">Body for item two — created lazily on first open.</p>
            </ng-template>
          </lc-accordion>

          <lc-accordion variant="flat" chevronPosition="start" [lazy]="true">
            <ng-template lcAccordionHeader>
              <span style="font-weight: 600;">Item Three</span>&ngsp;
              <lc-badge tone="danger">Failed</lc-badge>&ngsp;
              <span style="color: var(--lc-ink-3); font-weight: 400;">Meta · detail · info</span>&ngsp;
              <span style="margin-left: auto; color: var(--lc-ink-3); font-weight: 400; font-variant-numeric: tabular-nums;">12:09</span>
            </ng-template>
            <ng-template lcAccordionContent>
              <p style="margin: 0; color: var(--lc-ink-2);">Body for item three — created lazily on first open.</p>
            </ng-template>
          </lc-accordion>
        </lc-accordion-group>
      </div>`,
  }),
};

/** Since 4.1: one input on the group for all of its items. */
export const OpensAtOnce: Story = {
  name: 'Opens At Once',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `[animated]="false"` on the group: opening one item and closing the other happen at once, so the page moves one time only. It counts for every item, also for one with `[animated]="true"`.',
      },
    },
  },
  render: () => ({
    props: { faq: FAQ_EN },
    moduleMetadata: { imports: [AccordionGroupComponent, AccordionComponent] },
    template: `
      <div style="max-width: 640px;">
        <lc-accordion-group variant="outlined" [animated]="false">
          @for (item of faq; track item.q) {
            <lc-accordion [title]="item.q" [expanded]="$first"><p style="margin: 0;">{{ item.a }}</p></lc-accordion>
          }
        </lc-accordion-group>
      </div>`,
  }),
};
