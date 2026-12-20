/**
 * Farnholm, the kit's fictional sample company, in English and German. Every
 * name, figure and date comes from the docs page *Sample Company*
 * (libs/angular-ui-kit/src/docs/sample-data.mdx); a new one is added there
 * first.
 */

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
  cta: { en: 'Request early access', de: 'Frühzugang anfragen' } satisfies Text,
  ctaShort: { en: 'Join early', de: 'Frühzugang' } satisfies Text,
  web: 'farnholm.example',
  api: 'api.farnholm.example',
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

export const costCentres: readonly Text[] = [
  { en: '4711 Garden care', de: '4711 Gartenpflege' },
  { en: '4712 Planning', de: '4712 Planung' },
  { en: '4713 Construction', de: '4713 Bau' },
  { en: '4714 Yard and vehicles', de: '4714 Lager und Fuhrpark' },
];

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
  readonly customer: string;
  readonly lead: string;
  readonly status: ProjectStatus;
  readonly progress: number;
  /** Budget in cents. */
  readonly budgetMinor: number;
  /** Due date, ISO. */
  readonly due: string;
}

export const projects: readonly Project[] = [
  { slug: 'morgenbucht-roof-garden', name: { en: 'Morgenbucht roof garden', de: 'Dachgarten Morgenbucht' }, customer: 'morgenbucht', lead: 'Ben Ito', status: 'progress', progress: 72, budgetMinor: 8_400_000, due: '2026-12-18' },
  { slug: 'ostkai-courtyard', name: { en: 'Ostkai courtyard', de: 'Innenhof Ostkai' }, customer: 'ostkai', lead: 'Aylin Demir', status: 'planning', progress: 25, budgetMinor: 4_650_000, due: '2027-03-31' },
  { slug: 'talbrueck-reading-garden', name: { en: 'Talbrück reading garden', de: 'Lesegarten Talbrück' }, customer: 'talbrueck', lead: 'Jonas Weber', status: 'completed', progress: 100, budgetMinor: 3_120_000, due: '2026-09-30' },
  { slug: 'halmgrund-green-roof', name: { en: 'Halmgrund green roof', de: 'Gründach Halmgrund' }, customer: 'halmgrund', lead: 'Jonas Weber', status: 'delayed', progress: 48, budgetMinor: 12_800_000, due: '2026-12-11' },
  { slug: 'rotkessel-terrace', name: { en: 'Rotkessel terrace', de: 'Terrasse Rotkessel' }, customer: 'rotkessel', lead: 'Aylin Demir', status: 'proposal', progress: 0, budgetMinor: 1_890_000, due: '2027-04-15' },
];

/** Budget total: 308.600,00 €. */
export const budgetTotalMinor = projects.reduce((sum, p) => sum + p.budgetMinor, 0);

export const projectBySlug = (slug: string): Project | undefined => projects.find((p) => p.slug === slug);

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
}

export const tasks: readonly Task[] = [
  { id: 't1', title: { en: 'Have the roof load checked', de: 'Traglast des Dachs prüfen lassen' }, project: 'morgenbucht-roof-garden', assignee: 'Jonas Weber', status: 'done' },
  { id: 't2', title: { en: 'Agree the planting plan', de: 'Pflanzplan abstimmen' }, project: 'morgenbucht-roof-garden', assignee: 'Aylin Demir', status: 'done' },
  { id: 't3', title: { en: 'Order the raised beds', de: 'Hochbeete bestellen' }, project: 'morgenbucht-roof-garden', assignee: 'Ben Ito', status: 'progress' },
  { id: 't4', title: { en: 'Choose the lighting', de: 'Beleuchtung auswählen' }, project: 'morgenbucht-roof-garden', assignee: 'Ben Ito', status: 'todo' },
  { id: 't5', title: { en: 'Survey the courtyard', de: 'Bestand aufmessen' }, project: 'ostkai-courtyard', assignee: 'Aylin Demir', status: 'done' },
  { id: 't6', title: { en: 'Plan the irrigation', de: 'Bewässerung planen' }, project: 'ostkai-courtyard', assignee: 'Emil Sandoval', status: 'review' },
  { id: 't7', title: { en: 'Send the interim invoice', de: 'Abschlagsrechnung senden' }, project: 'ostkai-courtyard', assignee: 'Nora Castellan', status: 'todo' },
  { id: 't8', title: { en: 'Offer a maintenance contract', de: 'Pflegevertrag anbieten' }, project: 'talbrueck-reading-garden', assignee: 'Ravi Menon', status: 'progress' },
  { id: 't9', title: { en: 'Have the substrate delivered', de: 'Substrat liefern lassen' }, project: 'halmgrund-green-roof', assignee: 'Jonas Weber', status: 'progress' },
  { id: 't10', title: { en: 'Book the crane for Monday', de: 'Kran für Montag buchen' }, project: 'halmgrund-green-roof', assignee: 'Jonas Weber', status: 'todo' },
  { id: 't11', title: { en: 'Sign off the waterproofing', de: 'Abdichtung abnehmen' }, project: 'halmgrund-green-roof', assignee: 'Emil Sandoval', status: 'review' },
  { id: 't12', title: { en: 'Write the terrace proposal', de: 'Angebot für die Terrasse schreiben' }, project: 'rotkessel-terrace', assignee: 'Aylin Demir', status: 'todo' },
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
