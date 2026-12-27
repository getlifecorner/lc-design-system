/**
 * Public API of the secondary entry `@lifecorner/angular-ui-kit/icons`
 * (since 3.6): one constant per glyph the kit ships, to register with
 * `provideLcIcons()` from `@lifecorner/angular-ui-kit/icon`. Each constant is a
 * plain object literal, so a bundler keeps only the ones an app imports.
 *
 * Name: `ICON_` plus the 3.5.1 key in upper snake case (`x-mark` → `ICON_X_MARK`);
 * the solid glyph adds `_SOLID`. `BUNDLED_ICONS` holds all 204 (since 3.42: +
 * `ICON_MINUS`, `ICON_MINUS_SOLID`; since 3.61: + `ICON_ARROW_UP`; since 3.64: +
 * `ICON_POINT`, `ICON_CLOUD_UPLOAD`, `ICON_FOLD_DOWN`, `ICON_FOLD_UP`,
 * `ICON_FOLDER_OPEN`, `ICON_FILE_TYPE_PDF`, `ICON_ARROWS_MAXIMIZE`,
 * `ICON_FOLDER`, `ICON_PHOTO`, `ICON_CODE`, `ICON_DOWNLOAD`,
 * `ICON_ARROWS_MINIMIZE`, `ICON_BELL`, with `ICON_POINT_SOLID`,
 * `ICON_FOLDER_OPEN_SOLID`, `ICON_FOLDER_SOLID`, `ICON_PHOTO_SOLID`,
 * `ICON_DOWNLOAD_SOLID`, `ICON_BELL_SOLID`; since 4.0: + `ICON_CHECKLIST`,
 * `ICON_STACK_2`, `ICON_BOLD`, `ICON_ITALIC`, `ICON_UNDERLINE`,
 * `ICON_STRIKETHROUGH`, `ICON_H_1`, `ICON_H_2`, `ICON_H_3`, `ICON_LIST`,
 * `ICON_LIST_NUMBERS`, `ICON_QUOTE`, `ICON_BRACES`, `ICON_PALETTE`, with
 * `ICON_STACK_2_SOLID`, `ICON_LIST_SOLID`, `ICON_QUOTE_SOLID`,
 * `ICON_PALETTE_SOLID`; since 4.1: + `ICON_CAR`, `ICON_CURRENCY_EURO`,
 * `ICON_ADJUSTMENTS_HORIZONTAL`, `ICON_MARKDOWN`, `ICON_FILE_VECTOR`, with
 * `ICON_CAR_SOLID`, `ICON_ADJUSTMENTS_HORIZONTAL_SOLID`,
 * `ICON_FILE_VECTOR_SOLID`).
 */
export * from './icons.data';
