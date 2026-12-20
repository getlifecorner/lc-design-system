# Sample world 088: Farnholm (attachment to design.md)

This is the content of `src/docs/sample-data.mdx`. Copy the values as they are; the page layout is in `design.md` §3. A person keeps one name in both languages. Every other text has a German and an English form.

## 1 Company

| | DE | EN |
|---|---|---|
| Name | Farnholm | Farnholm |
| In one line | Farnholm plant, baut und pflegt Dachgärten und grüne Innenhöfe. | Farnholm plans, builds and looks after roof gardens and green courtyards. |
| Product (the app) | Farnholm Projektraum (short: Projektraum) | Farnholm Workspace (short: workspace) |
| The product in one line | Das Team und seine Kundschaft verfolgen dort Projekte, Aufgaben, Rechnungen und Supportanfragen. | The team and its customers follow projects, tasks, invoices and support tickets there. |
| Start page headline | Alles, was eure Projekte am Laufen hält. | Everything that keeps your projects running. |
| Start page line | Mehr Grün fürs Dach. | More green for the roof. |
| Main action (short label) | Frühzugang anfragen (Frühzugang) | Request early access (Join early) |
| Services | Planung · Dachbegrünung · Innenhöfe · Bewässerung · Beleuchtung · Gartenpflege | Planning · Green roofs · Courtyards · Irrigation · Lighting · Garden care |
| Cost centres | 4711 Gartenpflege · 4712 Planung · 4713 Bau · 4714 Lager und Fuhrpark | 4711 Garden care · 4712 Planning · 4713 Construction · 4714 Yard and vehicles |

- **Reference date:** Tuesday, 17 November 2026 (DE: Dienstag, 17. November 2026). "Today" in a story is this day.
- **Currency:** EUR, DE `1.234,56 €`, EN `€1,234.56`. Dates: DE `17.11.2026`, EN `17 Nov 2026`.
- **Addresses:** web `farnholm.example`, API `api.farnholm.example`, email `first.last@example.com`. No phone numbers, no street addresses, no bank details.

## 2 People (the team)

| Name | Initials | Role DE | Role EN | Colour |
|---|---|---|---|---|
| Marlene Lindqvist | ML | Gründerin und Geschäftsführerin | Founder and managing director | `member-1` |
| Ben Ito | BI | Projektleiter | Project lead | `member-2` |
| Aylin Demir | AD | Landschaftsarchitektin | Landscape architect | `member-3` |
| Jonas Weber | JW | Bauleiter | Site manager | `member-4` |
| Nora Castellan | NC | Buchhalterin | Accountant | `member-5` |
| Ravi Menon | RM | Kundendienst | Customer support | `member-6` |
| Clara Bennett | CB | Gärtnerin | Gardener | `member-1` |
| Emil Sandoval | ES | Bewässerungstechniker | Irrigation engineer | `member-2` |

Two pairs share a colour on purpose: with more than six people the colours repeat, so initials and names carry the meaning. Signed-in user: Marlene Lindqvist. In a story with one person in English: Clara Bennett.

## 3 Customers

| DE | EN | Sector DE / EN | Contact |
|---|---|---|---|
| Hotel Morgenbucht | Hotel Morgenbucht | Hotel / Hotel | Ida Falk |
| Kontorhaus Ostkai | Ostkai Offices | Bürogebäude / Office building | Samuel Okoye |
| Stadtbücherei Talbrück | Talbrück City Library | Bibliothek / Library | Greta Sund |
| Wohnbau Halmgrund | Halmgrund Housing | Wohnungsgenossenschaft / Housing cooperative | Paul Adeyemi |
| Rösterei Rotkessel | Rotkessel Coffee Roasters | Café und Rösterei / Café and roastery | Lucia Ferrer |
| Tannlicht Lichtspiele | Tannlicht Cinema | Kino / Cinema | Theo Brandvold |

## 4 Projects

| DE | EN | Customer | Lead | Status DE / EN | Progress | Budget | Due |
|---|---|---|---|---|---|---|---|
| Dachgarten Morgenbucht | Morgenbucht roof garden | Hotel Morgenbucht | Ben Ito | In Umsetzung / In progress | 72 % | 84.000,00 € | 18.12.2026 |
| Innenhof Ostkai | Ostkai courtyard | Kontorhaus Ostkai | Aylin Demir | In Planung / Planning | 25 % | 46.500,00 € | 31.03.2027 |
| Lesegarten Talbrück | Talbrück reading garden | Stadtbücherei Talbrück | Jonas Weber | Abgeschlossen / Completed | 100 % | 31.200,00 € | 30.09.2026 |
| Gründach Halmgrund | Halmgrund green roof | Wohnbau Halmgrund | Jonas Weber | Verzögert / Delayed | 48 % | 128.000,00 € | 11.12.2026 |
| Terrasse Rotkessel | Rotkessel terrace | Rösterei Rotkessel | Aylin Demir | Angebot / Proposal | 0 % | 18.900,00 € | 15.04.2027 |

Budget total: 308.600,00 €.

## 5 Tasks

| DE | EN | Project | Assignee | Status DE / EN |
|---|---|---|---|---|
| Traglast des Dachs prüfen lassen | Have the roof load checked | Dachgarten Morgenbucht | Jonas Weber | Erledigt / Done |
| Pflanzplan abstimmen | Agree the planting plan | Dachgarten Morgenbucht | Aylin Demir | Erledigt / Done |
| Hochbeete bestellen | Order the raised beds | Dachgarten Morgenbucht | Ben Ito | In Arbeit / In progress |
| Beleuchtung auswählen | Choose the lighting | Dachgarten Morgenbucht | Ben Ito | Offen / To do |
| Bestand aufmessen | Survey the courtyard | Innenhof Ostkai | Aylin Demir | Erledigt / Done |
| Bewässerung planen | Plan the irrigation | Innenhof Ostkai | Emil Sandoval | In Prüfung / In review |
| Abschlagsrechnung senden | Send the interim invoice | Innenhof Ostkai | Nora Castellan | Offen / To do |
| Pflegevertrag anbieten | Offer a maintenance contract | Lesegarten Talbrück | Ravi Menon | In Arbeit / In progress |
| Substrat liefern lassen | Have the substrate delivered | Gründach Halmgrund | Jonas Weber | In Arbeit / In progress |
| Kran für Montag buchen | Book the crane for Monday | Gründach Halmgrund | Jonas Weber | Offen / To do |
| Abdichtung abnehmen | Sign off the waterproofing | Gründach Halmgrund | Emil Sandoval | In Prüfung / In review |
| Angebot für die Terrasse schreiben | Write the terrace proposal | Terrasse Rotkessel | Aylin Demir | Offen / To do |

## 6 Invoices

The number is the same in both languages with the prefix `RE` (DE) or `INV` (EN). Payment is due after 30 days.

| Number | Customer | Amount | Date | Status DE / EN |
|---|---|---|---|---|
| RE-2026-0405 | Stadtbücherei Talbrück | 12.480,00 € | 01.09.2026 | Bezahlt / Paid |
| RE-2026-0406 | Stadtbücherei Talbrück | 18.720,00 € | 02.10.2026 | Bezahlt / Paid |
| RE-2026-0407 | Hotel Morgenbucht | 25.200,00 € | 05.10.2026 | Bezahlt / Paid |
| RE-2026-0408 | Wohnbau Halmgrund | 38.400,00 € | 12.10.2026 | Überfällig / Overdue |
| RE-2026-0409 | Tannlicht Lichtspiele | 1.240,50 € | 19.10.2026 | Offen / Open |
| RE-2026-0410 | Hotel Morgenbucht | 29.400,00 € | 02.11.2026 | Offen / Open |
| RE-2026-0411 | Rösterei Rotkessel | 890,00 € | 09.11.2026 | Offen / Open |
| RE-2026-0412 | Kontorhaus Ostkai | 11.625,00 € | 16.11.2026 | Entwurf / Draft |

Totals: paid 56.400,00 €, open 31.530,50 €, overdue 38.400,00 €, draft 11.625,00 €.

## 7 Support tickets

| ID | DE | EN | Customer | Priority DE / EN | Status DE / EN |
|---|---|---|---|---|---|
| #2041 | Bewässerung läuft nachts zweimal | Irrigation runs twice at night | Hotel Morgenbucht | Hoch / High | In Arbeit / In progress |
| #2042 | Wegplatte am Eingang locker | Loose paving slab at the entrance | Stadtbücherei Talbrück | Hoch / High | Offen / Open |
| #2043 | Zugang zum Projektraum fehlt | No access to the workspace | Kontorhaus Ostkai | Mittel / Medium | Gelöst / Solved |
| #2044 | Rechnung bitte an die neue Anschrift | Please send the invoice to our new address | Wohnbau Halmgrund | Niedrig / Low | Gelöst / Solved |
| #2045 | Hochbeet 3 entwässert nicht | Raised bed 3 does not drain | Stadtbücherei Talbrück | Mittel / Medium | In Arbeit / In progress |
| #2046 | Außenleuchte flackert | Outdoor light flickers | Tannlicht Lichtspiele | Mittel / Medium | Offen / Open |
| #2047 | Wie kommen die Gräser durch den Winter? | How do the grasses get through the winter? | Rösterei Rotkessel | Niedrig / Low | Offen / Open |
| #2048 | Pflegetermin verschieben | Move the maintenance visit | Hotel Morgenbucht | Niedrig / Low | Wartet auf Antwort / Waiting for a reply |

## 8 App destinations

| DE | EN | Icon | Route | Shows |
|---|---|---|---|---|
| Übersicht | Overview | `home` | `/` | greeting, what is due, figures, latest activity |
| Projekte | Projects | `folder` | `/projects` | project list, then a detail page with tasks, files and people |
| Aufgaben | Tasks | `check-circle` | `/tasks` | board and list |
| Kunden | Customers | `users` | `/customers` | customers, contacts, maintenance contracts |
| Dokumente | Documents | `file-text` | `/documents` | plans, delivery notes, contracts |

Under "Mehr" / "More": Rechnungen / Invoices (`wallet`, `/invoices`), Support (`/support`), Einstellungen / Settings (`/settings`). "Rechnungen" is not one of the five because it is 66.7 px wide at 11 px and a five-item bar at 360 px holds 61 px per label; "Dokumente" (61.3 px) is the widest label that fits.

## 9 Other recurring content

| Topic | DE | EN |
|---|---|---|
| File import | Lieferscheine importieren; `lieferschein-2026-11.pdf` | Import delivery notes; `delivery-note-2026-11.pdf` |
| Contracts | Pflegevertrag, Maschinenwartungsvertrag, Gewächshaus-Mietvertrag | maintenance contract, machine service contract, greenhouse lease |
| Suppliers | Baustoffgroßhandels-AG, Baumschule Immergrund | Immergrund Nursery |
| Monthly close | Monatsstand Oktober 2026 (project costs, frozen once a month) | October 2026 closing |
| Invitation | Aylin Demir möchte beitreten | Aylin Demir would like to join |

## 10 Extreme lengths

| Use for | Text | Characters |
|---|---|---|
| Longest person | Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth | 51 |
| Long greeting | Hallo, Marlene-Wilhelmine / Hello, Marlene-Wilhelmine | 25 |
| Long customer | Kanzlei Lindenthal-Sonnenberger-Abendroth | 41 |
| Longest customer | Kanzlei Lindenthal-Sonnenberger-Abendroth und Partner | 53 |
| One word, long | Projektteammitgliederverwaltung | 31 |
| One word, longer | Dachgartenpflegedienstleistungsvereinbarung | 43 |
| One word, longest | Dachbegrünungskategorienverwaltungseinstellungen | 48 |
| Shortest person | Ben Ito | 7 |
