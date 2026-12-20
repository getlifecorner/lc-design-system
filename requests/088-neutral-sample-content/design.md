# Design 088: Neutral sample content across the kit's public texts

- **Status:** ready
- **Spec:** [spec.md](spec.md) — AC-1 … AC-21
- **Attachments:** [sample-world.md](sample-world.md) (all names and data, DE and EN), [sample-assets/](sample-assets/) (7 finished SVG files)

## 1. Approach

One fictional company, **Farnholm** (plans, builds and looks after roof gardens and green courtyards), replaces every consumer theme. It has projects, tasks, customers, invoices and support tickets, and an app with a start page, dashboard, project list, detail page and settings, so a later demo app can use the same data.

| Decision | Reason |
|---|---|
| Names checked as invented on 2026-12-20: `farnholm`, `morgenbucht`, `rotkessel`, `ostkai`, `halmgrund`, `tannlicht`, `talbrueck` and `immergrund` don't exist as `.de` or `.com` domains (DNS: NXDOMAIN), and Wikipedia has no company or place with the full names | AC-3. No general web search was available, so a small unlisted business can't be ruled out. People are common name parts; any match is chance |
| Stories keep literal strings; there is no shared data module | *Show code* and the MCP snippets stay readable; the page is the single source, the guard keeps it |
| Logo and figure are static files in a new folder `.storybook/sample/`, served as `/sample/` | Short, readable snippets (`logoSrc="/sample/logo.svg"`); outside `src/assets`, so it can't ship (AC-6) |
| `logo/`, `character/` and `character-svg/`: exempt from N3 only. Provenance and "household" go there too (`.ts` comments, stories) | AC-21 wants 0 hits of N1, N2, N4 and P in `components.json`, which holds both entries. Brand, assets, defaults and poses stay |
| `Acme` leaves `header`, `sidenav`, `table`, `select` and `input`; it stays in `logo/` as the placeholder for "your own brand" | One company in the sample content; the brand folder is a non-goal |
| Real companies used as sample data go as well: banks, SAP, USU, Netflix, REWE, Deutsche Bahn, Allianz, Stadtwerke, and *Sarah Connor* (a singer's stage name) | Same reason as AC-3. Products the kit integrates or explains stay (Google sign-in, GitHub, Apple keys, card brands) |
| Single generic names stay in one-off form values (Alex Example, John Doe). Two or more people in one story come from the team | spec, *Assumptions* |

**Suggested order:** (1) page, assets, `staticDirs`, `storySort`; (2) script for provenance and "since" over S; (3) script for the fixed strings of §7 (cast, company, fixtures); (4) story content by hand, file by file; (5) CHANGELOG; (6) guard; (7) compare with the baselines. Commit after each step, so a script can be repeated.

## 2. Public API

None. No input, output, slot, hook, token or type changes (AC-15).

| Story-only file (`libs/angular-ui-kit/.storybook/sample/`) | Size | Use |
|---|---|---|
| `logo.svg`, `logo-dark.svg` | 485 × 100, the built-in lockup's ratio, so every logo box keeps its size | `logoSrc`, `logoDarkSrc`, `logoSrcWidth="485"`, `logoSrcHeight="100"` |
| `mark.svg`, `mark-dark.svg` | 64 × 64 | `logoEmblemSrc`, `logoDarkEmblemSrc`, `logoEmblemSrcWidth="64"`, `logoEmblemSrcHeight="64"`; `src` of a square avatar |
| `figure.svg` | 100 × 100, feet at y 87.5 like the standing poses | horizon and light areas, both themes: `<img src="/sample/figure.svg" alt="">` |
| `figure-on-dark.svg` | same | on `lc-hero` bands and dark glass |
| `portrait.svg` | 96 × 96 | a person's photo in `lc-avatar` and `userAvatarSrc` |

`main.ts`: add `{ from: './sample', to: '/sample' }` to `staticDirs`. Header stories without `logo="full"` need the four emblem inputs, sidenavs with `showLogo` need all eight; put them into one `const` per story file and, for args-driven stories, into `meta.args`. To change (template tags, args-driven stories come on top): 41 headers without an own logo (`header` 29, `app-shell` 7, `sidenav` 3, `footer` 1, `page-header` 1), 8 sidenavs with `showLogo` (`sidenav` 7, `sidenav-placeholder` 1), 14 figures (`horizon` 5 with the docs text, `area-map` 5, `app-shell` 2, `hero` 1, `device-frame-notes` 1), 9 emblem images (`avatar` 8, `header` 1). *Custom Logo With Sizes* uses the same files; its text then says 4.85:1 and 116 × 24 px (measure it).

**Provenance form (AC-9):** the only form is `since X.Y` or `since X.Y.Z`: `Since 3.40: …` at the start of a sentence, `(since 3.40)` after the thing it describes.

| Old | New |
|---|---|
| `3.40 (request 060, life-os G-HV2): shows …` · `3.50: …` | `Since 3.40: shows …` · `Since 3.50: …` |
| `(3.55, G-OP12)` · `(3.29)` | `(since 3.55)` · `(since 3.29)` |
| `(3.59, request 082 X-1, WCAG 1.4.1)` | `(since 3.59, WCAG 1.4.1)` |
| `(G-WL1)` in a display `name` (27 names) | dropped; the export name and the ID stay |
| "life-os shows this on Today" | the use, without who: "a greeting at the top of a dashboard" |

"Up to 3.43", "before 3.44", "in 3.11.2" for behaviour and "New in 3.8" in the README stay. About 2,600 lines outside the CHANGELOG lack "since", so script this.

## 3. Anatomy and layout: `src/docs/sample-data.mdx`

`<Meta title="Sample Company" />` → `sample-company--docs`. `storySort`: after the `Design Tokens` group, before `Components`.

```
360 px (content 280)                         from 1024 px (content max 1000)
# Sample Company                             # Sample Company
Lead: who it is for, how to use it           Lead
┌ rule box: "Take names from here. A         ┌ rule box ───────────────────────────┐
│ new one: add it here first." ┐             └─────────────────────────────────────┘
[logo] [mark] [figure]  (wraps, gap 16)      [logo]  [mark]  [figure]
## Company     ┌─ scroll region ─►           ## Company      full-width table
## People      │ table, min 560 px           ## People       full-width table
## Customers … └ own horizontal scroll       ## Customers …
```

| Element | Rule |
|---|---|
| Sections (`h2`) | Company · People · Customers · Projects · Tasks · Invoices · Support tickets · App destinations · Other content · Extreme lengths · Rules for contributors, in this order, with the data of `sample-world.md` §1–§10 |
| Every table | inside `<div role="region" aria-label="…" tabIndex={0} style={{ overflowX: 'auto' }}>` with blank lines around the Markdown table; table `min-width: 560px`. Without the wrapper the existing pages are 571–762 px wide at 360; with it 360 (measured on *Full-Height Pages*: 609 → 360) |
| Code samples | only inline code on this page: a `pre` also widens the page at 360 |
| People table | first column a 24 px dot in `var(--color-member-N)` with the initials as text beside it, not on it |
| Rules for contributors | names come from here; German and English both; German at least as long as the text it replaces; provenance is only "since X.Y"; no real company, no bank details, no phone numbers; IDs never look like a gap ID (two letters, hyphen, one to three digits) |

## 4. States

Only overflow applies: the extreme lengths in §8. Loading, empty and error stories keep their state and change their words.

## 5. Theming

No token changes. Contrast of the drawings (decorative except the logo, WCAG formula):

| Drawing | `#ffffff` | `#f6fafb` | `#0f1c26` | band `#0f5e74` |
|---|---|---|---|---|
| `figure.svg` crown `#208497` / pot `#7c5cc4` | 4.37 / 5.02 | 4.16 / 4.78 | 3.96 / 3.45 | 1.67 / 1.46: use the on-dark file |
| `figure-on-dark.svg` `#84c7d4` / `#b9a3f0` | — | — | 9.14 / 7.87 | 3.86 / 3.33 |
| `logo.svg` word `#1f2937`, `logo-dark.svg` word `#e5e7eb` | 14.68 | 13.97 | 13.97 (dark file) | 5.90 (dark file) |

## 6. Accessibility

- Logo: `logoAlt="Farnholm"`, or the title names it; `homeAriaLabel="Farnholm – Startseite"` / `"Farnholm – home"`.
- Figure: always `alt=""`. This replaces `lc-character`, which had no `alt=` in the story source, so the AC-19 count of `alt=` rises by one per figure in `horizon`, `app-shell`, `area-map`, `hero` and `device-frame-notes`. List these in `build.md`; every other count stays equal.
- Photo: `alt` is the person's name. Initials always match the name beside them; `Menü für <name>, <initials>` stays.
- `lang` attributes stay. Scroll regions on the page are focusable and named.

## 7. Texts: old theme → new

Old names appear here only because this file is not public. Same language, same place, same length class.

| # | Old theme | New DE | New EN |
|---|---|---|---|
| 1 | LifeCorner as app title, brand or alt | Farnholm | Farnholm |
| 2 | Finance Intelligence (title) | Farnholm Projektraum | Farnholm Workspace |
| 3 | USM X, letter X, *Customizing* | Farnholm, letter F, Einstellungen | Farnholm, F, Settings |
| 4 | Acme …, Tenant Acme Corp | Wohnbau Halmgrund | Halmgrund Housing |
| 5 | Johanna Apfelbaum (JA) | Marlene Lindqvist (ML) | same |
| 6 | Johanna Müller (JM) | Nora Castellan (NC) | same |
| 7 | Tom Ek (TE) | Ben Ito (BI) | same |
| 8 | Lena Brandt, Lena Morgen (LB, LM) | Aylin Demir (AD) | same |
| 9 | Sarah Connor, Sarah Miller (`sarah@…`) | Clara Bennett (`clara.bennett@…`) | same |
| 10 | Other Müllers; lists such as Anna Schmidt, Ben Weber, David Klein | the team, in page order | same |
| 11 | "Müller & Söhne" (special characters) | „Falk & Söhne“ | "Falk & Sons" |
| 12 | Guten Abend / Good morning, Johanna | Guten Abend, Marlene | Good morning, Marlene |
| 13 | Unser Haushalt (subtitle) | Team Dachgärten | The roof garden team; at 200 % text "Roof garden team" (r1) |
| 14 | Familie Apfelbaum-… (und Freunde) | Kanzlei Lindenthal-Sonnenberger-Abendroth (und Partner) | same |
| 15 | Household, members, roles in it | Projektraum, Mitglieder | workspace, members |
| 16 | Wie heißt euer Haushalt? · Noch kein Haushalt | Wie heißt euer Projektraum? · Noch kein Projektraum | What is your workspace called? · No workspace yet |
| 17 | Invite your partner; invitation on its way | Lade jemanden aus deinem Team ein | Invite someone from your team |
| 18 | Approval by the household | Wartet auf die Freigabe durch die Kundschaft | Waiting for the customer to approve |
| 19 | Today (Heute) as page or destination | Übersicht | Overview |
| 20 | Destinations Heute, Verträge, Finanzen, Dokumente, Haushalt | Übersicht, Projekte, Aufgaben, Dokumente, Kunden | Overview, Projects, Tasks, Documents, Customers |
| 21 | Two destinations Today, Household | Übersicht, Projekte | Overview, Customers |
| 22 | *Finance Destination* (`wallet`) | Übersicht, Rechnungen, Kunden | — |
| 23 | Routes `/household/members`, `/finanzen/konten/…` | `/projects/members`, `/rechnungen/…` | same |
| 24 | Bank accounts with balance (Girokonto, Tagesgeld, Depot …) | projects with budget (§4 of the page) | same |
| 25 | Account holder, bank, balance columns | Projektleitung, Kundschaft, Budget | Lead, customer, budget |
| 26 | Sparkasse · DE12 •••• 4711 | Rösterei Rotkessel · RE-2026 ••• 0412 | … INV-2026 ••• 0412 |
| 27 | Bank transactions, "booked from the household account" | Buchungen auf ein Projekt | costs booked to a project |
| 28 | Statement import (Kontoauszüge importieren / hochladen) | Lieferscheine importieren / hochladen | Import / upload delivery notes |
| 29 | Months with a bank statement (`month-grid`; Auszug, Auszüge) | Monate mit Lieferschein; Schein, Scheine | months with a delivery note; note, notes |
| 30 | Contracts found from direct debits | Pflegeverträge werden aus den Projekten übernommen. | Maintenance contracts are taken from the projects. |
| 31 | Insurance, electricity, streaming, gym, rent as contracts | Pflegevertrag, Maschinenwartungsvertrag, Gewächshaus-Mietvertrag | maintenance contract, machine service contract, greenhouse lease |
| 32 | Electricity: higher debit; cancel by 31 January | Substrat: höherer Preis; Angebot gilt bis 31. Januar | Substrate: higher price; offer ends 31 January |
| 33 | Stadtwerke, Allianz, REWE, Netflix, Deutsche Bahn | Baumschule Immergrund, Baustoffgroßhandels-AG | Immergrund Nursery |
| 34 | Share health bookings? | Projektbuchungen freigeben? | Share project bookings? |
| 35 | Other adults in the household see them | Andere Mitglieder im Projektraum sehen sie | Other members of your workspace see them |
| 36 | Household book, categories, kitty, chores | Projektbuch, Pflanzenschutzkategorie, Baustellenkasse, Baustellenaufgaben | project book, category, petty cash, site tasks |
| 37 | Waitlist: Auf die Warteliste, short "Warteliste" | Frühzugang anfragen, "Frühzugang" | Request early access, "Join early" |
| 38 | Waitlist sentence in a hero link | Frag jetzt deinen frühen Zugang dazu an | Ask for your early access now |
| 39 | "The waitlist is open." | Der Frühzugang ist offen. | Early access is open. |
| 40 | Alles, was deine Familie am Laufen hält. | Alles, was eure Projekte am Laufen hält. | Everything that keeps your projects running. |
| 41 | Weniger Papierkram. · Lightweight, private, yours | Mehr Grün fürs Dach. | Planned, built, cared for |
| 42 | Verträge, Fristen und Kosten an einem Ort, mit Quelle | Aufgaben, Fristen und Kosten an einem Ort, mit Plan | Tasks, deadlines and costs in one place |
| 43 | `area-map`, built and next: Haushalt und Mitglieder, Konten; Verträge und Versicherungen, Dokumente und Briefe, Haushaltsbudget | Projekte und Mitglieder, Kunden; Angebote und Pflegeverträge, Pläne und Lieferscheine, Baustellenbudget | Projects and members, Customers; Proposals and contracts, Plans and delivery notes, Site budget |
| 44 | `area-map`, later: Zuhause und Auto, Gesundheit Fitness Ernährung, Wichtige Menschen, Einkäufe | Lager und Fuhrpark; Bewässerung, Licht, Bepflanzung; Wichtige Kontakte; Material | Yard and vehicles; Irrigation, lighting, planting; Key contacts; Material |
| 45 | Usable by you and AI; what an AI may read | Verbunden, für dich und dein Team nutzbar; wer was lesen darf | Connected, usable by you and your team; who may read what |
| 46 | Edu as guide or greeting | hint card in the company's words, `figure.svg` | same |
| 47 | Assistant connected, Claude-App, Claude Code as connected apps | Kalender-App, Buchhaltungs-App | calendar app, accounting app |
| 48 | `claude mcp add lifecorner …` | `portal tool add farnholm …` (§8) | same |
| 49 | Cockpit, Finanz-Controlling Cockpit | Übersicht, Farnholm Projektsteuerung | Overview, Farnholm Project Control |
| 50 | Fragen (AI question page) | Support | Support |
| 51 | Datenlandkarte, Objekttypen, Klassen | Projektlandkarte, Projektarten, Pflanzen | project map, project types, plants |
| 52 | SAP-Ist, SAP-Plan, SAP CO, USU Service Management | Ist-Werte, Planwerte, Kostenrechnung, Farnholm Servicekatalog | actuals, plan, cost accounting, Farnholm service catalogue |
| 53 | Rechenzentrum, Netze, Telefonie, Arbeitsplatz as services | Dachbegrünung, Bewässerung, Beleuchtung, Gartenpflege | Green roofs, Irrigation, Lighting, Garden care |
| 54 | USM-1209 Zeitbuchung | FH-1209 Zeiterfassung | FH-1209 time tracking |
| 55 | Specs & Epics, Git repository, agent steps | Pläne & Aufgaben, Projektordner; Anfrage → Planung → Bau → Abnahme | Plans & Tasks, project folder; Request → Planning → Build → Handover |
| 56 | `/usmx/` base path in `bundle-size.mdx` | — | `/portal/` |

These stay, because they are business terms Farnholm uses: Kostenstelle, Umlage, Leistungsverrechnung, Budget, Plan/Ist, Rechnung, Lieferant, Monatsstand, Fassung, Freigabe, Passkey, and the figures in charts and tables. Developer content stays too: build and deploy logs, PR numbers, TypeScript.

**CHANGELOG:** drop the `Gap IDs:` sentences and consumer names; "for life-os's statement import" becomes "for a file import". Keep the numbers, component names and API-break notes. The kit's former names stay. Never touch headings or bullet counts (AC-11, AC-12). Sample strings quoted in an entry change like the story.

## 8. Stories

No story is added, removed or renamed by ID; 27 display names lose their gap ID, *Reserved right column (desktop, Household)* becomes *(desktop, Projects)*. New entry: `sample-company--docs`.

**Length fixtures (AC-18).** Width in px at 600 16 px.

| Fixture (where) | Old | New | Chars | Width |
|---|---|---|---|---|
| Longest name (`app-shell`, `header`, `avatar-group`, `list`) | Johanna-Friederike Apfelbaum-Kieselbacher-Morgentau | Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth | 51 → 51 | 429.7 → 427.5 |
| Long subtitle (`header`, `app-shell`) | Familie Apfelbaum-Kieselbacher-Morgentau | Kanzlei Lindenthal-Sonnenberger-Abendroth | 40 → 41 | 335.1 → 341.1 |
| Large-text greeting (`page-header`) | Hallo, Johanna-Friederike | Hallo, Marlene-Wilhelmine | 25 → 25 | 195.3 → 199.0 |
| its title and action | Haushalt · Einladen / Household · Invite | Projekte · Einladen / Customers · Invite | 8 → 8 / 9 → 9 | 67.6 → 63.0 / 81.7 → 82.9 |
| its sign-in title | Bei LifeCorner anmelden / Sign in to LifeCorner | Im Projektraum anmelden / Sign in to the portal (r1) | 23 → 23 / 21 → 21 | word 80.3 → 92.9 |
| One word (`sidenav`, `textarea`) | Haushaltsmitgliederverwaltung | Projektteammitgliederverwaltung | 29 → 31 | 237.7 → 253.9 |
| One word (`page-header` *Secondary at every level*, 20 px; r1) | Haushaltsmitgliederverwaltung | Projektmitgliedereinstellungen | 29 → 30 | 296.5 → 289.9 |
| … + einstellungen (`drawer`) | Haushaltsmitgliederverwaltungseinstellungen | Projektteammitgliederverwaltungseinstellungen | 43 → 45 | — |
| Longest word (`disclosure`) | Haushaltsbuchkategorienverwaltungseinstellungen | Dachbegrünungskategorienverwaltungseinstellungen | 47 → 48 | 389.9 → 406.4 |
| `markdown`, `description-list` | Rechenzentrumsdienstleistungsvereinbarung | Dachgartenpflegedienstleistungsvereinbarung | 41 → 43 | — |
| `list` | Instandhaltungsrücklagenverwaltung Rechenzentrumsinfrastruktur | … Dachbewässerungsinfrastruktur | 62 → 64 | — |
| `note`, `card` | Hausratversicherung · Fitnessstudio-Vertrag | Maschinenwartungsvertrag · Gewächshaus-Mietvertrag | 19 → 24 · 21 → 23 | — |
| Soft hyphen (`app-shell`, `bottom-nav`) | Haushalts\u00ADübersicht | Bauprojekt\u00ADübersicht | 18 → 19 | — |
| Wohngemeinschaft (in the URL) | `wohngemeinschaft-mueller-schmidt` | `stadtbuecherei-talbrueck-lesegarten-ost` | 32 → 39 | — |
| `copy-field` | no account number today (checked); command `claude mcp add lifecorner …` | `portal tool add farnholm https://example.com/api/tools` | 48 → 54 | — |

`LONG_COMMAND` (240 → 240, last unbroken part 78 → 81) and `WRAP_COMMAND` (400 → 400, 238 → 241):

```
portal tool add --transport http --scope team --client-id 3f9c2a7e-5b1d-4e8a-9c0f-2d6b8a1e7f43 --callback-port 33418 --header X-Farnholm-Locale:de-DE farnholm https://api.farnholm.example/v1/customers/stadtbuecherei-talbrueck-lesegarten-ost
/features/projektlisten,aufgaben,kalender,notizen,dokumente,kontakte,bepflanzungsplan,bewaesserung,rechnungen,erinnerungen,vertragsverwaltung,lieferscheine,post
```

**FAQ (`disclosure`)**, question and answer, characters old → new:

| DE | EN |
|---|---|
| unchanged question · Nur du und die Menschen, die du in euren Projektraum einlädst. Wir lesen deine Daten nicht und verkaufen sie nicht. (113 → 115) | unchanged question · Only you and the people you invite to your workspace. We neither read nor sell your data. (89 → 89) |
| Was kostet Farnholm nach der Testphase? (36 → 39) · Während der Testphase ist der Projektraum kostenlos. Danach gibt es einen Basistarif ohne Kosten und einen Tarif für Teams mit mehr Bedarf. (129 → 139) | What does Farnholm cost after the trial period? (41 → 47) · The workspace is free during the trial period. After it there is a free basic plan and a paid plan for teams that need more. (121 → 124) |
| Muss ich meinen Kalender verbinden? (34 → 35) · Nein. Du kannst Termine, Fristen und Kosten auch von Hand eintragen. Die Verbindung zum Kalender ist freiwillig. (109 → 112) | Do I need to connect my calendar? (29 → 33) · No. You can enter dates, deadlines and costs by hand. Connecting your calendar is entirely optional. (91 → 100) |
| Kann ich ihn mit meiner Kundin oder meinem Kunden zusammen nutzen? (60 → 66) · Ja. Lade sie oder ihn in euren Projektraum ein; ihr seht dann dieselben Aufgaben und Fristen. (91 → 93) | Can I use it with my customer? (29 → 30) · Yes. Invite them to your workspace; you then see the same tasks and the same deadlines. (82 → 87) |

Questions 5 and 6 and their answers stay.

**Bottom nav, *Five Destinations*:** at 360 px the label is 11 px and a column holds about 61 px. Measured: Übersicht 52.2, Projekte 44.4, Aufgaben 51.4, Kunden 40.5, **Dokumente 61.3**; Overview 49.9, Projects 44.1, Tasks 30.3, Customers 58.1, Documents 60.9. "Rechnungen" is 66.7 and would make every item 86 px high, so it sits under "Mehr". „Dokumente“ stays the limit case. Measure the gap between „Customers“ and „Documents“ again (was 2.8 px with „Household“) and the English break at 320 px, and write the new values into the story text.

## 9. Verification

### 9.1 Patterns and allowlist (final; the guard uses this block)

```js
// Remove ALLOW[key] from the line first, then test.
const PATTERNS = {
  N1: /\blife[- ]?os\b|finlig[ae]nce|finance[- ]intelligence|\blc[- ]factory\b|\busm[- ]?x|\busm\b|\busu\b|LifeCorner(?:'s)? (?:app|website|legal|screens?|shell)\b/i,
  N2: /Johanna|Apfelbaum|\bTom[ .]Ek\b|Lena (?:Brandt|Morgen)|\bMiller\b|M(?:ü|ue)ller|Kieselbacher|Morgentau|Wohngemeinschaft|Sarah Connor|\bsarah@|Sparkasse|Volksbank|Kreditbank|\bDKB\b|comdirect|Hanseatic Bank|Schwäbisch Hall|'ING'|\bING (?:Bank|·)|\bSAP\b|Netflix|\bREWE\b|Deutsche Bahn|Allianz|Stadtwerke/i,
  N3: /(?<!@)\blife[- ]?corner\b|\bEdu\b/i,
  N3S: /<lc-(?:logo|character)\b|\b(?:Logo|Character)Component\b/, // stories only
  N4: /\bIBAN|Kontoausz[uü]g|bank statement|statement import|waitlist|wartelist|haushalt|household/i,
  N5: /life-cockpit/i,
  P1: /\b(?:LK|SI|ST|BA|AS|HV|WP|OP|KG|DS|CF|SS|WL|TD|CC|HS)-\d[0-9A-Za-z]*\b|\bG-[A-Z]*\d+\b|\b[DFKNOPQRSTX]-\d{1,3}[a-z]?\b|\bAC-\d+|\bADR-\d+|\bT\d{3}\b/,
  P2: /\brequests? 0\d{2}|\b(?:review|design|spec|finding|follow-ups?) (?:of )?0\d{2}\b|\b0\d{2}-[a-z]{1,2}\d+\b|\(0\d{2}(?=[ ,;:)])|\b0\d{2} (?:[A-Z]{1,2}-?\d|[CG]\b|§)/i,
  P3: /\bGap IDs?\b|\b[Gg]ap (?:G\b|row|register|list)|\brows? \d|-prove\b|designsprache|kit-gap|website-(?:home|screenshots|brief|one-pager)|\bconcept `|\bboards? t?\d|§ ?\d/,
};
const ALLOW = {
  N5: /design\.life-cockpit\.de|@life-cockpit\/angular-ui-kit|life-cockpit-(?:logo|emblem|angular-ui-kit)\w*|Life-Cockpit (?:logo|assets)/gi,
};
// N3 and N3S are not checked in logo/, character/, character-svg/, src/assets/README.md and CHANGELOG.md.
// Elsewhere outside stories a line passes when it names the kit's brand:
const N3_BRAND = /LifeCorner Design System|lc-logo|lc-character|character-svg|lifecorner-(?:logo|emblem)|LC_(?:LOGO|CHARACTER)_|lifecorner\.de/;
// In a story no N3 or N3S hit passes: write `lc-logo` and `lc-character` without the angle bracket in descriptions.
// Since-form (AC-9): such a version must follow "since" when `X.Y.0` or `X.Y.Z` is a CHANGELOG heading. Not checked in CHANGELOG.md.
const BARE_VERSION = /(?:^|(?<=['"`*/(-])|(?<=['"`*/-] ))\s*([23]\.\d{1,2}(?:\.\d{1,2})?)(?= \(|: |\)|, |;)/;
```

Scope S for the guard: `src/**/*.stories.ts`, `src/docs/*.mdx`, every other non-spec `.ts` in `src/lib` and `src/index.ts`, `src/styles/**/*.scss`, the three READMEs, `CHANGELOG.md` (475 files at 3.63.0). Also in S since review round 2: `src/lib/**/*.component.html`, because template comments ship in `fesm2022`. Not in S: specs, `src/testing/`, component styles, and the two partials `_sidenav-docked.scss` and `_sortable-head.scss` (compiled, not shipped).

Lines that hit at 3.63.0 (dry run of exactly this block):

| Pattern | stories | docs | other .ts | styles | READMEs | CHANGELOG |
|---|---|---|---|---|---|---|
| N1 | 570 (68) | 4 (2) | 198 (48) | 15 (7) | 2 (1) | 190 (1) |
| N2 | 197 (27) | 2 (1) | 8 (5) | 0 | 0 | 4 (1) |
| N3 | 106 (19) | 0 | 5 (3) | 2 (1) | 0 | 0 |
| N3S | 29 (7) | 0 | 0 | 0 | 0 | 0 |
| N4 | 234 (34) | 1 (1) | 19 (8) | 1 (1) | 1 (1) | 24 (1) |
| N5 | 1 (1) | 0 | 0 | 0 | 0 | 0 |
| P1 | 430 (70) | 1 (1) | 237 (85) | 45 (7) | 2 (2) | 270 (1) |
| P2 | 733 (77) | 1 (1) | 167 (56) | 31 (6) | 0 | 171 (1) |
| P3 | 542 (67) | 1 (1) | 247 (61) | 14 (4) | 0 | 217 (1) |
| since | 1,322 (93) | 17 (6) | 1,206 (130) | 50 (8) | 23 (1) | 0 |

Lines (files); 256 of 475 files change. `node tmp/story-shots/088/guard-dry-run.mjs [--list=N1]` runs the block above and lists the hits, so it also shows the progress while you work.

**Compared with the spec's starting patterns:** N1 adds `USM X`, `USMX`, `USM`, USU and "LifeCorner app/website"; N2 adds the real companies and Sarah Connor; P adds bare request numbers (`(066)`, `064 §5`), review findings (`N-6`, `X-7`), `rows 15`, `T365` and `§ 5`. `Row 1:` with a capital is a grid description and passes. No other exception was needed.

**Review list (AC-7), read by a person, not in the guard:** the spec's list plus `Partnerin|Gesundheit|Tagesgeld|Festgeld|Kreditkarte|Bausparvertrag|Streaming|Fitnessstudio|Hausrat|Stromvertrag|Rundfunkbeitrag|Lebensmittel|Cockpit|Datenlandkarte|\bfragen\b|\bquellen\b|\bF1\b|UX review|Papierkram|Claude`.

### 9.2 Baselines (3.63.0, commit `9afa40a`, `libs` and `tools` equal to the release)

All in `tmp/story-shots/088/`. Don't rebuild 3.63.0 for a comparison.

| What | Value | File |
|---|---|---|
| Storybook entries | 1,594: 1,456 stories, 138 docs entries | `baseline/index-ids.txt` (ID, type, title, name) |
| Package files | 454 (`npm pack --dry-run`, 3.63.0) | `baseline/pack-files.txt` |
| Unit tests | 481 suites, 8,746 passed, 8 skipped. The full run lost `bar-chart.label-layout` to a Jest worker crash (SIGSEGV, known from 087); alone it passes 30 of 30 | `tmp/088/baseline-test-full.log`, `baseline-test-lost-suite.log` |
| Manifest | 127 components, 1,456 stories, 975 snippets, 124 with props (1,595 inputs, 51 required, 30 models); `docs.json` 10 pages | `generate-components-manifest.mjs` |
| CHANGELOG | 155 headings, 446 `###`, 1,264 bullets, no link references | `git show a6cb636:…` |
| Shots | 5,824: every story at 360 and 1280 px, light and dark, `--full`, 0 errors | `baseline/shots/` |
| Layout per shot | page width, height, elements past their box, ellipses, characters | `baseline/layout.tsv` |

- Repeat the measurement with `--widths=360,1280 --full --measure="$(cat tmp/story-shots/088/measure-layout.js)"`, then `python3 tmp/story-shots/088/merge-layout.py <new.tsv> --against=tmp/story-shots/088/baseline/layout.tsv <logs>`: it prints only the breaches of AC-17.
- Already wider than 360 px, so not a finding: `heatmap--large-cells`, `scatter-plot--basic`, `--bubble-style`, `--multiple-series`, `icon--registered-icons`, `logo--sizes`, `money--sign-display`, `radio--sizes`, `header--app-shell-phone`.
- Not hash-stable without any change: the log viewer, most chat stories, `table--full-featured`, `--with-filtering`, `--with-pagination`, `scatter-plot--compact`, `app-shell--full-height-nav`. Judge these by `layout.tsv`.

### 9.3 Per criterion

| AC | How | Expected |
|---|---|---|
| 1 | `tmp/story-shots/088/docs-pages.js` as `--measure` on any story, with the ID changed to `sample-company--docs` (`story-shots` can't open a docs page, so it loads it in an iframe); light and dark | `sw` = 360 and 1280. The page is listed in `manifests/docs.json`: `components.json` holds components only |
| 2, 3 | page against `sample-world.md`; guard | 8 people, 6 customers, 5 projects, 12 tasks, 8 invoices, 8 tickets, 5 destinations; 0 hits |
| 4, 5, 9, 14, 20, 21 | guard; the same block over `components.json`, `docs.json`, `CHANGELOG.md`, `index.json` in `dist/storybook` | 0 hits outside the allowlist |
| 6 | `npm pack --dry-run --json` in `dist/libs/angular-ui-kit` against `pack-files.txt` | no difference |
| 7 | review list over the changed files | each hit is on the page or a business term |
| 8 | sorted `index.json` IDs against `index-ids.txt` | one new line, `sample-company--docs`; names may differ |
| 10 | manifest line and `npm run test:tools` | counts of §9.2 |
| 11, 12 | script over `git show a6cb636:libs/angular-ui-kit/CHANGELOG.md` and the new file | 155 headings, 446 `###`, 1,264 bullets; equal multisets per version |
| 13 | the 15 entries with the most removed words | review |
| 15 | `ts.transpileModule` without comments, per file; for a template: the file with every `<!-- … -->` emptied | identical |
| 16 | unit tests (rerun a suite lost to SIGSEGV alone and add it) | §9.2 plus the guard's |
| 17 | `story-shots` with `measure-layout.js` against `layout.tsv` | `sw` ≤ `iw`; `over` ≤ old; `h` within ±12 % |
| 18 | the stories of §8 at 360 and 1280 | `cut` equal, same line count, except the cases in *Changes after review round 1* |
| 19 | `alt=`, `aria-label=`, `lang=` per story file against `git show a6cb636:<file>` | equal, except the figures of §6 |

## Changes after review round 1 (2026-12-20)

The design was wrong in these points; the build was right to deviate.

| Where | Was | Now | Why |
|---|---|---|---|
| §8, `page-header` *Secondary at every level* | Projektteammitgliederverwaltung | Projektmitgliedereinstellungen | at 20 px the old choice needs two lines at 360 px; the new one is 289.9 of 290 px, one line |
| §8, English sign-in title at 200 % text | Sign in to the workspace | Sign in to the portal | three lines instead of two at 360 px |
| §7 row 13, at 200 % text | The roof garden team | Roof garden team | 246 of 240 px ended in an ellipsis; now 203.9 px |
| §9.3, AC-18 | same line count everywhere | the 51-character name may take one more line in the right column at 1280 px (seven `app-shell` stories, build.md deviation 3), and so may the chat answer in *Tool Drawer With Chat* at 360 px | "Lindqvist-Sonnenberger-" doesn't fit one 159 px line where "Apfelbaum-Kieselbacher-" did. The fixture still tests what it is for: it breaks at its hyphens, stays inside the card and has no ellipsis |
| §9.1, guard | missed a consumer's app name, its pages and its agent flow | add the patterns of review.md, finding 2 | the guard passed on texts the rule forbids |
| §9.3, AC-17 | layout numbers only | also: every `<img>` of a changed story has `naturalWidth > 0` | a broken image keeps its box, so `layout.tsv` can't show it (review.md, finding 1) |

## Changes after review round 2 (2026-12-20)

| Where | Was | Now | Why |
|---|---|---|---|
| §9.1, scope S | component templates not in S | `src/lib/**/*.component.html` in S | The spec assumes that template comments don't ship. They do: the built package has them as text in `fesm2022/*.mjs` and in the source maps (review.md, finding 9). The spec's own rule is "scope is what ships or is served" |
| §9.3, AC-15 | `*.component.html` unchanged | only the text inside `<!-- … -->` may change; every comment stays where it is | Angular drops comments when it compiles, so the rendered DOM is the same |
| §9.1, patterns | no pattern for a consumer's page in a comment, for `G1`, `obs. 9`, `review r1` or a path into another repository | add `N4c` and `P4` of review.md, finding 8 | 24 lines passed the guard |
