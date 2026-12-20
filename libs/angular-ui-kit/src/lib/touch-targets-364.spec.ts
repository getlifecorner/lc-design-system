import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { ChatComponent } from '@lifecorner/angular-ui-kit/chat';
import { ChoicePromptComponent } from '@lifecorner/angular-ui-kit/choice-prompt';
import { ConfirmDialogComponent } from '@lifecorner/angular-ui-kit/confirm-dialog';
import { GanttChartComponent } from '@lifecorner/angular-ui-kit/gantt-chart';
import { HeaderComponent } from '@lifecorner/angular-ui-kit/header';
import { NextStepCardComponent } from '@lifecorner/angular-ui-kit/next-step-card';
import { SearchInputComponent } from '@lifecorner/angular-ui-kit/search-input';
import { SplitButtonComponent } from '@lifecorner/angular-ui-kit/split-button';

/**
 * 3.64 (request 089, review r1 F-1, T-1 to T-16, E-1, G-2, G-3; r2 T-17 to T-24,
 * R-1, R-2, N-1, V-1, V-2, V-5; r3 T-25 to T-27; r4 T-28, T-29): touch targets
 * below 1024 px, the focusable app-page main and the stat-trend wrap. jsdom
 * lays nothing out, so the rules are read from the compiled sheets (the hit
 * boxes are measured on the stories and the demo); markup and clicks are
 * checked on rendered components.
 *
 * HL (hit layer) = `position: relative` and an unpainted, centred `::before` of
 * at least 44 × 44 CSS px, only below 1024 px.
 */
const sheets = new Map<string, string>();
const css = (file: string): string => {
  if (!sheets.has(file)) sheets.set(file, compile(resolve(__dirname, file)).css);
  return sheets.get(file) as string;
};
/** `@media (max-width: 1023.98px)`, also combined with another query (`prefers-color-scheme: dark and …`). */
const BELOW = /@media [^{]*\(max-width: 1023\.98px\)[^{]*\{/g;
/** A sheet split into its `@media (max-width: 1023.98px)` block bodies and the rest (what renders from 1024 px). */
const split = (file: string): { below: string; outside: string } => {
  const text = css(file);
  const inner: string[] = [];
  let rest = '';
  let from = 0;
  for (const match of text.matchAll(BELOW)) {
    const at = match.index as number;
    if (at < from) continue;
    let depth = 0;
    let end = at + match[0].length - 1;
    for (; end < text.length; end++) {
      if (text[end] === '{') depth++;
      else if (text[end] === '}' && --depth === 0) break;
    }
    inner.push(text.slice(at + match[0].length, end));
    rest += text.slice(from, at);
    from = end + 1;
  }
  return { below: inner.join('\n'), outside: rest + text.slice(from) };
};
const below = (file: string) => split(file).below;
const outside = (file: string) => split(file).outside;
/** One rule's declarations inside the below-1024 blocks (selector list as compiled). */
const rule = (file: string, selector: string): string => {
  const text = below(file);
  const at = text.indexOf(`${selector} {`);
  expect([file, selector, at >= 0]).toEqual([file, selector, true]);
  return text.slice(at, text.indexOf('}', at));
};
const HL_BEFORE = /content: "";\s*position: absolute;\s*inset-block: min\(0px, \(100% - 44px\) \/ 2\);\s*inset-inline: min\(0px, \(100% - 44px\) \/ 2\);/;

describe('touch targets below 1024 px (3.64, request 089)', () => {
  describe('compiled sheets', () => {
    it('F-1: lc-button hitArea="touch" uses 44 CSS px, not the rem token', () => {
      expect(rule('button/button.component.scss', '.btn.btn-hit-touch::before')).toMatch(HL_BEFORE);
      expect(css('button/button.component.scss')).not.toMatch(/btn-hit-touch[^{]*\{[^}]*size-min-touch/);
    });

    it.each([
      ['calendar/calendar.component.scss', '.lc-calendar__nav-btn,\n  .lc-calendar__today-btn,\n  .lc-calendar__view-toggle button'],
      ['pagination/pagination.component.scss', '.lc-pagination--sm .lc-pagination__button,\n  .lc-pagination--md .lc-pagination__button'],
      ['date-range-picker/date-range-picker.component.scss', '.lc-drp__trigger'],
      ['date-range-picker/date-range-picker.component.scss', '.lc-drp__clear'], // T-28
    ])('HL on %s', (file, selectors) => {
      expect(rule(file, selectors)).toMatch(/position: relative;/);
      const before = selectors
        .split(',\n  ')
        .map((s) => `${s}::before`)
        .join(',\n  ');
      expect(rule(file, before)).toMatch(HL_BEFORE);
    });

    it('T-15: HL on the switch (already positioned)', () => {
      expect(rule('switch/switch.component.scss', '.lc-switch::before')).toMatch(HL_BEFORE);
      expect(css('switch/switch.component.scss')).toMatch(/\.lc-switch \{\s*position: relative;/);
    });

    it('T-3: the sm caret is 44 px wide', () => {
      expect(rule('split-button/split-button.component.scss', '.lc-split-button--sm .lc-split-button__caret')).toMatch(/min-inline-size: 44px;/);
    });

    it('T-4: sm pagination buttons are 36 px', () => {
      expect(rule('pagination/pagination.component.scss', '.lc-pagination--sm .lc-pagination__button')).toMatch(
        /min-inline-size: 2\.25rem;\s*block-size: 2\.25rem;/,
      );
    });

    it('T-5: breadcrumb links grow to 44 px of height and take it back with the margin', () => {
      const link = rule('breadcrumbs/breadcrumbs.component.scss', '.lc-breadcrumbs__link');
      expect(link).toMatch(/padding-block: max\(var\(--spacing-1\), \(44px - 1lh\) \/ 2\);/);
      expect(link).toMatch(/margin-block: calc\(-1 \* max\(var\(--spacing-1\), \(44px - 1lh\) \/ 2\)\);/);
      expect(css('breadcrumbs/breadcrumbs.component.scss')).toMatch(/\.lc-breadcrumbs__link,\n\.lc-breadcrumbs__current \{[^}]*overflow: hidden;/);
    });

    it('T-6: choice-prompt rows 44 px, content centred', () => {
      const file = 'choice-prompt/choice-prompt.component.scss';
      expect(rule(file, '.lc-choice-prompt__option')).toMatch(/min-block-size: 44px;\s*justify-content: center;/);
      expect(rule(file, '.lc-choice-prompt__custom-toggle,\n  .lc-choice-prompt__secondary')).toMatch(
        /display: inline-flex;\s*align-items: center;\s*min-block-size: 44px;/,
      );
      expect(rule(file, '.lc-choice-prompt__input')).toMatch(/min-block-size: 44px;/);
    });

    it('T-7, E-1: seven equal calendar columns, a wrapping header, an unclipped toggle and 24 px chips at every width', () => {
      const file = 'calendar/calendar.component.scss';
      const all = css(file);
      expect(all.match(/grid-template-columns: repeat\(7, minmax\(0, 1fr\)\);/g)).toHaveLength(2);
      expect(all).not.toMatch(/repeat\(7, 1fr\)/);
      expect(all).toMatch(/\.lc-calendar__header \{[^}]*flex-wrap: wrap;\s*gap: var\(--spacing-4\) var\(--spacing-2\);/);
      expect(all).toMatch(/\.lc-calendar__nav-btn \{[^}]*flex-shrink: 0;/);
      expect(all).toMatch(/\.lc-calendar__view-toggle \{[^}]*overflow: visible;/);
      expect(all).toMatch(/\.lc-calendar__view-toggle button:first-child \{\s*border-start-start-radius: calc\(0\.375rem - 1px\);\s*border-end-start-radius: calc\(0\.375rem - 1px\);/);
      expect(all).toMatch(/\.lc-calendar__view-toggle button:last-child \{\s*border-start-end-radius: calc\(0\.375rem - 1px\);\s*border-end-end-radius: calc\(0\.375rem - 1px\);/);
      expect(all).toMatch(/\.lc-calendar__event-dot \{[^}]*min-block-size: 24px;/);
    });

    it('T-9: both theme files set the md field token to 44 px below 1024 px only', () => {
      for (const file of ['../styles/_theme-light.scss', '../styles/_theme-dark.scss']) {
        const inner = below(file);
        expect(inner).toMatch(/--size-interactive-md-height: 2\.75rem;\s*--size-interactive-md-padding: 0\.625rem 1rem;/);
        expect(inner).not.toMatch(/--size-interactive-(?:xs|sm|lg)-/);
        // From 1024 px the token is unchanged.
        expect(outside(file)).toMatch(/--size-interactive-md-height: 2\.5rem;/);
        expect(outside(file)).not.toMatch(/--size-interactive-md-height: 2\.75rem/);
      }
      // :root and :root.light, :root.dark and the other dark root, and the system dark root.
      expect(below('../styles/_theme-light.scss').match(/--size-interactive-md-height: 2\.75rem/g)).toHaveLength(1);
      expect(css('../styles/_theme-dark.scss')).toMatch(/@media \(prefers-color-scheme: dark\) and \(max-width: 1023\.98px\)/);
    });

    it('T-9: the md fields that don\'t read the token follow it below 1024 px; xs, sm and lg keep their rules', () => {
      expect(rule('number-input/number-input.component.scss', '.number-input__button')).toMatch(
        /width: var\(--size-interactive-md-height, 2\.5rem\);\s*height: var\(--size-interactive-md-height, 2\.5rem\);/,
      );
      expect(rule('number-input/number-input.component.scss', '.number-input--no-steppers .number-input__input')).toMatch(
        /height: var\(--size-interactive-md-height, 2\.5rem\);/,
      );
      // The md value box between the steppers fills the 44 px control (it was 40 high in it).
      expect(below('number-input/number-input.component.scss')).toMatch(/(?:^|[}\s])\.number-input__input \{\s*align-self: stretch;\s*\}/);
      expect(outside('number-input/number-input.component.scss')).not.toMatch(/(?:^|[}\s])\.number-input__input \{\s*align-self: stretch;/);
      expect(rule('color-picker/color-picker.component.scss', '.color-picker__native')).toMatch(/height: var\(--size-interactive-md-height, 2\.5rem\);/);
      expect(rule('color-picker/color-picker.component.scss', '.color-picker__hex-input')).toMatch(/block-size: var\(--size-interactive-md-height, 2\.5rem\);/);
      expect(rule('combobox/combobox.component.scss', '.lc-combobox--md .lc-combobox__input')).toMatch(/block-size: 2\.125rem;/);
      expect(rule('tag-input/tag-input.component.scss', '.lc-tag-input__container')).toMatch(/min-block-size: var\(--size-interactive-md-height, 40px\);/);
      expect(rule('search-input/search-input.component.scss', '.search-input--md')).toMatch(/min-block-size: 44px;\s*padding-block: 0\.5625rem;/);
      expect(below('number-input/number-input.component.scss')).not.toMatch(/--(?:xs|sm|lg)\b/);
    });

    it('T-10: the md select × takes the lg rules', () => {
      const file = 'select/select.component.scss';
      expect(rule(file, '.lc-select--md .lc-select__clear')).toMatch(/margin-right: max\(-0\.125rem, \(44px - 1\.5rem\) \/ 2 - 0\.25rem\);/);
      expect(rule(file, '.lc-select--md .lc-select__clear::before')).toMatch(/content: "";\s*position: absolute;\s*inset: min\(0px, \(100% - 44px\) \/ 2\);/);
      const lg = css(file).match(/\.lc-select\.lc-select--lg:has\(\.lc-select__clear\) \{\s*padding-right: ([^;]+);/)?.[1];
      expect(lg).toBeTruthy();
      expect(rule(file, '.lc-select.lc-select--md:has(.lc-select__clear)')).toContain(`padding-right: ${lg};`);
    });

    // r2 R-1: 44 px is the size, 24 px the minimum: ten stars at 44 px made a 360 px page scroll sideways.
    it('T-12, R-1: an interactive rating\'s stars are 44 px boxes without a gap, and shrink to 24 px when the row is full', () => {
      const file = 'rating/rating.component.scss';
      expect(rule(file, '.rating')).toMatch(/max-inline-size: 100%;/);
      expect(rule(file, '.rating:not(.rating--readonly):not(.rating--disabled) .rating__stars')).toMatch(/min-inline-size: 0;\s*gap: 0;/);
      expect(rule(file, '.rating:not(.rating--readonly):not(.rating--disabled) .rating__star')).toMatch(
        /flex: 0 1 auto;\s*inline-size: 44px;\s*min-inline-size: 24px;\s*min-block-size: 44px;/,
      );
    });

    it('T-13: colour swatches are 44 px boxes, colour and marks on the inner 24 px', () => {
      const file = 'color-picker/color-picker.component.scss';
      // r2 V-5: 22rem holds seven swatches per row on a 360 px page.
      expect(rule(file, '.color-picker__swatches')).toMatch(/gap: 0;\s*max-width: 22rem;/);
      expect(outside(file)).toMatch(/\.color-picker__swatches \{[^}]*max-width: 16rem;/);
      expect(rule(file, '.color-picker__swatch')).toMatch(/width: 44px;\s*height: 44px;\s*padding: 10px;\s*border: 0;[^}]*background-clip: content-box;/);
      expect(rule(file, '.color-picker__swatch::after')).toMatch(/inset: 10px;\s*border: 2px solid transparent;/);
      expect(rule(file, '.color-picker__swatch--selected::after')).toMatch(/border-color: var\(--color-primary-500\);/);
    });

    it.each([
      ['checkbox/checkbox.component.scss', '.checkbox-label'],
      ['radio/radio.component.scss', '.radio-label'],
    ])('T-14: %s label rows are 44 px, centred', (file, selector) => {
      expect(rule(file, selector)).toMatch(/min-block-size: 44px;\s*align-items: center;/);
      // r2 V-2: the help and error text move into the row's spare height; 4 px below the label from 1024 px.
      const name = selector.slice(1, -'-label'.length);
      expect(rule(file, `.${name}-help-text,\n  .${name}-error-message`)).toMatch(/margin-top: -0\.25rem;/);
      // A wrapped label has no spare height: its padding keeps the 4 px (measured -4 px without it).
      expect(rule(file, `.${name}-label:has(+ .${name}-help-text, + .${name}-error-message) .${name}-label-text`)).toMatch(/padding-block: 0\.5rem;/);
      for (const text of ['help-text', 'error-message']) {
        expect(outside(file)).toMatch(new RegExp(`\\.${name}-${text} \\{[^}]*margin-top: 0\\.25rem;`));
      }
    });

    it('T-16: the slider input is 44 px high, its 6 px track between transparent borders, layout kept', () => {
      const input = rule('slider/slider.component.scss', '.slider__input');
      expect(input).toMatch(/box-sizing: content-box;/);
      expect(input).toMatch(/border-block: calc\(\(44px - 0\.375rem\) \/ 2\) solid transparent;/);
      expect(input).toMatch(/margin-block: calc\(\(0\.375rem - 44px\) \/ 2\);/);
      expect(input).toMatch(/background-clip: padding-box;/);
    });

    it('R-2: wrapped breadcrumb rows are 12 px apart at every size; the ring sits inside the 44 px box', () => {
      const file = 'breadcrumbs/breadcrumbs.component.scss';
      expect(rule(file, '.lc-breadcrumbs')).toMatch(/row-gap: 0\.75rem;/);
      expect(rule(file, '.lc-breadcrumbs__link:focus-visible')).toMatch(/outline-offset: -7px;/);
      // It has the weight of the size rules (`gap`, also in the 768 px block) and comes after them.
      const text = css(file);
      expect(text.lastIndexOf('row-gap: 0.75rem;')).toBeGreaterThan(text.lastIndexOf('.lc-breadcrumbs--lg {'));
      expect(outside(file)).toMatch(/\.lc-breadcrumbs__link:focus-visible \{[^}]*outline-offset: 2px;/);
    });

    it.each([
      ['T-21', 'notification-center/notification-center.component.scss', '.lc-nc__item-dismiss,\n  .lc-nc__item-action'],
      ['T-22', 'log-viewer/log-viewer.component.scss', '.lc-log-viewer__tool-btn'],
      ['T-22', 'dependency-viewer/dependency-viewer.component.scss', '.dep-viewer__btn'],
      ['T-24, B-2', 'gallery/gallery.component.scss', '.gallery__filter-btn,\n  .gallery__lightbox-btn'],
    ])('%s: HL on %s', (_id, file, selectors) => {
      expect(rule(file, selectors)).toMatch(/position: relative;/);
      const before = selectors.split(',\n  ').map((s) => `${s}::before`).join(',\n  ');
      expect(rule(file, before)).toMatch(HL_BEFORE);
      expect(outside(file)).not.toMatch(/min\(0px, (?:calc\()?\(100% - 44px\)/);
    });

    it('T-19: HL on the steps that can be opened; every step is positioned, so crowded steps keep their paint order', () => {
      const file = 'stepper/stepper.component.scss';
      expect(rule(file, '.lc-stepper__step')).toMatch(/position: relative;/);
      expect(rule(file, '.lc-stepper__step:not(:disabled)::before')).toMatch(HL_BEFORE);
      expect(outside(file)).not.toMatch(/100% - 44px/);
    });

    it('T-18: the provider button\'s hit layer is ::after; ::before stays the state layer', () => {
      const file = 'provider-button/provider-button.component.scss';
      expect(rule(file, '.lc-provider-button::after')).toMatch(HL_BEFORE);
      expect(below(file)).not.toMatch(/::before/);
      expect(css(file)).toMatch(/\.lc-provider-button \{[^}]*position: relative;/);
    });

    it('T-20: tree rows default to 44 px (the hook still wins), tool buttons are 44 px in a toolbar without block padding', () => {
      const file = 'tree-view/tree-view.component.scss';
      expect(rule(file, '.lc-tree-view__item')).toMatch(/height: var\(--lc-tree-view-row-height, 44px\);/);
      expect(rule(file, '.lc-tree-view__tool-btn')).toMatch(/min-block-size: 44px;/);
      expect(rule(file, '.lc-tree-view__toolbar')).toMatch(/padding-block: 0;/);
      expect(outside(file)).toMatch(/height: var\(--lc-tree-view-row-height, 26px\);/);
    });

    it('T-23: gantt bars don\'t clip, their progress shade does; the hit layer never makes the timeline scroll', () => {
      const file = 'gantt-chart/gantt-chart.component.scss';
      expect(rule(file, '.lc-gantt__bar::before')).toMatch(HL_BEFORE);
      expect(rule(file, '.lc-gantt__timeline-wrapper')).toMatch(/overflow-y: hidden;/);
      expect(css(file)).toMatch(/\.lc-gantt__bar \{\s*position: absolute;[^}]*\}/);
      expect(css(file).match(/\.lc-gantt__bar \{[^}]*\}/)?.[0]).not.toMatch(/overflow/);
      expect(css(file)).toMatch(/\.lc-gantt__bar-track \{\s*position: absolute;\s*inset: 0;\s*border-radius: inherit;\s*overflow: hidden;\s*\}/);
    });

    it('N-1: a row\'s dismiss button shows where nothing hovers and below 1024 px, and on hover or focus elsewhere', () => {
      const text = css('notification-center/notification-center.component.scss');
      expect(text).toMatch(/@media \(hover: none\), \(max-width: 1023\.98px\) \{\s*\.lc-nc__item-dismiss \{\s*opacity: 1;/);
      expect(text).toMatch(/\.lc-nc__item-dismiss \{[^}]*opacity: 0;/);
    });

    it('V-1: 3 px between a month chip\'s 3 px bar and its text', () => {
      expect(css('calendar/calendar.component.scss')).toMatch(
        /\.lc-calendar__event-dot \{[^}]*padding-block: 0\.0625rem;\s*padding-inline: 0\.375rem 0\.125rem;/,
      );
    });

    it('D-3: the document viewer\'s download button is 44 px high', () => {
      expect(rule('document-viewer/document-viewer.component.scss', '.doc-viewer__download-btn')).toMatch(/min-block-size: 44px;/);
    });

    it('T-25: the search × has an HL at md and lg, and the field ends 4 px earlier for it; sm keeps its ×', () => {
      const file = 'search-input/search-input.component.scss';
      const clear = '.search-input--md .search-input__clear,\n  .search-input--lg .search-input__clear';
      expect(rule(file, clear)).toMatch(/position: relative;\s*margin-inline-start: 0\.25rem;/);
      expect(rule(file, clear.replace(/__clear/g, '__clear::before'))).toMatch(HL_BEFORE);
      expect(below(file)).not.toMatch(/--sm/);
      expect(outside(file)).not.toMatch(/100% - 44px/);
    });

    it('T-26: the md combobox × takes the lg rules', () => {
      const file = 'combobox/combobox.component.scss';
      const declarations = (text: string) => text.slice(text.indexOf('{') + 1).replace(/\s+/g, ' ').trim();
      for (const part of ['.lc-combobox__clear', '.lc-combobox__clear::before']) {
        const lg = outside(file).match(new RegExp(`\\.lc-combobox--lg \\${part} \\{([^}]*)\\}`))?.[1].replace(/\s+/g, ' ').trim();
        expect(lg).toBeTruthy();
        expect(declarations(rule(file, `.lc-combobox--md ${part}`))).toBe(lg);
      }
      expect(outside(file)).not.toMatch(/\.lc-combobox--md \.lc-combobox__clear/);
    });

    it('T-27: the date-range panel has 44 px days and arrows; from 1024 px it stays 280 px wide', () => {
      const file = 'date-range-picker/date-range-picker.component.scss';
      expect(rule(file, '.lc-drp__dropdown')).toMatch(/width: min\(100vw - 2rem, 334px\);\s*padding: var\(--spacing-2\);/);
      expect(rule(file, '.lc-drp__nav')).toMatch(/width: 44px;\s*height: 44px;/);
      expect(rule(file, '.lc-drp__header')).toMatch(/margin-bottom: 0;/);
      expect(rule(file, '.lc-drp__day')).toMatch(/aspect-ratio: auto;\s*height: 44px;/);
      expect(rule(file, '.lc-drp__footer')).toMatch(/padding-inline: var\(--spacing-1\);/);
      expect(outside(file)).toMatch(/\.lc-drp__dropdown \{[^}]*padding: 12px;[^}]*width: 280px;/);
      expect(outside(file)).toMatch(/\.lc-drp__day \{[^}]*aspect-ratio: 1;/);
    });

    it('T-28: the layer of the date-range × lies above the trigger\'s (later in the sheet and in the DOM)', () => {
      const sheet = below('date-range-picker/date-range-picker.component.scss');
      expect(sheet.indexOf('.lc-drp__clear::before')).toBeGreaterThan(sheet.indexOf('.lc-drp__trigger::before'));
      expect(sheet).not.toMatch(/\.lc-drp__(?:trigger|clear)[^{]*\{[^}]*z-index/);
    });

    it('T-29: a tag-input suggestion is a 44 px row; from 1024 px it keeps its padding only', () => {
      const file = 'tag-input/tag-input.component.scss';
      expect(rule(file, '.lc-tag-input__suggestion')).toMatch(/display: flex;\s*align-items: center;\s*box-sizing: border-box;\s*min-height: 44px;/);
      expect(outside(file)).toMatch(/\.lc-tag-input__suggestion \{\s*padding: 6px 12px;/);
      expect(outside(file)).not.toMatch(/44px/);
    });

    it('B-3: the choice-prompt badge keeps its width, so its word never breaks', () => {
      expect(css('choice-prompt/choice-prompt.component.scss')).toMatch(/\.lc-choice-prompt__badge \{\s*flex: none;/);
    });

    it('none of these rules applies from 1024 px: HL, sizes and gaps only in the below-1024 blocks', () => {
      for (const file of [
        'button/button.component.scss',
        'pagination/pagination.component.scss',
        'date-range-picker/date-range-picker.component.scss',
        'switch/switch.component.scss',
        'select/select.component.scss',
        'color-picker/color-picker.component.scss',
        'tag-input/tag-input.component.scss',
        'slider/slider.component.scss',
      ]) {
        expect([file, /min\(0px, (?:calc\()?\(100% - 44px\)/.test(outside(file).replace(/\.lc-select--lg \.lc-select__clear::before \{[^}]*\}/, ''))]).toEqual([file, false]);
      }
      expect(outside('breadcrumbs/breadcrumbs.component.scss')).not.toMatch(/1lh/);
      expect(outside('rating/rating.component.scss')).not.toMatch(/44px/);
      expect(outside('checkbox/checkbox.component.scss')).not.toMatch(/min-block-size: 44px/);
      expect(outside('choice-prompt/choice-prompt.component.scss')).not.toMatch(/44px/);
    });

    it('G-3: a full-width stat-trend row wraps; other tiles keep their row', () => {
      const file = 'stat-trend/stat-trend.component.scss';
      const text = css(file);
      expect(text).toMatch(/:host\(\.lc-stat-trend--full-width\) \.lc-stat-trend__row \{\s*flex-wrap: wrap;\s*row-gap: 0\.25rem;\s*\}/);
      expect(text).toMatch(/\n\.lc-stat-trend__row \{\s*display: flex;\s*align-items: baseline;\s*gap: 0\.5rem;\s*\}/);
    });

    it('G-2: the app-page main shows no ring when focused', () => {
      expect(css('app-shell/app-page.component.scss')).toMatch(/\.lc-app-page__main:focus \{\s*outline: none;\s*\}/);
    });
  });

  describe('rendered markup and clicks', () => {
    beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

    const hitTouch = (root: Element) => Array.from(root.querySelectorAll('.btn')).map((b) => b.classList.contains('btn-hit-touch'));

    it('T-1: the header theme button and hamburger carry the hit area', () => {
      const fixture = TestBed.createComponent(HeaderComponent);
      fixture.componentRef.setInput('showThemeButton', true);
      fixture.componentRef.setInput('showHamburger', true);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      expect(host.querySelector('.lc-header__theme-toggle .btn')?.classList).toContain('btn-hit-touch');
      expect(host.querySelector('.lc-header__hamburger .btn')?.classList).toContain('btn-hit-touch');
    });

    it('T-2: every next-step-card action carries the hit area', () => {
      const fixture = TestBed.createComponent(NextStepCardComponent);
      fixture.componentRef.setInput('cardTitle', 'Next step');
      fixture.componentRef.setInput('primaryLabel', 'Open task');
      fixture.componentRef.setInput('secondaryLabel', 'Later');
      fixture.detectChanges();
      const flags = hitTouch(fixture.nativeElement);
      expect(flags.length).toBeGreaterThanOrEqual(2);
      expect(flags.every(Boolean)).toBe(true);
    });

    it('T-3: split-button face and caret carry the hit area', () => {
      const fixture = TestBed.createComponent(SplitButtonComponent);
      fixture.componentRef.setInput('items', [{ id: 'a', label: 'Duplicate' }]);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      expect(host.querySelector('.lc-split-button__face .btn')?.classList).toContain('btn-hit-touch');
      expect(host.querySelector('.lc-split-button__caret')?.classList).toContain('btn-hit-touch');
    });

    it('T-6: the choice-prompt submit carries the hit area', () => {
      const fixture = TestBed.createComponent(ChoicePromptComponent);
      fixture.componentRef.setInput('options', [{ id: 'a', label: 'Yes' }]);
      fixture.componentRef.setInput('allowCustom', true);
      fixture.detectChanges();
      (fixture.nativeElement.querySelector('.lc-choice-prompt__custom-toggle') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).querySelector('.lc-choice-prompt__custom .btn')?.classList).toContain('btn-hit-touch');
    });

    it('T-17: both confirm-dialog buttons carry the hit area', () => {
      const fixture = TestBed.createComponent(ConfirmDialogComponent);
      fixture.componentRef.setInput('title', 'Leave?');
      fixture.componentRef.setInput('message', 'You lose access.');
      fixture.componentRef.setInput('open', true);
      fixture.detectChanges();
      const footer = document.querySelector('.lc-confirm__footer') as HTMLElement;
      expect(hitTouch(footer)).toEqual([true, true]);
    });

    it('T-23: a gantt bar\'s progress shade lies in a track that has the bar\'s corners', () => {
      const fixture = TestBed.createComponent(GanttChartComponent);
      fixture.componentRef.setInput('tasks', [{ id: 'a', title: 'Roof', start: '2026-11-02', end: '2026-11-08', progress: 60 }]);
      fixture.detectChanges();
      const shade = (fixture.nativeElement as HTMLElement).querySelector('.lc-gantt__bar > .lc-gantt__bar-track > .lc-gantt__bar-progress') as HTMLElement;
      expect(shade.style.width).toBe('60%');
    });

    it('G-2: lc-app-page renders a focusable main out of the tab order', () => {
      const fixture = TestBed.createComponent(AppPageComponent);
      fixture.detectChanges();
      const main = (fixture.nativeElement as HTMLElement).querySelector('main') as HTMLElement;
      expect(main.getAttribute('tabindex')).toBe('-1');
      main.focus();
      expect(document.activeElement === main || !main.isConnected).toBe(true);
    });

    it('T-9: a click on the search frame focuses the field; the × and a disabled field are left alone', () => {
      const fixture = TestBed.createComponent(SearchInputComponent);
      fixture.componentRef.setInput('value', 'Roof');
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      document.body.appendChild(host);
      const field = host.querySelector('input') as HTMLInputElement;
      (host.querySelector('.search-input__icon') as HTMLElement).click();
      expect(document.activeElement).toBe(field);
      field.blur();
      const clear = host.querySelector('.search-input__clear') as HTMLButtonElement;
      clear.focus();
      clear.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      fixture.detectChanges();
      // The × clears and focuses the field itself (3.x behaviour), the frame handler doesn't run twice.
      expect(document.activeElement).toBe(field);
      field.blur();
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      (host.querySelector('.search-input') as HTMLElement).click();
      expect(document.activeElement).not.toBe(field);
      host.remove();
    });

    it('T-11: a click on the composer frame focuses the message field; actions don\'t', () => {
      @Component({
        selector: 'lc-t364-chat',
        standalone: true,
        imports: [ChatComponent],
        template: `<lc-chat [messages]="[]" [allowFileUpload]="true" />`,
      })
      class ChatHost {}
      const fixture = TestBed.createComponent(ChatHost);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      document.body.appendChild(host);
      const field = host.querySelector('textarea') as HTMLTextAreaElement;
      (host.querySelector('.lc-chat__composer') as HTMLElement).click();
      expect(document.activeElement).toBe(field);
      field.blur();
      (host.querySelector('.lc-chat__composer-actions') as HTMLElement).click();
      expect(document.activeElement).not.toBe(field);
      (host.querySelector('.lc-chat__header, .lc-chat__messages') as HTMLElement | null)?.click();
      expect(document.activeElement).not.toBe(field);
      host.remove();
    });

    it('E-1: the calendar JSDoc names the month chips\' 24 px exception', () => {
      const source = readFileSync(resolve(__dirname, 'calendar/calendar.component.ts'), 'utf-8');
      expect(source).toMatch(/event\s+\*?\s*chips are\s+\*?\s*24 px high \(WCAG 2\.5\.8 by size\)/);
    });
  });
});
