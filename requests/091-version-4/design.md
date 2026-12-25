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
| Font | The system's own |

## Principles for a component

One card per block and no card in a card. One filled main button per view, the others as outline. Colour says which area or project something belongs to, a dot with a word says its state. No text in capitals. A label stands 6 px above its field. A row of a list writes in the text of the density, a step below the title of its card.
