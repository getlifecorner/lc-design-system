# Changelog

All notable changes to this project will be documented in this file.

## [4.3.1] - 2027-01-02

Long names and long labels keep to their own place: the names under a bar chart no longer lie over each other, and a field's label no longer runs into the field beside it. A closed `lc-combobox` takes nothing that nobody saw, and the collapse button of `lc-sidenav` stays in its rail at 200 % text. Charts show more of their values on a phone, and none that a column beside it cuts off. No API breaks.

### Fixed

- **`lc-bar-chart`, names that would touch**: in a vertical chart with `labelLayout="axis"`, the default, a long name ends in "…", or only every second, third, … column keeps its name, as in `lc-stacked-bar-chart` since 4.3. Twelve names of about 20 letters lay over each other in 58 places at 360 px, 22 at 768 and 12 at 1280; now in none, also with `target`, a legend and negative values. A column with a name keeps its value first, and every other column has its value where there is room between them: 7 to 12 of 12 at 360 px. The accessible name of the chart keeps every name and every value in full, and prerendered HTML follows the same rule. A chart in which no names touch keeps its names and values, as do `wrap` and horizontal bars. Many long names have the most room with `orientation="horizontal"`.
- **`lc-stacked-bar-chart`, and `lc-bar-chart` with `labelLayout="thin"` or enlarged text, show more values**: where only every second, third, … column keeps its name, every other column has its value where there is room, and the value may stand up to half a bar beside its middle. A chart of twelve long names shows 4 to 7 values at 360 px instead of 2. An added value keeps at least the width of a space from the value beside it. Names in `lc-stacked-bar-chart` are shortened only where they would touch; until now a gap of up to 2.6 px already shortened them.
- **`lc-stacked-bar-chart showValues`, a total under the column beside it**: in a vertical chart at normal text size, a total wider than its column ended under a higher column beside it and read as another number, "31000" as "3100". With twelve months and totals of five figures this happened to 8 of 12 at 360 px; now to none. Such a total moves aside over its own column, and is left out where it has no room there; the `emphasized` one always stays: it rises over the columns beside it and their totals, and where it would leave the chart at the top, the plot starts up to 18 px lower. A tick label that such a total would touch gives way. The other totals keep their place over their columns, and the accessible name has every total. A chart whose totals are free is drawn as before.
- **`lc-bar-chart` and `lc-stacked-bar-chart`, numbers with many ones**: the charts took a "1" for narrower than it is drawn, so "1,110" ended under the next column and read "1,11". Every figure now counts with its drawn width.
- **`lc-bar-chart`, the value of a negative bar**: where a bar reached the lower end of the chart, its value stood on the name under it ("-25" on "Care"). Such a chart now gives the value a line of 12 px of its own. A chart in which the two don't meet is unchanged.
- **`lc-combobox`, the keyboard on a closed list**: ArrowUp opens the list, as ArrowDown does and as in `lc-select`; before, it moved a highlight that nobody saw. Enter takes an option only while the list is open. Creating an entry from typed text works as before.
- **`lc-combobox loadOptions` with `startAtChoice` or `showArrow`**: a field that shows its choice again, after it was emptied or typed in and then left, no longer opens with the results of the dropped text or with "No results". It opens where the loaded results hold the choice; otherwise the list stays closed until the user types. A late answer to the dropped text changes nothing. A field without a choice, emptied, cleared or reset, doesn't show the results of its earlier text either. The field asks the loader no more often than before.
- **Field labels with enlarged text**: a word longer than its field breaks, with a hyphen where the page names its language (`lang`), instead of running into the field beside it. In a field of 150 px at 200 % a long label stood up to 96 px out, in 16 of 18 fields; now in none. It applies to the label of every field and to the legend of `lc-checkbox-group` and `lc-radio-group`. At normal text size only a word wider than its field changes.
- **`lc-sidenav showCollapseToggle` and the same row of `lc-sidenav-placeholder`** at 200 % text: the button keeps its 44 × 44 px and stays inside the collapsed rail, with its icon on the column of the other icons; it was 88 × 88 px on a rail of 66 px. Its row is 77 px high instead of 121. With `itemSize="sm"` the icon of the expanded rail stood 3 px before the column of the other icons at every text size and is on it now, and the button of 36 × 36 px is pressed on 44 × 44 px. Otherwise nothing changes at normal text size.

### Compatibility

- **No API breaks**, no new input and no new dependency; the peer range stays `^22.0.0`. Nothing has to change in an app.
- **Visual baselines that move at normal text size**: a vertical `lc-bar-chart` whose names touched, with more values and its names shortened or left out; one with a negative value that met a name, its plot 12 px shorter; a vertical `lc-stacked-bar-chart` and a `thin` `lc-bar-chart` that left out names, with more values; a vertical `lc-stacked-bar-chart` with a total under the column beside it, with fewer totals, the `emphasized` one higher up and, where that needs the room, the columns a little shorter; either chart with numbers of many ones where its values are close together, with values a few px aside, more or fewer; the collapse button of an expanded `lc-sidenav` with `itemSize="sm"`, 3 px further in; and a field with a word in its label that is wider than the field.

## [4.3.0] - 2027-01-01

Paper that says the same as the screen, a combobox that starts at its choice, and text that keeps its room when it grows. Bands and the frame print light, and what says something by its colour is on paper without the browser's option "Background graphics" too. A tap on a phone shows a tint of your own colour, a pipeline finds its direction itself, a click beside an open list closes only the list, and more parts hold at 200 % text. No API breaks; what looks or behaves differently without a change of yours is named under *Changed* and *Fixed*.

### Added

- **`lc-combobox startAtChoice`**: opens the list at the choice, as `lc-select` does, for a single choice from a given list. The list shows every option until the user types, with the choice marked; the arrow keys start at it, and typing replaces its text instead of adding to it. When the focus leaves the field, the text of the choice comes back, also in an emptied field, so the field shows what a form saves; the × clears the value. `queryChange` doesn't report that: a page that filters `options` itself passes all of them again on `touch`. `showArrow` includes it. Off by default, and without effect with `multiple`.
- **`lc-pipeline orientation="auto"`**: a line that finds its direction itself. It is horizontal, and stands upright where its steps have less than 44 px (five steps below 252 px), for example in two cards side by side on a phone, where five steps made the page wider than the screen. It needs no list of breakpoints and holds in prerendered HTML. The default stays `horizontal`; with `activeStep` a line did this already.
- **`lc-sidenav-placeholder showCollapseToggle`**: draws the row of the collapse button that `lc-sidenav showCollapseToggle` has at its bottom. Set it on both, and nothing moves when the navigation takes the placeholder's place (0 px at 1280 px, also with enlarged text). Off by default.
- **`--lc-tap`**, the tint that a phone lays over a link, a button or a row while it is tapped: 10 % of `--lc-mark` in place of the browser's light blue or grey, in both themes, on a band and in the frame. Text keeps at least 4.5:1 under it. A part that shows the tap in its own way switches the tint off with `-webkit-tap-highlight-color: transparent`, as `lc-bottom-nav` does.

### Changed

- **On paper, colours that say something are always there, and nothing prints as white on white.** A browser leaves background graphics out unless the reader asks for them, so a dark band printed its light text on white (2.6:1), a checked box printed empty and a switch not at all. Nothing changes on screen; now a sheet reads the same with and without the graphics:
  - **Bands and the frame print light.** `.lc-band`, `.lc-frame`, `lc-hero`, `lc-summary-band` and a dark `lc-footer` are white, with dark text (16.5:1, no text below 4.5:1) and a line around them, and `lc-logo` shows its file for light grounds. To keep a dark band, see *Colors → On paper* in the docs.
  - **Filled parts print as an outline**, with the text in the colour of their tone (from 5.9:1): `lc-button`, `lc-badge`, the current page of `lc-pagination`, `lc-chip variant="emphasis"`, the send button of `lc-chat` and the active filter of `lc-gallery`. Initials in `lc-avatar`, and those in a member's colour in `lc-list`, are dark in a ring; in `lc-avatar-group` each face covers the ring of the one before. The colours of your own in `--lc-badge-bg`, `--lc-badge-fg`, `--lc-avatar-bg`, `--lc-avatar-fg` and the `--lc-footer-bg` of a dark footer are not read on paper.
  - **Shapes are always printed**: `lc-checkbox`, `lc-radio`, `lc-switch`, `lc-slider`, `lc-stepper`, `lc-timeline`, `lc-progress-bar`, the boxes to tick in `lc-table`, `lc-select` and `lc-markdown`, `lc-icon-tile` and the icon tiles of `lc-card`, `lc-alert` and `lc-toast`, the steps and lines of `lc-pipeline`, the events, the marks and today in `lc-calendar`, the bars and the line of today in `lc-gantt-chart`, the tile with the number in `lc-gallery`, the status of `lc-avatar` and the dot of `lc-badge`.
  - **Shadows are left out**; the line of the part stays. Some print systems drew a soft shadow as a solid grey block.
- **One layer per click**: with the list of `lc-select`, `lc-combobox`, `lc-datepicker` or `lc-date-range-picker` open in an `lc-popover`, `lc-modal` or `lc-drawer`, a click beside both closes only the list. The next click closes what is around it. Before, one click could close both. Escape has always gone in these two steps.
- **A placeholder wider than its field ends in "…"** in every field of one line; before, it was cut inside a letter. While the field has the focus, Chrome and Safari show it without the dots. A value that is too long is cut as before.
- **`lc-list`, a badge and an action below the text**: where the end of a row has a line of its own, its parts stand side by side at the end edge instead of one below the other. A row with a badge and a button on a phone is 109 px high instead of 137; with enlarged text such rows are 43 to 48 px less high. Beside the text they stand as before.
- **`lc-assignment` on phones**: the row of items keeps its room below, also when its heading or an item takes two lines (the items could reach 4 px out of their area). On such a screen (touch, a place narrower than 36rem) `--lc-assignment-pool-max-height` no longer has a default limit; a value that a page sets counts as before.
- **`lc-header userMenuTrigger="avatar"` with enlarged text**: the avatar grows to 48 px at most and keeps at least 8 px to both edges of the bar, which it touched before. At 360 px and 200 % the actions fit beside the name again: a header is 86 px high instead of 150. Normal text size is unchanged.

### Fixed

**Colours and forms**

- **Selected text on a dark ground** can be read: 9.7:1 in a dark field, where the reader's light colour lay under light text (1.3:1). It applies on a dark page, in `.lc-theme-dark`, on a band and in the frame. A light page and forced colours keep the reader's own colour, and a `::selection` of your app wins.
- **`lc-combobox`, ArrowUp** with nothing highlighted goes to the last option; it went to the last but one.
- **`lc-stepper` in a crowded row** (608 to 840 px): long labels get a hyphen instead of breaking inside a syllable, and the lines between the steps give way first, so more text stays on one line. Wider rows and the compact form are as before.

**Lists, dialogs and navigation**

- **`lc-accordion` in a dialog or a drawer**: a field that takes the focus as its section opens (the first wrong field of a form) stands completely in view, together with the message that its `aria-describedby` names. Before, the message could stay below the edge, and in Firefox a part of the field. It holds with `scroll-behavior: smooth` too.
- **`lc-accordion` with a link target inside**: while the address names a target in a section, its header opens and closes it with the usual motion. A link into a closed section still opens it at once.
- **`lc-gallery`**: Next and Previous by keyboard up to the last and the first picture keep the focus in the full-size view; it fell to the page when the button disappeared.
- **`lc-menu`**: a panel at the edge of the window keeps the 8 px its documentation promises, also at the right edge in RTL and when it opens upwards (0 to 7 px before).
- **`lc-list multiColumn`**: no line under the last row of a column group.
- **`lc-calendar`, month on a tablet**: a tap near the edge of a day picks that day; the area of the number reached 4 px into its neighbours.

**Charts and progress**

- **`lc-pipeline` in a narrow column**: a progress line (`activeStep`) with less than 7rem of room puts each label below its node, where it has the whole column. In a column of 104 px at 200 % text a label had 24 px and broke every one or two letters. In Safari with enlarged text a long word of a horizontal line no longer runs into the next label (it stood up to 38 px out of its column).
- **`lc-gauge`**: a value of many figures ("1000000 €") no longer runs into the ends of the scale: it gets smaller, in steps, and then stands higher in the arc (`md`, `lg`). A value that had room is unchanged.
- **`lc-stacked-bar-chart`**: long names and totals that would touch are shortened or thinned out at normal text size too. A chart in which nothing touches is unchanged.

**Text at 125 to 200 %** (at 100 % nothing changes)

- **`lc-stepper orientation="vertical"`**: two steppers beside each other keep to the page. On a 360 px phone with text at 200 % they were 156 px wider than the window. A label with little room stands below its circle.
- **`lc-file-upload` beside a long text** gets as narrow as the other fields (118 px on a 320 px phone at 200 %); before, it asked for 216 px, with `variant="image"` for 320 px, and the page ran out of the window.
- **`lc-sidenav` and `lc-bottom-nav`**: a capitalised name that doesn't fit its line breaks at a syllable, with a hyphen, in Chromium too. The bottom bar gets lower by it: at 320 px and 200 %, five German names take 149 instead of 181 px.
- **`lc-sidenav-placeholder`**: the shapes for `railTopHeight` and `bottomHeight` stay inside the collapsed rail (at 200 % they were 88 px wide on a rail of 66 px).
- **`lc-description-list` and `lc-timeline`**: a long word in the action of a row or in a badge gets a hyphen and stays inside its entry.
- **`lc-assignment`**: the items of the row on a phone are equally high.

**Docs**

- `lc-pipeline orientation` names the room a line needs, `lc-table caption` the case of a box as wide as its content, `lc-list action` the name a symbol needs, `lc-avatar-group` the text beside it, and `lc-gauge size` which scales `sm` has room for.

### Compatibility

- **No API breaks.** Every new input is optional and off by default, and a page renders as in 4.2, except for what is listed under *Changed* and *Fixed*. No new dependency; the peer range stays `^22.0.0`.
- **Visual baselines that move at normal text size**: fields whose placeholder is wider than the field, `lc-list` rows whose badge and action stand below the text, the last row of a group in `lc-list multiColumn`, `lc-stepper` in a crowded row, `lc-gauge` and `lc-stacked-bar-chart` where texts touched, and every printed page.

### Migration

Nothing has to change. Worth a look after the update:

- A rule for `-webkit-tap-highlight-color` on the `:root` of your app can go; `--lc-tap` sets the tint.
- A `--lc-assignment-pool-max-height` lower than the row lays the items over the fields on a phone: set such a value for `(pointer: fine)` only.
- Print rules of your own that turned a band or a filled part light, or that forced their colours, can go.
- A test that closes a dialog or a popover by one click beside it, while a list is open in it, needs a second click.

## [4.2.0] - 2026-12-28

Lists and tables that read well on a phone, text that stays whole at 200 %, and contrast that holds in every state: a badge goes below its text before it squeezes it, the amounts of a phone list stand below one another, running text has one size across the kit, and labels on coloured or tinted grounds have at least 4.5:1. New are a combobox that looks like a select, fields that show only what the page decides, a number field as wide as its column, lists that close their card from a component of your own, and a placeholder for every form of the side navigation. A dark page prints in the light theme. No API breaks; what looks or behaves differently without a change of yours is named under *Changed* and *Fixed*, and the visual baselines that move under *Compatibility*.

### Added

- **`lc-list flushEnd` and `lc-description-list flushEnd`**: a list closes its card or popover also from a component of your own. As `flush`, and the last row, or the ground of a `total`, also reaches the lower edge and fills the corners. It works at any depth and in a card that is higher than its content. The element of your own around the list is the last one in the card's body and has no padding.
- **`lc-list`, an action in a link row**: a row with `href` shows its `action` beside the link, with a target and a Tab stop of its own. Until now such a row dropped the action with a warning in development.
- **`lc-table`, `nowrap` on a column**: its cells stay on one line, also in the footer row, so a number, a date or a state doesn't break in a narrow table. The column is as wide as its widest cell and the others give way; a table that gets wider than its place scrolls in its own area. In the list on phones a value goes on wrapping, so nothing is cut there. Your own `white-space` in `cellClass` or `cellStyle` wins.
- **`lc-description-list valueNowrap`**: in the `rows` layout a value stays on one line and the term wraps first, for example an amount with its change ("€14,800.00 · +12.4 %") in half a card. Where both don't fit, the value takes a line of its own below the term; only a value wider than the row still breaks. Off by default.
- **`lc-combobox showArrow`**: the arrow of `lc-select` for a single choice from a given list, so both fields look the same side by side. A click on the field opens the list, the arrow closes it, and the list shows every option until the user types. The choice is marked and the list opens at it, and typing replaces its text. When the focus leaves the field, the text of the choice comes back, also in an emptied field; the × clears the value. Off by default.
- **`controlled` for `lc-checkbox`, `lc-checkbox-group`, `lc-switch`, `lc-toggle-group`, `lc-select` and `lc-combobox`**, as `lc-radio-group` has it: the field shows the value of the page alone, so a choice the page refuses goes back to the old one. Off by default.
- **`lc-number-input fullWidth`**: the field is as wide as its column and stands on both edges of the text fields above it (328 px on a 360 px phone). Without steppers and a unit its value starts where their text does. The default stays as wide as the value.
- **`lc-switch labelWeight`** (`'medium' | 'semibold'`, default `'medium'`): with `semibold` the labels of a settings list read as the titles of their rows.
- **`lc-sidenav-placeholder`: `railItems`, `railTopHeight` and `bottomHeight`**: the placeholder can stand for a side navigation whose collapsed rail has entries of its own and whose slots at the top of the rail and at the bottom edge are filled. Give it the same `railItems` and the heights of the slots' content, for example `bottomHeight="44px"` for an account button. Nothing moves when the navigation comes, at 200 % text neither. A group now shows the shape of its arrow.
- **`lc-empty-state iconVariant="plain"`**: the icon alone, without its tile, for a small empty state in a narrow card beside a figure. It is 24 px (20 px with `size="sm"`), stands 8 px from the text and grows with it. In a card 160 px wide an empty state of one sentence is 86 px high instead of 126. The default `tile` is unchanged.
- **`lc-confirm-dialog [showDividers]="false"`**: leaves out the lines under the head and above the footer, as `lc-modal` can since 4.1, so a question of one sentence reads as one piece. `ConfirmService` takes the same option (`ConfirmOptions.showDividers`). The default is `true`.
- **`lc-icon fallback`**: the name of a glyph of the kit, or one you registered, that stands where an icon can't be fetched: the app doesn't serve the Tabler folder, the file is missing, or the network fails. Size, colour and accessible name stay; without it the `?` box shows as before. `lc-tree-view` names the plain file and folder glyphs for its rows, so a file tree has no `?` boxes in an app without the folder.
- **Figures in words**: `valueAriaLabel` on a figure of `lc-summary-band` is the spoken text of its amount ("34,200 euros"), as the value of the band already has; `formatMoney()` returns both texts. `sparklineSummaryLabel` and `sparklineFormatValue` of `lc-stat-trend` write the name of the sparkline in the language of the page, for example `'Verlauf: {n} Punkte, min. {min}, max. {max}, zuletzt {last}'` with the numbers of your own formatter. The defaults keep the English sentence.
- **`--lc-button-secondary-bg`**: the ground of a `secondary` button (default: 10 % of its label's colour). In a row that you tint yourself set it to `var(--lc-surface)`, and the label keeps its contrast.
- **`--lc-card-header-gap`** (default `6px`, `4px` with `headerSize="sm"`): the distance below the head of `lc-card`. `12px` suits a head with a framed control, such as a select, which is 44 px high on a phone: 7.4 px to the body instead of 1.4.
- **`--lc-chip-radius` also shapes the tags of `lc-tag-input`.** Without it a tag stays a pill.

### Changed

- **A dark page prints in the light theme.** Browsers leave the background graphics out, and the light text of the dark theme stood on white paper at 2.6:1; now it has 17.5:1, and 16.5:1 with the graphics. `lc-logo`, `lc-picture`, `lc-provider-button` and the diagrams of `lc-markdown` print their light form, and so does a part with `.lc-theme-dark`: give it a ground that follows the theme, such as `var(--lc-surface)`. Nothing changes on screen. For a dark sheet, set `color-scheme: dark` on `:root` in an `@media print` of your own.
- **Running text has one size in the whole kit**: 15 px below 1024 px, on touch and with `roomy`, where these texts had 14 px beside fields and lists of 15. With a mouse on a wide screen nothing changes. It reaches
  - messages: title, text and action of `lc-alert` and `lc-toast`, `lc-note`, `lc-chat`, `lc-choice-prompt`, the message of `lc-empty-state`, `lc-spinner`;
  - data: terms and values of `lc-description-list` (`md`), the titles of `lc-timeline`, the details and sums in the phone list of `lc-table`, the names and values of `lc-bar-chart` with `labelLayout="wrap"`;
  - fields: the label of `lc-switch`, the value of `lc-slider` and `lc-rating`, the empty lines of `lc-select` and `lc-combobox`, suggestions, hints and messages of `lc-tag-input`, `lc-file-upload` and `lc-command-palette`;
  - pages: `lc-tabs`, `lc-stepper`, `lc-steps`, `lc-page-header`, `lc-pagination`, `lc-document-viewer`, the head of the account menu in `lc-header`, the caption in the picture view of `lc-gallery`.

  On a phone a message grows by 1.5 to 9 px, and by a line where its text wraps once more. The value of `lc-copy-field`, the hex value of `lc-color-picker` and the source text of `lc-rich-text-editor` are 16 px on touch, so Safari on iOS doesn't zoom in.
- **`lc-list`, badges, dates and actions in narrow rows**: an end part goes below the text of its row, at the end edge, where the text would keep less than 7rem (112 px) beside it. Until now that held for enlarged text only, so in a card, a dialog or a drawer on a phone a long badge squeezed the text: beside a badge of 107 px it had 83 to 90 px and now has 224 to 231. A text that needs less stays beside its badge. `horizontal` lists and wide rows are as before.
- **`lc-list`, link rows are as high as plain rows**: a row with `href` and one line is 42 px high instead of 36 to 38 (compact), 48 px instead of 44 on touch and 56 px instead of 44 in a `roomy` project. On a phone a `clickable` row of one line has 48 px as well (44 before). `size="sm"` and rows of two lines keep their height.
- **`lc-table`, the footer row follows `size`**: it is 4 px higher than a row, 38 px in `sm`, 46 in `md` and 60 in `lg` (46 in every size before). In the list on phones the sum of a `sm` table has the text size of the details above it.
- **`lc-description-list`, more room in a plain row**: term and value need 16 px between them instead of 32 before a row breaks, so fewer rows break on a phone. A row that fitted before looks the same.
- **`secondary` buttons on a tinted ground** (`lc-button`, `lc-button-link`): on a hovered, selected or total row, in a selected card or section, on `lc-next-step-card variant="soft"` and in the user's bubble of `lc-chat` the button stands on the plain surface, and in a band one with a `tone` on that tone's soft ground. Its label has at least 5.53:1 there (3.21 to 4.4 before). A button on an untinted ground looks as before.
- **The empty part of a track shows on every ground**: `lc-slider`, `lc-target-bar`, `lc-gauge` and the compact `lc-stepper` have a line of 1 px around it, as `lc-progress-bar` has since 4.1, with about 4:1 on a card (`lc-gauge` 4.25:1, dark 5.81:1). Before it stood at 1.2:1. With forced colours it takes the system colours.
- **Chart legends have one size**: 13 px (14 px in `roomy` with a mouse) in every chart and in `lc-term-band`. Those of the area, line, donut and scatter chart, the square marks of the stacked bars and the term band had 14 px.
- **`lc-waterfall-chart layout="columns"`**: where two amounts would touch, on a phone or with larger text, the chart shows rows. The server sends the form that the page ends with, so nothing jumps after hydration.
- **`lc-bottom-nav`: a column is as wide as its label needs**, and the others share the rest. "Übersicht", "Projekte", "Dokumente", "Rechnungen" and "Mehr" stand on one line each in a docked bar on a phone of 320 px, and the bar is 73 px high instead of 85. With text at 200 % on a 360 px phone a bar with a "More" entry is 117 px high instead of 149, and "Tasks" is no longer cut in two. A column stays at least 44 px wide and the bar never passes the page. Where the labels don't fit together, the columns are equal and long labels wrap, as before.
- **The compact `lc-stepper` shows the description of the current step** under "Step 2 of 4". Below 36rem it was left out. It takes one line more (21.5 px); a step without a description looks as before.
- **`lc-rating`, stars in line with their label**: below 1024 px the first star stands on the edge of the label, the value and the help text; it stood 6 to 12 px after it. The targets stay 44 px.
- **`lc-assignment` with an action per slot**: on a phone the action stands in the line of the slot's label and the field has the full width (302 px instead of 250 on 360 px). On wider screens the fields of all groups are equally wide, also when only some groups have actions.
- **`lc-number-input` is as high as the other fields on touch**: 44 px instead of 46 (`lg` 48 instead of 50).
- **`lc-gallery`: the picture view stands in the browser's top layer**, like the dialogs since 4.1. Opened from a dialog or a drawer it covers the whole window instead of only the dialog (at 1280 px 1280 × 800 px instead of 598 × 367), a toast stays visible above it, and Escape closes the picture before the dialog. Closing it no longer unlocks the page behind the dialog. In a browser without `showPopover()` and with `data-lc-top-layer="off"` it is the one of 4.1.
- **`lc-toast` with an action**: where the message would keep less than 6.75rem beside them, the action and the × stand below it. On a phone of 360 px a message beside "Rückgängig" has 250 px instead of 110 (two lines instead of three; the toast is 113.5 px high instead of 87). "Undo" stays beside its message.
- **`lc-alert` with its icon** starts its title and text beside the icon in a centred parent too. Before, the text was centred, at 1280 px 526 px away from the icon. An alert without an icon still follows its parent.
- **No last line of one word** in the text of `lc-hero` and in the message of `lc-empty-state`: centred text has lines of about the same length, and text at the start edge of a hero keeps two words or more on its last line where the browser can (Chromium, Safari). A `text-wrap` of your own on the paragraph wins. No height changes.
- **Hyphenation with enlarged text**: from 125 % text the kit's titles and labels hyphenate words from six letters on and leave at least three on each side, so a narrow column breaks words where a reader expects it. At normal text size words of up to eleven letters stay whole, as before.
- **`lc-pipeline`, larger text**: from 125 % text a horizontal line narrower than 16rem stands upright, as the progress line does.
- **`lc-icon`**: every client error except 408, 425 and 429 is a final answer, so a file that a private storage refuses with 403 is asked for once instead of three times.

### Fixed

**Forms**

- **A field in a form shows what the form holds.** When a form sets a value back at once (an amount capped at 100, a refused choice), 18 fields kept showing what the user had entered. They follow now, with signal forms and reactive forms.
- **Fields keep their width beside a long text** (`lc-input`, `lc-datepicker`, `lc-filter-bar`, `lc-password-input`, `lc-textarea`, `lc-file-upload`): at least 128 px, 118 px at 320 px. Before, 35 px were left to an input and none to the filter bar. A width you set still wins; a date needs 160 px to be read whole, so set `min-inline-size: 160px` on a date field beside a text.
- **Fields stay inside a narrow column with enlarged text**: in 160 px at 200 % a select stood 50 px outside it, with its × 110 px. `lc-number-input` never gets wider than its place, and the messages under `lc-input` and `lc-textarea` break a long word. Paddings and icons no longer grow with the text, so the text has the room it has at 100 %.
- **Options in several rows** (`lc-toggle-group`, `lc-calendar`, `lc-notification-center`): the lowest pixel of an option belonged to the option below it. With `fullWidth` and text at 200 % a long word breaks in its option; in 160 px it stood up to 72 px outside the group.
- **The error of `lc-checkbox` is announced** by screen readers when it appears, as in every other field.
- **Two or three `lc-stepper` side by side keep the page as wide as it is**: in equal columns two of them made it 416 px too wide at 768 px. Each takes its column now and shows the compact line when that is narrow.
- **`lc-assignment` gets as narrow as its place**: two beside each other widened the page by up to 612 px on a tablet. In a place without a width of its own it is 40rem wide as before. A shorter group no longer spreads its rows over the height of the longer one, and the count stands beside its heading.
- **`lc-assignment` at large text**: a name in a field has nearly twice the room (163 px instead of 87 at 360 px and 200 %), so a German one is half as high. On a phone the items are no longer cut off below the heading of their list: the list scrolls with the page instead of staying at the top (`stickyPool` works at normal text size), and an item is nearly as wide as the list.

**Lists and tables**

- **`lc-table`, the numbers of the list on phones stand below one another**: a number (`align: 'end'`) after another `detail` ends on the edge of the row, right above the sum of `footerRow`; of several numbers it is the last one. Before, it started where the text beside it ended, up to 48 px apart from row to row. A template that renders nothing for the footer row leaves no gap behind the sum any more, and the bars of a `bar` column are equally wide in Safari and Firefox too.
- **`lc-table`, the list on phones with long words and larger text**: a word longer than its line breaks, in the title, in the footer row and in the empty message, where up to 268 px were cut. From 125 % text a title shows all of its lines instead of two.
- **`lc-table`, a link in a tree column**: the link stands 4 px further from the disclosure button, so both have a target of 24 px (WCAG 2.5.8), in every size, in RTL and on touch.
- **`lc-table`, a caption beside sideways scrolling**: the caption stays in view, as wide as the visible part of the table. A long one wraps, so on a phone it can take a second line, and a word wider than the visible part breaks, at large text with a hyphen. In a box as wide as its content (a flex row, `inline-block`), a long caption word therefore no longer makes the table wider; give `lc-table` a `min-inline-size` there if the word should stay whole, for example `min-inline-size: 16rem`.
- **`lc-table` with `phone` or `hideBelow` in a box that takes its content's width**: at least 96 px wide, where Firefox showed nothing.
- **`lc-list variant="card"`**: a selected card has the ground and the line of a selected row, also while it is hovered; until now it looked like the others. Every card has a line on all four sides; the lower one was missing.
- **`lc-list`, a short action in a row**: "›" or "×" takes taps on 44 × 44 px below 1024 px, not only on its own 32 px of width. Look and layout stay.
- **`lc-description-list`, a link as value on touch**: 44 px high, and its row in `rows` too (15 to 18 px before). A link of several lines has the same room, so it doesn't reach into the next row. Rows with `showChevron` and pages with a mouse are unchanged.
- **`lc-avatar` with a picture**: it is no longer 6 px higher than one with initials (`md` 40 px, 46 before), so rows with and without a picture are equally high. `lc-avatar-group` beside a long text keeps at least two faces in a line.

**Cards, dialogs and panels**

- **`lc-accordion`: a field in a section that has just been opened takes the focus.** Set `expanded`, wait for the next render (`afterNextRender`) and call `focus()`: before, the content counted as hidden in the first frames of the motion and the focus was lost, for example when a form opens the section of its first wrong field. The page or the dialog scrolls to the field, and to the target of a link into a closed section; such a section stands open at once. Opened by its header it moves as before.
- **`lc-popover` with a field**: choosing in the list of an `lc-select`, or a day in a date picker, no longer closes the popover around it. A click beside it closes it as before.
- **`lc-popover` and `lc-menu` at the edge of a scrolling dialog, drawer or list**: an open panel that a scrolling or clipping parent would cut opens above it, at the same place and size, and follows its trigger while the page scrolls. It closes when the trigger leaves the visible part. A panel that nothing cuts, and `data-lc-top-layer="off"`, are as before. In Safari a popover that was shifted or flipped no longer makes the page wider than the window.
- **`lc-tooltip` in a narrow window** keeps 8 px to the edges of the window and to its element. Before, it could touch the edge or lie on its own element, and a side without room is no longer taken.
- **`lc-card`, the head**: two or more controls that don't fit beside each other wrap inside the card (three buttons of 100 px ended 38 px past a card on a phone of 360 px); a field beside a button narrows as before. A count beside a long title keeps its width (33.6 px instead of 25). With `collapsible`, the toggle above an action that wrapped is a target of 44 px instead of 32.5. A selected card that can be clicked, or is a link, keeps its line in the accent colour under the pointer and while pressed.
- **`lc-gallery` in a dialog that code closes**: a picture that was open ends with the dialog (`lightboxClose`). Before, the dialog opened with that picture the next time.
- **`lc-toast-outlet`**: a stack without a toast has no height, so it no longer counts as a layout shift when the page's bars are measured (0.0100 at 360 px, 0.0023 at 1280 px, now 0).

**Navigation and page**

- **`lc-page-header`: the title always starts beside the icon.** With a long status or several buttons it stood below the icon, on a line of its own; now the buttons wrap below the title.
- **`lc-sidenav` and `lc-sidenav-placeholder`, a group that is loading**: spinner and text start on the line of the group's entries (they stood 3 and 5 px beside it).
- **`lc-header`**: with `navItems` it is 64 px high (`compact`, 56 on a phone) like every other header, not 65 (57); its links move by half a pixel. With `linksAlign="end"` and nothing after the links, the text of the last one ends at the header's edge; it ended 12 px before it. The theme button beside the avatar has its whole touch target of 44 × 44 px; 4 px of it belonged to the avatar.
- **`lc-app-shell`**: a docked side navigation is as high as its column; it was 1 px higher, and with scroll bars that take room an empty one stood beside it and took 15 px of its width. In landscape the footer beside the navigation keeps the side of a notch free only at its outer side.
- **`lc-drawer`, `lc-modal` and `lc-sidenav` in prerendered pages**: a page may draw its own templates inside them, also ones that begin with an `@let`; the start in the browser failed with NG0502. In `lcSidenavLabel` and `lcSidenavRail` the `@let` no longer has to stand inside an element.
- **Names with a dollar sign** (`$&`, `$$`) are read out as they are written: a file in `lc-file-upload`, a step in `lc-stepper`, an entry in `lc-command-palette`, a badge in `lc-sidenav` and `lc-bottom-nav`, and `lc-markdown`. "Offer $& 2026.pdf" was read as "Offer {name} 2026.pdf".

**Charts and logs**

- **Values on a colour in `lc-heatmap` and `lc-stacked-bar-chart`** (WCAG 1.4.3): black or white, whichever is stronger on the painted colour, also on colours of your own: at least 4.5:1 on every colour (from 2.6:1 before). `--lc-on-area` stays for icons. In `lc-stacked-bar-chart showValues` a value wider than its segment is left out; before, only the height of the segment counted, and the value ran into its neighbour.
- **Texts stay inside the chart** (`lc-bar-chart`, `lc-stacked-bar-chart`, `lc-gauge`): values and names stood up to 8 px outside. A chart whose texts fit is unchanged.
- **Long names in charts**: a shortened name on the axis of `lc-bar-chart`, `lc-area-chart` and `lc-line-chart` has the whole one as its tooltip, and a name of which only the dots would be left isn't drawn. In a legend the mark stands beside the first line of a long name, not between its lines.
- **`lc-stat-trend`, a long label beside an icon**: the label wraps and breaks a long word, the icon stays inside the card.
- **`lc-gantt-chart`**: the share in the name of a bar is written in the chart's language („100 %“ in German).
- **`lc-dependency-viewer`**: "zoom out" never enlarges a graph that was fitted below 25 %; at the smallest scale the button is disabled and keeps the focus.
- **`lc-pipeline` with `activeStep`**: in a place that gives it no width (a centred line, a flex row, a table cell) it asks for 16rem; before, it was 0 px wide. In a column it gets as narrow as the column.
- **`lc-log-viewer`, leaving the end of a running log**: the first step upwards with the wheel, a finger, the keys or the scroll bar leaves the end, also with new lines in every frame; in Safari that never worked. `scrollStateChange` also reports `atBottom: true` when the jump button or `G` leads back. After a filter the log is at its end at once.

**Text at 125 to 200 %** (at 100 % nothing changes)

- **Side navigation**: the names, headings and hints of a docked `lc-sidenav` and its placeholder wrap instead of being cut; at 200 % "Rechnungseingangsprüfung" showed 67 of its 362 px. The gaps of a row keep their px, so the names get the room, also in a tree. The drawer wraps its names from the first step above 100 % on, and its close button no longer stands over the brand; its logo has 216 px instead of 148 at 200 % on a 360 px phone.
- **`lc-calendar`**: from 125 % text a day in a narrow calendar is the list of its events, with every name and time in full, and the focus ring of a date is no longer cut. At every text size the title of a day breaks between its words, never inside the year, and in a month on touch a tap on a cell picks the day of that cell.
- **`lc-gallery`, the picture view on a phone**: every button is inside a window of 320 or 360 px; close, download and reset stood outside it. The caption stands below the picture instead of on it, a long word breaks, and a caption higher than 40 % of the window scrolls, also by keyboard. The arrows are 48 px instead of 96.
- **Charts and logs**: the figures below a horizontal `lc-bar-chart` stand clear of its axis, and every row is at least one line high, so the chart grows beyond its `height` where the rows need it; with `labelLayout="wrap"` a negative value stands outside its bar. The percentage of `lc-progress-ring` stays inside its ring. In `lc-log-viewer` the line at the top of the window stays there when the text size changes, and the search field shows its whole placeholder.
- **The close button** of a dialog, a drawer, the notification center, the next-step card and the toast is 44 × 44 px at every text size. At 200 % it was 88 px and covered the title of a notification or the corner of a next-step card.
- **Whole texts instead of cut ones**: descriptions of `lc-list` and titles of `lc-kanban-board` show all of their lines, group headers of `lc-select` too, and `lc-chip` wraps a long label. `lc-datepicker` shows short names in its month grid instead of broken ones, `lc-search-input` keeps its room for the text. Rows of `lc-list size="lg"` keep 20 px at their sides, so a text on a phone has 40 px more.
- **A long word breaks inside its place** in `lc-timeline`, `lc-rich-text-editor`, `lc-switch`, `lc-stepper`, `lc-menu` with swatches, and the legends of `lc-state-strip`, `lc-month-grid` and `lc-dependency-viewer`. The large number of `lc-summary-band` stays on one line, and a long English title of `lc-hero` gets its hyphen at a syllable.
- **Nothing is wider than the window**: an `lc-popover` ended 32 px past a 360 px window, a header of your own in `lc-accordion` made a page up to 156 px wider, and an `lc-avatar-group` left the page instead of taking a second line.

**Right to left, paper, forced colours and reduced motion**

- **Right to left**: the bar of the current entry in `lc-sidenav` (`--lc-sidenav-active-indicator`) stands at the right edge, the start of the row; an amount such as "12.360 €" in `lc-summary-band` keeps its order, and the "+n" of `lc-avatar-group` lies on the last face.
- **On paper**: the coloured marks of the chart legends, `lc-status-dot`, `lc-state-strip` and `lc-month-grid` are printed also without the browser's background graphics; before, they were missing. A page of `lc-app-shell` printed in landscape no longer has a dark strip behind its left part (216 px on A4); a picture of your own in `--lc-app-shell-bg-image` still prints.
- **Forced colours**: a selected `lc-card` has a line of 3 px in `Highlight`, a selected card of `lc-list` a bar at its start, `lc-status-dot` a ring in the text colour, and the lines between the rows of `lc-list` are straight.
- **Reduced motion**: a menu opens at the edge of its trigger, not 8 px beside it, and `lc-gantt-chart` starts at the day `initialView` names, not one day earlier. Firefox follows when the text size changes on the open page; it kept the layout of 100 % text.
- **Docs**: the page on bundle size lists all 42 components with the glyphs they bring along and the 33 that are fetched; the page on spacing says what `--lc-cell-padding` is; `lc-chat` names its CSS hooks as they are since 4.0; `--lc-next-step-card-min-height` says that with `roomy` a long text needs more height from 768 px. A dark story stands on the dark page colour with a light system too.

### Compatibility

- **No API breaks.** Every new input is optional and its default renders as before, except for what is listed under *Changed* and *Fixed*. No new dependency; the peer range stays `^22.0.0`.
- **Visual baselines that move at 1280 px with a mouse**: tables with a footer row in `sm` or `lg` or a tree column, one-line link rows and `variant="card"` in `lc-list`, plain rows of `lc-description-list` that broke, charts (legends, the room above the highest value, values on a colour), the lines of `lc-slider`, `lc-target-bar` and `lc-gauge`, headers with `navItems` (1 px), a loading group in `lc-sidenav` and the arrow of a group in its placeholder, the mark of the current entry in RTL, avatars with a picture, a badge beside a long `lc-card` title, `lc-assignment` with two groups, the compact `lc-stepper`, line breaks in `lc-hero` and `lc-empty-state`.
- **Below 1024 px and with `roomy`** also every text that goes from 14 to 15 px, `lc-list` rows with a badge, a date or an action, the numbers in the phone list of `lc-table`, `lc-rating`, `lc-number-input`, the columns of `lc-bottom-nav`, `lc-toast` with an action, and links in `lc-description-list` on touch.
- **Markup that tests may read**: the list of `lc-pipeline` with `activeStep` stands inside a `div`; `lc-waterfall-chart layout="columns"` holds both forms where a chart is never measured, as in jsdom, and the hidden one has `aria-hidden`; the error of `lc-checkbox` has `role="alert"`; the button of a row action in `lc-list` has the class of a touch target.

### Migration

Nothing has to change. Worth a look after the update:

- A workaround of your own for one of the points above can go, such as a margin before the link in a tree column, a wrapper that keeps the amounts of a phone list apart, or a fixed width for a field beside a long text.
- A horizontal `lc-stepper` is a block now, so a margin or a width you gave its element takes effect.
- A part with `.lc-theme-dark` and a dark ground of your own keeps that ground on paper, while its text prints dark: take a ground that follows the theme.
- `lc-table` in a flex row or an `inline-block` with one long caption word: see the caption under *Fixed*.

## [4.1.0] - 2026-12-27

Lists, tables and description lists that stand on the edges of their card, an action or a person in a row of `lc-description-list`, an error text on seven more fields, cards that stand out by their border or begin with a picture, a next-step card with its buttons under the form, a side navigation whose groups have pages of their own, charts that say their whole name in the language of the page, and heroes with a centred title, a title in two colours or a laptop and a phone as one picture. Dialogs stand in the browser's top layer, where nothing on the page covers them any more, and small ones can do without their lines. No API breaks; what looks or behaves differently without a change of yours is named under *Changed* and *Fixed*, and the visual baselines that move under *Compatibility*.

### Added

- **An error and a helper text on seven more fields**: `lc-date-range-picker`, `lc-tag-input`, `lc-slider`, `lc-rating` and `lc-color-picker` take `helperText` and `error`; `lc-rich-text-editor` and `lc-switch` take `error` beside the texts they had. A page that checks values itself or on its server shows its message at these fields too. The error takes the place of the helper text (in `lc-switch` it stands below it), marks the field invalid and is read with it (`aria-describedby`). It wins over the message of a bound form.
- **`lc-description-list`, an action per item**: `action` is the text of a button at the end of the row, or of a link with `actionHref`; `actionIcon` puts an icon before it. A screen reader hears the action with its term ("Change: Project lead"), or your `actionAriaLabel`. `(actionClick)` gives the item and the click, and `itemClick` stays quiet. Value and action stand side by side at the end of the row; an action without room there takes a line of its own below the value. The target is 44 px high, and the row grows to 46 px.
- **`lc-description-list`, a person before the term**: `avatar` and `avatarColor` per item, 32 px (`sm` 24) in a row of 44 px. Give one to every item or to none, so the terms stand on one line.
- **`lc-description-list showChevron`**: a chevron at the end of every row that leads somewhere: a value with `href`, or each row with `clickable`. A link row takes the press on its whole area, at least 44 px high, and the focus ring runs around the row. The chevron is mirrored in RTL and not read aloud. Without `clickable`, a link with `external` keeps its own icon.
- **`lc-description-list statusEmphasis="dot"`**: a state (`statusTone`) is a coloured dot and a word that looks like the other values, for facts beside a table or a list that writes its states the same way. The dot reaches at least 4.01:1 on the page, 4.25:1 on a card and 3.77:1 on a hovered row, in both themes. Without the input the word keeps the ink of its tone at 600.
- **`lc-description-list separator` in the `stacked` layout**: `line` or `divider` draws a line between the pairs, with 12 px (`sm` 8) above and below it.
- **`lc-list flush`**: in a card, drawer, modal or popover the ground of a hovered or selected row and the dividers run to the side edges, while the texts stay in line with the heading. It works at any depth, so also for a list in a component of your own. On a page 360 px wide the rows of a list in a card run from 17 to 343 px instead of 26 to 334. Elsewhere it changes nothing. `lc-description-list flush` does the same for the ground of a `total` (see *Changed*); directly in the body of the card that ground reaches the edges by itself.
- **`lc-table rowHeaderKey`**: names the column that says what a row is about, such as the name of a project. Its cells become `<th scope="row">` (in a tree and in the list on phones also `role="rowheader"`), so a screen reader reads the name with the other cells of the row. They look like the other cells.
- **`lc-table`, `labelHidden` on a column**: hides the label of a column that holds only a button, a link or an icon. Screen readers still read it, in the head and in the list on phones, and a sortable column shows an arrow. Give such a column a `width`, because its label no longer widens it.
- **`lc-table`: `--lc-table-edge-padding`**: the distance of the first and the last cell, the caption and the pagination from the table's edge, set on the card or any parent. With `<lc-card padding="none">`, a head of your own with `padding: var(--lc-card-padding)` and the hook at the same value, the text of the head, the first and last column and the sum row stand on one line, 18 px (roomy 23 from 768 px) from the card's edge instead of 6 (9), also in the list on phones and in RTL. Write `0px`, not `0`.
- **`lc-table regionLabel`**: the name of the scroll area where the table is wider than its place (see *Fixed*). Unset, the `caption` names it, else "Table".
- **`lc-card highlighted`**: draws the border in the accent colour, for the one card of a page that asks for something. Only the border changes: 6.3:1 to the card in the light theme, 6.9:1 in the dark one, and the system's highlight colour in forced colours. The card keeps its size, has no tint and announces nothing, because it isn't `selected`. Ignored on `variant="muted"`.
- **`lc-card`, a picture before the title**: `[card-header-start]` takes a small picture such as an `lc-icon-tile`. It stands where the built-in `icon` stands and replaces it, 14 px before the title: at the height of the title when there is a subtitle, centred when there is none and in a collapsible head. In a collapsible or a link card a click on it opens the card, and a button or a link in it does its own click.
- **`--lc-card-body-gap`** (default `0`): the distance between the parts of a card, so a table between two texts needs no element of its own around them and keeps its rows at the edges of the card. `var(--lc-gap)` is the usual value and follows the density: 14 px, and 20 px with `roomy` from 768 px. Set it on the card or on any element around it.
- **`provideSurface()`** in `@lifecorner/angular-ui-kit/card`, for a component of your own around `lc-card`, `lc-drawer`, `lc-modal` or `lc-popover`. A list, a table or a chart leaves its own frame out in a card, but what a page projects through such a component couldn't see the card and drew a second frame. `providers: [provideSurface()]` in the component tells it. *Design Tokens/Surfaces* has the lines, and says when to leave it out.
- **`lc-next-step-card actionsLayout="below"`**, for a card with a form: the buttons stand under the field they submit, at every card width, each at its own width and the primary first. Below 480 px of card width only the title stands beside the icon tile, and message, field and buttons have the full width of the card, so a field has 290 px instead of 240 on a 360 px phone and 250 instead of 200 at 320 px; in a card of 576 px it has 490 instead of 361. It goes before `layout="row"`. The default stays `inline`.
- **`lc-next-step-card showDisabledReason`**: shows `primaryDisabledReason` and `secondaryDisabledReason` as a line under the buttons while the button is disabled, instead of as its tooltip, which no phone shows. The line is tied to its button, and a screen reader reads it once.
- **`lc-next-step-card`, a line under the buttons**: `[slot='actions-note']` starts where the buttons start, in every layout, also with `layout="row"`. Use it for a hint that belongs to the action, or for the reason of a disabled button of your own.
- **`--lc-next-step-card-min-height`**: the smallest height of `lc-next-step-card` in every layout (default: none, and `5rem` as before with `layout="row"`). A card whose message changes between one and three lines keeps its height, and what stands below it doesn't move: with `13rem` it has 208 px at 360 px of width, without it 144 to 183 px. With larger text it still grows.
- **`lc-modal [showDividers]="false"`**: leaves out the lines under the head and above the footer and brings the title and the buttons closer to the text (14 px instead of 40 and 21 px instead of 30 with `size="sm"`), so a question of one sentence or a small form reads as one piece. Keep the lines where the body scrolls.
- **`--lc-modal-title-font-size`** (default `--lc-font-size-lg`, 18 px): the size of the title of `lc-modal`. *Design Tokens/Typography* names the hooks of the three titles that have one.
- **`lc-hero align="center"`**: label, title, text and the rows under it stand in the middle of the band, at every width, in RTL and at 200 % text. The text is at most 48rem wide, and `[hero-media]` follows below it with its content at its own start edge. A form in the body stands in the middle as a block, while its labels and errors stay at their fields and an `lc-alert` with an icon keeps its text beside the icon. A paragraph with a `max-width` of its own needs `margin-inline: auto` from you. The default is `start`.
- **`lc-hero titleHighlight`**: gives one part of the title a second colour, for example `titleHighlight="for the roof."` in "More green for the roof.". The hero computes the colour from its band, a light one on a dark band and a dark one on a bright band, with at least 4.5:1 on every colour of the hero, light and dark, also with a brand colour of your own; on the thin lines of `showGrid` at least 3:1, because the title is large text there. The heading stays one text and is read once. In forced colours both parts look the same, so let nothing depend on the colour.
- **`lc-hero`, a title in a size of your own**: `--lc-hero-title-font-size` on the hero sets the size at every width, whatever `size` is. `clamp(1.75rem, 4.2vw, 2.875rem)` gives 28 px on a phone and 46 px from 1096 px; `clamp(2.25rem, 6vw, 4.5rem)` gives 72 px from 1200 px, larger than `size="lg"` (56 px). Set it on the hero, not on the page, because it is inherited, and take a `clamp()`: a fixed large size takes many lines on a phone.
- **`lc-hero mediaLayout="overlap"`**: shows a laptop and a phone as one picture. Put two `lc-device-frame` into `[hero-media]`, the laptop first, then the phone with `size="sm"`: it lies over the lower start corner of the laptop. The laptop takes 90 % of the width of the media, the phone 10rem, at least 27 % and at most 36 %, so both stay inside the hero from 320 px, at 200 % text, in RTL and with `align="center"`. `--lc-device-frame-width` on a frame sets its own width; to make the pair smaller, set `--lc-hero-media-width`. With `flow`, the default, the elements stand one below the other as before.
- **`lc-header linksAlign="end"`**: from 1024 px the links stand at the end of the row, one gap before the buttons and the account (14 px, roomy 20), and the brand stands alone at the start. Below 1024 px the links keep a row of their own, and the order for the keyboard and for screen readers is the same. The default is `start`.
- **`lc-header [showLogoOnDesktop]="false"`**: hides the logo from 1024 px, where a side navigation at full height shows the brand (`lc-app-shell navPlacement="full-height"`), and keeps it on phones. Hidden means no tab stop and not read out; the title stays and moves to the start of the row.
- **`--lc-content-padding-inline`**: one hook for the side padding of `lc-container`, `lc-header`, `lc-footer`, `lc-page-header` and `contentWidth`. Set it on any parent, for example `body`: with `40px` the logo, the text and the footer stand at 40 px at every width. `--lc-header-padding-inline` now works from a parent of the header, too.
- **`lc-footer`, a ground of your own**: `--lc-footer-bg` on the footer or any element above it replaces the ground in every variant, with a colour or a gradient. The text keeps the variant's colour, so take `dark` or `primary` on a ground that is dark in both themes and `default` or `neutral` on one that follows the theme. With the wrong variant the text falls below 2.2:1.
- **`lc-summary-band`, a status beside the value**: `slot="status"` takes an `lc-badge`, or an `lc-status-dot` with its word. It stands 12 px after the value, centred on its figures, and goes under it where both don't fit: "On track" fits beside an amount from 320 px, a longer badge goes under it on a phone. It is not part of the band's heading. Its text has at least 5.2:1 on the band with every brand colour, light and dark.
- **`lc-summary-band`, the value in words**: screen readers read `valueAriaLabel` instead of the shown value, so `€1,236` is read as "1,236 euros". `formatMoney()` returns both texts.
- **`lc-sidenav groupLinks`: a group with a page of its own.** An item with `children` and a `route` is then a link, and a button beside it folds and unfolds its children. A screen reader hears the link "Projects" and the button "Subpages of Projects"; `groupToggleAriaLabel` translates the second (default `'Subpages of {label}'`). The mark of the current page stands on the link, and opening the page opens its group. To touch, both are 44 px high and don't overlap, also beside an `action` of the item. On the collapsed rail with `railGroupMenu` the page is the first entry of the group's menu. Without the input such an item stays a button that only unfolds.
- **`lc-sidenav reserveIcon`**: items of a section without an `icon` keep the icon column, so all labels of the section start on one line (55 px from the edge instead of 23), docked and in the drawer. Inside a group it is kept when another item of the group has an icon. Not on the collapsed rail.
- **`lc-sidenav-placeholder`: `expandedGroups`, `collapsedSections`, `groupLinks` and `reserveIcon`**, with the values your `lc-sidenav` gets: groups stand open at any depth, a group that is still loading has its row, a foldable section has its own heading, and a folded one leaves its items out. No row moves when the sidenav comes: 0 px at 1024 and 1280 px, in both densities, with `itemSize="sm"`, `variant="transparent"` and on the collapsed rail.
- **`lc-sidenav-placeholder topHeight`**: the height of what stands in `[sidenav-top]`, for example `topHeight="40px"` for a search field. The first row then starts where it starts in the sidenav; before, it moved down by 66 px (roomy 76) when the sidenav came. It follows `--lc-sidenav-top`.
- **Charts: every word of the accessible name is an input.** `lc-area-chart`, `lc-donut-chart`, `lc-funnel-chart`, `lc-gauge`, `lc-heatmap`, `lc-line-chart`, `lc-radar-chart`, `lc-scatter-plot`, `lc-sparkline`, `lc-stacked-bar-chart` and `lc-waterfall-chart` take `chartLabel` (the words the name starts with) and, where they apply, `emptyMessage`, `unnamedSeriesLabel`, `unnamedSegmentLabel`, `unnamedBarLabel`, `unnamedAxisLabel` (also drawn), `pointsLabel`, `sizeLabel`, `rangeLabel`, `noValueLabel`, `axesLabel` and `valueOfLabel`. A page in another language no longer writes the whole name itself: with the German words a chart says "Liniendiagramm, Kosten in Tausend Euro: Plan (12 Punkte, 40 bis 50), Ist (10 Punkte, 2 ohne Wert, 38 bis 52)", and the name follows the data. An `ariaLabel` of your own still wins, and the English names are the same as before. The page *Internationalization* lists all words.
- **`lc-gantt-chart initialView`** (`GanttInitialView` = `'start' | 'today' | 'unfinished'`, default `'start'`): where the timeline stands when it first shows. On a phone only a few days fit, so a plan that began weeks ago opened on finished work. `'unfinished'` starts at the earliest task with `progress` under 100, `'today'` at today, each with one day before it. It applies once, also when the tasks load late or the chart stands in a hidden tab; from then on the reader scrolls. The name of the month stays in view at every position.
- **`lc-stat-trend iconVariant="plain"`** (`StatTrendIconVariant` = `'tile' | 'plain'`, default `'tile'`): the header icon without its tile, as large as the label's text and in its colour, so in a row of figures the values lead and not the icons. The header is then as high as one without an icon.
- **`--lc-chart-legend-radius`**: the corners of the legend marks in the stacked bar, donut, bar, radar and area chart, set on a chart, a card or the whole page. With `calc(var(--lc-radius-mark) / 2)` a category has a small square and a state keeps its round dot, so nobody takes a legend above a list of states for one of them.
- **`lc-icon mirrorInRtl`, and `iconMirrorInRtl` on the items of `lc-menu`**: mirrors a glyph where the text runs from right to left, for an icon that points sideways, such as an arrow to the next page. Off by default; the kit's own arrows are mirrored already.
- **Five more icons without a request**: `car`, `currency-euro`, `adjustments-horizontal`, `markdown` and `file-vector` are drawn inline by name, also in prerendered HTML; the set has 204 glyphs now. Apps that register their icons take `ICON_CAR`, `ICON_CAR_SOLID`, `ICON_CURRENCY_EURO`, `ICON_ADJUSTMENTS_HORIZONTAL`, `ICON_ADJUSTMENTS_HORIZONTAL_SOLID`, `ICON_MARKDOWN`, `ICON_FILE_VECTOR` and `ICON_FILE_VECTOR_SOLID`. With `unregistered: 'placeholder'` see *Compatibility*.
- **`lc-avatar` and `lc-avatar-group` in more sizes**: `xs-sm` (28 px) for a dense row, `lg-xl` (56 px) for the head of a profile, and `--lc-avatar-size` with `--lc-avatar-font-size` for a box and a text size of your own, set on the avatar, the group or any parent. In px they don't grow with the text: with `32px` and `12px` the box stays 32 × 32 px at 200 % text, for a place that can't grow. The status dot, the square corner, the person symbol, the overlap of a group and its count follow the box.
- **`lc-radio-group controlled`**: the marked option follows `value` alone. When the page refuses a choice and keeps or writes back the old value after `(valueChange)`, the old option is marked again, and the focus stays where the tap or the arrow key went. Off (the default), the tapped option stays marked until `value` changes.
- **`lc-datepicker`, dates typed with other marks**: a typed date may use `.`, `/` or `-` whatever the format of the field; the order stays the field's own. It counts while it is typed, and Enter, Space and the down arrow open the calendar on it.
- **`lc-file-upload`, emptied by the page**: `reset()` clears the selection, its list, the messages and the native input, for example after the files were sent. The same file can then be chosen again. It emits nothing. Called in the handler of `(filesSelect)`, it keeps the messages of that selection.
- **`lc-file-upload`, your own list and texts**: `[showList]="false"` leaves the list of the chosen files to the page; choosing files, the checks and the messages for refused files stay. `acceptedText` and `maxSizeText` replace the lines made from `accept` and `maxSizeBytes`, for example "PDF or image" instead of "Accepted: .pdf,image/*".
- **`lc-file-upload`, the look of the drop zone**: `--lc-file-upload-bg`, `--lc-file-upload-border` and `--lc-file-upload-hint-weight` set its ground, the colour of its dashed line and the weight of its first line. A white zone with a line in the brand colour takes `--lc-surface`, `--lc-mark` and `--lc-font-weight-semibold`; its line has 6.31:1 in the light theme and 6.88:1 in the dark one.
- **`lc-radio-group` and `lc-checkbox-group`, `legendMuted`**: a legend in quiet ink and regular weight, for a group whose question already stands above it as a heading. It stays the group's `<legend>` and has at least 5.44:1 in both themes.
- **`lc-assignment`, a short text for an empty slot**: `true` in `invalidSlots` shows `labels.missing` ("Choose an item") in a slot that is only empty, and goes when the slot is filled. A message of your own works as before.
- **`lc-combobox removeAriaLabel`**: with `multiple` it names the × of each chosen chip after its choice, for example `Remove {label}`. The default stays `Remove chip`.
- **`lc-empty-state align="start"`**: icon, title, message and action stand at the start edge, in line with the title of the card, for a card beside fuller ones. From 480 px of the component's own width the icon stands beside the text, below that above it. The component then has no padding of its own above and below, and its title is as large as the text (`size="lg"` and `messageSize="md"` keep 20 px). In a row that shrinks to its content the icon stays above; `flex: 1` or a `1fr` column gives it the room. The default is `center`.
- **`lc-accordion` and `lc-accordion-group`, `[animated]="false"`**: the body opens and closes at once, for long content that would push the page through many steps. On the group it counts for all of its items.
- **`lc-note`, `slot="start"`**: a picture before the title and the detail line: an image, `lc-icon-tile` or `lc-avatar`. It keeps its size and the text wraps beside it: at 360 px the text has 218 px beside an image of 56 px and 236 px beside an icon tile.
- **`--lc-chip-radius`**: the corners of a chip, set on the chip or on any ancestor. With `var(--lc-radius-control)` chips have the corners of the buttons and fields beside them (12 px), and the focus ring and the chips in `lc-combobox` follow. Without it a chip stays a pill.
- **`lc-spinner decorative`**: hides the spinner from screen readers, for a page that announces the wait in a live region of its own. Before, the wait was read twice.
- **Docs**: *Order of the layers* under *Surfaces*, *Hyphenation* under *Typography*, and the side edge under *Content width*. *Typography* also says what follows `--lc-font-weight-semibold`, what stays, and what a value such as 650 does in a variable and in a static font. The table on each component's page now lists every input with its type, default and description; before, 296 were missing.

### Changed

- **Dialogs, drawers with a backdrop and the toasts over them stand in the browser's top layer** (`lc-modal`, `lc-confirm-dialog`, `lc-command-palette`, `lc-drawer`, `lc-toast-outlet`). A dialog opened from a sticky column, or from a parent with `transform`, `overflow` or a `z-index`, is no longer covered, cut or moved by it. What opened last lies on top: a dialog opened from a drawer covers the drawer, a toast stays visible and clickable above a dialog, and so does the copy of an item you drag in an `lc-assignment` inside one. The panels of select, date field, tooltip and menu open above it as before; focus, Escape, backdrop clicks and scroll lock are unchanged. The first load grows by at most 0.1 kB, and browsers without the popover API keep the layers of 4.0. A drawer without a backdrop (`[showBackdrop]="false"`) is part of the page and stays there, so it lies below an open dialog.
- **Header, container and footer stand on one side edge**: 17, 24 and 32 px from 0, 640 and 1024 px (roomy 17, 24, 30 and 40 px from 0, 640, 768 and 1024 px). Before, the logo, the text and the footer's first link stood at 16, 17 and 24 px on a phone and at 24, 32 and 24 px from 1024 px. The header in `lc-app-shell` doesn't move; a footer there stands on the header's edge.
- **Roomy density on a phone**: below 768 px `data-lc-density="roomy"` has the gaps and card paddings of `compact`, for example `--lc-gap` 14 px instead of 20 and `--lc-card-padding` 17 px instead of 22, so a card gives its content 10 px more width. Headings, titles and table cells stay larger. From 768 px nothing changes, and `compact` doesn't change at any width.
- **`lc-description-list`: a `total` looks like the total row of `lc-table`** (`footerRow`): a 2 px line in the mark colour above and the selected ground, instead of a thin line above and a double line below; term and value are semibold with tabular figures. In a card, drawer, modal or popover the ground runs to the side edges, and at the end of a card or popover it closes the lower corners; on the page it is as wide as the list. The texts stay in line with the other rows. Contrast on the ground: text at least 4.72:1, the line 5.42:1 (dark 5.59:1). The row is 39 px high instead of 41, with `size="sm"` 36 instead of 30. What a screen reader reads is unchanged.
- **`lc-progress-bar` and `lc-progress-ring`** have a line of 1 px on the edge of the empty part, so the end of the scale shows on every ground: at least 3.5:1 on the page, a card and every soft tone; the empty part alone had 1.0 to 1.7:1. The line is inside, so no size changes, and the filled part covers it. It also reaches the bars of `lc-summary-band` and `lc-file-upload`. With `accent` in the dark theme the empty part is a step darker, because the filled part had 2.5:1 on it; now it has at least 3:1.
- **`lc-card` with an action in the head**: the title is never narrower than its longest word. Where a search field has no room beside it on a phone, it takes a line of its own, at least 12 px below the title; before, it covered the title. The narrowest width of such a head is its widest part now, so a card that shrinks to its content can get narrower. `headerActionWrap` still gives the action the whole line.
- **`lc-card truncateTitle`** shows up to two lines before the "…" from 125 % text, where one line holds only a few letters. At normal text size the title keeps its one line.
- **`lc-card variant="muted"`** no longer turns the icons of other components grey. An icon tile, a button, a badge or a chip in it keeps its colours, and so does the card's own `icon`; the icon of a tile had 1.0:1 on its tile. An icon in your own content stays quieter than the text.
- **Buttons**: a pressed `outline` or `ghost` button with a `tone` has a lighter ground, because its label had 3.5 to 4.5:1 on it; now at least 4.5:1 on the page, in both frames and on both bands. `variant="secondary"` keeps its tint when it is hovered or pressed, and its line shows the state. A toggle that is on (`ariaPressed`) deepens less when it is hovered. On a selected or a hovered row take `outline` or `ghost`: the tint of `secondary` comes on top of the row's.
- **The selected entry of the light frame** (`--lc-frame-selected`) is a step nearer to the frame, so the label of a `secondary` button on it keeps 4.5:1 (before 4.46, hovered 4.36).
- **`lc-summary-band`, figures with large text**: they stand one below the other where a name of 6.5rem no longer fits beside the next one, at 360 px from text at 150 %. Before, at 200 % names ran up to 47 px past their tiles and amounts broke inside the number. At normal text size a band wider than 260 px looks as before.
- **`lc-provider-button`** has the corners of the kit's buttons and fields by default (`shape="control"`, 12 px, follows `--lc-radius`). `shape="pill"` keeps the round look of 4.0.
- **`lc-table focusRow()`** also works for rows that aren't clickable: the row takes the focus without becoming a tab stop, and Tab goes on to the next control. The focus ring now shows after a mouse click, too.
- **`lc-assignment`**: while the pool shows the free items (`poolShows="free"`, the default), the list of a slot offers the same ones plus the item it holds. Before, it offered all of them, also those of other slots. With `poolShows="all"` nothing changes.
- **The error of a bound form** is a line of 18 px, as below `lc-input` (before 16.8), in the seven fields that take an `error` now. It stands 4 px below `lc-color-picker` (before 12) and 4 px below the thumb of `lc-slider`, or below the ends of its range (before 2 px below the thumb and 10 px below the ends). In `lc-rich-text-editor` it stands in the row of the counters instead of a line of its own below them.
- **`lc-bar-chart showValues`**: values that would run into each other are left out in steps, at every text size, so a value always stands over a named column. One that a higher bar beside it would cover moves aside, or is left out where it has no room. The accessible name keeps every value.
- **`lc-bar-chart`, the last name**: with `labelLayout="thin"` it ends inside the chart, and with the default `'axis'` the room on the right grows for a name wider than its column.
- **`lc-gantt-chart`, the rim of the bars** has at least 3:1 on the card, on a weekend and on the bar's own ground, in both themes (before 1.5 to 1.9:1 on the card). It alone shows where an unfinished task ends. It is 1 px as before, and 2 px under the pointer. No bar changes its size.

### Fixed

- **`lc-table`, wider than its place, scrolls in its own area, with the keyboard too** (WCAG 2.1.1). Where a table is too wide, the area is a tab stop with a name and a focus ring, and the arrow keys move it; a table that fits gets no tab stop. In a CSS grid, a flex row or a box that shrinks to its content the table used to widen the page instead: on a 360 px phone a table of 655 px in a plain grid made it 311 px too wide. Beside a text without a width the table now gives way, down to 6rem, where it used to keep the width of its words: give that text `flex: 1` or a `1fr` column, and the table keeps its width.
- **`lc-table`, the list on phones**: all lines of an entry start on one edge. One after a column with `align: 'end'` stood 22 px further in.
- **`lc-table size="sm"`**: head and rows have the documented height, 34 px instead of 42 for a row (roomy 48 instead of 56, on touch screens 44 instead of 48), and the head has the 12 px text of the cells. The list on phones doesn't change.
- **Fields in a narrow column**: `lc-combobox`, `lc-tag-input`, `lc-search-input`, `lc-color-picker` and `lc-select` keep to a grid column of plain `1fr`. At 360 px with text at 200 % they were 322 to 479 px wide in a column of 296, and `lc-select` with a long choice was 538 px wide in 328 at normal text size too, so the page scrolled sideways. Beside a text without a width they give way, too, but keep 8rem, on a phone at most 37 % of the window; `lc-select` keeps the first 3.5rem of its choice. Give the text `flex: 1` or a `1fr` column, and the field keeps its width. With `multiple` a long choice of `lc-combobox` now wraps inside its chip (before, 408 px wide in 296). The "…" of a placeholder that `lc-select` cuts has the colour of the placeholder's text.
- **`lc-radio-group` in a form** follows the form: when the page or the form's model writes the old value back after a tap, the old option is marked again. Before, the tapped one stayed marked while the form held the other value.
- **`lc-rating` in a narrow column**: with `showValue` the value, and if needed the label, takes a line of its own where the parts don't fit beside each other, and a long value or count wraps. Before, the value stood on the last stars (large stars with a label at 360 px), the page got wider than the window (with a count at 320 px), or five stars shrank from 44 to 39 px. More than five stars share the whole line, so ten have 32.8 px each on a page of 360 px instead of 29. Beside other content, in a list row or a table, stars and value stay on one line as before: a read-only rating of up to five stars without a count at every width, every other one from 768 px. A visible label goes above its stars where the row leaves too little room.
- **`lc-file-upload`, removing a file by keyboard**: the focus goes to the × of the next file, else of the one before, else to the upload zone. Before, it fell to the page and nothing was marked.
- **Long words and lines stay inside.** In `lc-accordion` a line that doesn't wrap, such as a file name or code, no longer widens the grid column or flex row around it: at 360 px such a page was up to 1174 px wide. In `lc-alert` a German compound or an email address longer than its line breaks; in an alert of about 260 to 340 px it could leave the text box, run over the × and stand up to 39 px past the outline. A long word in a term of `lc-description-list layout="stacked"` breaks, too, and the text on a drop target of `lc-assignment` wraps ("Replace Responsible" was cut at 360 px with text at 200 %).
- **`lc-confirm-dialog` at enlarged text**: where the two buttons have no room side by side, they take a line each. Before, at 200 % text the first one stood up to 69 px outside a window of 360 px, and nothing scrolled to it. A footer of your own in `lc-modal`, also one copied from the stories, needs the same: put buttons that stay side by side on a phone into one element with `slot="footer"`, `display: flex` and `flex-wrap: wrap`.
- **`lc-toast` at enlarged text**: where the action and the × have no room beside the message, they stand at the end of the line below it, also in RTL. Before, that line began at the start, and the × stood up to 322 px away from the edge where it is otherwise.
- **No hyphens in names**: an element you put into the body of `lc-accordion` or `lc-note`, into a narrow `lc-alert` (below 16rem) or into the `title-suffix` of `lc-page-header` no longer inherits automatic hyphenation, so a file name or an ID keeps its spelling. Longer text in such an element needs `hyphens: auto` of its own; text written directly in the body hyphenates as before.
- **`lc-hero` with media and large text**: from 125 % text the media stands beside the text only while the hero has 54rem for both, and below it otherwise. At 200 % text in a window of 1024 px the title has 736 px and takes 2 lines; before, it had 168 px and took 11. At normal text size nothing changes.
- **`lc-next-step-card actionsLayout="stacked"`**: the card's own buttons and its link fill the line and are equally wide, with both `actionsStyle` values (at 360 px 242 and 242 px instead of 150 and 208). A long label takes a second line and is never cut.
- **`lc-next-step-card`, a projected button with `fullWidth`** fills a line of its own again at every card width, as up to 3.65, and with `fullWidth="mobile"` up to 480 px of window width; in 4.0 it was as wide as its label. A second action without it keeps its own width, on the line after or before. Two buttons with `fullWidth` stand one below the other, where 3.65 let them share a line. In a row (`layout="row"` from 44rem) the button stays as wide as its label. Leave `fullWidth` out where the button should stay at the end of a wide card.
- **`lc-card footerLayout="equal-inline"`**: the buttons keep the corners of a button (12 px instead of 20), so the corner stays clear of a label of two or three lines. A button breaks its text or takes a line of its own only when it has less than 2 px left beside it (before 8), so two short answers stay on one line at 320 px with a wide font, too. Labels are centred, so where there is room nothing else changes.
- **`lc-sidenav` and `lc-sidenav-placeholder`**: the items of a section look like loose items: 15 px text instead of 14 in `roomy` and on touch screens, and in a section without groups no gap of 4 px (roomy 6) between them. Everything inside a group has 14 px there, a group in it included (was 15).
- **`lc-sidenav-placeholder`** has the boxes of `lc-sidenav` in more cases, without a new input: the heading of a foldable section (28 px high instead of 36, on a phone instead of 44, so the rows below it moved), the collapsed rail with groups (1 px, roomy 9), and rows at larger text.
- **`lc-sidenav`**: the docs of `[sidenav-bottom]` say what holds since 4.0: it stands at the bottom edge of the rail, also below a header and with few items.
- **`lc-app-shell`**: a side navigation that is taller than the window no longer makes a short page higher, only the navigation scrolls (before, 728 px in a window of 600). With a footer the page still scrolls as far as the footer needs.
- **`lc-bottom-nav`**: a label a few pixels wider than its column stands on one line when the labels beside it are short, so a bar of five keeps 74 px at 360 px (it grew to 86 px). Two long labels wrap as before and never touch.
- **Right to left**: in landscape `lc-app-shell` keeps the side of the notch free for the side navigation, the page and `[shell-bottom-bar]` (before, the opposite side). A badge in `lc-bottom-nav` stands at the end of its icon, on the left, and "99+" on the last entry ends at the entry's edge. The calendar of `lc-date-range-picker` keeps 8 px to both edges of the window; at 320 px it touched the left one.
- **`lc-toggle-group fullWidth` with long labels**: options that don't fit beside each other take rows over the full width, and a label wider than a row wraps, with a hyphen in the language of the page. Before, at 360 px a label of 25 letters ran 14 px over the next option, at 200 % text 105 px, and on a touch screen seven options of one letter made a page of 320 px scroll sideways. In `lc-filter-bar` two long labels made a page of 360 px 36 px too wide, at 200 % text up to 179 px; there they take rows, too. Options that fit stay equally wide in one row; on a touch screen a longer word takes more than its part.
- **Options in rows on a touch screen** (`lc-toggle-group`, the filters of `lc-notification-center`): the rows are 6 px apart instead of 2, and a tap selects the option under the finger. Before, a tap in the lower part of an option could select the one below it: in the filters at 360 px on 5 % of the option, in both at 200 % text on 34 to 58 %.
- **On a phone with text at 200 %** nothing is cut or out of reach any more in these components. At normal text size they look as before:
  - `lc-calendar`: the switch has a line of its own and its options take rows. Before, "Month" stood outside the card at 360 px and "Week" was cut; at 320 px neither was in reach. Where the columns of the month are narrower than the weekday names, a name of more than two letters shows its letter, and the circle of the picked day no longer covers the numbers beside it, where a tap chose the wrong day. "No events" goes under its date.
  - `lc-rich-text-editor`: the buttons of the modes take rows. Before, the third one stood outside the frame.
  - `lc-notification-center`: a long title takes a second line, and the count of unread messages stays beside it. Before, both were cut at the edge of the panel.
  - `lc-checkbox` and `lc-radio`: a word wider than its line breaks with a hyphen. Before, a German compound made the page up to 125 px too wide.
  - `lc-list`: a badge, a metadata text or an action goes below the text of its row, at the end edge, where the text would keep less than 7rem; a chevron stays beside it. Before, the text of such a row kept 0 to 133 px at 360 px, one or two letters per line, and a row was up to 1921 px high; now it has 154 to 245 px, and the highest row is 488 px. The initials stay inside their circle ("MW" was 51 px wide in 38).
  - `lc-sidenav` as a drawer, from 125 % text: every name is whole, on as many lines as it needs, the brand and its second line too. A hint stands under its name, and from the third level on the names get no further indent. In a window of 360 px the panel is 316 px wide instead of 280, so 44 px of the page stay to tap, and the × keeps its size. Before, six of 13 German names ended in "…" there, where a touch screen has no tooltip for the rest, and the × covered part of the brand or of the first row. The docked side navigation keeps its one line and the tooltip.
- **`lc-tree-view`, Markdown and SVG files**: the tree draws their icons itself. Before, they were loaded from the app's icon folder, so an app without one had a failed request for each and showed a "?" in the row. The icons of source code, tables, archives and media are still loaded from there.
- **`lc-slider` in forced colours**: below 1024 px the track is 4 px high again. Before, it filled its touch area of 44 px and covered the label above it.
- **Charts follow the reader's text size at once.** `lc-area-chart`, `lc-bar-chart`, `lc-line-chart`, `lc-radar-chart`, `lc-scatter-plot`, `lc-stacked-bar-chart` and `lc-waterfall-chart` read the text size when they were first drawn. After a change on the open page the names ran into each other until the next reload.
- **`lc-bar-chart` with text at 200 %**: names and values stay inside the chart and apart from each other. At 360 px twelve month names overlapped by up to 17.8 px. With `labelLayout="axis"` a name now ends in an ellipsis, or every second (third, …) one is drawn, and a value below a negative bar keeps clear of the bar and the names.
- **`lc-gantt-chart` with enlarged text**: rows and group bands grow with the text, and a name takes up to six lines instead of two. At 360 px and 200 % a name lay over the next one, and the word for today was cut.
- **`lc-log-viewer` on a phone and with enlarged text**: lines no longer lie over each other (at 200 % by 14 px), and the toolbar with its search field wraps instead of cutting the last level off or making a page of 320 px scroll sideways. Long counts such as "1250 warnings" are whole at 360 px, and each tool takes the taps on its own face; before, the last 4 px of a button triggered its neighbour.
- **`lc-log-viewer` with reduced motion** opens at the end of a log and stays there while lines arrive. Before, a running log could lose its end in every browser (in Chrome and Edge it was 1,084 px behind after 62 lines). A log of 20 lines in a viewer 240 px high opened 220 to 280 px above its end in Firefox and Safari, and in Chrome and Edge it jumped up and down by 220 px on every frame. While the log follows (`autoScroll`), only the reader leaves its end, with a step upwards, and only then `scrollStateChange` reports `atBottom: false`; so the view also stays at the end when the text size changes on the open page.
- **Charts with text at 200 %**: in `lc-area-chart`, `lc-line-chart`, `lc-heatmap`, `lc-stacked-bar-chart`, `lc-waterfall-chart`, `lc-gauge` and `lc-donut-chart` no text lies over another one any more, and names and values stay inside the chart. Where names have no room, every second (third, …) one is drawn; an `emphasized` column of the stacked bars keeps its name and its total, and the accessible name stays the same. Gauge and donut grow as a whole, as far as their cell is wide (also in an app whose root size is above 16 px). The values in a heatmap take the size that the widest one has room for, and a waterfall chart with `layout="columns"` changes to rows, as with `'auto'`, when a name would be cut or two values would touch. Before, at 360 px names overlapped by up to 31 px and values by up to 66 px. At normal text size these charts look as before.
- **Legends of the charts**: a long name wraps inside its entry, and in the donut and stacked bar chart a value without room beside its name stands below it. Before, a legend could stand outside its chart: at 360 px with text at 200 % by up to 53 px, which made the page scroll sideways.
- **`--lc-log-viewer-line-height`** works when it is set on `lc-log-viewer` or on any ancestor. Give it in `rem`, so that it grows with the text.
- **`lc-pipeline`**: in a horizontal pipeline a word wider than its step breaks at a syllable, with a hyphen ("Freigege-ben"). Before, it left a single letter on the next line. It needs the `lang` of the page; words that fit stay whole. Chrome, Edge and Firefox don't hyphenate an English word that begins with a capital letter: give such a step a short name, or write soft hyphens (`\u00AD`) between its syllables.
- **`lc-table`, `bar` with `footer: true`**: the bar of the total stands exactly under those of the other lines. Its zero line was 1.7 px off and its track 3.8 px shorter.

### Compatibility

- No API breaks and no new dependency: every new input, field, slot and hook is optional. A `Record<…>` in your code that lists every value of a type needs the new ones: `control` for `ProviderButtonShape`, `xs-sm` and `lg-xl` for `AvatarSize`, `below` for `NextStepCardActionsLayout`.
- **Visual baselines** move in these places. An open drawer can also differ by a few levels at edges and shadows; no box moves.
  - *Cards and actions*: stacked `lc-next-step-card`s and a projected `fullWidth` button in one, `equal-inline` card footers, a card head whose action has no room beside the title, icons in a muted card, `lc-provider-button` without `shape`, `lc-toggle-group fullWidth` whose labels don't fit beside each other, `lc-accordion` with a line that doesn't wrap, `lc-alert` with a word longer than its line. On a touch screen also `lc-toggle-group fullWidth` where a word needs more than its equal part (it keeps 8 px on each side, from seven options on 4 px), `lc-filter-bar` with a switch (its options are as wide as their words), and the filters of `lc-notification-center` in two rows (4 px higher).
  - *Rows and numbers*: description lists with a `total`, tables with `size="sm"`, tables that made their page too wide, a table with `bar.footer`, the list on phones with a line after an `align: 'end'` column, `lc-progress-bar` and `lc-progress-ring`, also in `lc-summary-band` and `lc-file-upload`.
  - *Fields*: the error line of a bound form in the seven fields named above, `lc-combobox`, `lc-tag-input`, `lc-search-input`, `lc-color-picker` and `lc-select` where their column or row was too narrow for them, an `lc-rating` whose value or label takes a line of its own, on a phone or, with a label, beside a long text.
  - *Charts and logs*: every `lc-gantt-chart` (the rim of its bars, and the name of the month where the timeline is scrolled), bar charts whose values or last name had no room, a chart legend with a name longer than its column, `lc-log-viewer` at phone widths where its toolbar was too long for one line, `lc-pipeline` with a word wider than its step.
  - *Page and navigation*: up to 8 px (roomy 13) at the sides of `lc-header` and `lc-footer`, sections in `lc-sidenav`, an `lc-sidenav-placeholder` that didn't match its sidenav, the height of a short page beside a side navigation taller than the window, a bottom navigation with a label up to 4 px a side wider than its column, pages in RTL, pages in the roomy density below 768 px.
  - *In a state*: `outline` and `ghost` buttons with a `tone` while they are pressed, `secondary` buttons while they are hovered or pressed, a toggle that is on while it is hovered, the selected entry of the light frame.
  - *At large text*: a hero with media, the figures of `lc-summary-band`, cut card titles, toasts with an action, confirm dialogs, options in rows (`lc-toggle-group`, the levels of `lc-log-viewer`), and the charts and other components listed under *Fixed* for text at 200 %.
- **An element of your own with a high `z-index`** no longer lies above an open dialog. Give it `popover="manual"` and call `showPopover()` after the dialog has opened, or set `data-lc-top-layer="off"` on `<html>`: it keeps dialogs, drawers and toasts on the page with a `z-index`, as up to 4.0.
- An app that turns the top layer off for the overlays of `@angular/cdk` (`OVERLAY_DEFAULT_CONFIG` with `usePopover: false`) needs `data-lc-top-layer="off"`, too; otherwise a dialog covers its own select, date, menu and tooltip panels. With the CDK's default there is nothing to do.
- **A header above a side navigation without `lc-app-shell`** moves its end group by 8 px (roomy 10) from 1024 px (the menu button and the brand stay); `--lc-header-padding-inline: var(--lc-card-padding-lg)` keeps the edge of 4.0. A header with `navItems` has 2 px less room from 1024 px in `compact` and as much as before in `roomy`; in `lc-app-shell`, where its sides don't move, it has 14 px (roomy 20) more.
- **`--lc-card-padding-lg` on a parent** now moves the sides of `lc-header` and `lc-footer` only between 640 and 1023 px, outside `lc-app-shell`: below they read `--lc-card-padding`, from 1024 px `--lc-card-padding-xl` (32 px, roomy 40). Set `--lc-content-padding-inline` to your value instead; it moves the logo, the text and the footer together, at every width.
- A stacked description list that already sets `separator`, so far without effect, gets its lines.
- The styles of the class `lc-table-wrapper--stack` are gone. No input ever set it; the list on phones is `phone` on the columns.
- **Icons with `unregistered: 'placeholder'`**: register `ICON_CAR`, `ICON_CURRENCY_EURO`, `ICON_ADJUSTMENTS_HORIZONTAL`, `ICON_MARKDOWN` and `ICON_FILE_VECTOR` where your app draws these five itself; `lc-tree-view` brings its own. They were loaded before; now they show the placeholder, and the console names the constant. A glyph of your own under one of these names still wins.
- **For tests that read the DOM** (a new box without content stays in the DOM and takes no room):
  - `lc-card`: `.card__header-start` stands before the title in the head. The title of a collapsible card, or of a clickable one with `clickTarget="heading"`, stands in a `.card__title-text` inside its button.
  - `lc-next-step-card`: the buttons stand in `.lc-next-step-card__buttons` inside `.lc-next-step-card__actions`, and `.lc-next-step-card__note` follows them.
  - `lc-note`: the title and the detail line stand in `.lc-note__text`, beside a box for the picture. `lc-summary-band`: a box for the status follows the heading.
  - `lc-rating`: the stars and the value stand in `.rating__field`, after the label. `lc-slider` and `lc-color-picker`: the error stands after the field's box instead of inside it.
  - `lc-toggle-group`: the group stands in `.lc-toggle-group__box`, and the label of an option in `.lc-toggle-group__label`; its text and its name are the same.
  - `lc-progress-ring`: one more circle, `.lc-progress-ring__edge`, stands between the empty part and the arc. `lc-bottom-nav`: a label has a new attribute, `data-beside`, with the labels beside it; its text and its name are the same. `lc-calendar`: a weekday name of more than two letters has a new attribute, `data-letter`; its text is the same.
  - `lc-area-chart`, `lc-bar-chart`, `lc-gantt-chart`, `lc-heatmap`, `lc-line-chart`, `lc-radar-chart`, `lc-scatter-plot`, `lc-stacked-bar-chart` and `lc-waterfall-chart` end with a hidden, empty `<span aria-hidden="true">` that measures the text size. The `<svg>` of `lc-gauge` has no `width` attribute any more; its size stands in the style sheet.

### Known

- **`lc-list`, a long name beside a badge on a phone**: in a dialog or a card at 360 px and in a drawer at 320 px, a badge of 107 px leaves 83 to 90 px for the text of the item, so a long German compound breaks after a few letters and the item is about 147 px high. The rule that puts the badge below the text applies only from enlarged text on (see *Fixed*). The same in 4.0.0; at 1280 px nothing changes.

## [4.0.0] - 2026-12-26

One look for all components, one name for each thing, and one brand colour to set. The components are built for Signal Forms, components that did the same are merged, and a command does most of the move. This release has API breaks and needs Angular 22; apps on Angular 21 stay on 3.x. The way over is described in *Guides/Moving to 4.0*.

### Added

- **One brand colour**: `--lc-brand` on `:root` is enough. The kit computes shades, tints, the frame, the focus ring and the dark theme from it and holds the contrast itself. A spec checks nine brand colours, among them a bright yellow, a near white and a black, in both themes and with both frames: text reaches 4.5:1 on every ground, icons, field lines and focus rings 3:1. A dark brand colour, a navy for example, keeps its shape in the dark theme: full buttons, switches and chosen boxes take a lighter step of it there.
- **A profile per project**: `data-lc-frame="brand | light"` on `<html>` sets a coloured or a light header and navigation, `data-lc-density="compact | roomy"` the density, `--lc-radius` the corners. `compact` (the default) is for tools: a table row has 42 px and a button 36 px. `roomy` is for websites: 56 and 44 px. On touch screens every control has at least 44 px in both.
- **Six area colours**: `accent` 1 to 6 on `lc-tab`, `lc-progress-bar`, `lc-progress-ring`, `lc-bar-list`, `lc-icon-tile` and on navigation items gives an area of an app its colour, the same one everywhere (`--lc-area-1` to `-6`).
- **Signal colours** for a dot, a bar or the box of an icon: `--lc-signal-success`, `-warning`, `-danger`, `-info`, `-pending` and `-neutral`, and `-high` and `-medium` for the steps of a scale. They are brighter than the tones for text (`--lc-tone-…`) and reach 3:1 on every ground and on a track, so never use them for text.
- **`.lc-band`**: paints a ground in the brand colour. Everything on it reads the colours for a dark ground, so buttons, links, badges and focus rings need no variant of their own. `lc-hero`, `lc-footer`, `lc-summary-band` and the frame of `lc-app-shell` do it by themselves; `.lc-surface` inside returns to the page's colours. `.lc-band--bright` beside it is for an amber or an orange: the ground keeps its strength, and the text and the main button on it are dark.
- **`lc-action-bar`** (new entry `action-bar`): the actions of a long page or form in one bar at the lower edge of the window. `message` is a live region, for example "3 unsaved changes". A control that takes the focus stops above the bar, and the toasts at the bottom stand on it.
- **`lc-summary-band`** (new entry `summary-band`): the most important number of a page on one area in the brand colour, with a progress bar and up to four more figures. `layout="split"` puts the figures beside the number.
- **`lc-bar-list`** (new entry `bar-list`): how a total spreads over a few names, one row each with a bar and the number. With `selectable` a row is a toggle, so the card is the filter of the list below it. A row has 24 px beside a mouse and 44 px to touch.
- **`lc-icon-tile`** (new entry `icon-tile`): an icon on a small square in an area colour, in front of a category or a table group.
- **`lc-table` as a list on phones**: give the columns a place with `phone: 'title' | 'detail' | 'meta'`, and below 560 px of its own width the table is a list with a title, a detail line and a small line per row. `hideBelow: 'sm' | 'md' | 'lg'` drops a column below 560, 760 or 900 px of the table's width instead.
- **`lc-table loadOnScroll`**: one list instead of pages. The table starts with `pageSize` rows and adds as many whenever its end comes near. `[(visibleRows)]` brings a reader back to the same place after a detail page. The rows come from `data`; the table loads nothing from a server.
- **`lc-table`: `framed`** (the table as a card; on by itself on the page, see *Changed*), **`a[lcTableRowLink]`** (the link that opens the row, with the whole row as its target), **`[lcTableSelectionBar]`** (your actions for the selected rows), `phoneSelect`, `selectionLabel` and `selectionSkipLabel`. `selectRowAriaLabel` also takes a function, so every checkbox can name its row.
- **`lc-tabs variant="pill"`**: tabs as boxes, for records that stay open side by side. `group` puts neighbours into one box, `closable` and `(closed)` close a tab with the pointer or the Delete key, `accent` colours its icon.
- **`lc-assignment` in groups**: slots with the same `group` stand under one heading that counts them ("2 of 3 assigned"), side by side from 60rem of width. The pool shows only the items that no slot holds yet, with the button "Show all"; `poolShows="all"` starts with all of them. The new texts are `allAssigned`, `free`, `showAll`, `showFree` and `assignedCount` in `labels`.
- **`lc-select`: `description` on an option**: a second line under the label in the list, for example a sample or an address. The search finds it too.
- **`lc-kanban-board`: the person of a card with an avatar.** The initials stand before the name (`assignee`), in the colour you give with `assigneeColor`, for example `member-3`. `priorityLabels` translates the word of a priority.
- **`lc-calendar`: `accent` 1 to 6 on an event** gives it the area colour of its project or its calendar, in the month as in the week and day. `[(date)]` says which month, week or day the calendar shows, and `today` fixes the day that counts as today, for sample data, tests and prerendered pages. `--lc-calendar-hour-height` (`3.75rem`) is the height of an hour in the week and the day. The new texts in `labels` are `view`, `allDay`, `noEvents` and `more`.
- **Every field component**: `value` as a two-way model (`checked` on `lc-checkbox` and `lc-switch`), and `errors`, `touched`, `invalid` and `(touch)` for Signal Forms. The error text of the schema shows in the field once it was left. `ariaLabel` names a field that shows no label; it is new on `lc-combobox`, `lc-slider`, `lc-tag-input`, `lc-password-input`, `lc-verification-code-input`, `lc-copy-field` and `lc-date-range-picker`, and a visible `label` wins.
- **One column for a website**: `contentWidth="xl"` (or `"lg"`) on `lc-header`, `lc-hero` and `lc-footer` puts their content on the column of `lc-container` with the same size, so the logo, the title, the text and the first link of the footer stand on one line at every width, while the grounds run to the edges of the window. `lc-hero` had `"lg"` before; it now follows the sides of the container, which depend on the density.
- **Charts that say more**: `group` on a bar of `lc-bar-chart` (the bars of a group share a colour, and the legend names the groups), `showRates` with `rateLabel` on `lc-funnel-chart` (how many go on to the next step), `showScale` on `lc-gauge` and on `lc-heatmap` (there with `scaleLabels`, "Less … More"), `showTargetLabel` on `lc-target-bar` (the name and the value above the mark), `color` on a bar of `lc-waterfall-chart` and `layout`: on a phone, or wherever a name would be cut or two values would touch, its steps are rows with the full name, the value and a bar (`layout="columns"` keeps the columns), `startLabel`, `endLabel` and `legend` on `lc-state-strip`, `todayLabel` and bands for the groups on `lc-gantt-chart`, `sparklineTone` on `lc-stat-trend`, and `showBars` on `lc-bar-list`.
- **Parts of an app**: `dismissible`, `dismissAriaLabel` and `(dismissed)` on `lc-next-step-card`; `panelRole` and `bodyPadding` on `lc-drawer`; `titleLoading` on `lc-page-header`, a placeholder that holds the place of a title that isn't known yet; `rowClickable` and `focusRow()` on `lc-table`, `footer` on a column with bars, and `loadMoreLabel` and `visibleRowsLabel` for the list that grows; `showSearch`, `unreadLabel` and an `icon` per message on `lc-notification-center`; `iconAccent` on an item of `lc-list`; `dropTargetId` on `lc-tree-view`; `maxVisible` on `lc-gallery` (the last tile says how many more there are and opens them); `liveLabel` and `pausedLabel` on `lc-log-viewer`; `unavailableLabel` on `lc-picture`, for a picture that can't be loaded; `device="browser"` with `address` on `lc-device-frame`; `progressLabel` on `lc-stepper` and `pageOfLabel` on `lc-pagination`, the short forms on a phone; `count` with `countLabel` on `lc-rating`; `showTicks` and `showRange` on `lc-slider`.
- **More inputs**: `label`, `helperText`, `ariaLabel` and `showRequiredIndicator` on `lc-rich-text-editor`, which was the only field without a label of its own (its accessible name was the placeholder; on a phone its toolbar now has two lines and the split view stacks, and with `readonly` the formatting buttons are gone), `fullWidth` on `lc-toggle-group` (the options share the width of its box in equal parts, for example above a list on a phone) and on `lc-switch` (the text at the start of the row, the switch at its end, for a list of settings), `swatchNames` on `lc-color-picker` (a name for each colour of the palette, for screen readers and as a tooltip), `iconAccent` on `lc-page-header` (the icon in the colour of an area, as in `lc-list`), `relationLabels` on `lc-dependency-viewer` (the words of the lines), `layout="row"` on `lc-next-step-card` with both variants, `today` on `lc-month-grid` and `lc-gantt-chart`, like `today` of `lc-calendar`, `errorLabel`, `warningLabel` and `lineLabel` on `lc-log-viewer` for a count of one, `variant="separate | outlined | plain"` on `lc-accordion-group`, `form` on `lc-button` (submits a form that stands elsewhere), `fullWidth` on `lc-menu`, `inputmode` on `lc-input`, `indeterminate` on `lc-progress-ring`, `emphasized` and `variant="plain"` on `lc-stacked-bar-chart`, `showPointLabels` on `lc-scatter-plot` (names beside the dots), `legendAlign` on `lc-area-chart`, `lc-radar-chart` and `lc-scatter-plot`, as on the other charts, `actionTone` on `lc-list`, `required` on `lc-number-input`, `firstDayOfWeek` on `lc-datepicker`.
- **`lc-empty-state [headingLevel]="1"`** for a page that is nothing else, such as "Page not found".
- **Icons** `ICON_CHECKLIST`, `ICON_STACK_2`, `ICON_LIST`, `ICON_LIST_NUMBERS`, `ICON_QUOTE`, `ICON_BRACES`, `ICON_BOLD`, `ICON_ITALIC`, `ICON_UNDERLINE`, `ICON_STRIKETHROUGH`, `ICON_H_1`, `ICON_H_2`, `ICON_H_3` and `ICON_PALETTE`, with `ICON_STACK_2_SOLID`, `ICON_LIST_SOLID`, `ICON_QUOTE_SOLID` and `ICON_PALETTE_SOLID`: 196 glyphs come with the kit, up from 178. The toolbar of `lc-rich-text-editor` no longer fetches its glyphs.
- **Docs**: *Guides/Moving to 4.0*, *Guides/Choosing a component* (which one of two that look alike), and *Design tokens* in three levels: base values, roles, hooks of single components. Every input has a description and its default, in the stories and over MCP.

### Changed

- **`tone` says what something means, `variant` says which form it has**, on every component. The tones are `neutral`, `primary`, `success`, `warning`, `danger`, `info` and `pending`. `error`, `destructive`, `negative` and `critical` are `danger`, `default` and `secondary` are `neutral`, `positive` is `success`.
  - *On components* `tone` replaces `variant` (`lc-alert`, `lc-badge`, `lc-button`, `lc-chip`, `lc-confirm-dialog`, `lc-split-button`, `lc-switch`), `color` (`lc-gauge`, `lc-progress-bar`, `lc-progress-ring`, `lc-sparkline`) and `sentiment` (`lc-stat-trend`). `lc-list` has `actionTone` beside `actionVariant`.
  - *In items* it replaces `variant` (a toast, a `MenuItem`, `ConfirmOptions` and the badges of `lc-header`, `lc-sidenav` and `lc-bottom-nav`), `color` (`CalendarEvent`, `GanttTask`, `TimelineItem`), `status` (`ChatMessage`, `DependencyNode`), `type` (`Notification`) and `state` (`StateStripSegment`).
  - *The same words* are in `tone` on `lc-status-dot`, `lc-target-bar`, `lc-term-band` and a `TableColumnBar`, in `forecastTone` on `lc-target-bar`, in `statusTone` of a `DescriptionListItem` and in `stateLabels` on `lc-state-strip`.
- **Custom properties** have one name each, starting with `--lc-`. The names of 3.x (`--color-…`, `--spacing-…`, `--font-size-…`, `--border-radius-…`, `--elevation-…`) are gone, and so are the TypeScript constants of `@lifecorner/angular-ui-kit/tokens`.
- **One name for one thing.** Where components had several names for the same thing, one is left. The command writes the new names in templates and in code, and section 6 of *Guides/Moving to 4.0* lists all of them by component; here the old names are in brackets.
  - *Texts*: the line below a field is `helperText` (`helpText` on `lc-checkbox`, `lc-radio`, `lc-checkbox-group`, `lc-radio-group` and `lc-switch`, `hint` on `lc-verification-code-input`). The text of an empty list is `emptyMessage` (`emptyText` on `lc-table`, `lc-target-bar` and a `CommandPaletteGroup`, `noOptionsLabel` on `lc-select`, `noDataLabel` on `lc-bar-chart`). A heading is `title` (`heading` on `lc-drawer` and `lc-empty-state`, `cardTitle` on `lc-next-step-card`) and its level `headingLevel` (`level` on `lc-page-header`, `titleTag` on `lc-next-step-card`).
  - *Labels*: `loadingLabel` (`busyLabel` on `lc-list`, `lc-menu` and `lc-sidenav`), `infoLabel` (`infoText` on `lc-pagination`), `targetLabel` (`targetLegend` on `lc-bar-chart`), `rejectionLabels` with `type` and `size` (`typeRejectedLabel` and `sizeRejectedLabel` on `lc-file-upload`), `priorityLabels` with `low`, `high` and `urgent` (`lowPriorityLabel`, `highPriorityLabel` and `urgentPriorityLabel` on `lc-notification-center`).
  - *Names for screen readers* end in `AriaLabel`: `stopAriaLabel` on `lc-chat` (`stopLabel`), `zoomInAriaLabel`, `zoomOutAriaLabel` and `resetZoomAriaLabel` on `lc-dependency-viewer` (`zoomInLabel`, `zoomOutLabel`, `resetZoomLabel`), `separatorAriaLabel` on `lc-split-pane` (`separatorLabel`), `brandAriaLabel` on `lc-header` (`homeAriaLabel`), `previousPageAriaLabel` and `nextPageAriaLabel` on `lc-pagination` (`previousAriaLabel`, `nextAriaLabel`), `removeAriaLabel` on `lc-tag-input` (`removeTagAriaLabel`), and `ariaLabel` on `lc-choice-prompt` (`promptLabel`). A region that scrolls has `regionLabel` (`scrollLabel` on `lc-timeline`). `lc-switch` has `ariaDescribedBy` (`describedBy`) and `lc-app-page` `asideLabelledBy` (`asideLabelledby`).
  - *States*: `loading` (`busy` on `lc-app-page`, `lc-choice-prompt`, `th[lcSortableHead]` and the items of a list, a menu and a navigation), `open` (`isOpen` on `lc-menu`, `lc-sidenav` and `lc-sidenav-placeholder`), `streaming` (`isStreaming` on `lc-chat`), `multiple` (`multi` on `lc-accordion-group`), `truncate` (`noWrap` on `lc-typography`), `showBackdrop` (`hasOverlay` on `lc-drawer` and `lc-sidenav`) and `closeOnBackdropClick` (`closeOnOverlayClick` on `lc-drawer`).
  - *What is shown*: `showValue` (`showLabel` on `lc-progress-bar` and `lc-progress-ring`), `showLegend` (`legend` on `lc-month-grid`), `showTimestamps` (`showTimestamp` on `lc-notification-center`), `showRequiredIndicator` (`requiredIndicator` on the fields), `showRing` (`ring` on `lc-avatar` and `lc-avatar-group`), `showLeaders` (`leaders` on `lc-description-list`), `showGrid` (`grid` on `lc-hero`), and on `lc-input` `showCharacterCount`, `characterCountRemainingLabel` and `characterCountAnnounceThreshold` (`showCharCount`, `charCountRemainingLabel`, `charCountAnnounceThreshold`).
  - *More*: `controlId` (`id` on `lc-checkbox` and `lc-radio`, `inputId` on `lc-search-input`), `actionSize` (`buttonSize` on `lc-confirm-dialog` and in `ConfirmOptions`), `badgeTone` (`badgeVariant` on `lc-card`, `lc-tab` and in items), `sparklineTone` (`sparklineColor` on `lc-stat-trend`), `brandHref` and `brandLink` (`homeHref`, `homeLink` on `lc-header`), `framed` (`bordered` on `lc-chat`), `height` (`size` on `lc-radar-chart`), `locale` (`dateLocale` on `lc-notification-center`), `maxItems` (`max` on `lc-avatar-group`), `maxSizeBytes` (`maxFileSize` on `lc-chat`), `orientation` (`direction` on `lc-stack`), `query` (`searchQuery` on `lc-log-viewer`), `theme` (`colorMode` on `lc-logo`, `appearance` on `lc-provider-button`), `href` in a `BreadcrumbItem` (`url`), `value` in a `ChoicePromptOption` and in the decision (`id`, `optionId`), and `id` in a `TableAction` (`key`).
- **Events have one pattern.** A part tells what happened in the present, the component itself in the past.
  - *Parts*: `(cardMove)` on `lc-kanban-board` (`(cardMoved)`), `(tagAdd)` and `(tagRemove)` on `lc-tag-input` (`(tagAdded)`, `(tagRemoved)`), `(filesSelect)`, `(fileReject)` and `(imageRemove)` on `lc-file-upload` (`(filesSelected)`, `(fileRejected)`, `(imageRemoved)`), `(optionSelect)` and `(optionCreate)` on `lc-combobox` (`(optionSelected)`, `(created)`), `(itemClick)`, `(itemActionClick)` and `(expandRequest)` on `lc-sidenav` (`(itemClicked)`, `(itemAction)`, `(expandRequested)`), `(enterPress)` on `lc-input` and `lc-email-input` (`(enterPressed)`), `(backdropClick)` on `lc-modal` (`(backdropClicked)`), `(sortChange)` on `lc-table` (`(sort)`), `(itemReselect)` on `lc-bottom-nav` (`(reselect)`), `(notificationActionClick)` on `lc-notification-center` (`(notificationAction)`), `(secondaryActionClick)` on `lc-choice-prompt` (`(secondaryAction)`).
  - *The component*: `(opened)` and `(closed)` on `lc-modal` (`(modalOpened)`, `(modalClosed)`), `(completed)` on `lc-verification-code-input` (`(complete)`), `(clicked)` on `lc-card` and `lc-chip` (`(cardClick)`, `(chipClick)`), `(removed)` on `lc-chip` (`(remove)`). `(blurred)` on `lc-input` and `lc-email-input` is `(touch)`, as on every field.
- **One event for one value.** `(valueChange)` replaces `(selectionChange)` on `lc-select` and `lc-toggle-group`, `(selectedChange)` on `lc-toggle-group`, `(selectedValueChange)` on `lc-combobox`, `(dateChange)` and `(stringValueChange)` on `lc-datepicker`, `(stringValueChange)` on `lc-number-input`, `(ratingChange)` on `lc-rating`, `(colorChange)` on `lc-color-picker`, `(rangeChange)` on `lc-date-range-picker` and `(contentChange)` on `lc-rich-text-editor`. The input beside it is `value` (`selected` on `lc-toggle-group`, `selectedValue` on `lc-combobox`). It fires when the value is another one; `(selectionChange)` also fired for the option that was chosen already. `(stepChange)` on `lc-stepper` is `(activeStepChange)`.
- **An error is its text.** On `lc-select`, `lc-textarea`, `lc-datepicker`, `lc-checkbox` and `lc-radio` `error` takes the text, as on the other fields; it was a flag beside `errorMessage`, which is gone. `[invalid]="true"` marks a field without a text. While an error shows, the helper text gives way to it; `lc-checkbox` showed both.
- **Values have one word each.**
  - A side is `start` or `end`: `align` on `lc-typography` and `labelPosition` on `lc-switch` (`left`, `right`), `chevronPosition` on `lc-accordion` (`leading`, `trailing`), and in names `iconStart` and `iconEnd` on `lc-input` (`iconBefore`, `iconAfter`). `iconPosition` on `lc-stat-trend` was `iconPlacement`.
  - A priority is `low`, `medium`, `high` or `urgent` (`critical` on `lc-kanban-board`, `normal` on `lc-notification-center`), a step of `lc-stepper` `pending`, `current` or `complete` (`active`, `completed`).
  - `lc-card variant` is `outlined`, `flat` or `muted` (`elevated` and `raised` are `outlined`, `dashed` is `muted`), `lc-chip variant` `soft`, `emphasis` or `quiet` (`default` is `soft`), `lc-page-header size` `default` for `title`, `lc-alert surface` `card` for `tint`, `lc-section background` `sunken` and `selected` (`gray` or `secondary`, and `primary`).
  - `lc-hero color="secondary"` is `neutral`; for `accent-orange` set `[accent]="2"`, for `accent-purple` and `accent-violet` `[accent]="3"`.
  - A flag that was one of several values is a value: `spacing="none"` on `lc-section` (`noPaddingY`), `spacing` on `lc-container` (`paddingY`), `fitMode="contain"` on `lc-dependency-viewer` (`autoFit`). `noPaddingX` on `lc-container` (`noPadding`) concerns the sides only. `smooth` on `lc-sparkline` is on by default (`curve`), and an entry of `lc-timeline` has `tone` and `running` (`state`).
  - `lc-input type` is `text`, `email`, `tel` or `url`; `lc-number-input` and `lc-password-input` are for the others.
- **CSS hooks have one pattern**, `--lc-<component>-<part>-<property>`, with `bg`, `fg` for the colour of a text, and otherwise the CSS name written out. So `--lc-btn-…` is `--lc-button-…`, the `-size` of a text `-font-size`, and `-pad` and `-padding-x` are `-padding`, `-padding-block` and `-padding-inline`. The command writes the 40 names, and section 6 of the guide lists them.
- **`lc-list`** writes its rows in the text of the density: 14 px for the label and 13 px for the second line in the compact profile, 15 and 14 px in the roomy one. The label had 16 px, as much as the title of the card around it. `size="sm"` and `"lg"` follow with 13 and 16 px, and the `description` of an `lg` list grows with them.
- **The look**: cards have a hairline and a 20 px corner instead of a shadow, also a `muted` one, controls a 12 px corner, messages a box around the icon. A card with `padding="none"` cuts its content at the corners. Shadows are left for what floats: menus, dialogs, toasts. The kit uses the system's fonts, also for code; set `--lc-font-sans` and `--lc-font-mono` for your own.
- **The dark theme** is a petrol blue with lighter cards: `#0d2e3c` for the page and `#1c3f4f` for a card. It stays the same with any brand colour.
- **Fields don't implement `ControlValueAccessor` any more.** `[formField]`, `[formControl]`, `formControlName` and `[(ngModel)]` all work without it.
- **Merged components**: `lc-callout` is `lc-alert`, `lc-disclosure` and `lc-disclosure-group` are `lc-accordion` and `lc-accordion-group`, `lc-pie-chart` is `lc-donut-chart` with `[thickness]="1"`, `lc-progress-bar variant="circular"` is `lc-progress-ring`, `lc-stage-list` is `lc-bar-list layout="stacked"`, `lc-field-group` is `lc-description-list`, and `lc-error-display` is `lc-alert`. The first five the command moves, with the names of the new component; the last three it lists with what to write instead. In `lc-bar-list`, `stages` is `items`, `hint` is `description`, `showBar` is `showBars`, and `clickable` with `(stageClick)` is `selectable` with `[(selected)]`.
- **English texts by default** in `lc-chat`, `lc-choice-prompt`, `lc-gantt-chart`, `lc-markdown` and the tree rows of `lc-table`, which were German. Dates in `lc-calendar`, `lc-chat`, `lc-date-range-picker`, `lc-datepicker`, `lc-gantt-chart` and `lc-notification-center` follow the closest `lang` of the page; `locale` wins.
- **Numbers follow the language of the page too**: a percentage reads `72%` in English and `72 %` in German, in `lc-progress-bar`, `lc-progress-ring`, `lc-gauge`, `lc-donut-chart`, `lc-funnel-chart`, `lc-file-upload`, `lc-gallery`, `lc-document-viewer` and `lc-dependency-viewer`, and the label of `lc-progress-bar` is a whole number. An empty `locale` of `lc-rating`, `lc-file-upload` and `lc-log-viewer` is the page's language; it was a notation of their own. When `<html lang>` changes, the components follow, and a tag that isn't valid, such as `de_DE`, counts as not set.
- **`lc-scatter-plot` and `lc-radar-chart` fill their container and stay inside it.** The scatter plot has a fixed `height` (300 px) at every width, and `width` is the largest one; it stopped at 400 px, and in a narrower box its dots ran over the edge. In the radar chart the names of the axes stay inside: the web gets smaller first, then a name is shortened, and the text keeps its size.
- **`lc-area-chart` and `lc-radar-chart` choose the opacity of their areas.** Areas over each other share one light wash, so their colours no longer mix to grey. Stacked areas get a clear tint, in dark mode a strong one, because a thin tint of orange or yellow turns brown there. `fillOpacity` still sets one value for all.
- **`lc-scatter-plot`**: a dot takes the pointer from 12 px around its middle, and its tooltip has the name and both values. A bubble no longer shrinks when it is hovered.
- **Charts are calmer and fill their container.** The bars of `lc-bar-chart` share the first area colour unless they have a `color` or a `group`; each bar had its own. `lc-funnel-chart` has a row per step, its shares are of the first step, they were of the largest, and it needs no `width`, `height`, `showLabels` or `orientation` any more. `lc-heatmap` fills its width with cells up to 40 px high, and its text has one size in every container; `cellSize` still sets a fixed cell. `lc-waterfall-chart` shows what comes in and goes out in two area colours; set `increaseColor` and `decreaseColor` where green and red say something. `lc-line-chart` marks the last point only (`showDots` brings the others back), and `lc-radar-chart` is up to 280 px wide.
- **Steps and time**: `lc-stepper` on a phone is one line ("Step 2 of 4") above a thin bar in parts. `lc-month-grid` has six columns on a phone and marks the current month. `lc-gantt-chart` writes the names beside the bars, not in them. `lc-timeline` has the time before the title, also in the order of the page.
- **Files and logs**: the captions of `lc-gallery` stand below the pictures. `lc-log-viewer` writes a level as it is (`warn`, it was `WARN`), and only its word has a ground, not the whole line. A row of `lc-tree-view` has 42 px beside a mouse and 44 px below 1024 px (`--lc-tree-view-row-height`, it was 26 px). `lc-document-viewer` names the language of a file as it is written (`TypeScript`, it was `TYPESCRIPT`). The copy button of `lc-code-block` is an icon, and `copyLabel` is its tooltip. `lc-copy-field` is one field with the button in it, so its `layout` is gone.
- **`lc-drawer`** pads its body as `lc-modal` does; `bodyPadding="none"` leaves that to the content, and the command sets it for you. Without an overlay it is a region beside the page, no longer a dialog, and the page behind it scrolls. It slides in, and its title is as large as the one of a dialog.
- **`lc-next-step-card`** is a white card with an icon tile; the rail at its side is gone, and the second action is an outline button. **`lc-kanban-board`** tells a column over its limit with a badge in its head instead of a red column. **`lc-empty-state`** has its icon on a tile.
- **Sizes**: a size has the same height in every component. `lc-copy-field`, `lc-pagination`, an item of `lc-menu` and an `lc-textarea` with one row are as high as an `lc-input` or an `lc-button` of their size: 32, 36 and 44 px for `sm`, `md` and `lg`. `lc-chip` has 28, 32 and 40 px (`sm` had 24), `lc-badge` 18, 20, 22 and 28 px (20, 24, 28 and 32 before). The icon buttons of `lc-header` have 36 px and the avatar too (44 and 48 before), its logo follows the height of the header (32 px in an `md` one, 48 before), the links of `lc-footer` 36 px rows; to touch all of them have 44 px. The track of `lc-switch` is 40 px wide (48 before).
- **`lc-datepicker`** starts the week on Monday.
- **`lc-typography`** has the sizes of the headings around it: 23, 20 and 16 px for `h1` to `h3` and 14 px for `h4` to `h6` in the compact profile, 32, 20, 17 and 15 px in the roomy one. In 3.x they ran from 72 to 16 px; the one large line of a website is the class `lc-display`.
- **`lc-hero` in `color="warning"` and with `accent` 2 or 4** has dark text on a strong amber or orange; it was white on a brown shade.
- **A locked control looks the same everywhere**: the whole control at `--lc-disabled-opacity` (`0.6`). An entry of a list or a calendar that can't be chosen has the ink `--lc-ink-off` instead.
- **Under the pointer and pressed, everything has one look**: `--lc-hover` and `--lc-selected` as the ground, in lists, menus, calendars, steps and buttons without a fill. A pressed `lc-card` no longer shrinks, a pressed page button of `lc-pagination` no longer moves, and a row that is `loading` doesn't answer the pointer.
- **A chosen box, day or page has one look**: white on the brand colour, inside an edge in `--lc-mark` that stands out from every ground by at least 3:1 in both themes (WCAG 1.4.11). A ticked `lc-checkbox`, the chosen `lc-radio`, `lc-switch` when it is on, the current page of `lc-pagination`, the chosen days and months of `lc-calendar`, `lc-datepicker` and `lc-date-range-picker`, the active category of `lc-gallery` and the picked item of `lc-assignment` have it.
- **One box to tick**: `lc-checkbox`, the rows of `lc-table`, the options of a multiple `lc-select` and the tasks in `lc-markdown` have the same box and the same tick, and `lc-radio` is its round form; the select showed the browser's own box. The pointer darkens the line of an empty box. It filled the box, which then looked chosen. An `lc-switch` that is off is an empty track with the same line and a thumb in its colour; it was a grey fill.
- **Default texts**: "No data" and "Target" on `lc-bar-chart` and "Forecast" and "Target" on `lc-target-bar` start with a capital letter, as every other text. The button of `lc-dependency-viewer` reads "Reset zoom" (it was "Reset"), and `lc-copy-field` announces "Copied to clipboard".
- **`lc-header`**: `menuSize` is `md` by default (it was `sm`), so the account menu is as large as every other menu.
- **`lc-email-input`** accepts the addresses that Angular's `email` validator accepts, so the field and its form always agree.
- **`lc-number-input valueType="string"`**: `(valueChange)` gives the string, the same value the form holds.
- **`lc-app-shell`**: from 1024 px the header stays at the top, and the navigation starts below it and fills the window, also on a short page.
- **`lc-sidenav`**: a row is 42 px high beside a mouse, 36 px in a group and 44 px to touch (it was 44 px everywhere). A thin line shows how far a group reaches, at every level. The tint marks the current item; its 2 px bar is gone unless you set `--lc-sidenav-active-indicator`. The collapsed rail is 66 px wide (56 before), `--lc-sidenav-nav-padding-inline` is `10px` and `--lc-sidenav-item-padding-inline` `13px`, and the menu button of `lc-header` stands on the same column (`--lc-header-hamburger-slot`, `66px`). In `lc-app-shell` a collapsed navigation gives its width back to the page by itself, so a `--lc-app-shell-nav-width` for that state can go.
- **`lc-filter-bar`**: a filter of the type `toggle` is an `lc-toggle-group`, so its options are radio buttons (`role="radio"`, `aria-checked`) instead of buttons with `aria-pressed`. Its labels are in sentence case. On a phone its fields fill the width, two in a row where they fit, and the search takes a row of its own. `selectClearAriaLabel` and `searchClearAriaLabel` name the buttons that empty a field, so they can be translated.
- **Fields side by side stand on one line**: every field of a size has the same height, the same place for its text and the same label. In 3.x `lc-combobox` and `lc-number-input` were 2 px and `lc-password-input` 6 px higher than `lc-input`.
- **`lc-logo` and the logos of `lc-header` and `lc-sidenav`** follow the ground: in the frame in the brand colour and on a `.lc-band` they show `logoDarkSrc` on a light page too. Set the dark files, or `data-lc-frame="light"`.
- **`lc-assignment` is one card**: the pool is its head and stays in view, below it stands one row per slot. A filled slot shows its item with the whole sample, an empty one is a dashed place. In a row of a grid the card is as high as the parts beside it. The pool no longer stands beside the slots, so the hook `--lc-assignment-pool-width` is gone. The hint (`labels.poolHint`) has a new default text, and after an assignment by keyboard the focus goes on to the next free item.
- **`lc-page-header` on a phone**: the icon is a smaller mark on the line of the title, the chips of `title-aside` stay beside the title, and the actions go after the subtitle. The icon stood on a line of its own.
- **`lc-pipeline`** with five steps and more has smaller labels on a phone, and a long word gets a hyphen; it broke anywhere.
- **`lc-document-viewer`** shows a Markdown or text document as a sheet only where there is room around it (from 56rem); in a pane it fills the viewer.
- **`lc-breadcrumbs`** cuts a name only where it is wider than the line, and a parent at 16rem; every name ended at 200 px, below 768 px at 150 px.
- **`lc-kanban-board`** has no inset at its sides any more, so the first column lines up with the heading above it.
- **No card in a card.** `lc-table`, `lc-gantt-chart`, `lc-calendar`, `lc-assignment`, `lc-chat`, `lc-diff-viewer`, `lc-log-viewer`, `lc-document-viewer`, `lc-dependency-viewer`, `lc-tree-view` and `lc-notification-center` are cards of their own on the page: hairline, card corners. In an `lc-card`, `lc-drawer`, `lc-modal` or `lc-popover` they have no frame, because they are on a card already. Directly in the body they run from edge to edge, their text lines up with the heading, and at the end they close the corners of the card. `framed` sets the frame by hand; on `lc-chat` it was `bordered`.
- **`lc-table`** draws the hairline and the corners itself, with caption and pagination inside; `[framed]="false"` leaves only the rows. In the list on a phone the `footerRow` is one line: its label, and the values that have a place.
- **`lc-gantt-chart`** fills its width: `dayWidth` is the least width of a day. A long name takes a second line, and in a narrow chart the names leave the timeline more than half of the width.
- **`lc-diff-viewer`** gives added and removed lines a green and a red ground in the dark theme too (`--lc-code-added`, `--lc-code-removed`), and in one column the counts stand in the line of the names.
- **`lc-list` in an `lc-card`, `lc-drawer`, `lc-modal` or `lc-popover`** starts and ends on the edge of the heading and the text around it. Only the ground of a row that is hovered or selected stands out by 8 px. A `framed` list, one with `variant="card"`, one in a body without padding and one that sets `--lc-list-row-padding-inline` stay as they were.
- **`lc-date-range-picker` chooses from the same calendar as `lc-datepicker`**: the same days, the same ring around today, one band for the period between the two ends. Its field looks alike too: the calendar icon stands at the end, and the × is the kit's icon with a 44 px target. "Today" and "This month" of `lc-datepicker` stand below the days.
- **`lc-datepicker` writes a date as the language of the page does**: `17.11.2026` in German, `17/11/2026` in British English, `11/2026` for a month. It was `2026-11-17` everywhere. A `format` still decides when it is set. The field also reads a date that is typed without zeros (`1.2.2026`), with a short year or in the ISO form.
- **`lc-calendar` follows its own width**, and in a row of a grid it is as high as the parts beside it. The week and the day show all their hours; they scrolled in an area of 640 px. Below 640 px the month has a dot per event and lists the chosen day below it, and the week is a list of its days. Events at the same time stand side by side, events of a whole day in a row of their own above the hours. A day of the month shows up to four events; with more it shows three and a button such as "+2 more", which opens the day. The head of a week has the weekday before the day in every language ("Mon 16"), and its name is "Mon 16, November 2026"; tests that look for the old names need the new ones.
- **No text in capitals**: overlines, group labels, table heads and the labels of a menu or a navigation stand as they are written, in a semibold weight and without extra letter spacing (`--lc-overline-letter-spacing` is `0`). The initials of `lc-avatar` do so too.
- **`lc-button variant="secondary"`** is a light tint of the brand colour, or of its `tone`, with the label in the same colour. It was a grey fill. The label reaches 4.5:1 on its tint for nine brand colours, in both themes, at rest, hovered and pressed.
- **`lc-color-picker` stands in a form as every field does**: one field with the colour and its hex value, below it a palette of round swatches. It fills its column; it was as wide as its content. A swatch takes the pointer on 30 px and a tap on 44 px. The default palette has twelve named colours, each at least 3:1 on white, instead of sixteen, and the default `value` is the brand colour `#1a6a79`, it was `#3b82f6`. With `[showInput]="false"` the palette ends in a colour wheel that opens the dialog of the browser. The hex field reads `#abc` too and goes back to the colour in use when it is left unfinished, and an empty value shows no colour.
- **Lists, menus and panels share one look**: the lists of `lc-select`, `lc-combobox` and `lc-menu`, the panels of `lc-popover` and of the date pickers. A row is as high as a control, the row in focus has a ring, the chosen one a tint and a check. The list of `lc-combobox` is up to 320 px high.
- **`lc-toggle-group`** is a light bar with a white field on the chosen option. **`lc-switch`** with the tone `success`, `warning`, `danger` or `info` has the signal colour of its meaning while it is on.
- **Code, logs and terminals follow the theme** (`lc-code-block`, `lc-log-viewer`, code in `lc-markdown`): light in the light theme, dark in the dark one. The colours are the roles `--lc-code-…`.
- **The head of `lc-table`** stands as it is written, and a long label wraps.

### Removed

- `lc-character` and the horizon (`horizon` and `horizonPlacement` on `lc-app-shell`, `.lc-horizon`): brand elements of one product. The files of 3.65 can be taken over.
- `lc-area-map` with its types and the entry point `@lifecorner/angular-ui-kit/area-map`: an `lc-card` for each state with its `lc-chip`s says the same. The files of 3.65 can be taken over.
- The button variants `inverse`, `inverse-outline` and `inverse-ghost`: use `primary`, `outline` and `ghost` inside `.lc-band`.
- `headStyle` on `lc-table` and its type `TableHeadStyle`: there is one look, the one that `headStyle="sentence"` had.
- `width`, `height`, `showLabels` and `orientation` on `lc-funnel-chart` and `layout` on `lc-copy-field` with its type `CopyFieldLayout`: the parts have one look now, and nothing replaces them.
- `density` on `lc-toolbar`: the bar takes the density around it, so its padding lines up with the cards. For one bar with another one set `data-lc-density` on it.
- `surface` on `lc-modal` and `lc-drawer`, `selectedIndexInput` on `lc-tabs` (use `selectedIndex`), `touchTarget` on `lc-toggle-group`, `requiredAriaLabel` on `lc-input` and `lc-textarea`, `autoSubmit` on `lc-verification-code-input`, and every input that 3.x marked as deprecated.

### Fixed

- **`lc-section`**: `spacing` and `background` work. They were classes without an effect, so a section had no space above and below it and no ground; `spacing="none"` keeps it as it was.
- **Focus behind sticky parts**: in `lc-app-shell` a control that takes the focus, and an anchor that is scrolled to, stops below the sticky header and above the fixed bottom navigation (WCAG 2.4.11).
- **`lc-date-range-picker`** keeps the range it had when it is closed after the first day; before, the form held a range with a start and no end.
- **`lc-bar-chart orientation="horizontal"`**: the band at the start is as wide as the longest label needs, up to 40 % of the chart, and a longer label ends in an ellipsis; it was 40 px, so names ran out of the chart. The values stay inside the chart and clear of the target ticks, also below zero, and tick labels that would touch are thinned, with zero always labelled.
- **Charts in a page that reads from right to left** keep their drawing from left to right; the labels of an axis ran into the plot. The rows of `lc-bar-chart labelLayout="wrap"` follow the page, so their bars grow from the right.
- **`lc-state-strip`**: the dates at both ends stand under the first and the last segment; with a few segments the second one stood at the far edge of the container. **`lc-stat-trend`**: the change stands at the middle of the value, it hung 4 px lower; with `fullWidth` the line fills the card, it stayed 120 px wide.
- **`lc-page-header`** on a phone: 12 px between the subtitle and the actions below it (was 4 px).
- **`lc-calendar`**: the month after 31 January is February, it was March. An event over several days stands on each of them with the hours it has there, one that ends at midnight no longer shows on the next day, and a date without a time such as `2026-11-17` is that day in every time zone. Overlapping events no longer cover each other. The view buttons are a named group, and today's date has a ring that reaches 3:1 on the dark card (its fill alone has 1.81:1).
- **`lc-stacked-bar-chart`**: the number in a segment takes the ink that stands out from its colour. White numbers stood on light colours of your own with as little as 2.2:1; now every colour gets at least 4.1:1. With `orientation="horizontal"`, and at the x axis of **`lc-scatter-plot`**, tick labels that would touch are thinned, with zero always labelled; long ones ran into each other.
- **Fields side by side** stand on one line in every density: 6 px from the label to the field, 4 px from the field to its message. In the roomy profile an `lc-input`, `lc-select` or `lc-datepicker` stood 2 px lower than an `lc-combobox` or `lc-number-input` beside it.
- **The mark of a required field** stands 4 px after the label in every field, and before it in a page that reads from right to left. `lc-password-input` and `lc-verification-code-input` had twice the gap, the groups and `lc-rating` half of it. The strength meter of `lc-password-input` ends where the field ends while the field is empty.
- **`lc-device-frame` on a band**: components on its screen have the page's colours, as in a card; they had the band's, white on white.
- **`lc-code-block`**: the lines stand 21 px apart in 13 px, they stood 25 px apart in 11 px, because the break between two lines took a line of its own and the text was made smaller twice. The same goes for `<pre><code>` in your own pages. In a shell command `ui-kit` is no longer coloured as if `-kit` were a flag.
- **`lcTooltip`** stays while the pointer is on it, so its text can be read and selected at any zoom (WCAG 1.4.13); it closed as soon as the pointer left the element. It also no longer catches a click in the moment it opens.
- **`lc-kanban-board`** scrolls inside itself on a phone; hidden words for screen readers in its cards made the page wider. **`lc-filter-bar`** gives a toggle that needs more than half a phone's width a line of its own.
- **`lc-sidenav`**: an item with an action button is one row, so its ground reaches the end of the row as in every other item, with the button on it; it ended before the button. **`lc-app-shell`**: the navigation gets wider with the text size, up to 36 % of the window; at 200 % its labels were cut after a few letters.
- **`lc-input` and `lc-email-input`**: the whole field takes a tap, and so do its icons. On a phone only the line of text in the middle did, 24 of 44 px.
- **Touch areas of 44 px** below 1024 px and on every touch screen, without a change of the look: the logo and the user menu of `lc-header`, the logo and the collapse button of `lc-sidenav`, the titles in `lc-notification-center`, the levels of `lc-log-viewer`, the files in `lc-chat` and the days of `lc-calendar`.
- **`lc-rich-text-editor`**: numbered lines are a list in the rich area and in the preview. They stood outside any list, and an edit in the rich mode turned the numbers into dashes. The text looks as it does in `lc-markdown`: lists have their marks, and quotes, links and code a look of their own, which the rules of 3.x never reached. Markdown signs inside code stay as they are.
- **`lc-chat`**: the paragraphs, lists and tables of a Markdown message stand 8 px apart (`--lc-chat-content-block-gap`). The line breaks between them took a line of their own, so the gaps were four times as high.
- **`lc-header`**: at 200 % text the avatar of the user menu stands inside the header; it reached the edge of a phone. A logo without a title keeps its width, so content in the `middle` slot no longer runs into it; on a phone it gets smaller beside the actions, which covered its end. **`lc-stat-trend`**: at 200 % text a change with words takes a second line in its pill; it ran out of the card.
- **`lc-toast-outlet`**: the toasts of a stack have one width; each was as wide as its text. **`lc-alert`**: a text link in the `action` slot still takes taps on 44 px, but the area takes no room any more, so the link stands close to its text.
- **`lc-avatar-group`**: the initials stay readable. Every circle covered the second letter of the one before it; the circles now overlap by 2 to 12 px, depending on their size.
- **`lc-verification-code-input`**: six boxes stay in one line in a dialog on a phone; the sixth stood alone in a second line. The gap gives way first, down to 4 px, then the boxes.
- **Pages that read from right to left**: the insides of the components follow the line, so an icon, a × or a padding at the end of a field stands on the left. That concerns the fields, `lc-list`, `lc-menu`, `lc-sidenav`, `lc-tabs`, `lc-pipeline`, `lc-timeline`, `lc-table`, `lc-gallery` and more. In `lc-app-shell` the frame stands behind the navigation on the right. The arrow keys follow what is seen in tabs, toolbars, toggle groups, trees, `lc-datepicker`, `lc-rating`, `lc-kanban-board`, `lc-split-pane` and `lc-gallery`, and so does the handle of `lc-split-pane`. Code, logs, the boxes of `lc-verification-code-input` and the time in `lc-gantt-chart` run from left to right in every language.
- **`lc-markdown`**: a column of a table is aligned as its line of dashes says (`:--:`, `--:`); every column started at the left. A heading with `showHeadingAnchors` starts where the text below it does, and its `#` stands behind it.
- **`lc-select`** opens its list above the field where the window has no room below, and stays inside the window at its sides; the list opened outside the window.
- **Forced colours** (the contrast themes of Windows) take the grounds away, and with them went what only a ground said. Now they show: the track of `lc-slider`, the dots of `lc-status-dot`, `lc-badge`, `lc-kanban-board` and `lc-log-viewer`, the legends of the charts, the segments of `lc-state-strip` in their colours, the current page of `lc-pagination`, the chosen entry of `lc-list`, the steps of `lc-stepper` and `lc-pipeline`, the period in `lc-date-range-picker`, the edge of a tooltip and the skeletons.
- **Text at 200 % on a phone**: the message of `lc-toast` keeps room for its words, and the action goes below it (a letter stood on each line); `lc-toggle-group`, `lc-pagination`, `lc-rating` and the options of `lc-choice-prompt` take a second row instead of running out of the page; `lc-date-range-picker` shows both days, `lc-header` the whole name of the product, and its account menu lies over the bottom bar.
- **`lc-gantt-chart`**: a month with a day or two at the edge leaves out its name; it broke into two lines over the days.
- **`lc-combobox allowCreate`** offers no entry that is chosen already; the value held the same text twice.
- **`lc-table`**: a `pageSize` that isn't one of the `pageSizeOptions` is added to them; the field showed "Select an option".
- **`lc-card`** no longer keeps a sticky part in it, such as the selection bar of a table, from sticking to the page; the look `elevated` of 3.x did.
- **`lc-provider-button`** keeps the focus while it is `loading`, and neither a click nor a form goes through; it was disabled, so the focus was lost. With `iconOnly` it shows the ring of `loading` too.
- **`lc-typography`**: `align`, `truncate` and `gutterBottom` take effect.
- **`lc-radio`**: the chosen option of a locked group shows; it was a white dot on light grey.
- **`lc-gantt-chart`**: the finished part of a bar stands out from the rest by at least 3:1 in both themes (WCAG 1.4.11); it was a shade of 15 % black. A day without a time, such as `2026-11-16`, is that day in every time zone, as in `lc-calendar`; west of Greenwich its bar began the evening before. A bar stays on its columns after the clocks change.
- **`lc-menu` and `lc-split-button`**: a panel below or above its trigger stays 8 px inside the window; at the start of a phone it reached the edge. Inside a container that scrolls or cuts, such as a table, pass the trigger's element as `anchor`.

### Compatibility

- **API breaks**, all named above and in *Guides/Moving to 4.0*. Peer range `^22.0.0` for `@angular/*`; no new runtime dependency.
- Every page looks different. Take new baselines for visual tests; section 5 of the guide says what is meant to change.

### Migration

- `ng update @lifecorner/angular-ui-kit@4`, or `nx migrate @lifecorner/angular-ui-kit@4`, `npm install` and `nx migrate --run-migrations`. The command changes templates, TypeScript, CSS and SCSS and writes what needs a decision to `kit-4-migration.md`, with file and line. In two applications it changed 138 and 576 files and left 23 and 31 points.
- Bring the app to Angular 22 and the last 3.x first, and commit before you run it.

### Known

- Beside `[formControl]` and `formControlName` Angular doesn't run the attributes `required`, `minlength`, `maxlength`, `pattern` and `email` of a kit field. Set the validators on the control; the command lists the places.
- `minDate()` and `maxDate()` of a schema validate, but don't close days in `lc-datepicker`. Set its `minDate` and `maxDate` too.
- `control.reset(null)` on a field that is already empty leaves text that was typed but not accepted in `lc-combobox` and `lc-number-input`.
- The value of `lc-date-range-picker` has no `aria-required`: its two buttons can't carry it. Say it in the label.

## [3.65.0] - 2026-12-22

A component that assigns items to slots, tables with a sticky first column and bars in their cells, marks for targets and terms, a denser menu, page columns and a horizon band for desktop pages, and fixes for controls and charts that were too small or too wide on a phone. The old docs host is retired. No API breaks; the visual baselines that move are named under *Compatibility*.

### Added

- **`lc-assignment`** (new entry `@lifecorner/angular-ui-kit/assignment`): assigns the items of a pool to named slots, for example the columns of an exported task list to the fields of a project template. Four ways lead to the same value: drag with a mouse, tap an item and then a slot, the keyboard (Space picks, arrows choose, Escape cancels), or the select in each slot. A slot holds one item, an item can fill several slots and shows how often. `slots` (`required`, `description`, `disabled`), `items` (with an optional `sample`), `[(value)]`, `invalidSlots` (your message per slot after submitting), `searchFrom` (search from 10 items), `size`, `stickyPool`, and `lcAssignmentAction` for a button of your own per slot. Below 1024 px the pool sticks at the top with at most 40 % of the window, from 1024 px it stands beside the slots; all targets are at least 44 × 44 px on a phone. Every text is in `labels` (English defaults, German in the stories).
- **`lc-target-bar`** (new entry `target-bar`): a bullet chart in one line. The solid part is `value`, the lighter striped part runs to `forecast`, a tick marks `target`; past the target a line under the track shows how far. 12, 14 or 20 px high (`size`), `inline` for a line of text, and one sentence for screen readers ("Actual 60, forecast 104, target 100"). In a 320 px box with 60, 104 and 100 the solid part ends at 175.8 px, the forecast at 304.8 and the tick stands at 293.
- **`lc-term-band` and `lc-term-scale`** (new entry `term-band`): the term of a contract or a project phase on an axis of months, with open ends, an arrow where it runs on past the period shown, markers such as a notice date in four shapes, and today. `lc-term-scale` draws the matching months or quarters for a table head; on a narrow scale labels, and ticks that would cross a label, drop out. Dates are calendar days, the same in every time zone. On a prerendered page set `today`, or the first paint shows the server's day.
- **`lc-table`: `sticky: 'start'` on a column**: the first column (and the selection column before it) stays in place while the table scrolls sideways, on every row state and in RTL, with a divider of at least 4.16:1 (light) and 5.05:1 (dark). A control that takes the focus scrolls out from under it. A column wider than 60 % of the table's box doesn't stick, so give the name column a `width` on phones.
- **`lc-table`: `bar` on a column**: a bar beside the number, on one scale for all filtered rows. `diverging` runs negative numbers to the other side of a common zero line, `tone` can depend on the row. Row heights stay (46 px, compact 38, `sm` 35), and the amount is never cut.
- **`lc-table`: `<ng-template lcTableHead="key">`** puts content under a column's label in the head, for example an `lc-term-scale` or a legend.
- **`lc-bar-chart`: `target` and `noValue` on `BarChartItem`**: a tick across the bar for a planned value, and a month without a value yet that shows only its target. The scale includes every target. `showLegend`, `valueLegend`, `targetLegend`, `targetLabel` and `noValueLabel` for the legend and the names. Twelve months fit 360 px with no label on a tick.
- **`lc-bar-chart labelLayout="thin"`**: keeps the labels of months, days and other sequences apart. Where they would come closer than 4 px under vertical columns, only every second (third, …) one is drawn; the accessible name keeps them all. With twelve English month names a chart 328 px wide labels Jan, Mar, May and so on, and one 900 px wide labels all twelve. The default `'axis'` draws every label, as before; for names `'wrap'` is the better choice. The text size is read when the chart is first drawn (at 200 % text the 328 px chart labels Jan, Apr, Jul, Oct); a size changed while the chart is open takes effect when it is drawn again, for example after a reload.
- **`lc-bar-chart`: `chartLabel`, `noDataLabel` and `unnamedBarLabel`** (`'Bar chart'`, `'no data'`, `'Bar {n}'`): with `targetLabel` and `noValueLabel` every word of the generated name can be translated, so a German name follows the data without an `ariaLabel` of your own. The other charts keep `ariaLabel` for a translated name.
- **`lc-sidenav itemSize="sm"`** (also on `lc-sidenav-placeholder`): 36 px rows and closer headings on the docked rail, from 1024 px window width with a mouse or trackpad. Touch screens, smaller windows and the drawer keep 44 px. In a 1440 × 900 window 14 items under five headings, the collapse button and an account button stand without scrolling.
- **`lc-sidenav`: slots `[sidenav-bottom]` and `[sidenav-rail-bottom]`**: content that stays at the bottom of the rail while the items scroll, such as an account button with a menu (`lc-menu position="top-left"` with `[anchor]`); the second slot replaces the first in the collapsed rail. In `lc-app-shell` with `navPlacement="full-height"` it stands at the window's bottom.
- **`lc-app-shell horizonPlacement="top"`**: from 1024 px the horizon is a 148 px band behind the head of the page (`--lc-app-shell-horizon-height`), from the navigation to the window's edge. `--lc-app-shell-horizon-clear` is the width that sun and figure take, so a greeting can end before them. Below 1024 px and with the default `'end'` the page is as before.
- **`lc-app-page columns`** (`'main-side' | 'list-detail' | 'equal'`): from 1024 px the children marked `[page-column]` stand side by side, two or three of them, everything else keeps the full width. The gap is 24 px, a side column 280 to 396 px and a list 240 to 360 px, depending on the window. On a phone they follow in document order. Hooks: `--lc-app-page-side-width`, `--lc-app-page-list-width`, `--lc-app-page-columns`, `--lc-app-page-main-columns`.
- **`lc-next-step-card layout="row"`** (with `variant="soft"`): icon, text and actions in one line of 80 px from 704 px card width; narrower cards keep the soft layout.
- **`lc-card footerLayout="equal-inline"`**: two or three footer buttons share one row in equal widths and one height, also in a 328 px card (2 × 143 px). They stack only when a word doesn't fit its column.
- **`lc-page-header size="title-compact"`**: 32 px at every width. For fixed steps of your own use `size="display"` with `--lc-page-header-title-font-size` per breakpoint (story *Fixed Scale*).
- **`lc-select ariaDescribedBy`**: the id of your own description, read together with the field's help text or error. **`lc-page-layout regionLabel`**: names the scrolling body as a region. **`lc-rich-text-editor imagePromptLabel`** (`'Enter image URL:'`).
- **Docs**: the page *Full-height layouts* shows a shell whose header is there on phones only (project `[shell-header]` only below 1024 px; from there page and navigation start at the window's top), and the column patterns.

### Changed

- **The docs have one address.** `design.life-cockpit.de` is retired: it is no longer deployed, and its redirect and its `/mcp` stop answering once its resources are removed. Move bookmarks and MCP configurations now; see *Migration*.
- **`lc-date-range-picker` opens its panel in the overlay layer**, as `lc-datepicker` does, 4 px below the field or above it, 8 px from the window's edge. A dialog, drawer or scrolling box no longer cuts it, and it isn't in the field's DOM any more: a test that looks for the panel inside the component has to look in the overlay container. The first click outside only closes the panel.
- **Below 1024 px more controls are 44 px high.** Before: `lc-tabs` 39 (vertical 37), `lc-menu` items 34 to 36, `lc-filter-bar` toggles 37 (`sm` 30), options of `lc-select` and `lc-combobox` 37 and the select's search field 39, clickable rows of `lc-list` at 37 to 41, `lc-accordion` `sm` headers 40, `lc-stage-list` stages 20 to 34, the message field of `lc-chat` 32. The close button of the `lc-sidenav` drawer (40), clickable `lc-chip`s and their actions (24 to 32) and the toggle of a dense collapsible `lc-card` (43) keep their size and take taps on 44 px. In rows of chips 8 px apart neighbours share the overlap.

### Fixed

- **`lc-stepper` horizontal on a phone**: labels no longer cover the circles or each other. A stepper narrower than 36rem puts each title below its circle, in equal columns, and shows only the active step's description; screen readers still get all of them. It follows its own width, so it also works in a dialog.
- **`lc-scatter-plot` and `lc-heatmap`** scale down to their box instead of scrolling the page sideways (at 360 px 500 → 328 and 361 → 328 px), with no text under 9 px.
- **`lc-page-layout`**: the scrolling body (`scrollBody`, on by default) is a tab stop with a focus ring, so the arrow keys scroll it.
- **`lc-chip`**: the × of a chip with an action of its own is 24 × 24 px at every width (it was smaller at `sm`, where the chip is 1 px wider now).
- **`lc-select`**: the × (`clearable`) works with Enter and Space. Both keys opened the list instead, so a value couldn't be cleared by keyboard. The list stays closed and the focus goes to the field, also after a click. With `searchable`, Tab or a typed character moves from the open field into its search; before, the search came after everything else on the page.
- **`lc-date-range-picker`**: after the × clears the period, the focus goes back to the field. It was lost with the button, so the next Tab started at the top of the page or dialog.
- **`lc-date-range-picker` and `lc-datepicker`**: after a click on the title, the weekdays or the padding of the open panel, Escape closes the panel only, not a dialog behind it, and the focus returns to the field.
- **`lc-markdown`, `lc-gallery`, `lc-document-viewer`, `lc-rich-text-editor`**: the check that decides which addresses may become a link, an image, an embedded document or a download is stricter. Web, relative, `mailto:`, `tel:` and `blob:` addresses, `data:` images and `data:` PDFs work as before.
- **`lc-rich-text-editor`**: with `disabled` the toolbar and the three mode buttons are disabled for the keyboard too, and the text has 5.58:1 (light) and 5.56:1 (dark) contrast instead of being faded. The `image` button now inserts an image: it asks for the address, accepts safe addresses only and takes the selected text as `alt`.

### Compatibility

- No API breaks: every new input, slot and column key is optional and renders as before when unset. Check visual baselines below 1024 px for the controls named above, horizontal steppers and charts wider than their box; at every width for `sm` chips with action and ×, a disabled `lc-rich-text-editor`, and steppers in a parent that shrinks to its content (576 px wide in a wide window, 280 on a phone). `lc-page-layout` has one more tab stop, unless `scrollBody` is `false`.

### Migration

- READMEs of earlier versions, bookmarks and MCP configurations may still name the old host. Replace it (the paths stay):

| Old | New |
|---|---|
| `https://design.life-cockpit.de/` | `https://design.lifecorner.de/` |
| `https://design.life-cockpit.de/mcp` | `https://design.lifecorner.de/mcp` |
| `https://design.life-cockpit.de/demo/` | `https://design.lifecorner.de/demo/` |

### Known

- `lc-date-range-picker` at 320 px: seven days share 304 px, so a day is 40.9 × 44 px. In RTL the panel can touch the window's edge there.
- `lc-date-range-picker` with forced colours (Windows high contrast): the focused field shows no ring, because the ring is a `box-shadow`, which forced colours drop. It is older than 3.65 and still open.
- `[sidenav-bottom]` below a header follows the items, because the rail is only as tall as they are.

## [3.64.0] - 2026-12-21

A touch hit area for compact buttons, 44 px targets and readable contrast on the controls that fell short on phones, more built-in texts you can translate, a demo app built from the kit's components, and the docs on a new host. No API breaks; the visual baselines that move are named under *Compatibility*.

### Added

- **`hitArea="touch"` on `lc-button` and `a[lcButton]`** (`ButtonHitArea` = `'visual' | 'touch'`, default `'visual'`): below 1024 px an unpainted layer extends the hit box to at least 44 × 44 CSS px without moving anything, for compact actions in dense rows (a `sm` button is 35.5 px high, `md` 42 px). At 200 % text the button itself grows, not the layer. `'visual'` renders as before.
- **`ICON_POINT`, `ICON_CLOUD_UPLOAD`, `ICON_FOLD_DOWN`, `ICON_FOLD_UP`, `ICON_FOLDER_OPEN`, `ICON_FILE_TYPE_PDF`, `ICON_ARROWS_MAXIMIZE`, `ICON_FOLDER`, `ICON_PHOTO`, `ICON_CODE`, `ICON_DOWNLOAD`, `ICON_ARROWS_MINIMIZE`, `ICON_BELL`** (13 constants and 6 `_SOLID` variants; the inline set grows from 159 to 178 glyphs): `lc-pipeline`, `lc-file-upload`, `lc-tree-view`, `lc-document-viewer`, `lc-gallery` and `lc-notification-center` no longer fetch the glyphs they draw, so a page that serves no icon files shows no placeholder. A code document in `lc-document-viewer` shows its icon (it was the placeholder).
- **`lc-document-viewer regionLabel`**: a Markdown or text document is a named tab stop that the arrow keys scroll, and an image is one while it is zoomed in. Unset, the name is the file name in the toolbar.
- **`lc-rating starAriaLabel` and `locale`**: `starAriaLabel` (default `'{value} of {max} stars'`, for example `'{value} von {max} Sternen'`) names the stars; `locale` formats the number in the value and in the names (`de-DE`: „4,5/5“; unset as before: `4.5/5`).
- **More built-in texts can be translated**: `lc-stat-trend sparklineAriaLabel` (default: the generated English summary), `lc-date-range-picker selectStartLabel` and `selectEndLabel` (`'Select start date'`, `'Select end date'`), `lc-notification-center searchAriaLabel` (`'Search'`), `lc-rich-text-editor linkPromptLabel` (`'Enter URL:'`) and `insertTexts` (what the Markdown toolbar inserts without a selection, per action). New story *Labels DE* on `lc-date-range-picker`.
- **`lc-app-page`: its `<main>` is focusable** (`tabindex="-1"`, no ring), so an app can move focus there after a route change.
- **A demo app of the sample company** at https://design.lifecorner.de/demo/ (English and German, light and dark, 121 of the 124 components, prerendered). It is built like a consumer app from the published components, so an API break breaks it. It is not part of the package.

### Changed

- **Docs and MCP are on `design.lifecorner.de`.** The old host `design.life-cockpit.de` answers every page with a 301 to the same path; `/mcp` answers on both hosts.
- **The `md` field height is 44 px below 1024 px** (`--size-interactive-md-height`; 40 px from 1024 px): input, email, password, select, datepicker, number-input, colour inputs, combobox, tag-input, search-input and the table pagination. `xs`, `sm` and `lg` are unchanged.

### Fixed

- **Contrast, light / dark.** `lc-calendar`: days of the neighbouring month 1.93 / 2.87 → 5.58 / 5.56, event chips at least 4.85 / 5.55 (subtle tint, on-subtle ink and a 3 px colour bar), the active view button 4.37 / 1.89 → 6.21 / 6.21, the column head of today 3.89 → 8.13 / 6.69. `lc-gantt-chart`: bar labels 2.26 / 1.44 → at least 4.61 / 8.68 (each colour has its own ink). `lc-document-viewer`: text preview 1.02 → 17.7 / 15.9, download button 4.37 → 6.21 / 10.8 (hover 4.37 / 1.89 → 6.21 / 6.21). `lc-choice-prompt`: the custom answer link 4.37 → 6.21 / 10.8. `lc-rating`: the outline of empty stars 1.60 / 1.87 → 4.83 / 7.31.
- **Touch targets below 1024 px are 44 × 44 at 360 px** (neighbours share the overlap). Before: header buttons 30, next-step-card 35.5, split-button caret 36, pagination 36 (`sm` grows to 36), breadcrumb links 22, choice-prompt options and links 25 / 18, calendar controls, date-range trigger 38, its clear button 26 × 38, days 36 and month arrows 28, `lc-tag-input` suggestions 33, `lc-gallery` category filters 35, clear buttons of select and combobox (`md`) 24 and of search-input (`md`, `lg`) 20, rating stars 28, colour swatches 24, checkbox and radio rows at 26, switch 24, slider 26.5, confirm-dialog buttons 42, provider-button 40, stepper steps 32 to 41, tree-view rows and tools 26, notification dismiss 24 and action 17, log-viewer and dependency-viewer tools 28, gantt bars 24, lightbox buttons 36, document-viewer download 39. A tap on the search-input frame or the chat composer focuses the field. `lc-calendar` keeps 7 equal columns (44.3 px at 360; they were 33 to 140.5) with 24 px chips, and the day cell is the day's target. More rating stars than fit share the row (24 px or more each) instead of widening the page.
- **`lc-date-range-picker` panel below 1024 px** is up to 334 px wide (it was 280). It opens further left where the field leaves too little room, and in a narrow dialog or drawer it is narrower, at least 280 px, so it doesn't scroll sideways.
- **`lc-document-viewer` and the `lc-gallery` lightbox**: a zoomed image can be scrolled to every edge, also with the keyboard (at 200 % on a 360 px page, up to 162 px on the left and 122 px at the top were out of reach).
- **`lc-notification-center`**: a row's dismiss button shows where nothing hovers (it was invisible on phones).
- **`lc-breadcrumbs`**: wrapped rows are 12 px apart below 1024 px, so no link covers the one above.
- **`lc-choice-prompt`**: the "Recommended" badge no longer breaks inside its word in a narrow option.
- **`lc-markdown showHeadingAnchors`**: the `#` links, which are hidden from screen readers, are no longer tab stops.
- **`lc-stat-trend fullWidth`**: the row wraps instead of running 15 px past a narrow tile.
- **`lc-pipeline`** horizontal labels wrap in their column (the smallest gap at 360 px was 2, now 20 px or more); **`lc-chat`** history scrolls to its end padding (0 → 16 px).

### Compatibility

- No API breaks; every new input is optional and renders as before when unset. Check visual baselines below 1024 px for `md` fields, checkbox and radio rows, rating, colour swatches, the open date-range panel, the open tag-input suggestions, `lc-split-button` `sm`, pagination `sm` and tree-view rows (44 px; `--lc-tree-view-row-height` still wins), and at all widths for `lc-calendar`, `lc-choice-prompt`, empty rating stars, gantt colours and the document viewer's text preview.

### Known

- `lc-date-range-picker` in a short dialog (older than 3.64): the panel is part of the dialog's scrolling body, so with only the field in it the body is 113 px high and shows 113 of the panel's 396 px (349 px before 3.64 and from 1024 px); the rest is reached by scrolling inside the body. Give the dialog room below the field.
- `lc-rich-text-editor` with `disabled` (older than 3.64): the three mode buttons stay tab stops and switch the mode by keyboard.
- `lc-stepper` horizontal at 360 px (older than 3.64): circles cover titles and descriptions overlap. Use `orientation="vertical"` on a phone.
- `lc-scatter-plot` and `lc-heatmap` (older than 3.64) have a fixed width (516 and 377 px) and scroll the page sideways at 360 px. The scrolling body of `lc-page-layout` (`scrollBody`) can't be reached by keyboard, and the × of an `sm` split `lc-chip` fails the 24 px target size.
- A few controls are still under 44 px below 1024 px (tabs 39, menu items 34, filter-bar 37, options without the touch size 37, list rows at 37, accordion `sm` 40, sidenav × 40, stage-list 20, clickable chips 24 to 32); none fails an automated check.

## [3.63.1] - 2026-12-20

One invented company in every example, so the sample content in the docs, the typings and this changelog fits any product and can be copied into a demo as it stands. No API breaks.

### Changed

- **Documentation: one fictional sample company in every example.** All stories, the docs pages, the READMEs and this changelog now take their names, projects, tasks, invoices and support tickets from one invented company, Farnholm, in German and English. The new page *Sample Company* in the docs lists all of it (a team of eight, customers, projects, tasks, invoices, support tickets, app destinations, and a sample logo and figure), so you can copy consistent sample data into your own demos. Story IDs are unchanged; the one new entry is `sample-company--docs` (1,595 entries in the index).
- **JSDoc and typings: origins are given as versions only.** A description that says where a feature comes from now reads "since 3.40". Every `@default` and every description of an input is still there, also through the MCP (127 components, 975 snippets, 1,595 inputs, as before). The comments in the component templates, which are part of the published code and source maps, follow the same rule, and so do the comments in the shipped style files.
- **Changelog: older entries describe the use case in neutral terms.** All 155 earlier versions keep their headings, sections and bullets in the same order; versions, dates, measured values and the notes on API breaks are unchanged.

### Compatibility

- No API breaks. Components, inputs, styles, tokens and defaults are unchanged, and so are the story IDs; the package contains the same 454 files. The sample logo and figure are Storybook assets and not part of the package.

## [3.63.0] - 2026-12-20

Chart tick labels that stay inside their card, a file picker without a drop zone, a read-only step line, a stop button for runs the page controls, a plain drawer and sheet for a chat, and a right column that follows a header which scrolls away. No API breaks; what changes by default is named under *Changed* and *Migration*.

### Added

- **`lc-file-upload variant="picker"`** (a button such as „Lieferscheine wählen“ on any page): draws nothing (the host is `display: contents`, no drop zone, no tab stop, no live region); your own button calls `open()` in its click handler, so the native picker opens in the same tap. `accept`, `maxSizeBytes`, `maxFiles` (per pick) and `rejectEmptyFiles` check as in the zone, and `filesSelected` carries only this pick's accepted files (not the accumulated selection). New **`FileUploadRejection.message`**, in every variant: the localized sentence from `rejectionLabels` („Diese Datei ist zu groß.“), so a page no longer copies the defaults. A `change` after destroy is ignored.
- **`lc-pipeline activeStep` and `statusLabels`** (the import's „Wählen · Lesen · Prüfen · Fertig“; read-only progress): the steps before `activeStep` are done, that one is current, the rest pending. The current step has `aria-current="step"` (also in the prerendered HTML), a done step has a check and the word „done“ / „erledigt“ for screen readers (`statusLabels`, `PipelineStatusLabels`; empty reads nothing), and there are no buttons or tab stops. Current labels are semibold, the others medium. Four German labels fit one row at 320, 360, 1024 and 1280 px; below 16 rem (200 % text on a phone) the steps stack, 4 rows in 1 column, with no page scroll. Contrast light / dark: label ink 17.74 / 17.29 (pending 7.56 / 12.17), node borders ≥ 4.37.
- **`lc-chat stopActive`**: with `stoppable`, the send button is the stop button while your own run works, with its own working message (a status message), without typing dots or cursor, and it stays enabled when `disabled` locks the field (44 px at 360 px with `actionSize="touch"`, 32 px at 1024 and 1280 px; „Antwort stoppen“). Enter sends nothing and keeps the text. When the run ends with the focus on the stop button, the focus goes to the field, or to the history region while the page keeps it `disabled`, never to the body.
- **`lc-drawer surface="plain"` and `--lc-drawer-header-padding-inline`**: the panel paints only `--color-surface` (`background-image: none`). With `16px` the heading, the × and a chat inside stand on one 16 px edge at 360 and 1024 px (the hook also moves the end figure and the × offset; default `1.25rem` as before). **`lc-modal surface="plain"` and `bodyPadding="none"`**: a chat fills the sheet's body edge to edge, heading, messages and composer 16 px from the panel's edge. Defaults (`gradient`, `default`) render as before.
- **`--lc-app-page-aside-padding-block`**: both block paddings of the right column from 1280 px (`0px` lets a docked chat end at the viewport's bottom: 900 of 900 px). Unset: the 3.62 values (24–80 px top, 40 px bottom).

### Changed

- **Chart tick bands follow the labels** (`lc-bar-chart`, `-stacked-bar-chart`, `-line-chart`, `-area-chart`, `-waterfall-chart`, `-scatter-plot`): the left band is the widest formatted tick plus 6 px (40 / 47 / 76 / 98 px for „3 M“ / „3,0 Mio.“ / „3 Mio. Tokens“ / „3.000.000 Tokens“; waterfall keeps its 50 px minimum, scatter 48 px plus 20 px with `yAxisLabel`), estimated from the strings, so prerendered HTML and the hydrated chart agree. A tick no longer leaves the chart box (at least 2.5 px inside at 360 and 1280 px, light and dark); the plot narrows, the host and the viewBox keep their size (294 / 328 px and 366 / 400 px). Horizontal bar charts keep their first and last value tick inside. Labels that fitted before render byte-identical to 3.62 (24 SVGs compared). The category labels of `labelLayout="axis"` keep their 40 px band; `labelLayout="wrap"` is the remedy for long ones.
- **`lc-app-page asideFill` under a header that scrolls away**: the column starts at the header's visible bottom (64, 34, 32, 0 px while scrolling) instead of leaving a header-high band above it (64, 34, 32, 0 px at scroll 0, 30, 32, 600; the column's bottom stays at the viewport's, 900 of 900 px at 1280, 1440 and 1920 px). Sticky header, no header and `--lc-app-page-aside-top` as before.
- **`lc-bottom-nav` in forced colours**: the current label is underlined (2 px) instead of bold, so selecting an item no longer changes the bar's height (0 jumps at 320, 360 and 768 px).
- **`lc-pipeline`**: the pending node's dashed border is `--color-field-border` (3:1 and more on the surface; it was 1.60:1 light and 1.86:1 dark).
- Docs: the *Five Destinations* story states the five-item label limits measured in 3.62. The recipe *Docked Agent Window DE* gives the window's head `--color-background-low`, the colour of the header's column part, so the two meet in one colour (the pixels on both sides of the edge equal at 1280 and 1440 px, light and dark), and *Docked Agent Window Scrolled DE* shows the same window after scrolling 600 px.

### Fixed

- **Bottom-nav stories**: the phone frame no longer overhangs by 14 px at 320–375 px; the stories' frame is `min(360px, 100%)` wide. The component was not affected.
- **`lc-pipeline`: a pending step's label sat 6 px lower** (2 px at `size="sm"`) than the others, because its empty node grew the line. Every label now starts 8 px (sm 12 px) below its node, in every state; complete, current, warning and error steps are unchanged.
- **`lc-pipeline` in forced colours**: the connector lines vanished (they were fills); they now draw in the system text colour (2 px, 1 px at `sm`).
- **`lc-chat` stays at the latest message when the history or a turn resizes**: when the history narrows or gets shorter after the first render (late page padding, a drawer, a turned phone) or a turn grows on its own (an image or a Markdown block loads), a reader at the bottom stays at the bottom; at 360 px the stories ended 21–41 px short of the last turn, and a last turn growing 120 px left the reader 120 px short. A reader who scrolled up is never moved.

### Compatibility

- No API breaks; every new input is optional and renders as before when unset. Check visual baselines of pending pipeline steps (label 6 px higher, dashed border), pipelines in forced colours, chats whose history or last turn resized after the first render (now scrolled to the end) and charts whose tick labels are wider than 34 px (narrower plot). `lc-drawer`, `lc-modal`, `lc-file-upload` zone and image, and `lc-app-page` without the new input or hook render as in 3.62.0.

### Migration

- A test that compares a `fileRejected` payload with `toEqual` must expect the new `message` field (codes and order are unchanged).

### Known

- `lc-chat` (older than 3.63): a history that scrolls ends at the last turn's bottom edge without the history's 16 px bottom padding, because the thread is clamped to the history's height (360 px *Default*: scroll height 581 = 16 px top + 565 px of turns).
- `lc-pipeline` with five steps at 360 px (story *All Statuses*): „Complete“ and „Current“ stand 2 px apart and read as one word. Shorten the labels or use `size="sm"`.

## [3.62.0] - 2026-12-18

A floating alert that nothing shows through, spacing hooks that work on `lc-chat` itself, a right column whose padding you set, a named icon in `lc-description-list`, and the Markdown list faults left open in 3.61. No API breaks; what changes by default is named under *Changed* and *Migration*.

### Added

- **`lc-alert surface="solid"`** (`AlertSurface` = `'tint' | 'solid'`, default `'tint'`): for an alert that floats over scrolling content, for example the bar above the bottom nav. The variant tint is laid over the opaque `--color-floating-bar-surface` with the floating bar's shadow (hook `--lc-alert-shadow`, `none` drops it), so nothing of the page shows through: the pixels are equal over a black, a white and a striped page and at any scroll offset. A translucent `--lc-alert-bg` is laid over the surface too. Contrast on the composite, all variants, light / dark: text ≥ 11.63:1, link ≥ 4.78:1, icon ≥ 4.78:1, × on hover ≥ 8.08:1, focus ring ≥ 3.36:1. Forced colours: Canvas with the system border. Same geometry as `tint`; the default renders as before.
- **`lc-chat` spacing hooks on the host**: `--lc-chat-messages-pad-inline`, `--lc-chat-input-area-pad` and the eight other spacing hooks (`-thread-gap`, `-messages-pad-block`, `-bubble-font`, `-bubble-line`, `-bubble-pad-block`, `-bubble-pad-inline`, `-header-pad-block`, `-composer-pad`) now work when set on `lc-chat` or any ancestor; before, only the inner `.lc-chat` read them. `16px` gives messages 16 px inline and the input area 16 px on all sides (360 and 1280 px). Unset: 12 px as before. Use lengths with a unit (`0px`).
- **`--lc-app-page-aside-padding-inline`**: both inline paddings of the right column from 1280 px, also with `asideFill`. Default 40 px; the block padding is unchanged. At `16px` a docked tool window's head, messages and composer stand 16 px from the column's edge at 1280, 1440 and 1920 px (story *Docked Agent Window DE*; give the head the chat's surface, `--color-surface`, so the window reads as one layer). A focus ring on an element at the column's edge needs 4 px: a full-width button's ring ends 12 px inside the column at 16 px.
- **`DescriptionListItem.iconLabel`**: names the item's `icon` („von der KI berechnet“). The `lc-icon` gets `role="img"` with that `aria-label`, in the prerendered HTML, and is read before the value: „Abweichung zum Plan von der KI berechnet +12.345,00 €“ for a clickable row. Unset, empty or blank: decorative as before, the DOM unchanged. Nothing visible changes (full-page hashes with and without the label are equal, also in forced colours).

### Changed

- **`lc-chat showAvatars="false"`**: a status message no longer draws a connector line (no avatar column stands to connect). Icon, halo, the screen-reader prefix and `role="alert"`/`aria-live` stay. With avatars (the default) as before.
- **`lc-bottom-nav`: the current label is emphasised by paint, not by a bold weight**: bold made „Dokumente“ / „Documents“ 2.7 px wider (64.0 against 61.3 px at 11 px) than its 61.6 px item, so selecting it wrapped the label and the bar jumped from 74 to 86 px. The current label now keeps the medium weight and gets a 0.03 em shadow in its own colour (about semibold, same ink, same contrast), so selecting any item no longer changes the bar's height (0 of 200 measured bars). Forced colours, which drop shadows, keep the bold label. Visible on every current bottom-nav label; no API change.

### Fixed

- **`lc-markdown` lists without blank lines** (chat answers and legal pages): `- a` directly followed by `1. b` opens a numbered list (it was the text „1. b“); a list right after a paragraph line ends the paragraph (it was `<br>` inside a `<ul>` inside the `<p>`), also nested and task lists; text after a list and a blank line is a paragraph (it was bare text), so it gets the `p` margins: 16 px, in a chat 6 px. The result equals the blank-line version at 360 and 1280 px. Markdown without these cases renders byte-identical (41,370 generated texts compared with 3.61: every difference is one of these cases). Closes the 3.61 *Known* entry.
- **`lc-chat` plain-text messages start at the content edge** (older than 3.61): the template's whitespace around the text showed under `white-space: pre-wrap`, so the first line of every user message, agent message without Markdown and status message sat 3.8 px in from the following lines, a space stood before the streaming cursor, and one-line bubbles were 7.6 px too wide. The text is now exactly `content`, its own spaces and line breaks kept. Markdown answers are unchanged. A `#messageTemplate` has the same trap: write `<ng-container>{{ msg.content }}</ng-container>`.
- **`lc-bottom-nav` labels no longer overlap** (five floating items at 320–375 px, long German labels in three-item bars): a label stays inside its item (it used to reach 4 px into each neighbour: „Documents“ overlapped its neighbour by 1.9 px at 360 px, two wrapped German compounds by 4.0–5.4 px at 320–375 px). In an item narrower than 67 px the label is 11 px. Measured over 48 stories at 320–768 px: at least 2.8 px of ink between labels (5.4 px at 150 and 200 % text), the English five-item bar at 360 px on one line, 74 px high. Items 67 px or wider with short labels render as before. Label budget: in items under 67 px one line holds about 61 px (about 9 characters, „Dokumente“ is 61.3 px); a longer label wraps, hyphenated by the page `lang`, and every item grows from 74 to 86 px. Keep labels to one short word and give a long compound a soft hyphen at the joint (`'Bauprojekt­übersicht'`).

### Compatibility

- No API breaks. Check the visual baselines of Markdown with these list cases, of chats with `showAvatars=false` and a status message, of every chat with plain-text messages (3.8 px further left, bubbles 7.6 px narrower; intended), of bottom navs with items under 67 px (11 px labels) or long wrapping labels, and of every current bottom-nav label (painted emphasis instead of bold). `lc-alert`, `lc-app-page` and `lc-description-list` without the new input or hook render as in 3.61.0.

### Migration

- A test that pins the chat's plain-text node with a space before or after the text, or the `font-weight: 700` of a current bottom-nav label (outside forced colours), must change.

### Known

- `lc-bottom-nav`, five items at 360 px: „Documents“ and its nine-letter neighbour sit 2.8 px apart (about one word space at 11 px; icons and pills separate the items). At 320 px an English label without a hyphenation dictionary breaks before its last letter (legible, no overlap), and a long raw compound without a soft hyphen breaks wherever the browser's dictionary lacks it, two such neighbours 2–4 px apart. Shorten five-item labels or add soft hyphens (label budget above).

## [3.61.0] - 2026-12-16

The pieces for a chat with an assistant, a page of supplier costs and a file import: a stop button and a footer per message in `lc-chat`, a right column that fills the viewport and a bar above the bottom nav in the shell, a current row in `lc-table`, per-file states in `lc-file-upload`, the new `lc-month-grid`, nested Markdown lists, and three fixes. No API breaks; three deliberate default changes are named under *Changed* and *Migration*.

### Added

- **`lc-month-grid`** (entry `@lifecorner/angular-ui-kit/month-grid`): the twelve months of a year as buttons, each with a state as a shape and a word (covered: dot, missing: ring on a dashed cell, before tracking: dash, neutral). Names read „März 2026, fehlt“ (short stand-alone month names per `locale`; German „März“, „Sept.“). 3, 6 or 12 columns by the container's width (360 px: 3 × 104 px, cells at least 45 px high; 200 % text: still 3 × 88 px, no overflow; 1024 px: 12 × 75 px), one Tab stop with arrow keys, `monthClick`, `stateLabels`, `locale`. All 12 cells are prerendered; forced colours keep the shapes in system colours.
- **`lc-chat`**: `stoppable` + `stopLabel` + `stopRequest` (while a reply streams, the send button turns into a stop button in its place and size, a 12 px square, enabled also with an empty field; Enter then sends nothing and keeps the text), the template `#messageFooter` under every finished message (never under a status or an empty message, not read by the live region), `actionSize` (`'touch'`: send, attach and stop are 44 px below 1024 px and 32 px from there, `'lg'`: 44 px everywhere; default `'sm'`, 32 px), `characterCountFrom` (default 0.8 as before; `0.9` with 4,000 characters shows the counter from 3.600), and the hooks `--lc-chat-content-*` for headings, lists and tables in a message.
- **`lc-app-page asideFill`** + `--lc-app-page-aside-top`: from 1280 px the named right column sticks below the header and fills the viewport (from 64 px to the viewport's bottom, also after scrolling the page by 1000 px), its last child (a chat) takes the free height; below 1280 px nothing changes.
- **`lc-app-shell [shell-bottom-bar]`** + `--lc-app-shell-bottom-bar-bg` and `-radius`: a bar 8 px above the bottom nav, added to the clearance (the content ends above it), also without a nav; bottom toasts end 16 px above it (360 px: the bar's top 299.5 px from the bottom, at 200 % text 581 px; 768 px: 180.5 / 420 px).
- **`lc-table currentRowKey`**: with an `idKey`, the row with that key gets `aria-current="true"` and a 3 px `--color-primary-600` bar at its start (right in RTL, `Highlight` in forced colours); one row at a time, it follows sorting, filtering and paging, and an unknown key marks nothing. Without the input the DOM is as before.
- **`lc-file-upload`**: `fileStates` (per file a `state` of waiting, uploading, reading, done or failed, an optional `progress` and a `message`, shown as a word, a bar and a count line „1 von 5 fertig, 1 fehlgeschlagen“) with `stateLabels`, a retry button per failed file (`fileRetry`, 44 px hit area), `showRejections` + `rejectionLabels` (a rejected file names itself and its reason in the zone), `maxFiles`, `rejectEmptyFiles`, `showRestrictions` (`false` drops the accept and size lines and leaves them out of the zone's name), a public `open()` for your own button, and `{name}` in `removeFileAriaLabel`.
- `lc-switch describedBy` (the switch's `aria-describedby` points at your sentence, after the help text), `lc-toolbar inset` (`false` aligns the toolbar's title with the page title and the cards), `lc-drawer [drawer-header-end]` (an action in the header beside the ×, wrapping under the heading at 360 px), `lc-next-step-card secondaryDisabled` + `secondaryDisabledReason` (the reason is the button's tooltip; a disabled secondary emits nothing), `ICON_ARROW_UP` (`provideLcIcons` no longer loads the whole set for `arrow-up`; 159 constants).

### Changed

- `lc-chat`: counter numbers follow `locale` (default `de-DE`): „3.612 von 4.000 Zeichen“ (was „3612 von 4000“).
- `lc-next-step-card actionsLayout="stacked"` with the built-in actions: the primary (or link) action comes first and the secondary below it, as `actionsStyle="equal"` already did. Both are 291 × 48.5 px at 360 px.
- `FileUploadRejectionCode` gains `'empty'` and `'count'`; they are only emitted with `rejectEmptyFiles` and `maxFiles`.
- Docs: the MCP shows `ListItem`'s inherited `busy`, `disabledReason` and `tooltip`; the `lc-next-step-card` input docs say that `[slot='actions']` replaces the built-in actions.

### Fixed

- **`lcTooltip` stays inside the viewport**: at 360 px and 200 % text the first tooltip of *On Icon Buttons* ended 3.1 px past the right edge, now 0.4 px inside; a tooltip that fits is not moved (hash-identical at 100 %).
- **`lc-empty-state iconTone="primary"`**: the circle is 48 px at every text size (it was 96 px at 200 % around a 24 px icon); identical at 100 %.
- **The package no longer ships the style specs**: 462 → 451 files before the new entry (454 with it); `./styles` and `./styles/*` stay exported.
- **`lc-chat`**: sending with the button no longer leaves the focus on `<body>`; it moves to the field.
- **`lc-chat` and `lc-markdown` tables**: a Markdown table in a message keeps its columns and scrolls inside the bubble (the bubble's `word-break` had squeezed it to 276 px and cut words: „Beratun-g“); now 367 px in a 276 px column at 360 px. A wrapper that scrolls is a tab stop with a 2 px inset ring (WCAG 2.1.1; 4.37:1 light, 9.13:1 dark); a table that fits is unchanged. A table that widens on its own (a font swap, an image) turns its wrapper into a tab stop too. In chat, figures in right-aligned columns stay on one line („1,20 Mio. €“ was three lines at 360 px).
- **`lc-markdown` task lists** (WCAG 4.1.2): each checkbox is named by its item's text through `aria-labelledby` („Write documentation“, „Completed item“); it was nameless (axe `aria-toggle-field-name` on 4 + 3 + 4 checkboxes in *Default*, *GFM Features*, *Compact*). State and disabled as before, links in the label stay links, ids are unique per instance, with `sanitize=false` too.
- **`lc-markdown` nested lists** (for example in a model's answer): a list line indented two or more spaces under an item (a tab counts four) is now a list inside that item, `ul` or `ol` by its own marker, task items included; markers disc › circle › square, indent 24 px (chat 17.5 px). It rendered as literal „- davon …“ text after the list. Markdown without an indented list line renders byte-identical.
- **`lc-chat` live region**: a Markdown message is read without its syntax („IT-Kosten“, not „## IT-Kosten“; no `**`, `|` or link URLs); plain messages as before.

### Compatibility

- Check the visual baselines of chat messages with Markdown tables (they scroll now), with indented list lines (now nested lists) and with a counter near the limit (grouped digits). Everything else, including every component without the new inputs, renders as before.
- A nested list under a task item uses `:has()` to take its own row; a browser without it (before Chrome 105, Safari 15.4, Firefox 121) shows the list beside the label.
- `lc-month-grid` names the month in the stand-alone form of `locale` (German keeps „März“, „Sept.“); pass `stateLabels` for any other language of the state words.

### Migration

- An exhaustive `switch` over `FileUploadRejectionCode` needs cases for `'empty'` and `'count'`. A test that pins the old stacked order of `lc-next-step-card` or the ungrouped counter text must change.

### Known

- `lc-markdown` lists: a flat `- a` followed directly by `1. b` leaves „1. b“ as text instead of opening an `ol`, and a list that follows a paragraph line without a blank line gets `<br>` inside the `<ul>`. Both were there before 3.61; leave a blank line before a list and between two list types.

## [3.60.1] - 2026-12-12

Cards, gutters, page headers and buttons keep their width for the text on a phone with large text, and toolbar actions, card titles, badges, header actions, KPI changes and the text of empty states stay inside their component. No API breaks; nothing changes at 100 % text except where something ran out of its component.

### Fixed

- **Padding at large text on a phone**: below 481 px the `--lc-density-padding-*` steps stop at their px value (`min(1.5rem, 24px)`), so `lc-card` padding, the `lc-container` gutter and every other inset on these tokens no longer double at 200 % text. Gaps keep following the text. Text column of an `lc-card padding="lg"` in an `lc-container` at 200 % text:

  | Density | 360 px | 320 px |
  |---|---|---|
  | `comfortable` | 246 px (was 134) | 206 px (was 94) |
  | `cosy` (default) | 278 px (was 198) | 238 px (was 158) |

  An `lc-page-header size="title"` heading such as „Nachricht gesendet“ now stays inside the card in WebKit at 320 px (it ended 13 px past it), and a field in an `lc-next-step-card` is 259 px wide at 360 px (was 163). `lc-page-header` `compact`, `secondary` and `comfortable`, the `lc-toolbar` `density` steps and the soft `lc-next-step-card` stop at their px value too. CSS only, so it holds in prerendered HTML.
- **`lc-card truncateTitle` with a badge** (WCAG 1.4.4): at 200 % text on a phone the badge left the title 24 px, or nothing in `comfortable`. The title now takes its own line under the icon and keeps 176 / 160 px beside the badge at 360 px; a badge that doesn't fit wraps under it.
- **Side padding of `lc-button` and `a[lcButton]`**: below 481 px it stops at 8 / 12 / 16 / 24 px (`xs` to `lg`). At 200 % text an `lg` button had 96 px of padding and broke „Startseit / e“; „Zur Startseite“ now takes two lines at 360 px (was three) and „Eintragen“ one at 320 px. The height keeps following the text; `iconOnly`, `inline`, `flush`, `row` and the split button are unchanged.
- **`lc-toolbar` with `wrap`** (the default; WCAG 1.4.4): the start and end groups wrap inside the toolbar too. At 200 % text on a 360 px phone two actions ended up to 123 px past it and scrolled the page by 91 px, and a footer inside a card cut "Save" by 41 px; now every control stays inside.
- **`lc-card` title** (WCAG 1.4.4): at large text a word wider than its line breaks inside the card, from 12 letters with a hyphen in the page's `lang`. At 200 % text on a 360 px phone "Service management" ended 40 px past a link card, and „Zuordnung“ lay on the chevron of a collapsible one; both words now stay whole there, because the title takes the line under the icon.
- **`lc-card` head with a badge, a header action or the chevron** (WCAG 1.4.4): from 125 % text size (a 20 px root) and at every width, icon, title, action and chevron wrap inside the head where they don't fit on one line, and the badge wraps under the title. At 200 % text on a 360 px phone a badge ended up to 188 px past the card and an action lay up to 52 px over the title; on a 1280 px page a badge still ended 75 px past it. The chevron stays at the end of the title's line, or of the action's line if there is one. No input needed; `headerActionWrap` keeps doing this at every text size.
- **`lc-stat-trend`** (WCAG 1.4.4): from 125 % text size the change moves under the value where both don't fit, a long change wraps inside its pill, and a long label hyphenates in the page's `lang`. At 200 % text value or change ended up to 143 px past a card at 360 px and 115 px at 1280 px. A value wider than its tile breaks between two digits as a last resort, so use a compact value (`48,2 Mio. €`) for long numbers.
- **`lc-empty-state`** (WCAG 1.4.4): a word wider than the component breaks inside it, and from 125 % text size a long heading hyphenates in the page's `lang`. At 200 % text on a 360 px phone „Zugriffsberechtigungsverwaltung“ ended 155 px past it and scrolled the page by 123 px; an e-mail address in the message ended 175 px past it. The address breaks without a hyphen.
- **`lc-next-step-card` `[slot=meta]`**: an e-mail address wider than the line breaks; it ended 48 px past the card at 360 px and 200 % text.
- **`lc-header` context and nav rows, `lc-modal` ×**: their bleed stops with the padding, so the context row no longer scrolls the page by 8 px at 360 px and 200 % text and the × stays inside the dialog in `compact`.
- Docs: `--lc-density-padding-sm` is 16 px in `comfortable` (the density overview said 20).
- Docs: the card, tooltip and empty-state stories, and the snippets the MCP serves from them, used `iconLeft`, `iconBefore` and `variant="outlined"`, which `lc-button` doesn't have. If you copied one: an icon goes into `slot="icon-before"` or `slot="icon-after"` (`<lc-icon slot="icon-before" name="plus" size="xs" [decorative]="true" />`), and the bordered button is `variant="outline"`.

### Compatibility

- Padding and button changes show only below 481 px with a root text size above 100 %, card title changes also at every width from 125 %; check visual baselines taken that way. The toolbar groups and the next-step card's meta line wrap at every width, but only where they ran out of their component before. `[wrap]="false"` on `lc-toolbar` is unchanged. A `--lc-density-padding-*` value of your own is used as it is.
- The card head, the `lc-stat-trend` changes and the hyphens of the `lc-empty-state` heading apply only from a 20 px root font size (125 % text); up to there every head, tile and heading renders exactly as before. An app whose own root is 20 px or more gets them at its normal size. They use a CSS style query (Chrome and Edge 111, Safari 18, Firefox 151); an older browser keeps the one-line head and value row, and breaks a long `lc-empty-state` heading without a hyphen.
- `lc-empty-state` at 100 % text: only a word that ran out of the component before moves (that heading at 320 px, by 10 px).
- If a one-word `lc-button` label is wider than its label room at 200 % text, set the existing hook `--lc-btn-overflow-wrap: anywhere` on its block, with `hyphens: auto` beside it, so the break gets a hyphen in the page's `lang`.

## [3.60.0] - 2026-12-11

Focus methods for the timeline and the page header, a list that keeps its chevron room, a responsive full-width button, a switch label on the side it says, a card head whose chevron stays on its line, a taller horizon so the sun's ring shows whole, and readable controls on `lc-hero` bands. No API breaks; one visual change to check (the switch label side, see Compatibility).

### Added

- **`lc-timeline.focusItem(idOrIndex)`**, **`lc-page-header.focusTitle()`**: move the focus to an item's or the page's title heading (`tabindex="-1"`, no tab stop) after the next render, e.g. after „Mehr anzeigen“ or „Erneut versuchen“; in a `selectable` timeline to the item's button.
- **`lc-list` input `reserveChevron`**: with `showChevron`, plain rows keep the chevron's room, so mixed link and plain rows end their amounts on one edge (measured Δ 0 at 360 and 1280 px; was 32 px). Default `false`.
- **`DescriptionListItem.termLines`**: muted 12/16 px lines under the term inside the `dt` (5.84:1 light, 7.31:1 dark); value and `<time>` unchanged.
- **`fullWidth="mobile"`** on `lc-button` and `a[lcButton]` (`ButtonFullWidth`): full width below 481 px (328 of 328 px at 360, 448 of 448 at 480), natural from 481 px; CSS only, so it holds in prerendered HTML.
- **Hook `--lc-btn-flush-min-height`**: the flush link's minimum height (default 44 px, floor 24 px). `0` → as high as its text and block padding (sm 33.5 px, md 40), 2 px below a bordered button; as high as that button: sm `calc(2.09375rem + 2px)` (35.5 px), md `calc(2.5rem + 2px)` (42), lg `calc(2.90625rem + 2px)` (48.5), exact at any root font size.

### Changed

- **`lc-card.focusTitle()`** also focuses an untitled clickable card that is itself the button (it did nothing).

### Fixed

- **`lc-switch` label side**: `labelPosition="right"` (default) now draws the label after the track (it was before it; `"left"` keeps the 3.59 look), `"left"` before; RTL mirrors, the checked thumb stays in the track in RTL; forced colours show a `CanvasText` track and `Highlight` when checked.
- **Card head with `headerActionWrap` + `collapsible`**: the chevron stays on the action's line at the inline end (never alone on a line); head 45–86 px at 360–1280.
- **`.lc-horizon` minimum height**: land + r + 47 px (was + 22), so the sun's outer ring shows whole (ring top at least 1 px on five stories at 360, 1024, 1280 and 1920 px); blocks at the minimum grow 25 px.
- **Controls on `lc-hero` bands** (WCAG 1.4.3 / 1.4.11): `lc-switch`, `lc-datepicker`, `lc-combobox`, `lc-number-input`, `lc-search-input` and the select, combobox and datepicker panels take the band ink and light palette as the 3.59 fields (texts at least 4.58:1 on dark bands, 10.57:1 on pastels; switch track with a 1 px ink ring).
- Docs (stories): raw colours use tokens, except where a story shows a user-supplied colour; the `form-datepicker--time-de` story no longer places its time list differently on each load (it ran in a padded canvas that arrived late; the story now sets its own padding). The component was not affected.

### Compatibility

- Check the visual baselines of labelled `lc-switch`es: the default label now sits after the track. Use `labelPosition="left"` for the 3.59 look.
- Blocks at the `.lc-horizon` minimum height grow by 25 px.
- Every new input is optional and renders as before by default.

## [3.59.0] - 2026-12-09

A legal footer in one row, a FAQ disclosure that works without JavaScript, readable text and focus rings on `lc-hero` bands, a header tab order that follows its rows, avatars that announce and show their status, and property lists instead of `transition: all`. No API breaks.

**For a website:** the footer row (`lc-footer layout="row"`), `lc-disclosure` for the FAQ, readable text and visible focus rings on the hero, the header tab order. **For every app:** no `transition: all`, status avatars with an accessible name and a visible status shape, a shorter and aligned `lc-textarea` footer. Check the visual baselines of forms with a textarea and of screens with status avatars (see Compatibility).

### Added

- **`lc-footer layout="row"`** (`FooterLayout`, the footer of a landing page): the links of all sections in one wrapping row, without titles, inside the labelled `<nav>`; the copyright at the end of the row from 768 px, below the links on narrower screens. Four German links: 77 px high from 768 to 1600 px, at 360 px three links + LinkedIn + copyright (147 px); 44 px targets, `rel`, `current` and the external hint as in the columns; inline padding is the header's gutter (`--lc-density-padding-md` up to 768 px, `--lc-density-padding-lg` from 769 px), so the first link and the copyright start at the logo's x at every width (16 / 24 px; with the hooks at 20 / 40 px: 20 at 360 and 768, 40 at 769 and 1280). CSS only, so prerendered HTML is final; no sideways scroll at 320 / 360 px and 200 % text. `compact` doesn't apply to the row.
- **`lc-disclosure` and `lc-disclosure-group`** (`@lifecorner/angular-ui-kit/disclosure`, website FAQ): a question and its answer on a native `<details>` / `<summary>` that open and close without JavaScript, also in prerendered HTML (click, Enter and Space in WebKit 27.2 and Chromium 156 with JavaScript off). Inputs `summary` (required), `headingLevel` (`3`: the question is an `h1`–`h6` inside the summary, its accessible name), `open` (`false`, renders `<details open>`), `variant` (`'outlined'` | `'plain'`), `size` (`'sm'` | `'md'` | `'lg'`); the group (`variant`) draws one card with 1 px dividers, items stay independent. The look of `lc-accordion`: summary 45.5 / 50.5 / 61.5 px high (at least 44), question 17.73:1 light / 15.85 dark, answer and chevron 7.55 / 11.15, focus ring 4.36 / 9.12, forced colours `Highlight`; the chevron turns in CSS, no transition on load or with reduced motion; long German words wrap at 360 px and hyphenate with `lang` (question and answer). Hook `--lc-disclosure-border`. `lc-accordion` is unchanged.
- **`[hero-surface]`** on an element in `lc-hero` that paints its own surface: its buttons get the surface ring (below).
- **`lc-avatar` input `statusLabels`** (`Partial<AvatarStatusLabels>`, default `{}` over `DEFAULT_AVATAR_STATUS_LABELS`): the words announced after the name; German `{ online: 'online', offline: 'offline', away: 'abwesend', busy: 'beschäftigt' }`.
- Repository only: `tools/agents/webkit-check.mjs` (focus and load checks in WebKit and Chromium) and `tools/agents/story-shots.mjs --full` (the viewport grows to the content height before a plain capture; full-page shots are identical between runs, 30 of 30).

### Fixed

- **Focus rings in `lc-hero`** (WCAG 2.4.7 / 1.4.11): on the band (body, `[hero-footer]`) every non-inverse variant now gets the 3.58.1 band ring (band ink over a 3 px white gap: white at least 4.58:1 on the dark bands, neutral-800 at least 10.57 on the pastels, gap at least 4.61 on the fills); `warning` a white outline over #111827 (7.85 on the fill); in `[hero-media]`, `lc-card`, `lc-next-step-card` and `[hero-surface]` a two-tone ring #111827 over white (17.73 on a white card, white at least 15 on the dark card, at least 4.58 on the band). Before: 1.05–2.03:1, and 1:1 for a primary button on a white card. Forced colours: `Highlight`.
- **Text and fields on `lc-hero` bands** (WCAG 1.4.3 / 1.4.11): outline, ghost and link buttons and the label, helper, error and counter of `lc-input` take the band's ink (white on the dark bands, neutral-800 on `variant="light"`), in both themes: on aurora outline 8.17:1 (on the band's glass), ghost, link and texts 6.21, at least 4.58 on the dark bands and 12.03 on the pastels; hover: outline as an inverted pill (17.73 / 14.67), ghost on the glass, link underlined; pressed outline and ghost take the light pressed look (7.85); an `lc-input` on a band takes the light field (fill at least 4.38 on the dark bands, border at least 3.48 on the pastels). Before: 1.00–2.85:1. `lc-textarea`, `lc-select`, `lc-checkbox`, `lc-radio`, `lc-checkbox-group` and `lc-radio-group` too: labels, legends, help, errors, the counter and the required `*` in the ink (6.21 on aurora, at least 4.58 on the dark bands, 12.03 on the pastels), the fields and boxes in the light palette (white fill 6.21 on aurora, `lc-select` 5.94; border 3.96 on the pastel band), a checked box or radio with an ink border, also with an error, and its focus ring in the ink (6.21 / 12.03; forced colours `Highlight`). Before: 1.00–1.08:1 on the dark bands in the light theme, up to 4.22 in the dark theme. Inside `[hero-media]`, `[hero-surface]`, `lc-card` and `lc-next-step-card` nothing changes; `--lc-button-*` hooks still win.
- **`lc-header` tab order with `navItems` below 1024 px** (WCAG 2.4.3): logo, end slot, then the nav row, as shown (was logo, nav, end). The nav is rendered twice and CSS shows one per width; the hidden copy is out of the tab order and the accessibility tree. From 1024 px unchanged; `[slot=middle]` stays on the first row before the end group below 1024 px.
- **`lc-header contextPlacement="below"` focus order up to 640 px** (pre-existing since 3.33, WCAG 2.4.3): title, account menu, then the context row, as shown (was title, context, account menu). The context button is rendered twice and CSS shows one; `focusContext()` focuses the visible one. From 641 px unchanged.
- **`lc-avatar` status in the accessible name** (WCAG 1.3.1 / 4.1.2): an avatar with a `status` is now named „David Park, online“. The dot carried its own label inside the `role="img"` box, so the status was never announced (axe `aria-prohibited-attr`); the dot is now `aria-hidden`. With `decorative` the avatar stays hidden: put the status into the control's own name. `ariaLabel()` still returns the name alone. A word left out of `statusLabels` or given as `undefined`, `''` or only spaces keeps the English default; the same now holds for `lc-state-strip` `stateLabels` (before, „…, undefined“ or „…, “ was announced).
- **`lc-avatar` status dot** (WCAG 1.4.1 / 1.4.11): the dot now shows whole (the disc clipped it, at lg to a 4.5 px sliver), is a little larger (xs–xl 8 / 10 / 12 / 14 / 18 px, was 6 / 8 / 10 / 12 / 16) and has a shape per status: online solid, away crescent, busy a bar, offline hollow, also in forced colours. Against its ring (`--color-surface`): light online 5.29:1 (was 2.72), away 6.02 (was 2.25), busy 8.39, offline 5.83; dark 8.40 / 7.65 / 8.68 / 6.70.
- **`lc-textarea` helper text and error** (pre-existing): the text now sits 1 px below the footer top in every `lc-textarea`, as in `lc-input`. Beside the character counter it starts on the counter's top (it sat 5 px lower on a 16 px page and 2 / 6 px lower inside an `lc-hero` at 360 / 1280 px); without a counter it sat 6 px below the footer top. The footer row is as high as the counter's line, 18 px on the page and 19.19 in a hero (was 24, 22.39 and 28.8), so a textarea with a helper or error is 6 px shorter on a 16 px page (up to 9.6 px in a hero). The footer (helper, error, counter) now sits 4 px below the field, as in `lc-input` (was 8); the label keeps its 8 px. Colours, ids, `role="alert"` and `aria-describedby` are unchanged; no new class.

### Changed

- **No `transition: all` in the kit** (27 rules: input, textarea, password, verification code, select, datepicker, date-range picker, checkbox, radio, gallery filters, stepper, notification-center filters): colours, borders, shadows (and the check mark / panel fade and slide) keep their durations; focus outlines, size switches, font weight and `autoResize` height are now instant, as on `.btn` since 3.11.2. CSS that arrives late can no longer animate sizes and spacing.
- Docs: *Sizes & Animation › Transitions on load*: 0 transitions on load measured in WebKit and Chromium (a story and a prerendered page); a dev server with component-style HMR or a theme class set after the first render causes them.
- Docs (stories): 76 story borders in raw greys (`#eee`, `#ddd`, `#ccc` …) use `--color-border` and about 90 raw grey text colours (`#666`, `#555`, `#999`, `#111`) use the text tokens, so the dark previews show no near-white lines and pass axe.

### Compatibility

- No API break: optional inputs (`layout`, `statusLabels`), one optional attribute, a new entry point, CSS. Default footer, header without nav and every hero/button at rest render as in 3.58.1 (680 of 680 compared shots identical; after the follow-ups 288 header, 80 footer, 312 hero/button, 70 band and 64 field shots identical again).
- DOM changes: a header with `navItems` now holds two `<nav>` elements (one hidden by CSS); tests that query `nav.lc-header__nav` should take the visible one (`--inline` from 1024 px, `--row` below). With `contextPlacement="below"` there are two `.lc-header__context-info` buttons (the row copy `--row` shows up to 640 px).
- Layout change: every `lc-textarea` with a footer is 4 px shorter (field → footer 8 → 4 px), and one with a helper text or an error 6 px more on a 16 px page, 10 px in all (md, 3 rows: 153 → 149 with a counter, 159 → 149 with a helper); a textarea without helper, error or counter is unchanged. Check visual baselines of forms that use one.
- `lc-avatar` with a `status`: a visual change, no API break. The dot is larger, whole over the disc's edge (`.lc-avatar--with-status` no longer clips), darker in light for online and away, and shaped per status; the box's `aria-label` ends in ", <status word>" and the dot has `aria-hidden="true"` instead of an `aria-label`. Tests that read the name of a status avatar should expect the word. Avatars without a `status` render as in 3.58.1 (68 of 84 avatar, avatar-group, list and header shots identical; the 16 others are the status stories). Check visual baselines of screens with status avatars.
- WebKit: focus return and initial focus of `lc-modal` / `lc-confirm-dialog` pass in WebKit 2370, click and tap.

### Known

- On an `lc-hero` band the `lc-select` panel and other controls (`lc-switch`, `lc-datepicker`, `lc-combobox`, `lc-number-input`, `lc-search-input` …) keep the page palette: give them a surface (`[hero-surface]`, `lc-card`) on a band.

## [3.58.1] - 2026-12-08

A visible focus ring for a primary button on an `lc-hero` band. No API breaks.

### Fixed

- **Focus ring of a primary button on an `lc-hero` band** (WCAG 2.4.7 / 1.4.11): a focused `variant="primary"` `lc-button` or `a[lcButton]` inside `lc-hero` showed the teal primary-500 ring, 1.05–2.03:1 against the bands (aurora 1.42) and 1.42:1 against the fill. The ring now takes the band's ink (white; `neutral-800` on `variant="light"`) over a white 2 px gap next to the pill, at the same 2 + 2 px geometry: white at least 4.58:1 on every dark band (aurora 6.21, 5.20 on a grid line), `neutral-800` at least 10.57 on the pastels, the gap 6.21:1 on the fill (9.13 hover, 13.17 active), the same in light and dark. A focused loading primary button in a hero is opaque, as `inverse`. Forced colours: `Highlight`. Pure CSS, right in prerendered HTML. The 4 px ring stays inside the band and 4 px above a curved edge; a 2-line German label keeps it. A `variant="inverse"` fallback on a hero CTA can go.

### Compatibility

- No API change: no input, hook or class; styles only, and only while a primary button inside `lc-hero` has `:focus-visible`. At rest, and everywhere outside a hero, nothing changes (82 button, button-link and hero stories compared with 3.58.0 at 360 / 1280 px, light and dark: 328 of 328 screenshots identical).
- Known limits: a primary button on a light surface (a white card) in the hero's body or footer gets the white ring, invisible on white; a primary button directly on the band inside `[hero-media]` keeps the default ring, since the light cards there need it; other non-inverse variants on a band (secondary, outline, ghost, danger, warning, info, link) keep the primary-500 ring (1.05–2.03:1): use `inverse`, `inverse-outline` or `inverse-ghost` there.

## [3.58.0] - 2026-12-08

A busy state for `lc-table` row actions that keeps the focus, and a public way to focus a row's action. No API breaks.

### Added

- **`TableAction.loading`**: `true` or a function of the row, like `disabled`. That row's action shows the kit spinner in place of its icon and label and keeps its size (xs „Hochladen“ 109.31 × 30 px loading and at rest; `lc-button`'s own loading would have grown it to 129.31; icon-only stays 20 × 20 with the spinner centred), so the column doesn't jump. It stays in the Tab order with `aria-disabled="true"` and `aria-busy="true"`, keeps the focus when the run starts and ends (also when a dialog returns it), and ignores click, Enter and Space: no `actionClick`, no `rowClick`. Name, colours (spinner = the button's ink at 50 %), focus ring, forced colours and reduced motion are `lc-button`'s. The table announces nothing: announce the run in your own live region. With `disabled` the native `disabled` wins; `hidden` wins over both. Busy in prerendered HTML before JavaScript.
- **`lc-table.focusAction(rowId, actionKey)`** (WCAG 2.4.3): moves the focus to that action of the row whose `idKey` value is `rowId`, after the next render, e.g. when the upload dialog closes. Flat and tree mode, rows rendered now (current page, filters, expanded groups); never changes page, filter or expansion. A loading action is focused; nothing happens (no error) without `idKey`, for an unknown or not rendered row, an unknown, hidden or natively disabled action, or after destroy. A second call before the render replaces the first.

### Fixed

- **`lc-table` tree mode** (`idKey` + `parentKey`): Enter or Space on a button inside a row (a row action, the group chevron) emitted `rowClick` (Space: toggled the selection) and cancelled the button's own click. They are now the button's: Enter on an action emits `actionClick`, on the chevron toggles the group. Enter and Space on the row itself and the arrow keys are unchanged.

### Compatibility

- No API breaks: one optional field and one method; tables without `loading` render identical markup (7 table configurations compared); 204 of 216 table shots identical to 3.57, the other 12 are stories with a random column. Fix in tree mode: Enter or Space on a button inside a row no longer emits `rowClick`; on the row itself as before.

## [3.57.0] - 2026-12-08

Your own logo files in `lc-header` and `lc-sidenav` without layout shift, and a sidenav lockup that fits its brand row. No API breaks.

### Added

- **Logo sizes for your own logo files on `lc-header` and `lc-sidenav`**: `logoSrcWidth` / `logoSrcHeight` (full lockup, light and dark) and `logoEmblemSrcWidth` / `logoEmblemSrcHeight` (emblem) on both, forwarded to `lc-logo` and written as the `<img>` `width`/`height`, also in prerendered HTML; `lc-sidenav` also `brandLogoSrcWidth` / `brandLogoSrcHeight` for `brandLogoFit="natural"`. The browser reserves the box before the file loads: no layout shift (was: the logo 0 px wide until load, then 116.39 px for an xs lockup, the nav moving 40 → 156.39 px at 1280 px; the natural brand name +96 px). `logoSize` still sets the height. A dark file must have the same ratio as its light partner; give an SVG without `width`/`height` its `viewBox` size. Numbers or numeric strings; one value alone writes nothing; the built-in logo keeps 485 × 100 / the emblem's px square.

### Fixed

- **`lc-sidenav`**: an image lockup wider than its brand row (md 232.8 px in the 165 px beside the chevron of a 240 px rail) ran under the collapse chevron or the drawer's close button and past the rail; it now scales down, keeping its ratio, to that room (165 / 181 / 196 px), 12 px clear of the control. xs/sm lockups and the collapsed rail are unchanged. No API change.
- **`lc-header` docs**: `logo` is a flag (any non-empty value shows the full lockup), not an image URL; the old example `[logo]="'/assets/logo.svg'"` showed the built-in lockup.

### Migration

- With your own brand, set `logo="full"` with `logoSrc` / `logoDarkSrc` and `logoSrcWidth` / `logoSrcHeight` instead of the built-in dark lockup workaround.

### Compatibility

- No API breaks; new inputs optional, defaults render byte-identical (header and sidenav DOM); of 364 header, sidenav and logo shots only the 8 with an oversized lockup change, the rest are identical or raster noise. New internal entry `internal/image` (no semver guarantee).

## [3.56.0] - 2026-12-08

A landing page's header on phones and on its dark band: short button labels, a header end slot that fits a 360 px row, a text-link button for dark bands and documented nav spacing for the German row at 1024 px; `lc-hero` keeps its buttons inside the band at 200 % text. No API breaks.

### Added

- **`shortLabel` on `lc-button` and `a[lcButton]`**: a shorter visible label below a 768 px viewport, e.g. "Frühzugang" for "Frühzugang anfragen", "EN" for "English". CSS only, so prerendered HTML is right before JavaScript. The accessible name stays the full label (or the `aria-label`) at every width: the short text is `aria-hidden`, and below 768 px the full label is visually hidden but read once. For an abbreviation set an `aria-label` that contains both, e.g. "Open this page in English, EN" (not in parentheses, which axe drops). Ignored with `iconOnly`.
- **`variant="inverse-ghost"`** (the hero's "So funktioniert's →" and the language link on the band): white text and icons without fill or border on the `lc-hero` bands and on a dark header; hover and active add a 24 % / 36 % `#111827` tint and an underline; the inverse two-tone focus ring. Text ≥ 4.58:1 at rest, 6.41 hover, 7.62 active on all nine bands (6.21 on aurora, 13.17 or more on dark headers); ring ≥ 4.58. Same box as `inverse` (lg 48.5 px), same in both themes; forced colours: system text, `Highlight` ring.
- **`lc-header` nav spacing hooks**: `--lc-header-nav-gap` (default `var(--spacing-1)`, 4 px, now documented) and `--lc-header-nav-link-padding-x` (default `var(--spacing-3)`, 12 px). With `var(--spacing-2)` the German row (logo xs, five links, "English" and a long lg button) needs 923.41 instead of 963.41 of 960 px at 1024 px (comfortable) and stays one 57 px row (EN 893.42). Links keep at least 44 × 44 px; below 1024 px the nav row's offset follows the padding.

### Changed

- **`lc-header` end slot on phones**: below a 480 px viewport a header with `[slot='end']` content uses 8 px gaps (instead of the density gap, 24 / 16 / 8) and turns `lc-button` and `a[lcButton]` in the slot into 44 px touch buttons (16 px label, padding 10 / 12, at least 44 × 44; not `link`, `iconOnly`, `inline` or the row shape). With short labels, logo xs, "EN" and a ten-letter button share one row at 360 px at every density: 21.19 px to spare at comfortable, 37.19 cosy, 45.19 compact (3.55: wrapped, 85.55 px too wide at comfortable with lg buttons). From 480 px nothing changes; at 320 px or 200 % text the end group still takes a second row. Headers without end-slot content are unchanged.

### Fixed

- **`lc-hero`**: buttons in the body and in `[hero-footer]` break inside a long word at 200 % text on a phone instead of being cut at the band's edge (WCAG 1.4.4, 1.4.10; e.g. *Stage Actions* "Freigeben", "Herkunft"): the hero sets `--lc-btn-overflow-wrap: anywhere` there. 0 of 166 hero buttons cut at 320 and 360 px (was 116); at 100 % text 65 shots of 13 hero stories at 320–1280 px are unchanged. To opt out, set `--lc-btn-overflow-wrap: break-word` on the action row. At 100 % text this also acts in an action row that doesn't wrap (`display: flex` without `flex-wrap: wrap`, `lc-stack` without `wrap`) and is too narrow for its labels: a one-word button shrinks with its neighbours and can break inside the word (e.g. "Frühzugang" beside "Mehr über das Projekt erfahren" at 360 px), where before such rows often ran past the band. Give action rows `flex-wrap: wrap`, or opt out as above.

### Compatibility

- No API breaks; `ButtonVariant` gains `inverse-ghost`. Without `shortLabel`, elements, classes and sizes render as before; Angular adds comment anchors only (inner `<button>` 3 → 6, `lc-button` host + 1, `a[lcButton]` + 4), so a test comparing `innerHTML` with comments sees them. Below 480 px, `lc-button` and `a[lcButton]` in a header's end slot are 44 px high with a 16 px label: `md` was 42 px (padding 16 → 12 px), `sm` 35.5 px (label 14 → 16 px), `lg` 48.5 px (label 18 → 16 px); the row gaps drop from 24 / 16 to 8 px for any `[slot='end']` content, also links or icon-only items. Hash-identical: 288 button, button-link and hero shots, 242 of 256 header shots (the rest: the four end-slot stories at 360 and unstable shots), app-shell. Tested: 8020 unit tests, Angular 21 and 22 compat (prerendered short labels and rules).

## [3.55.0] - 2026-12-08

The building blocks of a landing page, and an app's header back under its bundle budget. No API breaks.

### Added

- **`lc-hero color="aurora"` and `grid`**: two radial glows over #0f3e47 → #082328, pure CSS, no images or animation. White text ≥ 6.21:1 at the brightest point, 5.20 over a grid line; with `variant="light"` a pastel aurora (10.78 / 5.40 / 4.72). `grid` adds a decorative 56 px line grid faded towards the top end, behind the content, hidden in forced colours.
- **`lc-hero edge="curve"`**: the bottom edge becomes a wide arc in `--lc-hero-edge-color` (default `--color-background`; set it to the next section's colour). It is cut from the bottom padding, so the hero keeps its height (DE story: 446.84 px at 360, 464.48 at 1024/1280) and 8 px stay between content and arc. Depth below 640 / from 640 / from 1024 px: sm 16/24/32, md 24/32/40, lg 32/40/56, slim 8/12/16.
- **`lc-steps`** (`@lifecorner/angular-ui-kit/steps`): a static numbered `ol` from `steps: StepsItem[]`, vertical below `--lc-steps-breakpoint` (48rem of its own width) and horizontal above, already in prerendered HTML; `orientation` forces one, `headingLevel` makes labels headings. No buttons or Tab stops. Contrast (worst of 5 surfaces): number 8.48 / dark 6.35, circle 4.15 / 7.57, label 16.88 / 13.15, description 7.19 / 9.25.
- **`lc-note`** (`@lifecorner/angular-ui-kit/note`): title, optional `detail`, optional „Example“ chip (`example`, `exampleLabel`), `headingLevel`, content slot; white inside `lc-hero` in both themes (17.73 / 7.55 / 8.48). Hooks `--lc-note-radius`, `--lc-note-bg`, `--lc-note-shadow`.
- **`lc-device-frame-notes`** (in `/device-frame`): puts `[frame-notes]` beside an `lc-device-frame`, over the bezel only (0 px over the screen, 2 px gap), or under the frame at full width when there is no room (360 px: no horizontal scroll); `side="start"`. Pure CSS.
- **`lc-character` poses `looks-ahead` and `peeks-around-corner`**, light and dark, as component, string entry and files: 16 poses.

### Changed

- **`lc-header` loads its user menu lazily** (one app stood at 195 kB gzip against a budget of 180 kB): `lc-menu`, the CDK overlay and `lc-tooltip` are a chunk of their own (about 28 kB gzip), loaded when the browser is first idle after the header renders (offline: at the next `online` event) or at once on the first use of the trigger. A header-only app: initial JS 510.2 → 407.5 kB raw, 148.1 → 125.0 kB gzip (CLI estimate 127.57 → 110.25 kB). Until then, and in prerendered HTML, a look-alike trigger with the same box, name, `aria-haspopup="menu"` and `aria-expanded="false"` stands in (trigger and header rects unchanged in 342 shots); its first click, tap, Enter or Space opens the menu when it arrived and focuses the first item. Tab, Shift+Tab (also with Alt), Escape or a press outside before then cancels it (Ctrl/Cmd+Tab and a switch to another window don't). A failed load leaves the trigger with `aria-disabled="true"` until a reload, without an error.

### Fixed

- **No static `title` attribute on the host** of `lc-accordion`, `lc-alert`, `lc-button`, `lc-callout`, `lc-card`, `lc-chat`, `lc-confirm-dialog`, `lc-error-display`, `lc-header`, `lc-notification-center`, `lc-page-header` and `lc-hero`: `title="…"` showed a browser tooltip over the whole component (288 + 65 hosts in the kit's stories, now 0). Visible titles unchanged; `lc-button`'s inner button keeps `title` as its tooltip.

### Compatibility

- No API breaks; `HeroColor`, `CharacterPose` gain members. `lc-header`: inputs, outputs, `toggleDropdown()`, `closeDropdown()`, `isDropdownOpen()` unchanged; `lc-menu` is in the DOM only after the chunk loaded, so a unit test that opens the menu right after creating the header renders the block first (`for (const b of await fixture.getDeferBlocks()) await b.render(DeferBlockState.Complete)`). An app that renders `lc-sidenav` eagerly still bundles `lc-menu` (defer it, *Bundle Size › Side navigation*). An own `[attr.title]` on these 12 hosts no longer applies. Tested: 7986 unit tests, Angular 22 consumer build and prerender (158 checks), check-entries 31 checks.

## [3.54.0] - 2026-12-07

Three additions and one fix in one version: focus on a card's title after its content changed, the kit chevron on `lcListItem` template rows, a symbol in a description-list badge, and a wrapped badge that starts flush with its value. No API breaks; one migration for lists that draw their own chevron.

### Added

- **`lc-card focusTitle()`** (cards whose content an action replaces): after an action replaced a card's content, `afterNextRender(() => card().focusTitle(), { injector })` moves focus to the title's heading (`tabindex="-1"`, no Tab stop; WCAG 2.4.3), so pages no longer query kit markup. A link, heading-button or toggle title keeps its control (nothing is activated, Tab reaches it next); a `clickable` card that is the button is focused itself; without a `title` nothing happens. Keyboard focus shows a 2 px `--color-primary-500` ring (offset 2 px; 4.36:1 light, 9.12:1 dark; `Highlight` in forced colours); a mouse click shows none.
- **`lc-list showChevron` on `lcListItem` template rows**: `clickable` and `href` rows drawn by a template now end with the kit chevron after the template content (20 px, `--color-text-tertiary` 5.83:1 light, 6.70:1 dark, decorative), at the row's end padding (16 px `md`, 12 px `sm`) and centred, also when the template doesn't fill the row. Plain template rows get none.
- **`DescriptionListItem.badgeIcon`** (receipt „Herkunft“): a kit icon before the badge's word, as `lc-badge`'s `icon` (14 px in `md`, 12 px in `sm`, `--lc-badge-gap`), in every layout; decorative, the row is still read „Herkunft, Freigegeben“; ignored without `badge`. Rows stay as high as without the icon (38 px `md`, 27 px `sm`). Register the icon as for any `lc-icon`.

### Fixed

- **`lc-description-list`: a badge after a value that wraps onto its own line starts flush with the value's lines** (present since 3.36). The 6 px before the badge are now a space at the end of the value's line instead of the badge's margin, so a wrapped badge no longer starts 6 px in: offset 0 (was 6) in `stacked`, and in `rows` in RTL. On the value's line the gap stays 6 px; row heights, value lines and every badge that doesn't wrap are unchanged (80/80 description-list story shots identical). The DOM gains one empty `span.lc-dl__badge-space` before such a badge; text, names and the `lc-dl__badge--after-value` class are unchanged.

### Migration

- A list template that draws its own chevron and sets `showChevron` now shows two: drop the template's chevron.

### Compatibility

- No API breaks. Cards that never call `focusTitle()`, lists without `showChevron` and items without `badgeIcon` render the 3.53.0 DOM byte for byte (comment anchors included), except the empty `span.lc-dl__badge-space` before a badge that follows a value (Fixed above). An app style that set `margin-inline-start` on `.lc-dl__badge--after-value` now adds to the 6 px space. Tested: 7867 unit tests, 324 + 80 story shots compared, Angular 22 and 21.0 consumer checks (Node 24).

## [3.53.0] - 2026-12-06

The `lc-select` count text and a round of additions to the chat, dialogs, fact lists and progress in one version. No API breaks.

### Added

- **`lc-select selectedCountLabel`**: the text of a `multiple` trigger with 2 or more values, `{n}` = the count (default „{n} selected“, German „{n} ausgewählt“). One line with an ellipsis in a 160 px select.
- **`lc-combobox required` and `requiredIndicator`** („Kostenstelle“): `aria-required="true"` and the kit's `*` after the label, as `lc-select`.
- **`lc-chat maxLength`, `characterCountLabel`, `sendDisabled`, `sendDisabledLabel` and `focusInput()`**: the field takes at most `maxLength` characters (a paste is cut), a counter „420 von 500 Zeichen“ shows from 80 % (12 px, 8 px before send, warning ink at the limit) and a polite live region speaks it only at 80 % and at the limit; `sendDisabled` blocks sending while the field stays editable, with a hidden reason; `focusInput()` puts the cursor into the field from outside, also in `lc-modal`/`lc-drawer`. **`regionLabel`**: the accessible name of the message history (default „Message history“, German „Nachrichtenverlauf“); give each chat on a page its own.
- **`lc-modal initialFocus`, `lc-confirm-dialog initialFocus` and `ConfirmOptions.initialFocus`**: start on an element or selector inside the dialog, or on `'cancel'` / `'confirm'` instead of the ×; centred and as the sheet.
- **`lc-header logoDecorative`**: the logo's `alt` is empty while the title is shown, so the brand is read once.
- **`DescriptionListItem.values`**: Plan and Ist as lines of a `total` item, each one line box at 360 px, read once after `totalAriaLabel`. **`DescriptionListItem.statusTone`**: an 8 px status dot before the value, the value in the tone's ink at 600 (5.30–12.59:1 light, 6.71–10.81:1 dark).
- **`lc-money precision` and `formatMoney`/`formatMoneyRange` `precision: 'whole'`**: „522.530 €“, half away from zero on the exact integer, a rounded zero unsigned, spoken text alike.
- **`color="neutral"` on `lc-progress-bar` and `lc-progress-ring`**, token `--color-neutral-graphic` (4.39:1 on the track light, 4.91:1 dark). Types `ProgressBarFillColor`, `ProgressRingFillColor`.
- Opt-in looks: **`lc-table headStyle="sentence"`** (ten columns fit a 976 px card; long heads wrap to two or three balanced lines and keep the unit with its word, „Plan / in €“, „Abweichung / vom / Budget in €“), **`--lc-card-subtitle-size`** (default 13 px), **`legendAlign="start"`** on the line, donut and stacked-bar charts.
- **`lc-diff-viewer regionLabel`**: the accessible name of the scrollable diff. Unset, the inline body is named „{oldLabel} → {newLabel}“ and each side-by-side pane by its own label; set, the inline body takes `regionLabel` and each pane „{regionLabel}: {label}“ (e.g. „Änderung an greet.ts: Vorher“). Give each diff on a page its own.

### Fixed

- `lc-sidenav`: collapsed-rail labels are in the top layer, so `lc-app-shell`'s scrolling nav column no longer clips them (8 px beside the item at 1024–1440 px, also at a 400 px high viewport); Escape dismisses them. In RTL the focus-trap anchors no longer widen the page by 1 px.
- `lc-menu`: a single over-long word in an item label wraps instead of being clipped; the `position` docs name the 360 px side-position limit.
- `lc-stat-trend`: in RTL the change pill keeps its sign first („+12.5%“) with the arrow at the start, by `direction` and `order`, which hold in every engine. The RTL value row is 29 px high (LTR stays 31.4 px): the pill text now sits on the value's baseline. `lc-number-input`: the label takes the select/combobox ink and top (17.74:1).
- `lc-chat`: the streaming badge („Streaming…“) meets AA: its text uses `--color-on-surface-selected` (7.57:1 light, 7.91:1 dark, was 3.62:1 light) and the pulse fades the tint instead of the whole badge (8.48:1 / 9.66:1 at the trough, was 2.04:1 light). The message history can be scrolled with the keyboard (WCAG 2.1.1): it is a named region and a tab stop before the composer, so arrow keys, Page Up/Down, Home/End and Space scroll it; keyboard focus shows a 2 px ring inside its edge (4.37:1 light, 9.13:1 dark; `Highlight` in forced colours) that scrolled messages pass under, a mouse click shows none.
- `lc-diff-viewer`: long lines can be scrolled sideways with the keyboard (WCAG 2.1.1; also inside `lc-chat`): the inline body and each side-by-side pane are named regions and tab stops (old, then new), so Left/Right, Home/End and Space scroll them; keyboard focus shows a 2 px ring inside the edge with the frame's rounded corners (≥ 3.54:1 light, ≥ 6.79:1 dark on every ground; `Highlight` in forced colours), a mouse click shows none. The line tints and the pane header now span the whole scroll width (they stopped at the visible width: 326 of 458 px in an inline diff at 360 px).
- Stories: rail group menu status „Letztes Ereignis“; *Tooltip Description* opens below. The slot's JSDoc already asks for `&ngsp;`.

### Compatibility

- No API breaks; every new input defaults to the 3.52 rendering (DOM identical apart from comment anchors); the look rows are opt-ins. The streaming badge's colours change for everyone (an AA fix). `lc-chat`: no visual change at rest, but one more Tab stop before the composer, `tabindex="0" role="region" aria-label` on `.lc-chat__messages`, and `.lc-chat__thread` now at `z-index: -1` inside the isolated history, so a `z-index` inside a custom `messageTemplate` now stacks within the history. `lc-diff-viewer`: no visual change at rest, but one Tab stop per inline diff and two per side-by-side diff, `tabindex="0" role="region" aria-label` on `.lc-diff__body` and `.lc-diff__pane`, and `display: grid` on both. Known limits: the `lc-diff-viewer` pane header scrolls with its pane (at `scrollLeft` 40 the label „After“ is partly out of view; it was like this before); the Safari/iOS focus checks are not verified. Tested: 7786 unit tests, 1464 + 88 + 20 story shots compared, Angular 22 consumer check (Node 24).

## [3.52.0] - 2026-11-24

Three consumer gaps closed in one version: a required combobox that can't be cleared with a click, KPI tile headers that fill their card and carry a state badge, and a visible label on `lc-select`. No API breaks.

### Added

- **`lc-combobox clearable`** (form „Maßnahme anlegen“): `false` leaves out the × of a selected single value, so a required status can't be emptied by a click and Tab goes from the input to the next control. The input then reaches the frame's end padding (9 px from the edge at sm, md and lg, as an empty field). Typing still filters, another option replaces the value, and `clear()`, `writeValue(null)` and `[(selectedValue)]` still clear it; `multiple` chips keep their ×.
- **`lc-stat-trend fullWidth`, `iconPlacement` and the slot `[stat-trend-end]`** (KPI tiles of an overview): `fullWidth` lets the tile fill its container (header end = card content end); `iconPlacement="after-label"` (type `StatTrendIconPlacement`) puts the icon 8 px after the label; `[stat-trend-end]` takes one element, such as a state `lc-badge`, at the end of the header, centred on the label. Order is always label, icon, slot, and RTL mirrors. When they don't fit on one row (at 360 px „OFFENE MASSNAHMEN“, icon and „Teilweise umgesetzt“ need 336 of 294 px), the badge moves to a second header row at the start (header 48 px). Start the slot's text with a space (`&ngsp;`), also inside an `lc-badge`, so axe's WCAG 2.5.3 check reads two words.
- **`lc-select label` and `requiredIndicator`**: a visible label above the trigger with the `lc-combobox` label's tokens (14 px, weight 500, 6 px to the field), so label and field tops line up beside a combobox. It names the trigger (`aria-labelledby`), the list and the search fallback („Search {label}“), and a click focuses the trigger. `required` adds a `*` hidden from screen readers unless `requiredIndicator` is false. `ariaLabel` wins when both are set.

### Compatibility

- No API breaks; every new input defaults to the 3.51 rendering (DOM identical apart from comment anchors). A `label` attribute on `lc-select` that did nothing before now shows a label and names the field. Known limits: a wrapping `after-label` label fills its row, so the icon sits at the row end; tiles in one grid row align their values only when their headers have the same height; `lc-select multiple` still shows the English „2 selected“. Tested: 7618 unit tests, compat check on Angular 21 and 22 (144 checks each), axe 0 violations on 48 story shots.

## [3.51.0] - 2026-11-21

More for the side navigation's rail and for menus: a built-in group menu on the collapsed rail, your own brand mark and rail template, menus beside an element, control rows in popups, named menu parts and an RTL table head. No API breaks: every new input is optional and its default renders the 3.50 DOM (comment anchors and the empty brand-mark box aside).

### Added

- **`lc-sidenav railGroupMenu`**: a `railItems` group opens its children in an `lc-menu` beside the collapsed rail (8 px outside its edge, top aligned with the item, on the side the rail sits), named by the group. Label, icon, disabled reason, tooltip, busy, hint, badge, current and nested groups are kept; a link entry navigates with the router and `itemClicked` fires; Escape returns the focus to the rail item. Hook `--lc-sidenav-rail-menu-max-width` (20rem; the panel is 220 px for the Master data example).
- **`[sidenav-brand-mark]`**: the app's own mark instead of the brand tile (32 × 32 at the tile's place, decorative, also in prerendered HTML). **`ng-template[lcSidenavRail]`** with `SidenavRailContext` and the class `lc-sidenav__rail-item`: your own collapsed rail in the rail's look (items 44 × 44, 2 px apart, rail width 56), winning over `railItems`.
- **`lc-menu position="right-start" | "left-start"`** (type `MenuPosition`): beside the anchor with an 8 px gap and aligned tops; flips at the viewport edge; physical in RTL (`right-start` stays on the right).
- **`lc-menu popupControls`**: control rows (`MenuItem.control`) in a popup. Tab walks part, control, part and leaves the menu after the last part; arrows stay in their part; Escape returns to the trigger; a click in a control keeps the menu open.
- **`MenuItem.partLabel` and `lc-menu partAriaLabel`**: later `role="menu"` parts of an inline or popup menu are named, by default „{label}, part {n}“ (German „{label}, Teil {n}“); `''` names none.
- **`lcTooltip tooltipDescription`**: a description for the trigger that does not repeat its name.

### Changed

- `lc-sidenav`: the tooltip of a cut label describes the label by the tooltip text alone, so the label is heard once (it was „{label} · {tooltip}“, twice). Every text brand has an empty `.lc-sidenav__brand-mark` box (`display: none`).
- `lc-menu`: an inline menu with control rows and an `ariaLabel` names its later parts „{label}, part 2“ (before: unnamed). The first part keeps `ariaLabel`.

### Fixed

- `lc-table` and `th[lcSortableHead]` heads align to the inline start in RTL; the sortable arrow and its reserve sit at the inline end, and `actionsAlign` start/end follow. LTR is unchanged (computed values compared on all table stories).

### Compatibility

- Known limits: at 360 px a side-positioned menu with less than 16 px to spare is pushed against the edge (CDK counts both 8 px margins); a single word wider than the menu's label room is clipped; the focus return in Safari is not tested, WebKit cannot be run here. Tested: 7573 unit tests, compat check on Angular 22 (144 checks), axe 0 violations on 84 story shots.

## [3.50.0] - 2026-11-20

The rail of the side navigation, menus, a few component additions and print rules for the app shell. No API breaks; printing a page with `lc-header` or `lc-app-shell` changes (see Changed).

### Added

- **`lc-sidenav` collapsed rail**: `[sidenav-rail-top]` shows content on the docked, collapsed rail only (e.g. the area picker as a 44 px icon button, x 5.5–49.5 on the 56 px rail); `railItems` is what the rail draws instead of `items` (one icon per entry, the rail's tooltip, badge dot and current bar; an action entry is current only by `current`) and `railItemClick` gives `{ item, event, element }` to open a menu 8 px beside the rail (the rail's right edge + 8); `NavigationItem.hasPopup` puts `aria-haspopup`/`aria-expanded` on an action item; `brandToggle` makes the brand the rail toggle (44 × 44 on the rail, named „Farnholm Einstellungen, Collapse navigation to the left“, focus kept).
- **`lc-sidenav brandLogoFit="natural"`**: a wordmark at its own ratio (4:1 → 96 × 24, `--lc-sidenav-brand-logo-height`), no tile; the rail shows the letter tile.
- **`lc-menu inline`** (the account panel): the menu in the page, never closing, with control rows (`MenuItem.control` + `ng-template[lcMenuControl]`, `MenuControlDirective`) for a toggle group or switches between the menu parts, one Tab stop per part; only a part with checkbox or radio items reserves the check-mark slot, so „Profil“ and „Abmelden“ start on the „Dichte“ line (16 px).
- **`MenuItem.current`, `busy`, `badgeVariant`, `attrs`, nested sections**: a 3 px bar + semibold (3.75:1 / 5.77:1), a spinner with `aria-busy` and `busyLabel`, `lc-badge` variants (text ≥ 4.60:1), `id`/`data-*` attributes only, sections to any depth (items at 16/32/48 px).
- **`lc-menu returnFocusTo`** and the CSS hook **`--lc-menu-max-height`**; **`lc-split-button menuMaxHeight`** (`'room'` too).
- **`lc-card headerActionWrap`**: at 390 px a 220 px search takes its own line under the title (title column 308 px instead of 72); hook `--lc-card-header-title-min` (12rem).
- **`lc-badge` `.lc-badge__cut`** (with `maxWidth` only the marked run is cut, „· 3 Objekte“ stays visible); **`lc-avatar letters`** („IN“, „CRM“; the name stays the accessible name); **`th[lcSortableHead]` `--lc-sortable-head-unsorted-reserve`** (`var(--spacing-4)` makes unsorted heads 16 px narrower; sorted and busy heads keep 32 px); **`lc-toggle-group touchTarget`** („Verträge“: every option ≥ 44 × 44 px, lg 40 → 44, without a new look).

### Changed

- `lc-menu`: Enter and Space on an item are `preventDefault`ed and stopped and activate it once. `lc-split-button`: `menuAriaLabel` also names the open menu.
- Print: `lc-header` is not printed; `lc-app-shell` drops the bottom clearance (112 → 0 px), the sky image and the screen height, and from 1024 px the nav column (one column, the page at x 0 and full width: 1040 → 1280 px at 1280, also with `navPlacement="full-height"`). The screen is unchanged.
- `lc-sidenav`: a cut label with a kit tooltip shows its full text in the tooltip. `lc-tabs`: a muted tab keeps its muted ink on hover (5.30:1 / 6.64:1).

### Fixed

- `th[lcSortableHead]` in RTL: reserve, arrow and busy ring sit at the inline end. `lc-file-upload variant="image"`: no 8 px gap under the field without a rejection; the German hints name what the logo is used for.

### Compatibility

- No API breaks; every new input defaults to the 3.49.1 rendering (DOM identical apart from comment anchors and the collapsed rail's empty slot wrapper). `MenuItem.children` on a member now nests instead of being ignored.

### Known

- The second and later `role="menu"` parts of an inline menu have no accessible name unless a section names them. The cut-label tooltip's description repeats the label for screen readers. Safari/iOS focus return of `lc-modal` is not checked automatically.

## [3.49.1] - 2026-11-19

Image grounds of `lc-file-upload` in forced colours. No API breaks.

### Fixed

- **`lc-file-upload variant="image"` in forced colours** (Windows high contrast, the logo in the settings): a tile with the `light`, `dark` or `checkered` ground keeps that ground once it shows an image, so a logo can still be judged on it. Before, all three were painted Canvas and a white logo on `dark` measured 1.00:1 in a light palette; now it measures 19.4:1 against #070e15. The tile's edge stays CanvasText and its drag ring Highlight; `surface` tiles and empty tiles (the hint is CanvasText, 21:1) keep the system colours. The buttons and lines beside the tile are not affected.

### Compatibility

- No API breaks, no new input, class or token. Only forced colours change: the 72 shots of the 12 existing file-upload stories (360/1024/1280, light/dark) are hash-identical to 3.49.0 outside forced colours. New story *Image Grounds White Logo*.

## [3.49.0] - 2026-11-19

External links in `lc-description-list`, a single-image field for `lc-file-upload`, spaces and truncation in `lc-badge`, and a menu height that follows the room on screen. No API breaks; badges have one more inner element (see Compatibility).

### Added

- **`lc-description-list` external links** (documents beside the facts): `DescriptionListItem.external` opens `href` in a new tab (`target="_blank"`, `rel="noopener noreferrer"`), draws a decorative `external-link` icon 4 px after the value's last word (1em, the link's colour, LinkText in forced colours, registered by the kit, never alone on a line) and reads `externalLinkHint` after the value (default „(opens in a new tab)“, as `lc-footer`; German „(öffnet in neuem Tab)“). Ignored without `href`; in `rows` the icon counts toward the value's share.
- **`lc-file-upload variant="image"`** (the logo in the settings): one image field with the current image (`imageSrc`, `imageAlt`) in a 160 × 96 tile (`--lc-file-upload-image-width`, `-height`, `-radius`, `-filter`) on a ground to judge it on (`imageBackground`: `surface`, `light`, `dark` = the dark rail, `checkered`), „Choose/Replace image“ and „Remove image“ buttons (48.5 px high, `imageRemoved`, focus returns to choose) and an announced in-place rejection (`typeRejectedLabel`, `sizeRejectedLabel` + the maximum). An empty `accept` means `image/*`; one file, `filesSelected` emits `[file]`. Every text is an input; German fits at 360 px.
- **`lc-badge maxWidth`** (the recording bar): cuts the label on one line with an ellipsis (dot and icon stay), sets the whole text as `title` and keeps it in the DOM; `wrap` wins.
- **`lc-menu maxHeight="room"`** (the catalog row menu): the panel's height follows the room between its origin and the viewport edge on the side it opens to (8 px gap, 8 px margin, 16 px below an overlay), at least 3 items plus header and footer. That room picks the side: the `position` side wins while it holds min(240 px, the whole panel). 26 entries on a 1150 px screen: 20 visible instead of 10 (702 px; 535 px at 900 px high).

### Changed

- `lc-badge`: the projected content sits in one inline `.lc-badge__label`, so mixed content keeps its spaces („Aufnahme läuft in **FH-1209**“: 3.7 px between „in“ and the number instead of 0). Badge boxes and glyphs measure the same (0.01 px); a projected `lc-icon` keeps its slot before the label, also inside an `@if`.

### Fixed

- `lc-description-list`: the separators of clickable rows stay straight at their rounded corners.

### Compatibility

- No API breaks; every new input defaults to the 3.48 rendering. Selectors that expect a badge's text as the direct child of the badge span need `.lc-badge__label`.

## [3.48.0] - 2026-11-18

Additions to the menu, tabs, command palette and forms, a screen-reader-only actions head for lc-table, and a round of fixes. No API breaks.

### Added

- **`lc-menu`**: `anchor` (an element or `{ x, y }`) opens the panel in an overlay under `<body>`: it escapes scrolling and `overflow: hidden` containers, flips and shifts to stay 8 px inside the viewport (a context menu at the pointer), and closes on Escape, Tab, a click outside or any scroll outside it; focus returns to the trigger, else the anchor element given at open (also when the app clears `anchor` in `closed`), else where it was, and Tab moves on from there (Shift+Tab before it) instead of leaving the page. `maxHeight` caps the panel (26 items at 360 × 640 with `min(56vh, 420px)`: 358.4 px), the items scroll inside and the keyboard-focused item is scrolled fully in. `loading` + `loadingLabel` („Wird geladen …“): a busy row, `aria-busy`, a polite status; items that arrive take the focus. `ariaLabel` names `role="menu"`. `MenuItem`: `tooltip`, `disabledReason` (the item stays in the arrow order as `aria-disabled` and shows the reason on hover and focus), `emphasis` (bold, visual only), `swatch` (a 20 px colour sample or two halves, rim 4.62:1+). `dividerAfter` now also draws between members of a section. New types `MenuAnchor`, `MenuPoint`.
- **`lc-tabs`**: `ariaLabel` (the tablist's name), `replaceUrl` (links mode: Back leaves the tool; modified and middle clicks stay the browser's), CSS hooks `--lc-tabs-gap` and `--lc-tabs-panel-padding` (16 px each by default). **`lc-tab`**: `tooltip`, `disabledReason` (arrow-reachable, never selected), `muted` (tertiary ink, 5.84:1 light / 7.31:1 dark), `hint` (12 px quiet text before the badge: „Ticket 12 Status 3 Treffer“).
- **`lc-command-palette`**: `[(activeId)]` (set the cursor, e.g. on the line that replaced a `keepOpen` item; unknown ids fall back to the first enabled line); `CommandPaletteItem.badge` / `badgeVariant` („56/60“ at the line's end, never shrinks, in the option's name).
- **`lc-table` `showActionsLabel`**: `false` keeps „Aktionen“ as the actions head's name for screen readers only, with its `actionsWidth`; the hidden text stays inside the scrolling table (no page overflow at 360 px). **`th[lcSortableHead]`**: `busy` (`aria-busy`, a static-under-reduced-motion 12 px ring instead of the arrow, clicks still emit) and hooks `--lc-sortable-head-padding-block`, `--lc-sortable-head-padding-inline`, `--lc-sortable-head-border-bottom` (`none` for an own sticky head shadow).
- **`lc-datepicker`**: `mode="time"` (24 h combobox with a list of `timeStep` options, typed `930` / `9.30` → 09:30, `minTime` / `maxTime`) and `mode="datetime"` (a date and a time field in one value and one `role="group"`, wrapping below 19.5 rem); `valueType="string"` with ISO 8601 local text (`YYYY-MM-DD`, `HH:mm`, `YYYY-MM-DDTHH:mm`), `stringValueChange` and validators `lcDatepickerParse`, `lcDatepickerMin`, `lcDatepickerMax`, `lcDatepickerIncomplete`; `parseDatepickerTime`. Texts: `timePlaceholder`, `dateAriaLabel`, `timeAriaLabel`, `timeListAriaLabel`, `clearTimeAriaLabel`.
- **`lc-button` pressed look**: `ariaPressed` `true` on `outline` / `ghost` draws the selected tint, a 2 px primary border and primary ink (7.85:1 light, 10.56:1 dark; border 6.21 / 11.78 on the page; Highlight in forced colours); hooks `--lc-button-pressed-bg`, `-fg`, `-border`, `--lc-button-pressed-hover-bg`.
- `lc-split-button` `tone`, `accessKey`, `ariaKeyShortcuts`, `menuSize`, `menuMinWidth`, `menuMaxWidth`; `lc-popover` `panelRole="tooltip"` for a long press that only shows a card; `lc-avatar` `shape="square"` (25 %: 6–16 px); `AvatarGroupItem.bg` / `fg`; `lc-textarea` hooks `--lc-textarea-padding`, `--lc-textarea-min-height` (one line at 36 px: `5px 12px`); `NavigationItem.action.hasPopup` and `lc-sidenav` `expandedActionId` (`aria-haspopup` / `aria-expanded`, prerendered).

### Changed

- `--line-height-base` is defined in both themes as `var(--line-height-normal)` (1.5): the value lc-textarea and lc-list inherited from `body` (12/18 … 18/27 px unchanged).
- `lc-menu`: every key it handles is `preventDefault`ed as well as stopped; Escape is taken in the capture phase while the menu is open (as `lc-modal`).
- `lc-number-input` with `de-DE` / `en-US`: the typed separators stay as typed until blur and are read as a whole: „2.960,00“ → 2960, „1.234“ → 1234, „7.5“ → 7.5; blur shows the canonical text.

### Fixed

- `lc-search-input`: Escape or × inside the 300 ms debounce after Enter emits `''` again and no stale value follows.
- `lc-sidenav` row actions are visible on touch screens (`hover: none`), at every level. Sidenav stories use theme tokens (dark *With Groups And Actions* heading now ≥ 4.5:1); *Deep Tree*'s status line shows at 360 px.
- `lc-number-input`: a focused field shows a 2 px Highlight outline in forced colours. `lc-description-list`: a clickable total row's rules stay straight at its rounded corners. `lc-waterfall-chart` docs: at most five bars below about 480 px.

### Compatibility

- No API breaks; every input defaults to the 3.47 rendering (default DOM of the changed templates identical apart from comment anchors).
- A consumer's own pressed rule `lc-button .btn[aria-pressed="true"]` (0,2,1) still wins over the kit's (0,2,0) at rest; drop it or set the hooks.
- `--line-height-base` makes lc-textarea and lc-list 1.5 also where an ancestor sets another line height (e.g. 1.6 → 1.5).
- `lc-menu` Escape: a document listener now sees `defaultPrevented` and no longer receives an Escape the menu used.

### Known

- `lc-menu` opened at a point (`anchor` `{ x, y }`) with nothing focused has no focus target to return to after Tab or Escape; let the context-menu target take focus (`tabindex`, as Shift+F10 needs anyway).
- The sortable head's busy ring sits at the physical right in RTL; clickable `lc-description-list` rows that are not totals keep slightly bent separators at their rounded ends, as before.

## [3.47.0] - 2026-11-18

A typed amount without steppers, waterfall labels that wrap instead of overlapping, and nine additions to `lc-sidenav`. No API breaks.

### Added

- **`lc-number-input` `showSteppers`** (`true`, variance sheet): `false` draws only the value box and the unit, as high as with steppers (xs 24 · sm 32 · md 40 · lg 44 px inside the border); ArrowUp/ArrowDown still step. „2960,00 €“ in `lg` with `--lc-number-input-value-width: calc(7ch + 0.5rem)`: 112.6 × 46 px, no clipping.
- **`lc-waterfall-chart` `wrapLabels`** (`true`, nine causes at 564 px): a label that would run into a neighbour wraps at a space, after „-“ or at a soft hyphen (U+00AD, drawn „-“); a line still too wide ends in „…“ with the full label as SVG `<title>`. The chart grows by one line (250 → 264 px) only when a label wraps; at 564 px the closest labels stay 9.9 px apart. Widths are estimated on the server (no hydration change) and measured in the browser. Labels that fit draw as before; `false` restores the one-line drawing.
- **`lc-sidenav`**: a `[sidenav-top]` slot between the brand and the items (docked and in the drawer, hidden on the rail, no box when empty); `brandRoute`, `brandLink` (`false`: a plain block, no tab stop), `brandLogoSrc` (24 px in the tile); groups nested to any depth (12 px more indent per level; a level-5 label keeps 131 px with an action in a 280 px rail); `[(expandedGroups)]` (open groups seeded by the backend, toggles reported, also prerendered); the `action` button at every level, 44 × 44 px to hit, and `itemActionClick` `{ item, event, element }` (`NavigationItemActionEvent`) to anchor a menu (set `aria-haspopup="menu"` and `aria-expanded` on `element` while it is open: the button stays visible); `lcSidenavLabel` (`SidenavLabelDirective`, context `{ $implicit, level, highlight }`) and `highlight` (bold, underlined `<mark>`, every match); a label cut by its ellipsis shows its full text as `title`. CSS hooks, read on any ancestor, defaults = 3.46: `--lc-sidenav-focus-ring` (all 9 rings), `--lc-sidenav-muted-fg`, `--lc-sidenav-icon-size` (20px), `--lc-sidenav-backdrop` (`rgba(0, 0, 0, 0.5)`), `--lc-sidenav-brand-height` (56 · 56 · 64 · 80 · 112 px by `logoSize`), `--lc-sidenav-brand-logo-filter` (`none`).

### Changed

- `lc-sidenav`: the current item's groups re-open only when the current item changes, not on every `items` update, so a group the user folded stays folded while children load. Every group above the current item is marked, at any depth.
- `lc-sidenav` drawer: Escape is ignored when another handler prevented it or when a modal, `lc-command-palette`, menu, popover or tooltip stands above the drawer; with nothing above, it closes as before and now prevents the default.

### Fixed

- `lc-sidenav`: an item row's action button is visible on keyboard focus (WCAG 2.4.7) and while it carries `aria-expanded="true"`; since 3.0 the hidden-at-rest rule outweighed its `:focus-visible`, so a focused action stayed at opacity 0 with its ring unseen. Rest (0) and hover (1) unchanged.

### Compatibility

- No API breaks. New exports: `SidenavLabelDirective`, `SidenavLabelContext` (`/sidenav`), `NavigationItemActionEvent` (`/models`).
- The sidenav panel gains an empty `div.lc-sidenav__top` (no box) between the close button and the nav. A level-3 item with `children` was drawn as a link (its children ignored) and is now a group. Default DOM of all 56 existing number-input, waterfall, sidenav and placeholder stories otherwise identical (112/112 DOM hashes).

## [3.46.0] - 2026-11-18

An icon before a description-list value, a nested `lc-accordion` that keeps its own state, and a horizontal `lc-timeline` that can be scrolled by keyboard at 360 px. No API breaks.

### Added

- **`DescriptionListItem.icon`** (budget page): a kit icon before an item's value, decorative (`aria-hidden`), in the value's colour and at its text size (14 px in `md`, 12 px in `sm`), centred on the first line within 0.9 px and 4 px before its first glyph, never alone on a line. In `rows` a wrapped value stays right-aligned with the icon before line 1, and the icon counts toward the value's share (`min(100%, 7em + 4 px)` instead of 6em), so „+12.400,00 €“ stays on one line at 1280 px; in `stacked` the lines hang after the icon. The icon stays outside a link and before a badge, and works with `datetime`, `valueSuffix`, `total` and `clickable` (the row's accessible name is unchanged). Forced colours draw it in the text colour. Without `icon` the list renders exactly as before.
- **`lc-timeline` `scrollLabel`** (`'Timeline'`, WCAG 2.1.1): a horizontal timeline without `selectable` that is wider than its box becomes a tab stop named `scrollLabel`, which the arrow keys scroll, with a 2 px focus ring 2 px outside (`Highlight` in forced colours). At 360 px with four items the list is 512 px in 328 px, and axe `scrollable-region-focusable` reports 0 violations. The check is live (ResizeObserver); while the list fits, on the server, when vertical and with `selectable`, nothing is added.

### Fixed

- `lc-accordion` in the body of another one (since 3.41.0) took the parent's open state, size and chevron side: a closed child showed a 36 px body and an upturned chevron. Each accordion now styles only its own parts (child selectors; specificity weights unchanged). Non-nested accordions are pixel-identical (108/108 story shots).

### Changed

- Horizontal `lc-timeline`: each title is centred over its marker (was 173.7 px against 192 px on item 2 at 1280 px). A header with `meta` still spreads.

### Compatibility

- `@lifecorner/angular-ui-kit/description-list` now imports `@lifecorner/angular-ui-kit/icon`; an item with `icon` needs `HttpClient`, as any `lc-icon`. A value with `icon` carries the class `lc-dl__value--icon`.
- No API breaks.

## [3.45.0] - 2026-11-18

A large batch: the new `lc-command-palette`, checkbox and radio items in `lc-menu`, Escape and a description on `lc-search-input`, the sortable header on your own `<th>`, popover triggers and placement, selectable timeline items, avatar colour hooks and one initials rule, plus 24 smaller changes (foldable sidenav sections, a middle slot in the header, tab icons and overflow fade, contrast and layout fixes). No API breaks.

### Added

- **`lc-command-palette`** (`@lifecorner/angular-ui-kit/command-palette`): a search field over grouped results in a top-anchored dialog (a full-width sheet below 640 px, a 640 px panel above; `--lc-command-palette-width`, `--lc-command-palette-max-height`). `groups` (heading; items with label, icon, description, hint, shortcut, `disabled` + `disabledReason`, `keepOpen`), `[(open)]`, `[(query)]`, debounced `searchChange` (`debounceMs` 300) for a server search, `itemSelect`, async groups (`loading` with `aria-busy` and a polite status, `error` with a „Try again“ option → `groupRetry`, `emptyText`). The results list scrolls; the keyboard cursor stays on its option, in place, while results arrive; ↑/↓ across groups (a group's first option brings its heading into view), Home/End, PageUp/Down, Enter; Escape clears, then closes. Each option is named by all its visible text (WCAG 2.5.3); hints keep up to a third of the row, a disabled reason wraps. Optional `shortcut` (`'mod+k'`), `highlightMatches`, `labels` (EN, `COMMAND_PALETTE_LABELS_DE`). Fetches nothing; closed, it renders only its host (also prerendered).
- **`lc-menu` checkbox and radio items**: `MenuItem.type`, `checked`, `radioGroup`, `closeOnSelect`; `menuitemcheckbox`/`menuitemradio` with `aria-checked` and a check or dot; `itemToggle` emits `{ item, checked }`, the menu stays open and the focus stays on the item.
- **`th[lcSortableHead]`** (entry `table`): `lc-table`'s sortable header on your own `<th>`: same look and arrows, `aria-sort`, Enter/Space, `sortChange`, `sortedAscendingLabel`/`sortedDescendingLabel`; type `TableSortDirection`. `lc-table`'s own head is unchanged (its CSS is byte-identical).
- **`lc-search-input`**: `description` (help linked by `aria-describedby`) and `clearOnEscape`.
- **`lc-popover`**: `trigger` takes `focus`, `longpress` (`longPressMs` 500; right click, Shift+F10, Menu key) or an array of kinds; `openDelay`/`closeDelay`; `open()`, `close()`, `toggle()`; `align` start/center/end; the panel flips and shifts to stay 8 px inside the viewport, its arrow on the trigger (measured at 360 and 1280 px: 4 of 4 panels inside).
- **`lc-timeline`**: `selectable` (one tab stop, arrows/Home/End, Enter/Space), `[(selectedId)]` with `aria-current`, `itemClick` `{ item, index }`, `TimelineItem.ariaLabel`; `title: ''` renders no title element. A selectable list pads by its item boxes (4/8 px, horizontal 4 px), so the selected bar and the focus ring stay whole, also in a horizontal timeline that scrolls; there, the keyboard-focused item scrolls fully into view (360 px, three items: → → scrolls 64 px, item 3 whole; the page doesn't move).
- **`lc-avatar`**: `--lc-avatar-bg`/`--lc-avatar-color` on the avatar or any ancestor; `avatarInitials(name)`, the one rule of avatar, avatar group and header (`ɵavatarInitials` stays as a deprecated alias).
- **`lc-header`**: `[slot='middle']`, `userMenuItems` + `userMenuItemClick`, `homeLink`. **`lc-sidenav`**: `NavigationItem.collapsible` + `[(collapsedSections)]`, `contextMenuOnLongPress` (iOS). **`lc-tabs` `showIcons`**. **`LineChartSeries.dotted`**.

### Changed

- `lc-search-input`: Escape with text clears it (one `''`, focus stays, the key is consumed); on an empty field it passes on. Opt out: `[clearOnEscape]="false"`.
- `lc-popover`: hover/focus-only panels are `role="tooltip"` and describe the trigger (no `aria-haspopup`/`aria-expanded`); panels flip/shift into the viewport; panel text always starts (`text-align: start`), also inside a centred or end-aligned parent.
- `lc-timeline`: `success` and `warning` markers use the text inks (light 2.72 → 5.30:1 and 2.26 → 6.03:1 on the page; WCAG 1.4.11).
- Chart palette entry 2 is `--color-secondary-graphic`: light 2.98 → 4.41:1 on `--color-surface-2`, 2.83 → 4.19:1 on sunken.
- `lc-textarea` multi-line: the host ends at the field (−6 px, 133 → 127 at md). `lc-radio-group`: the error moves below the options, the `*` is hidden and the legend reads „required“. `lc-select`: group headers at most 2 lines, full text in `title`.
- `lc-tabs`: an overflowing list fades 24 px at the hidden side(s); vertical tabs stack in a container below 31rem. `lc-sidenav` rail: badge values over 2 characters become an 8 px dot; busy items lose the `title`.
- `lc-list` `multiColumn` with headings: a heading and its rows stay in one column (wrapper `div.lc-list__group`), no divider at a group's foot, corners not clipped. `lc-hero`: media column at most 62 % of the row (at 200 % text on 1024 px: 496 of 800 px instead of running past the band), the title hyphenates. `lc-device-frame` laptop: base height 0 hides the base. `lc-chip`: the × has a 24 × 24 hit area.

### Known

- `lc-timeline` horizontal, not selectable: an overflowing list (four 128 px items in 328 px) scrolls only by pointer; it has no focusable element (axe `scrollable-region-focusable`, pre-existing). Use `selectable` for keyboard access.
- `lc-timeline` horizontal: with a description wider than the title, the title sits at the start, not centred over its marker (pre-existing).
- The focus return of `lc-modal` and `lc-confirm-dialog` in WebKit is not checked by an automated test.

### Compatibility

No API breaks: every new input is optional with an unchanged default (default DOM proven identical for 11 templates); `TimelineItem.title` stays `string`; `PopoverTrigger` unchanged. Peer range and dependencies unchanged.

## [3.44.0] - 2026-11-17

Additions to the app frame and the controls: header hooks from any ancestor and a header below the modal, a slot beside the page title, card tiles that follow a theme, combobox attributes on the search field, handled keys and a top placement in the modal, a row shape and access keys on the button, an icon in the badge, a tab list for the router outlet, action entries and row states in the side navigation and the list, and the new `lc-split-button`. No API breaks.

### Added

- **`lc-split-button`** (`@lifecorner/angular-ui-kit/split-button`): a face (`lc-button`, emits `clicked`) and a caret that opens an `lc-menu` of `items` (emits `itemClick`), in one outline; two tab stops, `aria-haspopup="menu"` and `aria-expanded` on the caret (also in prerendered HTML), `menuAriaLabel` (default "More actions"). `variant` outline (default), primary, secondary; `size` sm, md, lg (caret at least 36, 44, 48 px wide, as high as the face; in a stretching flex row it keeps its own height, md 42 px, like `lc-button`); `disabled`, `loading`.
- **`lc-tabs` `mode="links"`** and `panelId`: a tab list of links for a router outlet; `lc-tab` takes `route`, `queryParams`, `queryParamsHandling` or `href`, `current` (`aria-selected`) and `tabId`. A reload or a shared `?tab=` link shows the same tab, also before JS. Arrows, Home and End move the focus; Enter or Space follow the link.
- **`lc-sidenav`**: action items (`kind: 'action'`, a button that emits `itemClicked`; the app sets `current`); `busy` (spinner, `aria-busy`, no activation, `busyLabel`; on the rail the item reads „Berichte Wird geladen“); `disabled` with a `disabledReason` (stays focusable, the reason is its tooltip); `tooltip`; groups that load on demand (`hasChildren`, `childrenLoading`, `expandRequested`, `childrenLoadingLabel`); a right-aligned `hint` (hidden on the rail). Also `matchRoutes`, `iconUrl`, `muted`, `badge.ariaLabel` (e.g. „56 von 60 geladen“) and `badge.tooltip`, `itemContextMenu`, `brandSubtitle`, `brandLetter`.
- **`lc-list`**: `busy` rows (spinner, `aria-busy`, no `itemClick`/`linkClick`, the action shows `loading`), `tooltip` and `badgeTooltip`, `disabledReason`, heading items (`heading`, `headingLevel`), `indent` 0–4 (sm 28 / md 32 / lg 36 px a step, `--lc-list-indent-step`), `multiColumn` (`--lc-list-column-width` 18rem, `--lc-list-column-gap`; at 1280 px four columns, a heading stays with its first row). `ItemRowState` (`@lifecorner/angular-ui-kit/models`) is the shared row model.
- **`lc-page-header`**: `[slot='title-aside']` beside the heading but outside it (chips and `role="status"` are no longer part of the heading's name); `--lc-page-header-overline-color`, `--lc-page-header-title-font-size` (24 px default), `--lc-page-header-title-aside-below` (`1`: the aside wraps under the title before the actions).
- **`lc-card`**: `clickTarget="heading"` (the button sits in the heading, which stays in the page outline; one tab stop), `truncateTitle` (one line, full title in `title`), `headerSize="sm"` (8/12 px; collapsible head 32 px, hit area 44 px), `--lc-card-divider-color`.
- **`lc-search-input`**: `inputRole="combobox"`, `ariaExpanded`, `ariaControls`, `ariaActiveDescendant`, `ariaAutocomplete`, `ariaHasPopup` on the inner input.
- **`lc-modal` `placement="top"`**: anchored at `--lc-modal-top-offset` (10dvh: 90 px on a 900 px screen), grows downward, the body scrolls 16 px above the edge.
- **`lc-button`**: `shape="row"` (full width, start-aligned, no fill or pill ring, radius 10 px, inset ring; `--lc-button-row-padding`, `--lc-button-row-min-height` 44 px), `accessKey` and `ariaKeyShortcuts`, `--lc-button-outline-bg`.
- **`lc-badge` `icon`** and **`--lc-badge-gap`**: icon 1em, 0.4em from the label (md 14 / 5.6 px); with `wrap`, the icon stays on the first line and the label's lines start 5.6 px after it.
- **Tokens** `--color-primary-wash` and `--color-brand-tile-subtle`; `--gradient-brand-tile` and `--shadow-brand-glow` now derive from `--color-primary-*`, so a customer theme recolours tiles and the outline ground. Same colours as before in both themes; text on the wash 17.12:1 light, 15.71:1 dark.

### Changed

- **`lc-header`**: `--lc-header-*` set on any ancestor (`:root`, the app shell) now win over the defaults; the bar paints `background` (a gradient works). Its sticky layer is `--lc-header-z` (900, was 1000): an open `lc-modal` now covers it.
- **`lc-modal`**: Escape is marked handled (`defaultPrevented`), also with `closeOnEscape` false; Enter and Space on the × no longer reach page listeners.
- **`lc-stat-trend`** without a label and an icon renders no empty header (and its 4 px gap).
- **`lc-card`**: a titled card with neither body nor footer draws no rule and no space under its head.
- **`lc-tabs`**: a horizontal tab list that does not fit scrolls on its own instead of widening the page (WCAG 1.4.10; at 360 px the badge tabs were 557 px wide in 328 px), keeps the selected tab in view, and draws the focus ring inside the tab.

### Fixed

- **`lc-tabs` in forced colours** (Windows high contrast): only the selected tab draws its 2 px line (CanvasText), in both modes and orientations. Before, every tab's transparent line was forced to the text colour, so all tabs looked selected and the selection showed only as a heavier weight.
- **`lc-tabs` vertical**: the selected tab now draws its 2 px line on the right (`--color-primary-500`: 4.37:1 light, 9.95:1 dark against the surface), as horizontal tabs draw their underline. Before, a later rule made every vertical tab's line transparent, so the selection showed only as an ink 1.21:1 apart from the other tabs and a heavier weight.

### Known

- `lc-list` `multiColumn`: a group that continues in the next column does not repeat its heading, and the rows at the foot of a column draw a divider.
- `lc-tabs` at 360 px: no cue on the list edge that more tabs follow. A vertical list keeps its 200 px minimum width, so the panel beside it is narrow on a phone.
- `lc-sidenav` rail: a long badge value („56/60“) covers the icon; a busy item is named by its label and „Wird geladen“, and the `title` repeats the label as the description.

### Compatibility

- No API breaks: every input, field, slot, hook and output is optional and renders as before when unset. `ModalPlacement` and `NavigationItem` only widen; `route` stays required (pass `''` for an action item). Visible differences only where described above (header layering under a modal, body-less titled cards, label-less stat-trends, horizontal tabs that overflow, the selected vertical tab's line).

## [3.43.0] - 2026-11-17

Lazy tree rows and gaps and dashes in the line chart for a page of costs, and more: a one-line `lc-textarea`, an `alertdialog` role and colour hooks on `lc-alert`, grouped `lc-menu` items, a string value in `lc-number-input`, an icon size hook and light and dark theme scopes. No API breaks.

### Added

- **`lc-table` `hasChildrenKey`**: a tree row whose field is truthy shows the chevron (`aria-expanded="false"`) before its children are loaded. The first open emits `rowToggle` once, and the row stays one row high until the page adds the children (then indented, no second event). The table shows no loading state.
- **`LineChartSeries.data` takes `null`**: no value, so the line breaks, a lone value is a dot, and the scale and the summary skip it („8 points, 4 with no value, 38 to 52“). **`LineChartSeries.dashed`**: 6/4 px at the default stroke, in the series colour, also in the legend.
- **`lc-textarea` one-line mode**: `rows` 1, or `minRows` 1 with `autoResize`, is one line plus padding (xs 36, sm 43, md 50, lg 57 px), grows to `maxRows`, then scrolls. The host ends at the field, so a send button aligned at the end lines up with the field, also as it grows.
- **`lc-alert` `role`** (`AlertRole`): `alertdialog` for a blocking question, named by the title, focused when shown, focus back to the opener when hidden. **Hooks** `--lc-alert-bg`, `-border`, `-fg`, `-icon`, on the alert or any ancestor.
- **`--color-accent-yellow`**: light `#867200` (4.75:1 on white), dark `#e8c547`; tint 16 %.
- **`MenuItem.children`** (sections with a heading, `role="group"`) and **`indentChildren`**. Heading contrast 7.55:1 light / 9.25:1 dark.
- **`lc-number-input` `valueType="string"`** and `stringValueChange`: `"1.50"` stays `"1.50"`, a 20-digit id is not rounded; steppers and clamps work in decimal. **`--lc-number-input-value-width`** (on the element or any ancestor) widens the value box for a longer value (default xs 3, sm 3.5, md 4, lg 4.5 rem): `calc(20ch + 0.5rem)` shows all 20 digits of an id, `calc(7ch + 0.5rem)` fits „1250,00“.
- **`--lc-icon-size`**: e.g. 18 px on an `lc-icon`; not inherited.
- **Theme scopes** `.lc-theme-light` / `.lc-theme-dark` and the mixin `light-theme-tokens`: a light panel inside a dark page keeps its colours (items 17.73:1).

### Changed

- **`lc-textarea`** renders its footer only with a helper text, a counter or a visible error: a textarea without them is 8 px shorter (md host 141 → 133 px). Auto-resize counts the border, and a field at `maxRows` scrolls instead of clipping.
- Tree chevrons take taps on 32 × 44 px (32 × 36 at `sm`); line-chart legend swatches show in forced colours.

### Compatibility

- No API breaks: new inputs, fields and outputs are optional; `LineChartSeries.data` only widens (`NaN` and `undefined` still draw as 0). An `lc-textarea` with `rows` 1 (or `minRows` 1 and `autoResize`) is now one line high (was 6 rem at md).

### Known

- A multi-line `lc-textarea` keeps a 6 px line gap below the field (as before).
- In the *Gaps And Forecast* stories two solid series differ by hue only (the default chart palette).

## [3.42.0] - 2026-11-17

Option-group headers in `lc-select`, a read-only `lc-checkbox`, contrast fixes for the checkbox, radio and chip, and additions for dense apps (`LC_ICON_BASE_PATH`, `ICON_MINUS`, ARIA state on `lc-button`, `invalid` on the text fields, `lc-spinner` `xs`, badge hooks). No API breaks.

### Added

- **`lc-select` option-group headers**: one `role="group"` per group, named by its header (12 px uppercase, 5.84:1 light / 6.71:1 dark), a divider between groups, and a group is hidden while a search has no hit in it. Arrow keys skip headers, and the highlighted option scrolls into view (also in flat lists). Flat panels render the same DOM as before.
- **`lc-checkbox` and `lc-checkbox-group` `readonly`**: full contrast (check 16.98:1 light / 16.6:1 dark), focusable, `aria-readonly`; click and Space change nothing.
- **`LC_ICON_BASE_PATH`** (`@lifecorner/angular-ui-kit/icon`): where `lc-icon` fetches its files, default `/tabler-icons`; a trailing `/` is ignored and relative values follow `<base href>`.
- **`ICON_MINUS`, `ICON_MINUS_SOLID`**: 158 inline glyphs now.
- **`lc-button` `ariaPressed`, `ariaExpanded`, `ariaHasPopup`, `ariaControls`**, set on the inner `<button>`.
- **`invalid`** on `lc-input`, `lc-email-input`, `lc-password-input`, `lc-number-input`, `lc-combobox` and `lc-verification-code-input`: error border and `aria-invalid`, no message of its own.
- **`lc-spinner` `size="xs"`**: 16 px, inline, no padding.

### Changed

- **Disabled checked or indeterminate `lc-checkbox`** keeps its fill: check 3.63:1 light / 4.84:1 dark (was 1.02:1).
- **Checkbox box border** is `--color-field-border`: 4.83:1 light / 7.31:1 dark on the page (was 2.54:1 light). The error border is `--color-error-600` in dark (was 1.71–2.24:1), and `lc-radio` uses the same error colour.
- **Help and error text** of checkbox and radio start under the label text; a standalone `lg` checkbox row is 44 px.
- **`lc-chip`:** the hover fill keeps `--lc-chip-bg` (was 1.05–1.11:1 with a custom ink in `lc-hero`), and clickable sm and md chips are 14 px, not the parent's font size.
- **`--lc-badge-bg`, `-fg`, `-border`** win from the host, an ancestor or `:root`.
- **`lc-number-input`, `lc-gallery`, `lc-document-viewer` and `lc-kanban-board`** draw `minus` inline (stroke 1.5, no request).
- The `lc-spinner` arc is visible in forced colours.

### Fixed

- In forced colours (Windows contrast themes) the `lc-checkbox` check and the `lc-radio` dot are `CanvasText` (21:1 on the box), `GrayText` when disabled (7.4:1 checkbox, 3.4:1 radio after the disabled dimming), read-only included. Before, a checked or indeterminate checkbox read as unchecked on a light contrast theme, and a checked radio on every contrast theme (since 3.x).

### Compatibility

- No API breaks: new inputs are optional, and `CheckboxGroupContext.groupReadonly` is optional.
- `minus` is now an inline name: under `unregistered: 'placeholder'`, register `ICON_MINUS` (it was fetched before).
- CSS that read `--lc-badge-bg` from a badge to reuse its variant fill now gets it only when it is set.
- The checkbox's `click` listener adds `click:` to its `jsaction` under event replay.
- Defaults otherwise render as in 3.41: 863 of 1032 screenshots identical, the rest are the changes above.

## [3.41.0] - 2026-11-13

`lc-checkbox-group`, the group that `lc-checkbox` was missing for a multiple choice such as the roles of a user, and a corrected chip story. No API breaks.

### Added

- **`lc-checkbox-group`** (`@lifecorner/angular-ui-kit/checkbox`): a native `<fieldset>` named by its `<legend>` (`legend`, `legendHidden`), `helpText` below the legend and one `error` below the checkboxes: shown and announced once (`role="alert"`), linked by `aria-describedby`; every checkbox is `aria-invalid` with the error border and no message of its own. `required` puts `*` after the legend and adds `requiredAriaLabel` (default `required`) to the group's name, e.g. „Rollen Pflichtfeld“; the checkboxes stay optional, so validate the value (`Validators.required`) and set `error`. `disabled` disables the fieldset and every checkbox, `orientation` is `vertical` or `horizontal` (wraps), and `size` applies to every checkbox (a `size` bound on a checkbox wins). In a group, `lg` rows are 44 px touch targets, 8 px apart. `[(value)]` or a form control on the group holds the `value`s of the checked checkboxes as `string[]`, in the order of the checkboxes; written values that match no checkbox are kept. Same spacing and type as `lc-radio-group`. Legend 17.74:1 (light) / 17.29:1 (dark), help 7.56 / 12.17, error and `*` 12.59 / 9.48; no overflow at 320 px.
- **`lc-checkbox` `value`**: the value a checkbox adds to its group's value while checked; no effect without a group.

### Changed

- **`lc-checkbox` in an `lc-checkbox-group`** takes the group's size, disabled and invalid state. Outside a group nothing changes: same DOM, 96 of 96 checkbox and chip screenshots identical.
- **Docs, chip story „Hooks on an Ancestor“**: an opaque pair (`--color-surface` fill, `--color-on-info-subtle` ink, `--color-info-default` border) gives chip text 10.16:1 (light) and 10.64:1 (dark), off a hero band and on it (before: 4.01:1 in dark). Theme tokens set in an ancestor hook resolve in the page theme, also inside `lc-hero`: pick an opaque fill. The component is unchanged.

### Known

- A disabled, checked `lc-checkbox` looks like an unchecked one in the light theme (white check on a 1.02:1 fill), so a disabled group hides what is selected (queued, pre-existing).
- `lc-checkbox` box borders are 2.54:1 at rest (light) and the error border 2.24:1 on the dark page, under the 3:1 of WCAG 1.4.11 (queued, pre-existing; `lc-radio` uses `--color-field-border`).
- `lc-chip` `quiet` and clickable in `lc-hero`: the hover fill follows the hero glass, not `--lc-chip-bg`, so a custom ink can drop to 1.05:1 on hover (queued, pre-existing).

### Compatibility

- No API breaks: one new component, one new optional input. Peer range and dependencies unchanged.

## [3.40.0] - 2026-11-12

The pieces of a website's vision band: `lc-area-map` (status groups with lines into one layer bar), a laptop for `lc-device-frame`, wrapping chips with an on-band palette in `lc-hero`, and four area icons. No API breaks; chips inside `lc-hero` look different (see Changed).

### Added

- **`lc-area-map`** (`@lifecorner/angular-ui-kit/area-map`): status groups (badge plus wrapping, centred chips), straight lines from the upper groups' chips into one layer bar (`[area-map-figure]`, `layerTitle`, `layerText`, free content), quieter groups under a divider. CSS anchor positioning only: no JS, no inline `style`, all in prerendered HTML. Lines are `aria-hidden`; the map is one named `<ul role="list">` (`ariaLabel`, default „Areas and their status“). Several maps per page work (`anchor-scope`). German reference at 360 px: 320 × 581 px; the lines meet chip centre and layer edge within 0.01 px at 320 to 1280 px. On the nine hero bands the layer is a dark glass with white text at 6.91:1 or more; on a light hero a white glass at 13.63:1. `lines="false"`, browsers without anchor positioning and forced colours hide the lines and keep the layout. Hooks `--lc-area-map-line-color`, `-layer-bg`, `-layer-border`, `-divider-color`.
- **`lc-device-frame` `device="laptop"`**: a lid with bezel over a wider base, `sm`/`md`/`lg` = 320/480/640 px, never wider than the container (`md` in a 328 px column: screen 280 × 175). Rims 4.83:1 (light) and 7.31:1 (dark) or more; forced colours draw `CanvasText`. Hooks `--lc-device-frame-base-color`, `-overhang`, `-base-height`; `notch` stays phone only.
- **`lc-chip` `wrap`** (WCAG 1.4.10): a long label wraps onto centred lines. One-line chips keep 24/32/40 px; no chip overflows at 320 px and 200 % text.
- **`lc-chip` `variant="emphasis"` and `"quiet"`**: emphasis is a solid fill with white ink; quiet is transparent with a thin border.
- **Icons** `ICON_SHOPPING_BAG`, `ICON_TARGET`, `ICON_HEART`, `ICON_GIFT`, `ICON_HEART_SOLID`, `ICON_GIFT_SOLID` (156 glyphs). Apps with `unregistered: 'placeholder'` now get the four outline glyphs.

### Changed

- **Chips in `lc-hero`** take an on-band palette in both themes: emphasis the band's dark stop (text 8.10:1 or more), status variants the light palette (4.85:1 or more), quiet white ink (4.86:1 or more). Before, they measured 1.78 to 10.29:1 in the dark theme.
- **`--lc-chip-bg/-fg/-border` set on an ancestor** now apply, as the chip's style comment always promised (before, the variant class won).

### Known

- The *Hooks On An Ancestor* chip story shows values that reach only 4.01 to 4.85:1 in the dark theme over a band; the component is fine, pick your own pair by measuring it in both themes (queued).
- `lc-hero` with `lc-area-map` and root text zoom of 200 % at 1024 px and more: the media column (`--lc-hero-media-width: 34rem`) can exceed the viewport. Page zoom holds (hero, pre-existing).

### Compatibility

- No API breaks; peer range unchanged. Chips outside a hero, phone frames and all other stories render as in 3.39 (330 screenshots identical).

## [3.39.0] - 2026-11-11

Two new components for website screenshots, `lc-device-frame` and `lc-picture`, a `clearable` switch for `lc-select` and an `ariaLabel` for `ListItem`, and two fixes in `lc-description-list` (double spaces in the total row, values breaking inside a number in narrow columns). No API breaks; the exact `textContent` of description lists changes (see Compatibility).

### Added

- **`lc-device-frame`** (`@lifecorner/angular-ui-kit/device-frame`): a phone bezel around any projected media. `size` `sm`/`md`/`lg` = 200/248/320 px (never wider than the container; bezel 6/8/10, radius 24/32/42), `notch` (a decorative camera pill in a deeper top bezel, never over the media), `device` (`'phone'`). Black glass in both themes inside a 1 px `--color-field-border` rim (3:1 or more on every page and surface: light 4.39–4.83, dark 5.56–7.31); forced colours draw a `CanvasText` border. The media keeps its ratio (a 360 × 780 image: screen 232 × 502.67 at `md`); markup and size are in prerendered HTML. Hooks `--lc-device-frame-width`, `-bezel` (a bare `0` works), `-radius`, `-bezel-color`, `-rim-color`, `-notch-color`, `-shadow`, `-screen-bg`. No role, no Tab stop.
- **`lc-picture`** (`@lifecorner/angular-ui-kit/picture`): a native `<picture>` with `sources` (`{ srcset, type?, sizes?, media?, theme? }`) before the `<img>`, required `src`, `alt` (`''` = decorative), `width`, `height`; `loading` (`lazy`), `decoding` (`async`), `fetchpriority`, `srcset`, `sizes`. `darkSrc`, `darkSrcset` or a `theme: 'dark'` source render a second picture that the root theme shows (as `lc-logo`): no flash in prerendered HTML, and with `lazy` only the visible one is fetched. The box is reserved before load (248 × 537.33 in a 248 px column, loaded or failed). Hooks `--lc-picture-radius`, `--lc-picture-min-width`.
- **`lc-select` `clearable`**: `false` renders no clear button for selects that always have a value: one Tab stop fewer, and the text gets the room (280 px `lg` field: „Mit enthaltenen Services“ whole instead of „Mit enthaltenen Se…“; 192 px `sm`: „Sortierung: Kosten“ no longer under the ×). Default `true` renders as 3.38.
- **`ListItem.ariaLabel`**: the accessible name of an `href` row's link, a `clickable` row, or a row action's row button, for jump marks („Zu Lücken, 3 offen“). The row's text parts then get word breaks, so a name holding the visible text passes axe `label-content-name-mismatch`. Ignored on plain rows (dev warning).

### Fixed

- **`lc-description-list` spaces** (3.37/3.38): one space per break in `textContent` and names: „Summe, Gesamtkosten Ist 522.530,00 €“ (was two spaces after the comma and three before the amount); compare it without normalising.
- **`lc-description-list` narrow columns**: in `rows`, a value that can't keep 6em beside its term moves onto its own line, right-aligned; „214.300,00 €“ no longer breaks inside the number in a 156 px card. Long terms hyphenate (12+ letters). Rows that fit are unchanged (1280 px identical).
- **`lc-select` xs/sm/md**: a long value ends 4 px before the × (it ran under it).
- **`lc-list` row with an action**: its row button is named by the parts joined by commas, without the action („Ist-Werte, Heute, 06:00, Geladen“).
- **`lc-table` page size**: no clear button in the DOM any more (`clearable="false"`).

### Compatibility

- No API breaks; peer range unchanged. Exact `textContent` of description lists changes (single spaces). `rows` lists in narrow parents wrap values (min-content is the larger part, not the sum). `--lc-select-clear-display: none` now keeps the ×'s room at xs/sm/md too (22 px less text); use `clearable="false"`. An existing `ariaLabel` key in `ListItem` data now names the row.

## [3.38.0] - 2026-11-10

The two accessibility limits listed as Known in 3.37.0 are closed: a clickable `lc-card` with a `title` can be named by its visible text (WCAG 2.5.3), and the text of `lc-hero` reaches 4.5:1 on every default band (monatsstand page, WCAG 1.4.3). No API breaks. Two hero bands, success and warning, look visibly darker.

### Fixed

- **`lc-card` with a `title`: word breaks** (3.37 Known, WCAG 2.5.3): the text reads „Regeln 3 aus Vorlage übernommen 1 im Modul gepflegt 2“ (was „Regeln3aus Vorlage …“) in `textContent`, accessible names and copied text; one space separates title, badge, subtitle, header action, `[card-header]`, body and footer. A clickable card with a `title` whose `ariaLabel` is its visible text passes axe `label-content-name-mismatch` (Chromium, 360 and 1280 px, light and dark). Nothing visible changes (140 card shots identical); toggle and link names are as before.
- **`lc-hero` text contrast** (3.37 Known, WCAG 1.4.3): label, title and body are white at full strength on every default band (were 80 % and 85 %), and five bands are darker at their light end: primary `#1f8092` (was primary-500), secondary `secondary-600` (was 500), accent-orange `#b06024`; success (`#46543b → #697957`) and warning (`#68481d → warning-dark`) at both ends, so these two look visibly darker. Minimum over each band: primary 4.60, secondary 4.61, success 4.69, warning 4.63, orange 4.62, purple 4.58:1 (body before 3.63, 2.69, 2.38, 2.01, 2.60, 3.82; title on success and warning 2.72 and 2.25). Neutral, info and violet bands and the `light` variant (4.68:1 or more) are unchanged. White content on a band gains too: the `inverse` pill stands out at 4.58:1 or more (was 2.25), `inverse-outline` text reaches 9.3:1 or more, the title's focus ring 4.58 (was 4.23). Sizes and positions are unchanged.

### Compatibility

- No API breaks. Defaults render as 3.37.0 apart from the fixes: one-space text nodes in `lc-card`'s DOM (no visual change), the colours of five hero bands and full-strength label and body text on default bands.

## [3.37.0] - 2026-11-10

Toolbars, tiles and stages without workarounds: a 44 px clear target and focus that stays on the select, a size for table actions, word breaks in description lists, badges at full contrast on the hero and a hero that fills its row, plus the three open items of 3.36 (list row actions, chart palette, dense state strips). No API breaks.

### Added

- **`TableAction.size`**: `ButtonSize`, default `xs`. `lg` is 48.5 px high with a label and 45.6 px icon-only (a 44 px target), `sm` 38 / 30 px; the icon stays 20 px. Pass the size per breakpoint yourself.
- **`lc-hero` `fill`**: in a grid or flex row that stretches its items the band ends at the row's bottom edge (0 px difference over every size, colour and variant at 360, 1024 and 1280 px); content stays at the top, `[hero-footer]` at the bottom. Without it the hero is as tall as its content.

### Fixed

- **`lc-select` `size="lg"` clear button**: takes taps on 44 × 44 px; the area ends at the chevron's left edge, so the chevron still opens the list. The × sits 8 px further from the chevron and the text ends 76 px before the field's edge. The 24 px button, its ring and axe `target-size` are as before; xs, sm, md and a select without a value are unchanged.
- **`lc-select` focus after a tap**: a tap or click on an option of a single select returns the focus to the trigger (it fell to `<body>`), and so does `Escape` when the focus is on `<body>`. Keyboard choice, the search field, a backdrop click and multi-select behave as before; `selectionChange` still comes before `closed`.
- **`lc-description-list` word breaks** (WCAG 2.5.3): the text reads „aus Vorlage übernommen 1 im Modul gepflegt 2“ (was „…übernommen1im Modul gepflegt2“) in `textContent`, accessible names and copied text, also with badges, suffixes, links, times and totals. A clickable card without a `title` whose `ariaLabel` is its visible text passes axe `label-content-name-mismatch` (a card with a `title` does not yet, see Known). Nothing visible changes.
- **`lc-hero` default slot** (WCAG 1.4.3): the body softens its text through its colour (85 % white; 75 % neutral-800 in `light`) instead of `opacity: .85`, so badges, buttons and links in it keep full opacity, and `lc-badge` in a hero takes the light palette in both themes. Every badge variant reaches 4.85:1 or more on all nine bands (success 4.85, warning 5.52; before 3.83–4.67 in light, down to 1.00 in dark). The body text looks as before.
- **`lc-list` `clickable` row with an `action`** (3.36 Known, WCAG 4.1.2): the action is no longer inside the row's `role="button"`; the row holds a native button, named by the row, beside the action. axe `nested-interactive` passes; one Tab stop for the row, then the action; names, keys and look unchanged.
- **`lc-state-strip` with 13 or more runs** (3.36 Known, WCAG 2.5.8): the pointer uses the whole strip: pointing at it or sliding a pressed finger along it shows that run, releasing focuses it; vertical scroll and zoom stay. axe `target-size` no longer reports the 90 narrow cells of the 30 / 60 run strips.
- **`lc-list` labels** hyphenate long German compounds in the page's `lang` instead of breaking inside a word at 360 px.

### Changed

- **Chart palette** (3.36 Known, WCAG 1.4.11): entries 3 and 4 are now `--color-text-success` and `--color-text-warning` (light 5.29 and 6.02:1, dark 8.40 and 7.65:1 on page and surface; were 2.47–2.72 and 2.05–2.26:1 in light). The third and fourth default series of the chart family change colour; series with their own colour don't.

### Compatibility

- No API breaks: an optional field and an optional input. Defaults render as 3.36.0, apart from the fixes: spaces in the description list's DOM (no visual change), the native button of a clickable list row with an action, the state strip's pointer layer, the hero body's text colour instead of opacity (same look), the lg select clear position with a value, and the two palette entries. A table action's `<lc-button>` no longer carries a static `size="xs"` attribute.

### Known

- **`lc-card` with a `title`** runs the title and the body together in its text („Kostenstellenaus Vorlage …“), so a clickable card with a `title` and an `ariaLabel` equal to its visible text still fails axe `label-content-name-mismatch` (2.5.3). Measured in Chromium. Use a card without a `title` for now; queued for the next release.
- **`lc-hero` body text** on the `primary`, `purple`, `secondary`, `orange`, `success` and `warning` bands is below 4.5:1 (2.01–3.81:1; the title on `success` and `warning` is 2.72 and 2.26:1, below 3:1). Not new in 3.37; queued for the next release.
- WebKit is not automated here: the focus return of the select and the *Focus return (3.34)* stories are checked in Chromium only.

## [3.36.0] - 2026-11-07

Data pages without workarounds: a state strip for load runs, badges and a sum row in fact lists, chevrons on list rows, the snapshot state in the header, a quieter action and a focusable title on the hero stage, a distribution band, a table footer row with row-specific action names, and cards that close. No API breaks.

### Added

- **`lc-state-strip`** (new entry `@lifecorner/angular-ui-kit/state-strip`): the states of the last runs, one segment per run, oldest first (`segments: { state: 'success' | 'warning' | 'error' | 'neutral'; label }[]`). The state is a shape (upper block, lower block, centred block, flat dash) in the state inks, so it reads without hue and in forced colours; every ink keeps 3:1 on every page and surface (light ≥ 4.39, dark ≥ 5.56). An APG grid with one Tab stop: arrows, Home and End move between the runs, each named „label, state“; the strip is named `ariaLabel` plus the counts („Letzte 10 Ladeläufe, 9 geladen, 1 fehlgeschlagen“, words from `stateLabels`, English defaults). Ten runs are 240 × 32 px; 30 or 60 runs share a 328 px column without overflow; without segments nothing renders. Prerendered. Hooks `--lc-state-strip-height` (2rem), `--lc-state-strip-segment-max-width` (1.5rem).
- **`lc-description-list` `badge`, `badgeVariant`**: an item's value as an `lc-badge` (rounded, `sm`; `xs` in `size="sm"` lists), still one `dt`/`dd` pair. A value equal to the badge (or empty) is not shown; another value stays as text before it. Badge rows are 38.5 px (md).
- **`lc-description-list` `total`, `totalAriaLabel`**: the sum item, with a 1 px rule above and a 3 px double rule below (`--color-field-border`, 4.39:1 light, 5.56:1 dark), semibold, tabular figures; `totalAriaLabel="Summe"` is read before its term.
- **`lc-list` `showChevron`**: a decorative `chevron-right` (20 px) ends every `clickable` or `href` row; row height, target, focus ring, badge and `actionClick` unchanged.
- **`lc-header` `contextBadge`**: `{ label, variant? }` as an `lc-badge` inside the context button after the name; its word ends the button's name („Monatsstand wählen, Monatsstand Oktober 2026 · Fassung 1, Freigegeben“). The button stays 49.61 px high and may grow to 340 px; a long name ends with „…“.
- **`lc-hero` `headingLevel`**: the title as `h1`–`h6`, the same look at every level, size and breakpoint (measured on all nine bands). Use 2 under an `lc-page-header`.
- **`lc-hero` `focusTitle()`**: focuses the title (`tabindex="-1"`) after an action replaced the stage; with a `label` it is read „label title“. Two-tone ring (white over `#111827`, ≥ 4.23:1 on every band).
- **`lc-stacked-bar-chart` `variant="band"`**: one horizontal bar edge to edge (0 px gaps at 360 and 928 px), `height` thick, scaled 0 … sum, parts split by a 2 px surface gap (`--lc-stacked-bar-chart-band-gap`, `-gap-color`); exact in prerendered HTML. One category only.
- **`lc-table` `footerRow`**: one `<tfoot>` row below all data rows, with the columns, formatters and `lcTableCell` templates (`footer: true`); never sorted, filtered, paged, selected or counted; first cell is the row header; ledger rules as the list total.
- **`TableAction.ariaLabel`**: a string or `(row, rowIndex) => string`, so each row's button names its object („Herkunft von Demo Netz“) while the visible label stays.
- **`lc-card` `collapsible`, `[(expanded)]`**: the head becomes one toggle (a button in the heading, `aria-expanded`, `aria-controls`, at least 44 px, the whole head clickable); body and footer close; `[card-header-action]` stays its own control; a chevron shows the state. Open by default; `[expanded]="false"` is closed in prerendered HTML too.
- **`lc-button` / `a[lcButton]` `variant="inverse-outline"`**: the quieter action beside `inverse` on the hero bands: text ≥ 4.66:1, border and ring ≥ 3.56:1 on all nine bands; same heights (48.5 / 42 / 35.5 px).
- **`lc-combobox` `announceError`**: `false` drops `role="alert"` (error stays visible and in `aria-describedby`), for a focus moved to the field after a 422 under an error summary.

### Changed

- **`inverse` focus ring**: a 2 px `#111827` band inside the white ring; the white ring alone was 2.01:1 on the warning band (now ≥ 3.56). At rest unchanged.
- **`lc-header` `hamburgerClick`** emits the hamburger's `<button>`, e.g. `(hamburgerClick)="trigger = $event"` with `lc-sidenav [returnFocusTo]="trigger"`.

### Compatibility

- No API breaks: optional inputs, a method, a variant and a model; defaults render as 3.35.0 (DOM identical apart from Angular comment anchors). `hamburgerClick` changes from `output<void>` to `output<HTMLElement>`: template handlers with or without `$event` compile unchanged under strictTemplates; only TypeScript code that types the subscriber's parameter as `void` needs updating.

### Known

- **`lc-state-strip` with 30 or more runs:** cells are 10.92 px (30 runs) or 5.45 px (60 runs) wide, below the 24 px pointer target of WCAG 2.5.8; hover and click show the run's caption. Keyboard and screen reader access is unaffected (one Tab stop, arrows). Up to 10 runs (24 × 32 px) pass. Planned: document it in the `segments` JSDoc and decide on a different pointer path for dense strips.
- **`lc-list` with `clickable` and a built-in `action`:** the action button sits inside the `role="button"` row (axe `nested-interactive`, WCAG 4.1.2); unchanged since 3.3, now visible in the *Chevron Rows* story. Planned fix.
- **Chart palette:** `--color-success-default` (2.47–2.72:1) and `--color-warning-default` (2.05–2.26:1) are below 3:1 as chart parts on light pages in 13 charts. Planned fix; the parts of the new `band` variant are asserted at ≥ 3:1 in `theme-contrast.spec.ts`.

## [3.35.0] - 2026-11-06

Forms can put the focus into a textarea or combobox, the drawer and the sidenav drawer give the focus back to their trigger, and an alert with a button stays readable at 360 px („Freigeben“). No API breaks.

### Added

- **`lc-textarea` / `lc-combobox` `focus(options?)`**: focuses the native `<textarea>` / `<input>`, e.g. the first field when a form opens or the field with the error after a 422 (WCAG 2.4.3). Call it after the render: `afterNextRender(() => this.note().focus(), { injector })` with `note = viewChild.required(TextareaComponent)`; in an `lc-modal` that runs after the dialog's own first focus. `options` as for `HTMLElement.focus()`. The combobox opens its list as a user's focus does: with `[openOnFocus]="false"` it stays closed (`aria-expanded="false"`). Disabled fields take no focus; a read-only textarea does. Measured at 360 px (bottom sheet) and 1280 px, light and dark: the focus is in the field, with the 2 px ring (4.18:1 light, 7.58:1 dark on the sheet). Stories *Focus on Open (3.35)* (Textarea, Combobox ×2). Your `lc-textarea textarea` / `lc-combobox input` query can go.
- **`lc-drawer` / `lc-sidenav` `returnFocusTo`**: as on `lc-modal` (3.34). Pass the trigger; after ×, Escape, the backdrop, `open`/`isOpen` false, a phone item or brand tap (sidenav) or destroying it while open, the focus is on it again (drawer: after its 250 ms slide-out). Sidenav: drawer mode only. Measured with a click that doesn't focus (WebKit): 15 of 15 closes land on the trigger (before: `body`). Default `null`: unchanged. Stories *Focus return (3.35)*. `lc-gallery` needs none: its lightbox returns the focus to the tapped thumbnail, also in WebKit.

### Changed

- **Combobox focus ring**: the field shows the 2 px `--color-primary-500` ring of select, datepicker and textarea (4.37:1 light, 9.95:1 dark on the page), also after `focus()` from code; the 20 % halo (1.28:1 / 1.50:1) is gone. Forced colours: `Highlight`.

### Fixed

- **Alert with a button at phone width**: from 16rem to 30rem inside the border (alerts of 258–481 px at 100 % text, 514–961 px at 200 %) a button in `slot="action"` takes its own row below the text, lined up with it, at its natural width. At 360 px the message beside the × is 226 px wide (258 px without ×); it was about 70 px, one word per line. Wider alerts, text links, `actionsLayout="stacked"` and the narrow layout below 16rem are unchanged; CSS only, also before JavaScript. Story *Inline Action, Narrow (3.35)*.
- **Toast outlet docs**: a top stack shows its assertive region (error, warning) above its polite one, each oldest first; the docs said "oldest at the top". No behaviour change.

### Compatibility

- No API breaks: two optional methods and two optional inputs; defaults render and behave as in 3.34.0, the DOM and the prerendered HTML are unchanged. Visible changes: the combobox ring, and inline button actions in alerts of 258–481 px.

### Known

- `lc-bottom-nav` `moreBadge`: „99+“ on the last of five entries at 360 px starts 3.2 px (docked) / 3.4 px (floating) left of the pill centre and covers two of the More glyph's three dots; the label and the badge text name the entry.
- The collapsed sidenav rail keeps `title` on its links: Chrome takes the name from it (no duplicate description), and without it the links would have no name.
- `lc-header`'s hamburger has no element to pass to `returnFocusTo` yet; `lc-combobox` has no `announceError`. WebKit itself is still not automated.

## [3.34.0] - 2026-11-06

The focus goes back to the trigger after a dialog, the header's context button and a list row can be focused from outside, and the alert's × is a 44 px target that can also be seen in dark. No API breaks.

### Added

- **`lc-modal` / `lc-confirm-dialog` `returnFocusTo`**: pass the trigger, e.g. `$event.currentTarget` of an `lc-button` click (the `<lc-button>` host hands the focus to its `<button>`). After ×, Escape, the backdrop, `open` false, `closeModal()`, confirm, „Abbrechen“ or destroying an open dialog, the focus is on it again after the render that removes the dialog. Before, a WebKit tap (Safari, every iOS browser) didn't focus the button, so the focus fell to `body` (WCAG 2.4.3). Measured with a click that doesn't focus (the WebKit case) at 360 px (bottom sheet) and 1280 px, light and dark: 40 of 40 closes land on the trigger (before: `body`). `ConfirmOptions.returnFocusTo` does the same for `ConfirmService`. An element that is no longer in the document or can't take focus is ignored, and the element focused at open keeps it. Default `null`: unchanged. Stories *Focus return (3.34)* (Modal, ConfirmDialog). Your remember-and-refocus on `modalClosed` / `cancelled` can go.
- **`lc-header` `focusContext()`**: call it right after a choice in the sheet „Monatsstand wählen“, or when that sheet closes. After the next render the focus is on the context button, and its name already holds the new `contextName` („Monatsstand wählen, Monatsstand August 2026 · Fassung 2“). Measured at 360, 641 and 1280 px with `contextPlacement` `below` and `inline`. It does nothing while the button isn't shown (no `contextName`, or up to 640 px with `inline`). Story *Focus Context (3.34)*. Your `aria-label` lookup can go.
- **`lc-list` `focusItem(id, part = 'row')`** and the type `ListItemPart`: `'action'` focuses the row's „Details“ button, `'row'` the row's button (`clickable`) or link (`href`), after the next render. It works with every `size`, dividers, badges and `selected`. Keyboard focus shows the kit's ring: action outline, row inset 2 px (`#208497` light, `#84c7d4` dark). An unknown `id`, a plain or disabled row, a row without an action, or your own `lcListItem` controls: nothing happens. Story *Focus Item (3.34)*. Your `aria-label` lookup can go.

### Fixed

- **Alert ×: a 44 × 44 px target**: the × of a `dismissible` alert (and of `lc-error-display`) takes taps on 44 × 44 px at 100 % and 200 % text. It was 28 × 28 px. The box (28 × 28 px; 36 × 36 px at 200 %), hover fill, focus ring and the alert's height are unchanged. The area touches the action or link beside the × without covering it. In a compact alert narrower than 16rem it reaches 3 px past the border. Story *Close Target (3.34)*.
- **Alert ×: visible in dark** (open since 3.13.1's *Known*): the × glyph had no colour of its own, so it was the browser's button black, 1.15:1 (error), 1.26:1 (info) and 1.39:1 (warning) on the dark tints, and 1.26–2.04:1 on hover (WCAG 1.4.11 needs 3:1). It now takes the alert's text colour (`--color-text-primary`). In all four variants, light: 13.66–16.00:1 at rest, 9.59–13.94:1 on hover (the glyph goes from #000 to #111827); dark: 13.90–16.70:1 at rest, 9.45–15.32:1 on hover. Of 150 alert, error-display and density shots in both themes, the 84 without a × are pixel-identical to 3.33.1, and the 66 with a × differ only in the glyph colour. Forced colours are unchanged (`ButtonText`).

### Compatibility

- No API breaks: the input, the option and both methods are optional, and the defaults render and behave as in 3.33.1. The DOM and the prerendered HTML are unchanged. `.lc-alert__close` is now `position: relative` with a transparent `::before`, and `color: inherit`.

### Known

- `lc-drawer`, `lc-sidenav` and `lc-gallery` restore the focus as before (no `returnFocusTo`): in WebKit their close still leaves `body` focused.
- WebKit itself was not automated for this release. The Chromium measurements use a click that doesn't focus the trigger, as WebKit does.
- With an inline action beside the ×, an `lc-alert` at 360 px leaves the message about 70 px (one word per line); this is the 3.2 layout, unchanged.

## [3.33.1] - 2026-11-06

Toasts in an `lc-toast-outlet` stack no longer touch. No API breaks.

### Fixed

- **Toast outlet: toasts in a stack are 8 px apart**: 8 px (`--spacing-2`) between the toasts of a stack, within a live region and across the assertive and polite regions, in top and bottom stacks and in either bottom-stack order (they were 0 px apart). At 360 px: 16–94, 102–180, 188–266 px. The first toast stays 16 px from the stack's edge, an empty region and the last toast add no space, and a single toast renders exactly as before. At 200 % text the gap is 16 px, so a full stack of 5 scrolls 64 px further (at 360 × 640: 888 instead of 824 px). CSS only, the same before JavaScript runs; light, dark and forced colours alike. Story *Stack Spacing*.

### Compatibility

- No API breaks. Visible change: toasts in a stack move apart by 8 px each. An empty stack's (invisible, click-through) box is 24 px high instead of 32.

### Known

- In a top stack the assertive region (warnings, errors) always comes above the polite one, so the newest toast is not always the topmost. Announcements are unaffected.

## [3.33.0] - 2026-11-06

Focus after an action on the next-step card, the header's context button on the phone, the current choice in lists, and 20 smaller changes. No API breaks.

### Added

- **`lc-next-step-card` `focusTitle()`**: after „Einfrieren“, „Freigeben“ or „Verwerfen“ replaced the card's state, call `afterNextRender(() => this.card().focusTitle(), { injector })`: the title gets `tabindex="-1"` (never in the Tab order) and focus, so focus doesn't fall back to `body` (WCAG 2.4.3), and the screen reader reads the new title. Keyboard focus shows a 2 px ring (4.37:1 light, 9.13:1 dark), nothing moves. Without the call nothing changes; your wrapper `div tabindex="-1"` can go. Story *Focus After Action*.
- **`lc-header` `contextPlacement`**: `contextPlacement="below"` keeps the context button visible up to 640 px as a full-width row under the title (at 360 px 352 × 49.6 px, label over name, „…“ with `title` for long names); title, `end` slot and account menu stay in the first row; from 641 px it is inline as before. CSS only, one button, prerendered. Default `'inline'`: unchanged. New type `HeaderContextPlacement`. Story *Context Below*; your `subtitle` + icon-button transition can go.
- **`lc-list` `aria-current`**: a `selected: true` row carries `aria-current="true"` on its row element (button, link or plain row), so screen readers announce the current choice; look unchanged, keep your „Gewählt“ badge. Story *Current Choice*.

### Fixed

- **Datepicker panel position**: 4 px from the field above it too (was 0), 8 px from every viewport edge after a push (at 360 px x 10, right 352; was x 2), at most the viewport minus 16 px and scrolling inside at 200 % text. 1024/1280 unchanged. Story *Opens Above*.
- **Combobox and select dropdown width**: at least as wide as the field (328 px at 360, 400 / 1248 px at 1280; were 85–200 px), wider content still grows it; combobox list 4 px above the field too. Story *Opens Above* (Form/Combobox).
- **Live panel language**: a host `lang` change while the datepicker or combobox panel is open shows at once.
- **Bottom toasts**: the newest toast is nearest the edge (Warning, Error, Success now read Success, Error, Warning from the edge), so at 200 % text it and its close are in view; announcements unchanged. Story *Bottom Stack Order*.
- **Table checkbox**: on the row middle (±0.5 px; was 2.25–3 px above), rows unchanged.
- **Tag chips**: long tags wrap (with hyphens under your `lang`) instead of ending in „…“. A wrapped chip is a rounded rectangle (radius 12.8 px, half a one-line chip), so its text keeps 3.2 / 3.8 px from the curve as on one-line chips; one-line chips stay pills. Story *Long Tags (DE)*.
- **Textarea**: error text `--color-error-600` in light (8.39:1, as the other fields; was `#6b0909`), focus is the 2 px ring of select and datepicker (4.37:1 light, 9.95:1 dark; the 20 % halo is gone).
- **Chat attachment sizes**: in the host's language („240,0 KB“ under `lang="de"`), on one line.
- **Forced colours**: the pressed notification-center filters and log-level pills are underlined in Highlight (the rich-text editor's mark), also while focused; they had the focus ring's outline.
- **Sidenav rail**: a badged rail item no longer repeats its label as description („Tasks 3, link“); the tooltip stays.
- **Bottom nav**: a three-character More badge („99+“) ends at the bar's last entry instead of 1.2 / 1.4 px past the docked / floating bar; badges that fit don't move.
- **`lcTooltip` on a host with several controls**: the focused control is described; `aria-describedby` follows focus.
- Stories: *Label (DE)* German panel labels, *Touch Targets (DE)* measured values, *Wide page* table fits the region.

### Changed

- **Toast outlet docs**: a `top-*` stack lies over the page on purpose and can cover a title right under the header at 360 px; prefer `bottom-*` in the shell (known limit, documented).

### Compatibility

- No API breaks; `contextPlacement` and `focusTitle()` are optional. Visible changes: table checkboxes move ≤ 3 px down; long tag chips wrap into rounded rectangles; textarea error text and focus ring; chat size format follows `lang`; bottom toasts reorder; datepicker panel 8 px from the edges and 4 px above the field; combobox/select panels at least field-wide (a full-width select at 1280 opens 1248 px wide); badged rail items lose `title`; forced-colours pressed pills underline. DOM additions: one empty `aria-hidden` span in the datepicker wrapper, a `style` (private width) on open combobox/select panels, `data-tooltip` on collapsed rail items.

### Known

- Toasts in a stack touch each other (0 px between cards, also across the two live regions); an 8 px gap follows in the next release.
- A three-character More badge („99+“) on a five-entry bottom nav at 360 px starts 3.2 px left of the pill centre and covers two of the More glyph's three dots; the entry's label names it. Keep the badge to two characters where the glyph matters.
- Collapsed sidenav rail: items without a badge keep `title` equal to their label, so a screen reader may read the name twice.

## [3.32.0] - 2026-11-05

Badges that keep their contrast on the current bottom-nav pill and on themed sidenav rails, tooltips on keyboard focus of `lc-button`, and a combobox that can stay closed on focus. No API breaks.

### Added

- **`lc-combobox` `openOnFocus`**: with `[openOnFocus]="false"`, focus alone (`focus()` from your form on open, or into the first invalid field after a 422, or Tab) leaves the list closed: `aria-expanded="false"`, no listbox, so it no longer covers the field's error text (measured at 360 px: error at y 89, uncovered). A click or tap on the field, typing or ArrowDown opens it; Escape and choosing work as before. Default `true`: unchanged. Stories *Open on focus off*, *Open on focus off (DE)*.

### Fixed

- **`lcTooltip` on `lc-button`** (WCAG 1.4.13, 1.3.1): the tooltip now also shows when focus lands on an element inside the host (Tab to `lc-button`), hides on Escape or when focus leaves, puts `aria-describedby` on the focused inner `<button>` (your `ariaDescribedBy` ids are kept) instead of the host, and anchors to the button: 8 px above or below its 42 px box (it started 4 px over it). Story *Keyboard Focus*.
- **`lc-bottom-nav` badge on the current pill** (WCAG 1.4.3): in dark, warning text measured 4.03:1 floating and 4.26:1 docked, success 4.49:1; the badge now has the bar colour under its fill and reads like a badge on the bar (lowest: warning 5.17:1 floating, 5.55:1 docked). Light unchanged (lowest 4.85:1). Story *Badges on the Current Pill*.
- **`lc-sidenav theme="light"` / `"dark"` badges** (WCAG 1.4.3): the badges took the page's palette (1.11–1.96:1 on a light rail on a dark page); they now take the rail's, as on a page of that theme (light rail 4.85–10.97:1, dark rail lowest 5.63:1). Story *Themed Rail Badges*.

### Compatibility

- No API breaks; `openOnFocus` is optional. A tooltip on a wrapper now also shows on keyboard focus inside it, describes the wrapped control, and anchors to it when it is the wrapper's only child: on an `lc-button` in text or a block (an 18 px inline host), top and bottom tooltips move 12 px outwards; in flex rows nothing moves. A themed rail's badges, like a themed header's content, no longer follow root-level token overrides. Your `--lc-bottom-nav-bg` now also paints under the current pill's badge. Combobox markup and prerendered HTML unchanged; the global stylesheet grows by about 231 B gzip.

### Known

- A tooltip on a host with several controls describes the first control, not the focused one.

## [3.31.0] - 2026-11-05

A badge on the bottom nav's "More" entry, spoken badges in the side navigation, and select and tooltip overlays in the host's language. No API breaks.

### Added

- **`lc-bottom-nav` `moreBadge`** (navigation counter „Offene Zuordnungen“): the "More" entry the kit builds itself (on overflow or with `showMore`) takes a badge, `[moreBadge]="{ value: 1, variant: 'warning' }"`, drawn like an item badge and read after the label through `badgeAriaLabel`: „Mehr 1 offen“. The kit doesn't add up the badges behind "More"; pass the value, at most two characters (`'9+'`). Default `null`: no badge. New type `BottomNavBadge` (`{ value; variant? }`), also the type of `BottomNavItem.badge` (same shape). Stories *More Badge*, *More Badge (German, floating)*.
- **`lc-sidenav` `badgeAriaLabel`**: a badged item reads its badge from a visually hidden text after the label, at every level (items, groups, children, section children and theirs); the `lc-badge` is hidden from screen readers. Default `'{value}'` keeps today's names („Tasks 12“); `'{value} offen'` → „Offene Zuordnungen 12 offen“; `''` silences the badge. Story *Badge Accessible Name (German)*.

### Fixed

- **`lc-select` and `lcTooltip` language** (WCAG 3.1.2): the dropdown and the tooltip render under `<body>`; they now take the `lang` of the host's closest `[lang]`, read at every opening. Stories *Panel Language* (Form/Select), *Language* (Feedback/Tooltip). `lc-menu` and `lc-popover` render inside their host and already inherit it.
- **Collapsed sidenav rail**: a badged rail item was named by its count alone („3“); its hidden text now starts with the label: „Tasks 3“.

### Compatibility

- No API breaks; both inputs optional. Without `moreBadge` the bottom nav renders as before. Badged sidenav items gain `aria-hidden="true"` on the `lc-badge`, a space and a `.lc-sidenav__sr-only` span, nothing else (the 3.30.2 DOM otherwise; unbadged items unchanged); item 44 px, rail 39 × 44 and badge boxes unchanged, 207 of 210 navigation shots hash-identical to 3.30.2 (3 known flakes). A test that pins a badged item's `textContent` now sees the hidden text. Open select and tooltip panels gain only `lang`, and only below an element with `lang`.

### Known

- A badged rail item also keeps its label as description (`title`); "99+" on a 5-entry bar at 360 px ends 3.6 px past the floating bar's edge.
- Pre-existing, queued for the next release: the warning badge on the current bottom-nav pill in dark is 4.03:1 (floating) / 4.26:1 (docked); a `theme="light"` sidenav rail on a dark page draws badges at 1.22–1.97:1; `lcTooltip` on `lc-button` does not show on keyboard focus and anchors 4 px over the button.

## [3.30.2] - 2026-11-05

Overlay panels that speak the page's language. No API breaks.

### Fixed

- **`lc-datepicker` and `lc-combobox` panel language** (WCAG 3.1.2 Language of Parts): the datepicker panel and the combobox dropdown render in the CDK overlay under `<body>`, outside your `lang` wrapper (`<main lang="de">`), so screen readers read „Juli 2026“, „Heute“ and the German day names with the page's `en` rules. The panel root now takes the host's closest `[lang]`, else the datepicker's `locale`, else none (combobox: the closest `[lang]` only; it has no `locale`). The value is read at every opening. Stories *Panel Language* (Form/Datepicker, Form/Combobox): the English field's panel is `lang="en"`, the German one's `lang="de"`.
- **`lc-date-range-picker`**: its panel is in the host and already inherits a `[lang]` ancestor; on a page without any `lang` it now gets `lang` from `locale` (default `de-DE`).

### Compatibility

- No API breaks, no new input. Closed fields render as before (no `lang` attribute); the open panels gain only `lang`. Layout unchanged: the datepicker panel keeps 342 × 448 px at 360 px and 310 × 395 px at 1280 px, and all 124 at-rest and 28 opened shots of the three components' stories are hash-identical to 3.30.1. If a page sets `lang="en"` around a field with `locale="de-DE"`, the panel is marked `en`: the page's `lang` wins.

### Known

- Other overlay components (`lc-select` measured: its listbox resolves to the page's `en` inside a `lang="de"` host; `lc-menu`, `lc-tooltip`, `lc-popover` likely the same) do not yet take the host's `lang`. Planned for the next release.
- The combobox dropdown is content-sized (135 px under a 328 px field in *Panel Language*), not field-wide. A `lang` change while a panel stays open shows at the next opening.

## [3.30.1] - 2026-11-04

Day buttons whose names contain the number you see, and a corrected story text. No API breaks.

### Fixed

- **`lc-datepicker` day names** (WCAG 2.5.3): without `locale`, each day button is named with its long English date, "Wednesday, July 1, 2026" (was "Wed Jul 01 2026", read as abbreviations, and for days 1 to 9 not containing the visible "1"), plus ", selected" on the selected day. The same `Intl` long form as with `locale` (`de-DE`: „Mittwoch, 1. Juli 2026“, unchanged), with `en-US` as the fallback, as the month cells already use. axe `label-content-name-mismatch`: 0 on the open panel (3.30.0: 17 day buttons per July 2026 panel). Story *Day Panel*.
- **`lc-datepicker` *Label (DE)* story** (also served by the MCP): „Leistungsverrechnungsschlüssel ab“ takes two lines (42 px) in the 158 px field at 360 px, not three (63 px). The „Buchungsdatum“ field's open panel is German too („Heute“, „Datum wählen“, „Vorheriger Monat“, „Nächster Monat“, „ausgewählt“).
- `lc-datepicker` `ariaLabel`: its JSDoc (and the MCP) now states the default, `undefined`.

### Compatibility

- No API breaks. Only the day buttons' `aria-label` text changed; if a test of yours pins "Wed Jul 01 2026", expect "Wednesday, July 1, 2026". Layout unchanged: the open panel keeps 342 × 448 px at 360 px and 310 × 395 px at 1280 px, and all 64 at-rest shots of the datepicker stories are hash-identical to 3.30.0.

### Known

- The overlay panels of `lc-datepicker` (and other overlay components with `locale`) sit under `<body>`, outside the host's language context, so a German panel is announced with the page's `lang` (WCAG 3.1.2). Not fixed in this patch.

## [3.30.0] - 2026-11-04

Clear buttons you can hit, a 44 px large combobox, a visible datepicker label, a selected day you can see in dark, and touch-sized day panels. One new optional input; no API breaks.

### Added

- **`lc-datepicker` `label`** (e.g. „Gilt ab“): a visible label above the field, a `<label for>` in day and month mode, styled like lc-combobox's and lc-number-input's (14 px, medium, 6 px above the field). It names the field, so `ariaLabel` is ignored while it is set; a click on it focuses the field and opens the calendar. Default `''`: no label element, as before. Long German compounds hyphenate instead of overflowing (2 lines, 42 px, in a 158 px column). Stories *With Label*, *Label (DE)*.

### Fixed

- **`lc-datepicker` clear button** (WCAG 2.5.8): 24 × 24 px in every size (was 20 × 20), with a 44 × 44 px hit area in md and lg that ends at the calendar icon; glyph, hover fill, focus ring and field heights (24/32/40/44 px) unchanged. After a clear, focus returns to the field (it fell to the page). Story *Clear Targets*.
- **`lc-datepicker` selected day** (WCAG 1.4.11): the inset 2 px ring of the month cells, in both themes: 4.37:1 on the light panel, 9.13:1 on the dark one (the dark fill alone is 2.78:1); text 6.21:1. Forced colours: selected `Highlight`, today underlined, disabled `GrayText`.
- **`lc-datepicker` day panel below 1024 px**: month buttons 44 × 44, "Today" 44 high, days 44 × 44 without gaps: 342 × 448 px at 360 px (304 px with 38.56 px days at 320). The panel is pushed into the viewport instead of running past it. From 1024 px unchanged (310 × 395). Story *Day Panel*.
- **`lc-datepicker` month mode, Enter**: Enter in the open field after half-typed text („2026-1“) shows the selected month again („2026-07“) and closes, as in day mode.
- **`lc-combobox` clear button**: 24 × 24 px in every size (was 20 × 20), 44 × 44 px hit area at `size="lg"`; now in the tab order (Enter or Space clears, focus returns to the input), with a 2 px focus ring (4.18:1 light, 7.58:1 dark). Story *Clear Targets (DE)*.
- **`lc-combobox` `size="lg"` input**: 44 px high (was 36) inside the unchanged 46 px frame; a click anywhere on the frame focuses the input, in every size.

### Compatibility

- One new optional input; no API breaks. Defaults render as in 3.29: 84/84 at-rest shots of both components' stories and the open day panel at 1024 and 1280 px are hash-identical. DOM: one comment anchor in lc-datepicker; the combobox clear button lost `tabindex="-1"`.
- lc-combobox: the clear button is one more tab stop while a value is selected (as lc-select and lc-datepicker); at `lg` the input is 12 px narrower while a value is selected.
- lc-datepicker: the panel now takes its size in the overlay, so where it does not fit below the field it opens above it, and it is pushed into the viewport; a panel that fits neither covers the field.
- Checked on Angular 22 (AOT, strictTemplates, prerender).

### Known

- At 200 % text and 360 px the day panel is 360 × 626 px (3.29: 618 wide) at x 8 and still runs 8 px past the right edge inside its padding; the title wraps to 2 lines and the days are 37.14 px.
- A field whose end lies 8 to 16 px from the right edge (a 328 px field at x 16 on a 360 px page) fits by the overlay's own check, so the panel is end-aligned at x 2 and not pushed to 8. Fields in `lc-app-page` (x 24) get x 8.
- The md datepicker hit area reaches 2 px above and below the 40 px field; a flush `overflow: hidden` ancestor cuts it to 44 × 40.
- Day buttons 1 to 9 have names like "Wed Jul 01 2026" that do not contain the visible "1" (axe `label-content-name-mismatch`, WCAG 2.5.3); not new, queued.
- The *Label (DE)* story description says three lines; the compound label takes two.

## [3.29.0] - 2026-11-04

A month picker, a combobox you can start and reset, a number field with a locale, a unit and a 44 px size, a money range in one element, and equal-width card footer buttons. New optional inputs, a model, types and a function; no API breaks.

### Added

- **`lc-datepicker` `granularity="month"`** (type `DatepickerGranularity`): picks a month, so the day no longer seems to matter. A 3 × 4 month grid in the same 310 × 350 px panel as the day calendar (fits 360 px), with the year, previous/next-year buttons and a "This month" quick action, all 44 px; months 86.67 × 44 px, named with their year („Juli 2026“, `locale`). `dateChange` and the forms value are the 1st of the month at local midnight; `format="YYYY-MM"` shows „2026-07“, and typing „2026-07“ commits. Keyboard: arrows by month and row, PageUp/PageDown by year, Home/End, Enter/Space select, Escape closes; one tab stop. `minDate`/`maxDate` keep a month with any day in range; a `disabledDates` entry disables its month. The selected month has a 2 px inset ring besides the fill (the fill is 2.78:1 on the dark surface). New labels `previousYearAriaLabel`, `nextYearAriaLabel`, `monthDialogAriaLabel`, `currentMonthLabel`. Stories *Month*, *Month DE*.
- **`lc-combobox` `[(selectedValue)]`**: the `value` string of the chosen option, two-way. The field starts with that option's label, also when `options` arrive later; the page sets or resets it (also to `null`) without events; each user choice or clear emits `selectedValueChange`, next to the unchanged `valueChange`. Single mode. Story *Starts with a choice*.
- **`lc-number-input` `locale`, `suffix`, `suffixAriaLabel`, `size`** (type `NumberInputSize`): `locale="de-DE"` shows „7,5“ (typing accepts `,` and `.` in every locale; the model stays a number; blur clamps to `min`/`max`). `suffix="%"` shows „7,5 %“ (not typed, not in the model), read once as „Prozent“ with `suffixAriaLabel`. `size`: xs 24, sm 32, md 40 (default, unchanged), lg 44 px: field 72 × 44 and both steppers 44 × 44. Stories *Locale DE with suffix %*, *Sizes*.
- **`lc-money` `rangeToMinor`, `rangeSeparatorLabel` and `formatMoneyRange()`** (type `MoneyRangeFormatOptions`): „9,99 € bis 12,99 €“ / "€9.99 to €12.99" in one element, read once („9,99 Euro bis 12,99 Euro“); the word comes from the locale („bis“ for German, "to" otherwise) or the input. The range wraps only before the word, never inside an amount (160 px: two lines, no overflow); each amount stays a `dir` isolate. Shown as given; an invalid `rangeToMinor` shows the single amount with a dev warning. Story *Range*.
- **`lc-card` `footerLayout="equal"`** (type `CardFooterLayout`): two answers of equal weight in `[card-footer]` get the same width: stacked full width 8 px apart below a 480 px card, side by side from 480 px (the card's width, any viewport: 347/475/603 px columns in 768/1024/1280 px pages). With `lc-button variant="outline" size="lg" [fullWidth]="true"` they are 48.5 px high; a long German label wraps inside its button and both take the row's height. Buttons stay clickable in link cards; CSS only, also in prerendered HTML. Stories *Equal Footer*, *(German)*, *(link card)*.

### Compatibility

- New optional inputs, a model, types and a function only; no API breaks. Defaults render as in 3.28: 216/216 at-rest shots of the five components' stories and the open day calendar are hash-identical. DOM: comment anchors only (money, number-input, datepicker panel); the number-input stepper icons lose a static `size="sm"` host attribute (same icons).
- A number-input control under a label wider than itself now stays content-wide (was stretched to the label's width).
- `footerLayout="equal"` makes the card a size container that takes its parent's full width.
- Checked on Angular 22 (AOT, strictTemplates, prerender).

### Known

- The datepicker clear button is 20 × 20 px (axe `target-size`, WCAG 2.5.8), in day and month mode, and the selected day's fill is 2.78:1 on the dark surface in day mode (month mode adds a ring). Both are not new and are queued for the next release. Day-mode panel targets (nav 32, today 31, days 36 px) stay below 44 px.

## [3.28.0] - 2026-11-03

Toasts clear the app shell's header and floating bar, every page can keep the same right column, and one page can run a table over it. New optional inputs and CSS hooks; no API breaks.

### Added

- **Toasts in `lc-app-shell`** (WCAG 2.4.11, 1.4.4): the shell tells `lc-toast-outlet` where its header ends and where the shown bar starts, also when the outlet sits after `</lc-app-shell>`. At 360 × 640 with the German floating bar: a top toast starts at y 72 (header 56 + 16), a bottom toast ends at y 522, 16 px above the bar (538); from 1024 px, with the bar hidden, 16 px above the bottom inset. At 200 % text the stack stays between header (177) and bar (442) and scrolls (814 px of toasts in 265 px); Tab to a close button scrolls it into view. In the shell, prefer `bottom-*`: a top toast can still cover a title right under the header (at 360 px it covers the last letter of an h1 at y 80). Stories *Toasts in the shell*, *… large text*.
- **`--lc-toast-outlet-offset-top` / `-bottom`** (default `0px`): the space kept free above the top and below the bottom stacks; on `lc-toast-outlet` or any ancestor, they win over the shell's values. Write lengths (`0px`). Story *Offsets* (64 / 90 px: toasts at y 80 and ending at vh − 106).
- **`lc-app-page` `reserveAside`**: keeps the right column from 1280 px on a page with nothing for it: width (360 · 400 · 460 px), tint and hairline, also behind the header, as an empty `<div aria-hidden="true">` with no role and no landmark. Content sits where a page with a named aside has it: 296 / 568 px at 1280, 320 / 648 at 1440, 430 / 880 at 1920. A named aside wins. Story *Reserved right column*.
- **`lc-app-page` `contentWidth="wide"` and `[page-wide]`** (type `AppPageContentWidth`): from 1280 px the page keeps the standard column of a page with a right column, leaves the column empty and untinted, and lets `[page-wide]` children run over it, up to 928 px: 296 → 1224 px at 1280, 320 → 1248 at 1440, 430 → 1358 at 1920, while the page header and the next-step card stay at 568 / 648 / 880. No page scroll; a wider table scrolls in its own region. `contentMaxWidth` other than `880px` caps it instead. Next to a named aside, and below 1280 px, it renders like `'default'`. Stories *Wide page*, *Wide page with a right column*.

### Compatibility

- New optional inputs, type, slot attribute and CSS hooks only. Defaults render as in 3.27.2: an outlet outside a shell has no style attribute and its stacks sit at `0px`; a page without the new inputs has 3.27.2's DOM. A page with a named aside gains two comment nodes (Angular's control-flow anchors), nothing else. At rest, the app-shell, header and toast stories are hash-identical to 3.27.2 except the *Full-height nav* story, whose screenshots differ by 21 px of sidenav icon noise in a different set of 4 to 6 shots on every run; opened toasts sit at the same positions.
- Every toast stack is now a scroll container (`max-height: 100dvh` minus the offsets, `overflow-y: auto`): a stack that fits never scrolls, but its toasts' pixels rasterise slightly differently (≤ 8 RGB levels) and the dark shadow ends at the stack's 16 px padding.
- The shell measures in the browser only; prerendered HTML keeps the `0px` offsets until it hydrates. Checked on Angular 22 (AOT, strictTemplates, prerender).

## [3.27.2] - 2026-11-03

A 44 px remove target on pending chat attachments, a pressed state the rich-text editor's mode buttons announce, and a 3:1 boundary on filled select, textarea and datepicker fields. No API breaks.

### Fixed

- **`lc-chat` pending attachments (WCAG 2.5.8):** each remove × keeps its 20 px look but takes taps in a 44 × 44 px area, centred and without paint (hover fill anywhere in it; the focus ring stays round the 20 px button, `Highlight` in forced colours). Wrapped chip rows are 14 px apart (were 6), so two stacked areas meet instead of overlapping by 8 px, where the lower × took a tap on the upper chip. Chips, names and sizes are unchanged. Stories *Pending Attachments (DE)* and *(EN)*.
- **`lc-rich-text-editor` mode buttons (WCAG 4.1.2, 1.4.1):** each has `aria-pressed` ("true" on the active mode, "false" on the others, also in prerendered HTML), so screen readers announce which mode is on. In forced colours, which remove the pressed fill, the pressed mode is underlined in `Highlight` (2 px, 4 px below the text), a different shape from the focus ring. The normal look is unchanged. Story *Pressed Mode (DE)*.
- **Filled `lc-select`, `lc-textarea`, `lc-datepicker` (WCAG 1.4.11):** the border was transparent at rest and `--color-border` on hover (1.23:1 light, 1.29:1 dark; the textarea none). It is now the outline variant's boundary: `--color-field-border` at rest, 4.83 / 4.83 / 4.62:1 light and 7.31 / 6.70 / 5.56:1 dark on the page, surface and surface-2, 4.39:1 / 7.02:1 on the field's own fill; `--color-text-secondary` on hover, at least 6.86:1 light and 8.17:1 dark on the hover fill. Read-only fields keep it (no hover change). A filled datepicker with an error now shows its `--color-error-600` border, also on focus (it was transparent: the filled rule came after the error rule). Stories *Filled States (DE)* in the three components.

### Compatibility

- No input, output, type, CSS hook or default value changed. Filled fields now draw a 1 px border that was already there transparent: no size changes (select and datepicker xs to lg 24/32/40/44 px). Disabled filled datepicker uses `--color-border` and disabled filled textarea `--color-field-border`, as their outline variants (both under the 0.6 opacity). Pending chat chips that wrap sit 8 px further apart per row; on one row nothing moves. Of the 252 at-rest shots of the touched components' stories, 240 are hash-identical; the 12 others are the three *Filled* stories.
- Checked on Angular 22 (AOT, strictTemplates, prerender).

## [3.27.1] - 2026-11-03

44 px touch targets on more controls, field hover that keeps 3:1 and the error state, a 3:1 rich-text frame, a themed `lc-header` that keeps its palette inside a page of the other theme, and four contrast and one keyboard finding. No API breaks.

### Fixed

- **Touch targets (WCAG 2.5.8):** 44 × 44 px hit areas without a visible change on the `lc-notification-center` header actions (26 px high) and filter chips (26.5 px; the filter row is 45.5 px high, was 43.5), the `lc-log-viewer` level pills (were 40 px high; toolbar 45 px, was 41), the `lc-callout` dismiss (24 px) and the `lc-chat` send and attach buttons (32 px). `lc-table`: the whole selection cell toggles its checkbox (column 44 px at every width, was 40 and 32 at 360 px; the box stays 16 px; a click in the cell never reaches a clickable row): 44 × 45.5 px in `md`; `size="sm"` rows are 37–38 px, so there the cell is 44 × 37 px (WCAG 2.5.8 by size; the row height is the density you chose). Real 44 px buttons where neighbours sit 2–4 px apart: `lc-rich-text-editor` toolbar (were 32) and mode buttons (26 high), `lc-document-viewer` tools (32). `lc-select` clear ×: a 24 × 24 px button (layout, hover fill and ring unchanged), so axe `target-size` passes too. `lc-tag-input` remove ×: a 24 × 24 px area inside the chip. Both meet 2.5.8 by size; 44 px would leave the field or cover the next chip row. Stories *Touch Targets* in 9 components.
- **Field hover:** the textarea and datepicker hover border was `--color-primary-400` (1.89:1 light); it is `--color-text-secondary` as in input and select (7.55:1 light, 12.16:1 dark). Input, select, textarea and datepicker with an error keep the error border under the pointer (8.39 / 9.47:1; it was replaced by the hover colour). Story *Input / Error State on Hover*.
- **`lc-rich-text-editor` frame:** `--color-field-border`, 4.83:1 light and 7.31:1 dark on the page (`--color-border` was 1.23 / 1.29).
- **`lc-header theme="light"` / `"dark"`:** the header re-declares every colour token of its theme, so slot buttons, links, the theme toggle and the account menu use the header palette: a light header on a dark page now reads 6.21 / 17.12 / 6.21:1 (primary, outline, link; outline and link were 1.05 and 1.59), a dark header on a light page 6.21 / 16.32 / 12.13:1 (were 1.00 and 3.12). Story *Header / Theme Scope*.
- **Contrast:** RTE pressed mode and gallery active filter: white on `--color-primary-fill`, 6.21:1 in both themes (was 4.36 light, 1.89 dark); gallery hover ink `--color-link` (6.21 / 11.78, was 4.36 light); `lc-tag-input` chip text 7.18:1 and `lc-chat` monogram 7.00:1 in light (were 3.43 and 3.34), dark unchanged.
- **`lc-log-viewer` keyboard:** the scrolling output is the viewer's tab stop (`tabindex="0"`, `role="log"`, `outputAriaLabel`) with an inset ring (4.36 / 9.12:1, `Highlight` in forced colours), so arrow and page keys scroll it (axe `scrollable-region-focusable`); with `clickableLines` the lines are the stops. Story *Output Region Focus*.
- **`lc-kanban-board` over-limit column:** `--color-error-subtle`; the column title reads 6.58:1 in light (was 3.80); dark unchanged.

### Compatibility

- No input, output, type, CSS hook or default value changed. Sizes grow: RTE toolbar +88 px at 360 px and +12 px from 1024 px (14 actions), document-viewer toolbar +12 px (two rows below about 470 px), NC filter row +2 px, log toolbar +4 px, table selection column 44 px. 276 of 522 at-rest shots of the touched stories are hash-identical (3 of them, tag-input keyboard focus in dark, differ by anti-aliasing only); 174 show the growth and colour fixes above, 72 only chat clock times.
- `lc-log-viewer`: the tab stop moved from the whole viewer to its output (after toolbar, pills and search); `/`, `g`, `G` work from any control inside. A test that focuses `.lc-log-viewer` needs `.lc-log-viewer__content`.
- `lc-table`: each selection checkbox sits in a `label.lc-table__select-hit`; a selector like `td > input` needs `td input`.
- A themed header no longer sees token overrides set on `:root`; set them on `.lc-header--light` / `.lc-header--dark` too. Global CSS +0.2 kB gzip.
- Checked on Angular 22 (AOT, strictTemplates, prerender).

### Known

- `lc-table`: the checkbox sits 2.25–3 px above the row middle (as before).
- Filled `lc-input`, `lc-select`, `lc-textarea`, `lc-datepicker`: the border is transparent at rest and 1.23:1 (light) / 1.29:1 (dark) on hover; a 3:1 field boundary is open.
- `lc-textarea` error message in light uses a darker ink than the other fields (both at least 4.5:1).
- `lc-tag-input`: a long tag is cut with an ellipsis at 150 px, with no `title`.

## [3.27.0] - 2026-11-03

Every kit control shows a focus ring on keyboard focus, a focused field keeps its focus colour under the pointer, `lc-dependency-viewer` stays readable at 360 px, and the `lc-file-upload` remove button takes 44 px taps. One new optional input; no API breaks.

### Added

- **`lc-dependency-viewer` `regionLabel`**: with `fitMode="fit-width"` and a `minNodeSize` the frame can't hold, the graph is pinned to the start and the canvas scrolls sideways (touch, Shift + wheel, arrow keys once focused) instead of cutting off both ends. While it scrolls it is a focusable `role="region"` named by `regionLabel` (default `'Dependency graph'`) with a 2 px inset ring. Phone recipe `fitMode="fit-width"` + `minNodeSize` 200 (+ `direction="vertical"`): at 360 px nodes draw 200 px wide, labels ≥ 10 px, borders ≥ 1.25 px (`autoFit` alone: 5.7 px and 0.7 px). From 1024 px the same graph fits at 100 %, centred. Stories *Phone Width*, *Phone Width (German)*.

### Fixed

- **Focus rings:** 21 controls had no indicator, only the browser's (2.29:1 in dark) or only their field's: rich-text editor toolbar and mode buttons and its editing surface (frame ring), document-viewer toolbar and download buttons, filter-bar toggles, select clear, gallery filters, log-viewer level pills, callout dismiss, notification-center actions and filter chips, tab panels, chat attachments and attach, send and pending-remove buttons, description-list links, colour-picker input, table selection checkboxes, number-input steppers, tag-input ×, file-upload remove. Each draws the kit ring (2 px `--color-primary-500`; 3.23–4.36:1 light, 6.13–9.95:1 dark against its surface) on keyboard focus only, `Highlight` in forced colours. Toggle-group buttons, gantt bars, the split-pane separator and scatter dots keep their look and now show `Highlight` in forced colours; kanban cards swap the 20 % halo (1.28:1) for an inset ring (4.36:1 light, 9.12:1 dark on the card, in any column). `lc-header theme="light"` on a dark page: its own rings 4.36:1 (were 1.89). Stories *Keyboard Focus* in 16 components.
- **Focus over hover:** a focused textarea or datepicker under the pointer showed the hover border `--color-primary-400` (1.89:1 light) instead of its focus ring; input, select, search-input, tag-input and date-range-picker showed the hover grey. All keep the focus colour now (4.36:1 light, 9.95:1 dark; error fields 8.39 / 9.47). Hover on an unfocused field is unchanged.
- **`lc-file-upload` remove button:** a 44 × 44 px hit area around the 20 px circle (rows stay 42 px, neighbouring areas 6 px apart), a focus ring, and a name per file: "Remove file bericht-2026.csv" (`removeFileAriaLabel` + file name). Story *Remove Targets*.

### Changed

- The global reset `button:focus { outline: none }` is now `button:focus:not(:focus-visible)`: mouse focus stays ring-free; a keyboard-focused button with no focus style of its own shows the browser ring instead of nothing.

### Compatibility

- One new optional input (`regionLabel`); no other input, output, type, CSS hook or default changed. At rest every touched component renders as in 3.26.0: 1,068 of 1,090 shots hash-identical (the rest: three story panels moved to tokens, and timestamp, random-data and anti-aliasing noise).
- Your own `<button>`s without a focus style now show the browser's ring on keyboard focus (not on click). Give them a `:focus-visible` style if it doesn't fit.
- A test matching the remove button's old name exactly ("Remove file") needs the file name appended.
- `fitMode="fit-width"` held at `minNodeSize` used to centre the graph and cut off both ends; it now scrolls sideways from the start, inside a new box-less `div.dep-viewer__stage`. `contain`, `autoFit` and a fit-width graph that fits render as before.
- Checked on Angular 22 (AOT, strictTemplates, prerender).

## [3.26.0] - 2026-11-03

`lc-button` can point at a visible description (`ariaDescribedBy`), and a short `lc-description-list` value no longer breaks inside next to a long term (Pixel 7, iPhone 15). No API breaks.

### Added

- **`lc-button` `ariaDescribedBy`**: id, or space-separated ids, set as `aria-describedby` on the inner `<button>`, also while `disabled` or `loading`. Tie a visible reason line to a disabled button: a screen reader reads „Hochladen“, then „Wählen Sie zuerst eine Datei.“. `disabledReason` stays the pointer tooltip and is not read twice. Default `''` renders no attribute; the button's HTML is byte-identical to 3.25.2 without it. Stories *Disabled with a visible reason* and *Loading with a description* (axe: 0 violations at 360 and 1280 px, light and dark). `a[lcButton]` needs no input: put `aria-describedby` on the anchor.

### Fixed

- **`lc-description-list` rows** (Pixel 7 and iPhone 15): with a long term the value took all the missing width, so „Sekundäre Kostenart (Umlage)“ showed „10“ as „1“ / „0“ and the row overflowed (42 px in a 202 px list). A row that is too narrow is now shared: term and value each keep their width up to half of the free width (row − 32 px), and the longer one wraps in the rest. In an `lc-card` with a flat accordion at 280 / 312 px (lists 202 / 234): „10“ stays on one line and the term wraps at spaces (152 / 184 px, 2 lines); „1.234,56 €“ (74 px) stays on one line; no row overflows. Long unbroken values still wrap: the *Long values and times (3.3)* story measures as before (e-mail value 174 / 206 / 238 px at lists 248 / 280 / 312, no overflow). New story *Long terms, short values*.
- With `leaders`, the dots sit in the middle of the first line, next to the value, instead of between two lines of a wrapped row.

### Compatibility

- New optional input only; no selector, output, CSS hook or default changed. Rows that fit look as before: the 10 existing description-list stories are hash-identical at 360, 1024 and 1280 px, light and dark (60 shots), and the 5 existing button stories too (20 shots).
- Only rows that did not fit change: the term now wraps (at spaces; a single word wider than its half breaks inside, where 3.25 overflowed: add U+00AD soft hyphens to long compounds). Write amounts with a no-break space before the currency sign, as `Intl.NumberFormat` does. A one-line `mono` row with leaders draws its dots 0.5 px higher.
- Checked on Angular 21 and 22 (AOT, strictTemplates, prerender); the rule is CSS only and holds in prerendered HTML. Without `lh` support (Safari < 16.4) the dots stay centred.

## [3.25.2] - 2026-11-03

`lc-file-upload` no longer nests its file input inside the drop zone (axe `nested-interactive`). Look, name and behaviour are unchanged; no API breaks.

### Fixed

- **`lc-file-upload` drop zone**: the native `<input type="file">` sat inside the `role="button"` zone with `tabindex="-1"` and `aria-hidden="true"`, so axe reported `nested-interactive` in every File Upload story but *Disabled* (since 3.11.4). The input now sits hidden beside the zone (`visibility: hidden`, no `tabindex`, no `aria-hidden`), and the zone opens it on a click anywhere in it, Enter or Space, as before. axe-core 4.14 reports no violation in any File Upload story (360, 1024 and 1280 px, light and dark); the zone looks exactly as in 3.25.1: same name (`hint`, then the shown accepted and max lines), same 2 px focus ring, same size (328 × 121 px at 360).
- Space on the zone no longer scrolls the page, and a held Enter or Space opens the picker once (auto-repeat is ignored).
- A `disabled` zone leaves the tab order (it was focusable but did nothing); it stays a dimmed button with `aria-disabled="true"`.
- Dragging over the icon or the text no longer fires `dragleave` on the zone (the content takes no pointer events), so the drag-over look holds.

### Compatibility

- No input, output, selector, type, CSS hook or default changed. Internal DOM: `input.file-upload__input` is now the zone's preceding sibling in the host, not its child. A test that looks for the input inside `.file-upload` should query the host; one that expected `aria-hidden="true"` on it should expect none.
- The zone's text can no longer be selected with the mouse, as on a native button.
- The input stays inside a wrapping `<form>`, without a `name`, so it adds no form entry, as before; `fileRejected`, the type check on drop and `locale` sizes (3.24) are unchanged.
- Checked on Angular 21 and 22 (AOT, strictTemplates, prerender), including the zone and its input in the server HTML.

## [3.25.1] - 2026-11-03

Two story texts from 3.25.0 that the MCP serves are corrected. Docs only; no API breaks.

### Fixed

- **`lc-description-list`** `clickable` description and *Clickable rows* story: "each row holds a native button, named term + value" (the text said "per row" twice).
- **`lc-log-viewer`** *Text Hierarchy* story: the focus ring reaches at least 3.49:1 light and 7.47:1 dark on the warn and error line tints, the measured values (the text quoted the design estimate 3.23:1).

### Compatibility

- No component source, style, markup, input or default changed.

## [3.25.0] - 2026-11-03

Clickable `lc-description-list` rows keep their term and value pairs for assistive tech, and the open follow-ups of 3.23.1 close: the dark `lc-progress-bar` primary fill, solid focus rings instead of 20–40 % halos, and 3:1 borders in `lc-dependency-viewer`. No API breaks.

### Changed

- **`lc-description-list` `clickable` rows**: a row is no longer a `role="button"` div with `tabindex="0"`, which turned its `dt` and `dd` into presentational children (axe `definition-list` and `dlitem` failed). It keeps `dl > div > dt + dd`, and the last child of each `dd` is a native `<button type="button" class="lc-dl__action">`, named by the term and the value (`aria-labelledby`, e.g. „Lieferant Baumschule Immergrund“). Tab reaches one button per row; Enter and Space emit `itemClick` once; a click anywhere on the row emits as before (the button covers the row and takes no pointer events, so text stays selectable). Look, 44 px rows and the 2 px ring (4.17:1 light, 7.57:1 dark, `Highlight` in forced colours) are unchanged; the markup is in the prerendered HTML.

### Fixed

- **`lc-progress-bar` primary in dark**: the fill reads `--color-primary-500`, as `lc-progress-ring` does: 6.69:1 against the surface-2 track (was 2.89:1); light keeps #208497 (3.96:1). Linear and circular.
- **Focus rings instead of halos**: a 2 px `--color-primary-500` outline (4.17:1 light, 7.57:1 dark on the page; ≥ 3.28 / 5.77 on hovered, unread, tinted and terminal rows) replaces the 20–40 % halos (1.28–1.66:1) on the `lc-notification-center` title and dismiss buttons, the `lc-log-viewer` jump-to-bottom pill and clickable lines (inset), the `lc-code-block` copy button (inset), `lc-tree-view` tool buttons and items (inset; primary-400 was 1.62:1), the `lc-slider` thumb (a solid ring), the `lc-select` highlighted option (inset, 3.96 / 6.69 on its fill) and `lc-verification-code-input` digits. Error fields (`lc-password-input`, `lc-textarea`, `lc-number-input`, `lc-combobox`, digits) draw a 2 px outline in the error colour (8.02:1 / 7.21:1) instead of a 20 % error halo. Every ring is `Highlight` in forced colours; the slider outlines its input there.
- **Buttons without a focus style**: the notification action, the log-viewer tool buttons (now at full opacity while focused; 0.7 gave 2.66:1) and the dependency-viewer toolbar buttons lost their focus to the global `button:focus { outline: none }`; they get the same ring.
- **`lc-dependency-viewer` borders**: default and muted nodes and the collapse toggle use `--color-field-border`, 4.83:1 light and 6.70:1 dark on the surface (neutral-300 was 1.47 / 2.28, neutral-200 1.23); active nodes `--color-primary-600`, 5.77 / 10.80 (primary-400 was 1.89 / 3.95). Muted nodes stay apart by their fill and tertiary label; typed nodes keep your colours.
- Stories: Dependency Viewer *Node statuses*; Log Viewer *Text Hierarchy* sets every built-in string in German.

### Compatibility

- No input, output, CSS hook, token or default changed; the shared status colours stay. The clickable-row DOM changed: a test that finds a clickable row by `role="button"` or focuses it should use `.lc-dl__row` or `button.lc-dl__action`; a `keydown` dispatched on the row still emits. Non-clickable lists render as before. With an `href` inside a clickable row (discouraged), Tab now reaches the link, then the row button (was row, then link).
- Safari with default settings skips native buttons on Tab (Option-Tab reaches them), as it does for every button; the old `tabindex="0"` row was in its plain Tab order.
- Fields whose border turns `--color-primary-500` on focus (≥ 4.17:1) keep their halo next to that border.
- Checked on Angular 21 and 22 (AOT, strictTemplates, prerender), including the clickable-row HTML.

## [3.24.1] - 2026-11-02

`--lc-accordion-header-bleed: 0` (unitless) keeps the focus ring and hover fill of `lc-accordion` `variant="plain"`, and the docs name scroll containers. No API breaks.

### Fixed

- **`--lc-accordion-header-bleed: 0`** (unitless) now puts the hover background and focus ring of `variant="plain"` on the header edge, like `0px`. In 3.23.0–3.24.0 `calc(-1 * 0)` was a number, the bleed box lost `inset-inline` and was 0 px wide: no ring, no hover fill. A value that is neither a length nor a percentage (`8`, `auto`) now also gives 0 px instead of no box. Measured in *Plain Variant*: `0` 328 / 560 px at 360 / 1280 (= header, was 0); default 344 / 576 and `0px`, `4px`, `1rem`, `5%`, `-4px`, `0.5em` unchanged.

### Changed

- The `variant` JSDoc, the accordion docs and the *Plain Variant* story say to keep 8 px of room before a clipping or scrolling edge: in an `overflow-x: auto` box with 0 inline padding a plain accordion scrolls 8 px sideways, with 8 px of padding it does not.

### Compatibility

- No API break: no input, output, class, template or default changed; the hook stays unregistered with default `var(--spacing-2)`. The fix registers a private `--_lc-accordion-header-bleed` with `@property` (Chrome 85, Safari 16.4, Firefox 128); older browsers render as 3.24.0, where only `0px` zeroes the hook. Closes the two *Known* items of 3.23.0: the bare `0` is fixed; the 8 px sideways scroll in a scroll container without inline padding stays and is now documented. The 108 story shots of `lc-accordion` and `lc-accordion-group` are hash-identical.

## [3.24.0] - 2026-11-02

`lc-card` gets a link mode, and `lc-file-upload` rejects with a code, checks `accept` on drop and writes sizes in the page's locale. No API breaks.

### Added

- **`lc-card` link mode**: `href` (plain URL) or `route` + `queryParams` (Angular router) make the whole card a real link: click, Enter, middle click, Ctrl/Cmd+click, "open in new tab", "copy link". The title is an `<a>` inside its `h2`–`h6`, so screen readers list the heading and the link (name: the title, or `ariaLabel`); the card is no longer `role="button"`. Look, hover, press, `selected` and focus ring (2 px `--color-primary-500`, 4.37:1 light, 9.95:1 dark; `Highlight` in forced colours) are those of `clickable`; `cardClick` is not emitted (one navigation). Projected links and buttons stay clickable; the link is in the prerendered HTML.
- **`lc-file-upload` `fileRejected.code`** `'type' | 'size'` (`FileUploadRejectionCode`, payload `FileUploadRejection`): translate from `code`; `reason` keeps its English text.
- **`lc-file-upload` `locale`**: `de-DE` writes „Höchstens: 20,0 MB“, „9,6 KB“, „1.023,9 KB“ in the max line, the zone's name and the list. Empty keeps „20.0 MB“; an invalid locale falls back.
- Stories: Card *Link Cards*, *Link Cards (German, router)*, *Link and Clickable*; File Upload *Type Rejected On Drop*, *Size Rejected*, *German Locale*. The four older File Upload stories carry code and text, so the MCP returns them; the one-file behaviour is documented.

### Fixed

- **`lc-file-upload` checks `accept` for dropped files**: before, only the picker applied it, so a dropped `liste.xlsx` on `accept=".csv"` was selected. Dropped and picked files are checked alike (extensions, MIME types, `type/*`, case-insensitive; `*/*` accepts every type, and a MIME type with parameters such as `text/csv;charset=utf-8` is ignored, as by the picker): type first, then size, one `fileRejected` per file.
- **`lc-card` long titles** hyphenate in the page's `lang` (words of 12+ characters): „Leistungsverrechnungsschlüssel“ ran 17 px past the card at 360 px, now 2 lines inside it. Other titles unchanged (174 story shots identical).

### Compatibility

- No API breaks: new inputs are optional and the default DOM is unchanged; `FileUploadRejection` stays assignable to `{ file; reason }`. The `card` entry imports `RouterLink`, created only with `route` (no router provider needed otherwise; `@angular/router` was already a peer).
- With a MIME-only `accept`, a file whose system type differs (a CSV as `application/vnd.ms-excel` on Windows) is now rejected: list the extension too (`.csv,text/csv`). A dropped file of another type now emits `fileRejected` and, with `multiple=false`, clears the selection.
- Card titles use `hyphens: auto`; Safari ignores `hyphenate-limit-chars`, so a wrapping title there can also hyphenate words under 12 characters (as lc-accordion and lc-toast titles).

### Migration

- Overview cards: replace `[clickable]` + `(cardClick)` navigation with `route` (+ `queryParams`) or `href`, and shorten `ariaLabel` (it now names the link and the heading).

### Known

- axe reports `nested-interactive` on `.file-upload` (the `role="button"` drop zone holds the file input) in every File Upload story. It is not new (3.23.1 has it too) and is planned as a follow-up.

## [3.23.1] - 2026-11-02

`lc-description-list` link and primary values reach 4.5:1, clickable rows are 44 px tall with a visible focus outline, and the targets and colours left open in 3.22.4 reach WCAG 2.2 AA. No API breaks.

### Fixed

- **`lc-description-list` link and `primary` values** use `--color-link` (hover `--color-link-hover`) and `--color-on-primary-subtle`: light 4.17 → 5.94 (link) and 8.74 (primary) on the page, 3.96 → 5.64 / 8.29 on a hovered row; dark link 7.57 → 8.96.
- **Clickable `lc-description-list` rows** are at least 44 px tall in the `rows` layout (`md` 38 → 45, `sm` 27 → 45; the last one 44), at every width; `stacked` (62 / 48) and non-clickable rows are unchanged. Focus is a 2 px `--color-primary-500` outline 2 px outside the row (4.36:1 light, 9.12:1 dark on a card; the 20 % halo was 1.28 / 1.50) and `Highlight` in forced colours.
- **`lc-notification-center`**: message and time on unread rows use `--color-text-secondary`: dark 4.23 → 7.05, light 5.01 → 6.49.
- **`lc-notification-center` header**: long (German) actions wrap to a second line, end-aligned, instead of being clipped (360: 13 px, 320: 54 px); the German header is 75 px tall at 360 and 93 at 320. Headers that fit on one line are unchanged (51 px).
- **`lc-dependency-viewer`**: `depends` (label, line, arrow, legend) and the layered structural edges use `--color-text-secondary`: light 2.53 → 7.55, dark 3.57 → 11.15; tree lines `--color-field-border`: light 1.47 → 4.83, dark 2.28 → 6.70.
- **`lc-log-viewer` search matches** are an opaque amber marker with dark ink: 7.85:1 on every line in both themes (dark was 3.82, debug lines 3.25), terminal 12.90:1 (was 3.29); `Mark` / `MarkText` in forced colours.
- **`lc-progress-bar` secondary fill** and the **`lc-progress-ring` secondary arc** use the new `--color-secondary-graphic`: bar light 2.83 → 4.19 against the track; ring dark secondary vs info 1.07 → 1.92.
- **`lc-log-viewer` `.ansi-gray`**: light (Latte) `#5c5f77`, 2.60 → 6.25; terminal (Mocha) `#9399b2`, 3.35 → 5.81. Other ANSI colours are unchanged.
- `lc-description-list` source: the comment on the term no longer speaks of a `dd` margin; no rendering change.
- Stories: Card "Footer slot" renders its description list again; Notification Center "Priority On Unread Rows" is fully German; new: Description List "Link and primary values", "Clickable rows", "Clickable rows, English", LogViewer "ANSI gray on every line".

### Added

- Token `--color-secondary-graphic` (light `#5a798c`, dark `#7097af`): secondary data marks, ≥ 3:1 against the track and the page in both themes. Not a text colour.

### Compatibility

- No API breaks: no input, output, slot or class changed; `--color-success/-error/-warning/-info` keep their values. Clickable rows grow (38 → 45 px): a layout with a fixed height around a clickable list gets 7 px per row more. `lh` needs Chrome 109, Safari 16.4, Firefox 120; older browsers keep the 38 px row. Light ring and dark bar secondary keep their colour.
- The 28 px log tool buttons and the 40 px pill hit areas meet WCAG 2.5.8 by size; 44 px would overflow the 360 px toolbar with German labels by 22 px.

### Known

- The bar's primary fill in dark, 2.89 on a surface-2 track; 20 % focus halos as the only indicator (notification title and dismiss, log jump-to-bottom); dependency toggle and node borders `neutral-300`; `role="button"` on description-list rows.

## [3.23.0] - 2026-11-02

`lc-accordion` gets a flush form, `variant="plain"`: title, chevron and body line up with the content edge of the sheet or card around them (booking sheet „Quelle ansehen“). No API breaks.

### Added

- **`lc-accordion` `variant="plain"`**: no border, background or inline inset at `sm`, `md` and `lg`, collapsed and expanded. In a 328 px container at 360 px the title and the body start at the container edge (0 px, was 18 px with `flat`), the chevron ends at the other edge. The header keeps its block padding and is at least 44 px high (`sm` 44, was 40; `md` 50.5, `lg` 61.5). The body does not move sideways while it expands. A long German title wraps and hyphenates inside the header.
- **`--lc-accordion-header-bleed`** (default `var(--spacing-2)`, 8 px; plain only): the hover background and the 2 px focus ring sit on a box that reaches this far past the text on both sides, so neither touches the glyphs. Set a length: `0px`, not `0`, which removes the ring and the hover fill (a unitless `0` makes the box 0 px wide). Ring contrast ≥ 3.97:1 (light, over the hover fill) and ≥ 6.69:1 (dark); `Highlight` in forced colours. Keep 8 px of room before a clipping or scrolling edge. `--lc-accordion-header-bg`, `-hover-bg` and `-border` paint that box in plain.
- Type `AccordionVariant` (`'outlined' | 'flat' | 'plain'`).
- Stories: Components/Accordion "Plain Variant", "Plain Sizes and Chevron", "Plain in a Card (Sheet Alignment)".

### Compatibility

- No API breaks: `variant` stays `'outlined'` by default, the template is unchanged, and every new rule is scoped to `.lc-accordion--plain`. The compiled stylesheet before the plain block is byte-identical to 3.22.4; the 90 story shots of `lc-accordion` and `lc-accordion-group` are hash-identical. `--lc-accordion-header-padding` and `--lc-accordion-body-padding` still win in plain; set only block values there.
- With `prefers-reduced-motion`, the plain form runs no transition at all (the other variants keep today's shortened ones).

### Migration

- If you drew this look yourself, replace `variant="flat"` and an interim `style="--lc-accordion-header-padding: 0.875rem 0; --lc-accordion-body-padding: 0.875rem 0 1rem"` with `variant="plain"`. The interim values equal the plain `md` defaults, so leftovers render the same.

### Known

- `--lc-accordion-header-bleed: 0` (unitless) removes the focus ring and the hover fill; the SCSS comment says so, the JSDoc of `variant` and the docs bullet do not yet.
- In an `overflow-x: auto` box with 0 inline padding, a plain accordion scrolls 8 px sideways (the bleed box); with 8 px of inline padding it does not.

## [3.22.4] - 2026-11-02

Seven contrast and target gaps that 3.21.1 left open now reach WCAG 2.2 AA in both themes, in six components. No API breaks.

### Fixed

- **`lc-notification-center` chips on an unread row**: the chips paint their tint over an opaque `--color-surface`, so the teal row no longer shows through. Dark „High“ 3.67 → 5.55, low and category 3.76 → 5.99, urgent 5.91 → 8.37, the same on every row of the panel gradient. Light colours are unchanged (5.52 / 10.97 / 5.30).
- **`lc-progress-ring` arcs** use the progress-bar inks (`--color-on-<status>-subtle`, secondary `--color-secondary-600`). Against the track, light success 2.47 → 4.81, warning 2.05 → 5.47, secondary 2.83 → 4.19, error 7.62 → 11.43, info 5.60 → 9.22. Dark success 8.43 → 6.15 and warning 8.81 → 5.60 get slightly darker.
- **`lc-diff-viewer`**: line numbers use `--color-text-secondary` and the line tints `--color-success-subtle` / `--color-error-subtle`. Numbers light added 3.88 → 6.91, removed 2.93 → 6.58, dark added 4.12 → 6.86; the `+` 3.52 → 4.85 (light). Light diffs are paler, as in dark (dark tints unchanged).
- **`lc-card` `badgeVariant="primary"`** uses the `lc-badge` primary pair with a `--color-primary-500` border: text 3.12 → 8.48 (light, selected card), border 1.37 → 3.75 (light) / 1.82 → 6.87 (dark). Dark text is unchanged (5.79).
- **`lc-log-viewer` level pills** have a 40 px tall hit area (WCAG 2.5.8 by size). The visible pill and the toolbar keep their size.
- **`lc-dependency-viewer`**: `uses` reads `--color-text-tertiary`, `extends` `--color-on-primary-subtle` (edge, arrow, label, legend). Labels `uses` 1.47 → 5.83 (light) / 2.28 → 6.70 (dark), `extends` 1.89 → 9.13 / 3.95 → 9.12; lines ≥ 3.75 / 4.76. Dash styles are unchanged.
- **`lc-log-viewer` text has no `opacity` any more.** Line number, time and source use `--color-text-secondary` (time/source 3.21 → 5.60 light, 4.43 → 8.29 dark). On debug lines they, the debug level, the line count and the search placeholder use `--color-text-tertiary` (debug level 2.53 → 5.34 / 3.25 → 6.12; debug-line meta 1.94 → 5.34 / 2.58 → 6.12). Terminal: `#a6adc8` for meta and debug text (numbers 2.20, time 3.64 → 5.85), `#9399b2` for the debug level and debug-line meta (2.97 → 5.28), line count and placeholder 6.21. Level colours are unchanged.
- Stories: Charts/Progress Ring "All Colors", Feedback/Notification Center "Priority On Unread Rows", Components/Card "Primary Badge States", Data Display/LogViewer "Text Hierarchy", Data Display/Dependency Viewer "All Relation Types".

### Compatibility

- No API breaks and no new token: no input, output, slot, class, `--lc-*` hook or default changed; `--color-success/-error/-warning/-info` and their `-default` steps keep their values. Selectors keep their specificity; the log pills gain `position: relative` and an empty `::before`. A consumer rule on `.lc-diff__line--added` still wins. 96 of 360 story shots of the six components change colour only; 258 are pixel-identical.

### Known

- To follow: notification message/time on unread rows in dark 4.23; the `depends` label 2.53 (light) and the neutral tree lines; the progress-bar secondary fill 2.83 (light); the 28 px log tool buttons. The log search match in dark also covers debug lines (3.25) and the terminal (3.29).
- The log viewer's `.ansi-gray` spans: light 2.60, terminal 3.35 (pre-existing; debug lines no longer dim them).
- In the progress ring (dark), secondary and info arcs are 1.07:1 apart; the value text carries the number.

## [3.22.3] - 2026-11-02

`lc-description-list` drops the browser's `<dd>` margin, so a short value stays on one line beside its term at 360 px. No API breaks.

### Fixed

- **`lc-description-list` term and value have no browser margin**: the value (`<dd class="lc-dl__value">`) kept the browser's `margin-inline-start: 40px` on top of the row gap, so term and value were at least 72 px apart instead of 32 px. Short values such as „nicht eingerichtet“ and „seit 02.11.2026“ wrapped to two lines at 360 px. Now `.lc-dl__term` and `.lc-dl__value` have `margin: 0` and the row gap is the only space: in a 262 px list (an outlined `lc-card padding="lg"` in `lc-app-page` at 360 px) all six rows of the story sit on one line, and the list is 227 px tall instead of 290. With `leaders` the dotted line runs to 8 px from the value (was 48). In the `stacked` layout the value is flush left with the term (it was indented 40 px). Long unbroken values still wrap: an e-mail address at 360 px keeps 2 lines and gets 238 px instead of 198.
- Story: Components/Description List "Short values at a phone width".

### Compatibility

- No API breaks: no input, output, class, hook or markup changed. Lists whose values already fitted beside the 40 px render pixel-identical (`rows`, dashed separator and wide value-suffix rows: 16 of 36 description-list story shots at 360, 1024 and 1280 px, light and dark). The other 20 change as described above.
- A consumer rule `::ng-deep dd.lc-dl__value { margin: 0 }` sets the same value and stays harmless.

### Migration

- If you removed the margin yourself, drop the `::ng-deep dd.lc-dl__value { margin: 0 }` workaround.

## [3.22.2] - 2026-11-02

`lc-skeleton` applies a percentage `width` once, so `width="30%"` is 30 % of the line. No API breaks.

### Fixed

- **`lc-skeleton` applies a percentage `width` once, to the host**: the host and the inner fill both took the width, so a percentage resolved against the already-shrunk host: `width="30%"` drew 9 % of the line and `60%` drew 36 %. Now the host takes the width and the fill always spans it: `30%` is 30 %, `60%` is 60 %, and `calc(100% - 2rem)` is exact too. In a 294 px card row (360 px) `60%` / `30%` with `justify-content: space-between` measure 176.4 / 88.2 px and the second ends at the row's right edge (3.22.1: 105.8 / 26.5 px). The inline width is in the prerendered HTML, so the proportions hold before JavaScript.
- Stories: Feedback/Skeleton "Percentage widths" (a loading card); "Table Rows Loading" spaces its columns with `space-between` instead of a 16 px gap, which no longer fits beside 100 % of percentages.

### Compatibility

- No API breaks: no input, default, class or hook changed. The fill's inline `width` is now always `100%`; a test that reads `.lc-skeleton`'s `style.width` sees `100%` instead of the input.
- `px`, `rem` and the defaults (`100%`, a circle's `40px`) render byte-identical (36 story shots at 360, 1024 and 1280 px, light and dark).
- Percentage widths now draw what they say. Placeholders tuned around the bug (`50%` to get 25 %, a wrapper `div` holding the percentage) can be simplified. A row whose percentages plus its `gap` exceed 100 % now overflows visibly; the hosts already did before: use `justify-content: space-between` instead of a gap.

## [3.22.1] - 2026-11-02

`lc-stat-trend` keeps a space between its label, value and change in the text, so a KPI tile built as a clickable `lc-card` passes the accessible-name check. No API breaks.

### Fixed

- **`lc-stat-trend` keeps a space between label, value and change in its text**: label and value sat in two blocks with no text between them, so tools reading the DOM text got „Gesamtkosten Plan 2026571.000,00 €“. axe-core 4.14 `label-content-name-mismatch` (WCAG 2.5.3 Label in Name) failed every KPI tile built as `lc-card [clickable]="true"` named „Gesamtkosten Plan 2026: 571.000,00 €. Herkunft anzeigen“, because no name could contain the glued text. Now the text reads „Gesamtkosten Plan 2026 571.000,00 € ↑ +3,1 %“ and the tile passes. The spaces get no box: nothing moves and nothing extra is announced (68 story shots hash-identical at 360, 1024 and 1280 px, light, dark and forced colours).
- Naming a clickable tile: its `ariaLabel` holds the visible text in order (label, value, change, then the sparkline's name if there is one); other words („Herkunft anzeigen“, the sentiment words) go before or after that run. A sparkline's generated name („Sparkline: 10 points, …“) counts as content of the card, so a tile with a sparkline repeats it in the name.
- Story: Charts/Stat Trend "Inside a clickable card" (EN, DE, long German label with sentiment).

### Compatibility

- No API breaks: no input, class or style changed, and the pill's own text (`"↑ +3.1% "`, `"↑ +3,1 %, gestiegen, ungünstig"`) is as before. The tile's raw `textContent` gains up to three spaces; a test that compares it unnormalised sees them.

### Migration

- If your tests exclude `label-content-name-mismatch` on a KPI tile, drop the exclusion.

### Known

- In a row of KPI tiles the icon's x position depends on the label length, because `.lc-stat-trend` is `inline-flex` and shrinks to its content. Unchanged since 3.22.0; fixing it would change every existing stat-trend rendering, so it needs its own request.

## [3.22.0] - 2026-11-02

The magnifier, `lock` and `device-tablet` are in the inline set, and `lc-search-input` and `lc-log-viewer` register every glyph they draw, so an app with `unregistered: 'placeholder'` no longer sees "?" in them. No API breaks.

### Added

- **Inline icons `search` (alias `magnifying-glass`), `lock` (aliases `lock-closed`, `locked`) and `device-tablet`** (a private entry „Nur für dich“, a device list) and the constants `ICON_SEARCH`, `ICON_LOCK`, `ICON_DEVICE_TABLET` with their `_SOLID` glyphs: no request, prerendered. Also inline now, for the kit's own components: `player-play`, `player-pause`, `clipboard` (alias `clipboard-document`) and `arrow-down`, with `ICON_PLAYER_PLAY`, `ICON_PLAYER_PAUSE`, `ICON_CLIPBOARD`, `ICON_ARROW_DOWN` (+ `_SOLID` except `arrow-down`, which Tabler has no filled glyph for). `BUNDLED_ICONS` holds 150 (was 137). A constant names the glyph key, so there is no `ICON_MAGNIFYING_GLASS`.
- Stories: Components/Icon "Search, Lock and Tablet Icons" and "Lock and Tablet, Registered (placeholder mode)"; Form/Search Input and Data Display/LogViewer "App Registers No Icons".

### Fixed

- **`lc-search-input` draws its magnifier with `provideLcIcons(…, { unregistered: 'placeholder' })`**: it registers `ICON_SEARCH` itself; before, it showed the placeholder "?". Same for `lc-notification-center` and `lc-filter-bar`, which contain it.
- **`lc-log-viewer`** registers pause/play, clipboard, both magnifiers and jump-to-bottom (only the trash before); `lc-code-block` and `lc-copy-field` their clipboard, `lc-kanban-board` the low-priority `arrow-down`, `lc-tree-view` the `.lock` file glyph.

### Compatibility

- No API breaks; no input, style or layout changed. The artwork is the Tabler glyph the assets delivered, so pixels are equal (122 story shots hash-identical); the server HTML now contains these glyphs, and under the default `'load'` they render without a request.
- With `unregistered: 'placeholder'`, an app that draws `magnifying-glass`/`search`, `lock`/`lock-closed`/`locked`, `device-tablet`, `player-play`, `player-pause`, `clipboard`/`clipboard-document` or `arrow-down` **itself** must now register the constant: these names were fetched before. The console warning names the constant.
- Size (raw / gzip, before → after): the lazy kit icon set 62,788 → 66,928 B / 12,792 → 13,306 B; the `icons` entry, which apps importing `BUNDLED_ICONS` pay for, 75,141 → 80,417 B / 14,963 → 15,650 B; `lc-icon`'s key index (`icon` entry) 32,710 → 32,843 B / 9,558 → 9,588 B. A constant costs 231–398 B raw only when imported: `ICON_SEARCH` 283, `ICON_LOCK` 381, `ICON_DEVICE_TABLET` 355. Using `lc-search-input` adds `ICON_SEARCH`; `lc-log-viewer` 1,597 B raw (five constants).

### Known

- `lc-log-viewer` stories: `color-contrast` on `.lc-log-viewer__line-count` and the dimmed debug lines and timestamps, `scrollable-region-focusable` on `.lc-log-viewer__content`, and at 360 px the "10 errors"/"10 warnings" pills wrap to two lines (pre-existing; review nit 5).
- Story "Icon constants" at 1280 px: three long names (`ICON_EXCLAMATION_TRIANGLE_SOLID`, `ICON_PRESENTATION_CHART_LINE_SOLID`, `ICON_ARROW_TRENDING_DOWN_SOLID`) run into the next column. Docs only (review nit 4).

### Migration

- With `unregistered: 'placeholder'`, replace a local `lock` with `ICON_LOCK` and register `ICON_DEVICE_TABLET` where you draw it. A local `magnifying-glass` can go (`lc-search-input` draws it); register `ICON_SEARCH` only where the app draws the magnifier itself.

## [3.21.1] - 2026-11-02

Status colours used as text, icons and fills reach WCAG 2.2 AA in both themes in twelve components (follow-up of 3.20), and the terminal variant of `lc-log-viewer` finally uses its own level colours. No API breaks.

### Fixed

- **Status colours as text, icons and fills now reach WCAG 2.2 AA in both themes** (follow-up of 3.20): the status foreground of twelve components uses its ink `--color-on-<status>-subtle` instead of the fill `--color-<status>` or `--color-<status>-default`, as the toast and alert icons since 3.20. Old → new on the element's real background, light / dark:
  - `lc-notification-center`: priority chips high 1.96 → 5.52 (L), urgent 1.98 → 8.37 (D); type icons success 2.72 → 5.29 and warning 2.25 → 6.02 (L), lowest 4.83 (D, warning on an unread row). The raw hex fallbacks of the icons are gone.
  - `lc-card` status chips success 2.32 → 4.85, warning 1.96 → 5.52 (L), error 1.98 → 8.37 (D).
  - `lc-markdown` mermaid error text 2.05 → 8.68 (D).
  - `lc-status-dot` done 2.72 → 5.29, wait 2.25 → 6.02 (L), blocked 2.05 → 8.68 (D).
  - `lc-pipeline` warning node 2.25 → 6.02 (L), error node 2.05 → 8.68 (D), border and glyph; the check on a complete node 1.89 → 9.12 (D).
  - `lc-file-upload` remove × on hover 1.70 → 7.21 (D).
  - `lc-rating` filled and half star 2.25 → 6.02 (L).
  - `lc-log-viewer` warn level 2.06 → 5.50 (L); level pills no longer sit at 60 % opacity (warn 1.53 → 5.25 L, 4.62 → 5.55 D); the pressed pill shows a 1 px ring in its ink (forced colours: a 2 px `Highlight` outline). In the terminal variant the level colours now use the terminal's own palette in both themes (the rule never matched, so they followed the page theme): light info 2.65 → 7.78, warn 6.43 → 11.43, error 1.70 → 6.19, debug 2.81 → 5.81; dark 10.10 → 7.78, 10.11 → 11.43, 7.21 → 6.19, 6.36 → 5.81. These are the level colours before the line's opacity; see Known.
  - `lc-diff-viewer` stats add 2.60 → 5.06, `+` marker 1.81 → 3.52 (L).
  - `lc-dependency-viewer` edges, arrows, edge labels, legend, node borders and detail dots: lowest 3.52 (L, success border on its node), was 1.81.
  - `lc-kanban-board` priority icons low 2.72 → 5.29, high 2.25 → 6.02 (L); over-limit count 4.22 → 6.33 (L).
  - `lc-progress-bar` status fills against the track: success 2.47 → 4.81, warning 2.05 → 5.47 (L), error 1.83 → 7.76, info 2.50 → 9.51 (D), linear and circular.
- Story Data Display/Money "Number Column": the tip now says that a `formatMoney(...).text` string has no spoken text, so prefer `lc-money` in a cell template.

### Compatibility

- No API breaks: no input, output, selector, `--lc-*` hook or default changed, and every selector keeps its specificity, so your overrides still win. Exception: in the terminal variant, a level-colour override needs `.lc-log-viewer--terminal .lc-log-viewer__line--<level> .lc-log-viewer__level` (0,3,0). `--color-success/-error/-warning/-info` and their steps are unchanged; the rails, line tints and node fills keep them. Status text and icons get darker in light; in dark they get lighter where the fill was used, and slightly darker (still at least 4.83:1) where the light step `-default` was used (notification icons, log warn level, diff add, dependency viewer, kanban). In light, the card and notification chips sit on the opaque `--color-<status>-subtle` tint (dark is unchanged). Layout is unchanged.

### Known

- `lc-notification-center`: the high chip on an unread row in dark stays at 3.67–4.26:1 (the dark warning ink equals the old fill); read rows reach 4.60.
- `lc-log-viewer`: debug lines (60 % opacity), timestamps and sources (50 %) and line numbers (30 %) are dimmed with `opacity`, so their effective contrast stays below 4.5:1. The debug ratios above are the level colour before the line's opacity; effective: log 2.53 L / 3.25 D, terminal 2.97 (was 1.82 L / 3.18 D). Follow-up.

## [3.21.0] - 2026-11-02

`lc-bar-chart` for a ranking in a card: category labels as wrapping HTML text (`labelLayout="wrap"`), and a bar that shows text from its data item (`valueText`, `formatValue(value, item)`). No API breaks.

### Added

- **`lc-bar-chart labelLayout="wrap"`**: category labels as HTML text that wraps and follows the text size, instead of one line of SVG text in a fixed 40 px band. A horizontal chart becomes a ranking: per bar the label and its value on one line (the value moves under the label when both don't fit), and below them the bar across the full width. The longest bar fills the width; `height`, `barGap` and `showGrid` don't apply. At 360 px in `lc-card padding="md"` (294 px content), three labels of up to 17 characters show in full on one line each, the values end at the card's content edge, and the bars are 294 / 169.1 / 73.3 px; at 200 % text the value takes 2 lines and nothing scrolls. „Betriebsmittelverwaltung Standort Nord“ puts its value on its own line at 360 px and hyphenates to 3 lines at 200 % (needs `lang`). With negative values every bar grows from a zero line that shows as a 1 px tick 3 px above and below the bar (6 px at 200 % text), in `--color-text-tertiary` (5.84:1 light / 6.71:1 dark on the card); the sign is in the value text. A vertical chart keeps its plot and wraps each label within its column under the chart: no overlap at 360 px (gaps 20.5 px; 9.3 / 11 px at 200 %). Known limit: at 200 % text in a 360 px card each of three columns has 56 px for its label, so words break inside (a long label takes 5 lines; the full names stay in the accessible name); for long names on narrow cards use a horizontal `'wrap'` chart. The bars are percentages of their track, so the rows are final in the prerendered HTML. Text contrast on the card: 17.74 / 15.85:1 (rows), 7.56 / 11.16:1 (column labels); in forced colours the bars are Highlight and the zero line CanvasText. CSS hooks `--lc-bar-chart-bar-size` (default `0.75rem`) and `--lc-bar-chart-row-gap` (default `var(--spacing-4)`).
- **`BarChartItem.valueText` and `formatValue(value, item)`** (same gap): a bar can show „313.000,00 · 54,8 %“ with the share from the data, as the item's `valueText` (shown as given, never formatted) or through a formatter that reads the item (`BarChartValueFormatter`, exported; axis ticks pass no item). The generated aria label reads the same text per bar; an explicit `ariaLabel` still wins; an empty `valueText` shows no value.
- Stories: Charts/Bar Chart "Ranking In A Card" (German, 360 px card), "Ranking In A Card English", "Ranking Long Labels", "Ranking Negative Values", "Wrapped Column Labels".

### Fixed

- Story Charts/Bar Chart "Custom Format" now receives its formatter and shows "42%" instead of "0.42".

### Compatibility

- No API breaks: one optional input (default `'axis'`), one optional item field and an optional second formatter argument. With `'axis'` the SVG is byte-identical to 3.20 (every bar-chart story at 360/1024/1280 px in both themes). `formatValue` is typed `BarChartValueFormatter` = `(value: number, item?: BarChartItem) => string`: one-argument formatters, `Intl.NumberFormat#format` and `String` work unchanged. A formatter whose second parameter means something else, such as `(v: number, digits?: number) => …`, now receives the item there, and TypeScript flags it under `strict`. A formatter that returns `''` now leaves the label alone in the generated aria label (before: the label and a trailing space).

### Known

- At 200 % text in a 360 px card, a vertical `labelLayout="wrap"` chart with three columns breaks long words inside the word (see Added); use the horizontal ranking for long names.
- In the horizontal ranking with negative values, a large `--lc-bar-chart-bar-size` (from about `2rem`) makes the zero tick, which is 25 % of the bar size, touch the label ink above or below it (at `1.5rem` it reaches 2 px into the value line box, 0.4 px clear of the ink; with `--lc-bar-chart-row-gap: 0px` as well it can touch an ascender at the zero position). The tick is decorative and every value is in the text. A cap on the tick follows if someone needs it.

## [3.20.0] - 2026-11-01

`lc-money` and `formatMoney` without the currency symbol, and variant icons that reach 3:1 in `lc-toast` and `lc-alert`. No API breaks.

### Added

- **`lc-money showCurrency` and `formatMoney(…, { showCurrency })`**: `false` leaves the currency symbol and the space that belongs to it out of the visible amount, for a list or table column whose header already names the unit („Kosten in €“). `formatMoney(-4217, 'EUR', { locale: 'de-DE', showCurrency: false })` returns `{ text: '−42,17', spoken: 'minus 42,17 Euro' }`. Digits, grouping, sign, minor units (JPY 0, KWD 3) and tabular figures stay, and the spoken text keeps the currency, so a screen reader still hears „minus 42,17 Euro“. The symbol is taken out of `Intl`'s parts, never by trimming the string: symbol-after (de-DE; fr-FR keeps its U+202F grouping), symbol-before (en-US, en-GB) and symbol-before-with-space locales (nl-NL `€ −42,17` → `−42,17`, de-CH) leave no stray space, checked over 1,596 locales × 6 currencies × 4 `signDisplay` values × 4 amounts (153,216 cases). Also in the prerendered HTML. Default `true`: the output is unchanged. In a cell template, `<lc-money … [showCurrency]="false" />` replaces the page's own `Intl.NumberFormat` and its hidden „Euro“. A `formatMoney(…).text` string in a table `formatter` has no spoken text, so keep the hidden word there.
- Story: Data Display/Money "Number Column" (a German and an English `lc-table`, "Kosten in €" / "Cost in €"): at 360 px `1.111,11` and `8.888,88` are both 60.03 px wide, no amount wraps or is cut, 0 axe violations.

### Fixed

- **`lc-toast` and `lc-alert` variant icons** (the 3.19.2 Known entry; WCAG 1.4.11): the icon uses its variant's ink `--color-on-<variant>-subtle` (the text and icon colour of the status tints) instead of the fill `--color-<variant>`. Lowest contrast on the toast gradient, light: success 2.60 → 5.07, warning 2.16 → 5.77, error 8.03 → 12.05, info 5.91 → 9.72; dark: success 5.27 → 6.97, error 1.71 → 7.21, info 2.32 → 8.83, warning 6.35 (unchanged, the dark ink is the fill). `lc-alert` on its tint over the lowest surface, light: success 2.25 → 4.38, warning 1.86 → 4.98, error 5.90 → 8.85, info 4.50 → 7.41; dark: success 4.34 → 5.74, error 1.72 → 7.24, info 2.05 → 7.80, warning 4.97 (unchanged). The 3.19.2 note missed toast warning in light (2.16:1). `lc-error-display` renders `lc-alert` and gets the same icons. The toast's 4 px rail, the alert tint and border, the text, the × and the layout are unchanged: the shots are hash-identical once the old icon colour is put back. `--color-success/error/warning/info` are unchanged. In forced colours the icons take the system colour.

### Compatibility

- No API breaks: one new optional input and option, default `true`, output unchanged. The variant icons of `lc-toast` and `lc-alert` are darker in light and lighter in dark (dark warning unchanged). The selectors are unchanged (`.lc-toast--<variant> .lc-toast__icon`, `.lc-alert--<variant> .lc-alert__icon`, 0-2-0, global). To keep the old fill, set `color: var(--color-<variant>)` with a selector of at least 0-3-0, for example `.lc-toast.lc-toast--warning .lc-toast__icon`.

### Known

- The Number Column story description (served by the MCP) says screen readers hear the currency in every cell, then tips `formatMoney(…).text` in a `formatter`. That string has no spoken text, so the unit is then only in the column header; prefer `lc-money` in a cell template. The story text follows in the next release.

## [3.19.2] - 2026-10-31

Fixes to 3.19.1: toast close colour, a notification-center note, the German drawer story. No API breaks.

### Fixed

- **`lc-toast` close button** (WCAG 1.4.11): the × and its focus ring now use `--color-text-secondary`, the colour of the toast's action button. Before, they took the browser's black `buttontext`. Contrast on the toast gradient: 7.56 / 7.23:1 in light and 9.26 / 11.16:1 in dark (was 1.47 / 1.22:1 in dark); at least 6.02:1 (light) and 7.82:1 (dark) on the hover tints. This holds for a toast placed directly and in `lc-toast-outlet`. Size (44 × 44), position and layout are unchanged: the shots are hash-identical once the old colour is put back. In forced colours the × and the ring follow the system colours.
- Stories: Feedback/Drawer "German Heading" now has a German body, so `lang="de"` on `lc-drawer` marks only German text.
- 3.19.1 note corrected: white on the old notification-center level fills went as low as 1.44:1 (Warning, dark), not 1.89:1.

### Compatibility

- No API breaks, no new input. The toast × is now grey (#4b5563) in light and light grey (#c4d2d9) in dark instead of black, in `lc-toast-outlet` too. The kit's toast styles are added after your global stylesheet, so a plain `.lc-toast__close` rule there (0,1,0) now loses; use a stronger selector such as `lc-toast .lc-toast__close`. Before 3.19.2 such a rule beat the browser colour, so an app that patched the black × gets the kit grey without notice.

### Known

- **`lc-toast` variant icons** are below 3:1 on the toast gradient: error 1.71 to 2.06:1 and info 2.32 to 2.80:1 in dark, success 2.60 to 2.72:1 in light (both gradient ends). The icon is decorative and the message text carries the meaning; `lc-alert` uses the same colours. Present since 3.19.0, to be handled kit-wide in a follow-up.

## [3.19.1] - 2026-10-31

Fixes to 3.19: toast wrapping and width, drawer close targets, notification-center contrast, unlabelled icons. No API breaks.

### Changed

- **`lc-toast` placed directly**: it is now the block card its stylesheet always meant, at most 400 px wide with an 8 px bottom margin (the `:host` rule never applied under `ViewEncapsulation.None`; a toast was `display: inline` and 1248 px wide at 1280). Toasts in `lc-toast-outlet` keep their sizes (hash-identical).
- **`lc-notification-center` filter chips and badge**: the pressed chip, for every level, is `--color-primary-fill` with `--color-on-primary`, 6.21:1 in both themes (white on the old level fills was as low as 1.89:1; Error and Info already passed in light), with a `--color-primary-500` rim (4.18 / 7.58:1) and a Highlight outline in forced colours; the unread badge is `--color-error-fill` / `--color-on-error`, 8.39:1 (was 1.99:1 dark). axe `color-contrast` 24 → 0 shots.
- **`lc-drawer` close button**: 32 × 32 → 44 × 44 px in its old slot; the header stays 65 px and the icon where it was. A long heading wraps and hyphenates instead of running under the button.

### Fixed

- **`lc-toast` message**: a long German compound breaks at a syllable with a hyphen ("Benachrichti-/gungseinstellun-/gen gespeichert." at 360 px, needs `lang`); short English words stay whole.
- **Decorative icons** in `lc-log-viewer` (6), `lc-document-viewer` (9), `lc-gallery` (7), `lc-combobox` (3), `lc-file-upload` (3) and `lc-field-group` (1): each sits in a named button or beside its text; axe `svg-img-alt` 84 → 0 shots.
- Stories: Feedback/Drawer "Filter Panel" and "Large Form" show a label above each `lc-select` and name it with `ariaLabel` (axe `aria-input-field-name` 0); new story Feedback/Drawer "German Heading".

### Compatibility

- No API breaks, no new input. A toast placed directly is now at most 400 px wide and has 8 px below it; to fill the parent, give it a class: `.my-toast { max-width: none }` (the kit rule's specificity is 0,0,3). A pressed notification-center chip no longer takes its level's colour.

### Known

- **`lc-toast` close button** in dark: the × has no `color` rule and takes the browser default (black), 1.47:1 and 1.22:1 on the toast gradient, and its focus ring too (WCAG 1.4.11). Present since 3.19.0; the fix changes the outlet stories and comes in its own release.
- Story Feedback/Drawer "German Heading" sets `lang="de"` on `lc-drawer`, so its English body text is also marked German (story only).

## [3.19.0] - 2026-10-31

Fixes to 3.15 to 3.18: table cell classes and pagination, toast tap targets, decorative icons, menu danger contrast. No API breaks.

### Added

- **`lc-table pageSizeLabel`** (sources page): the text after the number in each page-size option, default `'/ page'`; German `pageSizeLabel="/ Seite"` gives "10 / Seite".
- Stories: Data Display/Table "Pagination Sizes"; Feedback/Toast "With Action"; Feedback/Drawer "Without Heading".

### Fixed

- **`TableColumn.cellClass`**: a class colour or font size now applies to its cells (the kit's cell defaults have zero specificity); `cellStyle` still wins over the class. Cells without a class look as before.
- **`lc-table` pagination**: the page-size select has no clear (×) control any more (it sat over "5 / page" at 1280); previous and next are 32/40/44 px like the select, with a 44 px tap area and a 2 px focus ring; the row wraps, so the page stays 360 px wide at 360 px and 200 % text (was 546 px).
- **`lc-toast`** (Service Call): close 28 × 28 → 44 × 44, action 94 × 29 → 93.7 × 44 px; the toast keeps its size (328 × 78 at 360 px). A long word breaks inside the message.
- **`lc-drawer`, `lc-notification-center`**: the close, empty-state and item icons are decorative; axe `svg-img-alt` 11 → 0 stories.
- **`lc-menu` danger item**: `--color-text-error` text, 2.06 → 7.21:1 dark (at least 6.37 focused), 8.03 → 12.05:1 light; the hover tint is `--color-error-subtle`.

### Compatibility

- No API breaks; `pageSizeLabel` is optional. A `cellClass` colour or font size set before 3.19, and any consumer rule on table body cells by element, now shows. The pagination gains a `lc-table-pagination__pager` wrapper and a `lc-table-pagination--<size>` class; the × (which emptied the select while the page size stayed) is gone. The empty-state cell stays text-primary (its secondary colour never applied).

### Known issues (open, not part of 3.19)

- **`lc-toast` message** breaks a long German compound after a letter without a hyphen (`overflow-wrap` only; `hyphens: auto` as in `lc-alert` would change wrapped lines and needs its own baseline compare).
- **`lc-toast` host**: `:host { display: block; max-width: 400px }` has no effect under `ViewEncapsulation.None`; a standalone toast in a block parent is `display: inline` and spans the container.
- **`lc-drawer` close** button is 32 × 32 px (the 44 px target of `lc-modal` and `lc-toast` is still to come).
- **axe**: `color-contrast` on `.lc-nc__filter` in `lc-notification-center`, `aria-input-field-name` in drawer form stories (both older than 3.19); about 30 `lc-icon` sites in log-viewer, document-viewer, gallery, combobox, file-upload and field-group have neither `decorative` nor `ariaLabel`.

## [3.18.0] - 2026-10-31

A page of data sources: a "More" entry on request in the bottom bar, and a modal close button that axe accepts. No API breaks.

### Added

- **`lc-bottom-nav showMore`** (a bar with fixed slots: two destinations plus "Mehr"): ends the bar with the "More" entry (`moreLabel`, `moreIcon`, and `moreRoute` or `moreClick`) even when every destination fits. "More" takes one of the `maxItems` entries, so with `showMore` the first `maxItems − 1` destinations stay and any others move behind it, as on overflow. "More" is current on `moreRoute` and its sub-pages (`/mehr/berichte`). Three entries at 360 px: 114 × 64 px docked, 102.67 × 64 px floating; labels 7.56:1 light, 11.16:1 dark. Instead of your own "Mehr" item, bind `[showMore]` where a role has targets beyond the bar, with `moreLabel="Mehr" moreRoute="/mehr"`, and keep `[maxItems]="5"`. "Mehr" is current on `/mehr` and its sub-pages; keep mapping other pages reached through "Mehr" (such as `/berichte/kosten`) to `/mehr` in `activeRoute`.
- Stories: Navigation/Bottom Nav "Show More", "Show More (German, floating)", "Show More with Fixed Slots". *Default* and *Finance Destination* now show the docked bar they describe.

### Fixed

- **`lc-modal` close button**: the `x-mark` icon is decorative (`aria-hidden="true"`, no `role="img"`), so axe no longer reports `svg-img-alt` (WCAG 1.1.1) with a modal open; the button keeps its name from `closeAriaLabel`. `lc-confirm-dialog` gets the same fix. Looks as before (40 of 40 screenshots identical, 0 axe violations in 10 modal and confirm-dialog stories). An exclusion of `.lc-modal__close svg` in your accessibility tests can go.

### Compatibility

- No API breaks. `showMore` defaults to `false`, and the bar renders as in 3.17 (Jest pins it). A test that finds the modal close icon by `role="img"` now finds it by `aria-hidden="true"`.

## [3.17.0] - 2026-10-31

A page of data sources: end-aligned number columns, a loading button that keeps focus, progress bars under reduced motion and forced colours, readable list badges, and the toast call documented. No API breaks.

### Added

- **`TableColumn.align: 'start' | 'end'`** (sources table from 1280 px): `end` aligns header and cells at the end edge with tabular figures ("1.111" and "8.888" both 38.7 px); a sorted end header puts the arrow 8 px before the label, so the label stays flush with the figures. Works with `paginate`, `actions`, `cellClass` and prerendering.
- Stories: Data Display/Table "Number Columns"; Components/Button "Loading Keeps Focus"; Feedback/Progress Bar "Indeterminate Sizes"; Data Display/List "Status Badges"; Feedback/Toast Outlet "Service Call" and a page on `ToastService.show()` (all options, the one outlet, the announcement).

### Changed

- **`lc-button loading`** (the source card's load button): the button stays focusable with `aria-disabled="true"` and `aria-busy="true"` instead of the native `disabled`; click, Enter and Space are ignored and a form isn't submitted. It looks as before (148 of 148 screenshots identical); the focus ring stays visible (≥ 3.39:1). Announcing the result is the page's job.

### Fixed

- `lc-table actionsAlign`: the "Aktionen" header now ends where the buttons end (Known in 3.16); the "Betrag" headers of the Clickable Rows and Hidden Caption stories are flush with the amounts.
- `lc-progress-bar indeterminate`: under `prefers-reduced-motion` a static striped full bar and a dashed ring; under `forced-colors` Highlight fill, CanvasText outline, GrayText ring track.
- `lc-list` badges: success 3.53 → 4.85:1 light, 1.87 → 5.17:1 dark; warning 3.23 → 5.52 / 2.07 → 4.61; error dark 1.13 → 7.17 (the `lc-badge` pairs).
- `lc-toast` icons are decorative (`aria-hidden`); the message is the announcement.

### Compatibility

- No API breaks. A test that expects `disabled` on a loading `lc-button` now finds `aria-disabled="true"`; `disabled` itself is still native. Defaults render as in 3.16 (Jest pins the DOM); the screenshot diffs are the 4 table, 1 progress and 4 list stories named above.
- `TableColumn.cellClass`: a colour or font size set by the class loses to the kit's cell rule (as in earlier versions); set them with `cellStyle`. The JSDoc now says so.
- Consumer check (AOT, strictTemplates, prerender) passes on Angular 22.

### Known

- `TableColumn.cellClass` colour and font size never apply (pre-existing; use `cellStyle`). Data Display/Table "With Cell Formatting and Styling" renders the success, warning and danger cells in the text colour.
- `lc-table` pagination (pre-existing): "/ page" is hard-coded English; the select's clear button sits over the page-size value (20 × 20 px over "5 / page" at 1280); previous and next are 28 × 28 px (< 44 px); the controls row is 546 px wide at 360 px with 200 % text.
- `lc-toast` close (28 × 28 px) and action (94 × 29 px) are smaller than 44 px.
- Data Display/List "Status Badges": the error badge keeps its 100 fill and reads heavier than the success and warning badges, which moved to the pale subtle fills (intended; no new look for a pair that passed).
- A follow-up request after 3.17 covers the table `cellClass`, the pagination and the toast targets.

## [3.16.0] - 2026-10-31

The parts for a settings page with amounts: a money display, switch help text, keyboard table rows with a caption, equal answers on the next-step card, real link rows in lists, and the wallet and bank icons in the inline set. One new entry point, `@lifecorner/angular-ui-kit/money`. No API breaks.

### Added

- **`lc-money`** (`@lifecorner/angular-ui-kit/money`): `amountMinor` (integer minor units, exact up to ±9,007,199,254,740,991), `currency` (ISO 4217 minor units: EUR 2, JPY 0, KWD 3), `locale` (default `''` = the app's `LOCALE_ID`), `signDisplay`, `minusLabel` / `plusLabel`. Shows `−42,17 €` (U+2212, no-break space) with tabular figures (1.111,11 € and 8.888,88 € both 81.42 px), never wraps, is a `dir` isolate and inherits the colour. Screen readers hear „minus 42,17 Euro“ once. `formatMoney()` gives the same text and words for table formatters. Prerendered before JavaScript.
- **`lc-switch helpText`** (a settings page, a sharing choice): a description below the label, linked by `aria-describedby`; 7.56 / 11.16:1 (light / dark).
- **`lc-table clickable`**, **`caption`**, **`showCaption`** (a table of bookings from 1024 px): rows become tab stops, Enter and Space emit `rowClick`, and controls inside a row never do. The caption names the table (36 px, or visually hidden). Ring 2 px `--color-primary-500`, ≥ 3.76:1 on every row fill, `Highlight` in forced colours.
- **`lc-next-step-card actionsStyle="equal"`** (a question card with two equal answers): both answers are outline primary at `actionSize="lg"` (48.5 px), primary first; `announce` and disabled reasons are kept.
- **`ListItem.href`** and **`linkClick`**: the row is a real `<a href>` (≥ 44 px, middle click, new tab). `linkClick` reports plain clicks for `router.navigateByUrl`. An `href` row renders no `action`; a disabled one stays a plain row.
- **Inline icons `wallet`, `building-bank`, `shield-lock`** (bottom nav, sidenav, connect cards) and the constants `ICON_WALLET`, `ICON_BUILDING_BANK`, `ICON_SHIELD_LOCK`, `ICON_SHIELD_LOCK_SOLID`: no request, prerendered. The lazy inline set grows by 1,771 B raw (4,417 → 4,613 B gzip); constants cost only when registered. `wallet` and `building-bank` have no filled glyph (`variant="solid"` shows the placeholder).
- Stories: Form/Switch "With Help Text", "Help Text Sizes And Positions", "Help Text At 200 Text"; Data Display/Table "Clickable Rows", "Hidden Caption"; Data Display/Money (5 stories); Feedback/Next Step Card "Equal Answers" (3); Data Display/List "Link Rows", "Link Rows Small", "Link Rows With Router"; Components/Icon "Finance Icons"; Navigation/Bottom Nav and Sidenav "Finance Destination".

### Changed

- Labelled `lc-switch` rows are at least 44 px high (`--lc-switch-min-height`, default `var(--size-min-touch-height)`; `0` restores the 3.15 rows of 21 / 24 / 28 px). This is the only intended visual change: 7 switch stories are taller.
- The table row focus ring applies to every variant: tree rows in default and bordered tables had none.

### Compatibility

- No API breaks: every input is optional and defaults render as in 3.15 (Jest pins the DOM). 294 of 328 screenshots of 82 switch, card, icon, table, nav, list, density and app-shell stories are identical; the rest are the 28 taller switch shots and 6 random-data table shots.
- Consumer check (AOT, strictTemplates, prerender) passes on Angular 22.

### Known

- Stories only: in Data Display/Table "Clickable Rows" and "Hidden Caption" the "Betrag" header is left-aligned while the amounts end at the right (the kit's header rule wins over the story class); in Data Display/Money "Sign Display" the page is 364 px wide at 360 px and the „€“ of the third column is cut at the edge. The components are not affected.
- `lc-table actionsAlign="end"` (pre-existing): the "Aktionen" header text does not end where the buttons end (about 134 px apart at 1280), because the kit's scoped header rule beats the alignment class. A fix is planned with the table `align` input.
- The bottom-nav "Finance Destination" story is 376 px wide at 360 px (the phone frame plus padding, as in every phone-frame story).
- Not verified with a real screen reader: the spoken text of `lc-money` is checked with axe's text model only.

## [3.15.0] - 2026-10-30

State pages ("no role yet", "sign-in failed") line up with the header without local CSS: `lc-app-page` takes the header's padding and a set top spacing, `lc-empty-state` gets a primary icon and a larger message, `lc-avatar` a person fallback, outline buttons a primary tone, and `--lc-sidenav-*` hooks work when set on a layout wrapper. No API breaks.

### Added

- **`lc-app-page paddingX`** (`'default'` | `'header'`, default `'default'`): `'header'` uses `lc-header`'s padding, so the page title starts where the header title does (x 16 / 24 / 24 at 360 / 1024 / 1280). The hooks `--lc-app-page-padding-x`, `--lc-app-page-padding-top`, `--lc-app-page-gap` and `--lc-app-page-aside-width` are documented with their defaults; set your own per-breakpoint values in a media query (a fixed 16 / 32 px does not line up with the header's 24 px).
- **`paddingTop` on `lc-app-page` and `lc-page-header`** (`'default'` | `'none'` | `'sm'` | `'md'`, default `'default'`): `lc-app-page paddingTop="md"` with `lc-page-header paddingTop="none"` puts the h1 16 px below the header (y 80) at every width; a skeleton in the breadcrumbs slot starts at the same y.
- **`lc-empty-state iconTone`** (`'neutral'` | `'primary'`): a 48 px primary circle with a 24 px icon, 7.85 / 9.68:1 (light / dark). **`messageSize`** (`'sm'` | `'md'`): the message at 16 / 24 px, 16 px below the icon and 24 px above the action.
- **`lc-avatar fallback`** (`'initials'` | `'person'`) and **`lc-header userAvatarFallback`**: without a name, or when the image fails, a person glyph on the neutral disc at 60 % of the size, 7.00 / 6.10:1, still named "Avatar" unless decorative. A name still shows its initials.
- **`tone` on `lc-button` and `a[lcButton]`** (`'neutral'` | `'primary'`, default `'neutral'`, outline only): primary text ≥ 7.86:1 on the page and the land tints, border ≥ 5.34:1, hover 7.85 / 10.57:1, pressed 6.71 / 6.71:1. Other variants ignore it.
- Stories: Layout/App Shell "State Page Aligned", "State Page Loading", "Page Padding Per Breakpoint"; Layout/Page Header "Padding Top"; Feedback/Empty State "Primary Tone", "State Page"; Data Display/Avatar "Person Fallback"; Navigation/Header "Avatar Person Fallback"; Components/Button and Button Link "Outline Primary Tone"; Navigation/Sidenav Placeholder "Hooks On An Ancestor".

### Fixed

- **`--lc-sidenav-*` hooks set on an ancestor reach `lc-sidenav` and `lc-sidenav-placeholder`**. The host declared its own defaults, so a value on the layout wrapper was ignored. Now `--lc-sidenav-bg: var(--color-primary-fill-active)` on a wrapper gives #0d353d with `theme` dark, light and auto, for both components; a value on the element still wins (#1a6a79), and both win over `theme`. Without hooks the colours are unchanged.

### Compatibility

- No API breaks: every new input is optional and renders as before (Jest pins the default DOM). 676 screenshots of 138 unchanged shell, header, page-header, empty-state, avatar, button and sidenav stories are identical apart from known noise.
- `--lc-sidenav-*` rules an app set on an ancestor before, which had no effect, now apply: check such rules.
- For a rail colour use the theme-stable `--color-primary-fill*` and `--color-on-primary`: the `--color-primary-100…900` scale inverts in dark.
- Consumer check (AOT, strictTemplates, prerender) passes on Angular 22.

### Known

- `lc-empty-state messageSize="md"`: a very long unbreakable heading word (for example a 31-letter German compound at 20 px) is wider than the container at 320 px and overflows by about 10 px on each side; it fits at 360 px. The `size="lg"` heading behaves the same.
- The default (neutral) outline button's hover in dark is white on #a3d5df, 1.60:1 (pre-existing, unchanged here).
- The `--danger` item of `lc-menu` (for example "Abmelden" in the header's user menu) is 2.06:1 in dark, 8.39:1 in light (pre-existing, unchanged here; a follow-up request will fix it).

## [3.14.0] - 2026-10-30

A sidebar-first shell: `lc-app-shell navPlacement="full-height"` runs the side navigation from the top to the bottom of the viewport, `lc-sidenav` shows a text brand and a collapse button, the shell background hooks are documented, and `lc-stat-trend` colours a change by its meaning. No API breaks.

### Added

- **`lc-app-shell navPlacement`** (`'below-header'` | `'full-height'`, default `'below-header'`). From 1024 px the nav is 240 × 900 at the top left (280 at 1920), stays at top 0 while the page scrolls, and the header starts beside it (x 240). Put the brand at the top of the rail (`lc-sidenav brandName` or `showLogo`, `logoSize` matching the header's `size`) and turn the header's logo off: the first item then sits at y 112, as below the header. The footer spans the full width with its content beside the nav; the horizon runs under a transparent nav. Below 1024 px both placements render the same (measured at 360 and 768); an empty nav falls back to one column. CSS only, holds in prerendered HTML.
- **`lc-sidenav` text brand**: `brandName`, `brandIcon` (or the first letter), `brandHref` (default `routerLink="/"`), `brandAriaLabel`. One home link, 44 px high, a 32 px tile on the icon column, the name in at most two lines (German names at 240 px: two lines, no overflow); it never toggles. Collapsed: the tile, with the name as tooltip and accessible name. In the drawer it shares the 64 px block with the close button.
- **`lc-sidenav showCollapseToggle`** and **`expandAriaLabel`**: a 44 × 44 button at the bottom of a docked rail that collapses and expands it (labels `collapseAriaLabel` / `expandAriaLabel`, focus stays).
- Hooks `--lc-sidenav-brand-tile-bg`, `--lc-sidenav-brand-tile-fg` (default `--color-primary-fill` / `--color-on-primary`) and `--lc-sidenav-active-indicator` (default `--color-primary-500`; `#208497` on a `theme="light"` rail). A petrol rail (`--lc-sidenav-bg: var(--color-primary-fill-active)`) measures text 8.51, name 12.1, active item 6.21, tile 6.21, focus ring 3.02 / 6.97 (light / dark).
- **`lc-stat-trend sentiment`** (`'positive'` | `'negative'` | `'neutral'`, default unset) and **`labels`**: the colour and the default sparkline follow the meaning, the arrow the direction ("Costs +3.1 %" negative = red). With a sentiment, screen readers hear "+3.1%, up, unfavourable" (German via `labels`: "+3,1 %, gestiegen, ungünstig").
- **Documented:** `--lc-app-shell-bg` (default `var(--color-background)`) and `--lc-app-shell-bg-image` (default `var(--app-background-image, none)`) in the JSDoc, the app-shell docs and Colors › Page sky, with the land gradient example.
- Stories: Layout/App Shell "Full Height Nav", "Full Height Nav Horizon", "Tinted Background"; Navigation/Sidenav "Text Brand", "Text Brand Collapsed Vs Expanded", "Text Brand German", "Text Brand Drawer German"; Charts/Stat Trend "Costs", "Sentiment".

### Fixed

- **`lc-sidenav theme` no longer overrides the app's hooks.** `theme="dark"` plus `--lc-sidenav-bg` on `lc-sidenav` stayed #070e15; the theme values are now private host variables that every `--lc-sidenav-*` hook reads first. The collapsed-rail badge ring now follows `theme`.
- **A `theme="light"` sidenav keeps visible focus rings and current-item bar on a dark page.** They took the page's `--color-primary-500` (#84c7d4): ring 1.89:1 on the white rail, bar 1.76:1 on the current item. A light rail now uses #208497 on any page: ring 4.37:1, bar 4.06:1. `theme="dark"` and `"auto"` are unchanged (dark rail 4.44 / 3.98 on a light page, 10.25 / 9.2 on a dark one).
- **`lc-stat-trend` pills meet AA.** Up was 2.33:1 (light), down 1.98:1 (dark); now positive / up 4.85 · 6.25, negative / down 10.98 · 8.38, neutral 6.87 · 9.97 (light · dark).

### Compatibility

- No API breaks: every new input is optional and renders as before (Jest pins the default DOM, including the stat-trend text node). Of 270 screenshots of the shell, header, sidenav and stat-trend stories, only the stat-trend pills (42) and three collapsed-rail stories differ, as intended: the badge ring follows `theme`, and on a dark page the light rail's bar and focus ring are #208497.
- For a theme-stable brand colour use `--color-primary-fill*` and `--color-on-primary`: the `--color-primary-100…900` scale inverts in dark.
- Consumer check (AOT, strictTemplates, prerender) passes on Angular 21.0, 21.2, 22.0 and 22.2.

### Known

- With `navPlacement="full-height"` the header's logo is off, so below 1024 px, where the rail is hidden, no brand shows. The consuming app decides the phone header until the kit offers a way to keep the header logo below 1024 px only.
- Because the brand sits in the rail, the header's `title` should name the page, not the product. The "Full Height Nav Horizon" story still repeats the product name in the header and the rail, and the brand block's bottom divider (1 px) ends at the rail edge under a header without a border. Both are story/docs polish for a later release.

## [3.13.1] - 2026-10-27

`lc-alert` fits a narrow container: below 16rem of inner width it switches to a narrow layout, and long words hyphenate or break instead of leaving the box. No API breaks.

### Fixed

- **`lc-alert` in a narrow container** (a German error in `lc-next-step-card` `[slot='body']` at 320 px and 200 % text). The alert was 123 px wide there, and "Nicht eingetragen" ran 111.4 px past the alert box (EN "Not registered" 87.5 px). Now no text leaves the alert in DE, EN or without `lang` (0 px; the page stays 320 px wide). When the space inside the border is below 16rem (alerts under 258 px at 100 % text, 514 px at 200 %), the alert uses a narrow layout like `lc-next-step-card`:
  - The icon shares the first row with the title. A title whose longest word doesn't fit beside the icon moves below it.
  - The message and the actions take the full width below, starting at the inner edge. Inline buttons, text links (3.12) and stacked actions (3.3) all line up there, and their labels break within the line.
  - The padding is one density step smaller (`--lc-density-padding-sm`: 12 px, 24 px at 200 %).
  - Title and message use `overflow-wrap: break-word` and `hyphens: auto`. Hyphens need the page's `lang` (`<html lang="de">`); without one, a word wider than the line breaks without a hyphen.
  - The × stays at the end of the first row, the same size as before.

  DOM, roles and focus order are unchanged. In a 240 px side column at 100 % text a plain alert is 96 px tall (was 118.5).

### Added

- Stories: Feedback/Alert "Narrow Container at 200 % Text", "Narrow Layout (phone at 200 % text)", "Narrow Layout in a Side Column (100 % text)".

### Compatibility

- No API breaks: no new input, slot, type or hook. Alerts at or above the threshold render as before: of 162 screenshots of the 27 stories that show an alert, the only alert change is the density docs' 51.3 px alerts at 360 px, which now use the narrow layout.
- Every `lc-alert` is now a size container (`container: lc-alert / inline-size`; before, only stacked and text-link alerts were). In a shrink-to-fit box (`inline-block`, a float, an absolutely positioned box without a width, `width: fit-content`, a grid `auto` / `max-content` track) the alert no longer takes its width from its text, so give that box a width. A `position: fixed` descendant is placed relative to the alert, and the alert has no baseline for `align-items: baseline`.
- Screenshot tests: the containment can change the anti-aliasing of text elsewhere on the page (seen on a breadcrumb beside the density docs' alerts). No box moves (0 of 249 measured).

### Known

- The wide layout (16rem and up) is unchanged, so long words there still depend on the available width. At 320 px and 100 % text, a long compound title such as "Benachrichtigungseinstellungen" in a 288 px dismissible alert runs 24 px under the ×. Word breaking in the wide layout is a follow-up.
- Between 258 px and about 400 px at 100 % text, an inline button action still narrows the text column (61.7 px in a 288 px alert), as in 3.13.0. `actionsLayout="stacked"` avoids it.
- In the narrow layout the stacked `lg` button labels break at the last letter that fits, not between syllables (for example "einrichte|n" at 360 px and 200 % text). Nothing leaves the box. A hyphenation hook for the narrow rows is a follow-up.
- The × of a dismissible alert sets no `color`, so in the dark theme it takes the browser's button text colour (about 1.26:1 on the info fill). Pre-existing since before 3.13.0; a fix follows in a patch.

## [3.13.0] - 2026-10-25

`lc-input` keeps its height when it shows an error, and the new `inverse` button variant gives a link button a visible boundary on the dark `lc-hero` bands. No API breaks.

### Added

- **`variant="inverse"` on `lc-button` and `a[lcButton]`**: a white pill with dark ink (`#0d353d`) and a white focus ring for dark, coloured or image backgrounds that don't follow the theme, such as the default `lc-hero` bands; the same in both themes. On the teal (`primary`) band, under the hero body's 85 % opacity at the band's light end: label 9.28:1, fill 3.62:1, ring 3.62:1 (hover 8.69 / 3.39, active 8.11 / 3.16). Before, no variant had a boundary there (every fill reached 1.00:1, the ring 1.00 light / 2.06 dark). It also passes on the neutral, info, accent-purple and accent-violet bands, not on secondary, success, warning, accent-orange or light backgrounds. CSS hook `--lc-button-inverse-fg` (default `#0d353d`) sets the ink. In forced colours the border is `ButtonText` (`LinkText` on links) and the ring `Highlight`. With `size="lg"` (48.5 px), a 37-character German label wraps onto two lines at 360 px (320 × 71 px) without horizontal scroll and stays on one from 1024 px.
- Stories: Components/Button and Components/Button Link "Inverse", Layout/Hero "Band Link", Form/Input "Error Keeps the Height".

### Changed

- **`lc-input`: the field container's error-state class is `input-invalid`** (was `input-error`). The message keeps `<p class="input-error">`, now documented as its stable class. CSS on `.input-container.input-error` must use `.input-container.input-invalid`.

### Fixed

- **`lc-input` no longer grows when it shows an error**. The container shared the message's class and took its `flex: 1`: xs 24 → 28, sm 32 → 35, md 40 → 42, lg 44 → 49 px. Now xs 24, sm 32, md 40, lg 44 px idle, in error and in error with focus (360 and 1280 px, light and dark). Border, focus outline, message colour, 12 px size and `role="alert"` are unchanged.

### Compatibility

- No API breaks: `ButtonVariant` gains `'inverse'`, nothing is removed, defaults render as before. Of 300 screenshots (button, button link, hero, input, email input, and the error stories of alert, password and verification-code input) 280 are identical; 20 differ only because an error field shown at load is 2 px shorter, so the content below it moves up.
- `lc-password-input` and `lc-verification-code-input` were not affected (own class names).

## [3.12.0] - 2026-10-25

Contact form fields keep their ids, field errors under a summary stay quiet, the required `*` is decorative with one gap, and `lc-alert` takes a text link as its action. No API breaks.

### Added

- **`controlId` on `lc-input` and `lc-textarea`**: the native control's id; the label `for`, `<id>-error`, `<id>-helper` (and `lc-input`'s `<id>-label`) and `aria-describedby` derive from it. An error summary can link to a field (`<a href="#contact-email">` focuses it), and prerendered pages are the same in every build: two builds of a consumer app gave a byte-identical page, and all 15 field ids were unchanged after hydration. Unset: `lc-input-<n>` / `lc-textarea-<n>` in creation order (`lc-input` ids no longer have a random part); the server keeps counting across prerendered routes, so set `controlId` on prerendered pages.
- **`announceError`** on both, default `true`: `false` drops only `role="alert"` from the error; it stays visible and in `aria-describedby`, and the control keeps `aria-invalid`. Under an `lc-alert` error summary a 422 page now has one alert instead of three.
- **`lc-alert`: a text link in `slot="action"`**, e.g. the address on a 503 / 429 page: `<a slot="action" href="mailto:…">` gets a 44 × 44 px target (was an inline link about 16 px high), link colour (≥ 4.78:1 light, ≥ 9.47:1 dark on all four variants), an underline (thicker on hover) and the focus ring. Inline it sits right of the text (up to half the row) and drops below it under 576 px of alert width; a long German address wraps without horizontal scroll at 360 px, also at 200 % text. `a[lcButton]` keeps its button look.
- Stories: Form/Input "Error Summary", "Required Asterisk"; Form/Textarea "Error without Alert Role"; Feedback/Alert "Link Action", "Link Action, Stacked". In "Error Summary" the links are `a[lcButton] variant="link"` (44 px targets).

### Changed

- **The `*` of `lc-input` is decorative**: `aria-hidden`, no `aria-label`, as in `lc-textarea`. The field's name is its label ("E-Mail-Adresse", was "E-Mail-Adresse required"); the native `required` state is announced once, in the screen reader's language.
- **One `*` gap**: 4 px (`--spacing-1`) in both fields at every size (was 5.69 px in `lc-input`, 3.69 px in `lc-textarea`), and the `*` can no longer wrap onto a line by itself.
- `requiredAriaLabel` (both) is deprecated and has no effect (`lc-textarea` never used it). It is kept so bindings compile.

### Fixed

- `lc-alert` stacked actions with an icon line up with the text at 200 % text (the indent is the 24 px icon, was `1.5rem`, 24 px too far); identical at 100 %.

### Compatibility

- No API breaks: new inputs are optional and their defaults render as before, except the `*` (name and gap above). `inputId`, `textareaId`, `errorId` and `helperId` are getters now; reading them is unchanged. Of 200 existing screenshots (alert, input, email-input, textarea) 168 are identical; the other 32 differ only where a `*` moved.
- Tests that match a required `lc-input` by `{ name: '… required' }` need the label alone. Don't rely on the format of generated ids.

### Migration

- In a contact form: `controlId="contact-email"` / `"contact-message"` on the fields, `[announceError]="false"` under the summary, the address as `<a slot="action">` in the 503 / 429 alert; drop `requiredAriaLabel`.

## [3.11.5] - 2026-10-23

The remaining eight components name their controls with the text they show (axe-core 4.14 `label-content-name-mismatch`, WCAG 2.5.3 Label in Name). No API breaks.

### Fixed

- **`lc-header` context button**: named `contextAriaLabel`, a comma and the label and name it shows: "Context info, Customer Halmgrund Housing" (was "Context info"); DE "Kunde, Wohnbau Halmgrund". The tooltip with the full name (`title`) moved from the button to the name text, so it no longer competes with the accessible name.
- **`lc-stepper` steps**: the description and the optional label are part of the name, "Step 2 of 3: Profile, Set up your profile" (was "Step 2 of 3: Profile", with the description as `aria-describedby`); DE "Schritt 2 von 4: Persönliche Angaben, Bitte geben Sie Ihre vollständige Anschrift ein". The step number is drawn by CSS from `data-step`, so it is no longer text inside the button.
- **`lc-pagination` with localised labels**: "Vorherige Seite, Zurück" / "Nächste Seite, Weiter" (was "Vorherige Seite" / "Nächste Seite"). The English defaults are unchanged ("Previous page" already contains "Previous").
- **`lc-calendar` week view**: each column header is named with its visible label plus the day's month and year, "Mo., 19. Oktober 2026" (was "Montag, 19. Oktober 2026"); en-US "19 Mon October 2026" (was "Monday, October 19, 2026"). A week across two months names each day with its own month. Month and day views are unchanged.
- **`lc-rich-text-editor` toolbar**: buttons that show a word or number carry it: "Heading 1, H1" to "Heading 3, H3", "Ordered List, 1." (DE "Überschrift 1, H1", "Nummerierte Liste, 1."); the tooltip shows the same text. Single-letter and symbol buttons (B, I, U, S, •, ", <>, { }, link, image, rule) keep "Bold", "Fett" and so on: WCAG 2.5.3 treats them like icons, and axe reports them as "incomplete", not as violations.
- **`lc-gallery` items with `showCaptions`**: "Photo 1, Sunset over the lake" (was "Photo 1"); DE "Bild 3, Sonnenuntergang am See". When the caption already contains the alt text, the caption alone. Without captions the name is unchanged.
- **`lc-accordion` with an `lcAccordionHeader` template and `ariaLabel` or `title`**: the header button and its panel are named by the label and the template's text, "Pipeline run, Item One Complete 12:04" (was "Item one details", an `aria-label` that hid the visible text), through `aria-labelledby`. Plain-title headers and rich headers without a label are unchanged.
- **`lc-file-upload` drop zone**: hint, accepted types and maximum size, "Upload your documents (PDF, PNG, JPG), Accepted: .pdf,.png,.jpg,.jpeg, Max: 5.0 MB" (was the hint alone); DE "Dateien hierher ziehen oder zum Auswählen klicken, Erlaubt: .pdf, Max.: 10.0 MB". Without `accept` and `maxSizeBytes` the name is unchanged.
- Visible text parts now have a space between them in the DOM (header label and name, stepper description and "Optional", file-upload lines), so names no longer run together ("TenantAcme Corp").
- axe-core 4.14.0 over the whole Storybook (899 stories, 360 and 1280 px, light and dark): `label-content-name-mismatch` in 0 stories (was 31 at 1280 px and 23 at 360 px); no other rule changed. The kit's tests now run axe-core 4.14 on all eight components.

### Compatibility

- No API breaks: same inputs, outputs, selectors and exports. Only accessible names change (`aria-label`, `aria-labelledby`, where `title` sits), and all 372 screenshots of the eight components (plus three sidenav stories with a header; 360 / 1024 / 1280 px, light and dark) are identical to 3.11.4.
- Tests that match a name exactly need the new name (`{ name: 'Vorherige Seite' }` → `'Vorherige Seite, Zurück'`). Queries on the start of the name keep matching (`/^Vorherige Seite/`, `startsWith('Step 2 of 3: Profile')`), except the calendar week headers (the name now starts with the visible text) and gallery items whose caption contains the alt text.
- `lc-stepper` buttons no longer have `aria-describedby`; in prerendered HTML the number is `<span class="lc-stepper__number" data-step="1">` without text.
- `lc-accordion` rich headers: the label (`ariaLabel` or `title`) now starts the name and the template's text follows. If your label only repeats the template ("Item one" over "Item One …"), the name stutters ("Item one, Item One Complete 12:04"); remove the label, or keep only context the template doesn't show ("Pipeline run"). The 3.11.4 docs advised setting one on every `lcAccordionHeader`.
- In your own `lcAccordionHeader` template, put `&ngsp;` between text elements (Angular removes plain whitespace between tags), or the name runs the parts together ("Item OneComplete").
- No known axe-core 4.14 `label-content-name-mismatch` hits remain in the kit. The 31 stories that failed at 1280 px before (23 at 360 px) pass now: the same sweep reports none.
- New internal entry `@lifecorner/angular-ui-kit/internal/a11y` (used by the components, not public API).

### Migration

- None required. Update exact-name assertions as above.

## [3.11.4] - 2026-10-23

The avatar account button is named with the initials it shows (axe-core 4.14). No API breaks.

### Fixed

- **`lc-header` `userMenuTrigger="avatar"`: the button's name contains its initials** (WCAG 2.5.3 Label in Name): it is named `userMenuAriaLabel`, a comma and the initials the avatar shows, "Menü für Nora Castellan, NC" / "Menu for Nora Castellan, NC" (was "Menü für Nora Castellan", which axe-core 4.14 fails as `label-content-name-mismatch`, now under `wcag21a`). Voice-control users can say "NC"; screen readers announce the person's name once, purpose first. Nothing is appended for the "?" of a missing name or when the label already holds the initials as a word ("Menu for Al Lee"); an empty label gives the initials alone. The name is the same with a photo, loaded or broken, and is in the prerendered HTML.
- **Header and menu icons are decorative** (`svg-img-alt`, WCAG 1.1.1): the hamburger, theme, user and chevron icons of `lc-header` and the item icons of `lc-menu` are `aria-hidden` instead of unnamed `<svg role="img">`.
- axe-core 4.14.0 on the header stories (both triggers, EN and DE, menu open, light and dark, 360 and 1280 px): 0 violations in 24 runs; the kit's tests now run axe-core 4.14 on the header.

### Compatibility

- No API breaks: same inputs, outputs and exports; only the avatar trigger's `aria-label` and the icons' ARIA attributes change, and 126 of 132 header, app-shell, avatar, list and chat screenshots are identical (the other 6 differ in the chat story's clock times). The icon trigger's name is unchanged. Queries on the start of the name keep matching (`/^Menü für/`, `startsWith('Menu for ')`); exact-name checks need `, <initials>`.
- Still failing axe-core 4.14's `label-content-name-mismatch` (follow-up): `lc-header`'s context button, `lc-stepper` steps, `lc-pagination` with localised labels, `lc-calendar` week columns, the `lc-rich-text-editor` toolbar, `lc-gallery` items, `lc-accordion` rich headers, the `lc-file-upload` drop zone. None holds an `lc-avatar`.

### Migration

- If you held `@axe-core/playwright` back at 4.13, lift the hold with this bump; update exact-name assertions to `…, <initials>`.

## [3.11.3] - 2026-10-23

Edu's "comforts" pose looks worried instead of angry. No API breaks.

### Fixed

- **`lc-character pose="comforts"` (Tröstet) is worried, no longer angry**: the inner ends of both brows now sit 3 units above the outer ends (in 3.11.2 they sat 1.5 units below, so the brows sloped down toward the centre and, with the down-turned mouth, Edu frowned). The mouth is a soft curve that dips 0.6 units (it rose 0.6 before). After the −8° head tilt the inner ends sit 4.0 (left) and 1.9 (right) units above the outer ends, 3.9 / 1.8 px at 96 px. The tilt, the reaching arm, the eyes, the colours and the box are unchanged; the dark drawing follows the rule, and `CHARACTER_SVG.comforts` / `CHARACTER_SVG_COMFORTS` carry the new drawing. Contrast is unchanged (brows and mouth `#0c1722` on the head: 2.91 light, 9.56 dark).
- **No pose frowns**: all 14 poses were checked. Only `comforts`, `discovered` (both brows raised) and `connection-paused` (one brow arched, "hm?") draw brows, and only `comforts` broke the rule; a test now checks every drawing, light and dark.

### Compatibility

- No API breaks: same inputs, exports, selector and file names. Only the three paths of `comforts-light.svg` / `comforts-dark.svg` changed (+4 bytes each); the other 26 drawings and their strings are byte-identical to 3.11.2. Of 144 character, horizon and app-shell screenshots (360 / 1024 / 1280, light and dark), only the 24 that show `comforts` differ from 3.11.2.
- The file names are unchanged: if you serve `assets/character/comforts-*.svg` with a long cache lifetime, the old drawing can show until the cache revalidates.

### Migration

- An error page that avoided `comforts` can use it again. If you keep a copy of the drawing, update it from the kit: the kit file is the source for this pose.

## [3.11.2] - 2026-10-23

Intrinsic image size for lc-logo and lc-avatar, lazy loading for lc-character and lc-avatar, and buttons that no longer grow on load. No API breaks.

### Added

- **`loading` on `lc-character`** (`'eager' | 'lazy'`, default `'eager'`, type `CharacterLoading`): `lazy` writes `loading="lazy"` on every drawing, for Edu below the fold such as on the horizon. In `colorMode="auto"` the browser then fetches only the drawing of the current theme. `eager` writes no attribute, as before.
- **`loading` on `lc-avatar`** (same values, type `AvatarLoading`): `lazy` writes `loading="lazy"` on the image, for an avatar below the fold (the person card). The initials still replace an image that fails.
- **`srcWidth` / `srcHeight` and `emblemSrcWidth` / `emblemSrcHeight` on `lc-logo`** (default unset): the intrinsic size of your own `src` / `darkSrc` and `emblemSrc` / `darkEmblemSrc` files, written as the `<img>` `width` / `height` when both of a pair are set (`srcWidth="160"` works too). Without them a custom logo has no size attributes, as before.

### Fixed

- **Built-in `lc-logo` images carry `width` and `height`**: the lockup 485 × 100 (the file's own size) at every size, the emblem the size's px squared (24, 32, 48, 64, 96), on the light and the dark image. The browser now reserves the logo's box before the SVG arrives: pending box = loaded box at every size (lockup 116.391 / 155.188 / 232.797 / 310.391 / 465.594 × 24 / 32 / 48 / 64 / 96 px; before, it was 0 px wide until the file loaded). The loaded logo is the same size as in 3.11.1 (360 / 1280 px, light and dark), also inside `lc-header`.
- **`lc-avatar` images carry `width` and `height`**: the size's px (xs 24, sm 32, md 40, lg 48, xl 64). CSS still sizes the circle, so the rendered avatar is unchanged; at 200 % text the box grows and the attributes only give the 1:1 ratio.
- **`.btn` animates only `color`, `background-color`, `border-color` and `box-shadow`**, 150 ms ease-in-out as before. With `transition: all`, the first layout inside `lc-next-step-card` animated padding and font size, so the CTAs grew for 150 ms and the page height depended on timing (measured in 3.11.1: the card at 360 px still 216.38 px high in the first frame of a 242.38 px layout, +26 px over 150 ms). Now the first frame equals the frame 500 ms later (0 px) at 360 / 1024 / 1280 px, German and English. Hover, active and the shadow still animate.

### Compatibility

- No API breaks. Released as a patch, although it adds optional inputs. All 516 logo, avatar, avatar-group, character, button, button-link, next-step-card, header and sidenav screenshots (360 / 1024 / 1280, light and dark) are identical to 3.11.1.
- New default markup: built-in `lc-logo` images and every `lc-avatar` image now have `width` / `height`; `lc-character` and `lc-avatar` have no `loading` attribute unless you set `lazy`. A test that pins the exact attribute list of these images sees the two new attributes. `lc-character` and `lc-avatar` now bind the image source as an attribute after `loading` (same URL sanitisation), so a lazy image is never requested before the browser knows it is lazy.
- Buttons: the focus outline, the disabled / loading opacity, padding and font size now change at once instead of fading over 150 ms.
- `lc-header` and `lc-sidenav` don't forward the four logo size inputs (built-in logos in them are sized), and `lc-avatar-group` and the header avatars don't forward `loading`; ask for a follow-up if you need either.
- The attributes are in the prerendered HTML (consumer check on Angular 21 and 22), with no inline style or script, so they hold under a strict CSP.

### Migration

- Drop a page-level `transition: none` on the CTA buttons. Set `loading="lazy"` on figures and avatars below the fold; a custom logo gets `srcWidth` / `srcHeight` (and the emblem pair) from its file.

## [3.11.1] - 2026-10-22

lc-icon under a strict style CSP, and lc-footer sections at 320 px with 200 % text. No API breaks.

### Fixed

- **`lc-icon` renders no `style` attribute**: the box size comes from the `icon-<size>` class (16 / 20 / 24 / 32 / 40 px) and the default colour from the stylesheet (`color: inherit`), so icons render under `style-src 'self'` without `unsafe-inline` or hashes. Before, every prerendered icon carried `style="width: 24px; height: 24px;"` on its box and `style="color: currentcolor;"` on its svg, which that CSP blocks. Prerendered pages of the consumer check (Angular 21 and 22): 29 icons on the broad page and every icon of the bundled set without `style=`; after hydration still none, boxes 24 × 24. Size and colour are unchanged (the icon takes its parent's text colour in both themes, CanvasText or LinkText in forced colours); 464 of 472 icon, next-step-card, empty-state, document-viewer, kanban, header and footer screenshots are identical to 3.11.0 (the 8 others show a random image).
- **`lc-footer` sections fit at 320 px with 200 % text** (WCAG 1.4.10): the column minimum is `min(10rem, 100%)`, so the sections stack in one 224 px column instead of a 320 px (10rem) column that scrolled the page sideways; a word wider than the column breaks inside the word ("Datenschutzerklärung"). Put a soft hyphen (U+00AD) into a compound to choose where. From 10rem up the columns are as before (1024 / 1280: 212 / 276 px × 4).

### Compatibility

- No API breaks. A custom `color` (`#FF5733`, `var(--…)`) is still the svg's inline colour, now set through CSSOM only, which a `style-src 'self'` CSP allows in the browser; in prerendered HTML it is a `style` attribute that such a CSP blocks until the app hydrates (the icon shows the parent's colour until then). Under a strict CSP, colour icons from your stylesheet: set `color` on `lc-icon` or its parent.
- Tests that read `container.style.width` or the default `svg.style.color` now get `''`: read the `icon-<size>` class, the svg's `width` attribute or the computed style. A rule of your own on the inner `.icon-container` that is more specific than (0,2,0) now applies (the inline size used to win). An equally specific global rule still loses, because the component style loads later.

### Migration

- A page-level rule that worked around the footer can go.

## [3.11.0] - 2026-10-22

Reflow at 200 % text on a phone for sign-in, overview and detail pages (WCAG 1.4.4, 1.4.10). No API breaks.

### Added

- **`wrap` on `lc-badge`** (default `false`): a sentence-like label wraps onto centred lines instead of running out of its container. The fixed height becomes a minimum height, lines are 1.25 high, and the badge is never wider than its container. With `rounded`, the corners keep the one-line pill radius (md: 14 px), so a second line isn't clipped. "Geschlossene Beta, nur mit Einladung" at 320 px / 200 % text: 288 px wide in a 288 px column, 2 lines, 91 px high. A label that fits looks as before (same width and height).
- **CSS hook `--lc-btn-overflow-wrap`** on `lc-button` and `a[lcButton]` (default `break-word`): `anywhere` lets a one-word label wider than its line break inside the word. Set it on wrapping rows and columns; in a non-wrapping row a one-word button would shrink with its neighbours ("Bearbeiten" 116.7 → 93.8 px), which is why it isn't the default.

### Fixed

- **`lc-page-header` titles stay on screen**: the title uses `overflow-wrap: anywhere`, so a word wider than the whole line breaks after hyphenation was tried. At 320 px / 200 % text a greeting with a 25-character name (+38 px) and a nine-letter title (+5 px) no longer overflow; the actions are never wider than the row and wrap below the title.
- **Footer links and page-header actions stay inside**: `lc-footer`'s bottom row, the page-header actions and the narrow next-step-card actions set `--lc-btn-overflow-wrap: anywhere`. A `link`/`lg` "Datenschutz" at 320 px / 200 % ran from x 8 to 312; it now spans the footer's 48–272 on two lines, with the focus ring at 45–275.
- **`lc-next-step-card` never breaks a title word**: below 30rem of card width the card is a wrapping row; when icon, gap and the title's longest word don't fit, the title moves below the icon at full width. "Nichts zu tun" at 360 px / 200 %: 216 px wide under the 96 px icon (it was 92 px beside it and broke inside "Nichts").

### Compatibility

- No API breaks. At 100 % text all 474 badge, button, button-link, footer, page-header and next-step-card screenshots (360 / 1024 / 1280, light and dark) are pixel-identical to 3.10.1.
- The new rules are plain CSS and hold in prerendered HTML; the `lc-badge--wrap` class is written by the server (Angular 21 and 22).

### Migration

- Remove your own wrap rules on `.lc-badge` (white-space, height, text-align, line-height) and set `[wrap]="true"` on a long badge; remove `overflow-wrap: anywhere` from a page title. In a footer, remove `max-width` and `overflow-wrap` from `.footer__bottom > a`; the padding rule stays yours.

## [3.10.1] - 2026-10-21

The signed-in shell at 200 % text on a phone. No API breaks.

### Fixed

- **`lc-header` no longer covers its brand**: the end content (end slot, theme button, context, account menu) is one group that takes the end of a second row when it doesn't fit beside the logo and the title's longest word. At 200 % text, 320 / 360 px: brand and account trigger never overlap (the wordmark ran 72.6 / 32.6 px under the avatar), the subtitle shows 168 / 208 px before "…" (was 40 / 80), and a signed-out header no longer widens the page (+10.8 px at 320). Focus order unchanged.
- **`lc-bottom-nav` labels no longer overlap or run together** at large text: their 8 px reach into neighbouring columns turns into a 4 px gutter from 150 % text, so at 200 % neighbouring labels keep at least 4.6 px apart (they overlapped by 8 px). Labels wrap with `overflow-wrap: anywhere` and hyphenate by `lang`; the pill fits a 54 px column (five floating items at 320 px). Item content is top-aligned, so every icon pill sits on one line even when labels wrap to different line counts (they were up to 48 px apart). The bar itself never widened the page: A page that is +19 / +59 px too wide moves a fixed bar; fix the page.
- **`lc-app-shell` keeps the bar's real height free**: at least 112 px plus the inset, the bar's height plus 40 px when it grows (measured in the browser). At 200 % with five German items the last block now ends 38 px above the bar (it was covered by 69.6 px). With `horizon` the land grows by what the bar is taller than 72 px.

### Compatibility

- No API breaks. At 100 % text, 184 of 192 header, bar and shell screenshots are pixel-identical to 3.10.0. Changed: a header whose title ran into its end items now wraps them (FullFeatured, TranslatedLabels at 360 px), the horizon's land grows under a bar with two-line labels (+12 px), and in a bar whose labels wrap to different line counts the pills move up into one line (one-line bars are unchanged).
- The header's end content (end slot, theme button, context, account menu) now sits in `div.lc-header__end`. A child selector such as `.lc-header > [slot='end']` no longer matches; use `.lc-header__end > [slot='end']` or a descendant selector.
- Before JavaScript (prerendering) the clearance is 112 px plus the inset, as before; `--lc-app-shell-bottom-clearance` still wins.

### Migration

- Remove interim header rules (brand `flex: 1 1 0` and wrap rules); a zero brand basis keeps the end group from wrapping.

## [3.10.0] - 2026-10-21

`lc-textarea` posts and pre-fills without JavaScript, for a contact form. No API breaks.

### Added

- **`name` and `value` on `lc-textarea`**: `name` sets the native `name` (unset = no attribute), so a plain `<form method="post">` sends the message without JavaScript. `value` is a model (`[value]` / `[(value)]`) and is written into the prerendered `<textarea>`, so the server's 422/429/503 pages keep the visitor's text. Text is escaped (`<`, `&`, `</textarea>` stay text) and a leading line break survives: posted with JavaScript disabled as `message=%0D%0AErste+Zeile%0D%0A…`, identical after hydration, on Angular 21 and 22.
- **`requiredIndicator`** (default `true`) and **`requiredAriaLabel`** (default `'required'`) on `lc-textarea`, as on `lc-input`. `false` hides the `*` and keeps `required` / `aria-required`. The `*` stays `aria-hidden`, so a screen reader says "required" once (the name stays the label, e.g. "Nachricht").

### Changed

- **`lc-textarea` `valueChange`** is the `value` model's output (same name and payload, still subscribable on the component). It now also emits when a form control or code sets a different text, as `lc-input` does; an input event that leaves the text unchanged no longer emits.

### Compatibility

- No API breaks. The default textarea renders the same attributes as 3.9; the 10 existing textarea stories are pixel-identical (60 of 60 screenshots).
- `TextareaComponent.valueChange` is now typed `OutputRef<string>` (was `OutputEmitterRef<string>`). `subscribe()` and `outputToObservable()` work unchanged, and the template output `(valueChange)` is the same. Only an `.emit()` on the component from outside no longer compiles; that was never a supported use.
- No change: `lc-input`'s `value` is in the prerendered `value` attribute, escaped (`Anna &quot;Ann&quot; &amp; Co`), on Angular 21 and 22.

### Migration

- In a contact form, bind `name="message"` and `[value]` on `lc-textarea`; no interim needed.

## [3.9.0] - 2026-10-20

The app shell, finer: slimmer horizon land, the footer on it without overrides, Edu on the shell's horizon, a 20 px second title, flush links and a container-driven skeleton height. No API breaks.

### Added

- **`[shell-horizon-figure]` on `lc-app-shell`**: Edu (`lc-character`, `<img alt="">`, `<picture>`, inline `<svg>`) on the shell's horizon line, placed like `.lc-horizon__figure` (64 · 96 · 128 px, 16 / 24 px left of the sun, feet on the line). The horizon is now `aria-hidden="true"`.
- **The shell footer on the land**: with `horizon`, `[shell-footer]` takes a row of its own below the horizon in `--color-land-3`, so the land grows by the footer: 245 / 150.5 / 158.5 px at 360 / 1024 / 1280 with a compact two-link footer, no `--lc-horizon-land` override. Footer links 6.03:1 light, 11.70:1 dark.
- **`size="secondary"` on `lc-page-header`** (a bilingual error page): a 20 px title (line 25 px) with the `compact` spacing, at `level` 1–3. Replaces the `--font-size-lg` interim pixel for pixel.
- **`flush` on `lc-button` and `a[lcButton]`** (account settings, sign-in): a `variant="link"` button without inline padding, the label at the content edge (48 px narrower at `lg`), height kept (46.5 px), at least 44 × 44 px. For a link at the end edge of a row (the code page's "Anders anmelden" with `justify="between"`), the CSS hook `--lc-btn-flush-align: end` (default `start`) puts the label and every wrapped line at that edge: both lines end at the row's edge at 360 px, where they stopped 84 / 62 px short before. It inherits, so set it on the link, the `lc-button` host or an ancestor. Replaces `padding-inline: 0` and `::ng-deep .btn`.
- **`--lc-skeleton-height`** (skeletons of tiles): the fill's height from CSS (container query, `cqi`), winning over `height`: tiles 88 px across, 59 px stacked below 21.5rem.

### Changed

- **`.lc-horizon` land from 1024 px**: 72 · 80 · 96 · 128 px at 1024 · 1280 · 1440 · 1920 (was 100 · 120 · 140 · 184). Phone (112 px) and sun radii unchanged.

### Compatibility

- No API breaks. A horizon relying on the defaults is lower from 1024 px; 252 of 276 screenshots are identical, the others are those stories at 1024 / 1280. In `lc-app-shell` with a `[shell-footer]`, `--lc-horizon-land` is now the land above the footer.

### Migration

- To keep 3.8's land: `--lc-horizon-land: 100px / 120px / 140px / 184px` from 1024 / 1280 / 1440 / 1920. In a shell with a footer, remove the footer's height from a `--lc-horizon-land` override. Interims for the shell's land, footer and figure can go.

## [3.8.0] - 2026-10-19

Edu, the LifeCorner brand character, as an image for app pages and websites. No API breaks.

### Added

- **Edu's character poses** (offline, empty and done pages, the horizon, a page
  band, an error page). 14 still poses (`hello`, `shows-the-way`, `happy`,
  `welcomes-member`, `resting`, `in-his-corner`, `comforts`, `all-done`, `calm`,
  `connects`, `discovered`, `thinking`, `connection-paused`, `see-you`), each
  with a light and a dark drawing, 1.0 to 1.7 KB, 100 × 100:
  - **Files** in `src/assets/character/<pose>-<light|dark>.svg`, also
    `@lifecorner/angular-ui-kit/assets/character/<file>` through `exports`
    (`<img>`, `<picture>`, Angular `assets`, bundler `loader`).
  - **`@lifecorner/angular-ui-kit/character-svg`**: `CHARACTER_SVG_<POSE>`
    (`.light`, `.dark`), `CHARACTER_SVG`, `CHARACTER_POSES`; plain TypeScript,
    Node imports it; unused poses tree-shake away.
  - **`lc-character`** in `@lifecorner/angular-ui-kit/character`: `pose`
    (default `calm`), `size` 48 · 64 (default) · 80 · 96 · 128, `colorMode`
    `auto` | `dark`, `ariaLabel`. Prerenders as two `<img>`; the root theme
    picks one (light, dark, system), no JavaScript. Decorative by default
    (`aria-hidden`); a square box sized by CSS, so nothing shifts.
    `--lc-character-size` sets it per breakpoint; files come from
    `LC_CHARACTER_BASE_PATH` (default `LC_LOGO_BASE_PATH` + `/character`).
- **`.lc-horizon__figure`**: Edu on the horizon line, 16 px (24 px from 1024)
  left of the sun, feet on the line; 64 · 96 · 128 px (`--lc-horizon-figure-size`,
  `--lc-horizon-figure-gap`). A block with him is at least max(sun + 22,
  figure + 8) px above the land (204 px instead of 192 px at 1024).
- **Contrast** (computed): light body 6.21:1 on white, 5.91:1 on
  `--color-background-low`; dark body 9.14:1 on the night sky; Hallo on the
  hero band 6.97:1 at its dark start to 3.01:1 at 75 %: keep his box's centre
  where t = (x + y) / (width + height) ≤ 0.75. A band's top-right corner is at
  t = w / (w + h) (0.88 on a 1280 × 168 band), so on a short, wide band stand
  him left of the right end, for example on a card's top-left corner
  (`left: 16px`: t 0.35 / 0.59 / 0.66 at 360 / 1024 / 1280).

### Compatibility

- No API breaks. New entries, files and an optional class; `lc-logo`, `lc-header`
  and `lc-empty-state` don't import the character (their code is byte-identical
  to 3.7.0), and a horizon without the figure renders as before (96 of 96
  screenshots identical).

## [3.7.0] - 2026-10-17

`lc-code-block`'s scrolling body is keyboard-reachable. No API breaks.

### Added

- **`regionLabel` on `lc-code-block`**: the accessible name of the code
  region. Unset or empty, the block uses `filename`, then `language`. Set a
  short, localised name that is unique on the page ("Befehl für das Terminal").
- **`wrap` on `lc-code-block`**: long lines wrap (`pre-wrap`, breaking anywhere
  if needed) instead of scrolling. A 400-character command fits 360 px (13 rows);
  the line number stays on the first row. A wrapped body is no tab stop.

### Fixed

- **A long line scrolls with the keyboard** (WCAG 2.1.1). A long
  command scrolled sideways with nothing focusable in it, and axe reported
  `scrollable-region-focusable` (serious). The body is now the block's only
  scroller and a tab stop after the copy button, with `role="region"` and a
  name, already in prerendered HTML; ←/→ scroll it. Focused, it shows an inset
  2 px `--color-primary-500` ring: 4.14:1 (light) and 9.56:1 (dark) on the
  block's `#0c1722`, `Highlight` in forced colors.

### Compatibility

- No API breaks. Both inputs are optional; with defaults every line, colour,
  header and copy button render as in 3.6.1 (84 of 84 screenshots identical).
- Each block without `wrap` adds one tab stop and one named landmark, also the
  blocks inside `lc-markdown` and `lc-document-viewer` (named by language).
  Two blocks with the same fallback name (two `bash` blocks) share a landmark
  name: set a unique `regionLabel`.
- `.code-block__pre` no longer scrolls (`overflow: visible`); the global `pre`
  rule had made it the scroller. Style `.code-block__body` if you styled the
  scrollbar.

## [3.6.1] - 2026-10-17

`lc-code-block` works under a Trusted Types CSP. No
API breaks.

### Fixed

- **`lc-code-block` renders under Trusted Types**. Under
  `require-trusted-types-for 'script'` it showed no code ("This document
  requires 'TrustedHTML' assignment"). The tokens are now `<span class="token-…">`
  elements and text nodes from the template: no `innerHTML`, no `DomSanitizer`,
  no policy to allow. Source text is never parsed (`<img onerror=…>` shows as
  text), and prerendered HTML contains the spans.
- **Angular's HTML sanitizer leaves your initial chunk.** With the block on a
  lazy route, a bare Angular 22 app's initial JS drops from 80.57 to 76.98 kB
  gzip (-3.59 kB, -9.44 kB raw). The block's lazy chunk is 10.84 kB gzip (3.6.0:
  10.74 kB).
- **Copy button: no axe `svg-img-alt`.** Its icons are decorative
  (`aria-hidden="true"`, no `role`).
- **Comments meet AA.** `.token-comment` uses the block's muted ink, 7.02:1
  (was 2.99:1). Python and Java comments are the only pixels that change.
- **SCSS shows the source** (`&:hover > .x`; 3.6.0 showed `&amp;:hover &gt;`),
  and an empty line before a bash command keeps its height (was 0 px without
  line numbers).

### Compatibility

- No API breaks: inputs, selectors, `token-*`/`code-block__*` classes and custom
  properties are unchanged. Every other language renders 3.6.0's text and token
  classes. A 2,000-line block renders in one 115 ms task.
- `lc-log-viewer`, `lc-markdown` and `lc-rich-text-editor` still use
  `[innerHTML]`; `lc-icon`'s defaults are unchanged.

## [3.6.0] - 2026-10-17

A smaller first load for an app shell (one app stood at 186.9 kB gzip initial JS
against a 150 kB budget): icons you bundle one by one, a side navigation that phones never load and
inline links that are underlined at rest. Measured in the kit's
consumer app (production build, gzip): 137.28 kB with 3.5.1, 129.00 kB with 25
registered glyphs (-8.27 kB), 122.94 kB with the sidenav deferred as well
(-6.06 kB more). No API breaks: every export of 3.5.1 stays, and an app that
changes nothing renders as before.

### Added

- **Tree-shakable icons**. Register the glyphs your app draws; only they
  (plus the 31 the kit's own components render, listed in the **Bundle Size**
  docs) are in your initial JS. Registered glyphs render synchronously, also in
  prerendered HTML, with the same markup, sizes and `aria-*` as 3.5.1.
  - `provideLcIcons(icons: readonly LcIconDefinition[], options?: LcIconOptions)`
    from `@lifecorner/angular-ui-kit/icon`. Use it in `app.config`, a route's
    `providers` or a component's `providers`; glyphs add up along the injector
    tree and across calls.
  - New entry `@lifecorner/angular-ui-kit/icons` (116 entries in total): one
    constant per glyph (`ICON_HOME`, `ICON_MAIL`, `ICON_X_MARK`; the solid
    variant as `ICON_X_MARK_SOLID`) and `BUNDLED_ICONS`, all of them (the
    3.5.1 set, for tests or an app that wants the old behaviour, eagerly).
  - Types `LcIconDefinition` (`name`, `variant`, `svg`), `LcIconOptions`
    (`unregistered?: LcIconFallback`, `@default 'load'`) and
    `LcIconFallback` (`'load' | 'placeholder'`).
  - `unregistered: 'load'` (the default): a kit glyph nobody registered loads
    the kit's whole set once, as one lazy chunk (about 12 kB gzip), and renders
    it. Registering nothing is the smallest initial JS (127.08 kB) but loads the
    set right after start, and in a client-only render the glyphs appear a
    moment later (prerendered HTML is unchanged). Registering what the app
    renders (129.00 kB) loads no extra chunk.
    `unregistered: 'placeholder'`: the placeholder, plus a warning once per name
    (also in production); the set never loads.
  - `[strict]="true"` additionally throws in development when a kit glyph is
    not registered and `unregistered` is `'placeholder'` (as it already does for
    an unknown name). No effect in production.
  - The Trusted Types policy `lc-icon` and the strict SVG allow-list are
    unchanged; registered markup goes through the same builder, and markup you
    write yourself is not supported.
- **`lc-sidenav-placeholder`**, entry
  `@lifecorner/angular-ui-kit/sidenav-placeholder`: an inert skeleton (`inert`,
  `aria-hidden`, no landmark, no focusable) with the docked sidenav's boxes and
  its bindings, for the `@placeholder` of `@defer (on viewport)`. Below 1024 px
  the shell hides the column, the trigger never fires and a phone never loads
  `lc-sidenav`. On desktop, rail, rows, sections and `<main>` are the same
  before and after the swap: CLS 0 at 1024 to 1920 px, English and German. Only
  the section title is 84 against 90.9 px wide, at the same height.
- `--lc-btn-inline-text-decoration` (default `underline`).

### Fixed

- **Inline links are underlined at rest** (WCAG 1.4.1, axe
  `link-in-text-block`): `lc-button` and `a[lcButton]` with `inline` draw a 1 px
  underline (offset about 2 px), thicker on hover, also in forced colours. Line
  height stays at 72 px (EN) and 96 px (DE) for the sign-in paragraph at 360 px,
  and the link colour is unchanged (6.21:1 light, 11.78:1 dark). Outside running
  text set the hook to `none`; hover then still shows the 2 px line.

### Usage

```bash
npm install @lifecorner/angular-ui-kit@3.6.0
```

Register the glyphs once:

```ts
// app.config.ts
import { provideLcIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_HOME, ICON_MAIL, ICON_X_MARK, ICON_X_MARK_SOLID } from '@lifecorner/angular-ui-kit/icons';

export const appConfig: ApplicationConfig = {
  providers: [
    provideLcIcons([ICON_HOME, ICON_MAIL, ICON_X_MARK, ICON_X_MARK_SOLID], { unregistered: 'placeholder' }),
  ],
};
```

Defer the side navigation:

```html
<lc-app-shell>
  <lc-header shell-header … />
  <div shell-nav>
    @defer (on viewport) {
      <lc-sidenav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0"
                  variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" [activeRoute]="url()" />
    } @placeholder {
      <lc-sidenav-placeholder [isOpen]="true" width="100%" variant="transparent" [items]="nav" [activeRoute]="url()" />
    }
  </div>
  <router-outlet />
</lc-app-shell>
```

Import `SidenavComponent` from `@lifecorner/angular-ui-kit/sidenav` and use it
only inside the `@defer` block; any other reference (a second `<lc-sidenav>`, a
`viewChild(SidenavComponent)`) loads it eagerly. Wrap the block in an element
with `shell-nav`.

### Compatibility

- No API breaks; the peer range (`^21.0.0 || ^22.0.0`) and the dependencies are
  unchanged. Compat check passes on Angular 22 (33 prerendered HTML checks, 3
  new); Angular 21 runs in CI.
- Unit tests that assert an unregistered inline glyph right after
  `detectChanges()`: register `BUNDLED_ICONS` in the test setup or
  `await fixture.whenStable()`.
- A Trusted Types CSP keeps `trusted-types … lc-icon`; the lazy set is a normal
  script chunk (`script-src 'self'`).

## [3.5.1] - 2026-10-17

Follow-ups from the 3.5.0 review. Documentation only in the package; no API breaks.

### Fixed

- **`lc-sidenav`: `activeRoute` says how routes are compared.** Routes are
  compared as written, so give them as absolute paths (`'/projects'`). With
  `activeRoute` empty, a relative `route` (`'settings'`) never matches the
  router's path, while 3.4.1's `routerLinkActive` painted it. The JSDoc (and
  with it the MCP), the docs table and the control now say so.
- **`lc-icon` docs name the warning production logs.** Production logs
  `[lc-icon] Unknown icon "…"` only for a malformed name. A well-formed unknown
  name is requested once per page and logs `… could not be loaded (404)` or
  `… returned non-SVG content`: search production logs for those.

### Compatibility

- The kit's consumer check builds Angular's defaults again on Angular 21.0,
  21, 22.0 and 22, so Angular 22's default incremental hydration (with its
  event-dispatch script) is prerendered with the kit on every release. Stricter
  settings (`withNoIncrementalHydration()`, `inlineCritical: false`) are built
  separately for the Trusted Types browser check, which now runs in CI.
- No API breaks. The only source change in the package is one JSDoc sentence
  (`SidenavComponent.activeRoute`).

## [3.5.0] - 2026-10-17

Four pieces for an app with sign-in, overview and settings pages: a busy
page, icons under Trusted Types, secondary entry points with a smaller initial
bundle, and one current item in the side navigation. Plus `mermaid` only for
the apps that use `lc-markdown`. No API breaks: every export of 3.4.1 stays,
with the same name and kind, in `@lifecorner/angular-ui-kit`.

### Added

- **Secondary entry points** (for a budget of
  150 kB gzip initial JS). Every component folder is its own entry,
  `@lifecorner/angular-ui-kit/<folder>`: 109 public entries, for example
  `import { IconComponent } from '@lifecorner/angular-ui-kit/icon'` or
  `import { AppShellComponent, AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell'`.
  Each entry is a separate module, so an app bundles only what it imports and
  a lazy route takes the kit parts only it uses into its own chunk. Measured
  with an Angular 22 fixture (an app shell eager, charts, table, markdown and
  modal on a lazy route): initial JS **839.0 → 581.9 kB raw, 226.1 → 161.6 kB
  gzip** (Angular CLI estimate 192.3 → 138.0 kB), the kit's part
  485.4 → 277.5 kB raw. `@lifecorner/angular-ui-kit` keeps working and
  re-exports every entry (with esbuild it splits the same way). Every
  component's documentation and the MCP's `get-documentation` show its import
  line; *Installation* lists the entries whose name isn't the selector's
  (`lc-app-page` → `app-shell`, `a[lcButton]` → `button`, `ToastService` →
  `toast`, …).
- **`@lifecorner/angular-ui-kit/icon-names`**: `ICON_NAMES` and
  `isValidIconName` (also still exported by the primary entry).
- **`lc-app-page` `busy`**: `aria-busy="true"` on the
  page's `<main>` while a skeleton stands in for the content, no attribute
  while `false` (default). No visual change. Screen readers may hold back
  changes inside a busy region, so an announced loading status belongs outside
  `<main>`. Story *Layout / App Shell / Overview (loading, busy page)*.

### Changed

- **`lc-icon` works under Trusted Types** (every page with an
  icon). Bundled icons go through one policy, **`lc-icon`**, created on the
  first icon render, that accepts only the kit's own SVG strings; there is no
  `bypassSecurityTrustHtml` and no `[innerHTML]` any more, so icons don't need
  `angular#unsafe-bypass`. Checked in Chromium under
  `require-trusted-types-for 'script'; trusted-types angular lc-icon`: 0
  violations on the tested pages and all 133 inline icons. If the CSP refuses the
  policy, bundled icons show the placeholder (with their size, colour and
  label) and the console says so once. The DOM is the same as in 3.4.1.
- **Fetched icons are rebuilt from an allow-list**: basic shapes
  (`g`, `path`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `rect`,
  `text`) with paint and geometry attributes, node by node, without an HTML or
  XML parser. Scripts, event handlers, references (`href`, `url(…)`), a
  DOCTYPE, files over 32 KB or anything malformed drop the icon (placeholder
  and one warning naming the reason); `data-*`, `style`, `id` and similar are
  dropped silently. All 6,146 Tabler icons pass.
- **Unknown icon names in production**: production builds no longer
  ship the ~5,000 names (19.8 kB gzip). They check a name by its form, request
  a well-formed unknown name **once per page**, and show the placeholder with
  one warning when the answer isn't an icon (404 included). Development builds
  check the list as before and never request an unknown name; `strict` still
  throws there.
- **A 404 for an icon is cached** for the page: a later instance of the same
  missing name sends no second request. Transient failures are still retried
  and evicted.
- **Prerendered icons carry their size, colour and accessibility attributes**
  (3.4.1 prerendered the bare SVG).

### Fixed

- **`lc-sidenav` marks exactly one link as current** (WCAG 1.3.1
  and 4.1.2). Angular's `routerLinkActive` removed
  `aria-current` after each navigation, so the start page (`/`) looked current
  but was never announced. The look and `aria-current="page"` now come from one
  rule: with `activeRoute` set, the first link whose `route` equals it; without
  it, the link matching the router URL's path, otherwise the longest route the
  path starts with (`/` only on `/`). Routes are compared as written, so give
  them as absolute paths (`'/projects'`). Changed edge cases: a router-matched
  link other than `activeRoute` no longer looks current; with `activeRoute`
  empty and several matches only the deepest one is current, and now
  announced. Story *Navigation / Sidenav / Router-matched current item*.

### Compatibility

- No API breaks. All 497 exports of 3.4.1's primary entry keep their name and
  kind, `fesm2022/lifecorner-angular-ui-kit.mjs` and its types keep their
  paths, and so do `./styles`, `./styles/*`, `./icon-names.json` and the
  assets. Peer range unchanged (`^21.0.0 || ^22.0.0`). Checked on Angular
  21.0, 21, 22.0 and 22 (build and prerender), with imports from the primary
  entry and from secondary entries.
- `mermaid` (optional peer) is now needed only by the `markdown`, `chat` and
  `document-viewer` entries and by the primary entry. An app that imports
  neither builds without `mermaid` and without `externalDependencies`.
- `@lifecorner/angular-ui-kit/internal/*` is the kit's own and has no semver
  guarantee.

### Migration

- If your app enforces Trusted Types, add **`lc-icon`** to `trusted-types`,
  for example `trusted-types angular lc-icon`. With two copies of the kit on
  one page, the second needs `'allow-duplicates'`. `lc-markdown`,
  `lc-code-block`, `lc-log-viewer`, `lc-rich-text-editor` and
  `lc-document-viewer` still need `angular#unsafe-bypass`.
- Optional: import from the secondary entries (`@lifecorner/angular-ui-kit/<folder>`).

## [3.4.1] - 2026-10-16

Two hyphenation fixes for legal texts on a
360 px phone. No API breaks.

### Fixed

- **`lc-markdown` never hyphenates links.** Under the prose's
  `hyphens: auto`, a German page turned `kontakt@lifecorner.de` into
  `kontakt@life-corner.de` and `https://aws.amazon.com/…` into
  `https://aw-s.amazon.com/…` at a line end: a reader who copies the address
  gets a wrong one. Links now have `hyphens: none`; a long address still wraps
  through the root's `overflow-wrap: anywhere`, without an inserted hyphen.
- **`lc-page-header` hyphenates a long title.** `word-break: break-word` cut
  a long German word such as "Datenschutzerklärung" at 32 px without a hyphen.
  The title now uses `hyphens: auto` in the page language (`lang` on `<html>`
  or an ancestor) and `overflow-wrap: break-word`, so an unbreakable string
  still wraps. New hook `--lc-page-header-title-hyphens` (default `auto`;
  `manual` keeps a name in one piece).

## [3.4.0] - 2026-10-16

One addition for full-width page bands: `lc-hero` `contentWidth` and the
`[hero-media]` slot. No API breaks; without the new inputs the hero renders as
in 3.3.

### Added

- **`lc-hero` for full-width page bands: `contentWidth` and a `[hero-media]`
  slot** (for a website's page
  bands). Both optional; without them the hero renders as in 3.3.
  - **`contentWidth`** (`HeroContentWidth`: `'full'` | `'lg'`, default
    `'full'`). With `'lg'` the background stays full-bleed and, from 1024 px,
    the content box is the `lc-container` `lg` page column: centred, at most
    928 px wide, never closer to the edge than the size padding
    (`padding-inline: max(<size padding>, calc((100% - 1024px) / 2 + 3rem))`).
    At 1280 px the text starts at x 176 for `sm` and `md`, in line with
    `lc-container size="lg"` content below. Below 1024 px nothing changes.
  - **`[hero-media]`**: a content slot for a visual, outside `.hero__body`,
    so it is never under the body's 85 % opacity. Below 1024 px it follows
    the text in one column, at most `--lc-hero-media-width` wide, with the
    spacing and rule `[hero-footer]` has (2 / 2.5 rem margin, a 1 px
    `rgba(255,255,255,.2)` rule, 1.5 rem padding; slim and light variants
    adjusted like the footer). From 1024 px text and media sit side by side:
    `grid-template-columns: minmax(0, 1fr) var(--lc-hero-media-width, 23rem)`,
    a 3.5 rem gap, vertically centred, no rule. `[hero-footer]` keeps
    spanning the full width below both. New hook `--lc-hero-media-width`
    (default `23rem`). Pure CSS (`:has()`), so the layout holds in
    prerendered HTML before JavaScript.
  - Stories: *Layout / Hero / With Media* and *Page Band*.

## [3.3.1] - 2026-10-16

### Fixed

- **Repository link**: 3.3.0 pointed `repository` to `github.com/LifeCorner`,
  a GitHub account that isn't ours. The organisation is `getlifecorner`:
  `https://github.com/getlifecorner/lc-design-system`. No code changes.

### Build

- **3.3.1 is the first release of `@lifecorner/angular-ui-kit` through npm
  trusted publishing with a provenance statement**; 3.3.0 was published by
  hand to create the package.

## [3.3.0] - 2026-10-16

The **LifeCorner Design System**: the kit's new name and brand (Edu and the
LifeCorner lockup), and the look **"Weite"** — a white sky, teal hairlines,
soft next-step cards, member colours, a page-title scale and a pure-CSS
horizon, with a theme that follows the OS without a script. Plus what an
app's first screens (sign-in, overview, account settings) need:
an app shell with a bottom bar and a docked right column, a "Sign
in with Google" button, a radio group, a copy field, and a round of
accessibility fixes. No API breaks:
the selectors, `LC_*` symbols and existing inputs stay; new inputs are
optional and keep the 3.2 behaviour. Where the look or an accessibility fix
changes what you see, *Changed* or *Fixed* says so.

### Compatibility

- **Angular 21 and 22, unchanged** (`^21.0.0 || ^22.0.0`). The consumer check
  (`tools/compat/check-angular-majors.mjs`) now also prerenders the new parts —
  `lc-app-shell` with `lc-app-page` and the horizon, `lc-bottom-nav`,
  `lc-provider-button`, `lc-radio-group`, `lc-copy-field`, a soft
  `lc-next-step-card` and a display `lc-page-header` with its overline — and
  passes on Angular 21.0.9, 21.2.25, 22.0.8 and 22.2.3.

### Renamed

- **The package is `@lifecorner/angular-ui-kit`.**
  `@life-cockpit/angular-ui-kit` stops at 3.2.x and is deprecated with a
  pointer to the new name. The `lc-` selectors, the `LC_*` symbols (such as
  `LC_LOGO_BASE_PATH`), the component, service and token names stay; "LC"
  stays the abbreviation, and the repository and the MCP server keep the name
  `lc-design-system`. The docs site and the MCP endpoint stay on
  `design.life-cockpit.de` until `lifecorner.de` is registered, then move to
  `design.lifecorner.de`.

  **Migration** — search and replace, nothing else:

  | What | Up to 3.2.x | From 3.3.0 |
  |---|---|---|
  | install | `npm install @life-cockpit/angular-ui-kit` | `npm install @lifecorner/angular-ui-kit` |
  | imports | `from '@life-cockpit/angular-ui-kit'` | `from '@lifecorner/angular-ui-kit'` |
  | styles | `@use '@life-cockpit/angular-ui-kit/styles'` (and `/styles/_*.scss`) | `@use '@lifecorner/angular-ui-kit/styles'` (and `/styles/_*.scss`) |
  | icon list | `@life-cockpit/angular-ui-kit/icon-names.json` | `@lifecorner/angular-ui-kit/icon-names.json` |
  | assets to copy | `node_modules/@life-cockpit/angular-ui-kit/src/assets/` | `node_modules/@lifecorner/angular-ui-kit/src/assets/` |
  | logo files | `life-cockpit-logo.svg`, `life-cockpit-emblem.svg` (removed) | `lifecorner-logo.svg`, `lifecorner-logo-on-dark.svg`, `lifecorner-emblem*.svg` |
  | bundle files | `fesm2022/life-cockpit-angular-ui-kit.mjs`, `types/life-cockpit-angular-ui-kit.d.ts` | `fesm2022/lifecorner-angular-ui-kit.mjs`, `types/lifecorner-angular-ui-kit.d.ts` |

  Apps that copy the assets with a glob keep working; an app that links the
  old logo files directly switches to the new names. Package metadata:
  description "LifeCorner Design System – Angular UI component library",
  keyword `lifecorner`, repository `github.com/getlifecorner/lc-design-system` (corrected in 3.3.1)
  (old URLs redirect). Renamed everywhere visible: READMEs, the docs pages,
  Storybook (title and logo), the story sample texts, `tools/compat` and the
  publish workflow.

### Added

- **`lc-app-shell` and `lc-app-page` — the app frame, phone first, with the
  document scrolling** (`AppShellComponent`,
  `AppPageComponent`). The shell lays out its slots on one CSS grid without
  an overflow or a fixed height, so the window scrolls (iOS status-bar tap,
  address-bar collapse and pull-to-refresh keep working): `[shell-header]`
  (scrolls away; safe-area insets), `[shell-nav]` (the docked side navigation
  from 1024 px in a 240 / 248 / 280 px column, sticky once the header is gone;
  `--lc-app-shell-nav-width`), the page, `[shell-bottom-nav]` (below 1024 px;
  its height is kept free, `--lc-app-shell-bottom-clearance`) and
  `[shell-footer]`. `horizon` closes the page with the `.lc-horizon` block,
  the footer and the floating bar resting on its land. The shell paints the
  sky (`--lc-app-shell-bg`, `--lc-app-shell-bg-image`). `lc-app-page` is the
  page: `<main [id]="mainId">` with the content as a centred column at most
  `contentMaxWidth` wide (880 px; side padding 24 · 32 · 48 · 56 · 72 · 96 px
  at 360 · 640 · 1024 · 1280 · 1440 · 1920 px), and `[page-aside]`, a right
  column after `<main>` in the DOM, docked to the window's right edge from
  1280 px (360 / 400 / 460 px, `--lc-app-page-aside-width`) with a tint and a
  hairline that fade downwards and start behind a transparent header. The
  aside renders only with an accessible name (`asideLabelledby` or
  `asideAriaLabel`). Breakpoints are media queries, so the layout holds before
  JavaScript (SSR, prerendering). Stories: *Layout / App Shell*.
- **`lc-bottom-nav` — the bottom navigation bar for phones and tablets**
  (`BottomNavComponent`, `BottomNavItem`, `BottomNavVariant`).
  Links, not tabs: `<nav aria-label><ul><li><a routerLink>` with
  `aria-current="page"`, the current item following `activeRoute` by its first
  path segment. 64 px items with a 24 px icon over an always visible 12 px
  label that wraps at 200 % text; the current item sits on a 56 × 32 px pill
  with a heavier icon and a bold label (more than colour, WCAG 1.4.1). Inputs:
  `items` (a `NavigationItem[]` fits), `activeRoute`, `ariaLabel`, `variant`
  (`docked` | `floating` — the "Weite" pill, inset 16 px above the safe area,
  radius 28 px), `fixed`, `maxItems` (5; a "More" entry from the sixth
  destination), `moreLabel`, `moreIcon`, `moreRoute`, `badgeAriaLabel`;
  outputs `reselect` and `moreClick`. Below `lc-modal` and `lc-menu`
  (`z-index` 900); no transitions under reduced motion; hooks
  `--lc-bottom-nav-*`. Stories: *Navigation / Bottom Nav*.
- **`lc-provider-button` — "Sign in with Google" to Google's branding
  guidelines** (`ProviderButtonComponent`; guideline last updated
  2026-07-07, checked 2026-10-15). The standard "G" from Google's asset
  bundle, unchanged at 20 px and inlined as a PNG data URI — no Google script
  and no request to Google before the tap (apps need `img-src data:`).
  Google's colours for `appearance` `light`, `dark` and `neutral`; `auto`
  (default) follows the app theme, `system` included. Google Sans Medium 14/20
  (apps self-host it — it is SIL OFL 1.1 since 2025; the kit loads no fonts),
  padding 12 · logo · 10 · title · 12. Inputs: `provider` (`google`; Apple
  joins later without an API change), `text` (`sign-in` | `sign-up` |
  `continue`), `label` (the localized title, e.g. „Weiter mit Google“), `size`
  (`md` 40 px, `lg` 48.5 px), `shape`, `fullWidth`, `iconOnly`, `loading`,
  `disabled`, `type` (`submit` for the form POST that starts the redirect);
  output `clicked`. Stories: *Form / Provider Button*.
- **`lc-radio-group`** (`RadioGroupComponent`): a `<fieldset>` named by
  its `<legend>` around `lc-radio`s, with one `helpText` and one `error` for
  the group (`aria-describedby`; the error is `role="alert"` and marks every
  radio `aria-invalid`). It gives its radios one `name`, `required`,
  `disabled` and the invalid state, and holds the selection: `[(value)]` or a
  form control. Inputs also `legendHidden`, `requiredIndicator` (one `*` after
  the legend), `requiredAriaLabel`, `orientation`. Exports
  `RadioGroupOrientation`, `RADIO_GROUP`, `RadioGroupContext`. `lc-radio`
  alone works as before. Stories: *Form / Radio Group*.
- **`lc-copy-field`** (`CopyFieldComponent`): a value to copy
  (invitation link, token, command), read-only and wrapping, with a 48.5 px
  copy button that says "Copied" for two seconds and one polite announcement.
  If the clipboard refuses, the value is selected for copying by hand and
  `copyFailed` fires. Inputs `label`, `value`, `helperText`, `layout`
  (`stacked` | `inline`, `CopyFieldLayout`), `showIcon`, `copyLabel`,
  `copiedLabel`, `copiedAnnouncement`; outputs `copied`, `copyFailed`.
  Stories: *Form / Copy Field*.
- **Follow the OS without a script: `<html class="system">`**. The light tokens apply by default and the dark set under
  `prefers-color-scheme: dark`, from the first paint and with nothing stored;
  it switches live and sets `color-scheme: light dark`. No root class and
  `.dark` stay dark, `.light` stays light. `ThemeService` mirrors a `system`
  root (`currentTheme`, `isDark`, meta theme-color) without adding a class;
  `setTheme()` replaces it; new `ThemeService.SYSTEM_CLASS`. Apps that set the
  theme from a head script before first paint can drop it.
- **"Weite" tokens**, light and dark:
  `--color-background-low`, `--color-overline`, `--color-on-surface-selected`,
  `--color-hairline`, `--color-next-step-soft-neutral` / `-primary` /
  `-success` / `-warning`, `--color-bubble` / `-ring` / `-icon`,
  `--color-muted-tile` / `-border` / `-icon`, `--color-floating-bar-surface` /
  `-border`, `--shadow-floating-bar`, `--shadow-auth-card`,
  `--color-skeleton` / `-highlight`. `theme-contrast.spec.ts` asserts the ink
  over every "Weite" surface; worst cases light / dark: primary 15.25 / 12.63:1, secondary
  6.50 / 8.89:1, tertiary 5.02 / 5.34:1, link 5.34 / 8.61:1, overline
  7.85 / 7.27:1.
- **Member colours**: `--color-member-1` … `-6` — teal `#1A6A79`,
  rust-600 `#B04A22` (a new step; accent rust gives white only 4.31:1), violet
  `#4E3F84`, sage `#5F7150`, berry `#9E3846`, slate `#5A798C` — the same in
  both themes, with white initials (`--color-on-member`, 4.62–8.87:1). On
  avatars: `lc-avatar` `color` (`AvatarColor`) and `ring` (3 px, 2 px for
  `xs`/`sm`; no layout shift), `AVATAR_MEMBER_COLORS` in join order;
  `lc-avatar-group` `AvatarGroupItem.color`, `ring` and `overlap`
  (`[ring]="true" overlap="4px"` is the "Weite" member row); `lc-list`
  `ListItem.avatarColor`; `lc-avatar` `decorative` inside a control that names
  itself. Colour is never the only cue. Stories: *Avatar / Member Colors*,
  *Avatar Group / Member Row*, *List / Member Avatars*.
- **The horizon `.lc-horizon`**: the page ending of the "Weite" look —
  sky fade, a horizon line fading at both ends, a half sun with ring and halo,
  the land — in pure CSS, with a night horizon in dark (`--color-horizon-line`,
  `--color-land-1…3`, `--color-sun-1…3`, `--color-sun-ring`,
  `--color-sun-halo`). Fills the rest of a flex-column page; geometry hooks
  `--lc-horizon-land`, `--lc-horizon-sun-radius`, `--lc-horizon-sun-x`;
  `.lc-horizon__land` pins a compact footer to the land; no decoration in
  forced colours. Docs: *Design Tokens / Horizon*.
- **Page-title scale**: `--font-size-7xl` (72 px), responsive
  `--font-size-display` (40 · 52 · 56 · 60 · 72 px at 360 · 1024 · 1280 · 1440 ·
  1920), `--font-size-title` (32 · 40 · 40 · 44 · 48), `--font-size-auth-title`
  (30 · 34), `--font-size-overline` (13 · 14 · 14 · 15 · 16) with line heights
  and letter spacing, and the classes `.lc-display`, `.lc-title`,
  `.lc-auth-title`, `.lc-overline`. `lc-page-header` uses them: `size`
  `title` | `display` | `auth` (`PageHeaderSize`; `default` stays 24 px) and
  `overline` — a label above the title, uppercase through CSS only, after the
  `<h1>` in the DOM so the title is read first. Stories: *Display with
  overline*, *Title scale*, *Auth title*.
- **`--color-field-border`**: a form field's boundary at ≥ 3:1 —
  light `#6B7280` (4.83:1 on white), dark `#93A4AD` (6.71:1 on a card).
  `--color-border` is decorative only.
- **`lc-next-step-card`**: `variant="soft"` (`NextStepCardVariant`) —
  the "Weite" card: a tinted fill per tone, no rail, border or shadow, a white
  icon bubble with a ring, geometry growing from phone (radius 24, padding 24,
  bubble 48, title 20) to 1440 px (padding 36/40, bubble 60, title 28);
  `actionsLayout` (`inline` | `stacked`), `[slot='body']` for form fields
  and lists, `titleTag` (`div` | `h2` | `h3`), `actionSize`
  (`sm` | `md` | `lg`) and `linkTarget` (`_blank` | `_self`). Stories:
  *Soft*, *Soft Tones*, *Narrow On Phone*, *Stacked Actions*, *Form In Body*,
  *Large Built In Actions*.
- **`lc-card`**: `borderRadius="xl"` (24 px; with `outlined`, the "Weite"
  content card), `variant="raised"` (the sign-in card: hairline and
  `--shadow-auth-card`), `variant="dashed"` (the never-interactive "coming
  soon" tile; `CardVariant` exported) and `headingLevel` (2–6,
  `CardHeadingLevel`) — the same on `lc-empty-state`
  (`EmptyStateHeadingLevel`).
- **`lc-header`**: `userMenuTrigger="avatar"` (`HeaderUserMenuTrigger`) —
  the member's initials or `userAvatarSrc` photo in a 48 px button, coloured by
  `userAvatarColor`, named by `userMenuAriaLabel`; `variant="transparent"`
  (`HeaderVariant`) for a header on the page. **`lc-sidenav`**
  `variant="transparent"` (`SidenavVariant`): no rail, 48 px pill items,
  the current one on `--color-surface-selected`. **`lc-menu`** `maxWidth`.
- **`lc-alert`** `iconAriaLabel` and `actionsLayout` (`inline` |
  `stacked`, `AlertActionsLayout` — actions in their own row, one per
  line below 576 px of alert width); **`lc-callout`** `icon` and
  `iconAriaLabel`.
- **`lc-modal`** `placement` (`center` | `auto` | `sheet`, `ModalPlacement`):
  a bottom sheet below 640 px — full width, top corners rounded, clear
  of the safe area, at most `90dvh`, header and footer fixed while the body
  scrolls. **`lc-confirm-dialog`**: `closeAriaLabel`, `confirmLoading`,
  `buttonSize` (`ConfirmDialogButtonSize`), `placement` and
  `[slot='preview']`; `ConfirmService.confirm()` takes the first three too.
- **`lc-list`**: `actionVariant`, `actionSize` and `ListItem.actionAriaLabel`
  for row actions, `clampDescription`. **`lc-description-list`** item
  `datetime` and **`lc-timeline`** `headingLevel` and `TimelineItem.datetime`
: `<time datetime>` for times like „heute 18:05“, item
  titles as headings.
- **Text fields** (WCAG 1.3.5): `lc-input`, `lc-email-input` and
  `lc-password-input` take `autocomplete` (e.g. `username webauthn` for
  passkeys in the email field), `name`, `autocapitalize`, `spellcheck` and
  `enterkeyhint` (`InputAutocapitalize`, `InputEnterKeyHint`), and
  `requiredIndicator`. `lc-input` `readonlyWrap`, `lc-email-input`
  `readonlyWrap` and `showIcon`: a read-only value wraps instead of
  being clipped. `lc-input` `charCountRemainingLabel`,
  `charCountAnnounceThreshold`. `lc-password-input`: `helperText`,
  `minLength` and `strengthMode="length"` (`PasswordStrengthMode`; scores the
  length only, as NIST SP 800-63B asks). `lc-verification-code-input`:
  `gap` (`VerificationCodeInputGap`), `requiredIndicator` and `clear()`.
- **35 more icons render inline**: the Tabler artwork a website,
  the app shell, sign-in and settings use, plus the kit's status
  icons, inlined at build time (`icon-inline-tabler.data.ts`, about 24 KB), so
  they render offline, at once and in prerendered HTML. New
  `isInlineIconName(name, variant?)`.
- **`lc-skeleton`** hooks `--lc-skeleton-bg` and `--lc-skeleton-highlight`.
- **Docs**: *Design Tokens / Colors* (ink table with the 3.3 values, status
  tints, borders, themes with `system`, "Weite"), *Typography* (page-title
  scale), new *Horizon* and *Member Colours* pages; *Installation* with the
  rename note and the `system` class.

### Changed

- **The "Weite" values** (the brand look). Light: the page is a
  white sky — `--color-background` `#FFFFFF` (was `#F3F4F6`) and
  `--app-background-image` `linear-gradient(180deg, #FFFFFF 55%, #F6FAFB)` (was
  `none`; apply both: `background-color: var(--color-background);
  background-image: var(--app-background-image)`), meta theme-color `#ffffff`;
  `--color-text-tertiary` `#5C6672` (was `#6B7280`, 4.16–4.44:1 on the tints;
  now ≥ 5.02:1 everywhere); `--color-surface-selected` `#E0F1F4` (was
  `#F0F8FA`). Dark: content cards `--color-surface` `#101C26`
  (`ColorSurfaceDarkBase`; was `#14222E`, which stays as the floating bar's
  surface, a step above the cards — `ColorSurfaceDarkFloating`),
  `--color-surface-selected` at 0.24 (was 0.12), a calmer violet glow (0.14,
  was 0.18). Both: teal hairline borders — `--color-border` `#D7EBEF` (was
  `#D1D5DB`) and `rgba(132,199,212,.14)` (was `rgba(255,255,255,.08)`). Cards
  no longer stand off a grey page; they carry the hairline.
- **`lc-logo` is the LifeCorner logo**: Edu, the emblem, and the
  lockup (petrol `#1A6A79`, text outlined to paths, Plus Jakarta Sans Bold,
  SIL OFL 1.1), each file under 5 KB (the old ones were 206 and 344 KB). Real
  dark drawings instead of `filter: invert(1)`: with `colorMode="auto"` the
  root theme picks the drawing (`system` included); the internal classes
  `lc-logo--auto` / `lc-logo--dark` are gone. `xs` and `sm` emblems use a small
  drawing. `alt` defaults to "LifeCorner". No filter transition;
  `object-fit: contain`. Custom logos behave as in 3.2.
- **Form fields draw their boundary with `--color-field-border`** (WCAG
   1.4.11; an accessibility fix, so the look changes): `lc-input`,
  `lc-email-input`, `lc-password-input`, `lc-textarea`, `lc-number-input`,
  `lc-search-input`, `lc-verification-code-input`, `lc-select` (outline),
  `lc-combobox`, `lc-datepicker`, `lc-date-range-picker`, `lc-tag-input` and
  the `lc-radio` circle drew the decorative `--color-border` (about 1.3–1.5:1).
  Hover darkens to `--color-text-secondary`. Disabled fields and `lc-select`
  `filled` are unchanged.
- **`<button>` labels wrap** (`lc-button`, WCAG 1.4.4 / 1.4.10): `.btn`
  was `white-space: nowrap`, so long (German) labels overflowed at 320 px or
  200 % text. They now wrap onto centred lines like `a[lcButton]`'s; a label
  that fits stays on one line, and in a tight flex row a button may now
  shrink and wrap.
- **`lc-alert` and `lc-callout`: the variant icon is decorative by default**
: it was named by a hard-coded English word ("Warning", "Note"),
  which a German page read out in English (WCAG 3.1.2). The title, text and
  role carry the tone; set `iconAriaLabel` to name it.
- **`lc-next-step-card` takes the full width of its parent**: the host
  is a size container (`inline-size: 100%`), so a card in a centred column now
  fills it. Below 480 px of card width every card uses the narrow layout — the
  icon beside the title, full-width text, the actions on their own row,
  stretched — so `fullWidth` actions work.
- **`lc-list` shows the pointer and hover only on `clickable` rows**:
  lists that handle `itemClick` should set `clickable`.
- **`lc-timeline` is an ordered list**: `<ol>` of `<li>`, announced
  with a count; the look is unchanged.
- **`lc-header` subtitle on one line, as typed**: ends with "…" when
  space runs out (full text in `title` and for screen readers), no longer
  uppercase (13 / 14 px, weight 500); `--lc-header-subtitle-transform:
  uppercase` restores it, `--lc-header-subtitle-max-width` caps it.
- **`lc-sidenav`**: the item with `aria-current="page"` is styled as current
  before `routerLinkActive` matches; `items` documents the `NavigationItem`
  shape.
- **`lc-input` character count is announced only near the limit**: the
  visible `n / max` is no longer a live region; a polite one says
  „Characters remaining: n“ from `charCountAnnounceThreshold` (the last 10 %).
- **`lc-password-input` never capitalises, autocorrects or spell-checks**
  (privacy): `autocapitalize="off"`, `spellcheck="false"` and
  `autocorrect="off"` by default — a shown password was open to spell checkers
  that send text to a server.
- **`lc-modal`** caps its height at `90dvh` where supported, so mobile browser
  bars no longer push the footer off screen; `box-sizing: border-box`.
- **`lc-skeleton`** uses `--color-skeleton` / `-highlight` instead of the
  surface tokens, which were nearly invisible (1.04:1) on the white page.

### Fixed

- **Touch targets of at least 44 px** (WCAG 2.5.8, the kit's target):
  `lc-sidenav` items in every density (36 / 28 px in cosy /
  compact), the `lc-header` icon trigger (38 px in cosy), the `lc-modal`
  close button (40 px), the `lc-password-input` visibility toggle
  (about 32 px), the `lc-code-block` copy button (about 30 px), `lc-radio
  size="lg"` rows (about 27 px) and the `lc-verification-code-input`
  boxes below 480 px (44 × 48, six fit a 312 px column).
- **Contrast** (WCAG 1.4.3): the current `lc-sidenav` item's ink is
  `--color-on-surface-selected` (`--color-primary-500` was 4.06:1 on
  the tint); the status inks on their tints — light
  `--color-on-warning-subtle` `#855A22` (was `#9B6B2B`, 4.25:1; now 5.52:1),
  dark `--color-on-success-subtle` `#A9BB93` (was `#8EA475`, about 4.4:1 on a
  card; now ≥ 5.17:1); `badge-contrast.spec.ts` guards every badge variant in
  both palettes, so apps can drop a `--lc-badge-fg` interim.
- **`lc-header` account menu fits a phone and never cuts a name**:
  at most `min(18rem, 100vw − 2rem)` wide; the name and email wrap instead of
  ending in "…".
- **`lc-confirm-dialog` has an accessible name**: its title; the header
  icon is decorative.
- **Long unbroken values wrap** (WCAG 1.4.10):
  `lc-description-list` values and `lc-list` labels, subtitles and
  descriptions — an email address, an order number or a device name no longer pushes
  a row past a 320 px screen.
- **`lc-skeleton` is static under `prefers-reduced-motion`** (WCAG
  2.3.3).
- **`lc-icon` finds aliased inline icons**: `x-mark`, `check-circle`,
  `information-circle`, `exclamation-triangle`, `bars-3`, `globe-alt` and
  `document-duplicate` were always fetched — empty in prerendered HTML and "?"
  offline in `lc-alert`, `lc-callout`, `lc-modal`, `lc-drawer` and
  `lc-header`.
- **`lc-input` `aria-describedby`** names only rendered texts (the error, else
  the helper text).
- **`lc-verification-code-input` keeps an autofilled code whole**: no
  `maxlength="1"`, which could cut a `one-time-code` put into box 1 to its first
  digit. Checked in unit tests; a check with a real SMS or email code on iOS
  Safari and Android Chrome is still open.
- **MCP component docs were cut short**: the manifest generator behind
  `/mcp` read each story description up to its first code span (an escaped
  backtick), which cut 63 of the 112 component descriptions. It reads
  the stories with the TypeScript compiler now, resolves escapes, expands the
  stories' template helpers (413 snippets, was 394), adds story descriptions,
  and lists subcomponents' props with the component (`lc-app-page` with
  `lc-app-shell`, `lc-radio` with `lc-radio-group`).
- **MCP `get-documentation` shows the props**: it only rendered docgen fields
  that Angular doesn't have, so the props reached agents through
  `search_component` alone. The manifest now carries every component's
  inputs, models and outputs in the structured shape `get-documentation`
  renders (type, default, required, description; models as two-way bindings,
  outputs as `(name)`), each subcomponent with its own props, and the
  exported types as a "Types" section. `list-all-documentation` shows a
  one-line summary instead of the whole props block. Checked against all 112
  components through the server: 109 with props, no errors.
- **MCP manifest URLs**: the server joined its Storybook URL and
  `./manifests/…` by plain concatenation, which only worked through a
  trailing-dot host name; it resolves the path as a URL now.

## [3.2.1] - 2026-10-11

### Performance

- **Diff viewer: inputs without a shared line are answered in linear time**
  (`lc-diff-viewer`) — two texts with no line in common are Myers' worst case;
  two 5 000-line inputs took about 2 s and now take milliseconds. The result is
  unchanged (everything removed, then everything added). The performance tests
  count allocations instead of measuring wall-clock time, so they no longer
  depend on the speed of the CI runner.

### Build

- **Published via npm trusted publishing with staged releases** — GitHub Actions
  stages each release with OIDC instead of an npm token; it only becomes public
  after a maintainer approves it with 2FA. Releases carry a provenance statement
  that links the package to its source commit and workflow run.

## [3.2.0] - 2026-10-11

Angular 22 support — the package is now built with Angular 22 and works in apps
on Angular 21 and 22 — plus what a public, prerendered website needs from the
kit: links that look like buttons, a site header and footer that pass WCAG 2.2
AA, readable prose, a usable skip link, and texts and locales that can be
translated everywhere.

### Compatibility

- **Angular 21 and 22** — the peer range is `^21.0.0 || ^22.0.0` (was
  `^21.0.0`) for `@angular/core`, `common`, `forms`, `router`,
  `platform-browser` and `cdk`. The package is built with Angular 22.2 (Nx 23,
  TypeScript 6.0, ng-packagr 22, Storybook 10.6). Partial-compilation output is
  linked by the app's own compiler, so "works in 21" was verified, not assumed:
  no declaration needs more than Angular 17.2, every symbol the bundle imports
  exists in Angular 21, every component declares `OnPush` explicitly (21
  defaults to Eager, 22 to OnPush), and no template depends on `?.` yielding
  `null` rather than `undefined` (Angular 22 apps get the native semantics for
  libraries built with 22). A consumer app — strict peer resolution, AOT with
  `strictTemplates`, static prerendering of 76 components and directives
  including the new ones — builds and renders on Angular 21.0.9, 21.2.25,
  22.0.8 and 22.2.2. `tools/compat/check-angular-majors.mjs` repeats that check
  in CI on every push.
- **Node 24** for the workspace and CI (Angular CLI 22 requires `^22.22.3 ||
  ^24.15.0 || >=26`). Apps keep whatever Node their Angular major needs.

### Added

- **`a[lcButton]` — buttons that are links** (`ButtonLinkComponent`). The
  `lc-button` look on a native anchor: the host *is* the `<a>`, so `href`,
  `hreflang`, `lang`, `rel`, `target`, `download`, `title` and `aria-*` pass
  through untouched and the component adds no listeners — after SSR or
  prerendering the markup is a plain `<a class="btn btn-primary btn-lg" href="…">`
  that works without JavaScript; `routerLink` can sit on the same anchor. Same
  variants, sizes, `fullWidth` / `iconOnly` / `inline` and icon slots as
  `lc-button`. Labels wrap instead of overflowing (WCAG 1.4.10); `size="lg"` is
  48.5 px high. Stories: *Components / Button Link*.
- **`lc-header` for public sites** — `homeHref` renders the brand as a plain
  link (no Router needed); `navItems` (`{ label, href, current? }[]`) render a
  `<nav aria-label><ul><li><a>` with `aria-current="page"` and an underline on
  the current page, 44 px links; from 1024 px the nav sits in the bar, below it
  takes a second row (the first keeps the header size) and wraps. New:
  `[slot='end']` (e.g. a language link), `showUserMenu`, `titleTag`
  (`h1 | h2 | h3 | p | span | div`, default `h1`), `sticky`, and inputs for every
  label: `homeAriaLabel`, `hamburgerAriaLabel`, `userMenuAriaLabel`,
  `navAriaLabel`, `themeToDarkAriaLabel`, `themeToLightAriaLabel`,
  `contextAriaLabel`, `profileLabel`, `logoutLabel`. Stories: *Public Site*,
  *Public Site on a Phone*, *Translated Labels*.
- **`lc-footer`** — `headingLevel` (2–6, default 4) for the section titles,
  `navAriaLabel` for the new `<nav>` around the sections, `FooterLink.current`
  (`aria-current="page"`) and `FooterLink.rel` (e.g. `me`; replaces the
  `noopener noreferrer` default of external links), `externalLinkHint` — the
  visually hidden "(opens in a new tab)" now read after every external link.
- **Every built-in text is an input**: 182 label
  inputs on 37 components — `lc-drawer`'s `closeAriaLabel` among them — each
  defaulting to the text the component always showed, so nothing changes until
  an app sets them. String inputs on purpose: Angular i18n translates them as
  static attributes (`closeAriaLabel="…" i18n-closeAriaLabel`). Locales:
  `lc-chat` `locale` (default `de-DE`, was hard-coded), `lc-log-viewer` `locale`
  (default `en-US`, was hard-coded), `lc-datepicker` `locale` (default `''` =
  the English names as before) and `firstDayOfWeek` (default `0`, Sunday, as
  before). `lc-rich-text-editor` takes `actionTitles` for its 15 toolbar
  actions. See the new docs page *Internationalization*.
- **Link tokens** — `--color-link` / `--color-link-hover` in both palettes,
  literal values instead of the inverting `--color-primary-*` scale: light
  `#1a6a79` (5.64:1 on the page background, 6.21:1 on a card), dark `#a3d5df`
  (11.78:1 / 10.12:1).
- **Docs** — *Utilities / Accessibility (sr-only, skip-to-content)* and
  *Internationalization (i18n, locale, labels)*; the colors page lists the
  semantic ink tokens with their contrast. `src/styles/theme-contrast.spec.ts`
  asserts 4.5:1 for the link, secondary-text and primary-fill inks on every
  surface of both compiled palettes.

### Changed

- **`lc-header` creates the `ThemeService` only when the theme button is
  shown** (the service reads and writes the theme class and `localStorage`,
  which a site without a theme switch must not do). An app that showed no theme
  button but relied on the header to restore the persisted theme at startup
  should inject `ThemeService` once itself (root component or app initializer).
- **`lc-markdown` links are underlined by default** and use `--color-link`;
  opt out per instance with `--lc-markdown-link-decoration: none`. Prose gets
  `hyphens: auto` (in the page's `lang`) and `overflow-wrap: anywhere`, hooks
  `--lc-markdown-hyphens` / `--lc-markdown-overflow-wrap`; code is never
  hyphenated and tables keep their columns. Heading anchors keep their own
  tertiary ink (the link rule used to outrank them).
- **`lc-footer` links are 44 px high** and the list lost its gap, so footers
  grow taller; hover and the current page add an underline.

### Fixed

- **Skip link contrast and size** (`.skip-to-content`) — white on
  `--color-primary-500` measured 4.37:1 in light and 1.89:1 in dark (the token
  inverts to `#84c7d4`). Now `--color-on-primary` on `--color-primary-fill`,
  6.21:1 in both palettes, at least 44 px high (was 40 px), hidden with a
  transform (`top: -40px` would leave part of the taller box visible), above
  the sticky header (z-index 1100), with an inset focus ring.
- **Footer contrast** — links and the copyright line drew
  `--color-text-tertiary`: 4.39:1 on the light page background, below 4.5:1 for
  14 px text. They use `--color-text-secondary` now: 6.87:1 (7.56:1 on a white
  surface, 12.17:1 / 10.45:1 in dark). The external-link icon is `aria-hidden`
  and uses the canonical Tabler name; the docs no longer promise social media
  icon links, which never existed.
- **The documented style import failed** — `@use
  '@life-cockpit/angular-ui-kit/styles'` (Installation, step 2) could not be
  resolved in an Angular app; a `./styles` export fixes it. The "individually"
  example names the partials as files (`styles/_reset.scss`, …).
- **`lc-table` inline edit never got focus** — the input relied on
  `autofocus`, which browsers only honour on page load, so Enter, Escape and
  blur never reached it after a double-click. It is focused after render now.
- **MCP props were incomplete** — the manifest generator behind
  design.life-cockpit.de/mcp missed every `input.required()` (38) and `model()`
  (14) and inputs with nested generic types (6). It reads the components with
  the TypeScript compiler now, marks required inputs and two-way models, names
  the selector, adds each member's JSDoc and the exported types (e.g.
  `HeaderNavItem`, `FooterLink`); a test against the whole library guards it.
- **Docs tables** — Markdown tables in the MDX pages (Installation, Colors)
  rendered as raw pipes; the docs build uses remark-gfm now.
- **Lint** — the 38 errors `main` already had: real fixes (table focus,
  `inject()` in `lc-code-block`, the icon story's demo) and documented
  exceptions for container patterns whose keyboard path lives elsewhere
  (listbox options via `aria-activedescendant`, roving-tabindex groups,
  backdrops closed by Escape).

## [3.1.0] - 2026-08-28

### Added

- **`lc-next-step-card`** — the single status-and-action surface of a page
  ("where does this stand, what is the one next step?"). Tonal accent rail +
  tinted icon bubble (`neutral | primary | success | warning | info`, token
  colors only), title/message, primary action with loading/disabled state
  (disabled requires `primaryDisabledReason`; missing reason logs a dev
  warning), ghost secondary action, or an external link instead of the primary
  button. Slots: default (message markup), `[slot='blockers']` (rows under a
  subtle divider, dot prefix — one projected element per row),
  `[slot='meta']` (one footer line), `[slot='actions']` (replaces the built-in
  buttons entirely). `role="region"` labelled by the title; optional
  `announce` re-announces title changes via `aria-live="polite"`. Usage rule:
  exactly one card per page; blockers are rows in the card, never extra
  banners.
- **`lc-choice-prompt`** — inline decision without a modal: option buttons
  (with "Empfehlung" badge on the recommended option, sorted first), optional
  free-text lane behind a toggle link (submit via button or Enter, empty text
  never submits), `busy` state (clicked option shows a spinner, everything
  else — including Enter — is blocked; focus returns to the triggering
  element when busy ends), `disabled` + mandatory `disabledReason` (tooltip +
  dev warning), subordinate `secondaryActions`, sizes `sm | md`.
  `(decided)` emits `{ optionId?, customText? }`.
- **`lc-timeline`: transcript extensions** (purely additive) — entry `state`
  (`success | running | failed | pending`) coloring the marker from the
  semantic tokens (`running` pulses, respecting `prefers-reduced-motion`);
  composable header line with `titleMono` (monospace tool id), `badge` /
  `badgeVariant` and right-aligned `meta`; new `lcTimelineContent` template
  for free per-entry markup below the header (code block, prose, diff) and
  `lcTimelineMeta` template for live meta values the app ticks itself. New
  stories "Entry States" and "Transcript" (failed step with `lc-code-block`
  command line, running step with live meta).

## [3.0.0] - 2026-08-19

A library-wide review of every component (correctness, security, accessibility,
theming, API consistency, tests) and the fixes for everything it found — 114
findings across ~60 components, plus the dependency-viewer rework. Major version
because a handful of programmatic APIs changed shape on the way (see *Breaking
changes*); template usage is unchanged for almost every consumer.

### Security

- **Rich text editor: markdown could inject markup and script**
  (`lc-rich-text-editor`) — the built-in markdown → HTML conversion copied raw
  HTML and link/image URLs verbatim and wrote the result to the editable area via
  `innerHTML`, so markdown from a server or another user could run
  `<img onerror>` / `javascript:` links. The source is now HTML-escaped before
  any markup is applied, only http(s)/mailto/tel/relative links and image-safe
  URLs become attributes (everything else renders as its text), and the result is
  passed through Angular's sanitizer before it reaches the DOM. Raw HTML in the
  markdown therefore shows as text — except `<u>`, which the toolbar's own
  underline action writes and which is let through in escaped form.
- **Document viewer: markdown XSS and unchecked `src`** (`lc-document-viewer`) —
  its private markdown parser escaped only fenced code and marked the rest as
  trusted HTML; a fetched `.md` file could inject markup. The private parser is
  gone: markdown renders through `lc-markdown` (escaped + sanitised). `src` is
  only embedded in the PDF iframe, or downloaded, when it is a http(s), blob:,
  relative or `data:application/pdf` URL — a `javascript:` URL now shows "cannot
  be displayed" instead of a frame. The iframe carries a `title`; the gallery's
  download button applies the same URL check.
- **Markdown: parser hardened independently of `sanitize`** (`lc-markdown`) —
  quotes are escaped in attribute values and `javascript:`/unknown-scheme
  link/image URLs are refused by the parser itself, so `sanitize=false` no longer
  turns `![x](x" onerror=…)` into live markup. A literal `<!--CODE_BLOCK_5-->` in
  the text used to dereference a missing block and throw inside a computed
  (unforgeable NUL-bracketed placeholders now); heading ids — which Angular's
  sanitizer strips — are restored after sanitising, so `#anchor` links and the
  `rendered` TOC resolve again (and the dev-mode "sanitizing HTML stripped some
  content" warning on every heading is gone); mermaid render ids are per instance,
  so two `<lc-markdown>` with diagrams no longer delete each other's SVG;
  ordered lists get their `<ol>`. New safety regression specs for markdown,
  rich-text-editor and document-viewer.

### Fixed

- **Table: selection and inline edit followed the *position*, not the row**
  (`lc-table`) — with a sort or filter active, ticking the first visible row
  reported a different row of `data` in `selectionChange`, re-sorting made the
  selection jump, and committing an inline edit emitted the wrong row. Both are
  keyed by row identity now (the `idKey` value when set, else the row object);
  `DisplayRow.absIndex` / `CellEditEvent.rowIndex` / the `rowIndex` passed to
  formatters, class/style resolvers and action callbacks is the index into
  `data` in both modes. Selection survives sort/filter/page changes and is
  pruned when rows leave `data`; a blur arriving after Enter/Escape no longer
  re-commits an edit. `currentPage` clamps to the last page when data or page
  size shrink ("3–1 of 1" is gone); sortable headers are keyboard stops
  (Enter/Space sort); the select-all box shows the mixed state; tree mode
  finally has the keyboard model its `treegrid` role promised (roving tab stop,
  Arrow/Home/End, Right/Left open/close or step into/out of a group, Enter →
  `rowClick`, Space toggles selection).
- **Forms: values and disabled state reaching the DOM** — `lc-email-input` never
  passed its form value to the inner `lc-input` (`setValue`/`reset`/initial
  values didn't render); `lc-rich-text-editor` lost a form's initial value in
  rich mode and stayed editable while disabled/readonly; `lc-switch`,
  `lc-textarea`, `lc-password-input`, `lc-verification-code-input`, `lc-select`
  and `lc-datepicker` mutated plain fields in `writeValue`/`setDisabledState`
  under OnPush, so `control.setValue()`/`disable()` left the DOM stale; `lc-combobox`,
  `lc-rich-text-editor`, `lc-tag-input` and `lc-date-range-picker` had no working
  `setDisabledState` at all. All of these are signal-driven now and honour the
  form control.
- **Checkbox / radio without a form control** — `checked`/`disabled`/
  `indeterminate` were internal signals, not inputs (the components' own
  Disabled stories bound a non-existent `[disabled]`); they are `model()`/`input()`
  now. Several `lc-radio` sharing a `name` without a control desynced (clicking B
  left A's dot filled) — siblings now uncheck each other like native radios.
- **Datepicker was permanently read-only** — `[attr.readonly]="readonly"` set the
  attribute even for `false`, so typing a date never worked. It does now: text is
  kept separately while typing, a date is committed only once it parses fully,
  partial text is reverted on blur. `minDate: new Date()` no longer disables
  today (min/max compare by calendar day — also in `lc-date-range-picker`);
  `closed` fires once (it fired twice via the overlay's `detach`), also in
  `lc-select`.
- **Select, multiple mode** — clicking an option's checkbox flipped the box but
  never changed the value (the click was swallowed); options are real
  `role="option"`s with `aria-selected` now, the checkbox is decorative. Trigger
  and panel carry full combobox/listbox semantics (`aria-controls`,
  `aria-activedescendant`, ids), keyboard works from the search input too, and a
  placeholder/`searchable`/`multiple` change after init is reflected (the
  computeds read non-signal inputs before).
- **Confirm dialog confirmed on Enter anywhere** — Enter with focus on Cancel or
  the close button triggered the (destructive) confirm. Enter now only confirms
  from the require-text input; the buttons keep their native behaviour.
- **Combobox** — clear emitted a fake `{value:'',label:''}` option instead of
  `null` and `writeValue(null)` left the old text standing; `debounceMs` was read
  once at construction (always 250); a failing `loadOptions()` killed the search
  forever with the spinner on. Dropdown moved to a CDK overlay (no more clipping
  in overflow containers); full listbox ARIA.
- **Number input** — "12abc" stayed in the field while the model kept 12;
  stepping drifted (0.1+0.2); no ArrowUp/Down. Invalid characters are stripped
  as typed, the field resets to the model on blur, steps round to the step's
  precision, arrows step.
- **Slider** — every instance shared `id="lc-slider"` (labels pointed at the
  first one); the initial value ignored `min` (negative fill); the unfilled track
  was invisible in dark. **Rating** — `radiogroup` of plain buttons, `onTouched`
  never called, `allowHalf` not selectable, `readonly` removed it from the tab
  order. **Tag input** — the input vanished (and focus with it) at `maxTags`;
  suggestions were mouse-only. **Search input** — `clear()` emitted twice,
  `debounceMs` frozen, no way to set the value from outside (`value` is a model
  now; `lc-filter-bar` binds it, so external resets clear the field).
- **Verification code input** — `length` was ignored until a form wrote a value
  (always six boxes), `complete` fired twice with `autoSubmit`, timers were never
  cleared, the mount auto-focus stole focus unconditionally (opt-in `autofocus`
  now), the hint was hard-coded to "…sent to your email" (`hint` input).
- **Tabs** — `tabList` was a `computed` over a `QueryList` (no signal
  dependency): tabs added or removed via `@for` after init never rendered. Arrow
  keys moved the selection but not focus; `selectedIndexChange` fired `0` on
  init. `contentChildren()` + `selectedIndex = model(0)`, focus follows, a
  removed selected tab falls back to the last enabled one.
- **Spacer sizes never applied** — `.spacer-xs {…}` in the component stylesheet
  could not match the host under emulated encapsulation; `<lc-spacer size="md">`
  had zero size. `:host(.spacer-*)` now.
- **Kanban board** — after the first drop the `columns` input was ignored for
  good (`linkedSignal` re-seeds it); cards are keyboard-operable (Enter/Space →
  `cardClick`, Alt+Arrows move cards and emit `cardMoved`). **List** — an action
  button's click also fired `itemClick`. **Avatar** — a single image error stuck
  for the component's lifetime (reset on `src` change). **Gantt** — a fixed SVG
  marker id collided across instances. **Notification center** — sorted the
  caller's array in place. **Accordion** — focusable content in a collapsed
  (aria-hidden) panel stayed in the tab order (`inert` now).
- **Charts** — bar and stacked-bar drew grid lines and bars on different scales
  (max 90 → top line "92", bar ends there); one nice scale now, negatives drawn
  from a zero baseline; area with an empty series produced "NaN"/"-Infinity"
  labels; waterfall labels drifted (0.30000000000000004) and totals got a "+";
  donut single segment relied on float noise; stacked-bar `showValues` and
  heatmap `colorMin` were dead inputs (implemented); scatter tooltip was white on
  white in dark; funnel/heatmap labels were white on tints. Every chart has an
  `ariaLabel` input defaulting to a generated summary of its data (the SVGs were
  `role="img"` with a static name, hiding every value), scatter points are
  keyboard-reachable, and a shared nice-scale / palette / formatter lives under
  `shared/` (`formatValue` input on value-rendering charts).
- **Log viewer** — `autoScroll` was declared but not implemented; the virtual
  window was sized from `parseInt(height)` (a `100%`/`50vh` height rendered six
  rows — measured now); the search highlight corrupted ANSI markup; pausing the
  stream re-subscribed and duplicated replayed lines; `[lines]="[]"` couldn't
  clear. **Chat** — no auto-scroll for incoming/streamed messages. **Diff
  viewer** — O(m·n) LCS matrix froze on large inputs (Myers' diff + size cap).
  **Gallery** — lightbox had no focus management. **Code block** — chrome ink
  followed the theme on an always-dark surface (fails contrast in light).
- **Icon** — fetched icons: a slow old response could overwrite a newer icon, every
  instance refetched, size/color changes after load weren't applied (cancel on
  change, shared cache, reactive decoration, SSR guards). **Theme service** —
  forced dark on first injection (clobbering a pre-bootstrap class), persisted
  nothing, never followed OS changes (adopts root class / `localStorage`,
  persists, subscribes to the media query). **Header** — the theme button toggled
  internally *and* emitted, so the documented wiring toggled straight back
  (`autoToggleTheme` input; hamburger exposes `aria-expanded`/`aria-controls` via
  `sidenavOpen`/`sidenavId`). **Sidenav** — a group containing the active route
  couldn't be collapsed; Escape checked `mode()` instead of `effectiveMode()`;
  drawer mode has dialog semantics and a focus trap.
- **Overlays close one at a time** — modal, drawer, popover, menu, tooltip and
  select/combobox/datepicker/date-range-picker all reacted to the same Escape (a
  confirm dialog over a modal closed both). A small internal overlay stack lets
  only the top-most overlay handle Escape and outside clicks. Drawer: SSR-unsafe
  `document` access, a close-timer race on quick re-open, scroll lock left on
  destroy. Tooltip: `aria-describedby` pointed at an id that was never set; no
  Escape; no flip at viewport edges. Menu: no `menu`/`menuitem` roles or arrow
  keys (it has them, and a spec).
- **Toast had no outlet** — nothing rendered `ToastService.toasts`; new
  `lc-toast-outlet` renders them per position inside persistent `aria-live`
  regions (`position` and stacking finally apply).
- **Typography and page header lost projected content in the browser** — both
  placed a `<ng-content>` per `@switch` branch (one per heading level); Angular
  projects into a single slot, so in an AOT build the h1/h2/… rendered *empty*
  (`<lc-typography>` showed no text at all in Storybook) and the page header's
  `title-suffix` slot only worked at level 1. One slot in an `<ng-template>`,
  stamped into the rendered branch.
- **Global `pre`/`code` followed the inverting neutral scale** — `pre` used
  `--color-neutral-900/-50`, which turned every `<pre>` (lc-code-block's body
  included) light on the dark theme; `code` used `--color-neutral-100`. `pre` is
  the same terminal-dark surface as lc-code-block in both themes, `code` a
  recessed theme surface; lc-code-block's body no longer inherits the page rule.
- **Checkbox looked like a radio** — the smallest radius token is 10px, which
  rounds a 16–20px box into a circle; the box has a 4px corner now.
  **Switch** with `labelPosition="right"` sat at the far right of its line
  (reversed flex row packed at the end). **Scatter plot**'s x-axis title
  overlapped the tick labels.
- **Typography** — `weight` never applied (`!important` in every variant); the
  stylesheet leaked global utility classes (`.mb-4`, `.uppercase`, `.text-center`,
  `.line-clamp-*`, …) that shadowed Tailwind — prefixed `lc-typography--*` now.
  **Container** depended on Tailwind utilities the library doesn't ship (own
  CSS now). Undefined tokens `--transition-fast/-normal`, `--spacing-0\.5`,
  `--color-bg-disabled` referenced in breadcrumbs/pagination/tabs/
  verification-code-input (invalid declarations → no transitions, collapsed
  padding, light disabled boxes in dark).
- **Theming** — text drawn with the raw fill token `--color-error` (~1.9:1 in
  dark) in textarea/checkbox/radio/verification-code/typography →
  `--color-text-error`; checked checkbox/radio/switch fills use
  `--color-primary-fill` + `--color-on-primary`; the inverting neutral scale is
  no longer used as fixed ink or surface (sidenav rail tooltip was white on
  white in dark, footer dark variant, document-viewer code block invisible in
  both themes, list/tree-view/kanban/select/datepicker/combobox surfaces);
  hero's light variant pins dark ink on its pastel gradients; logo follows the
  app's theme class instead of `prefers-color-scheme`; spinner's `.dark`
  override that double-inverted the primary scale is gone; Tailwind-blue focus
  rings replaced by the primary ring; the light ANSI palette of the log viewer
  is keyed to `:root.light`.
- **Accessibility, across the board** — `<label for>` + per-instance ids and
  `aria-describedby`/`aria-invalid` wiring in textarea, number-input, tag-input,
  color-picker, switch, verification-code-input, password-input, slider;
  keyboard access for everything that was click-only (stepper steps, list items,
  description-list items, gantt bars, calendar cells, notification items,
  log lines, tree-view with roving tabindex and Arrow/Home/End, toggle-group as a
  radiogroup, tabs focus); `progress-ring` is a `progressbar`; chip no longer
  nests interactive elements; callout/alert announce as `status` unless
  error/warning; decorative icons are marked decorative.
- **Dependency viewer: labels fit their boxes** (`lc-dependency-viewer`) — the
  box was a fixed 160×40 and the label a single centred line, so anything past
  ~22 characters ran out both sides of the box (and, in white on a dark type
  colour, simply vanished against the canvas). Boxes now size themselves to the
  graph's labels: one width per graph, from 160px up to 240px for the longest
  label; past the cap a label wraps onto a second line (the whole graph then
  uses the taller 54px box) and what two lines still can't hold is ellipsised,
  with the full label as a native tooltip. Text is measured in the label font
  actually in use (canvas `measureText`; a metric estimate stands in where
  there is no canvas, e.g. SSR/jsdom). Short-labelled graphs render exactly as
  before. `minNodeSize` is still "smallest node width in px" — it now scales
  against the graph's actual box width.
- **Dependency viewer: cross-references between siblings no longer run through
  the nodes they connect** (`lc-dependency-viewer`) — for two nodes in the same
  column the "direct" S-curve had nowhere to go but backwards through both
  endpoints, and surfaced only as a diagonal stub between them; several
  dependencies on one sibling were then bowed at the same distance and drawn on
  top of each other. Routing now depends on where the target sits: a later
  column takes the gutter S-curve as before, an earlier one bows around the
  rows, and siblings bow *beside* their column — never through it — with
  overlapping bows spread into nested lanes (shorter span inside, 18px apart)
  so every arc stays its own line with its own arrowhead. A bow's label now
  sits just outside its apex instead of on top of the arc (and of whatever
  arrowhead landed under it); bows clear the collapse toggle discs and attach
  beside them (an arrowhead under the disc was invisible); the gutter between
  levels widens when nested bows and their labels would otherwise reach the
  next level's boxes; and bows are no longer clipped at the layout's edge.
  Fitting (`autoFit` / `fitMode`) accounts for the labels' real extent.

### Added

- `lc-toast-outlet` (`ToastOutletComponent`); `ToastComponent.announce`.
- Inputs: `lc-input.value` (model), `lc-search-input.value` (model) +
  `valueChange`, `lc-checkbox.checked/indeterminate` (models) + `disabled`,
  `lc-radio.checked` (model) + `disabled`, `lc-tabs.selectedIndex` (model),
  `lc-calendar.view` (model) + `labels`, `lc-callout.visible`/`lc-alert.visible`
  (models), `lc-list.clickable`, `lc-description-list.clickable`,
  `lc-log-viewer.clickableLines`, `lc-accordion.headingLevel`,
  `lc-progress-ring.ariaLabel/showLabel`, `lc-gantt-chart.locale/labelsHeader`,
  `lc-notification-center.dateLocale`, `lc-date-range-picker.locale`,
  `lc-verification-code-input.hint/autofocus`, `lc-number-input.helperText/error/
  ariaLabel`, `lc-search-input.inputId/ariaLabel/ariaLabelledBy`,
  `lc-toggle-group.ariaLabel/ariaLabelledBy`, `lc-header.sidenavOpen/sidenavId/
  autoToggleTheme`, `lc-stepper.optionalLabel/stepAriaLabel`, `lc-pagination`
  label inputs (`previousLabel`, `nextLabel`, `infoText`, …), `lc-diff-viewer.
  maxLines`, `lc-chat.inputLabel`, charts: `ariaLabel`, `formatValue`,
  `lc-scatter-plot.interactive`, `lc-sparkline.fluid`.
- Methods: `lc-combobox.clear()`; `TimelineItem.id`.
- Specs for components that had none (empty-state, logo, menu, password-input,
  skeleton, spinner, verification-code-input, toast component/outlet) and
  behaviour tests for every fix above; the library suite grew from 2 146 to
  2 736 tests.
- **Dependency viewer: "Long Labels & Sibling Dependencies" story** — long,
  wrapping and ellipsised labels together with a fan of same-column
  dependencies.

### Breaking changes

Template bindings keep working everywhere; what changed is programmatic access
and a few DOM/semantic details:

- **Signal inputs** — `lc-switch`, `lc-textarea`, `lc-password-input`,
  `lc-verification-code-input`, `lc-select`, `lc-datepicker` moved from
  `@Input()` fields to `input()` signals: read `component.disabled()` instead of
  `component.disabled`. `lc-switch.checked` is an input and the effective state is
  `checkedState()`; its `onKeyDown` method is gone (the control is a native
  `<button role="switch">`).
- **Models instead of output properties** — `lc-input.valueChange`,
  `lc-checkbox.checkedChange`, `lc-radio.checkedChange`,
  `lc-tabs.selectedIndexChange`, `lc-calendar.viewChange` are the model's
  change outputs now: still bindable with `(xChange)`, but no longer class
  properties to `subscribe()` to (subscribe to the model). They also emit when a
  form control writes a value.
- **Tabs** — `tabs` is a `Signal<readonly TabComponent[]>` (was a `QueryList`),
  `registerTab()` is removed, `TabComponent.template` is a signal;
  `selectedIndexInput` remains as a deprecated alias.
- **Chip** — the removable wrapper is no longer `role="button"` (Enter/Space on
  the wrapper no longer removes; the labelled remove button does);
  `onKeydown`/`onDeleteKeydown` removed. Clickable + removable renders two
  sibling buttons.
- **Table** — `DisplayRow.absIndex` / `CellEditEvent.rowIndex` / callback
  `rowIndex` are the index into `data`, not the on-screen position.
- **Typography** — utility class names are prefixed (`.lc-typography--uppercase`
  instead of `.uppercase`, etc.); `weight` defaults to unset.
- **Container** — no longer emits Tailwind classes; sizes and padding come from
  its own stylesheet. **Spacer** sizes actually apply now.
- **Sparkline** no longer stretches to its container by default (`fluid` opts in);
  an explicit `width` on the other fluid charts acts as a max-width.
- **Rich text editor / markdown** — raw HTML in markdown renders as text (RTE:
  except `<u>`); `javascript:` links render as plain text.
- **Document viewer** — markdown DOM is `lc-markdown`'s (the private
  `.doc-viewer__md-*` classes are gone).
- **Callout / alert** default to `role="status"` (error/warning keep `alert`);
  `visible` is a public model. **Toggle group** exposes radio semantics instead
  of `aria-pressed`. **Logo** renders two `<img>` (no `<picture>`).
- **Theme service** persists the choice in `localStorage` (`lc-theme`) and adopts
  an existing root class on start; light `META_COLOR` follows
  `--color-background`.
- **Modal** `backdropClicked` is not emitted while another overlay is on top;
  **drawer** `close()` unlocks scrolling only once `open` is false.

## [2.21.1] - 2026-08-17

### Fixed

- **Sidenav: the collapsed rail's count badge sits on its icon again**
  (`lc-sidenav`) — three defects stacked into one badge that read as a sticker
  floating beside the item rather than a count on the glyph:
  - It was anchored to the item's top-right corner and pushed a further
    `translate(4px, -4px)` outward, so with its ring it ended up ~6px above and
    ~8px right of the 40×42 item — inside the 8px rail gutter, detached from
    the icon. It is now tucked at `top: 4px; right: 4px`, fully inside the item
    box and overlapping the glyph's top-right corner.
  - The ring and backdrop rendered as an oval sitting low behind a round
    badge: the `lc-badge` host is a block box around an `inline-flex` child and
    picked up the line box's descender space. The host is `display: flex` now
    and hugs the badge exactly.
  - The variant's own 1px hairline read as a second outline on top of the
    rail-colored ring, and its 1px per axis inflated the single-digit bubble to
    18×18. The border is off in the collapsed rail (the ring alone separates
    badge from glyph) and the padding is 3px, so one- and two-digit counts stay
    circular.
  Badge colors are unchanged — the rail still renders whatever
  `NavigationItem.badge.variant` asks for. Expanded sidenavs are untouched:
  every change is scoped to `.lc-sidenav--collapsed`.

## [2.21.0] - 2026-08-16

Completes 2.20.0's hamburger alignment: that release aligned the toggle per
state, which meant the toggle (and the header content beside it) shifted 10px
whenever the sidenav opened or closed. The shift is gone — because its cause,
a moving icon column in the sidenav itself, is fixed.

### Fixed

- **Sidenav: the icon column no longer moves when toggling** (`lc-sidenav`) —
  expanded and collapsed used different horizontal gutters (16px nav + 12px
  item padding vs. 8px + 10px), so the nav icons sat at 38px expanded but at
  28px on the collapsed rail and jumped 10px sideways on every toggle. Both
  states now share one gutter and the icons stay at 28px throughout. The
  expanded nav's gutter is the visible change: items sit 8px from the sidebar
  edge instead of 16px (section headlines keep their existing alignment with
  the item labels). Vertical padding, the rail width and the expanded width
  are unchanged.
- **Header: the hamburger no longer shifts with the sidenav** (`lc-header`) —
  with one fixed icon column to align to, `--lc-header-hamburger-slot` is
  a constant again (56px → icon at 28px, correct in both states). Apps that
  bound the var to their collapse state per 2.20.0 should drop that binding;
  the slot's width transition is gone with it.
- **Header: the hamburger and the brand read as one group again**
  (`lc-header`) — the toggle used to sit in a rail-wide (56px) box that
  centered a 24px glyph, so 16px of dead box separated it from the logo and
  the row's flex gap landed on top of that: 32px of clear space beside the
  brand's own 12px, which read as a hole rather than a group. The box is now
  the glyph, and the alignment is done by a negative left margin instead — the
  glyph's center still lands on the sidenav icon column. The distance to the
  brand is a single explicit value, `--lc-header-hamburger-gap` (default 8px).

### Added

- **Sidenav: icon-column geometry hooks** (`lc-sidenav`) —
  `--lc-sidenav-rail-width` (56px), `--lc-sidenav-nav-padding-x` (8px) and
  `--lc-sidenav-item-padding-x` (10px). Keep the invariant
  `nav-padding-x + item-padding-x + icon-size / 2 == rail-width / 2` when
  overriding, and set the header's `--lc-header-hamburger-slot` to the same
  rail width, so the alignment survives a custom rail.

---

Also in this release: nine findings from an app's move to the
light palette (measured in the running app, 15.–16.08.2026). Seven of them
were being worked around app-side.

### Fixed

- **Light palette: a card could not lift off the page** — `--color-background`
  and `--color-surface` were both `#ffffff`, so the page and the card sat on
  the same level and a panel could only separate itself with a line. That is
  the shared cause behind both "too many lines" and "one white mass". The page
  now sits below the card (`--color-background` → neutral-100), giving light
  the layering dark already had. Six components that used `--color-background`
  for a *card-level* fill (combobox input and panel, sticky table cell, rich
  text editor) now use `--color-surface`, so they stay white; radio and
  checkbox were reading `--color-background-primary`, which was never defined
  in any palette — their box was transparent, and is now `--color-surface`.
- **Badge and chip used a fill color as text color** (`lc-badge`, `lc-chip`) —
  `color: var(--color-warning)` and friends are fills; as text on a light tint
  they measure ~1.9–2.3:1 against a 4.5:1 requirement. Both now take their ink
  from the new `--color-on-*-subtle` tokens, which clear 4.5:1 in both
  palettes. The same substitution fixes the selected tab label
  (`--color-primary-500` was 4.37:1 on light).
- **Dark palette had the same defect, unmeasured** — `--color-error` and
  `--color-info` resolve to the raw `#9d0e0e` / `#3b6588` fills, which as text
  on a dark surface measure ~1.9:1 and ~2.4:1. The dark `--color-on-*-subtle`
  set uses the light end of each ramp instead.
- **`theme="dark"` did nothing to the colors** (`lc-sidenav`, `lc-header`) —
  `.lc-sidenav--dark` and `.lc-header--dark` declared the same semantic tokens
  as their default blocks, and those flip with the root theme: under a light
  root, a bar marked "dark" rendered light. Both now carry literal dark
  values, so a two-tone shell (light content, dark navigation) is reachable
  through the documented input instead of an app-side override.
- **`showLogo` alone rendered nothing** (`lc-header`) — the brand block also
  required `logo` or `title`, so `showLogo` on its own produced an empty,
  0px-wide brand area with no error and no warning. It now renders the emblem.
- **Solid buttons failed contrast** (`lc-button`) — three separate defects, all
  in the fill/ink pairing rather than in any component:
  - *Primary*: white on the brand teal `-500` is 4.37:1. The fill is one step
    down the ramp now (`-600`, white 6.2:1), hover `-700`, active `-800`.
    **This darkens the primary button in both palettes** — the same ramp on
    purpose, since white contrast does not depend on the surrounding palette
    and the two themes are meant to share one brand fill. In dark the button
    now separates from the page at 2.9:1 instead of 3.7:1; still readable as a
    shape, but that is the trade this makes.
  - *Primary hover in dark*: went **lighter** (`-400`), where white measures
    1.91:1 — the hover was the least legible state of the button. It now
    darkens like everywhere else.
  - *Warning*: white on amber `#e1a040` is 2.26:1. Amber carries dark ink, so
    `.btn-warning` uses the new `--color-on-warning` (~7.9:1) and its
    hover/active shift brightness instead of swapping in a darker amber, which
    would walk the contrast back down under dark ink.

  Secondary (4.6:1), info (6.2:1) and danger (8.4:1) were already passing and
  are unchanged.

### Added

- **`--color-on-{primary,success,warning,error,info}-subtle`** — the legible
  ink for a semantic color as *text*, per palette (light: the `-700`/dark end
  of the ramp; dark: the light end). Pairs with the `--color-*-subtle` fills
  from 2.18.0: fill from one, ink from the other.
- **Badge and chip theming hooks** — `--lc-badge-bg` / `-fg` / `-border` and
  `--lc-chip-bg` / `-fg` / `-border`. Variants now only set these, so an app
  restyles a badge from the outside instead of overriding variant classes.
- **`--color-surface-raised` and `--color-surface-sunken` in both palettes** —
  the level above the card (menus, popovers) and the recessed level inside it
  (table heads, meta strips, code). `--color-surface-sunken` already existed;
  `-raised` is new, and `--color-surface-secondary` is an alias of `-sunken`.
- **`--color-border-subtle`** — a third border weight below `--color-divider`,
  for inner hairlines that should barely register. It was not defined at all
  before (apps that referenced it got nothing).
- **Light-tuned elevations** — `--elevation-1…4` in the light palette are no
  longer the dark scale's wide 35–48% black blurs, which render as a grey
  cloud on white. Light now has its own two-layer, ink-tinted scale.
- **Markdown and card title size hooks** — `--lc-markdown-h1…h6` and
  `--lc-card-title-size`. The bare `.lc-markdown h2` / `.card__title` rules
  outranked any single-class app selector, forcing apps into
  `lc-markdown .lc-markdown h2` just to change a font size.
- **Aliases for names apps kept reaching for** — `--color-danger`,
  `--color-warning-strong`, `--color-text-warning` / `-success` / `-error`,
  `--color-background-primary`. Defined as aliases, so there is still one
  source of truth per value. Deliberately *not* added: `--space-*` and
  `--radius-*` — the canonical names are `--spacing-*` and `--border-radius-*`,
  and blessing a second geometry vocabulary would make the ambiguity worse.

### Changed

- **Sidenav theming hooks moved to the host** (`lc-sidenav`) — the default
  `--lc-sidenav-*` block sat on the inner `.lc-sidenav` element, so an app had
  to write `lc-sidenav .lc-sidenav { … }` to out-specify it. The defaults are
  on `:host` now; an ordinary qualified rule on `lc-sidenav` wins.
- **The type scale is documented as two scales** — `--font-size-*` carries UI
  chrome (`xs`/`sm`/`lg`: labels, control and component text) and content
  (`base`/`xl`/`2xl`+: prose and page titles). `--font-size-base` being 16 does
  not mean components render at 16; component text is chrome. Card titles now
  name their step (`--font-size-lg`) instead of a loose `1.125rem`.

## [2.20.0] - 2026-08-16

### Changed

- **Header: hamburger aligns with the sidenav icon column** (`lc-header`) —
  the sidebar toggle no longer floats inside the header's left padding
  (previously ~47px in, while the collapsed rail centers its icons at 28px).
  It now renders in a fixed-width slot flush with the header's left edge,
  centering the icon at half the slot width. The slot is
  `--lc-header-hamburger-slot` (default `56px` → icon at 28px, the center of
  the collapsed 56px rail; `76px` → 38px, the expanded nav's icon column).
  Apps toggling the sidenav can bind the var to the collapse state and the
  slot width transitions in step with the sidenav's width animation — see the
  new *Above a Sidenav (Aligned Hamburger)* story. The toggle also lost its
  redundant host-level padding/hover box (the inner ghost button already
  provides hover and focus states), which had doubled up the hit-area visuals.

## [2.19.0] - 2026-08-14

Follow-up to 2.18.0: fixes the last remaining
app-side kit override (a bug, not theming) and adds the three hooks the
2.18.0 set didn't cover.

### Fixed

- **Pipeline: horizontal connector length** (`lc-pipeline`) — the connector
  is absolutely positioned inside the marker, and the marker was
  `position: relative`, so the connector's `width: calc(100% + gap)`
  resolved against the marker-sized box instead of the full-width step: the
  line collapsed to a stub that never reached the next node. The marker no
  longer establishes a containing block; the connector now resolves against
  `.lc-pipeline__step` and spans node-center to node-center as designed.
  The same change repairs the vertical connector's height calculation
  (previously 0 against the marker). Apps that patched this with a
  positioning override on `.lc-pipeline__marker` can drop it.

### Added

- **Accordion: padding and container-border hooks** (`lc-accordion`) —
  `--lc-accordion-header-padding` and `--lc-accordion-body-padding`
  (shorthands that win over the size variants; the body hook sets the
  *expanded* padding — the collapsed state keeps zero vertical padding,
  which the collapse animation depends on), and `--lc-accordion-border`
  recolors the outlined container's border (e.g. a tinted frame for the
  "current" section).
- **Page header: subtitle line clamp** (`lc-page-header`) —
  `--lc-page-header-subtitle-line-clamp` caps the subtitle at N lines
  (e.g. `2` for the collapsible project-detail header). The subtitle's
  default display is now `-webkit-box` — rendering plain text identically
  to the previous `block` — so setting only the clamp hook is enough;
  `--lc-page-header-subtitle-display` still overrides (and `none` still
  hides).

## [2.18.0] - 2026-08-14

Closes the seven gaps that an app's move to the kit found
(2026-08-14): missing tint tokens, tooltip and inline-link support on the
button, an alert action slot, four theming hooks that previously forced
`::ng-deep`, a status-dot atom and an inline progress bar.

### Added

- **Subtle tint tokens** — `--color-primary-subtle`, `--color-success-subtle`,
  `--color-warning-subtle`, `--color-error-subtle`, `--color-info-subtle`:
  barely-there washes of the semantic palette for tinted section backgrounds,
  chips and highlighted rows (the teal "current" accordion section, amber
  wait chips, red escalation surfaces). Light theme uses solid hexes so
  stacked elements don't accumulate opacity; dark theme uses translucent
  washes of the raw scale (the badge-fill recipe), so they tint whatever
  surface they sit on. Pair with the matching `--color-*` for the ink on top.
- **Button: `disabledReason` and `title`** (`lc-button`) — first-class tooltip
  inputs. `title` renders as the native tooltip; `disabledReason` takes over
  while the button is disabled or loading, so "disabled ⇒ why" is expressible
  without an `[attr.title]` workaround. Contractual: the tooltip appears over
  the *disabled* button too — the inner button now explicitly keeps
  `pointer-events: auto` in the disabled state, with a test pinning it.
- **Button: `inline` mode** (`lc-button`) — renders the button as inline text
  that flows with the surrounding copy and inherits its font size, weight and
  line-height. Pair with the (existing) `variant="link"` for links inside
  copy, linked rollup counters and clickable row titles; the focus ring
  drops to a small radius so it hugs the text. New hooks
  `--lc-button-link-fg/-hover-fg/-active-fg` recolor the link ink (e.g.
  `inherit` for a row title that only underlines on hover).
- **Alert: action slot** (`lc-alert`) — project a button with `slot="action"`
  to render it right of the body, vertically centered: the standard "error
  state with retry" pattern without sibling-layout workarounds. Nothing
  projected ⇒ nothing rendered (no stray gap).
- **New component: `lc-status-dot`** — the traffic-light atom for list rows,
  rails and boards. Five semantic tones (`done`, `run`, `wait`, `blocked`,
  `open`), optional `pulse` for in-progress states (an expanding ring in the
  tone's color; static under `prefers-reduced-motion`), sizes `md` (8px) and
  `sm` (6px) for dense rows. Decorative by default (`aria-hidden`); pass
  `label` to expose the state via `role="img"`.
- **Progress bar: `inline` mode** (`lc-progress-bar`) — the bar flows with a
  list row at a fixed width (`--lc-progress-bar-inline-width`, default 5rem)
  instead of filling its container. The new `--lc-progress-bar-height` hook
  sets an exact track height over any size — the canvases' 6px rollup bar is
  `size="sm" [inline]="true"` with `--lc-progress-bar-height: 6px`. (Thin
  tracks already existed: `size="xs"` is 2px, `sm` 4px.)
- **Theming hooks instead of `::ng-deep`** — stable CSS custom properties for
  the four spots apps were piercing:
  - `lc-accordion`: `--lc-accordion-header-bg`, `--lc-accordion-header-fg`,
    `--lc-accordion-header-border`, `--lc-accordion-header-hover-bg` (the
    tinted "current" section: set bg to `var(--color-primary-subtle)`).
  - `lc-select`: `--lc-select-clear-display` (e.g. `none`),
    `--lc-select-clear-fg`, `--lc-select-clear-hover-fg`,
    `--lc-select-clear-hover-bg`.
  - `lc-page-header`: `--lc-page-header-subtitle-display` (e.g. `none` for
    the collapsed header), `--lc-page-header-subtitle-fg`,
    `--lc-page-header-subtitle-font-size` (wins over all size variants).
  - `lc-pipeline`: `--lc-pipeline-node-bg`, `--lc-pipeline-node-fg`,
    `--lc-pipeline-node-border` (joining the existing `--lc-pipeline-*`
    hooks).

  New Storybook stories *Inline Link*, *Disabled With Reason* (Button),
  *With Action* (Alert), *All Tones* / *In List Rows* (Status Dot) and
  *Inline In List Rows* (Progress Bar).

## [2.17.0] - 2026-08-13

### Added

- **Tabs: per-tab badges** (`lc-tab`) — a `badge` input (string or number)
  renders a count or status label after the tab label, and `badgeVariant`
  picks its color (`default` | `primary` | `success` | `warning` | `error` |
  `info`, default `default`). The badge is the existing `lc-badge` (size
  `xs`, pill), so colors track the DS2.0 semantic palette automatically in
  both themes. `0` renders as a badge; `undefined`, `null` and `''` hide it,
  so a count can be cleared without restructuring the tab. In vertical
  (sidebar-style) tabs the badge sits at the trailing edge of the tab button.
  The badge keeps a constant font-weight, so selecting a tab (semibold label)
  doesn't reflow it. Tab buttons are now `inline-flex` with the density gap;
  tabs without a badge render exactly as before. New Storybook story
  *With Badges*.

## [2.16.0] - 2026-07-21

### Added

- **Dependency viewer: `layout="layered"`** (`lc-dependency-viewer`, default
  `tree` — no change to existing usage) — a layered/DAG layout that places nodes
  by their depth in the *dependency* graph instead of by their depth in the
  `children` nesting. A node always sits past everything it depends on
  (longest-path layering), so `direction="horizontal"` reads as an order of work
  left→right and nodes that depend on nothing start the first layer; a node with
  several predecessors clears the deepest of them rather than sitting beside it.
  Crossings are minimised with Sugiyama's median heuristic (alternating sweeps,
  best result kept), then a coordinate pass slides nodes toward the middle of
  their neighbours so chains run straight instead of stair-stepping — on a
  20-node plan-shaped graph handed over in arbitrary order that is a ~55%
  reduction in crossings versus arrival order. `direction="vertical"` turns the
  layers into rows.

  Both link kinds are treated as precedence: `dependsOn` says "this comes after
  that", and a `children` link says the same of a parent and its child. Layering
  over their union is what keeps a `children` edge pointing with the flow instead
  of doubling back, and means **every** link is drawn — including the
  multi-predecessor ones a tree layout has to discard to keep one parent per
  node. Cycles are tolerated: a DFS picks the links that close each loop, the
  rest is layered as a DAG, and the loop-closers are drawn as dashed return
  edges, so a graph that turns out to be cyclic still renders.

- **Dependency viewer: `root` accepts an array** (`lc-dependency-viewer`) — a
  forest, which is how you feed a flat set of items that has no natural root
  (specs related only by `dependsOn`). Previously such a set had to be wrapped in
  a synthetic root, which then occupied the first layer on its own. In `tree`
  mode each root gets its own band along the secondary axis; a node reachable
  from two roots is still laid out exactly once.

- **Dependency viewer: `fitMode`** (`lc-dependency-viewer`) — `contain` (fit both
  axes; what `autoFit` does, which it now supersedes), `fit-width` (fit the
  width, let the height follow the graph) or `none`. Defaults to `autoFit`'s
  setting and overrides it when set. `fit-width` is the answer to "everything
  fits but nothing is readable": nodes keep a legible size and the *page*
  scrolls, while the graph itself never scrolls internally. Past roughly 20 nodes
  a process view generally wants it.

- **Dependency viewer: `minNodeSize`** (`lc-dependency-viewer`) — a floor, in px
  of node width (160px unscaled), on how far fitting may shrink the nodes. Below
  it the fit stops scaling down and lets the graph overflow, which `fit-width`
  turns into page scroll. Never enlarges a graph that already fits.

  New Storybook stories *Layered — Order of Work*, *Layered — Vertical*,
  *Layered — Fit Width*, *Layered — Minimum Node Size*, *Layered — Relation
  Types* and *Layered — Cycle Tolerance*.

## [2.15.0] - 2026-07-21

### Added

- **Dependency viewer: `autoFit`** (`lc-dependency-viewer`) — scales and centres
  the graph so all of it fits the canvas, re-fitting on container resize (via
  `ResizeObserver`) and whenever the graph changes shape. The fit only ever
  shrinks: it never enlarges past 100%, so a two-node graph keeps its natural
  size instead of ballooning to fill the frame. Under `autoFit` the `anchorNodeId`
  compensation stands down (both move the pan on relayout, and they would
  otherwise fight over it) and `resetView()` re-fits rather than snapping back to
  100%. The bounding box is taken from the node boxes plus the edge label points,
  which is what puts a bowed cross-reference's apex inside the fit.
- **Dependency viewer: `interactive`** (`lc-dependency-viewer`, default `true`) —
  `false` freezes the viewport: no drag-pan, no wheel-zoom, no toolbar zoom
  buttons, and no grab cursor. The wheel event is left un-prevented so the page
  behind the viewer still scrolls. Content interaction is untouched — `nodeSelect`
  and `nodeExpand` still fire and collapse toggles still work, so a static viewer
  is still click-through. Together with `autoFit` this is the
  everything-at-a-glance configuration: new Storybook stories *Auto Fit*,
  *Auto Fit Vertical*, *Static Overview* and *Static Without Auto Fit*.
- **Dependency viewer: `fit()`** (`lc-dependency-viewer`) — imperative counterpart
  to `autoFit`, alongside the existing `focusNode()` / `resetView()`.

### Fixed

- **Dependency viewer: the legend was pushed out of the frame, and the canvas
  overhung its container** (`lc-dependency-viewer`) — the host was a plain block
  and the canvas took `height: 100%`, which resolves against the *host*, not
  against the space left over by the toolbar and legend. The canvas therefore
  overhung by the toolbar's height, shunting the legend past the host's
  `overflow: hidden` edge. The host is now a column flex container and the canvas
  takes the remaining space. This is also what makes `autoFit` correct: it now
  measures the viewport the user can actually see.

## [2.14.0] - 2026-07-20

### Fixed

- **Sidenav: badge on the collapsed rail was unreadable and covered the icon**
  (`lc-sidenav`) — the collapsed-mode overrides set `font-size` / `min-width` /
  `padding` on `.lc-sidenav__nav-badge`, which is the `lc-badge` **host**; the
  visible element is the inner `.lc-badge` the component renders, so none of
  them applied and the badge stayed at full `xs` size (20px) inside a 40px
  item. On top of that the badge variants use translucent fills, so the icon
  glyph showed through the badge. The badge is now sized as a real count
  bubble (16px, 10px/600 text) via `::ng-deep`, anchored to the item's
  top-right corner and nudged outward so 1–2 digit values clear the glyph
  entirely, and given an opaque backdrop plus a 2px ring in the rail color
  (new `--lc-sidenav-badge-ring` token, follows `--lc-sidenav-bg`) so wider
  values like `99+` stay legible where they do overlap. New Storybook story
  *Collapsed Rail — Badges* covers the variants and value widths on both
  themes.
- **Header: the built-in Logout menu item rendered a "?" placeholder**
  (`lc-header`) — its icon was the un-aliased Heroicon name
  `arrow-right-start-on-rectangle`. Now resolves to Tabler `logout`.

### Added

- **Icon: 11 more documented Heroicon aliases** (`ICON_ALIASES`) — every
  Heroicon name still referenced anywhere in this library now resolves instead
  of falling back to the placeholder: `cpu-chip`, `clipboard-document-list`,
  `archive-box`, `puzzle-piece`, `paper-airplane`, `presentation-chart-bar`,
  `chat-bubble-left`, `chat-bubble-left-right`, `building-office`,
  `rocket-launch`, and the logout arrow in both Heroicon spellings
  (`arrow-right-start-on-rectangle`, `arrow-right-on-rectangle`).
  `beaker` / `table-cells` / `code-bracket` / `question-mark-circle` stay
  deliberately un-aliased — they are the documented "did you mean …?"
  examples — so the stories that used them now name their Tabler icon
  directly.

## [2.13.1] - 2026-07-19

### Fixed

- **Icon: SPA `index.html` fallback can no longer be injected** (`lc-icon`) —
  reported from a production incident (CLS 0.66 from 34 instances of
  a typo'd icon name). In SPA deployments the server answers missing asset
  paths with the `index.html` fallback and status 200; `lc-icon` injected that
  document unchecked via `bypassSecurityTrustHtml`, once per instance. Three
  layers of fixes:
  - Unknown icon names are caught **before** any request — in production as
    well as dev — with exactly one console warning per name and the visible
    "?" placeholder. Note: names outside `ICON_NAMES`/`ICON_ALIASES` that
    happened to be servable are no longer fetched.
  - HTTP responses are validated before rendering: `text/html` content-types
    are rejected, and the body must parse as a standalone `<svg>` document
    (parse errors and non-SVG roots are dropped with one warning per name).
    `processSvgString` no longer returns unparseable input verbatim — that was
    the actual injection point.
  - `bypassSecurityTrustHtml` is confined to a single documented funnel that
    only ever receives parsed, re-serialized SVG.
  `strict` is unchanged (dev/CI escalation: throw on unknown names) and
  documented in the Storybook docs alongside the new SPA-safe loading
  behavior.

## [2.13.0] - 2026-07-18

Closes the six gaps found while building app views with
the kit only (2026-07-18): one chat-rendering bug and five missing
capabilities that previously forced app-side custom builds.

### Added

- **New component: `lc-split-pane`** — resizable two-pane layout container.
  Projects `slot="start"` / `slot="end"` panes side by side with a
  draggable separator: pointer-capture drag within `minSize` / `maxSize`
  (px or a percentage of the container, e.g. `'55%'`), double-click to restore
  `initialSize`, and full keyboard support (focusable separator with
  `role="separator"`, `aria-valuenow`; ←/→ resize by `step`, Home/End jump to
  the bounds). With `storageKey` the width persists to localStorage and
  survives a reload. Below the `stackBelow` viewport breakpoint the panes
  stack vertically and the resizer disables. `sizeChange` reports every
  applied width.
- **Chip: clickable chips** (`lc-chip`) — `clickable` renders the chip as a
  real `<button type="button">` with hover / active / `:focus-visible` states
  and a new `chipClick` output, so chips can act as navigation / action
  elements. Combinable with `removable`: the ✕ fires only `remove`, never
  `chipClick` (inside a clickable chip it renders as a focusable
  `role="button"` span, since nesting native buttons is invalid HTML).
  `disabled` suppresses `chipClick` and sets `aria-disabled`. Non-clickable
  chips render exactly as before — no button wrapper.
- **Breadcrumbs: click navigation without URLs** (`lc-breadcrumbs`) — items
  without `url` now render as buttons and emit the new `itemClick` output
  instead of navigating, for breadcrumbs that switch in-memory state
  (e.g. the parent chain of a selected node). `BreadcrumbItem` gains an
  optional `id` for handling those clicks. Items with `url` keep their
  router-link behavior, and the last item stays non-interactive with
  `aria-current="page"`.
- **Tree view: generic object trees** (`lc-tree-view`) — `TreeNode.type` is
  no longer restricted to `'file' | 'folder'`: any string marks a custom
  domain type, rendered with a colored type dot (`color`, any CSS color or
  token) or an explicit `icon` instead of the file-icon heuristics. Any node
  with children can now expand regardless of type. Two new `status` values
  complement the existing git-ish ones: `'success'` renders a ✓ indicator and
  `'busy'` a pulsing dot (static under `prefers-reduced-motion`, with
  `aria-busy` on the tree item). Plain file trees render exactly as before.
- **Toggle group: per-option dot indicator** (`lc-toggle-group`) —
  `ToggleOption.dot` renders a small status dot right of the label, e.g.
  an unread marker on a tab-like option. `dot: true` uses the `warning` tone;
  `'warning' | 'error' | 'success'` pick a semantic color explicitly. The dot
  never changes the option height.

### Fixed

- **Markdown: `---` ripped ~48px holes into chat bubbles** (`lc-markdown`) —
  the `chat` variant condensed every block element except `hr`, which still
  inherited the base `1.5em` margin. Since LLM answers routinely use
  `---` as a section divider, chat transcripts showed large empty gaps. An
  `hr` in `variant="chat"` now spans 16px total; `default` and `compact` are
  unchanged.

## [2.12.1] - 2026-07-15

### Fixed

- **Dependency viewer: edge labels were hidden behind nodes** (`lc-dependency-viewer`) —
  labels are drawn in their own pass after the nodes now, and carry a halo in the
  viewer's background colour so they stay legible wherever they land.

  Partly a regression from 2.12.0: labels have always been drawn before the nodes, but
  while the node fills were translucent they showed through faintly. Making the fills
  opaque (to stop edges bleeding through) turned "faint" into "invisible".
- **Dependency viewer: edge labels sat 8px off their edge** — `labelY` is an SVG
  baseline, and the label was additionally nudged up by 8px, so the text ended up ~16px
  above the point it marks. In a 24px gutter between stacked siblings that pushed it out
  of the gap and onto the node above (measured: 5px into the box for 3 of 4 labels in
  the "Complex Relationships" story). Labels are now centred on their edge's midpoint
  via `dominant-baseline`, and clear the nodes without any change to the layout spacing.

## [2.12.0] - 2026-07-15

### Changed

- **Page layout caps content width by default** (`lc-page-layout`) — **visible change
  for every page using this component.** Header, body and footer are now capped at
  `--lc-content-max-width` (1536px) and centred, so content no longer stretches edge
  to edge on wide and ultrawide monitors. All three regions share the cap, so a page
  title stays aligned with the body beneath it. Below 1536px nothing changes.

  This is the piece that actually delivers a content cap: it applies to every page in
  the shell regardless of what each one uses internally — including pages on
  `<lc-container size="full">`.

  Opt out per instance with `contentWidth="full"` (for full-bleed maps, boards or
  canvases), or retune the width globally/per subtree via `--lc-content-max-width`.
  The internal scroll behaviour and height chain are unchanged: the body remains the
  scroll container, and children relying on `height: 100%` (e.g. `lc-chat`) still
  resolve against it.

### Added

- **Container: `xxl` size** (`lc-container`) — new preset between `xl` (1280px) and
  `full`, capping content at **1536px** and keeping it centred. Closes the gap that
  forced data-dense pages (dashboards, two-column card layouts, tables) to choose
  between an `xl` that squeezes and a `full` that stretches across ultrawide
  displays. `sm`/`md`/`lg`/`xl`/`full` are unchanged — this is purely additive.
- **`--lc-content-max-width` token** — the canonical content cap (1536px, matching
  `size="xxl"`), also exported as the `SizeContentMaxWidth` TypeScript constant. App
  shells that centre content outside of `lc-container` should reference this instead
  of hard-coding a width, so every LC app lands on the same content width:

  ```scss
  .app-content {
    max-width: var(--lc-content-max-width);
    margin-inline: auto;
  }
  ```

  Unlike `sm`–`xl` (which map onto Tailwind's screen scale), `xxl` reads this token
  in CSS, so overriding the custom property retunes the container and the shell
  together rather than letting them drift apart.
- **Dependency viewer: node events** (`lc-dependency-viewer`) — `(nodeSelect)` fires on
  selection (not on deselect) and `(nodeExpand)` on double-click, both carrying the
  original `DependencyNode`. This is the hook for click-to-expand and custom detail
  panels.
- **Dependency viewer: opaque `data` passthrough** — `DependencyNode.data?: Record<string,
  unknown>` is never read by the component and handed back unchanged on `nodeSelect` /
  `nodeExpand`, so callers can carry their own metadata through the viewer.
- **Dependency viewer: viewport anchoring** — new `[anchorNodeId]` (defaults to the
  selected node) keeps a node pinned to its screen position across `root` updates.
- **Dependency viewer: free-form edge labels** — `DependencyEdgeDef.relationLabel?: string`
  renders any label verbatim (`CALLS`, `HAS_COLUMN`, …) without squeezing it into the
  seven built-in relations. The `relation` enum is unchanged and still drives colour.
- **Dependency viewer: truncation indicator** — `DependencyNode.moreCount?: number` renders
  a quiet "+N" marker for nodes whose neighbourhood is capped.
- **Dependency viewer: node types** — `DependencyNode.type?: string` plus `[typeColors]`
  colours nodes along a category axis, with its own legend. Additive to `status`: a
  resolved type colour wins for the fill, otherwise `status` applies exactly as before.
- **Dependency viewer: filters** — `[hiddenRelations]` and `[hiddenTypes]` hide edges and
  nodes without reshuffling the remaining layout.
- **Dependency viewer: imperative API** — `focusNode(id)`, `resetView()`, `expand(id)`,
  `collapse(id)`, `expandAll()`, `collapseAll()` for deep links and programmatic control.

### Fixed

- **Dependency viewer no longer crashes on cyclic input** (`lc-dependency-viewer`) — a cycle
  (`a → b → a`) previously recursed until `RangeError: Maximum call stack size exceeded`,
  and a node reachable from two parents was rendered twice at two positions. The layout now
  treats its input as a graph: a link back to an already-placed node is drawn as a
  cross-reference arrow instead of being followed. Every node is laid out exactly once, and
  no input can make the layout recurse forever.
- **Dependency viewer: O(n²) work per change detection** — `hasChildren()` walked the whole
  tree for every node on every cycle, and the layout resolved parents with a linear scan.
  Both are map lookups now.
- **Dependency viewer: edges showed through nodes in the dark theme**
  (`lc-dependency-viewer`) — the status fills resolve to translucent tints
  (`--color-success-50` → `rgba(…, 0.18)`), so edges routed behind a node were visible
  straight through it. Nodes now carry an opaque backdrop beneath the tint. The paint
  order was never the problem: edges were always drawn under the nodes.
- **Dependency viewer: cross-references cut across unrelated nodes** — a cross-reference
  joins an arbitrary pair, so its direct curve could pass behind a node in between and
  read as a broken edge. They now detour around it (parent→child edges always ran down
  the gutter and never had this problem). This is a small fixed search over candidate
  routes, not obstacle-avoiding routing: a dense enough graph can still leave the
  least-bad route crossing something.
- **Dependency viewer: unreadable labels in the dark theme** — node labels used
  `--color-<status>-700`, which is dark ink in *both* themes (`--color-error-700` is
  `#6b0909`), leaving dark-on-dark text over the dark theme's tints. Labels now use the
  theme's semantic `--color-text-*`, which flips with the theme; status stays legible
  through the border and tint.
- **Dependency viewer: chrome used the raw neutral scale** — toolbar, legend, detail panel
  and toggles read `--color-neutral-*`, which the dark theme inverts into blue-greys that
  clashed with the DS2.0 teal-tinted surface (a `#111827` panel on a `#14222e` card). They
  now use the semantic `--color-surface-*` / `--color-border` / `--color-text-*` tokens.
- **Page header: actions align to the title line** (`lc-page-header`) — the title and
  the `[slot="actions"]` now share an internal `__title-row` that centres them against
  each other, with the subtitle below that row. Previously `__row` used
  `align-items: flex-start`, so actions sat ~3px above the title's optical centre
  (measured: 2.75px at `size="default"` with `size="sm"` buttons, up to 13.75px for
  `compact` + `lg`). Actions now centre on the title line for every combination of
  header size (compact/default/comfortable) and button size (sm/md/lg).

  This also fixes a larger latent bug: because `__row` wraps and `__titles` reported a
  wide max-content size, **a long subtitle pushed the actions onto their own line
  below the subtitle even on wide viewports** — buttons landed ~77px below the title
  and left-aligned. They now stay on the title line regardless of subtitle length.

  Two visible consequences, both intentional:
  - When actions wrap on narrow viewports they now sit **between the title and the
    subtitle** rather than below the subtitle.
  - Wrapped actions stay **right-aligned** (previously they went left), matching the
    documented "right-aligned actions" contract.

  Apps that worked around the offset with a `min-height` on `.lc-page-header__title`
  (e.g. via `::ng-deep`) should remove it — it will now over-tall the title row.

## [2.11.0] - 2026-07-13

### Added

- **Chat: user avatar** (`lc-chat`) — user turns can now show an avatar on the
  outer right edge: the message's `avatar` image, or an initials **monogram**
  built from `name` when no image is set. Gated by the existing `showAvatars`
  input, so it stays off when neither is present; `showAvatars=false` disables
  it entirely. Agent/system turns keep their left-rail dot/avatar/status icon.

### Changed

- **Chat: compact, redesigned layout** (`lc-chat`) — the chat now uses a single
  space-efficient spacing scale (tighter thread gap, padding, line-height and
  font) so noticeably more turns fit on screen; there is **no roomy variant**.
  User turns are redesigned as **right-aligned, accent-tinted bubbles without a
  name label**, with the timestamp on a muted line beneath; agent turns show
  their timestamp inline next to the name. This is a visible change to the
  default appearance (no API change). The spacing is exposed as `--lc-chat-*`
  custom properties for CSS-level fine-tuning.

## [2.10.0] - 2026-07-13

### Added

- **Badge: leading status dot** (`lc-badge`) — new `[dot]` input renders a small
  dot filled in the variant's `currentColor` before the label (the scannable
  "● label" status pattern). Works across every size and variant; purely additive.
- **Card: compact icon tile** (`lc-card`) — new `[iconSize]` input (`sm` | `md`,
  default `md`). `sm` renders a smaller ~1.75rem chip for dense card headers;
  combines with `[iconVariant]`. Default size unchanged.
- **Card: rich status badge slot** (`lc-card`) — new `card-badge` projection
  slot in the title row so a full `lc-badge` (e.g. with a leading `[dot]`) can be
  placed beside the title. Takes visual precedence over the plain `badge` string;
  the slot collapses when empty. The existing `badge`/`badgeVariant` string API is
  unchanged.
- **Description List: value suffix + monospace values** (`lc-description-list`) —
  new optional `valueSuffix` per item renders a muted qualifier after the value on
  the same line; new `emphasis: 'mono'` renders the value in `--font-family-mono`
  (paths, URLs, hashes). Existing items without the new fields are unchanged.
- **Description List: row separator style** (`lc-description-list`) — new
  `[separator]` input (`line` | `divider` | `none`, default `line`). `divider`
  swaps the solid per-row line for a subtle dashed one; `none` removes it. Default
  matches the previous look exactly and is orthogonal to `leaders`.
- **Pipeline: compact size** (`lc-pipeline`) — new `[size]` input (`sm` | `md`,
  default `md`). `sm` shrinks nodes, thins connectors and tightens the grid for a
  dense status spine; captions stay legible. Default size unchanged.
- **Page Header: leading icon tile** (`lc-page-header`) — new `[icon]` input
  (with `[iconVariant]` and `[iconSize]`) renders a leading brand tile beside the
  title, mirroring `lc-card`. Purely additive; the `title-suffix`/`actions` slots
  are unchanged.

### Notes

- All changes are additive and backward-compatible; existing usages render
  identically. On `lc-description-list`, `separator` is deliberately separate from
  the existing `leaders` input rather than merging the two (which would have been
  a breaking change): `leaders` still controls the dotted term↔value leader,
  while `separator` controls the per-row line.

## [2.9.0] - 2026-07-13

### Added

- **Pipeline** (`lc-pipeline`) — a new status timeline of connected process
  nodes. Unlike `lc-stepper` (a navigation stepper whose states derive from the
  active index), **each node carries its own explicit status**, so completed,
  current, pending, warning and error nodes can appear in the same chain — each
  with an optional caption under its label. Status drives the node color and a
  default icon (overridable per node); `horizontal` / `vertical` orientation and
  an optional `clickable` mode (`stepClick`).
- **Description List** (`lc-description-list`) — a new component for key/value
  metadata rendered as a semantic `<dl>`. `rows` layout (term left, value right)
  with an optional dotted **leader line** (`[leaders]`), or `stacked` layout for
  narrow columns; per-row value emphasis (`default` / `muted` / `strong` /
  `primary`) and optional links.
- **Card: leading header icon** (`lc-card`) — new `[icon]` input renders a
  Tabler icon as a teal brand tile to the left of the title, with
  `[iconVariant]` (`brand` gradient tile / `subtle` translucent tile). Purely
  additive; cards without `icon` are unchanged.
- **Page Header: `title-suffix` slot** (`lc-page-header`) — a new
  `[slot="title-suffix"]` projects one or more chips/badges inline next to the
  title (beside the existing single `badge`). The row wraps on narrow viewports
  and collapses when empty.

### Changed

- **DS2.0 dark shell is darker** — the dark app background token
  (`--color-background`) drops from `#111827` to `#0A121B` (a deeper teal-black),
  so raised card surfaces (`#14222E`) read with more separation.
- **New `--color-sidebar` surface token** — the darkest shell layer
  (`#070E15` dark / `neutral-50` light). `lc-sidenav` now uses it, producing the
  two-tone shell (dark nav rail against a slightly lighter content area). Falls
  back to `--color-surface` where the token is not defined.

### Notes

- Backward compatible: the two new components are additive, and the `lc-card` /
  `lc-page-header` additions are opt-in inputs/slots that leave existing usage
  unchanged. The background change only affects the dark theme's app-level
  surfaces; component surfaces and text tokens are unchanged.

## [2.8.0] - 2026-07-01

### Added

- **Icon: fail-loud on unknown names** (`lc-icon`) — a name that is neither a
  served Tabler icon nor a documented alias (e.g. `beaker`, `table-cells`,
  `cpu-chip`) no longer renders as a silent empty space. It now logs
  `[lc-icon] Unknown icon "…"` in development **and** always renders a visible
  placeholder glyph (a dashed frame with a `?`) in every mode.
  - New `strict` input: when `true`, an unknown name **throws** in development
    (a CI guard to catch typos); no effect in production.
- **Icon: transient load retry** (`lc-icon`) — a failed asset request is now
  retried twice with a short backoff before showing the placeholder, so a
  transient hiccup (connection reset, server busy, or a large burst of icons
  hitting the browser's pending-request limit) no longer leaves an otherwise
  valid icon stuck on the fallback. A genuine `404` is not retried.
- **Icon: canonical name catalog exported** — the design system now exports the
  machine-readable set of valid `lc-icon` names so consumers can lint statically
  against an official source instead of parsing `node_modules`:
  - `ICON_NAMES` (`readonly string[]`), `isValidIconName(name)`, and the
    `IconName` type, all from the package entry.
  - `ICON_ALIASES` (Heroicon/Material → Tabler) is now public/documented.
  - A generated `icon-names.json` is shipped and importable at
    `@life-cockpit/angular-ui-kit/icon-names.json` for build tooling.
  - Regenerate after bumping `@tabler/icons` or editing the alias/inline maps
    with `npm run generate:icon-names` (a unit test guards against drift).
- Icon `aria-hidden` is set on the decorative fallback; the header/panel wiring
  is unchanged.

### Notes

- Backward compatible for valid names: rendering, aliases, sizing, colors and
  accessibility are unchanged. The `iconAliasMap` / `inlineSvgMap` internals were
  extracted into `icon-aliases.ts` / `icon-inline-svgs.ts` (no public change).
- The previous behavior logged `Failed to load icon "…"` for **every** failed
  request (including in unit tests); that noise is gone — unknown names are
  reported once, up front, and known-but-unreachable assets fall back silently.

## [2.7.0] - 2026-07-01

### Added

- **Accordion: rich header template** (`lc-accordion`) — project arbitrary
  non-interactive header content (label, `lc-badge`, meta, a right-aligned
  value) via `<ng-template lcAccordionHeader>` instead of the plain `title`
  string. The component keeps owning the disclosure chevron, click/keyboard
  handling and focus ring; the consumer supplies only the inner content.
  - New `chevronPosition` input (`'trailing'` default | `'leading'`). `leading`
    frees the right edge so a header element pinned with `margin-left: auto`
    (e.g. a timestamp) is not pushed inward.
  - `title` is now optional and, when a header template is present, serves as
    the accessible-label fallback; a new `ariaLabel` input can override it.
- **Accordion: lazy / deferred body** (`lc-accordion`) — with an
  `<ng-template lcAccordionContent>` body, `[lazy]="true"` defers body creation
  until the first open (then keeps it mounted on collapse), and
  `[destroyOnClose]="true"` discards it on every collapse and recreates it on
  reopen. Default `<ng-content>` bodies are unchanged (always eager).
- Header/panel are now wired with `aria-controls` / `aria-labelledby` and the
  chevron is `aria-hidden`.

### Notes

- Fully backward compatible: without `lcAccordionHeader` / `lcAccordionContent` /
  the new inputs, `lc-accordion` behaves exactly as before (`title` + eager
  `<ng-content>` body). `lc-accordion-group [multi]="false"` keeps single-open
  behavior across dynamic `@for` child lists.

## [2.6.0] - 2026-06-29

### Fixed

- **Markdown: task-list checkboxes now render** (`lc-markdown`) — task items
  (`- [ ]` / `- [x]`) previously rendered with no marker at all, because Angular's
  HTML sanitizer strips `<input>`. The checkbox is now an accessible styled
  element (`role="checkbox"` with `aria-checked` / `aria-disabled`) that survives
  sanitization. `[x]` / `[X]` are both accepted, and plain `-` items keep their
  disc bullet (mixed lists work).

### Added

- **Markdown: GFM table alignment + scroll** (`lc-markdown`) — pipe tables honor
  per-column alignment from the delimiter row (`:--` left, `:-:` center, `--:`
  right), expose `scope="col"` on header cells, and scroll horizontally when wide
  instead of breaking layout.
- **Markdown: autolinks** (`lc-markdown`) — bare `http(s)://`, `www.`, and email
  addresses in prose become links (honoring `linkTarget` / `sanitize`), but never
  inside code spans or fenced code.
- Explicit `em` italic styling for consistency across themes.

### Docs

- Expanded the `lc-markdown` Storybook description and README entry to cover the
  full GFM feature set and change highlighting; added a *GFM Features* story.

## [2.5.0] - 2026-06-29

### Added

- **Markdown: change highlighting** (`lc-markdown`) — A live-rendered document can
  now show *where* it changed, in place. Pass the pre-edit markdown as
  `previousContent` and set `highlightChanges`; the changed/added blocks in
  `content` are highlighted with a straight left accent bar + a subtle tint.
  - **Block-level diff** — `content` and `previousContent` are split into the same
    rendered blocks (heading, paragraph, blockquote, table row) and diffed by
    normalized text. Lists are diffed per `<li>`, so a single edited or added item
    highlights on its own — not the whole list.
  - **Fade or persist** — `changeHighlightFadeMs` fades the highlight (and its
    breathing-room padding) cleanly back to a normal block after N ms; unset, the
    highlight persists until the content changes again.
  - **`scrollToFirstChange`** brings the first changed block into view.
  - **Accessible** — each changed block carries a visually-hidden "geändert"
    label (not colour-only) and a single polite `aria-live` summary announces the
    changed-block count; `changesHighlighted` emits `{ changedBlocks }`.
  - **Fully backward compatible** — without the inputs, rendering is byte-for-byte
    the previous output. See the new *Change Highlighting* Storybook stories.

### Changed

- **Demo stories use generic example content** — the Markdown change-highlighting
  and Table tree-rows stories now use neutral placeholder data rather than
  domain-specific examples.

## [2.4.0] - 2026-06-27

### Added

- **Table: grouped / expandable tree rows** (`lc-table`) — A flat data table can
  now render a parent/child hierarchy (e.g. Epic → Spec, task → subtask) by
  setting `idKey` + `parentKey`; the column the disclosure attaches to is the
  `treeColumn` (defaults to the first column).
  - **Disclosure + indentation** — parent rows show a real `<button>` chevron
    (rotates 90° on expand, reusing the kit's disclosure animation); descendants
    are indented one level per depth with a subtle indent guide. Rows without
    children reserve the chevron space so titles stay aligned.
  - **Expand state** — expanded by default (`defaultExpanded`), or fully
    controlled via `[(expandedIds)]`; toggling emits `rowToggle` and
    `expandedIdsChange`. Clicking the chevron toggles a group and **does not**
    emit `rowClick`.
  - **Structure-aware sort & filter** — sorting sorts siblings within each group
    and keeps the tree intact (never flattens); filtering keeps a matching row
    visible together with its ancestor chain.
  - **Group-safe pagination** — pages over root rows so a group is never split
    across pages.
  - **Accessible** — `role="treegrid"` with `aria-level` / `aria-expanded` /
    `aria-posinset` / `aria-setsize`; the chevron is a keyboard-toggleable button
    with an `aria-label`.
  - **Fully backward compatible** — without `idKey`/`parentKey` the table is
    byte-for-byte identical to the previous flat table. See the new *Tree Grouped
    Rows* Storybook story.

### Fixed

- **Table: `pageSize` input now actually applies** (`lc-table`) — The page size
  was previously hardcoded to 10 internally and the `pageSize` input was ignored
  (it only appeared to work because both defaulted to 10). It is now seeded from
  the input (overridable by the page-size dropdown).
- **Table stories: unreadable names in dark mode** — the demo `user` cell
  templates referenced a non-existent `--lc-text-primary` token and fell back to
  a near-black colour; they now use the semantic `--color-text-*` tokens.

## [2.3.0] - 2026-06-26

### Added

- **Chat: semantic message status** (`lc-chat`) — A new optional
  `ChatMessage.status` (`'default' | 'info' | 'success' | 'warning' | 'error'`)
  marks a message semantically, **orthogonal to `role`** (role = *who* speaks,
  status = *what kind* of message). A `role: 'agent'` reply can now be
  `status: 'error'` (failed) or `status: 'success'` (tool finished) without
  overloading `role`.
  - **Rail icon + colour** — a non-default status replaces the rail dot with a
    semantic icon coloured by the matching token (`--color-info-500`,
    `--color-success-500`, `--color-warning-500`, `--color-error-500`), reusing
    the `lc-alert` icon vocabulary.
  - **Accessible by default** — colour is never the only signal: each status
    pairs the icon with a visually-hidden label. `error` renders the message as
    `role="alert"` / `aria-live="assertive"`; `info`/`success`/`warning` use
    `aria-live="polite"`.
  - **`error` never pulses**, even while `streaming`.
  - **Fully backward compatible** — omitting `status` (or `'default'`) is
    pixel-identical to the previous role-coloured output. A status marker is
    still surfaced when `showAvatars` is `false`, so an error can't go unseen.
  - See the new *Semantic status* Storybook story.

## [2.2.1] - 2026-06-26

### Fixed

- **Chat timeline rail no longer runs into empty space** (`lc-chat`) — The rail
  is now drawn as connectors between adjacent dots instead of one continuous
  line spanning the whole thread. A lone message (e.g. a single bottom-anchored
  greeting) now shows just its dot with no line trailing up into the empty area,
  and user boxes still break the rail cleanly.

## [2.2.0] - 2026-06-26

### Changed

- **Chat redesigned to a document / timeline look** (`lc-chat`) — The
  conversation now reads as a single full-width column with a vertical timeline
  rail:
  - **Role-coloured rail dots** — each agent/system turn sits on the rail with a
    coloured dot (agent = primary, system = muted). The agent dot emits a soft
    pulse while streaming. `showAvatars` toggles the rail markers (a message
    `avatar` URL still renders a small image in place of the dot).
  - **User messages as a rail-interrupting box** — instead of a saturated
    right-aligned bubble, a user turn is now a full-width surface box (with name
    + timestamp header) whose solid background breaks the rail line.
  - **System / "thought" messages are de-emphasised** (muted text) so real
    messages read more clearly.
  - **Composer** is a single rounded box with an **auto-growing** textarea that
    hugs its content (grows to a max, then scrolls) and an action row (attach
    left, send right as a rounded square). Flatter surfaces throughout, all
    spacing/typography driven by tokens.
  - This changes the default chat appearance. Existing inputs, outputs, events
    and the `messageTemplate` slot are unchanged.

### Added

- **Chat: `contentWidth` input** (`lc-chat`, `'full' | 'narrow'`, default
  `'full'`) — `'full'` spans the available width; `'narrow'` constrains the
  thread and composer to a centered reading column (~46rem).

## [2.1.0] - 2026-06-26

### Added

- **PageLayout component (`lc-page-layout`)** — New full-height page shell that
  pins a header (and optional footer) while the body fills the remaining height
  and scrolls internally — the page itself never scrolls. Encapsulates the
  full-height "height chain" (`100dvh` / `100%`, `overflow: hidden`, and the
  `min-height: 0` flex trick) so it doesn't have to be rebuilt per app. Inputs:
  `fill` (`'screen'` = `100dvh` for the page root, `'parent'` = `100%` when
  nested below an app shell), `scrollBody` (default `true`), and `padded`
  (density-aware body padding, default `false`). Content projects into three
  slots: `[layout-header]` (pinned top), default (scrolling body), and
  `[layout-footer]` (pinned bottom). Exported via the main barrel together with
  the `PageLayoutFill` type.
- **Chat: `bordered` input** (`lc-chat`, default `true`) — Set `false` to render
  the chat flush/edge-to-edge without its own border + rounded corners, e.g. as
  the full-height body of an `<lc-page-layout>` sitting directly under a page
  header without a nested card border.
- **Chat: `messageAnchor` input** (`lc-chat`, `'top' | 'bottom'`, default
  `'top'`) — `'bottom'` anchors a short conversation to the bottom of the
  message area (empty space above), like most messaging apps. Implemented with a
  collapsing `margin-top: auto` on the first message so the top stays reachable
  once messages overflow (unlike `justify-content: flex-end`, which clips
  overflow).
- **Page header: `noPaddingX` input** (`lc-page-header`, default `false`) —
  Removes the header's own horizontal padding so its content sits flush with the
  container edge; use when the header already lives inside a padded wrapper
  (e.g. `<lc-container>`) to avoid a double inset.
- **Storybook** — New `Layout/PageLayout` stories (Scrolling Content, Chat full
  height, With Footer) and new `lc-chat` stories (Bottom-anchored, Borderless).
- **Docs** — New `Layout/Full-Height Pages` guide covering the height-chain
  principle, the `lc-page-layout` API, full-screen and nested app-page recipes,
  the app-shell height requirement, and a troubleshooting table.

### Changed

- **Page header now self-pads horizontally** (`lc-page-header`) — The header
  previously had only vertical padding, so its content sat flush against the
  container edge. It now applies density-aware horizontal padding by default
  (matching `lc-section`), driven by the `--lc-density-padding-*` tokens. The
  divider (when `showDivider` is set) still spans the full width — only the
  content is inset. **Potential impact:** if you already place `lc-page-header`
  inside a horizontally padded container you may now see a double inset; opt out
  with `[noPaddingX]="true"`.

## [2.0.2] - 2026-06-24

### Fixed

- **Fluid chart width** — All chart components now fill their container width
  automatically via `ResizeObserver`. Previously, charts rendered at a fixed
  pixel width (default 400 px) regardless of the card or layout slot they were
  placed in, because the SVG coordinate system was driven by a static `width`
  input. Charts now observe their host element and recompute all internal
  coordinates (plot area, grid lines, bars, dots, axes) whenever the container
  resizes. The `width` input is retained as an initial fallback value used
  before the first observation fires.

  Affected components: `lc-area-chart`, `lc-bar-chart`, `lc-line-chart`,
  `lc-stacked-bar-chart`, `lc-waterfall-chart`, `lc-funnel-chart`,
  `lc-sparkline`.

- **Chart host display** — All chart host elements (`lc-*-chart`, `lc-sparkline`)
  now declare `display: block` so they participate in normal block layout and
  can receive an explicit width from their parent. Previously the `inline-flex`
  / `inline-block` default caused the host to shrink-wrap its SVG content
  instead of stretching to fill the available space.

  Affected components: all of the above plus `lc-pie-chart`, `lc-donut-chart`,
  `lc-radar-chart`, `lc-gantt-chart`.

## [2.0.1] - 2026-06-24

### Added

- **StageList component (`lc-stage-list`)** — New data-display component for
  pipeline/status distributions with one row per stage (dot, label, optional
  value, optional proportional bar). Supports `stages`, shared normalization
  via optional `max`, `showValue`, `showBar`, compact `size` (`sm`/`md`),
  `clickable` rows with `stageClick`, and `emptyText` for empty datasets.
- **Exported public types** — `StageItem` and `StageListSize` are part of the
  package API and exported via the main barrel.
- **Storybook coverage** — Added dedicated stories for Default, AllZero,
  SingleStage, Clickable, NoBar, Small, LongLabels and SharedMax.

### Changed

- **Accessibility and interaction defaults** — Stage rows render with list
  semantics (`role="list"` / `role="listitem"`); clickable mode uses keyboard
  accessible buttons and emits the full `StageItem` payload.

### Fixed

- **Width normalization edge cases** — Fill width calculation now guards against
  invalid/zero max values, clamps percentages to `0..100`, and guarantees a
  minimum visible fill (`2px`) for non-zero values.
- **Color fallback behavior** — Missing stage color now consistently falls back
  to `--lc-color-primary-500` (with `--color-primary-500` fallback).

### Tests

- Added unit tests for width math (`max` resolution + guard), zero/empty data,
  click emission, and color fallback.

## [2.0.0] - 2026-06-24

**Design System 2.0 — a dark-first visual redesign of the entire component library.**

The look is rebuilt around a distinctive, teal-tinted dark aesthetic (gradient
surfaces, a teal accent line on cards, layered glow shadows, semantic status
colors, pill controls). All ~90 components were migrated onto a single semantic
token layer so a component recipe renders correctly in both themes. The brand
color palette is unchanged.

### Added

- **Dark-first token & theme foundation** — teal-tinted dark surfaces
  (`--color-surface`, `--color-surface-2`, `--color-surface-sunken`), gradient
  surface (`--gradient-surface`), translucent borders (`--color-border`,
  `--color-border-strong`), brighter dark text (`--color-text-primary/secondary/
  tertiary`), and visual primitives: `--accent-line`, `--gradient-text`,
  `--gradient-brand-tile`, `--shadow-brand-glow`, `--shadow-glow`,
  `--app-background-image` (radial teal/violet glows for the app shell).
- **Solid brand-fill tokens** — `--color-primary-fill`, `--color-secondary-fill`,
  `--color-error-fill` (+ `-hover`/`-active`) and `--color-on-primary`/
  `-on-secondary`/`-on-error` ink, so primary/secondary/danger buttons stay
  high-contrast in both themes.
- **Semantic color scale aliases** — `--color-{success,error,warning,info}-{50,
  100,500,600,700}` now resolve onto the canonical semantic shades.
- **Shared SCSS mixins** (`src/styles/_mixins.scss`) — `focus-ring`, `elevation`,
  `card-surface`, `gradient-text`, `glow`, `pill`, `kicker`, `brand-tile`.
- **Reproducible token build** — pinned `style-dictionary@4.4.0` + the
  `build:tokens` nx target (the lib `build` depends on it).
- **Working theme service** — dark default with a real `setTheme`/`toggleTheme`/
  `useSystemPreference` toggling the `.dark`/`.light` class on `:root`.

### Changed

- **Dark is the default theme.** `:root.dark, :root:not(.light)` makes dark the
  default look; `.light` is the explicit opt-in.
- **Theme switching standardized on the `.dark` class.** ~52 components gated
  dark styling on `[data-theme='dark']` (and `:host-context([data-theme])`),
  which the service never set — that dark CSS was dead code. All reconciled to
  the real `.dark` class; redundant/inverted dark blocks removed.
- **Border-radius scale enlarged** (`sm` 10px, `md` 12px, `lg` 18px, `xl` 24px,
  `2xl` 32px) and **elevation deepened** to layered, pitch-grade shadows.
- **Components migrated to semantic tokens** across all buckets — surfaces,
  pills/badges/chips/status, buttons & interactive controls, form inputs,
  feedback, overlays, charts, typography/brand. `sidenav` and `header` are now
  dark-first with `--light` opt-in modifiers; `chat` adopts a Claude-style
  layout (assistant messages render full-width without a bubble).
- **Icons resolve from the Tabler icon set.** Components reference Heroicon
  names; the served set is Tabler. The `iconAliasMap` now translates Heroicon →
  Tabler names so icons load over HTTP (previously many resolved to the `X`
  fallback).

### Fixed

- Many **non-existent token references** that silently rendered nothing or wrong
  values: `--color-text` → `--color-text-primary`, `--elevation-xl/lg/md/sm` →
  `--elevation-4/3/2/1`, `--radius-*` → `--border-radius-*`, `--color-white` →
  `--color-neutral-white`/surface, `--color-danger-*` → `--color-error*`,
  `--color-neutral-950/0`, `--color-warning-400`, `--shadow-lg`.
- **Frozen light surfaces** that stayed white in dark mode (compile-time
  `colors.$color-neutral-*` and hardcoded `#fff`/pastels) in code-block,
  document-viewer, file-upload, search-input, toolbar, log-viewer, timeline,
  table, kanban, gantt.
- **Input consistency** — search-input and other fields now match the canonical
  input field (raised surface, hairline border, teal focus).
- date-range-picker uses a real `lc-icon` instead of a hardcoded emoji.

### Migration

This is a major release. Consumer apps should:

- **Choose a theme explicitly.** Apps that set no theme now render dark. To keep
  the old light look, add the `light` class to `<html>` or call
  `themeService.setTheme('light')` (now functional).
- **Replace any manual `data-theme="dark"` toggling with the `.dark` class** (or
  use the theme service). This is the most likely silent breakage.
- **Set `--app-background-image`** on the app shell (`<body>`/root) for the
  radial-glow background.
- Expect **enlarged radii / deeper shadows / changed semantic surface, text and
  border values**; a few components changed their default variant look.
- Ensure global styles `@use` the kit's `src/styles/index.scss`.

## [1.11.11] - 2026-06-23

### Added

- **Table row actions column (`lc-table`)** — New `actions` input renders a trailing actions column with per-row buttons (e.g. Freigeben / Ablehnen). Each `TableAction` supports `key`, `label`, `icon`, `variant`, `tooltip`, and per-row `hidden`/`disabled` predicates. Omit `label` for compact icon-only buttons. Configure the column via `actionsLabel`, `actionsWidth`, and `actionsAlign` (`start` | `center` | `end`) — the header label follows the same alignment as the buttons. Clicks emit `actionClick` (`{ action, row, rowIndex }`) with the paginate-safe absolute row index, and stop propagation so they never trigger the row's `rowClick`.

## [1.11.10] - 2026-06-23

### Added

- **TreeView component (`lc-tree-view`)** — New component for visualizing file/folder hierarchies, designed to render a complete GitHub project. Renders a recursive `TreeNode[]` structure with expand/collapse folders, expand-all/collapse-all, two-way bound `selectedId`, a `nodeClick` output, indentation guide lines, and optional git-style status badges (added/modified/removed).
- **Automatic file-type icons** — Files resolve a Tabler icon by well-known file name (`package.json`, `Dockerfile`, `README.md`, …) and by extension (`.ts`, `.json`, `.scss`, `.py`, `.md`, `.png`, `.svg`, `.zip`, …), with open/closed folder icons. Per-node `icon` overrides are supported. Resolution is exposed via the standalone `resolveFileIcon` helper.

## [1.11.9] - 2026-06-19

### Changed

- **FilterBar uses LC Select component** — Replaced native `<select>` usage in `lc-filter-bar` with `<lc-select>` so filter controls consistently use design-system components and styling.
- **FilterBar search uses LC SearchInput** — Replaced the native search `<input>` in `lc-filter-bar` with `<lc-search-input>` for consistent behavior and styling.
- **NotificationCenter search uses LC SearchInput** — Replaced the native search `<input>` in `lc-notification-center` with `<lc-search-input>`.
- **Table page size uses LC Select** — Replaced native pagination page-size `<select>` in `lc-table` with `<lc-select>`.
- **Table column filters use LC Input** — Replaced native text filter `<input>` fields in `lc-table` with `<lc-input>`.

### Fixed

- **Search icon fallback regression** — Added a compatibility icon alias mapping `magnifying-glass` to Tabler `search` so existing usages render the correct search icon instead of the fallback `X` icon.

## [1.11.8] - 2026-06-18

### Added

- **Table cell styling API** — `TableColumn` now supports `cellClass` and `cellStyle` (static or callback-based) for per-cell conditional styling.

### Docs

- **Table stories restored and expanded** — Revalidated `WithCellFormatting`, `WithBadgesAndAvatars`, `EnterpriseUsers` and added `WithCellFormattingAndStyling` to document formatter + styling usage in Storybook.
- **README update** — Table feature summary now explicitly includes cell styling hooks.

## [1.11.7] - 2026-06-18

### Fixed

- **npm publish build failure** — Moved `mermaid` back from `dependencies` to optional `peerDependencies` to satisfy ng-packagr packaging rules (`allowedNonPeerDependencies`) and unblock release publishing.

## [1.11.6] - 2026-06-18

### Fixed

- **Release consistency** — Cut a fresh patch release so npm/docs publishing can run on a new immutable version after `v1.11.5` retagging.

### Notes

- **Table formatter API remains available** — `TableColumn.formatter(value, row, column, rowIndex)` is part of the published package types.
- **Stories are docs artifacts, not npm artifacts** — Story files are published to Storybook docs, not shipped inside the npm library tarball.

## [1.11.5] - 2026-06-18

### Added

- **Table cell formatter API** — `TableColumn` now supports a `formatter(value, row, column, rowIndex)` callback for per-column display formatting when no custom template is provided.
- **Table Storybook examples** — Added `WithCellFormatting`, `WithBadgesAndAvatars`, and `EnterpriseUsers` stories to demonstrate formatter callbacks and composed cell templates (avatar, badges, chips, action buttons).

### Docs

- **Table component docs expanded** — Updated `TableComponent` API docs and Storybook feature descriptions to document formatter callbacks and composed cell patterns.
- **Library README update** — Table component description now explicitly mentions sorting, filtering, pagination, formatter callbacks and custom cell templates.

## [1.11.4] - 2026-06-08

### Changed

- **Icon source migration** — `lc-icon` now resolves SVGs from Tabler Icons (`/tabler-icons/{outline|filled}`) instead of Heroicons, with existing `variant="solid"` mapped to Tabler `filled` assets.
- **Asset wiring updated** — Demo build and Storybook static asset mounts now serve Tabler icon files from `@tabler/icons/icons`.
- **Docs aligned** — Component/story/demo descriptions were updated from Heroicons wording to Tabler Icons terminology.

### Fixed

- **Storybook icon browser coverage** — `All Icons` in Icon stories now reads the installed Tabler catalog dynamically (instead of a hardcoded 324-item preset), so the displayed icon count stays accurate after package updates.

## [1.11.3] - 2026-05-27

### Fixed

- **Mermaid peer dependency** — Declared `mermaid` (`^11.0.0`) as an optional peer dependency so consumers get a proper install hint when using Mermaid blocks in `lc-markdown`. The dynamic `import('mermaid')` already falls back gracefully when the runtime is missing.

## [1.11.2] - 2026-05-27

### Added

- **Markdown Mermaid support** — Fenced code blocks with language `mermaid` are now rendered as diagrams in `lc-markdown`.
- **Storybook example** — Added a small `MermaidSupport` story to validate Mermaid rendering with a minimal flowchart.

### Fixed

- **Code block readability** — Prevented inline markdown `code` styles from overriding `lc-code-block` text color in dark code panels.
- **Mermaid SVG rendering** — Preserved Mermaid-generated SVG styling so shapes/edges render correctly (not labels-only).
- **Typing regression** — Corrected markdown parse fallback typing for code/mermaid blocks (`kind` field), fixing TypeScript build errors.

## [1.11.1] - 2026-05-26

### Changed

- **Sidenav brand row polish** — The new collapse chevron in the logo area is now visually quieter and better balanced (smaller ghost-style control, refined spacing).
- **Brand logo hit area refinement** — In expanded mode the logo click area now wraps the logo content instead of stretching across most of the row, which removes the awkward "large empty clickable area" effect.
- **Collapsed rail logo sizing/alignment** — In collapsed mode the brand emblem now uses compact `sm` size and the logo row removes horizontal padding, so the emblem is centered correctly inside the 56px rail.

### Docs

- **Stories + component docs synchronized** — Updated Sidenav Storybook descriptions and `SidenavComponent` JSDoc example to reflect current behavior (dedicated chevron collapse control in brand row, current signal-based input names).

## [1.11.0] - 2026-05-26

### Added

- **Chat file upload** — `<lc-chat>` gains optional file attachments via paperclip button: new inputs `allowFileUpload`, `accept`, `multiple`, `maxFileSize`, new output `fileAttach`, new types `ChatAttachment` / `ChatFileAttachEvent`. Pending attachments render as chips above the input row; image attachments show thumbnail previews inside the message bubble. New story *With File Upload* + updated JSDoc with two `@example` blocks.
- **Custom brand support in `<lc-logo>`** — New inputs `src`, `emblemSrc`, `darkSrc`, `darkEmblemSrc` so consuming apps can drop in their own brand assets without forking. Theme-aware dark variants are wired up via `<picture>`. Auto-invert CSS filter is now applied **only** to the built-in Life-Cockpit assets so custom logos never get color-shifted.
- **`LC_LOGO_BASE_PATH` injection token** — Overrides the default `/assets` prefix used to resolve the built-in Life-Cockpit logo files (e.g. for apps serving static files from `/static` or `/ui-kit`).
- **Logo sizes `xs` and `xl`** — `<lc-logo size>` now accepts the full `xs | sm | md | lg | xl` scale (was `sm | md | lg`).
- **Header `logoSize` input** — Forwarded to inner `<lc-logo>` (`xs | sm | md | lg | xl`). New story *Logo Sizes* renders all five variants.
- **Header `size` input** — Explicit header height (`sm` 56px · `md` 64px default · `lg` 80px · `xl` 112px). Useful to align the header with a sidenav brand block in sidebar-first layouts. Class-based (`lc-header--size-*`), independent of any inner logo.
- **Sidenav `logoSize` input** — Controls the brand-block height in sidebar-first layouts (`xs | sm | md | lg | xl`, **default `md` = 64px** so the brand block lines up with `<lc-header size="md">` out of the box). New story *Sidebar-First Layout (Prominent Brand)* showcases the `lg` (80px) variant.

### Changed

- **Header height now honored exactly** — Removed vertical padding on `.lc-header`; content (profile trigger, context info, hamburger) is centered via flexbox so `min-height` actually drives the height instead of being inflated by the avatar/button. Net effect: default header is now exactly 64px tall.
- **Sidenav brand-block alignment** — `.lc-sidenav__logo` height scale realigned with `<lc-header size="*">` (sm 56 / md 64 / lg 80 / xl 112). Switched from view-encapsulation-fragile `:has(.lc-logo.size-*)` selectors to explicit `lc-sidenav__logo--size-*` host classes so the heights work reliably regardless of where the `.lc-logo` element lives.
- **Sidenav collapsed logo padding** — In collapsed (icon-rail) mode the logo container now uses horizontal-only padding so its `min-height` reflects the configured size instead of being pushed taller by extra vertical padding.
- **Sample app layout** — Restructured to sidebar-first: full-height `lc-sidenav` with brand block on top (dark theme), `lc-header` to the right with `[showLogo]="false"`.
- **Removed obsolete asset** — `life-cockpit-logo_old.svg` deleted from `libs/angular-ui-kit/src/assets/`.

### Fixed

- **Sidenav / Header height mismatch in sidebar-first layouts** — The brand block on the sidenav and the header next to it are now pixel-aligned at the same height for every matching pair (`logoSize="md"` ↔ `size="md"`, `logoSize="lg"` ↔ `size="lg"`, …).

## [1.10.1] - 2026-05-20

### Changed

- **`@life-cockpit/angular-ui-kit` npm README** — Replaced minimal placeholder with the full library overview (links to public docs, MCP server snippet, density token usage, theming and density notes).

## [1.10.0] - 2026-05-20

### Added

- **Density token system** — New CSS custom property scale (`--lc-density-gap-{xs,sm,md,lg,xl}`, `--lc-density-padding-{xs,sm,md,lg,xl}`, `--lc-density-section-gap`) wired to a single `data-density="compact|cosy|comfortable"` attribute. Setting it on any ancestor rescales every density-aware component beneath it without template changes. Cosy is the default and matches the previous visual rhythm exactly (zero pixel shift on upgrade).
- **PageHeaderComponent** — Page-level title block with slots for trailing actions and a short header-internal description. Distinct from `lc-header` (app chrome) and `lc-toolbar` (control bar).
- **ToolbarComponent** — Reusable horizontal control bar with `start` / default / `end` slots; auto-collapses empty slots; `density`, `background`, `border`, `align`, `wrap` and `sticky` inputs.
- **Density showcase stories** — Four new entries under **Design Tokens / Density**: side-by-side cascade, full-width stacked comparison, live token-value inspector, and local-override demonstration.
- **Density Tokens section in spacing docs** — Three tables (gap, padding, section-gap) × three density modes with semantic mapping and four rules of thumb.

### Changed

- **24 components made density-aware** — Layout rhythm (gap, padding) of `card`, `container`, `section`, `stack`, `page-header`, `toolbar`, `spacer`, `list`, `menu`, `breadcrumbs`, `tabs`, `alert`, `toast`, `pagination`, `input`, `textarea`, `datepicker`, `select`, `modal`, `header`, `table`, `rich-text-editor`, `sidenav`, and `footer` now reads from `--lc-density-*` with safe fallbacks to the original `--spacing-*` tokens. Cosy defaults preserve current visuals.
- **`libs/angular-ui-kit/src/styles/index.scss`** — Now imports `@angular/cdk/overlay-prebuilt.css` so the `.cdk-overlay-transparent-backdrop { opacity: 0 }` reset is present in every consuming app/Storybook.

### Fixed

- **Select / Datepicker backdrop flash** — `ModalComponent` is rendered with `ViewEncapsulation.None`; its SCSS rule that targeted `.cdk-overlay-backdrop` was leaking globally to every CDK overlay and showing a brief grey flash on Select, Datepicker, Menu and Tooltip dismissal. Removed the leak and scoped the modal backdrop to its own `.lc-modal-backdrop` class, while ensuring the official CDK overlay reset is loaded globally.
- **`lc-select` dead style removed** — `.lc-select__option--focused` rule was unused (template emits `--highlighted`).
- **`lc-page-header` JSDoc + story imports** — Description corrected to match supported slot content; unused `BadgeComponent` import removed from stories.

## [1.9.0] - 2026-05-15

### Added

- **AccordionGroupComponent** — Wrapper component that coordinates multiple `<lc-accordion>` children; supports single-expand (default) and multi-expand modes via `[multi]` input; includes `collapseAll()` / `expandAll()` programmatic API

### Changed

- **Accordion styling refresh** — Smoother 300ms cubic-bezier transitions for expand/collapse; CSS grid-based height animation (content always in DOM); chevron rotates instead of swapping icons; staggered opacity/translateY fade-in for body content; subtle box-shadow on outlined variant with elevated hover state; refined spacing and border-radius

### Fixed

- **Sidenav stories** — Replaced invalid `themeValue` arg with correct `theme` input name
- **Sample app bindings** — Updated breadcrumbs, pagination, and sidenav examples to use new signal input names (removed `*Input` suffix)

## [1.8.0] - 2026-05-14

### Changed

- **Signal API migration** — Header, Tabs, Menu, Logo, Breadcrumbs, Pagination, Sidenav, and Table-cell directive migrated from `@Input()`/`@Output()` to `input()`/`output()`/`model()`/`computed()`; Sidenav input names simplified (removed `*Input` suffix)
- **CommonModule removed** — 25 components no longer import `CommonModule`; 8 components replaced with standalone `NgClass`, `NgTemplateOutlet`, or `NgStyle` imports
- **Track expressions simplified** — Chat (`track msg.id`), Kanban Board (`track col.id`/`track card.id`); removed unused `trackBy` helper methods
- **Pagination duplicate key fix** — Changed `track page` to `track $index` to avoid NG0955 warning with ellipsis entries

## [1.7.0] - 2026-05-13

### Changed

- **Button migrated to signal APIs** — All `@Input()` decorators replaced with `input()`, `@Output() EventEmitter` replaced with `output()`, `isDisabled` getter replaced with `computed()`; removed duplicate `isLoading` input
- **Markdown `RenderPart.lang` typed** — Changed from `string` to `CodeBlockLanguage`, removing `$any()` cast in template

### Fixed

- **`track $index` → proper identity tracking** — Gallery (`track item.src`), Tag Input (`track tag`), Stepper (`track step.label`), Pagination (`track page`), Date Range Picker (`track day.date.getTime()`); improves re-render performance on list changes
- **`$any()` casts removed** — 6 templates (Table, Datepicker, Textarea, Filter Bar, Log Viewer, Markdown) now use typed `getInputValue()` helper instead of bypassing strict type checks

## [1.6.3] - 2026-05-13

### Fixed

- **Sidenav logo area height** — Fixed `height: 64px` to match the header; logo uses `sm` size (32px) so it fits without overflow; horizontal-only padding for clean alignment

## [1.6.2] - 2026-05-13

### Fixed

- **Sidenav parent active style** — Parent accordion items with an active child no longer receive the full active highlight (teal background); they now only show bold text, keeping the full active style exclusively on the directly active child item

## [1.6.1] - 2026-05-13

### Fixed

- **Sidenav dark theme contrast** — Lightened dark background (`#1e1e22`), hover (`#2a2a2f`), and added teal accent for active items (`--lc-sidenav-active-bg/fg/icon`) for better readability
- **Sidenav active item hover** — Active items no longer change color on hover (both light and dark themes)
- **Sidenav icon alignment** — Section action button (plus) and accordion action button (ellipsis) are now vertically aligned; section title line-height matches button height
- **Sidenav logo sizing** — Logo uses `md` size (48px) when expanded instead of `sm` (32px); logo area uses flexible min-height

### Changed

- **Sidenav documentation** — Comprehensive Storybook docs with full inputs/outputs table, `NavigationItem` interface shape, and theming token reference

## [1.6.0] - 2026-05-12

### Added

- **Sidenav responsive mobile mode** — Docked sidenav automatically switches to drawer mode below a configurable breakpoint (`mobileBreakpointInput`, default 768px); viewport changes detected via `matchMedia` listener; auto-closes drawer after item navigation on mobile
- **Sidenav `showLogo` with collapse toggle** — Optional logo area at the top of the sidenav (`showLogoInput`); displays full logo when expanded, emblem when collapsed; clicking the logo toggles collapsed state
- **Sidenav accordion expands collapsed sidebar** — Clicking a collapsible parent item in icon-rail mode automatically expands the sidebar and opens the group
- **Header `showLogo` input** — Allows hiding the logo in sidebar-first layouts where the logo lives in the sidenav
- **Header `showHamburger` + `hamburgerClick`** — Hamburger menu button for toggling the mobile drawer sidenav
- **Responsive story** — New "Responsive (Mobile View)" Storybook story demonstrating the mobile drawer behavior with hamburger toggle

## [1.5.0] - 2026-05-11

### Added

- **Sidenav `action`** — Optional action button on navigation items and section headers (visible on hover), emits `itemAction` event; supports sections, collapsible parents, and simple items
- **Sidenav `badge`** — Optional badge on navigation items for displaying counts or labels with color variants; positioned as overlay in collapsed icon-rail mode
- **Sidenav nested section children** — Section children can now be collapsible parents with their own children and actions (3-level nesting)
- **Sidenav collapsed tooltips** — Fixed tooltips for all item types in collapsed icon-rail mode

## [1.4.0] - 2026-05-11

### Added

- **Header `contextName` / `contextLabel`** — New clickable context area in the header (right side, next to profile menu) for displaying tenant, organization, project, or other contextual info; emits `contextClick` event for opening modals or navigation; long names are truncated with tooltip; hidden on mobile

## [1.3.1] - 2026-05-08

### Added

- **Chat `#messageTemplate`** — Custom content projection for chat messages via `@ContentChild('messageTemplate')`, enabling rich content like `<lc-diff-viewer>` or `<lc-markdown>` inside agent bubbles; new `data` field on `ChatMessage` for arbitrary metadata

### Fixed

- Markdown list bullets missing due to global CSS reset — restored `list-style: disc` / `decimal` inside `.lc-markdown`
- Markdown and Log-viewer `[innerHTML]` content unstyled — added `ViewEncapsulation.None` so dynamic HTML receives component styles
- Combobox story category mismatch (`Forms` → `Form`)
- Markdown story category mismatch (`Content` → `Components`)

## [1.3.0] - 2026-05-08

### Added

- **`<lc-markdown>`** — GFM markdown renderer with built-in parser (no external dependencies), fenced code block delegation to `<lc-code-block>`, heading anchors, link target control, compact variant, and `src` input for remote loading
- **`<lc-log-viewer>`** — Streaming log / terminal viewer with virtualized rendering, ANSI color parsing, level filtering, search with highlighting, auto-scroll, pause/resume, ring buffer, and `stream$` Observable input; supports `log` and `terminal` (Catppuccin) variants
- **`<lc-confirm-dialog>` + `ConfirmService`** — Standardized confirmation dialogs wrapping `<lc-modal>` with `default`/`destructive`/`warning` variants, auto-icon per variant, optional `requireText` matching, and an imperative `ConfirmService` with `confirm()`/`destructive()`/`warning()` returning `Promise<boolean>`
- **`<lc-combobox>`** — Async autocomplete with `ControlValueAccessor`, sync options + async `loadOptions` via rxjs debounce/switchMap, single/multiple selection, `allowCreate`, grouped options, keyboard navigation, and size variants

## [1.2.2] - 2026-05-08

### Fixed

- Ghost button variant ignores parent theme tokens — `.btn-ghost` now reads from `--lc-button-ghost-fg`, `--lc-button-ghost-hover-bg`, `--lc-button-ghost-hover-fg`, `--lc-button-ghost-active-bg` CSS custom properties (with neutral fallbacks), allowing any parent to retheme it
- Dark header hamburger invisible — header dark variant now maps `--lc-header-*` tokens onto `--lc-button-ghost-*` tokens for all child `lc-button` elements (hamburger, theme toggle, profile trigger), fixing both idle color and hover background

## [1.2.1] - 2026-05-08

### Fixed

- Dark header dropdown text invisible — menu header/user-name/email used `--lc-header-fg` tokens which resolve to white in dark mode, but the dropdown panel has a white background; switched to global theme tokens (`--color-text`, `--color-text-secondary`, `--color-divider`)
- Sidenav nav-item icons appear very pale — light-mode tokens referenced `var(--color-neutral-700)` which gets remapped in global dark mode; hardcoded light fallback values to prevent cross-theme bleed

## [1.2.0] - 2026-05-08

### Added

- **Component Theming API** — Header, Sidenav, and Logo now support a `theme` input (`auto`/`light`/`dark`) with internal CSS custom property tokens for fully independent theming
- **Card (Extended)** — Badge pill with 5 color variants (`info`/`success`/`warning`/`error`/`neutral`), `[card-header-action]` projection slot, header divider, larger title
- **Header `menuSize`** — New `menuSize` input (`sm`/`md`/`lg`) passed through to internal profile dropdown menu
- **MCP Server `search_component` Tool** — Custom tool for single-call component lookup by fuzzy name match, eliminating the 3-call pattern for LLM consumers
- **Component Theming Documentation** — New Section 6 in Getting Started docs with usage examples and token reference tables

### Fixed

- Dark header logo rendering (switched from `brightness(0) invert(1)` to `invert(1) hue-rotate(180deg)` to preserve detail)
- Dark header toggle icon visibility (explicit color inheritance for `lc-icon`/`svg` in dark scope)
- Dark header profile trigger border contrast
- Modal flickering in Storybook (template now uses internal `_open` signal; stories use trigger button pattern)
- Modal docs page rendering (stories use `inline: false` to prevent `position: fixed` clipping in docs canvas)
- Modal header/footer padding reduced for a more compact, polished appearance
- Modal header titles (`h1`–`h6`) now have scoped font-size/weight styling

## [1.1.1] - 2026-05-07

### Added

- **List (Extended)** — Rich item structure with avatar (image/initials), subtitle, description, trailing badges (5 color variants), metadata text, selected state, and three sizes (sm/md/lg)
- **Menu Size Variants** — New `size` input (sm/md/lg) for compact, default, and spacious menu layouts
- **Hero Variants** — Slim (compact) and light (pastel gradients) hero section variants
- **Sidenav Collapsed Mode** — Icon-rail collapsed state with tooltip labels

### Fixed

- Menu dropdown z-index raised to prevent rendering behind Storybook code blocks
- Menu story positions changed to `bottom-left` to prevent clipping
- Menu stories now include `min-height` to ensure dropdown visibility
- List card variant no longer forces vertical flex layout on items

## [1.1.0] - 2026-05-07

### Added

- **Rich Text Editor** — WYSIWYG/Markdown/Split mode editor with toolbar, ControlValueAccessor, word count
- **Table (Extended)** — Pagination, row selection, per-column filtering, inline cell editing
- **Scatter Plot** — Interactive scatter plot chart component
- **Funnel Chart** — Funnel visualization component
- **Tag Input** — Tag/chip input with autocomplete and validation
- **Date Range Picker** — Dual calendar range selection with presets
- **Diff Viewer** — Side-by-side and inline text diff comparison
- **Kanban Board** — Drag-and-drop board with columns, WIP limits, and card management
- **Notification Center** — Grouped notifications with mark-as-read, filtering, and actions

### Changed

- Reorganized Storybook sidebar: moved components to proper sections (Form, Data Display, Feedback, Navigation, Layout)
- Replaced emoji icons with `lc-icon` in Notification Center and Kanban Board
- Added comprehensive feature documentation (Key Features, argTypes, story descriptions) to all new component stories
- Added alphabetical sorting and section icons in Storybook sidebar
- Raised component style budget to 6kb/12kb (warning/error)

### Fixed

- Duplicate `getPopoverIcon()` method in sample sidebar
- Optional chaining in Kanban Board (`draggedCard()?.card?.id`)
- Chat component timestamp type (`null` → `undefined`)

## [1.0.1] - 2026-04-30

### Added

- Remote MCP server via AWS Lambda Function URL at `https://design.life-cockpit.de/mcp`

## [1.0.0] - 2026-04-29

### Initial Release

First stable release of the Life Cockpit Angular UI Kit.

#### Components (45+)

- **General**: Accordion, Button, Card, Icon, Logo, Menu, Typography
- **Form**: Checkbox, Datepicker, Email Input, Input, Password Input, Radio, Select, Switch, Textarea, Verification Code Input
- **Layout**: Container, Drawer, Section, Spacer, Stack
- **Navigation**: Breadcrumbs, Header, Pagination, Sidenav, Tabs
- **Data Display**: Avatar, Badge, Chip, Empty State, Field Group, Filter Bar, List, Metric Card, Skeleton, Spinner, Stepper, Table, Toggle Group
- **Feedback**: Alert, Error Display, Modal, Toast, Tooltip

#### Features

- Light and dark theme support with `ThemeService`
- Design tokens for colors, spacing, typography, elevation, sizes, and animations
- Global styles with CSS reset, typography, and utility classes
- Full standalone component support (Angular 21+)
- Storybook documentation for all components
