import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { expect, waitFor } from 'storybook/test';
import { ActionBarComponent } from './action-bar.component';
import { AppPageComponent } from '../app-shell/app-page.component';
import { AppShellComponent } from '../app-shell/app-shell.component';
import { BottomNavComponent } from '../bottom-nav/bottom-nav.component';
import { ButtonComponent } from '../button/button.component';
import { CardComponent } from '../card/card.component';
import { IconComponent } from '../icon/icon.component';
import { InputComponent } from '../input/input.component';
import { PageHeaderComponent } from '../page-header/page-header.component';
import { TextareaComponent } from '../textarea/textarea.component';

const meta: Meta<ActionBarComponent> = {
  title: 'Layout/Action Bar',
  component: ActionBarComponent,
  decorators: [
    moduleMetadata({
      imports: [AppPageComponent, AppShellComponent, BottomNavComponent, ButtonComponent, CardComponent, IconComponent, InputComponent, PageHeaderComponent, TextareaComponent],
    }),
  ],
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 520 },
      description: {
        component: `
The buttons of a long form or a detail page, fixed at the lower edge of the window, with one line that says what is still open. Since 4.0.

Use it for the buttons of a long form or detail page, fixed at the window's lower edge. A row above content is \`lc-toolbar\`.

**Key Features:**
- Stays in view while the page scrolls and stands at the end of the page when that is reached; in \`lc-app-shell\` it also stands at the lower edge of the window when the page is shorter than that
- As wide as \`lc-app-page\`, its content in line with the page
- \`message\` is a live region: a change is read aloud without moving the focus; \`messageTone\` puts a status dot in front, and \`danger\` also sets the line in the danger colour
- Below 768 px the message gets its own line, the buttons fill the row and the last one takes the free width
- A control that gets the focus stops above the bar, and the \`bottom-*\` toasts of \`lc-toast-outlet\` stand on it
- With \`lc-bottom-nav\` in \`lc-app-shell\` it stands above the navigation

Put it into \`lc-app-page\` as the last child, or as the last child of the page's \`<form>\`; one bar per page, the most important button last. A dialog and a drawer have their own footer, and actions for selected table rows belong into the table's selection bar.

| CSS hook | Default | |
|---|---|---|
| \`--lc-action-bar-bleed\` | the side padding of \`lc-app-page\`; elsewhere \`0px\`, with 16 px inside the bar | how far the bar reaches over the padding around it at both sides; its content stays in line with the page |
        `,
      },
    },
  },
  argTypes: {
    message: { control: 'text', description: 'One short line beside the actions; a live region. Empty: only the actions show', table: { defaultValue: { summary: "''" } } },
    messageTone: {
      control: 'select',
      options: [undefined, 'neutral', 'primary', 'success', 'warning', 'danger', 'info', 'pending', 'high', 'medium'],
      description: 'Status dot in front of the message; `danger` also sets it in the danger colour',
      table: { defaultValue: { summary: 'undefined' } },
    },
    ariaLabel: { control: 'text', description: 'Accessible name of the bar as a group, when the names of the buttons alone are not enough', table: { defaultValue: { summary: 'undefined' } } },
  },
};

export default meta;
type Story = StoryObj<ActionBarComponent>;

const formDe = `
  <lc-page-header title="Dachgarten Morgenbucht" subtitle="Hotel Morgenbucht, geplant bis 12. März 2027" />
  <lc-card variant="outlined" title="Angaben" [headingLevel]="2">
    <div style="display: grid; gap: 16px">
      <lc-input label="Projektname" value="Dachgarten Morgenbucht" />
      <lc-input label="Projektleitung" value="Ben Ito" />
      <lc-input label="Kostenstelle" value="4713 Bau" />
    </div>
  </lc-card>
  <lc-card variant="outlined" title="Beschreibung" [headingLevel]="2">
    <div style="display: grid; gap: 16px">
      <lc-textarea label="Für das Team" [rows]="6" value="Der Kran steht am Montag ab 7 Uhr in der Zufahrt." />
      <lc-textarea label="Für die Kundschaft" [rows]="6" value="Wir beginnen mit der Bewässerung und setzen danach die Pflanzen." />
    </div>
  </lc-card>`;

const formEn = `
  <lc-page-header title="Morgenbucht roof garden" subtitle="Hotel Morgenbucht, planned until 12 March 2027" />
  <lc-card variant="outlined" title="Details" [headingLevel]="2">
    <div style="display: grid; gap: 16px">
      <lc-input label="Project name" value="Morgenbucht roof garden" />
      <lc-input label="Project lead" value="Ben Ito" />
      <lc-input label="Cost centre" value="4713 Construction" />
    </div>
  </lc-card>
  <lc-card variant="outlined" title="Description" [headingLevel]="2">
    <div style="display: grid; gap: 16px">
      <lc-textarea label="For the team" [rows]="6" value="The crane stands in the driveway from 7 on Monday." />
      <lc-textarea label="For the customer" [rows]="6" value="We start with the irrigation and set the plants after that." />
    </div>
  </lc-card>`;

/** Two changed fields: the line says so, the button saves. */
export const Default: Story = {
  args: { message: '2 fields are not saved yet', messageTone: 'warning' },
  render: (args) => ({
    props: args,
    template: `
      <lc-app-page>
        ${formEn}
        <lc-action-bar [message]="message" [messageTone]="messageTone" [ariaLabel]="ariaLabel">
          <lc-button variant="outline">Close</lc-button>
          <lc-button>Save</lc-button>
        </lc-action-bar>
      </lc-app-page>`,
  }),
};

/** Nothing changed yet: only the buttons. The live region is there and empty. */
export const WithoutMessageDe: Story = {
  name: 'Without Message (DE)',
  render: (args) => ({
    props: args,
    template: `
      <lc-app-page lang="de">
        ${formDe}
        <lc-action-bar>
          <lc-button variant="outline">Schließen</lc-button>
          <lc-button>Speichern</lc-button>
        </lc-action-bar>
      </lc-app-page>`,
  }),
};

/** Something has to be corrected first; three actions, one of them an icon. */
export const MissingEntryDe: Story = {
  name: 'Missing Entry (DE)',
  args: { message: 'Eine Angabe fehlt', messageTone: 'danger', ariaLabel: 'Projekt bearbeiten' },
  render: (args) => ({
    props: args,
    template: `
      <lc-app-page lang="de">
        ${formDe}
        <lc-action-bar [message]="message" [messageTone]="messageTone" [ariaLabel]="ariaLabel">
          <lc-button variant="outline" [iconOnly]="true" ariaLabel="Weitere Aktionen"><lc-icon name="dots" size="sm" [decorative]="true" /></lc-button>
          <lc-button variant="outline">Entwurf verwerfen</lc-button>
          <lc-button>Änderungen speichern</lc-button>
        </lc-action-bar>
      </lc-app-page>`,
  }),
};

/** In the shell below 1024 px: the bar stands above the bottom navigation. */
export const AboveBottomNavDe: Story = {
  name: 'Above Bottom Nav (DE)',
  args: { message: '1 Feld noch nicht gespeichert', messageTone: 'warning' },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: (args) => ({
    props: {
      ...args,
      nav: [
        { id: 'overview', icon: 'home', label: 'Übersicht', route: '/', displayOrder: 1 },
        { id: 'projects', icon: 'folder', label: 'Projekte', route: '/projects', displayOrder: 2 },
      ],
    },
    template: `
      <lc-app-shell lang="de">
        <lc-app-page>
          ${formDe}
          <lc-action-bar [message]="message" [messageTone]="messageTone">
            <lc-button variant="outline">Schließen</lc-button>
            <lc-button>Speichern</lc-button>
          </lc-action-bar>
        </lc-app-page>
        <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/projects" />
      </lc-app-shell>`,
  }),
};

/** A page shorter than the window, as a routed component in the shell: the bar stands at the window's lower edge. */
export const ShortPageDe: Story = {
  name: 'Short Page (DE)',
  args: { message: '1 Feld noch nicht gespeichert', messageTone: 'warning' },
  render: (args) => ({
    props: args,
    template: `
      <lc-app-shell lang="de">
        <div>
          <lc-app-page>
            <lc-page-header title="Projektname ändern" subtitle="Dachgarten Morgenbucht" />
            <form>
              <lc-card variant="outlined">
                <lc-input label="Projektname" value="Dachgarten Morgenbucht" />
              </lc-card>
              <lc-action-bar [message]="message" [messageTone]="messageTone">
                <lc-button variant="outline">Schließen</lc-button>
                <lc-button>Speichern</lc-button>
              </lc-action-bar>
            </form>
          </lc-app-page>
        </div>
      </lc-app-shell>`,
  }),
  play: async ({ canvasElement }) => {
    const view = canvasElement.ownerDocument.defaultView as Window;
    const bar = canvasElement.querySelector('lc-action-bar') as HTMLElement;
    const card = canvasElement.querySelector('lc-card') as HTMLElement;
    const height = card.getBoundingClientRect().height;
    await waitFor(() => expect(Math.abs(bar.getBoundingClientRect().bottom - view.innerHeight)).toBeLessThanOrEqual(1));
    // The card keeps its height: only the room between the two grows.
    await expect(height).toBeLessThan(200);
    await expect(view.document.documentElement.scrollHeight).toBe(view.innerHeight);
  },
};
