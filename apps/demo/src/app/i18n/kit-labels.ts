import type { AssignmentLabels } from '@lifecorner/angular-ui-kit/assignment';
import type { ToolbarAction } from '@lifecorner/angular-ui-kit/rich-text-editor';
import type { TermBandLabels } from '@lifecorner/angular-ui-kit/term-band';

/**
 * The kit's built-in texts the demo shows, for the label inputs of the
 * components. English repeats the kit's defaults; German follows the language
 * switch, so no kit text stays English.
 */
export const kitEn = {
  dateRange: { placeholder: 'Select date range', clear: 'Clear', previousMonth: 'Previous month', nextMonth: 'Next month', selectStart: 'Select start date', selectEnd: 'Select end date' },
  pagination: { nav: 'Pagination', previous: 'Previous', next: 'Next', previousPage: 'Previous page', nextPage: 'Next page', page: 'Page {page}', pageOf: 'Page {page} of {total}' },
  select: { placeholder: 'Select an option', clear: 'Clear selection', none: 'No options found', search: 'Search…' },
  datepicker: {
    placeholder: 'Select a date', clear: 'Clear date', dialog: 'Choose date', previousMonth: 'Previous month', nextMonth: 'Next month', today: 'Today', selected: 'selected',
  },
  combobox: { placeholder: 'Search…', empty: 'No results', clear: 'Clear' },
  number: { decrement: 'Decrease value', increment: 'Increase value' },
  colour: { name: 'Color picker', hex: 'Hex color value', swatches: 'Color swatches', brands: ['Petrol', 'Green', 'Blue', 'Purple', 'Berry', 'Clay'], areas: ['Teal', 'Orange', 'Purple', 'Ochre', 'Blue', 'Pink'] },
  password: {
    placeholder: 'Enter password', show: 'Show password', hide: 'Hide password', strength: 'Password strength:', weak: 'Weak', fair: 'Fair', good: 'Good', strong: 'Strong',
    requirements: 'Password requirements', minLength: 'At least 8 characters', uppercase: 'One uppercase letter (A-Z)', lowercase: 'One lowercase letter (a-z)',
    digit: 'One digit (0-9)', symbol: 'One symbol (!@#$%^&*)', met: '(met)', notMet: '(not met)',
  },
  email: { placeholder: 'first.last@example.com', required: 'Email address is required', invalid: 'Please enter a valid email address' },
  upload: { accepted: 'Accepted:', maxSize: 'Max:', remove: 'Remove {name}', typeRejected: 'This file type is not accepted.', sizeRejected: 'This file is too large.' },
  tree: { expandAll: 'Expand all', collapseAll: 'Collapse all', expand: 'Expand', collapse: 'Collapse' },
  log: {
    clear: 'Clear', clearName: 'Clear log', copy: 'Copy all', copyName: 'Copy all lines', search: 'Search (/)', searchName: 'Search log', searchField: 'Search logs',
    searchPlaceholder: 'Search logs…', error: 'error', errors: 'errors', warning: 'warning', warnings: 'warnings', lines: 'lines', output: 'Log output', jump: 'Jump to bottom',
  },
  viewer: { markdown: 'Markdown', loading: 'Loading document…', fullscreen: 'Fullscreen', exitFullscreen: 'Exit fullscreen' },
  graph: {
    region: 'Dependency graph', zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Reset zoom', depth: 'Depth:', children: 'Children:', dependsOn: 'Depends on:', dependencies: 'Dependencies:',
  },
  states: { success: 'succeeded', warning: 'with warnings', danger: 'failed', neutral: 'pending' },
  gauge: { valueOf: '{value} of {max}' },
  chart: {
    points: (n: number) => (n === 1 ? '1 point' : `${n} points`), range: '{min} to {max}', trend: 'min {min}, max {max}, last {last}', axes: '{x} vs {y}',
    size: (rows: number, columns: number) => `${rows} rows by ${columns} columns`, values: 'values from {min} to {max}',
  },
  trend: { name: 'Last {n} months: min {min}, max {max}, last {last}' },
  copy: { copy: 'Copy', copied: 'Copied', announcement: 'Copied to clipboard', command: 'Copy code' },
  tags: { remove: 'Remove', suggestions: 'Suggestions', max: 'Maximum of {max} tags reached' },
  editor: {
    placeholder: 'Start typing…', rich: 'Rich', richTitle: 'Rich Text', markdown: 'MD', markdownTitle: 'Markdown', split: 'Split', splitTitle: 'Split View',
    markdownName: 'Markdown editor', words: 'words', characters: 'characters',
    actions: {} as Partial<Record<ToolbarAction, string>>,
    linkPrompt: 'Enter URL:',
    insert: {} as Partial<Record<ToolbarAction, string>>,
  },
  gallery: {
    dialog: 'Image lightbox', zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Reset zoom', download: 'Download', close: 'Close', previous: 'Previous image', next: 'Next image', image: 'Image',
  },
  table: { ascending: 'sorted ascending', descending: 'sorted descending', selectAll: 'Select all rows', selectRow: 'Select', selected: (n: number) => `${n} selected`, toActions: 'Go to the actions' },
  assignment: {} as Partial<AssignmentLabels>,
  targetBar: { value: 'Actual', forecast: 'Forecast', target: 'Budget' },
  termBand: {} as Partial<TermBandLabels>,
  barChart: { noValue: 'no costs yet' },
  board: { empty: 'Drop here', priority: 'Priority:', priorities: { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' } },
  calendar: {
    today: 'Today', day: 'Day', week: 'Week', month: 'Month', previous: 'Previous', next: 'Next', view: 'View', allDay: 'All day', noEvents: 'No visits', more: '+{count} more',
  },
  gantt: { today: 'Today' },
  heat: { less: 'Less', more: 'More' },
  funnel: { rate: '{rate}% continue' },
  search: { clear: 'Clear search' },
  stepper: { step: 'Step {n} of {m}: {label}', progress: 'Step {n} of {m}' },
  code: { digit: 'Digit {n} of {total}' },
  rating: { star: '{value} of {max} stars', count: '{count} ratings' },
  picture: { unavailable: 'Image not available' },
  notifications: {
    empty: 'No notifications', readAll: 'Mark all read', clearAll: 'Clear all', unread: 'Unread', dismiss: 'Dismiss notification:',
    justNow: 'Just now', minutes: '{n}m ago', hours: '{n}h ago', days: '{n}d ago',
  },
};

export type KitLabels = typeof kitEn;

export const kitDe: KitLabels = {
  dateRange: { placeholder: 'Von – bis wählen', clear: 'Zeitraum löschen', previousMonth: 'Vorheriger Monat', nextMonth: 'Nächster Monat', selectStart: 'Startdatum wählen', selectEnd: 'Enddatum wählen' },
  pagination: { nav: 'Seitennavigation', previous: 'Zurück', next: 'Weiter', previousPage: 'Vorherige Seite', nextPage: 'Nächste Seite', page: 'Seite {page}', pageOf: 'Seite {page} von {total}' },
  select: { placeholder: 'Bitte wählen', clear: 'Auswahl löschen', none: 'Keine Option gefunden', search: 'Suchen …' },
  datepicker: {
    placeholder: 'Datum wählen', clear: 'Datum löschen', dialog: 'Datum wählen', previousMonth: 'Vorheriger Monat', nextMonth: 'Nächster Monat', today: 'Heute', selected: 'ausgewählt',
  },
  combobox: { placeholder: 'Suchen …', empty: 'Keine Treffer', clear: 'Eingabe löschen' },
  number: { decrement: 'Wert verringern', increment: 'Wert erhöhen' },
  colour: { name: 'Farbauswahl', hex: 'Farbwert als Hexzahl', swatches: 'Farbfelder', brands: ['Petrol', 'Grün', 'Blau', 'Violett', 'Beere', 'Ton'], areas: ['Türkis', 'Orange', 'Violett', 'Ocker', 'Blau', 'Pink'] },
  password: {
    placeholder: 'Passwort eingeben', show: 'Passwort anzeigen', hide: 'Passwort verbergen', strength: 'Passwortstärke:', weak: 'Schwach', fair: 'Mittel', good: 'Gut', strong: 'Stark',
    requirements: 'Anforderungen an das Passwort', minLength: 'Mindestens 8 Zeichen', uppercase: 'Ein Großbuchstabe (A–Z)', lowercase: 'Ein Kleinbuchstabe (a–z)',
    digit: 'Eine Ziffer (0–9)', symbol: 'Ein Sonderzeichen (!@#$%^&*)', met: '(erfüllt)', notMet: '(nicht erfüllt)',
  },
  email: { placeholder: 'vorname.nachname@example.com', required: 'Bitte gib deine E-Mail-Adresse ein', invalid: 'Bitte gib eine gültige E-Mail-Adresse ein' },
  upload: { accepted: 'Erlaubt:', maxSize: 'Höchstens:', remove: '{name} entfernen', typeRejected: 'Dieser Dateityp ist nicht erlaubt.', sizeRejected: 'Diese Datei ist zu groß.' },
  tree: { expandAll: 'Alle öffnen', collapseAll: 'Alle schließen', expand: 'Öffnen', collapse: 'Schließen' },
  log: {
    clear: 'Leeren', clearName: 'Protokoll leeren', copy: 'Alles kopieren', copyName: 'Alle Zeilen kopieren', search: 'Suchen (/)', searchName: 'Protokoll durchsuchen', searchField: 'Protokoll durchsuchen',
    searchPlaceholder: 'Protokoll durchsuchen …', error: 'Fehler', errors: 'Fehler', warning: 'Warnung', warnings: 'Warnungen', lines: 'Zeilen', output: 'Protokollausgabe', jump: 'Zum Ende springen',
  },
  viewer: { markdown: 'Markdown', loading: 'Dokument wird geladen …', fullscreen: 'Vollbild', exitFullscreen: 'Vollbild beenden' },
  graph: {
    region: 'Abhängigkeiten der Aufgaben', zoomIn: 'Vergrößern', zoomOut: 'Verkleinern', reset: 'Zoom zurücksetzen', depth: 'Ebene:', children: 'Untergeordnet:', dependsOn: 'Hängt ab von:', dependencies: 'Abhängigkeiten:',
  },
  states: { success: 'gelaufen', warning: 'mit Warnungen', danger: 'fehlgeschlagen', neutral: 'ausstehend' },
  gauge: { valueOf: '{value} von {max}' },
  chart: {
    points: (n: number) => (n === 1 ? '1 Punkt' : `${n} Punkte`), range: '{min} bis {max}', trend: 'min. {min}, max. {max}, zuletzt {last}', axes: '{x} zu {y}',
    size: (rows: number, columns: number) => `${rows} Zeilen mal ${columns} Spalten`, values: 'Werte von {min} bis {max}',
  },
  trend: { name: 'Letzte {n} Monate: Minimum {min}, Maximum {max}, zuletzt {last}' },
  copy: { copy: 'Kopieren', copied: 'Kopiert', announcement: 'In die Zwischenablage kopiert', command: 'Befehl kopieren' },
  tags: { remove: 'Entfernen:', suggestions: 'Vorschläge', max: 'Höchstens {max} Schlagworte' },
  editor: {
    placeholder: 'Text eingeben …', rich: 'Formatiert', richTitle: 'Formatierter Text', markdown: 'MD', markdownTitle: 'Markdown', split: 'Geteilt', splitTitle: 'Geteilte Ansicht',
    markdownName: 'Markdown-Editor', words: 'Wörter', characters: 'Zeichen',
    actions: {
      bold: 'Fett', italic: 'Kursiv', underline: 'Unterstrichen', strikethrough: 'Durchgestrichen', h1: 'Überschrift 1', h2: 'Überschrift 2', h3: 'Überschrift 3', ul: 'Aufzählung',
      ol: 'Nummerierung', blockquote: 'Zitat', code: 'Code im Text', codeblock: 'Codeblock', link: 'Link einfügen', image: 'Bild einfügen', hr: 'Trennlinie',
    },
    linkPrompt: 'Adresse des Links (URL):',
    insert: {
      bold: 'fetter Text', italic: 'kursiver Text', underline: 'unterstrichener Text', strikethrough: 'durchgestrichener Text', h1: 'Überschrift 1', h2: 'Überschrift 2',
      h3: 'Überschrift 3', ul: 'Listeneintrag', ol: 'Listeneintrag', blockquote: 'Zitat', code: 'Code', codeblock: 'Code', link: 'Linktext', image: 'Bildbeschreibung',
    },
  },
  gallery: {
    dialog: 'Bildansicht', zoomIn: 'Vergrößern', zoomOut: 'Verkleinern', reset: 'Zoom zurücksetzen', download: 'Herunterladen', close: 'Schließen', previous: 'Vorheriges Bild', next: 'Nächstes Bild', image: 'Bild',
  },
  table: { ascending: 'aufsteigend sortiert', descending: 'absteigend sortiert', selectAll: 'Alle Zeilen auswählen', selectRow: 'Auswählen:', selected: (n: number) => `${n} ausgewählt`, toActions: 'Zu den Aktionen' },
  assignment: {
    poolHint: 'Element wählen und dann ein Feld, oder mit der Maus ziehen.', poolHintPicked: '{item} ausgewählt. Jetzt ein Feld wählen.', poolEmpty: 'Keine Elemente',
    allAssigned: 'Alle Elemente sind zugeordnet.', free: '{n} frei', showAll: 'Alle {n} anzeigen', showFree: 'Nur freie anzeigen', assignedCount: '{n} von {m} zugeordnet',
    searchEmpty: 'Keine passenden Elemente', search: 'Elemente suchen', used: 'Verwendet: {n}', required: 'Pflicht', placeholder: 'Element ablegen oder wählen', missing: 'Element wählen', target: 'Hier ablegen',
    targetReplace: '{item} ersetzen', blocked: 'Nicht zuordenbar', remove: '{item} aus {slot} entfernen', picked: '{item} ausgewählt. Feld wählen oder mit Escape abbrechen.',
    assigned: '{item} ist {slot} zugeordnet.', replaced: '{item} ist {slot} zugeordnet. {previous} ersetzt.', moved: '{item} von {from} nach {slot} verschoben.', movedReplaced: '{item} von {from} nach {slot} verschoben. {previous} ersetzt.', removed: '{item} aus {slot} entfernt.',
    cancelled: 'Auswahl abgebrochen.',
  },
  targetBar: { value: 'Ist', forecast: 'Prognose', target: 'Budget' },
  termBand: {
    range: 'Laufzeit {start} bis {end}', openEnd: 'Laufzeit seit {start}, unbefristet', openStart: 'Laufzeit bis {end}', startsBefore: 'beginnt vor dem gezeigten Zeitraum',
    runsOn: 'läuft über den gezeigten Zeitraum hinaus', before: 'vor dem gezeigten Zeitraum', after: 'nach dem gezeigten Zeitraum', today: 'heute {date}, {place}',
    todayBefore: 'vor Beginn der Laufzeit', todayWithin: 'innerhalb der Laufzeit', todayAfter: 'nach Ende der Laufzeit', noTerm: 'Keine Laufzeit',
  },
  barChart: { noValue: 'noch keine Kosten' },
  board: { empty: 'Hier ablegen', priority: 'Priorität:', priorities: { low: 'Niedrig', medium: 'Mittel', high: 'Hoch', urgent: 'Dringend' } },
  calendar: {
    today: 'Heute', day: 'Tag', week: 'Woche', month: 'Monat', previous: 'Zurück', next: 'Weiter', view: 'Ansicht', allDay: 'Ganztägig', noEvents: 'Keine Termine', more: '+{count} weitere',
  },
  gantt: { today: 'Heute' },
  heat: { less: 'Weniger', more: 'Mehr' },
  funnel: { rate: '{rate} % gehen weiter' },
  search: { clear: 'Suche löschen' },
  stepper: { step: 'Schritt {n} von {m}: {label}', progress: 'Schritt {n} von {m}' },
  code: { digit: 'Ziffer {n} von {total}' },
  rating: { star: '{value} von {max} Sternen', count: '{count} Bewertungen' },
  picture: { unavailable: 'Bild nicht verfügbar' },
  notifications: {
    empty: 'Keine Benachrichtigungen', readAll: 'Alle als gelesen markieren', clearAll: 'Alle löschen', unread: 'Ungelesen', dismiss: 'Benachrichtigung entfernen:',
    justNow: 'Gerade eben', minutes: 'vor {n} Min.', hours: 'vor {n} Std.', days: 'vor {n} T.',
  },
};
