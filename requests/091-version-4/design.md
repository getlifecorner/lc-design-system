# Design 091: Version 4.0

What the owner decided in four rounds of examples, and what follows from it. The details are in the changelog (4.0.0), in *Guides/Moving to 4.0* and in *Design tokens*.

| Topic | Decision |
|---|---|
| Structure | Levels: a sheet, cards with a hairline, floating panels with a shadow |
| Corners | 12 px on controls, 20 px on cards (`--lc-radius`) |
| Messages | A card with a hairline, the icon in a box in the colour of the tone |
| Brand | One colour, `--lc-brand`; the kit computes the rest and holds the contrast |
| Frame | In the brand colour or light (`data-lc-frame`), the same in light and dark |
| Dark theme | A petrol blue with lighter cards; no black, no brown |
| Density | `compact` (42 px rows, 36 px controls) and `roomy`; 44 px to touch in both |
| Meaning | `tone` says what something means, `variant` which form it has |
| Forms | Signal Forms; `[formControl]`, `formControlName` and `[(ngModel)]` still work |
| Angular | 22 only; apps on 21 stay on 3.x |
| Lists | Load on scroll instead of pages, where a list is long |
| Brand elements of one product | The character and the horizon left the kit |
| Doubled components | One of each pair stays: alert (callout, error display), accordion (disclosure), donut chart (pie chart), progress ring (round progress bar), bar list (stage list), description list (field group) |
| No longer needed | `lc-area-map` left the kit |
| Bright grounds | A band in `warning` or with accent 2 or 4 is amber or orange under dark text, never a grey |
| Chosen | White on the brand colour inside an edge in `--lc-mark`; one box to tick for all; the pointer darkens a line and fills nothing |
| Locked | The whole control at `--lc-disabled-opacity`; an entry of a list that can't be chosen has the ink `--lc-ink-off`; never both |
| Font | The system's own |

## Names

One word for each concept, on every component that has the concept. Every name that changed is in *Guides/Moving to 4.0*, section 6, and a test binds that list to the command for the move.

| What | Rule |
|---|---|
| Accessible name | Ends in `AriaLabel`; the component's own is `ariaLabel`, that of a region that scrolls or of a landmark `regionLabel` |
| Visible text | Ends in `Label` or has the name of its role (`helperText`, `emptyMessage`) |
| Heading | `headingLevel`; 3 by default where the title is always a heading (card, list, accordion, empty state), elsewhere unset means no heading |
| Event about a part | Noun and verb in the present (`rowClick`, `cardMove`) |
| Event about the component | Past participle (`closed`, `dismissed`) |
| Two-way value | One event, `<name>Change`. `searchChange` waits for a pause in the typing, `queryChange` comes with every key |
| Side | `start` and `end` where it follows the reading direction, `left` and `right` for a place on the screen |
| Key | A value to choose has a `value`, an action or an item an `id` |
| Flag that shows something | Starts with `show` |
| Words for the values of a field | One object, `<field>Labels` |
| Something is being loaded | `loading`, `loadingLabel`; the text ends in an ellipsis where it shows, not where it is only read. On `lc-avatar` and `lc-picture` `loading` is the attribute of the image |
| CSS hook | `--lc-<component>-<part>-<state>-<property>`: `bg`, `fg` for the colour of a text, otherwise the CSS name written out. A hook without a property is the colour of that part (`--lc-sidenav-guide`) |

## Principles for a component

One card per block and no card in a card. One filled main button per view, the others as outline. Colour says which area or project something belongs to, a dot with a word says its state. No text in capitals. A label stands 6 px above its field. A row of a list writes in the text of the density, a step below the title of its card.
