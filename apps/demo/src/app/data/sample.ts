/**
 * Farnholm, the kit's fictional sample company, in English and German. Every
 * name, figure and date comes from the docs page *Sample Company*
 * (libs/angular-ui-kit/src/docs/sample-data.mdx); a new one is added there
 * first.
 */
import type { IconTileAccent } from '@lifecorner/angular-ui-kit/icon-tile';

/** A text in both languages. */
export interface Text {
  readonly en: string;
  readonly de: string;
}

export type Lang = 'en' | 'de';

export const company = {
  name: 'Farnholm',
  product: { en: 'Farnholm Workspace', de: 'Farnholm Projektraum' } satisfies Text,
  productShort: { en: 'workspace', de: 'Projektraum' } satisfies Text,
  oneLine: {
    en: 'Farnholm plans, builds and looks after roof gardens and green courtyards.',
    de: 'Farnholm plant, baut und pflegt Dachgärten und grüne Innenhöfe.',
  } satisfies Text,
  productLine: {
    en: 'The team and its customers follow projects, tasks, invoices and support tickets there.',
    de: 'Das Team und seine Kundschaft verfolgen dort Projekte, Aufgaben, Rechnungen und Supportanfragen.',
  } satisfies Text,
  headline: { en: 'Everything that keeps your projects running.', de: 'Alles, was eure Projekte am Laufen hält.' } satisfies Text,
  startLine: { en: 'More green for the roof.', de: 'Mehr Grün fürs Dach.' } satisfies Text,
  /** The part of `startLine` in a second colour. */
  startHighlight: { en: 'for the roof.', de: 'fürs Dach.' } satisfies Text,
  cta: { en: 'Request early access', de: 'Frühzugang anfragen' } satisfies Text,
  ctaShort: { en: 'Join early', de: 'Frühzugang' } satisfies Text,
  web: 'farnholm.example',
  api: 'api.farnholm.example',
} as const;

/** What customers say (sample-data.mdx → Other content). */
export const rating = {
  value: 4.5,
  count: 38,
  quote: { en: '“Every morning we see what happened on the roof.”', de: '„Wir sehen jeden Morgen, was auf dem Dach passiert ist.“' } satisfies Text,
  by: 'Ida Falk, Hotel Morgenbucht',
} as const;

export interface Service {
  readonly id: string;
  readonly icon: string;
  readonly name: Text;
  /** The service in one line (sample-data.mdx → Services in one line). */
  readonly text: Text;
}

export const services: readonly Service[] = [
  {
    id: 'planning',
    icon: 'pencil',
    name: { en: 'Planning', de: 'Planung' },
    text: { en: 'Site visit, plant list and a plan the building can carry.', de: 'Ortstermin, Pflanzliste und ein Plan, den das Gebäude trägt.' },
  },
  {
    id: 'green-roofs',
    icon: 'home',
    name: { en: 'Green roofs', de: 'Dachbegrünung' },
    text: { en: 'Extensive or intensive, from sedum mats to roof gardens.', de: 'Extensiv oder intensiv, von der Sedummatte bis zum Dachgarten.' },
  },
  {
    id: 'courtyards',
    icon: 'building-library',
    name: { en: 'Courtyards', de: 'Innenhöfe' },
    text: { en: 'Paving, beds and trees for shared inner courtyards.', de: 'Pflaster, Beete und Bäume für gemeinsame Innenhöfe.' },
  },
  {
    id: 'irrigation',
    icon: 'arrow-path',
    name: { en: 'Irrigation', de: 'Bewässerung' },
    text: { en: 'Drip lines and sensors that water only when the soil is dry.', de: 'Tropfleitungen und Sensoren, die nur bei trockenem Boden gießen.' },
  },
  {
    id: 'lighting',
    icon: 'light-bulb',
    name: { en: 'Lighting', de: 'Beleuchtung' },
    text: { en: 'Path and accent lights on timers, low voltage throughout.', de: 'Weg- und Akzentlicht mit Zeitschaltung, durchgehend Niedervolt.' },
  },
  {
    id: 'garden-care',
    icon: 'heart',
    name: { en: 'Garden care', de: 'Gartenpflege' },
    text: { en: 'Pruning, mowing and seasonal care on a fixed schedule.', de: 'Schnitt, Mähen und Saisonpflege nach festem Plan.' },
  },
];

/** A cost centre: whole euros for 2026, and the term of its contract (ISO dates; no `end` = open end). */
export interface CostCentre {
  readonly id: string;
  readonly name: Text;
  readonly budget: number;
  readonly actual: number;
  readonly forecast: number;
  /** Picture and colour in lists; the smaller cost centres share the quiet one. */
  readonly icon: string;
  readonly accent: IconTileAccent;
  readonly contract?: Text;
  readonly start?: string;
  readonly end?: string;
  readonly notice?: string;
}

export const costCentreList: readonly CostCentre[] = [
  { id: '4711', name: { en: 'Garden care', de: 'Gartenpflege' }, budget: 84000, actual: 71900, forecast: 86400, icon: 'heart', accent: 2, contract: { en: 'Machine maintenance', de: 'Maschinenwartung' }, start: '2025-03-01', end: '2027-02-28', notice: '2026-11-30' },
  { id: '4712', name: { en: 'Planning', de: 'Planung' }, budget: 62000, actual: 52700, forecast: 62000, icon: 'pencil', accent: 4, contract: { en: 'Software contract', de: 'Softwarevertrag' }, start: '2027-01-01', end: '2027-12-31', notice: '2027-09-30' },
  { id: '4713', name: { en: 'Construction', de: 'Bau' }, budget: 128000, actual: 118300, forecast: 141500, icon: 'stack-2', accent: 1, contract: { en: 'Scaffolding hire', de: 'Gerüst-Mietvertrag' }, start: '2026-10-15', end: '2027-04-14', notice: '2027-01-14' },
  { id: '4714', name: { en: 'Yard and vehicles', de: 'Lager und Fuhrpark' }, budget: 46500, actual: 35600, forecast: 41200, icon: 'key', accent: 0, contract: { en: 'Vehicle lease', de: 'Fuhrpark-Leasing' }, start: '2024-07-01', end: '2028-06-30', notice: '2027-12-31' },
  { id: '4715', name: { en: 'Greenhouse', de: 'Gewächshaus' }, budget: 31200, actual: 25900, forecast: 30450, icon: 'sun', accent: 0, contract: { en: 'Greenhouse lease', de: 'Gewächshaus-Mietvertrag' }, start: '2020-01-01', notice: '2026-12-31' },
  { id: '4716', name: { en: 'Green roofs', de: 'Dachbegrünung' }, budget: 72000, actual: 66400, forecast: 80100, icon: 'home', accent: 3, contract: { en: 'Substrate framework contract', de: 'Substrat-Rahmenvertrag' }, start: '2026-04-01', end: '2028-03-31' },
  { id: '4717', name: { en: 'Irrigation', de: 'Bewässerungstechnik' }, budget: 18900, actual: 15100, forecast: 17300, icon: 'arrow-path', accent: 0, contract: { en: 'Pump maintenance', de: 'Pumpenwartung' }, start: '2025-02-01', end: '2026-08-31' },
  { id: '4718', name: { en: 'Lighting', de: 'Beleuchtung' }, budget: 24600, actual: 21200, forecast: 25950, icon: 'light-bulb', accent: 0, contract: { en: 'Light hire', de: 'Leuchten-Mietvertrag' }, start: '2028-05-01', end: '2030-04-30' },
  { id: '4719', name: { en: 'Administration', de: 'Verwaltung' }, budget: 54000, actual: 37400, forecast: 43800, icon: 'clipboard', accent: 5, contract: { en: 'Office lease', de: 'Büromietvertrag' }, start: '2023-08-01', end: '2027-07-31', notice: '2027-01-31' },
  { id: '4720', name: { en: 'Training', de: 'Ausbildung' }, budget: 12000, actual: 9300, forecast: 11100, icon: 'users', accent: 0 },
];

/** The first four with their number, for the settings and the cost chart. */
export const costCentres: readonly Text[] = costCentreList.slice(0, 4).map(({ id, name }) => ({ en: `${id} ${name.en}`, de: `${id} ${name.de}` }));

export type MemberColor = 'member-1' | 'member-2' | 'member-3' | 'member-4' | 'member-5' | 'member-6';

export interface Person {
  readonly id: string;
  readonly name: string;
  readonly initials: string;
  readonly role: Text;
  readonly color: MemberColor;
  readonly email: string;
}

export const people: readonly Person[] = [
  { id: 'ml', name: 'Marlene Lindqvist', initials: 'ML', role: { en: 'Founder and managing director', de: 'Gründerin und Geschäftsführerin' }, color: 'member-1', email: 'marlene.lindqvist@example.com' },
  { id: 'bi', name: 'Ben Ito', initials: 'BI', role: { en: 'Project lead', de: 'Projektleiter' }, color: 'member-2', email: 'ben.ito@example.com' },
  { id: 'ad', name: 'Aylin Demir', initials: 'AD', role: { en: 'Landscape architect', de: 'Landschaftsarchitektin' }, color: 'member-3', email: 'aylin.demir@example.com' },
  { id: 'jw', name: 'Jonas Weber', initials: 'JW', role: { en: 'Site manager', de: 'Bauleiter' }, color: 'member-4', email: 'jonas.weber@example.com' },
  { id: 'nc', name: 'Nora Castellan', initials: 'NC', role: { en: 'Accountant', de: 'Buchhalterin' }, color: 'member-5', email: 'nora.castellan@example.com' },
  { id: 'rm', name: 'Ravi Menon', initials: 'RM', role: { en: 'Customer support', de: 'Kundendienst' }, color: 'member-6', email: 'ravi.menon@example.com' },
  { id: 'cb', name: 'Clara Bennett', initials: 'CB', role: { en: 'Gardener', de: 'Gärtnerin' }, color: 'member-1', email: 'clara.bennett@example.com' },
  { id: 'es', name: 'Emil Sandoval', initials: 'ES', role: { en: 'Irrigation engineer', de: 'Bewässerungstechniker' }, color: 'member-2', email: 'emil.sandoval@example.com' },
];

/** The signed-in user. */
export const me = people[0];

export const personByName = (name: string): Person => people.find((p) => p.name === name) ?? people[0];
/** A colleague's first name, where the line is short. */
export const firstName = (name: string): string => name.split(' ')[0];

export interface Customer {
  readonly id: string;
  readonly name: Text;
  readonly sector: Text;
  readonly contact: string;
}

export const customers: readonly Customer[] = [
  { id: 'morgenbucht', name: { en: 'Hotel Morgenbucht', de: 'Hotel Morgenbucht' }, sector: { en: 'Hotel', de: 'Hotel' }, contact: 'Ida Falk' },
  { id: 'ostkai', name: { en: 'Ostkai Offices', de: 'Kontorhaus Ostkai' }, sector: { en: 'Office building', de: 'Bürogebäude' }, contact: 'Samuel Okoye' },
  { id: 'talbrueck', name: { en: 'Talbrück City Library', de: 'Stadtbücherei Talbrück' }, sector: { en: 'Library', de: 'Bibliothek' }, contact: 'Greta Sund' },
  { id: 'halmgrund', name: { en: 'Halmgrund Housing', de: 'Wohnbau Halmgrund' }, sector: { en: 'Housing cooperative', de: 'Wohnungsgenossenschaft' }, contact: 'Paul Adeyemi' },
  { id: 'rotkessel', name: { en: 'Rotkessel Coffee Roasters', de: 'Rösterei Rotkessel' }, sector: { en: 'Café and roastery', de: 'Café und Rösterei' }, contact: 'Lucia Ferrer' },
  { id: 'tannlicht', name: { en: 'Tannlicht Cinema', de: 'Tannlicht Lichtspiele' }, sector: { en: 'Cinema', de: 'Kino' }, contact: 'Theo Brandvold' },
];

export const customerById = (id: string): Customer => customers.find((c) => c.id === id) ?? customers[0];

export type ProjectStatus = 'progress' | 'planning' | 'completed' | 'delayed' | 'proposal';

export const projectStatus: Readonly<Record<ProjectStatus, Text>> = {
  progress: { en: 'In progress', de: 'In Umsetzung' },
  planning: { en: 'Planning', de: 'In Planung' },
  completed: { en: 'Completed', de: 'Abgeschlossen' },
  delayed: { en: 'Delayed', de: 'Verzögert' },
  proposal: { en: 'Proposal', de: 'Angebot' },
};

export interface Project {
  readonly slug: string;
  readonly name: Text;
  /** The place alone, where a list of projects is narrow (the navigation). */
  readonly short: string;
  readonly customer: string;
  readonly lead: string;
  readonly status: ProjectStatus;
  readonly progress: number;
  /** Budget in cents. */
  readonly budgetMinor: number;
  /** Due date, ISO. */
  readonly due: string;
  /** The project's own icon and area colour, the same on every page. */
  readonly icon: string;
  readonly accent: Exclude<IconTileAccent, 0>;
}

export const projects: readonly Project[] = [
  { slug: 'morgenbucht-roof-garden', name: { en: 'Morgenbucht roof garden', de: 'Dachgarten Morgenbucht' }, short: 'Morgenbucht', customer: 'morgenbucht', lead: 'Ben Ito', status: 'progress', progress: 72, budgetMinor: 8_400_000, due: '2026-12-18', icon: 'sun', accent: 1 },
  { slug: 'ostkai-courtyard', name: { en: 'Ostkai courtyard', de: 'Innenhof Ostkai' }, short: 'Ostkai', customer: 'ostkai', lead: 'Aylin Demir', status: 'planning', progress: 25, budgetMinor: 4_650_000, due: '2027-03-31', icon: 'building-library', accent: 5 },
  { slug: 'talbrueck-reading-garden', name: { en: 'Talbrück reading garden', de: 'Lesegarten Talbrück' }, short: 'Talbrück', customer: 'talbrueck', lead: 'Jonas Weber', status: 'completed', progress: 100, budgetMinor: 3_120_000, due: '2026-09-30', icon: 'heart', accent: 3 },
  { slug: 'halmgrund-green-roof', name: { en: 'Halmgrund green roof', de: 'Gründach Halmgrund' }, short: 'Halmgrund', customer: 'halmgrund', lead: 'Jonas Weber', status: 'delayed', progress: 48, budgetMinor: 12_800_000, due: '2026-12-11', icon: 'home', accent: 2 },
  { slug: 'rotkessel-terrace', name: { en: 'Rotkessel terrace', de: 'Terrasse Rotkessel' }, short: 'Rotkessel', customer: 'rotkessel', lead: 'Aylin Demir', status: 'proposal', progress: 0, budgetMinor: 1_890_000, due: '2027-04-15', icon: 'pencil', accent: 4 },
];

/** Budget total: 308.600,00 €. */
export const budgetTotalMinor = projects.reduce((sum, p) => sum + p.budgetMinor, 0);

/** Share of a project's budget spent so far, in percent. */
export const budgetUse = (p: Project): number => Math.min(100, Math.round(p.progress * 0.85));

/** Costs of a project so far, in cents. */
export const costsMinor = (p: Project): number => Math.round((p.budgetMinor * budgetUse(p)) / 100);

/** Costs of all projects so far: 140.005,00 €. */
export const costsTotalMinor = projects.reduce((sum, p) => sum + costsMinor(p), 0);

export const projectBySlug = (slug: string): Project | undefined => projects.find((p) => p.slug === slug);

/** The project a row belongs to (every slug in this file exists). */
export const projectOf = (slug: string): Project => projectBySlug(slug) ?? projects[0];

export type TaskStatus = 'done' | 'progress' | 'review' | 'todo';

export const taskStatus: Readonly<Record<TaskStatus, Text>> = {
  done: { en: 'Done', de: 'Erledigt' },
  progress: { en: 'In progress', de: 'In Arbeit' },
  review: { en: 'In review', de: 'In Prüfung' },
  todo: { en: 'To do', de: 'Offen' },
};

export interface Task {
  readonly id: string;
  readonly title: Text;
  readonly project: string;
  readonly assignee: string;
  readonly status: TaskStatus;
  /** Days of November 2026, how much is done in percent, and the task it waits for. */
  readonly plan: { readonly from: number; readonly to: number; readonly done: number; readonly after?: string };
}

export const tasks: readonly Task[] = [
  { id: 't1', title: { en: 'Have the roof load checked', de: 'Traglast des Dachs prüfen lassen' }, project: 'morgenbucht-roof-garden', assignee: 'Jonas Weber', status: 'done', plan: { from: 2, to: 4, done: 100 } },
  { id: 't2', title: { en: 'Agree the planting plan', de: 'Pflanzplan abstimmen' }, project: 'morgenbucht-roof-garden', assignee: 'Aylin Demir', status: 'done', plan: { from: 2, to: 9, done: 100 } },
  { id: 't3', title: { en: 'Order the raised beds', de: 'Hochbeete bestellen' }, project: 'morgenbucht-roof-garden', assignee: 'Ben Ito', status: 'progress', plan: { from: 9, to: 20, done: 60, after: 't1' } },
  { id: 't4', title: { en: 'Choose the lighting', de: 'Beleuchtung auswählen' }, project: 'morgenbucht-roof-garden', assignee: 'Ben Ito', status: 'todo', plan: { from: 20, to: 27, done: 0, after: 't3' } },
  { id: 't5', title: { en: 'Survey the courtyard', de: 'Bestand aufmessen' }, project: 'ostkai-courtyard', assignee: 'Aylin Demir', status: 'done', plan: { from: 2, to: 5, done: 100 } },
  { id: 't6', title: { en: 'Plan the irrigation', de: 'Bewässerung planen' }, project: 'ostkai-courtyard', assignee: 'Emil Sandoval', status: 'review', plan: { from: 9, to: 19, done: 80, after: 't5' } },
  { id: 't7', title: { en: 'Send the interim invoice', de: 'Abschlagsrechnung senden' }, project: 'ostkai-courtyard', assignee: 'Nora Castellan', status: 'todo', plan: { from: 23, to: 27, done: 0, after: 't6' } },
  { id: 't8', title: { en: 'Offer a maintenance contract', de: 'Pflegevertrag anbieten' }, project: 'talbrueck-reading-garden', assignee: 'Ravi Menon', status: 'progress', plan: { from: 9, to: 27, done: 40 } },
  { id: 't9', title: { en: 'Have the substrate delivered', de: 'Substrat liefern lassen' }, project: 'halmgrund-green-roof', assignee: 'Jonas Weber', status: 'progress', plan: { from: 17, to: 25, done: 50, after: 't10' } },
  { id: 't10', title: { en: 'Book the crane for Monday', de: 'Kran für Montag buchen' }, project: 'halmgrund-green-roof', assignee: 'Jonas Weber', status: 'todo', plan: { from: 12, to: 17, done: 0 } },
  { id: 't11', title: { en: 'Sign off the waterproofing', de: 'Abdichtung abnehmen' }, project: 'halmgrund-green-roof', assignee: 'Emil Sandoval', status: 'review', plan: { from: 10, to: 24, done: 80 } },
  { id: 't12', title: { en: 'Write the terrace proposal', de: 'Angebot für die Terrasse schreiben' }, project: 'rotkessel-terrace', assignee: 'Aylin Demir', status: 'todo', plan: { from: 12, to: 20, done: 20 } },
];

/** Tasks that aren't done: 9. */
export const openTasks = tasks.filter((task) => task.status !== 'done');

export interface Visit {
  readonly id: string;
  readonly title: Text;
  readonly project: string;
  readonly person: string;
  readonly start: Date;
  readonly end: Date;
  /** Whole days, from the day of `start` to the day of `end`. */
  readonly allDay?: true;
}

const at = (day: number, hour = 0, minute = 0): Date => new Date(2026, 10, day, hour, minute);

/** The visits of November 2026. */
export const visits: readonly Visit[] = [
  { id: 'v1', title: { en: 'Check the roof load on site', de: 'Traglast vor Ort prüfen' }, project: 'morgenbucht-roof-garden', person: 'Jonas Weber', start: at(3, 9), end: at(3, 11) },
  { id: 'v2', title: { en: 'Measure the terrace', de: 'Terrasse aufmessen' }, project: 'rotkessel-terrace', person: 'Aylin Demir', start: at(10, 11), end: at(10, 12, 30) },
  { id: 'v3', title: { en: 'Inspect the waterproofing', de: 'Abdichtung prüfen' }, project: 'halmgrund-green-roof', person: 'Emil Sandoval', start: at(12, 14), end: at(12, 16) },
  { id: 'v4', title: { en: 'Choose the lights on site', de: 'Leuchten vor Ort auswählen' }, project: 'morgenbucht-roof-garden', person: 'Ben Ito', start: at(18, 10), end: at(18, 11, 30) },
  { id: 'v5', title: { en: 'Take a soil sample', de: 'Bodenprobe nehmen' }, project: 'ostkai-courtyard', person: 'Emil Sandoval', start: at(20, 14), end: at(20, 15) },
  { id: 'v8', title: { en: 'Crane on site', de: 'Kran vor Ort' }, project: 'halmgrund-green-roof', person: 'Jonas Weber', start: at(23), end: at(24), allDay: true },
  { id: 'v6', title: { en: 'Site visit', de: 'Ortstermin' }, project: 'halmgrund-green-roof', person: 'Jonas Weber', start: at(24, 9), end: at(24, 10, 30) },
  { id: 'v9', title: { en: 'Substrate delivery', de: 'Substratlieferung' }, project: 'halmgrund-green-roof', person: 'Jonas Weber', start: at(24, 10), end: at(24, 12) },
  { id: 'v10', title: { en: 'Sign off the waterproofing', de: 'Abdichtung abnehmen' }, project: 'halmgrund-green-roof', person: 'Emil Sandoval', start: at(24, 14), end: at(24, 15) },
  { id: 'v7', title: { en: 'Autumn care', de: 'Herbstpflege' }, project: 'talbrueck-reading-garden', person: 'Clara Bennett', start: at(26, 13), end: at(26, 16) },
];

export type InvoiceStatus = 'paid' | 'overdue' | 'open' | 'draft';

export const invoiceStatus: Readonly<Record<InvoiceStatus, Text>> = {
  paid: { en: 'Paid', de: 'Bezahlt' },
  overdue: { en: 'Overdue', de: 'Überfällig' },
  open: { en: 'Open', de: 'Offen' },
  draft: { en: 'Draft', de: 'Entwurf' },
};

export interface Invoice {
  /** The number without its prefix (`RE` in German, `INV` in English). */
  readonly number: string;
  readonly customer: string;
  readonly amountMinor: number;
  readonly date: string;
  readonly status: InvoiceStatus;
}

export const invoices: readonly Invoice[] = [
  { number: '2026-0405', customer: 'talbrueck', amountMinor: 1_248_000, date: '2026-09-01', status: 'paid' },
  { number: '2026-0406', customer: 'talbrueck', amountMinor: 1_872_000, date: '2026-10-02', status: 'paid' },
  { number: '2026-0407', customer: 'morgenbucht', amountMinor: 2_520_000, date: '2026-10-05', status: 'paid' },
  { number: '2026-0408', customer: 'halmgrund', amountMinor: 3_840_000, date: '2026-10-12', status: 'overdue' },
  { number: '2026-0409', customer: 'tannlicht', amountMinor: 124_050, date: '2026-10-19', status: 'open' },
  { number: '2026-0410', customer: 'morgenbucht', amountMinor: 2_940_000, date: '2026-11-02', status: 'open' },
  { number: '2026-0411', customer: 'rotkessel', amountMinor: 89_000, date: '2026-11-09', status: 'open' },
  { number: '2026-0412', customer: 'ostkai', amountMinor: 1_162_500, date: '2026-11-16', status: 'draft' },
];

/** An invoice is due after 30 days. */
export const dueDate = ({ date }: Invoice): Date => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day + 30);
};

export const invoiceNumber = (invoice: Invoice, lang: Lang): string => `${lang === 'de' ? 'RE' : 'INV'}-${invoice.number}`;

export type TicketPriority = 'high' | 'medium' | 'low';
export type TicketStatus = 'progress' | 'open' | 'solved' | 'waiting';

export interface Ticket {
  readonly id: string;
  readonly title: Text;
  readonly customer: string;
  readonly priority: TicketPriority;
  readonly status: TicketStatus;
}

export const ticketPriority: Readonly<Record<TicketPriority, Text>> = {
  high: { en: 'High', de: 'Hoch' },
  medium: { en: 'Medium', de: 'Mittel' },
  low: { en: 'Low', de: 'Niedrig' },
};

export const ticketStatus: Readonly<Record<TicketStatus, Text>> = {
  progress: { en: 'In progress', de: 'In Arbeit' },
  open: { en: 'Open', de: 'Offen' },
  solved: { en: 'Solved', de: 'Gelöst' },
  waiting: { en: 'Waiting for a reply', de: 'Wartet auf Antwort' },
};

export const tickets: readonly Ticket[] = [
  { id: '#2041', title: { en: 'Irrigation runs twice at night', de: 'Bewässerung läuft nachts zweimal' }, customer: 'morgenbucht', priority: 'high', status: 'progress' },
  { id: '#2042', title: { en: 'Loose paving slab at the entrance', de: 'Wegplatte am Eingang locker' }, customer: 'talbrueck', priority: 'high', status: 'open' },
  { id: '#2043', title: { en: 'No access to the workspace', de: 'Zugang zum Projektraum fehlt' }, customer: 'ostkai', priority: 'medium', status: 'solved' },
  { id: '#2044', title: { en: 'Please send the invoice to our new address', de: 'Rechnung bitte an die neue Anschrift' }, customer: 'halmgrund', priority: 'low', status: 'solved' },
  { id: '#2045', title: { en: 'Raised bed 3 does not drain', de: 'Hochbeet 3 entwässert nicht' }, customer: 'talbrueck', priority: 'medium', status: 'progress' },
  { id: '#2046', title: { en: 'Outdoor light flickers', de: 'Außenleuchte flackert' }, customer: 'tannlicht', priority: 'medium', status: 'open' },
  { id: '#2047', title: { en: 'How do the grasses get through the winter?', de: 'Wie kommen die Gräser durch den Winter?' }, customer: 'rotkessel', priority: 'low', status: 'open' },
  { id: '#2048', title: { en: 'Move the maintenance visit', de: 'Pflegetermin verschieben' }, customer: 'morgenbucht', priority: 'low', status: 'waiting' },
];

/** "Today" in the sample: Tuesday, 17 November 2026. */
export const referenceDate = new Date(2026, 10, 17, 9, 0);

/** The visits still to come: 7. */
export const nextVisits = visits.filter((visit) => visit.start > referenceDate);

/** Tickets that aren't solved: 6. */
export const openTickets = tickets.filter((ticket) => ticket.status !== 'solved');

/** The one overdue invoice: 38.400,00 € of Wohnbau Halmgrund. */
export const overdueInvoice = invoices.find((invoice) => invoice.status === 'overdue') ?? invoices[0];

/** The project template's fields and the columns of the exported task list (sample page: Other content). */
export const taskImport = {
  file: { en: 'task-list-november.csv', de: 'aufgabenliste-november.csv' } satisfies Text,
  rowCount: 24,
  columns: [
    { key: 'title', label: { en: 'Title', de: 'Titel' }, sample: { en: 'Order the raised beds', de: 'Hochbeete bestellen' } },
    { key: 'responsible', label: { en: 'Responsible', de: 'Verantwortlich' }, sample: { en: 'Ben Ito', de: 'Ben Ito' } },
    { key: 'due', label: { en: 'Due on', de: 'Fällig am' }, sample: { en: '20 Nov 2026', de: '20.11.2026' } },
    { key: 'project', label: { en: 'Project', de: 'Projekt' }, sample: { en: 'Morgenbucht roof garden', de: 'Dachgarten Morgenbucht' } },
    { key: 'customer', label: { en: 'Customer', de: 'Kunde' }, sample: { en: 'Hotel Morgenbucht', de: 'Hotel Morgenbucht' } },
    { key: 'status', label: { en: 'Status', de: 'Status' }, sample: { en: 'In progress', de: 'In Arbeit' } },
    { key: 'cost-centre', label: { en: 'Cost centre', de: 'Kostenstelle' }, sample: { en: '4713 Construction', de: '4713 Bau' } },
  ],
  fields: [
    { key: 'title', label: { en: 'Title', de: 'Titel' }, required: true, description: { en: 'A short name for the task', de: 'Kurzer Name der Aufgabe' } },
    { key: 'person', label: { en: 'Responsible', de: 'Verantwortlich' }, required: false, description: { en: 'Someone from the team', de: 'Jemand aus dem Team' } },
    { key: 'date', label: { en: 'Due on', de: 'Fällig am' }, required: true, description: { en: 'A date without a time', de: 'Datum ohne Uhrzeit' } },
    { key: 'project', label: { en: 'Project', de: 'Projekt' }, required: false, description: undefined },
    { key: 'status', label: { en: 'Status', de: 'Status' }, required: false, description: undefined },
    { key: 'cost-centre', label: { en: 'Cost centre', de: 'Kostenstelle' }, required: false, description: undefined },
  ],
  /** The first rows of the file, by the keys of its columns. */
  rows: [
    {
      title: { en: 'Order the raised beds', de: 'Hochbeete bestellen' }, responsible: { en: 'Ben Ito', de: 'Ben Ito' }, due: { en: '20 Nov 2026', de: '20.11.2026' },
      project: { en: 'Morgenbucht roof garden', de: 'Dachgarten Morgenbucht' }, customer: { en: 'Hotel Morgenbucht', de: 'Hotel Morgenbucht' }, status: { en: 'In progress', de: 'In Arbeit' },
      'cost-centre': { en: '4713 Construction', de: '4713 Bau' },
    },
    {
      title: { en: 'Choose the lighting', de: 'Beleuchtung auswählen' }, responsible: { en: 'Ben Ito', de: 'Ben Ito' }, due: { en: '27 Nov 2026', de: '27.11.2026' },
      project: { en: 'Morgenbucht roof garden', de: 'Dachgarten Morgenbucht' }, customer: { en: 'Hotel Morgenbucht', de: 'Hotel Morgenbucht' }, status: { en: 'Open', de: 'Offen' },
      'cost-centre': { en: '4718 Lighting', de: '4718 Beleuchtung' },
    },
    {
      title: { en: 'Plan the irrigation', de: 'Bewässerung planen' }, responsible: { en: 'Emil Sandoval', de: 'Emil Sandoval' }, due: { en: '24 Nov 2026', de: '24.11.2026' },
      project: { en: 'Ostkai courtyard', de: 'Innenhof Ostkai' }, customer: { en: 'Ostkai Offices', de: 'Kontorhaus Ostkai' }, status: { en: 'In review', de: 'In Prüfung' },
      'cost-centre': { en: '4717 Irrigation', de: '4717 Bewässerungstechnik' },
    },
  ] satisfies Record<string, Text>[],
} as const;

/** Other content of the sample page. */
export const other = {
  fileImport: { en: 'Import delivery notes', de: 'Lieferscheine importieren' } satisfies Text,
  deliveryNote: { en: 'delivery-note-2026-11.pdf', de: 'lieferschein-2026-11.pdf' } satisfies Text,
  contracts: [
    { en: 'maintenance contract', de: 'Pflegevertrag' },
    { en: 'machine service contract', de: 'Maschinenwartungsvertrag' },
    { en: 'greenhouse lease', de: 'Gewächshaus-Mietvertrag' },
  ] satisfies Text[],
  supplier: { en: 'Immergrund Nursery', de: 'Baumschule Immergrund' } satisfies Text,
  monthlyClose: { en: 'October 2026 closing', de: 'Monatsstand Oktober 2026' } satisfies Text,
  invitation: { en: 'Aylin Demir would like to join', de: 'Aylin Demir möchte beitreten' } satisfies Text,
  developer: 'Mika Jansen',
} as const;

/** Extreme lengths of the sample page, for the long-text rows. */
export const extreme = {
  longestPerson: 'Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth',
  longCustomer: 'Kanzlei Lindenthal-Sonnenberger-Abendroth',
  longestCustomer: 'Kanzlei Lindenthal-Sonnenberger-Abendroth und Partner',
  oneWordLong: 'Projektteammitgliederverwaltung',
  oneWordLonger: 'Dachgartenpflegedienstleistungsvereinbarung',
} as const;
