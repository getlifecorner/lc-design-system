import assert from 'node:assert/strict';
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const V4 = join(REPO, 'libs/angular-ui-kit/schematics/v4');
const compiler = await import('@angular/compiler');
const { templateEdits } = require(`${V4}/templates.js`);
const { applyEdits, renameVariables } = require(`${V4}/css-variables.js`);
const { migrate } = require(`${V4}/migrate.js`);
const { workspaceRoot } = require(`${V4}/index.js`);

it('writes only names that the styles of 4.0 have', () => {
  const { RENAMED, RAMPS } = require(`${V4}/tokens.js`);
  const styles = globSync('libs/angular-ui-kit/src/**/*.scss', { cwd: REPO }).map((path) => readFileSync(join(REPO, path), 'utf8')).join('\n');
  // The scales come out of loops: `--lc-space-#{$step}`.
  const looped = /^--lc-(?:space|font-size|font-weight|line-height|control-height|control-padding|field-text|tone|member|area)-/;
  const targets = [...Object.values(RENAMED), ...Object.values(RAMPS).flatMap(Object.values)];
  const missing = targets.filter((name) => name.startsWith('--') && !looped.test(name) && !new RegExp(`${name}(?![\\w-])`).test(styles));
  assert.deepEqual([...new Set(missing)], []);
});

function template(text) {
  const notes = [];
  const { edits, error } = templateEdits(text, compiler, { report: (note) => notes.push(note) });
  assert.equal(error, undefined);
  return { text: applyEdits(text, edits), notes };
}

/** @param {[string, string, string][]} cases name, 3.x, 4.0 */
function each(cases, run) {
  for (const [name, before, now] of cases)
    it(name, () => {
      assert.equal(run(before), now);
      assert.equal(run(now), now, 'a second run changes nothing');
    });
}

/** A project that has the kit installed, with these files. */
function workspace(prefix, files) {
  const root = mkdtempSync(join(tmpdir(), prefix));
  after(() => rmSync(root, { recursive: true, force: true }));
  const all = {
    'package.json': '{ "name": "sample" }',
    'tsconfig.json': '{ "compilerOptions": { "module": "preserve", "moduleResolution": "bundler", "target": "es2022", "strict": true } }',
    'node_modules/@lifecorner/angular-ui-kit/package.json': '{ "name": "@lifecorner/angular-ui-kit", "types": "index.d.ts" }',
    ...files,
  };
  for (const [path, text] of Object.entries(all)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe('templates', () => {
  each(
    [
      ['variant is tone', '<lc-alert variant="error" title="T">x</lc-alert>', '<lc-alert tone="danger" title="T">x</lc-alert>'],
      ['a value that stays', '<lc-alert variant="info" />', '<lc-alert tone="info" />'],
      ['a condition', `<lc-badge [variant]="ok ? 'success' : 'error'" />`, `<lc-badge [tone]="ok ? 'success' : 'danger'" />`],
      ['a fallback', `<lc-card [badgeVariant]="tone() ?? 'default'" />`, `<lc-card [badgeTone]="tone() ?? 'neutral'" />`],
      ['the danger button', '<lc-button variant="danger">x</lc-button>', '<lc-button tone="danger">x</lc-button>'],
      ['a button of two inputs', `<lc-button [variant]="a ? 'danger' : 'outline'" />`, `<lc-button [tone]="a ? 'danger' : undefined" [variant]="a ? undefined : 'outline'" />`],
      ['a link button', '<a lcButton variant="danger" href="/">x</a>', '<a lcButton tone="danger" href="/">x</a>'],
      ['a chip keeps its form', '<lc-chip variant="emphasis" /><lc-chip variant="success" /><lc-chip variant="default">x</lc-chip>', '<lc-chip variant="emphasis" /><lc-chip tone="success" /><lc-chip>x</lc-chip>'],
      ['the callout is the alert', '<lc-callout\n  variant="error"\n  dismissAriaLabel="Close">x</lc-callout>', '<lc-alert\n  tone="danger"\n  closeAriaLabel="Close">x</lc-alert>'],
      ['the disclosure is the accordion', '<lc-disclosure summary="A" open>x</lc-disclosure>', '<lc-accordion title="A" [expanded]="true">x</lc-accordion>'],
      ['the round bar is the ring', '<lc-progress-bar variant="circular" color="error" [value]="3" />', '<lc-progress-ring [showValue]="false" tone="danger" [value]="3" />'],
      ['the pie is a donut without a hole', '<lc-pie-chart [segments]="s" />', '<lc-donut-chart [thickness]="1" [segments]="s" />'],
      ['the value of a field', '<lc-rating (ratingChange)="rate($event)" /><lc-combobox [(selectedValue)]="city" />', '<lc-rating (valueChange)="rate($event)" /><lc-combobox [(value)]="city" />'],
      ['the frame of a chat', '<lc-chat [bordered]="false" placeholder="Ask" />', '<lc-chat [framed]="false" placeholder="Ask" />'],
      ['the action of list rows', '<lc-list [items]="i" actionVariant="danger" />', '<lc-list [items]="i" actionVariant="primary" actionTone="danger" />'],
      ['objects in the template', `<lc-list [items]="[{ label: 'x', badgeVariant: 'error' }]" />`, `<lc-list [items]="[{ label: 'x', badgeTone: 'danger' }]" />`],
      ['a chart that fills its container', '<lc-funnel-chart [steps]="s" [width]="400" [height]="300" [showLabels]="true" orientation="horizontal" />', '<lc-funnel-chart [steps]="s" />'],
      ['the density of a bar', '<lc-toolbar density="compact" /><lc-toolbar density="cosy" border="top" /><lc-toolbar density="comfortable" />', '<lc-toolbar data-lc-density="compact" /><lc-toolbar border="top" /><lc-toolbar data-lc-density="roomy" />'],
      ['a field without layouts', '<lc-copy-field label="Link" layout="inline" [value]="v" />', '<lc-copy-field label="Link" [value]="v" />'],
      ['a two-way binding', '<lc-tabs [selectedIndexInput]="i()" />', '<lc-tabs [selectedIndex]="i()" />'],
      ['a surface on a band', '<div class="box" hero-surface></div>', '<div class="box lc-surface"></div>'],
      ['an input without effect goes', '<lc-modal\n  surface="plain"\n  title="T" />', '<lc-modal\n  title="T" />'],
      ['a drawer keeps the padding of its content', '<lc-drawer surface="plain" heading="H"><p></p></lc-drawer>', '<lc-drawer bodyPadding="none" title="H"><p></p></lc-drawer>'],
      ['density', '<html data-density="comfortable"></html>', '<html data-lc-density="roomy"></html>'],
      ['structural directives', '<lc-alert *ngIf="a" variant="error" />', '<lc-alert *ngIf="a" tone="danger" />'],
      ['blocks', '@if (a) {<lc-alert variant="error" />} @else {<lc-badge variant="default" />}', '@if (a) {<lc-alert tone="danger" />} @else {<lc-badge tone="neutral" />}'],
      ['Windows line ends', '<div>\r\n<lc-alert\r\n  variant="error"\r\n/></div>', '<div>\r\n<lc-alert\r\n  tone="danger"\r\n/></div>'],
      ['other elements stay', '<my-alert variant="error" /><div variant="error"></div>', '<my-alert variant="error" /><div variant="error"></div>'],
    ],
    (before) => template(before).text,
  );

  it('tells where a dark ground is missing', () => {
    const inside = template('<lc-hero><lc-button variant="inverse-ghost" /></lc-hero>');
    assert.equal(inside.text, '<lc-hero><lc-button variant="ghost" /></lc-hero>');
    assert.deepEqual(inside.notes, []);
    assert.match(template('<div><lc-button variant="inverse" /></div>').notes[0].message, /lc-band/);
  });

  it('tells where the value of a form is another one', () => {
    const notes = (text) => template(text).notes.map(({ name, message }) => `${name} ${message}`);
    assert.match(notes('<lc-radio value="a" formControlName="plan" />')[0], /^<lc-radio formControlName> .*lc-radio-group/);
    assert.deepEqual(notes('<lc-radio value="a" name="plan" />'), []);
    assert.match(notes('<lc-combobox [formControl]="city" />')[0], /no longer the option object/);
    assert.match(notes('<lc-input required formControlName="name" />')[0], /^<lc-input required> .*Validators\.required`/);
    assert.match(notes('<lc-checkbox [required]="true" [formControl]="terms" />')[0], /Validators\.requiredTrue`/);
    assert.deepEqual(notes('<lc-input required [(ngModel)]="name" />'), []);
    assert.deepEqual(notes('<input required formControlName="name" />'), []);
    assert.match(notes('<lc-combobox (valueChange)="pick($event)" />')[0], /^\(valueChange\) .*optionSelect\b/);
  });

  it('names the German texts a page has to set itself', () => {
    const [{ message }] = template('<lc-choice-prompt submitLabel="Weiter" [choices]="c" />').notes;
    assert.match(message, /`customToggleLabel="Eigene Antwort …"`, `recommendedLabel="Empfehlung"`$/);
    assert.deepEqual(template('<lc-markdown [content]="c" />').notes, []);
  });

});

describe('templates: one name for each thing', () => {
  each(
    [
      ['open', '<lc-menu [isOpen]="a" /><lc-sidenav [(isOpen)]="b" [hasOverlay]="true" />', '<lc-menu [open]="a" /><lc-sidenav [(open)]="b" [showBackdrop]="true" />'],
      ['events', '<lc-modal (modalClosed)="close()" (backdropClicked)="x()" />', '<lc-modal (closed)="close()" (backdropClick)="x()" />'],
      ['the event of a card and of a chip', '<lc-card (cardClick)="a()" /><lc-chip (chipClick)="b()" (remove)="c()" /><lc-kanban-board (cardClick)="d($event)" />', '<lc-card (clicked)="a()" /><lc-chip (clicked)="b()" (removed)="c()" /><lc-kanban-board (cardClick)="d($event)" />'],
      ['a flag that shows something', '<lc-input [requiredIndicator]="false" iconBefore="user" /><lc-avatar ring /><lc-description-list [leaders]="l" /><lc-hero [grid]="true" />', '<lc-input [showRequiredIndicator]="false" iconStart="user" /><lc-avatar showRing /><lc-description-list [showLeaders]="l" /><lc-hero [showGrid]="true" />'],
      ['one event for a value', '<lc-datepicker (dateChange)="a($event)" /><lc-toggle-group [(selected)]="v" />', '<lc-datepicker (valueChange)="a($event)" /><lc-toggle-group [(value)]="v" />'],
      ['an event that gives more', '<lc-sidenav (itemAction)="act($event.id, x)" />', '<lc-sidenav (itemActionClick)="act($event.item.id, x)" />'],
      ['a column head', '<th lcSortableHead [busy]="b">x</th>', '<th lcSortableHead [loading]="b">x</th>'],
      ['sides', '<lc-switch labelPosition="left" /><lc-typography align="center" />', '<lc-switch labelPosition="start" /><lc-typography align="center" />'],
      ['the side of an icon', `<lc-accordion chevronPosition="leading" /><lc-accordion [chevronPosition]="a ? 'leading' : 'trailing'" /><lc-stat-trend iconPlacement="after-label" />`, `<lc-accordion chevronPosition="start" /><lc-accordion [chevronPosition]="a ? 'start' : 'end'" /><lc-stat-trend iconPosition="after-label" />`],
      ['the names on a reference', '<lc-menu #m [items]="i" /><button (click)="m.isOpen.set(true)">{{ m.isOpen() }}</button>', '<lc-menu #m [items]="i" /><button (click)="m.open.set(true)">{{ m.open() }}</button>'],
      ['a class, a style and an attribute are no inputs', '<lc-funnel-chart [style.width]="w" [class.error]="e" [width]="3" /><lc-select [attr.error]="x" />', '<lc-funnel-chart [style.width]="w" [class.error]="e" /><lc-select [attr.error]="x" />'],

      ['the text of an error', '<lc-textarea [error]="wrong()" errorMessage="Fill it in" />', `<lc-textarea [error]="wrong() ? 'Fill it in' : ''" />`],
      ['a text that is its own condition', `<lc-select [error]="!!text()" [errorMessage]="text()" /><lc-select [error]="t() !== null" [errorMessage]="t() ?? ''" />`, `<lc-select [error]="text()" /><lc-select [error]="t() ?? ''" />`],
      ['an error that always shows', '<lc-textarea error errorMessage="Fill it in" /><lc-textarea [error]="true" errorMessage="Fill it in" />', '<lc-textarea error="Fill it in" /><lc-textarea error="Fill it in" />'],
      ['a translated text', `<lc-textarea [error]="a || b" [errorMessage]="'form.empty' | translate" /><lc-textarea [error]="a" errorMessage="{{ text }}" />`, `<lc-textarea [error]="a || b ? ('form.empty' | translate) : ''" /><lc-textarea [error]="a ? text : ''" />`],
      ['the flag alone', '<lc-datepicker [error]="wrong()" /><lc-textarea error />', '<lc-datepicker [invalid]="wrong()" /><lc-textarea [invalid]="true" />'],
      ['a field that always took a text', '<lc-input [error]="message()" />', '<lc-input [error]="message()" />'],

      ['a flag that became a value', '<lc-container paddingY>x</lc-container><lc-container [paddingY]="a">x</lc-container>', `<lc-container spacing="md">x</lc-container><lc-container [spacing]="a ? 'md' : 'none'">x</lc-container>`],
      ['a flag that another one switched off', '<lc-container noPadding paddingY /><lc-container [noPadding]="a" paddingY /><lc-container [noPadding]="a || b" [paddingY]="c" />', `<lc-container noPaddingX /><lc-container [noPaddingX]="a" [spacing]="!a ? 'md' : 'none'" /><lc-container [noPaddingX]="a || b" [spacing]="c && (!(a || b)) ? 'md' : 'none'" />`],
      ['a flag that won over the value', '<lc-section spacing="lg" noPaddingY /><lc-section [noPaddingY]="a" spacing="lg" />', `<lc-section spacing="none" /><lc-section [spacing]="a ? 'none' : 'lg'" />`],
      ['a flag that was off', '<lc-dependency-viewer [autoFit]="true" /><lc-dependency-viewer [autoFit]="false" />', '<lc-dependency-viewer fitMode="contain" /><lc-dependency-viewer />'],
      ['a colour of two inputs', `<lc-hero color="accent-orange" /><lc-hero [color]="a ? 'accent-purple' : 'secondary'" />`, `<lc-hero color="primary" [accent]="2" /><lc-hero [color]="a ? 'primary' : 'neutral'" [accent]="a ? 3 : 0" />`],
      ['a word that became a number or a flag', '<lc-next-step-card titleTag="h2" cardTitle="A" /><lc-next-step-card titleTag="div" /><lc-sparkline curve="linear" />', '<lc-next-step-card [headingLevel]="2" title="A" /><lc-next-step-card /><lc-sparkline [smooth]="false" />'],
      ['texts that became one object', '<lc-file-upload typeRejectedLabel="No" [sizeRejectedLabel]="t.big" />', `<lc-file-upload [rejectionLabels]="{ type: 'No', size: t.big }" />`],
      ['the entry of a timeline', `<lc-timeline [items]="[{ title: 'A', state: 'failed', color: 'success' }, { color: 'info', state: 'running' }]" />`, `<lc-timeline [items]="[{ title: 'A', tone: 'danger' }, { tone: 'primary', running: true }]" />`],
    ],
    (before) => template(before).text,
  );

  it('fills the words of an object that nobody set', () => {
    const { text } = template('<lc-notification-center locale="de" urgentPriorityLabel="Dringend" />');
    assert.equal(text, `<lc-notification-center locale="de" [priorityLabels]="{ low: 'Low', high: 'High', urgent: 'Dringend' }" />`);
  });

  it('keeps the element and says what a person has to write', () => {
    for (const [text, name, message] of [
      ['<lc-textarea [error]="message()" />', 'error', /^takes the text now/],
      [`<lc-textarea [error]="a" errorMessage="It can't stay empty" />`, 'error', /^and `errorMessage` are one input now/],
      ['<lc-textarea [error]="a" errorMessage="Up to {{ n }} characters" />', 'error', /^and `errorMessage` are one input now/],
      ['<lc-section [noPaddingY]="a" [spacing]="b" />', 'noPaddingY', /write the condition into `\[spacing\]`$/],
      ['<lc-file-upload [rejectionLabels]="r" typeRejectedLabel="No" />', 'typeRejectedLabel', /^is the key `type` of `rejectionLabels` now$/],
      ['<lc-datepicker (dateChange)="a($event)" (valueChange)="b($event)" />', '(dateChange)', /^is `\(valueChange\)` now, which this element has already/],
      ['<lc-input type="number" />', 'type="number"', /lc-number-input/],
    ]) {
      const { text: after, notes } = template(text);
      assert.equal(after, text);
      assert.deepEqual(notes.map((note) => note.name), [name]);
      assert.match(notes[0].message, message);
    }
    const events = template('<lc-datepicker (dateChange)="a($event)" (stringValueChange)="b($event)" />');
    assert.equal(events.text, '<lc-datepicker (dateChange)="a($event)" (stringValueChange)="b($event)" />');
    assert.equal(events.notes.length, 2);
  });

  it('takes out what has no place any more, and says so', () => {
    for (const [text, now, message] of [
      ['<lc-textarea errorMessage="Fill it in" />', '<lc-textarea />', /never showed without `\[error\]`/],
      ['<lc-textarea [error]="wrong()" formControlName="a" />', '<lc-textarea formControlName="a" />', /the look comes from the form/],
      ['<lc-bar-chart targetLabel="Plan" targetLegend="Planned" />', '<lc-bar-chart targetLabel="Plan" />', /^and `targetLabel` are one text now/],
      ['<lc-menu busyLabel="Wait" loadingLabel="Loading" />', '<lc-menu loadingLabel="Loading" />', /^and `loadingLabel` are one text now/],
    ]) {
      const { text: after, notes } = template(text);
      assert.equal(after, now);
      assert.equal(notes.length, 1);
      assert.match(notes[0].message, message);
    }
  });
});

describe('custom properties', () => {
  each(
    [
      ['a text colour', 'a { color: var(--color-text-secondary); }', 'a { color: var(--lc-ink-2); }'],
      ['one ramp step by what it paints', 'a { color: var(--color-primary-500); }', 'a { color: var(--lc-mark); }'],
      ['spacing', 'a { gap: var(--spacing-4); }', 'a { gap: var(--lc-space-4); }'],
      ['a hook of a component', 'a { --lc-btn-flush-align: center; padding: 0 var(--lc-app-page-padding-x, 1rem); }', 'a { --lc-button-flush-align: center; padding: 0 var(--lc-app-page-padding-inline, 1rem); }'],
      ['a hook in a template', '<lc-avatar style="--lc-avatar-color: red" [style.--lc-card-title-size]="s" />', '<lc-avatar style="--lc-avatar-fg: red" [style.--lc-card-title-font-size]="s" />'],
      ['a name of the project stays', 'a { color: var(--my-color-primary-500); }', 'a { color: var(--my-color-primary-500); }'],
    ],
    (before) => renameVariables(before),
  );
});

describe('a workspace', () => {
  const root = workspace('move-to-4-', {
    'node_modules/@lifecorner/angular-ui-kit/index.d.ts': `export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'pending';
export type BadgeTone = Tone;
export interface ListItem { label: string; badgeTone?: BadgeTone }
export interface TableAction { id: string; label: string; variant?: 'primary' | 'ghost'; tone?: Tone }
export interface Notification { title: string; tone?: 'info' | 'success' | 'warning' | 'danger' }
export declare class AccordionComponent {}
export declare class AlertComponent {}
export declare class ListComponent {}
`,
    'src/page.ts': `import { AccordionComponent, DisclosureComponent, ListComponent, type BadgeVariant, type ListItem, type TableAction } from '@lifecorner/angular-ui-kit';
import { Component } from '@angular/core';
@Component({
  imports: [AccordionComponent, DisclosureComponent, ListComponent],
  template: \`<lc-disclosure summary="\${1}"><lc-badge variant="error" /></lc-disclosure><lc-alert [variant]="message().kind" /><lc-badge [variant]="tone" /><lc-status-dot [tone]="mark(1).kind" />\`,
})
export class Page {
  readonly tone: BadgeVariant = 'error';
  readonly items: ListItem[] = ['a'].map((label) => ({ label, badgeVariant: label ? 'error' : 'default' }));
  readonly actions: TableAction[] = [{ key: 'delete', label: 'Delete', variant: 'danger' }];
  readonly part: Partial<ListItem> = { badgeVariant: 'error' };
  mark(n: number) { return n ? { kind: 'done' as const } : { kind: 'open' as const }; }
  message(): { kind: 'success' | 'error' } { return { kind: 'error' }; }
  first(item: ListItem) { return item.badgeVariant === 'error'; }
}
`,
    // The compiler lets an unknown property pass in what such a function returns.
    'src/notes.ts': `import type { Notification } from '@lifecorner/angular-ui-kit';
declare function computed<T>(run: () => T): () => T;
export const notes = computed<Notification[]>(() => { return [{ title: 'Invoice overdue', type: 'error' }]; });
`,
    'src/other.html': '<lc-character pose="wave" />\n<lc-area-map [groups]="groups" />\n<lc-stage-list [stages]="stages" />\n<lc-field-group label="A" />\n<lc-error-display [error]="error" />',
    'src/styles.scss': ':root { --color-primary-500: red; --color-primary-600: blue; }\n.a { color: var(--color-text-primary); --lc-note-shadow: none; }\n.lc-pie-chart__legend, .lc-table__bar-fill--error { opacity: 1; }\n',
    'elsewhere/package.json': '{ "name": "elsewhere" }',
    'elsewhere/styles.css': '.a { gap: var(--spacing-4); }',
  });

  it('moves code, templates and styles, and lists the rest', async () => {
    const { files, report, open } = await migrate({ root, tools: REPO });
    const text = (name) => files.find(({ path }) => path.endsWith(name))?.text;
    assert.equal(
      text('page.ts'),
      `import { AccordionComponent, ListComponent, type BadgeTone, type ListItem, type TableAction } from '@lifecorner/angular-ui-kit';
import { Component } from '@angular/core';
@Component({
  imports: [AccordionComponent, ListComponent],
  template: \`<lc-accordion title="\${1}"><lc-badge tone="danger" /></lc-accordion><lc-alert [tone]="message().kind" /><lc-badge [tone]="tone" /><lc-status-dot [tone]="mark(1).kind" />\`,
})
export class Page {
  readonly tone: BadgeTone = 'danger';
  readonly items: ListItem[] = ['a'].map((label) => ({ label, badgeTone: label ? 'danger' : 'neutral' }));
  readonly actions: TableAction[] = [{ id: 'delete', label: 'Delete', tone: 'danger' }];
  readonly part: Partial<ListItem> = { badgeTone: 'danger' };
  mark(n: number) { return n ? { kind: 'success' as const } : { kind: 'neutral' as const }; }
  message(): { kind: 'success' | 'error' } { return { kind: 'error' }; }
  first(item: ListItem) { return item.badgeTone === 'danger'; }
}
`,
    );
    assert.match(text('notes.ts'), /title: 'Invoice overdue', tone: 'danger' }/);
    assert.match(text('styles.scss'), /var\(--lc-ink\)/);
    assert.equal(text('elsewhere/styles.css'), undefined);
    assert.match(text('styles.scss'), /\.lc-donut-chart__legend, \.lc-table__bar-fill--danger/);
    assert.equal(open, 8, report);
    assert.match(report, /`--lc-note-shadow` is gone: a note has a hairline/);
    assert.match(report, /`variant` write `danger` instead of `error` \(src\/page\.ts:13\)\n {2}- src\/page\.ts:5/);
    assert.match(report, /`<lc-character>` the character left the kit/);
    assert.match(report, /`<lc-area-map>` [^\n]*lc-card/);
    assert.match(report, /`<lc-stage-list>` [^\n]*lc-bar-list/);
    assert.match(report, /`<lc-field-group>` [^\n]*lc-description-list/);
    assert.match(report, /`<lc-error-display>` [^\n]*lc-alert/);
    assert.match(report, /`--color-primary-500`, `--color-primary-600` defines a palette of your own/);
    assert.match(readFileSync(join(root, 'src/page.ts'), 'utf8'), /DisclosureComponent/, 'the engine writes nothing itself');
  });
});

describe('the code of components, tests and stories', () => {
  const root = workspace('move-to-4-code-', {
    'node_modules/@lifecorner/angular-ui-kit/index.d.ts': `import type { ModelSignal } from '../../../src/angular';
export interface TimelineItem { title: string; tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'; running?: boolean }
export interface KanbanCard { title: string; priority?: 'low' | 'medium' | 'high' | 'urgent' }
export interface ChoicePromptDecision { value?: string; customText?: string }
export declare class ContainerComponent { spacing(): string; noPaddingX(): boolean }
export declare class FileUploadComponent { rejectionLabels(): object }
export declare class FunnelChartComponent {}
export declare class HeroComponent { color(): string; accent(): number }
export declare class SparklineComponent { smooth(): boolean }
export declare class TextareaComponent { error(): string | undefined; invalid(): boolean; value: ModelSignal<string> }
export declare class ToggleGroupComponent { value: ModelSignal<string> }
`,
    'src/angular.ts': `export interface ModelSignal<T> { (): T; set(value: T): void; subscribe(run: (value: T) => void): void }
export interface ComponentRef<T> { instance: T; setInput(name: string, value: unknown): void }
export declare function render<T>(type: new () => T): ComponentRef<T>;
export declare function spyOn(target: object, method: string): void;
`,
    'src/inputs.spec.ts': `import { ContainerComponent, FileUploadComponent, HeroComponent, SparklineComponent, TextareaComponent, ToggleGroupComponent } from '@lifecorner/angular-ui-kit';
import { render, spyOn } from './angular';
export function run(wide: boolean) {
  render(TextareaComponent).setInput('error', true);
  render(ContainerComponent).setInput('paddingY', true);
  render(ContainerComponent).setInput('paddingY', wide);
  render(HeroComponent).setInput('color', 'secondary');
  render(HeroComponent).setInput('color', 'accent-orange');
  render(SparklineComponent).setInput('curve', 'linear');
  render(FileUploadComponent).setInput('typeRejectedLabel', 'No');
  const group = render(ToggleGroupComponent).instance;
  spyOn(group.selectionChange, 'emit');
  group.selectionChange.subscribe(() => undefined);
  group.selectionChange.emit('a');
}
`,
    'src/pair.spec.ts': `import { TextareaComponent } from '@lifecorner/angular-ui-kit';
import { render } from './angular';
const field = render(TextareaComponent);
field.setInput('error', true);
field.setInput('errorMessage', 'Fill it in');
export const text = field.instance.errorMessage();
`,
    'src/objects.ts': `import { ColorPrimary500, type ChoicePromptDecision, type KanbanCard, type TimelineItem } from '@lifecorner/angular-ui-kit';
export const steps: TimelineItem[] = [{ title: 'A', state: 'failed', color: 'success' }, { title: 'B', state: 'running' }];
export const card: KanbanCard = { title: 'A', priority: 'critical' };
export const urgent = (one: KanbanCard) => one.priority === 'critical';
export const answer = ({ optionId, customText }: ChoicePromptDecision) => optionId ?? customText;
export const brand = ColorPrimary500;
`,
    'src/chart.stories.ts': `import { FunnelChartComponent } from '@lifecorner/angular-ui-kit';
export default { component: FunnelChartComponent };
export const Wide = {
  args: {
    width: 400,
    height: 300,
    steps: [],
  },
};
export const Fixed = {
  args: {
    width: 400,
    height: 300,
  },
};
`,
    'src/field.stories.ts': `import { TextareaComponent } from '@lifecorner/angular-ui-kit';
export default { component: TextareaComponent };
export const Wrong = { args: { label: 'Note', error: true, errorMessage: 'Fill it in' } };
export const Marked = { args: { label: 'Note', error: true } };
export const Later = { args: { label: 'Note', error: false, errorMessage: 'Fill it in' } };
`,
  });

  it('changes what is clear, and lists the rest', async () => {
    const { files, notes } = await migrate({ root, tools: REPO });
    const text = (name) => files.find(({ path }) => path.endsWith(name))?.text;
    const about = (name) => notes.filter(({ path }) => path.endsWith(name)).map((note) => `${note.line} ${note.name} ${note.message}`);

    const inputs = text('inputs.spec.ts');
    for (const line of [
      "render(TextareaComponent).setInput('invalid', true);",
      "render(ContainerComponent).setInput('spacing', 'md');",
      "render(ContainerComponent).setInput('spacing', wide ? 'md' : 'none');",
      "render(HeroComponent).setInput('color', 'neutral');",
      "render(HeroComponent).setInput('color', 'accent-orange');",
      "render(SparklineComponent).setInput('smooth', false);",
      "spyOn(group.value, 'set');",
      'group.value.subscribe(() => undefined);',
      "group.value.set('a');",
    ])
      assert.ok(inputs.includes(line), `${line}\n${inputs}`);
    assert.equal(about('inputs.spec.ts').length, 2);
    assert.match(about('inputs.spec.ts')[0], /^8 color is `color` and `accent` now$/);
    assert.match(about('inputs.spec.ts')[1], /^10 typeRejectedLabel is the key `type` of `rejectionLabels` now$/);

    // With a text somewhere in the file, a person decides where it belongs.
    assert.match(text('pair.spec.ts'), /setInput\('error', true\);\n.*setInput\('errorMessage', 'Fill it in'\);\n.*field\.instance\.error\(\);/);
    assert.equal(about('pair.spec.ts').length, 2);

    assert.equal(
      text('objects.ts'),
      `import { ColorPrimary500, type ChoicePromptDecision, type KanbanCard, type TimelineItem } from '@lifecorner/angular-ui-kit';
export const steps: TimelineItem[] = [{ title: 'A', tone: 'danger' }, { title: 'B', tone: 'primary', running: true }];
export const card: KanbanCard = { title: 'A', priority: 'urgent' };
export const urgent = (one: KanbanCard) => one.priority === 'urgent';
export const answer = ({ value: optionId, customText }: ChoicePromptDecision) => optionId ?? customText;
export const brand = ColorPrimary500;
`,
    );
    assert.equal(about('objects.ts').length, 1);
    assert.match(about('objects.ts')[0], /^1 ColorPrimary500 the token constants left the kit/);

    assert.equal(
      text('chart.stories.ts'),
      `import { FunnelChartComponent } from '@lifecorner/angular-ui-kit';
export default { component: FunnelChartComponent };
export const Wide = {
  args: {
    steps: [],
  },
};
export const Fixed = {
  args: {
    
  },
};
`,
    );
    assert.equal(
      text('field.stories.ts'),
      `import { TextareaComponent } from '@lifecorner/angular-ui-kit';
export default { component: TextareaComponent };
export const Wrong = { args: { label: 'Note', error: 'Fill it in' } };
export const Marked = { args: { label: 'Note', invalid: true } };
export const Later = { args: { label: 'Note', error: false, errorMessage: 'Fill it in' } };
`,
    );
    assert.match(about('field.stories.ts')[0], /^5 errorMessage is `error` now, set only while there is an error$/);
  });

  it('changes nothing the second time', async () => {
    for (const { path, text } of (await migrate({ root, tools: REPO })).files) writeFileSync(path, text);
    const { files } = await migrate({ root, tools: REPO });
    assert.deepEqual(files.map(({ path }) => path), []);
  });
});

describe('the guide', () => {
  const guide = readFileSync(join(REPO, 'libs/angular-ui-kit/src/docs/moving-to-4.mdx'), 'utf8');
  const names = guide.slice(guide.indexOf('## 6. Every name that changed'));
  const { COMPONENTS, OBJECTS, EXPORTS } = require(`${V4}/api.js`);
  const rowOf = (name) => names.split('\n').find((line) => line.startsWith('|') && line.split('|')[1].includes(`\`${name}\``)) ?? '';
  const says = (text, from, to) => text.includes(`\`${from}\` → \`${to}`) || text.includes(`\`${from}\` → \`[${to}]`);

  it('lists every input, event, field and type that has another name', () => {
    const missing = [];
    const expect = (where, text, from, to) => { if (to && to !== from && !says(text, from, to)) missing.push(`${where}: ${from} → ${to}`); };
    for (const [tag, { inputs = {}, outputs = {}, gone, element }] of Object.entries(COMPONENTS)) {
      if (gone || element) continue;
      for (const [name, rule] of Object.entries(inputs)) {
        expect(tag, rowOf(tag), name, rule.flag?.to ?? (rule.into ? `${rule.into}.${rule.key}` : rule.to));
      }
      for (const [name, rule] of Object.entries(outputs)) {
        if (!rule.note) expect(tag, rowOf(tag), `(${name})`, `(${typeof rule === 'string' ? rule : rule.to})`);
      }
    }
    // The kit exports no type for the badge of a navigation item, so the guide names the field.
    const shown = { NavigationItemBadge: 'badge' };
    for (const [type, fields] of Object.entries(OBJECTS)) {
      for (const [name, rule] of Object.entries(fields)) expect(type, rowOf(shown[type] ?? type), name, rule.to);
    }
    for (const [from, to] of Object.entries(EXPORTS)) expect('types', names, from, to);
    assert.deepEqual(missing, []);
  });
});

describe('workspaceRoot', () => {
  const root = mkdtempSync(join(tmpdir(), 'move-to-4-root-'));
  after(() => rmSync(root, { recursive: true, force: true }));

  it('finds the workspace from a folder inside it, and keeps the folder outside of one', () => {
    for (const [file, name] of [['angular.json', 'ng'], ['nx.json', 'nx']]) {
      const inner = join(root, name, 'src/app');
      mkdirSync(inner, { recursive: true });
      writeFileSync(join(root, name, file), '{}');
      assert.equal(workspaceRoot(inner), join(root, name));
      assert.equal(workspaceRoot(join(root, name)), join(root, name));
    }
    assert.equal(workspaceRoot(root), root);
  });
});
