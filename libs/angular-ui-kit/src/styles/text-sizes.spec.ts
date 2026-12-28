import { readFileSync, readdirSync } from 'fs';
import { basename, join, resolve } from 'path';
import { valuesOf } from '../testing/css-rules';

/**
 * 4.2: what a component says at its default size reads `--lc-text` (14 px, 15 px on
 * touch and in `roomy`), what a person types or copies in a field `--lc-field-text`
 * (16 px on touch, so Safari on iOS doesn't zoom). A step of the base scale up to
 * `base` stands only where one of the reasons below holds; `lg` and larger are titles
 * and free. Names, messages and rows had stayed at 14 px on phones, beside rows at 15.
 */
type Step = '3xs' | '2xs' | 'xs' | 'base';

/** `--lc-font-size-sm`, rule by rule: the size of the text around it, so each needs its own reason. */
const SM: Readonly<Record<string, readonly (readonly [sheet: string, rule: string])[]>> = {
  'mark in a fixed shape': [
    ['chip', '.lc-chip--md'],
    ['chip', '.lc-chip--clickable.lc-chip--md'],
    ['tag-input', '.lc-tag-input__tag'],
    ['tag-input', '.lc-tag-input__tag-remove'],
    ['list', '.lc-list__avatar-initials'],
    ['stat-trend', '.lc-stat-trend__change'],
    ['progress-ring', '.lc-progress-ring__text'],
    ['gallery', '.gallery__filter-btn'],
    ['gallery', '.gallery__lightbox-counter'],
  ],
  'calendar cell': [
    ['datepicker', '.lc-datepicker-today-button'],
    ['datepicker', '.lc-datepicker-month'],
    ['parts', '@mixin calendar-day'],
  ],
  'data grid with a `size` of its own': [
    ['table', ':where(.lc-table tbody tr :is(td, th))'],
    ['table', '.lc-table-pagination'],
    ['table', ':where(.lc-table tfoot tr th, .lc-table tfoot tr td)'],
    ['markdown', '.lc-markdown--chat .lc-markdown__table'],
  ],
  'one line in a bar': [
    ['header', '.lc-header__nav-link'],
    ['header', '.lc-header__subtitle'],
    ['header', '.lc-header__context-name'],
    ['header', '.lc-header__context-badge'],
  ],
  'one level down': [
    ['sidenav-docked', '@mixin loading'],
    ['sidenav-docked', '@mixin children .lc-sidenav__nav-children .lc-sidenav__nav-item'],
  ],
  'drawing, or columns of 46 px': [
    ['pipeline', '.lc-pipeline__label'],
    ['month-grid', '.lc-month-grid__month'],
    ['dependency-viewer', '.dep-viewer__direction-label'],
    ['device-frame', '.lc-device-frame__screen'],
  ],
  'step the page chose': [
    ['breadcrumbs', '.lc-breadcrumbs--md'],
    ['breadcrumbs', '.lc-breadcrumbs--lg'],
    ['markdown', '.lc-markdown--compact'],
    ['markdown', '.lc-markdown--compact h5, h6'],
  ],
  'text file': [['document-viewer', '.doc-viewer__text']],
  tooltip: [['tooltip.directive', '']],
};

/** The other steps, by sheet: a reader of one of them is no body text, whichever rule it is. */
const OTHER: Readonly<Record<string, Partial<Record<Step, readonly string[]>>>> = {
  'small line: help, error, counter, time, description': {
    xs: [
      'assignment', 'calendar', 'chat', 'checkbox', 'checkbox-group', 'choice-prompt', 'combobox', 'command-palette', 'copy-field', 'datepicker', 'dependency-viewer',
      'description-list', 'device-frame', 'field-error', 'field-help', 'file-upload', 'header', 'input', 'list', 'log-viewer', 'menu', 'month-grid', 'note', 'number-input',
      'password-input', 'pipeline', 'progress-bar', 'radio', 'radio-group', 'rich-text-editor', 'select', 'sidenav', 'sidenav-placeholder', 'state-strip', 'stepper', 'tabs', 'term-scale', 'textarea',
      'timeline', 'typography', 'verification-code-input',
    ],
    '2xs': ['dependency-viewer', 'target-bar'],
  },
  'mark: badge, initials, key cap': {
    xs: ['badge', 'card', 'document-viewer', 'gallery', 'page-header', 'sortable-head', 'tree-view'],
    '2xs': ['badge', 'choice-prompt', 'menu', 'progress-ring', 'sidenav'],
    base: ['dependency-viewer', 'list', 'sidenav'],
  },
  'drawing: the ticks and values of a chart, the cells of a month or a day': {
    '3xs': ['area-chart', 'bar-chart', 'chart-fit', 'gauge', 'line-chart', 'scatter-plot', 'stacked-bar-chart', 'waterfall-chart'],
    '2xs': ['bar-chart', 'bottom-nav', 'donut-chart', 'heatmap', 'pipeline', 'radar-chart', 'scatter-plot', 'stacked-bar-chart', 'waterfall-chart'],
    xs: ['bottom-nav', 'gantt-chart', 'parts', 'stacked-bar-chart'],
  },
  'size step: `sm` or `lg`': {
    xs: ['breadcrumbs', 'button', 'spinner', 'table'],
    base: ['breadcrumbs', 'chip', 'menu', 'pagination', 'rating', 'sortable-head', 'spinner', 'table', 'toggle-group'],
  },
  title: { base: ['assignment', 'header', 'markdown', 'parts', 'prose', 'sidenav-docked', 'steps'] },
  'lead text': { base: ['empty-state', 'hero', 'page-header', 'typography'] },
  'field of 16 px at every width': { base: ['chat', 'datepicker', 'textarea'] },
};

const LIB = resolve(__dirname, '../lib');
const files = [
  ...(readdirSync(LIB, { recursive: true }) as string[]).filter((file) => /\.(?:scss|ts)$/.test(file) && !/\.(?:spec|stories)\.ts$/.test(file)).map((file) => join(LIB, file)),
  ...['_parts.scss', '_prose.scss'].map((file) => join(__dirname, file)),
];

/** Without comments; the line numbers stay. */
const source = (file: string): string =>
  readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:'"])\/\/.*$/gm, '$1');

/** The rule around a place in a sheet, with its parents; of the at-rules only a mixin counts. */
function ruleAt(text: string, index: number): string {
  const open: string[] = [];
  let from = 0;
  for (const { 0: mark, index: at } of text.slice(0, index).matchAll(/#\{[^}]*\}|[{};]/g)) {
    if (mark.startsWith('#')) continue;
    if (mark === '{') open.push(text.slice(from, at).trim().replace(/\s+/g, ' '));
    if (mark === '}') open.pop();
    from = at + 1;
  }
  return open.filter((selector) => !/^@(?!mixin)/.test(selector)).reduce((parent, selector) => (selector.includes('&') ? selector.replaceAll('&', parent) : `${parent} ${selector}`.trim()), '');
}

/** Every read, in a mixin argument, the default of a hook and a `calc()` too. */
const reads = files.flatMap((file) => {
  const text = source(file);
  return [...text.matchAll(/--lc-font-size-(3xs|2xs|xs|sm|base)\b/g)].map((match) => ({
    sheet: basename(file).replace(/^_|(?:\.component)?\.(?:scss|ts)$/g, ''),
    line: text.slice(0, match.index).split('\n').length,
    step: match[1],
    rule: file.endsWith('.scss') ? ruleAt(text, match.index) : '',
  }));
});

const message = ({ sheet, line, step, rule }: (typeof reads)[number]): string => `${sheet}:${line} ${rule} reads --lc-font-size-${step}`;
const smEntries = Object.values(SM).flat().map((entry) => entry.join(' '));
const otherEntries = Object.values(OTHER).flatMap((steps) => Object.entries(steps).flatMap(([step, sheets]) => (sheets ?? []).map((sheet) => `${sheet} ${step}`)));

describe('the text of a component reads --lc-text (15 px on touch), a field --lc-field-text (since 4.2)', () => {
  it('finds the reads of the whole library', () => {
    expect(reads.length).toBeGreaterThan(150);
  });

  it('`sm` stands only where a reason says so', () => {
    const hits = reads.filter(({ step }) => step === 'sm');
    expect(hits.filter(({ sheet, rule }) => !smEntries.includes(`${sheet} ${rule}`)).map(message)).toEqual([]);
    // An entry nothing needs any more goes, so the list can't outlive its reason.
    expect(smEntries.filter((entry) => !hits.some(({ sheet, rule }) => entry === `${sheet} ${rule}`))).toEqual([]);
  });

  it('a smaller step and `base` only for small lines, marks, drawings, size steps, titles and fields', () => {
    const hits = reads.filter(({ step }) => step !== 'sm');
    expect(hits.filter(({ sheet, step }) => !otherEntries.includes(`${sheet} ${step}`)).map(message)).toEqual([]);
    expect(otherEntries.filter((entry) => !hits.some(({ sheet, step }) => entry === `${sheet} ${step}`))).toEqual([]);
    expect(otherEntries.filter((entry, i) => otherEntries.indexOf(entry) !== i)).toEqual([]);
  });

  it.each([
    ['list/list.component.scss', '.lc-list__label'],
    ['description-list/description-list.component.scss', '.lc-dl--md'],
    ['note/note.component.scss', '.lc-note__title'],
    ['empty-state/empty-state.component.scss', '.empty-state__message'],
    ['switch/switch.component.scss', '.lc-switch-label'],
    ['alert/alert.component.scss', '.lc-alert__title'],
    ['toast/toast.component.scss', '.lc-toast__message'],
    ['tabs/tabs.component.scss', '.lc-tabs__tab'],
    ['stepper/stepper.component.scss', '.lc-stepper__title'],
  ])('%s: %s reads --lc-text', (file, selector) => {
    expect(valuesOf(file, selector)['font-size']).toBe('var(--lc-text)');
  });
});
