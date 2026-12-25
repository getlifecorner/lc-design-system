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
  for (const [name, before, now] of cases) it(name, () => assert.equal(run(before), now));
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
      ['a drawer keeps the padding of its content', '<lc-drawer surface="plain" heading="H"><p></p></lc-drawer>', '<lc-drawer bodyPadding="none" heading="H"><p></p></lc-drawer>'],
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
    assert.match(notes('<lc-combobox (valueChange)="pick($event)" />')[0], /^\(valueChange\) .*optionSelected/);
  });

  it('names the German texts a page has to set itself', () => {
    const [{ message }] = template('<lc-choice-prompt submitLabel="Weiter" [choices]="c" />').notes;
    assert.match(message, /`customToggleLabel="Eigene Antwort …"`, `recommendedLabel="Empfehlung"`$/);
    assert.deepEqual(template('<lc-markdown [content]="c" />').notes, []);
  });

  it('changes nothing the second time', () => {
    const once = template('<lc-alert variant="error" /><lc-button variant="danger" /><lc-status-dot tone="done" />').text;
    assert.equal(template(once).text, once);
  });
});

describe('custom properties', () => {
  each(
    [
      ['a text colour', 'a { color: var(--color-text-secondary); }', 'a { color: var(--lc-ink-2); }'],
      ['one ramp step by what it paints', 'a { color: var(--color-primary-500); }', 'a { color: var(--lc-mark); }'],
      ['spacing', 'a { gap: var(--spacing-4); }', 'a { gap: var(--lc-space-4); }'],
      ['a name of the project stays', 'a { color: var(--my-color-primary-500); }', 'a { color: var(--my-color-primary-500); }'],
    ],
    (before) => renameVariables(before),
  );
});

describe('a workspace', () => {
  const root = mkdtempSync(join(tmpdir(), 'move-to-4-'));
  after(() => rmSync(root, { recursive: true, force: true }));
  const put = (path, text) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  put('package.json', '{ "name": "sample" }');
  put('tsconfig.json', '{ "compilerOptions": { "module": "preserve", "moduleResolution": "bundler", "target": "es2022", "strict": true } }');
  put('node_modules/@lifecorner/angular-ui-kit/package.json', '{ "name": "@lifecorner/angular-ui-kit", "types": "index.d.ts" }');
  put(
    'node_modules/@lifecorner/angular-ui-kit/index.d.ts',
    `export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'pending';
export type BadgeTone = Tone;
export interface ListItem { label: string; badgeTone?: BadgeTone }
export interface TableAction { label: string; variant?: 'primary' | 'ghost'; tone?: Tone }
export interface Notification { title: string; tone?: 'info' | 'success' | 'warning' | 'danger' }
export declare class AccordionComponent {}
export declare class AlertComponent {}
export declare class ListComponent {}
`,
  );
  put(
    'src/page.ts',
    `import { AccordionComponent, DisclosureComponent, ListComponent, type BadgeVariant, type ListItem, type TableAction } from '@lifecorner/angular-ui-kit';
import { Component } from '@angular/core';
@Component({
  imports: [AccordionComponent, DisclosureComponent, ListComponent],
  template: \`<lc-disclosure summary="\${1}"><lc-badge variant="error" /></lc-disclosure><lc-alert [variant]="message().kind" /><lc-badge [variant]="tone" /><lc-status-dot [tone]="mark(1).kind" />\`,
})
export class Page {
  readonly tone: BadgeVariant = 'error';
  readonly items: ListItem[] = ['a'].map((label) => ({ label, badgeVariant: label ? 'error' : 'default' }));
  readonly actions: TableAction[] = [{ label: 'Delete', variant: 'danger' }];
  readonly part: Partial<ListItem> = { badgeVariant: 'error' };
  mark(n: number) { return n ? { kind: 'done' as const } : { kind: 'open' as const }; }
  message(): { kind: 'success' | 'error' } { return { kind: 'error' }; }
  first(item: ListItem) { return item.badgeVariant === 'error'; }
}
`,
  );
  // The compiler lets an unknown property pass in what such a function returns.
  put(
    'src/notes.ts',
    `import type { Notification } from '@lifecorner/angular-ui-kit';
declare function computed<T>(run: () => T): () => T;
export const notes = computed<Notification[]>(() => { return [{ title: 'Invoice overdue', type: 'error' }]; });
`,
  );
  put('src/other.html', '<lc-character pose="wave" />\n<lc-stage-list [stages]="stages" />\n<lc-field-group label="A" />\n<lc-error-display [error]="error" />');
  put(
    'src/styles.scss',
    ':root { --color-primary-500: red; --color-primary-600: blue; }\n.a { color: var(--color-text-primary); --lc-note-shadow: none; }\n.lc-pie-chart__legend, .lc-table__bar-fill--error { opacity: 1; }\n',
  );
  put('elsewhere/package.json', '{ "name": "elsewhere" }');
  put('elsewhere/styles.css', '.a { gap: var(--spacing-4); }');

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
  readonly actions: TableAction[] = [{ label: 'Delete', tone: 'danger' }];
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
    assert.equal(open, 7, report);
    assert.match(report, /`--lc-note-shadow` is gone: a note has a hairline/);
    assert.match(report, /`variant` write `danger` instead of `error` \(src\/page\.ts:13\)\n {2}- src\/page\.ts:5/);
    assert.match(report, /`<lc-character>` the character left the kit/);
    assert.match(report, /`<lc-stage-list>` [^\n]*lc-bar-list/);
    assert.match(report, /`<lc-field-group>` [^\n]*lc-description-list/);
    assert.match(report, /`<lc-error-display>` [^\n]*lc-alert/);
    assert.match(report, /`--color-primary-500`, `--color-primary-600` defines a palette of your own/);
    assert.match(readFileSync(join(root, 'src/page.ts'), 'utf8'), /DisclosureComponent/, 'the engine writes nothing itself');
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
