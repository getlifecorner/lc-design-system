import { readFileSync } from 'fs';
import { join, resolve } from 'path';
import { compile } from 'sass';
import { componentSheets, rulesOf, valuesOf } from '../testing/css-rules';

/**
 * Text enlarged by the reader. Insets must not grow with it on a phone, or the column
 * gets too narrow for its words; and a few heads wrap from a 20 px root (125 %). jsdom
 * resolves neither media queries nor `min()`, so the rules are read from the compiled
 * CSS and computed here for the root sizes.
 */
const LIB = resolve(__dirname, '../lib');
const PHONE = /^@media \(max-width: 480\.98px\)$/;
/** What the mixin `enlarged-text` writes. */
const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;
const css = (file: string): string => compile(join(LIB, file)).css;
const rem = (value: string): number => Number(value.match(/^([\d.]+)rem$/)?.[1]);

/** `min(<rem>rem, <px>px)` → px at a root font size. */
function px(value: string, root: number): number {
  const match = value.match(/^min\(([\d.]+)rem, ([\d.]+)px\)$/);
  expect([value, match !== null]).toEqual([value, true]);
  return Math.min(Number(match?.[1]) * root, Number(match?.[2]));
}

describe('insets at large text', () => {
  // 3.x had them in rem and stopped each step below 481 px; in px there is nothing to stop.
  it('the paddings, gaps and heights of the foundation are lengths in px', () => {
    const measures = rulesOf('styles/_foundation.scss').flatMap((rule) =>
      Object.entries(rule.body).filter(([name]) => /^--lc-(?:card-padding|page-padding|gap|cell-padding|row-height|nav-item-height|control-height)/.test(name)),
    );
    expect(measures.length).toBeGreaterThan(40);
    expect(measures.filter(([, value]) => !/^\d+px$/.test(value))).toEqual([]);
  });

  it.each([
    ['page-header/page-header.component.scss', '.lc-page-header--size-compact', '--lc-card-padding'],
    ['page-header/page-header.component.scss', '.lc-page-header--size-secondary', '--lc-card-padding'],
    ['page-header/page-header.component.scss', '.lc-page-header--size-comfortable', '--lc-card-padding'],
  ])('%s %s stops its own %s at the px value of a 16 px root', (file, selector, name) => {
    const own = rem(valuesOf(file, selector)[name]);
    const capped = valuesOf(file, selector, PHONE)[name];
    expect([12, 16, 32].map((root) => px(capped, root))).toEqual([own * 12, own * 16, own * 16]);
  });

  it('every component that sets a padding measure in rem stops it too', () => {
    const own = componentSheets.filter((file) => /--lc-(?:card|page)-padding[\w-]*:\s*[\d.]+rem/.test(readFileSync(join(LIB, file), 'utf8')));
    expect(own).toEqual(['page-header/page-header.component.scss']);
  });

  it('moves the actions of a narrow next-step card below its text, aligned with it', () => {
    const file = 'next-step-card/next-step-card.component.scss';
    const source = css(file);
    expect(source).toContain('@container lc-next-step-card (width < 30rem)');
    expect(source).toContain('padding-inline-start: var(--_nsc-indent);');
  });

  it('stops the bleed of the header rows with the padding they bleed into', () => {
    for (const row of ['.lc-header__context-info--row', '.lc-header--has-nav .lc-header__nav']) {
      expect(valuesOf('header/header.component.scss', row, PHONE)).toEqual({ '--lc-space-3': 'min(0.75rem, 12px)' });
    }
  });

  it('stops the side padding of the button sizes, before the shapes with their own padding', () => {
    const file = 'button/button.component.scss';
    for (const [size, height, cap] of [['xs', '-xs', 12], ['sm', '-sm', 12], ['md', '', 16], ['lg', '-lg', 24]]) {
      const wide = valuesOf(file, `.btn-${size}`);
      const [, share] = `${wide['padding']}`.match(new RegExp(`calc\\(var\\(--lc-control-height${height}\\) \\* ([\\d.]+)\\)$`)) ?? [];
      expect([size, Number(share) > 0]).toEqual([size, true]);
      expect(valuesOf(file, `.btn-${size}`, PHONE)).toEqual({ 'padding-inline': `min(var(--lc-control-height${height}) * ${share}, ${cap}px)` });
    }
    // `.btn-inline` has the same weight, so the order decides; the other shapes weigh more.
    const source = css(file);
    expect(source.lastIndexOf('.btn-lg {', source.indexOf('\n.btn-inline {'))).toBeGreaterThan(source.indexOf('\n.btn-lg {'));
    for (const shape of ['.btn-lg.btn-icon-only {', '.btn-link.btn-flush:not(.btn-icon-only, .btn-inline) {', '.btn.btn-row {']) {
      expect(source).toContain(`\n${shape}`);
    }
  });

  it('card and container read the measures, so an override of the project wins', () => {
    for (const [size, step] of [['xs', '-xs'], ['sm', '-sm'], ['md', ''], ['lg', '-lg']]) {
      expect(valuesOf('card/card.component.scss', `.card-padding-${size}`)['padding']).toContain(`var(--lc-card-padding${step})`);
    }
    // Stated reason (4.1): behind the hook that moves the side edge of a whole page.
    expect(valuesOf('container/container.component.scss', ':host')['padding-inline']).toBe('var(--lc-content-padding-inline, var(--lc-card-padding))');
  });
});

describe('words at large text below 481 px', () => {
  const card = 'card/card.component.scss';

  it('lets the badge wrap under a truncated card title, with no minimum at 100 % text', () => {
    expect(valuesOf(card, '.card-truncate-title .card__title-row', PHONE)).toEqual({ 'flex-wrap': 'wrap' });
    expect(valuesOf(card, '.card-truncate-title .card__title', PHONE)).toEqual({
      flex: '1 1 0',
      'min-width': 'min(100%, (1rem - 16px) * 6)',
      'max-width': 'max-content',
    });
    expect(valuesOf(card, '.card-truncate-title .card__title')['min-width']).toBe('0');
  });

  it('breaks a long word in the title of a card at large text only', () => {
    expect(valuesOf(card, '.card__title', PHONE)).toEqual({
      'overflow-wrap': 'break-word',
      'max-width': 'max(100%, 3rem, 100vw - (1rem - 16px) * 100)',
    });
    expect(valuesOf(card, '.card__title > :is(.card__toggle, .card__link--button)', PHONE)).toEqual({ 'max-width': '100%' });
    const title = valuesOf(card, '.card__title');
    expect([title['overflow-wrap'], title['max-width']]).toEqual([undefined, undefined]);
    // A column of 120 px on a 360 px phone: no limit at a 16 px root (or below), the column at 32 px.
    const limit = (root: number) => Math.max(120, 3 * root, 360 - (root - 16) * 100);
    expect([12, 16, 32].map(limit)).toEqual([760, 360, 120]);
  });

  it('an empty header action costs the card title no gap at large text, and adds none below 16 px', () => {
    expect(valuesOf(card, '.card__header-action:empty', PHONE)).toEqual({
      'margin-inline-start': 'clamp(-1 * var(--lc-gap), (16px - 1rem) * 100, 0px)',
    });
    // The gap is 14 px in the compact density.
    const margin = (root: number) => Math.max(-14, Math.min((16 - root) * 100, 0));
    expect([10, 16, 32].map(margin)).toEqual([0, 0, -14]);
  });

  it('wraps the start and end group of a wrapping toolbar, at every width', () => {
    const file = 'toolbar/toolbar.component.scss';
    for (const group of ['start', 'end']) {
      expect(valuesOf(file, `.lc-toolbar--wrap > .lc-toolbar__${group}`)).toEqual({ flex: '0 1 auto', 'flex-wrap': 'wrap', 'overflow-wrap': 'break-word' });
    }
    // `:where()`: a `max-width` of the project on its own control wins.
    expect(valuesOf(file, ':where(.lc-toolbar--wrap > .lc-toolbar__start, .lc-toolbar--wrap > .lc-toolbar__end) > *')).toEqual({ 'max-width': '100%' });
    expect(valuesOf(file, '.lc-toolbar__end')['flex']).toBe('0 0 auto');
  });

  it('breaks a word wider than the meta line of a next-step card', () => {
    const file = 'next-step-card/next-step-card.component.scss';
    expect(valuesOf(file, '.lc-next-step-card__meta')['overflow-wrap']).toBe('break-word');
    expect(valuesOf(file, ':host ::ng-deep :where(.lc-next-step-card__meta) > *')).toEqual({ 'max-width': '100%' });
  });
});

/** Nothing may change at 100 % text, so these rules sit behind `--_lc-text-enlarged`. */
describe('rules for enlarged text only', () => {
  describe('the switch', () => {
    const source = compile(resolve(__dirname, '_typography.scss')).css;

    it('is registered as an inheriting length of 0px, so a style query can compare it', () => {
      const [, body] = source.match(/@property --_lc-text-enlarged \{([^}]*)\}/) ?? [];
      expect(body?.trim().split(/\s*\n\s*/)).toEqual([`syntax: "<length>";`, 'inherits: true;', 'initial-value: 0px;']);
    });

    it('is set on body only (WebKit resolves rem to 0 px on :root)', () => {
      const setters = rulesOf('styles/index.scss').filter((rule) => rule.body['--_lc-text-enlarged']);
      expect(setters.map((rule) => rule.selectors)).toEqual([['body']]);
    });

    it('is 1px from a 20 px root, 0px below', () => {
      expect(valuesOf('styles/_typography.scss', 'body')['--_lc-text-enlarged']).toBe('clamp(0px, (1rem - 20px) * 1000 + 1px, 1px)');
      const at = (root: number) => Math.max(0, Math.min((root - 20) * 1000 + 1, 1));
      expect([10, 16, 18, 20, 32].map(at)).toEqual([0, 0, 0, 1, 1]);
    });

    it('is read by fifty-six components, each in one block after the rules it changes', () => {
      const readers = componentSheets.filter((file) => rulesOf(file).some((rule) => rule.at.includes('--_lc-text-enlarged')));
      expect(readers).toEqual([
        // Since 4.2: the parts of a projected header wrap.
        'accordion/accordion.component.scss',
        // Since 4.2: on a phone the pool lies in the page and shows its items.
        'assignment/assignment.component.scss',
        // Since 4.2: a group wider than its place takes a second line.
        'avatar-group/avatar-group.component.scss',
        // Since 4.2: an English name with a capital letter gets a hyphen (`hyphenation.spec.ts`).
        'bar-list/bar-list.component.scss',
        // Since 4.2: the columns get the side padding of the bar.
        'bottom-nav/bottom-nav.component.scss',
        // Since 4.1: the view switch takes rows, and a day keeps to its column.
        'calendar/calendar.component.scss',
        'card/card.component.scss',
        // Since 4.3.1: a long word in the label gets a hyphen (`field-labels.spec.ts`).
        'checkbox/checkbox-group.component.scss',
        // Since 4.1: a word wider than the field gets a hyphen (`labels.large-text.spec.ts`).
        'checkbox/checkbox.component.scss',
        // Since 4.2: a label longer than its place wraps inside the chip.
        'chip/chip.component.scss',
        'choice-prompt/choice-prompt.component.scss',
        // Since 4.3.1: a long word in the label gets a hyphen (`field-labels.spec.ts`).
        'color-picker/color-picker.component.scss',
        // Since 4.3.1: a long word in the label gets a hyphen (`field-labels.spec.ts`).
        'combobox/combobox.component.scss',
        // Since 4.3.1: a long word in the label gets a hyphen (`field-labels.spec.ts`).
        'copy-field/copy-field.component.scss',
        'date-range-picker/date-range-picker.component.scss',
        // Since 4.2: the months have their short names.
        'datepicker/datepicker.component.scss',
        // Since 4.2: a long word in the legend breaks inside its entry.
        'dependency-viewer/dependency-viewer.component.scss',
        'description-list/description-list.component.scss',
        // Since 4.1: a long name in the legend wraps at any letter.
        'donut-chart/donut-chart.component.scss',
        'empty-state/empty-state.component.scss',
        // Since 4.3: beside a long text the field gets as narrow as the others (`file-upload.large-text.spec.ts`).
        'file-upload/file-upload.component.scss',
        // Since 4.2: toolbar, picture and caption of the lightbox take a row each.
        'gallery/gallery.component.scss',
        // Since 4.2: an English name gets a hyphen although it starts with a capital.
        'gantt-chart/gantt-chart.component.scss',
        'header/header.component.scss',
        // Since 4.1: the media goes below the text while the hero has no room for both.
        'hero/hero.component.scss',
        // Since 4.2: a long word in the message gets a hyphen (`labels.large-text.spec.ts`).
        'input/input.component.scss',
        // Since 4.2: the description of a card shows every line.
        'kanban-board/kanban-board.component.scss',
        // Since 4.1: the initials stay inside their circle; since 4.2 a description shows every line.
        // The place of a badge, metadata or action is one rule at every text size (`list.end-part.spec.ts`).
        'list/list.component.scss',
        'log-viewer/log-viewer.component.scss',
        // Since 4.2: as in the dependency viewer.
        'month-grid/month-grid.component.scss',
        // Since 4.1: a long title takes a second line inside the panel; since 4.2 that of a row, too.
        'notification-center/notification-center.component.scss',
        // Since 4.3.1: a long word in the label gets a hyphen (`field-labels.spec.ts`).
        'number-input/number-input.component.scss',
        'pagination/pagination.component.scss',
        // Since 4.3.1: a long word in the label gets a hyphen (`field-labels.spec.ts`).
        'password-input/password-input.component.scss',
        // Since 4.2: every horizontal line stacks in a narrow place, as the progress line does.
        'pipeline/pipeline.component.scss',
        // Since 4.3.1: a long word in the label gets a hyphen (`field-labels.spec.ts`).
        'radio/radio-group.component.scss',
        'radio/radio.component.scss',
        // Since 4.1: at enlarged text the value of the stars may take a line of its own at every width.
        'rating/rating.component.scss',
        // Since 4.1: the modes take rows instead of standing outside the frame.
        'rich-text-editor/rich-text-editor.component.scss',
        // Since 4.2: a group header shows every line.
        'select/select.component.scss',
        // Since 4.2: the names take the lines they have in the sidenav.
        'sidenav-placeholder/sidenav-placeholder.component.scss',
        // Since 4.1 the drawer, since 4.2 the docked rail: every name is whole.
        'sidenav/sidenav.component.scss',
        // Since 4.3.1: a long word in the label gets a hyphen (`field-labels.spec.ts`).
        'slider/slider.component.scss',
        // Since 4.1: as in the donut chart.
        'stacked-bar-chart/stacked-bar-chart.component.scss',
        'stat-trend/stat-trend.component.scss',
        // Since 4.2: as in the dependency viewer.
        'state-strip/state-strip.component.scss',
        // Since 4.3: two vertical steppers beside each other keep to the page.
        'stepper/stepper.component.scss',
        // Since 4.2: the large number keeps to one line of the band.
        'summary-band/summary-band.component.scss',
        // Since 4.2: a word wider than the row gets a hyphen, as in checkbox and radio.
        'switch/switch.component.scss',
        // Since 4.2: the title of a phone row shows all of its lines.
        'table/table.component.scss',
        // Since 4.3.1: a long word in the label gets a hyphen (`field-labels.spec.ts`).
        'tag-input/tag-input.component.scss',
        'textarea/textarea.component.scss',
        // Since 4.3: a badge wider than its entry takes a second line.
        'timeline/timeline.component.scss',
        'toast/toast.component.scss',
        'toggle-group/toggle-group.component.scss',
        // Since 4.3.1: a long word in the label gets a hyphen (`field-labels.spec.ts`).
        'verification-code-input/verification-code-input.component.scss',
      ]);
      for (const file of readers) {
        const rules = rulesOf(file);
        const isEnlarged = (rule: (typeof rules)[number]): boolean => rule.at.includes('--_lc-text-enlarged');
        const changed = new Set(rules.filter(isEnlarged).flatMap((rule) => rule.selectors));
        const after = rules.slice(rules.findIndex(isEnlarged)).filter((rule) => !isEnlarged(rule));
        expect([file, after.flatMap((rule) => rule.selectors).filter((selector) => changed.has(selector))]).toEqual([file, []]);
        expect(css(file).split('@container style(--_lc-text-enlarged: 1px)')).toHaveLength(2);
      }
    });
  });

  describe('the head of a card', () => {
    const file = 'card/card.component.scss';
    const GAP = 'var(--_lc-card-head-gap)';
    const rule = (selector: string) => valuesOf(file, selector, ENLARGED);

    it('stays as it is at 100 % text', () => {
      const normal = rulesOf(file).filter((r) => !r.at.includes('--_lc-text-enlarged'));
      expect(normal.filter((r) => `${r.selectors.join()} ${JSON.stringify(r.body)}`.match(/--_lc-card-head-gap|:has\(\+ \.card__header-action/))).toEqual([]);
      expect(valuesOf(file, '.card__header')).toMatchObject({ gap: 'var(--lc-gap)' });
      expect(valuesOf(file, '.card__header')['flex-wrap']).toBeUndefined();
      expect(valuesOf(file, '.card__header-left')).toEqual({ flex: '1', 'min-width': '0' });
    });

    it('wraps icon, title column, action and chevron, and the badge under the title', () => {
      expect(rule('.card__header')).toEqual({ '--_lc-card-head-gap': 'var(--lc-gap)', 'flex-wrap': 'wrap', gap: `var(--lc-space-3) ${GAP}` });
      expect(rule('.card__header-left')).toEqual({ flex: '1000000 1 min-content', 'min-width': 'min(100%, 8rem)' });
      expect(rule('.card__title-row')).toEqual({ 'flex-wrap': 'wrap' });
      expect(rule('.card__title')).toEqual({ flex: '1 1 min-content', 'min-width': '0', 'max-width': 'max-content', 'overflow-wrap': 'break-word' });
      expect(rule('.card__badge-slot')).toEqual({ 'max-width': '100%' });
      expect(rule('.card__subtitle')).toEqual({ 'overflow-wrap': 'break-word' });
      expect(rule('.card__header-action:not(:empty)')).toEqual({
        flex: '1 1 auto',
        'flex-wrap': 'wrap',
        'min-width': '0',
        'max-width': '100%',
        'min-height': '0',
        'margin-block': '0',
      });
      expect(rule('.card__header-action:empty')).toEqual({ 'margin-inline-start': `calc(-1 * ${GAP})` });
    });

    it('keeps the minimum of a truncated title at every width', () => {
      expect(rule('.card-truncate-title .card__header-left')).toEqual({ 'flex-basis': '0' });
      expect(rule('.card-truncate-title .card__title')).toEqual({ flex: '1 1 0', 'min-width': 'min(100%, (1rem - 16px) * 6)' });
    });

    it('keeps room for the chevron (gap + 20 px) in the item before it', () => {
      expect(rule('.card.card-collapsible .card__header-left:has(+ .card__header-action:empty)')).toEqual({
        'min-width': `min(100% - ${GAP} - 20px, 8rem)`,
        'max-width': `calc(100% - ${GAP} - 20px)`,
        'margin-inline-end': `calc(${GAP} + 20px)`,
      });
      expect(rule('.card.card-collapsible .card__header-action')).toEqual({
        'max-width': `calc(100% - ${GAP} - 20px)`,
        'margin-inline-end': `calc(${GAP} + 20px)`,
      });
      expect(rule('.card.card-collapsible .card__header-action:empty')).toEqual({ 'margin-inline-end': '0' });
      expect(rule('.card.card-collapsible .card__chevron')).toEqual({ 'margin-inline-start': `calc(-1 * (${GAP} + 20px))` });
    });

    it('stops the gap beside the title at 16 px below 481 px', () => {
      expect(valuesOf(file, '.card__header', /--_lc-text-enlarged.*480\.98px/)).toEqual({ '--_lc-card-head-gap': 'min(var(--lc-gap), 16px)' });
    });
  });

  it('the stat trend wraps the change under the value and keeps value, change and label in the tile', () => {
    const file = 'stat-trend/stat-trend.component.scss';
    // 4.0: the row wraps at any width, so the change moves under a value that is too wide;
    // on one row the change stands at the middle of the value, not 4 px lower on its baseline.
    expect(valuesOf(file, '.lc-stat-trend__row')).toEqual({ display: 'flex', 'flex-wrap': 'wrap', 'align-items': 'center', gap: '0.25rem 0.5rem' });
    expect(valuesOf(file, '.lc-stat-trend', ENLARGED)).toEqual({ 'max-inline-size': '100%' });
    expect(valuesOf(file, '.lc-stat-trend__row', ENLARGED)).toEqual({ 'flex-wrap': 'wrap', 'row-gap': '0.25rem' });
    const inside = { 'min-inline-size': '0', 'max-inline-size': '100%', 'overflow-wrap': 'break-word' };
    expect(valuesOf(file, '.lc-stat-trend__value', ENLARGED)).toEqual(inside);
    // A change with words takes a second line: on one line it left its pill and the card.
    expect(valuesOf(file, '.lc-stat-trend__change', ENLARGED)).toEqual({ ...inside, 'white-space': 'normal', 'border-radius': 'var(--lc-radius-control)' });
    // The label needs no rule of its own there: the kit's limit is 12 letters at normal text and 6 with enlarged text (4.2).
    expect(valuesOf(file, '.lc-stat-trend__label', ENLARGED)).toEqual({});
    expect(valuesOf(file, '.lc-stat-trend__label')).toMatchObject({
      'min-inline-size': '0',
      'overflow-wrap': 'break-word',
      hyphens: 'auto',
      'hyphenate-limit-chars': 'var(--_lc-hyphenate-limit, 12 4 3)',
    });
  });

  it('the empty state breaks a long word at every text size and hyphenates only the heading', () => {
    const file = 'empty-state/empty-state.component.scss';
    for (const part of ['heading', 'message']) {
      const rule = valuesOf(file, `.empty-state__${part}`);
      expect(rule).toMatchObject({ width: '100%', 'overflow-wrap': 'break-word' });
      // A percentage here would take the 32rem limit out of the intrinsic width;
      // the message has a length (45ch, since 4.0) instead.
      expect(rule['max-width']).toBe(part === 'message' ? '45ch' : undefined);
    }
    expect(valuesOf(file, '.empty-state--message-md .empty-state__message')['max-width']).toBe('32rem');
    // Not the message: a false hyphen makes an e-mail address wrong.
    const enlarged = rulesOf(file).filter((rule) => ENLARGED.test(rule.at));
    expect(enlarged.map((rule) => [rule.selectors, rule.body])).toEqual([[['.empty-state__heading'], { hyphens: 'auto', 'hyphenate-limit-chars': 'var(--_lc-hyphenate-limit, 12 4 3)' }]]);
    expect(rulesOf(file).filter((rule) => rule.at === '' && JSON.stringify(rule.body).includes('hyphen'))).toEqual([]);
  });
});
