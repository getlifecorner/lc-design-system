import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { fn, userEvent, within } from 'storybook/test';
import { ButtonComponent } from '../button';
import { CardComponent } from '../card';
import { IconComponent } from '../icon';
import { ModalComponent } from '../modal';
import { AssignmentActionDirective } from './assignment-action.directive';
import {
  AssignmentComponent,
  type AssignmentItem,
  type AssignmentLabels,
  type AssignmentSlot,
  type AssignmentValue,
} from './assignment.component';

/** The columns of a task list exported from a spreadsheet, with a sample from its second row. */
const ITEMS: AssignmentItem[] = [
  { key: 'title', label: 'Title', sample: 'Order the raised beds' },
  { key: 'responsible', label: 'Responsible', sample: 'Ben Ito' },
  { key: 'due', label: 'Due on', sample: '20 Nov 2026' },
  { key: 'project', label: 'Project', sample: 'Morgenbucht roof garden' },
  { key: 'customer', label: 'Customer', sample: 'Hotel Morgenbucht' },
  { key: 'status', label: 'Status', sample: 'In progress' },
  { key: 'cost-centre', label: 'Cost centre', sample: '4713 Construction' },
];

/** The fields of the project template. */
const SLOTS: AssignmentSlot[] = [
  { key: 'task', label: 'Title', required: true, description: 'A short name for the task' },
  { key: 'person', label: 'Responsible', description: 'Someone from the team' },
  { key: 'date', label: 'Due on', required: true, description: 'A date without a time' },
  { key: 'project', label: 'Project' },
  { key: 'note', label: 'Note', description: 'Shown under the title' },
];

const VALUE: AssignmentValue = { task: 'title', person: 'responsible', date: null, project: 'project', note: 'project' };

const ITEMS_DE: AssignmentItem[] = [
  { key: 'title', label: 'Titel', sample: 'Hochbeete bestellen' },
  { key: 'responsible', label: 'Verantwortlich', sample: 'Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth' },
  { key: 'due', label: 'Fällig am', sample: '20.11.2026' },
  { key: 'project', label: 'Projekt', sample: 'Dachgarten Morgenbucht' },
  { key: 'customer', label: 'Kunde', sample: 'Kanzlei Lindenthal-Sonnenberger-Abendroth und Partner' },
  { key: 'status', label: 'Status', sample: 'In Arbeit' },
  { key: 'cost-centre', label: 'Kostenstelle', sample: '4713 Bau' },
  { key: 'effort', label: 'Aufwand in Stunden', sample: '3,0' },
  { key: 'created-by', label: 'Angelegt von', sample: 'Nora Castellan' },
  { key: 'members', label: 'Projektteammitgliederverwaltung', sample: 'Ben Ito, Aylin Demir' },
];

const SLOTS_DE: AssignmentSlot[] = [
  { key: 'task', label: 'Titel', required: true, description: 'Kurzer Name der Aufgabe' },
  { key: 'person', label: 'Verantwortlich', description: 'Jemand aus dem Team' },
  { key: 'date', label: 'Fällig am', required: true, description: 'Datum ohne Uhrzeit' },
  { key: 'project', label: 'Projekt', disabled: true, description: 'Steht durch die Vorlage fest' },
  { key: 'care', label: 'Dachgartenpflegedienstleistungsvereinbarung', description: 'Nur bei Aufgaben aus einem Pflegevertrag' },
];

const LABELS_DE: AssignmentLabels = {
  poolHint: 'Element wählen und dann ein Feld, oder mit der Maus ziehen.',
  poolHintPicked: '{item} ausgewählt. Jetzt ein Feld wählen.',
  poolEmpty: 'Keine Elemente',
  allAssigned: 'Alle Elemente sind zugeordnet.',
  free: '{n} frei',
  showAll: 'Alle {n} anzeigen',
  showFree: 'Nur freie anzeigen',
  assignedCount: '{n} von {m} zugeordnet',
  searchEmpty: 'Keine passenden Elemente',
  search: 'Elemente suchen',
  used: 'Verwendet: {n}',
  required: 'Pflicht',
  placeholder: 'Element ablegen oder wählen',
  missing: 'Element wählen',
  target: 'Hier ablegen',
  targetReplace: '{item} ersetzen',
  blocked: 'Nicht zuordenbar',
  remove: '{item} aus {slot} entfernen',
  picked: '{item} ausgewählt. Feld wählen oder mit Escape abbrechen.',
  assigned: '{item} ist {slot} zugeordnet.',
  replaced: '{item} ist {slot} zugeordnet. {previous} ersetzt.',
  moved: '{item} von {from} nach {slot} verschoben.',
  movedReplaced: '{item} von {from} nach {slot} verschoben. {previous} ersetzt.',
  removed: '{item} aus {slot} entfernt.',
  cancelled: 'Auswahl abgebrochen.',
};

const TEMPLATE = `
  <lc-assignment
    [slots]="slots"
    [items]="items"
    [(value)]="value"
    (valueChange)="valueChange && valueChange($event)"
    [invalidSlots]="invalidSlots || {}"
    [size]="size || 'md'"
    [searchFrom]="searchFrom ?? 10"
    [poolShows]="poolShows || 'free'"
    [stickyPool]="stickyPool ?? true"
    [poolLabel]="poolLabel || 'Columns'"
    [slotsLabel]="slotsLabel || 'Template fields'"
    [labels]="labels || {}"
  />
`;

const meta: Meta<AssignmentComponent> = {
  title: 'Form/Assignment',
  component: AssignmentComponent,
  decorators: [moduleMetadata({ imports: [AssignmentActionDirective, ButtonComponent, IconComponent] })],
  parameters: {
    docs: {
      description: {
        component: `
Assigns the items of a pool to slots: the columns of an imported table to the fields of a template, people to roles, files to chapters. A slot holds one item; an item can fill several slots. Since 3.65, as one card since 4.0.

Use to pair a pool of items with one slot each, such as table columns to fields. Cards that move between status columns are \`lc-kanban-board\`.

**Four ways to the same value:**
- choose the item in the slot's select (searchable from 10 items, by name and sample). Since 4.1 it offers what the pool shows, plus the item the slot holds
- pick an item, then a slot: by tap, by click, or with Space or Enter and the arrow keys
- drag an item onto a slot with the mouse
- drag an item from a slot to another slot (moves it) or back to the pool (empties the slot); × empties it too

**The pool shows what is still free.** An assigned item stands in its slot, so nothing is on the page twice. "Show all" brings the assigned ones back, with a check mark or the number of uses, to use one again; \`poolShows\` sets this from outside.

**Groups:** slots with the same \`group\` stand below its name with "2 of 5 assigned". From 60rem of width two groups stand beside each other, and every slot keeps its own height. When every slot of a group is required, its heading says so once.

**While an item is picked or dragged** every slot that takes it shows "Place here", a disabled one a lock and "Not assignable". No box moves. Escape cancels.

**Layout:** one card with the pool as its head and one row per slot. From 36rem of width the label stands beside its place, below it above. The pool stays in view and scrolls inside. CSS only, so it holds in prerendered HTML.

**Hooks:** \`--lc-assignment-pool-max-height\` (default \`min(40dvh, 14rem)\`; on a phone, where the items are one row to swipe, as high as its content. A value counts there too, and one lower than that row lays the items over the slots: set such a value for \`(pointer: fine)\` only) and \`--lc-assignment-pool-top\` (below the header of \`lc-app-shell\`).

**Checking:** it is not a form control. Read \`value\`, check it on submit and report with \`invalidSlots\`: a message of your own per slot or, since 4.1, \`true\` for a slot that is only empty. It then shows the short text of \`labels.missing\`, until an item is in it. While the items load, show \`lc-skeleton\` in its place.

**Accessibility:** pool and slots are named lists; the pool and the targets are one tab stop each. Every slot's select is named by the slot and described by "Required" and the description. A \`role="status"\` region announces every pick, change and cancel. Touch and pen never drag, so the page scrolls as usual; below 1024 px every target is at least 44 px.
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
    slots: { control: 'object', description: 'The slots to fill, in order: `key`, `label`, `required`, `description`, `disabled`, `group`', table: { defaultValue: { summary: '[]' } } },
    items: { control: 'object', description: 'The pool: `key`, `label`, `sample`. An item can fill several slots', table: { defaultValue: { summary: '[]' } } },
    value: { control: 'object', description: 'Slot key → item key or `null` (two-way). Every change emits a new object', table: { defaultValue: { summary: '{}' } } },
    invalidSlots: { control: 'object', description: 'What is wrong per slot key: a message or, since 4.1, `true` for the short text of `labels.missing`. A message stands in the empty place, or below the item the slot holds. `true` is for an empty slot and goes when the slot is filled. Shown in *Required After Submit* and *Required Short Text (DE)*', table: { defaultValue: { summary: '{}' } } },
    size: { control: 'select', options: ['sm', 'md', 'lg'], description: 'Height of items and fields from 1024 px window width: 32, 36 or 44 px; below it at least 44 px', table: { defaultValue: { summary: 'md' } } },
    searchFrom: { control: 'number', description: 'Number of items from which the pool and the selects offer a search', table: { defaultValue: { summary: '10' } } },
    poolShows: { control: 'inline-radio', options: ['free', 'all'], description: 'Which items the pool shows: the free ones, or all with a mark on the assigned (two-way; the button in the pool switches it). Since 4.1 the list of a slot offers the same items, plus the one it holds', table: { defaultValue: { summary: 'free' } } },
    stickyPool: { control: 'boolean', description: 'Keeps the pool in view while the slots scroll', table: { defaultValue: { summary: 'true' } } },
    poolLabel: { control: 'text', description: 'Name and heading of the pool', table: { defaultValue: { summary: 'Items' } } },
    slotsLabel: { control: 'text', description: 'Name and heading of the slots', table: { defaultValue: { summary: 'Slots' } } },
    labels: { control: 'object', description: 'Built-in texts; missing keys stay English (`DEFAULT_ASSIGNMENT_LABELS`)', table: { defaultValue: { summary: '{}' } } },
  },
  args: { slots: SLOTS, items: ITEMS, value: VALUE, poolLabel: 'Columns', slotsLabel: 'Template fields', valueChange: fn() } as never,
  render: (args) => ({ props: { ...args }, template: TEMPLATE }),
};

export default meta;
type Story = StoryObj<AssignmentComponent>;

/** Half filled: the pool holds the four columns that are still free. */
export const Default: Story = {};

/** `poolShows="all"`: the assigned columns stay in the pool with a check mark, "Project" with `2×` for its two fields. */
export const AllShown: Story = { name: 'All Shown', args: { poolShows: 'all' } };

/** Nothing is free any more: the pool says so and still offers all columns. */
export const AllAssigned: Story = {
  name: 'All Assigned',
  args: { items: ITEMS.slice(0, 4), slots: SLOTS.slice(0, 4), value: { task: 'title', person: 'responsible', date: 'due', project: 'project' } },
};

/** `group` on the slots: required fields and optional ones, beside each other from 60rem of width. */
export const Groups: Story = {
  args: {
    slots: [
      { key: 'task', label: 'Title', required: true, group: 'Needed for the import', description: 'A short name for the task' },
      { key: 'date', label: 'Due on', required: true, group: 'Needed for the import', description: 'A date without a time' },
      { key: 'project', label: 'Project', required: true, group: 'Needed for the import' },
      { key: 'person', label: 'Responsible', group: 'Optional details', description: 'Someone from the team' },
      { key: 'customer', label: 'Customer', group: 'Optional details' },
      { key: 'effort', label: 'Effort in hours', group: 'Optional details' },
      { key: 'note', label: 'Note', group: 'Optional details', description: 'Shown under the title' },
    ],
    value: { task: 'title', project: 'project', person: 'responsible' },
  },
};

/** Since 4.2 a slot keeps its own height beside a longer group; the rest of the shorter one stays empty. */
export const GroupsOfDifferentLength: Story = {
  name: 'Groups Of Different Length',
  args: {
    slots: [
      { key: 'task', label: 'Title', required: true, group: 'Needed for the import', description: 'A short name for the task' },
      ...['Responsible', 'Due on', 'Project', 'Customer', 'Status', 'Cost centre', 'Effort in hours', 'Travel time', 'Created by', 'Created on', 'Site', 'Note'].map((label) => ({
        key: label,
        label,
        group: 'Optional details',
      })),
    ],
    value: { task: 'title', Responsible: 'responsible', 'Due on': 'due', Project: 'project' },
  },
};

export const Empty: Story = { args: { value: {} } };

/** German texts, long names and a search, because the pool holds ten items. */
export const De: Story = {
  args: {
    slots: SLOTS_DE,
    items: ITEMS_DE,
    value: { task: 'title', person: 'responsible', project: 'project' },
    poolLabel: 'Spalten',
    slotsLabel: 'Felder der Vorlage',
    labels: LABELS_DE,
  },
  render: (args) => ({ props: { ...args }, template: `<div lang="de">${TEMPLATE}</div>` }),
};

/** After a submit the page reports what is missing with `invalidSlots`; the message stands at the slot. */
export const RequiredAfterSubmit: Story = {
  name: 'Required After Submit',
  args: {
    value: { task: null, person: 'responsible', date: null },
    invalidSlots: { task: 'Choose the column with the title.', date: 'Choose the column with the due date.' },
  },
};

/** Since 4.1 a slot's list offers the free items, plus the one it holds: here five of the seven columns. */
export const FreeItemsInASlot: Story = {
  name: 'Free Items In A Slot',
  play: async ({ canvasElement }) => {
    await userEvent.click(canvasElement.querySelector('[data-slot-key="person"] .lc-select') as HTMLElement);
  },
};

/** Since 4.1: `true` in `invalidSlots` marks a required slot that is still empty with the short text of `labels.missing`, until an item is in it. */
export const RequiredShortTextDe: Story = {
  ...De,
  name: 'Required Short Text (DE)',
  args: { ...De.args, value: { person: 'responsible', project: 'project' }, invalidSlots: { task: true, date: true, care: true } },
};

/** Since 4.1 the text on a slot wraps while an item is picked, so none is cut in a narrow column or at 200 % text size. */
export const LongTargetsDe: Story = {
  ...De,
  name: 'Long Targets (DE)',
  args: { ...De.args, value: { task: 'members', person: 'responsible', date: 'effort', project: 'project' } },
  play: async ({ canvasElement }) => {
    await userEvent.click(canvasElement.querySelector('[data-item-key="created-by"]') as HTMLElement);
  },
};

/** A disabled slot takes no item: "Title" is picked, so it shows the lock and "Not assignable". */
export const DisabledSlot: Story = {
  name: 'Disabled Slot',
  args: {
    slots: SLOTS.map((slot) =>
      slot.key === 'project' || slot.key === 'note' ? { ...slot, disabled: true, description: 'Set by the template' } : slot,
    ),
    value: { person: 'responsible', project: 'project' },
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /^Title/ }));
  },
};

/** Holds "Title" over a slot with the mouse; the drag goes on, so the picture shows it. */
const holdTitleOver = async (canvas: HTMLElement, slotKey: string) => {
  const item = canvas.querySelector('[data-item-key="title"]') as HTMLElement;
  const drop = canvas.querySelector(`[data-slot-key="${slotKey}"] .lc-assignment__drop`) as HTMLElement;
  const from = item.getBoundingClientRect();
  const to = drop.getBoundingClientRect();
  const move = (type: string, target: EventTarget, x: number, y: number) =>
    target.dispatchEvent(
      new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'mouse', pointerId: 1, button: 0, buttons: 1, clientX: x, clientY: y }),
    );
  move('pointerdown', item, from.left + 24, from.top + 12);
  move('pointermove', document, from.left + 40, from.top + 20);
  // Two frames: the targets are drawn, then the pointer reaches one.
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  move('pointermove', document, to.left + 48, to.top + to.height / 2);
};

/** The mouse holds "Title" over the third slot: its place in the pool stays, and no row moves. */
export const Dragging: Story = {
  args: { slots: SLOTS.map((slot) => (slot.key === 'note' ? { ...slot, disabled: true } : slot)), value: { task: 'due', person: 'responsible' } },
  play: ({ canvasElement }) => holdTitleOver(canvasElement, 'date'),
};

/** The assignment in a dialog: the copy of the dragged item stands above it. */
export const InADialog: Story = {
  name: 'In a Dialog',
  decorators: [moduleMetadata({ imports: [ModalComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'In an `lc-modal` the assignment has no frame of its own, and the dialog scrolls. Since 4.1 a dialog stands in the browser\'s top layer; the copy of a dragged item goes there too, so it stays above the dialog. Escape ends the drag and leaves the dialog open. The story opens the dialog and holds "Title" over the first field with the mouse.',
      },
      story: { inline: false, height: '720px' },
    },
  },
  args: { value: { person: 'responsible' } },
  render: (args) => ({
    props: { ...args, open: false, trigger: null },
    template: `
      <lc-button variant="primary" (click)="trigger = $any($event.currentTarget); open = true">Assign columns</lc-button>
      <lc-modal [open]="open" (openChange)="open = $event" size="lg" placement="auto" [returnFocusTo]="trigger" ariaLabelledBy="assign-title">
        <div slot="header"><h2 id="assign-title">Import the task list</h2></div>
        <div slot="body">${TEMPLATE}</div>
        <div slot="footer" style="display: flex; gap: 8px; justify-content: flex-end;">
          <lc-button variant="ghost" (click)="open = false">Cancel</lc-button>
          <lc-button variant="primary" (click)="open = false">Import</lc-button>
        </div>
      </lc-modal>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLButtonElement>('lc-button button')?.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    // The dialog has to stand still: the pointer goes to where its field is.
    const dialog = canvasElement.querySelector('.lc-modal') as HTMLElement;
    await Promise.all(dialog.getAnimations().map((animation) => animation.finished));
    await holdTitleOver(canvasElement, 'task');
  },
};

/** `ng-template[lcAssignmentAction]` puts a control at the end of every slot, here for the date format or a default. */
export const TrailingAction: Story = {
  name: 'Trailing Action',
  render: (args) => ({
    props: { ...args, open: fn() },
    template: `
      <lc-assignment [slots]="slots" [items]="items" [(value)]="value" [poolLabel]="poolLabel" [slotsLabel]="slotsLabel" [size]="size || 'md'">
        <ng-template lcAssignmentAction let-slot let-item="item">
          <lc-button variant="ghost" size="sm" hitArea="touch" [iconOnly]="true" [ariaLabel]="'Options for ' + slot.label" [disabled]="!item" (clicked)="open(slot)">
            <lc-icon name="dots-vertical" size="sm" [decorative]="true" />
          </lc-button>
        </ng-template>
      </lc-assignment>
    `,
  }),
};

/**
 * An action in one group only. Since 4.2 all groups keep one column for it, so the fields of
 * both groups are equally wide; on a phone it stands in the line of the slot's label.
 */
export const ActionInOneGroupDe: Story = {
  ...De,
  name: 'Action in One Group (DE)',
  args: {
    ...De.args,
    slots: [
      { key: 'task', label: 'Titel', required: true, group: 'Pflichtangaben', description: 'Kurzer Name der Aufgabe' },
      { key: 'date', label: 'Fällig am', required: true, group: 'Pflichtangaben', description: 'Datum ohne Uhrzeit' },
      { key: 'project', label: 'Projekt', required: true, group: 'Pflichtangaben' },
      { key: 'person', label: 'Verantwortlich', group: 'Weitere Angaben', description: 'Jemand aus dem Team' },
      { key: 'customer', label: 'Kunde', group: 'Weitere Angaben' },
      { key: 'effort', label: 'Aufwand in Stunden', group: 'Weitere Angaben' },
    ],
    value: { task: 'title', date: 'due', person: 'responsible' },
  },
  render: (args) => ({
    props: { ...args, open: fn() },
    template: `
      <div lang="de">
        <lc-assignment [slots]="slots" [items]="items" [(value)]="value" [poolLabel]="poolLabel" [slotsLabel]="slotsLabel" [labels]="labels" [size]="size || 'md'">
          <ng-template lcAssignmentAction let-slot>
            @if (slot.required) {
              <lc-button variant="ghost" size="sm" hitArea="touch" [iconOnly]="true" [ariaLabel]="'Optionen für ' + slot.label" (clicked)="open(slot)">
                <lc-icon name="dots-vertical" size="sm" [decorative]="true" />
              </lc-button>
            }
          </ng-template>
        </lc-assignment>
      </div>
    `,
  }),
};

/** A long name of the pool leaves no room beside it: since 4.2 "Show all" starts where the name starts. */
export const LongPoolLabelDe: Story = {
  ...De,
  name: 'Long Pool Label (DE)',
  args: { ...De.args, items: ITEMS_DE.slice(0, 7), poolLabel: 'Spalten der Aufgabenliste vom November' },
};

/** Column names as in a spreadsheet: A … Z, AA … IV. */
const columnName = (n: number): string => (n > 25 ? String.fromCharCode(64 + Math.floor(n / 26)) : '') + String.fromCharCode(65 + (n % 26));
const SAMPLES = ['Order the raised beds', 'Ben Ito', '20 Nov 2026', 'Morgenbucht roof garden', 'In progress', '4713 Construction', '3.0', 'Plan the irrigation'];

/** 256 columns and 20 fields: the pool scrolls inside and stays in view, and its search filters by name and sample. */
export const ManyItems: Story = {
  name: 'Many Items',
  args: {
    items: Array.from({ length: 256 }, (_, n) => ({ key: `c${n}`, label: `Column ${columnName(n)}`, sample: SAMPLES[n % SAMPLES.length] })),
    slots: Array.from({ length: 20 }, (_, n) => ({
      key: `f${n}`,
      label: `Field ${n + 1}`,
      required: n < 3,
      description: n % 4 === 0 ? 'A date without a time' : undefined,
    })),
    value: { f0: 'c2', f1: 'c0', f4: 'c2', f5: 'c200' },
  },
};

/** 32, 36 and 44 px high fields from 1024 px window width; on a phone all are at least 44 px. */
export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, sizes: ['sm', 'md', 'lg'] },
    template: `
      <div style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 40px;">
        @for (size of sizes; track size) {
          <lc-assignment [size]="size" [slots]="slots.slice(0, 3)" [items]="items.slice(0, 4)" [value]="value" [poolLabel]="'Columns, ' + size" [slotsLabel]="'Template fields, ' + size" [stickyPool]="false" />
        }
      </div>
    `,
  }),
};

/** `data-lc-density="roomy"` on an ancestor, as on a website, makes the rows and the places higher. */
export const RoomyDensity: Story = {
  name: 'Roomy Density',
  render: (args) => ({ props: { ...args }, template: `<div data-lc-density="roomy">${TEMPLATE}</div>` }),
};

/** In less than 36rem of width, as in a dialog, the label stands above its place at every window width. */
export const NarrowContainer: Story = {
  name: 'Narrow Container',
  render: (args) => ({ props: { ...args }, template: `<div style="max-width: 480px;">${TEMPLATE}</div>` }),
};

/** Two cards in equal columns (`1fr 1fr`, one column below 768 px): since 4.2 an assignment gets as narrow as its place. */
export const TwoInColumns: Story = {
  name: 'Two In Columns',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2 the assignment has no least width, so in a card in a column of `1fr` it takes the width of the column. Before, it kept up to 40rem there and widened the page. In a place without a width of its own it still asks for 40rem, the width from which a label stands beside its field.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, tasks: { task: 'title', person: 'responsible' }, visits: { task: 'project' } },
    template: `
      <style>
        .assignment-columns { display: grid; grid-template-columns: 1fr; gap: 16px; }
        @media (min-width: 768px) { .assignment-columns { grid-template-columns: 1fr 1fr; } }
      </style>
      <div class="assignment-columns">
        <lc-card variant="outlined" title="Task list">
          <lc-assignment [slots]="slots.slice(0, 3)" [items]="items" [(value)]="tasks" poolLabel="Columns of the task list" slotsLabel="Fields of a task" />
        </lc-card>
        <lc-card variant="outlined" title="Visit list">
          <lc-assignment [slots]="slots.slice(0, 3)" [items]="items" [(value)]="visits" poolLabel="Columns of the visit list" slotsLabel="Fields of a visit" />
        </lc-card>
      </div>`,
  }),
};

/** From the right: the arrow keys follow the reading direction. */
export const Rtl: Story = {
  render: (args) => ({ props: { ...args }, template: `<div dir="rtl">${TEMPLATE}</div>` }),
};
