#!/usr/bin/env node
/**
 * The demo's guard (since 3.64; `npx nx run demo:guard`).
 *
 * After `build-storybook` and `node tools/generate-components-manifest.mjs`:
 * - every component of the MCP manifest is in `COVERAGE` or `EXCLUDED`
 *   (apps/demo/src/app/coverage.ts), never both, and at least 90 % are covered;
 * - every coverage row's selector is in the templates of each place it names,
 *   and the pages carry the components the spec requires of them;
 * - every row's docs story (`<id>--docs`) is in Storybook's index.json;
 * - the sources import the kit only by its package name, and the styles use no
 *   `::ng-deep`, `!important` or kit inner class (`.lc-…`);
 * - a chart is named with `chartLabel`, which keeps its data in the accessible
 *   name; `ariaLabel` would replace them (since 4.2).
 * After `npx nx run demo:build` (always, or alone with `--html`): every
 * prerendered page has one `<h1>`, one `<main>`, a title and its key markup.
 *
 * Prints one summary line; each failure on its own line, exit code 1.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const APP = join(ROOT, 'apps/demo/src/app');
const STORYBOOK = join(ROOT, 'dist/storybook/angular-ui-kit');
const BROWSER = join(ROOT, 'dist/demo/browser');
const htmlOnly = process.argv.includes('--html');

const failures = [];
const fail = (message) => failures.push(message);
const read = (file) => readFileSync(file, 'utf8');

function walk(dir, pattern) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return e.name === 'node_modules' ? [] : walk(path, pattern);
    return pattern.test(e.name) ? [path] : [];
  });
}

/** The template files of each place. */
const PLACE_FILES = {
  start: ['pages/start/start-page.html', 'pages/start/workspace-preview.ts'],
  overview: ['pages/overview/overview-page.html'],
  projects: ['pages/projects/projects-page.html'],
  detail: ['pages/project-detail/project-detail-page.html', 'pages/project-detail/project-activity.html', 'pages/project-detail/project-assistant.html', 'pages/project-detail/project-files.html', 'pages/project-detail/project-overview.html', 'pages/project-detail/project-plan.html'],
  tasks: ['pages/tasks/tasks-page.html'],
  import: ['pages/import/import-page.html'],
  visits: ['pages/visits/visits-page.html'],
  costs: ['pages/costs/costs-page.html'],
  reports: ['pages/reports/reports-page.html'],
  settings: ['pages/settings/settings-page.html'],
  components: ['pages/components/components-page.html'],
  notFound: ['pages/not-found/not-found-page.ts'],
  shell: ['shell/app-layout.html', 'shell/public-shell.ts', 'shell/demo-footer.ts', 'shell/lang-button.ts', 'shell/skip-link.ts'],
};

/** What the spec requires of each page (AC-27). */
const REQUIRED = {
  start: ['lc-hero', 'lc-card', 'lc-section', 'lc-steps', 'lc-device-frame'],
  overview: ['lc-summary-band', 'lc-icon-tile', 'lc-progress-bar', 'lc-list', 'lc-stacked-bar-chart', 'lc-bar-list'],
  projects: ['lc-table', 'lc-filter-bar', 'lc-split-button', 'lc-stepper'],
  detail: ['lc-tabs', 'lc-timeline', 'lc-description-list', 'lc-file-upload', 'lc-chat', 'asideFill'],
  tasks: ['lc-kanban-board', 'lc-table', 'lc-drawer'],
  import: ['lc-assignment'],
  visits: ['lc-calendar', 'lc-datepicker'],
  costs: ['lc-table', 'lc-pagination', 'lc-target-bar', 'lc-month-grid'],
  reports: ['lc-stat-trend', 'lc-line-chart', 'lc-bar-chart', 'lc-stacked-bar-chart', 'lc-heatmap', 'lc-donut-chart'],
  settings: ['lc-switch', 'lc-datepicker', 'lc-modal', 'lc-confirm-dialog', 'lc-action-bar', 'lc-radio-group', '[formField]'],
  shell: ['lc-footer', 'lc-header', 'lc-app-shell'],
};

/** The key markup of each prerendered page (AC-32), as patterns over its index.html. */
const EXPECT_IN_HTML = {
  'index.html': [/class="hero[ "]/, /<lc-card\b/, /<lc-steps\b/, /<footer\b/],
  'overview/index.html': [/<lc-summary-band\b/, /<lc-stacked-bar-chart\b/],
  'projects/index.html': [/<tbody[\s\S]*?<tr\b[\s\S]*?<tr\b/],
  'projects/halmgrund-green-roof/index.html': [/<lc-tabs\b/, /<lc-pipeline\b/, /btn-hit-touch/],
  'tasks/index.html': [/kanban__column\b/],
  'tasks/import/index.html': [/<lc-assignment\b/],
  'visits/index.html': [/<lc-calendar\b/],
  'costs/index.html': [/<lc-target-bar\b/],
  'reports/index.html': [/<lc-stat-trend\b/, /<lc-toggle-group\b/],
  'settings/index.html': [/<lc-switch\b/, /<form\b/],
  'components/index.html': [/<lc-code-block\b/, /docs\/components-button--docs/],
  'not-found/index.html': [/<h1\b[^>]*empty-state__heading/],
};

const has = (source, selector) => {
  if (selector.startsWith('[')) return source.includes(selector);
  return selector.startsWith('lc-') ? new RegExp(`<${selector}[\\s>/]`).test(source) : new RegExp(`\\b${selector}\\b`).test(source);
};

function checkHtml() {
  if (!existsSync(join(BROWSER, 'index.html'))) {
    fail('no demo build in dist/demo/browser: run `npx nx run demo:build` first');
    return 0;
  }
  const pages = walk(BROWSER, /^index\.html$/);
  for (const file of pages) {
    const html = read(file);
    const name = relative(BROWSER, file);
    const count = (re) => (html.match(re) ?? []).length;
    if (count(/<h1\b/g) !== 1) fail(`${name}: ${count(/<h1\b/g)} <h1> elements, expected 1`);
    if (count(/<main\b/g) !== 1) fail(`${name}: ${count(/<main\b/g)} <main> elements, expected 1`);
    if (!/<title>[^<]+ · Farnholm Workspace<\/title>/.test(html)) fail(`${name}: no page title "‹page› · Farnholm Workspace"`);
  }
  for (const [name, patterns] of Object.entries(EXPECT_IN_HTML)) {
    const file = join(BROWSER, name);
    if (!existsSync(file)) {
      fail(`${name}: not prerendered`);
      continue;
    }
    const html = read(file);
    for (const re of patterns) if (!re.test(html)) fail(`${name}: no match for ${re}`);
  }
  return pages.length;
}

let summary = '';
if (htmlOnly) {
  const pages = checkHtml();
  summary = `demo guard (html): ${pages} prerendered pages checked`;
} else {
  // --- Coverage against the manifest ---
  const manifestFile = join(STORYBOOK, 'manifests/components.json');
  const indexFile = join(STORYBOOK, 'index.json');
  if (!existsSync(manifestFile) || !existsSync(indexFile)) {
    console.error('demo guard: run `npx nx run angular-ui-kit:build-storybook` and `node tools/generate-components-manifest.mjs` first');
    process.exit(1);
  }
  const manifest = JSON.parse(read(manifestFile)).components;
  const components = Object.keys(manifest).filter((id) => manifest[id].api);
  const entries = JSON.parse(read(indexFile)).entries;

  const coverageSource = read(join(APP, 'coverage.ts'));
  const rows = [...coverageSource.matchAll(/^\s*row\('([^']+)', '([^']+)', '([^']+)'((?:, '[^']+')+)\),?$/gm)].map((m) => ({
    id: m[1],
    name: m[2],
    selector: m[3],
    places: [...m[4].matchAll(/'([^']+)'/g)].map((p) => p[1]),
  }));
  const excludedBlock = coverageSource.slice(coverageSource.indexOf('export const EXCLUDED'));
  const excluded = [...excludedBlock.matchAll(/^\s*id: '([^']+)',$/gm)].map((m) => m[1]);
  const reasons = [...excludedBlock.matchAll(/reason: \{ en: (["'])(.+?)\1, de: (["'])(.+?)\3 \}/g)];
  if (reasons.length !== excluded.length) fail(`EXCLUDED: ${excluded.length} rows but ${reasons.length} reasons (EN and DE each)`);

  const covered = new Set(rows.map((r) => r.id));
  for (const id of components) {
    if (!covered.has(id) && !excluded.includes(id)) fail(`${id}: in the manifest but neither in COVERAGE nor in EXCLUDED`);
    if (covered.has(id) && excluded.includes(id)) fail(`${id}: in COVERAGE and in EXCLUDED`);
  }
  for (const id of [...covered, ...excluded]) {
    if (!components.includes(id)) fail(`${id}: not a component of the manifest`);
    if (!entries[`${id}--docs`]) fail(`${id}: no docs story ${id}--docs in Storybook's index.json`);
  }
  const share = (100 * rows.filter((r) => components.includes(r.id)).length) / components.length;
  if (share < 90) fail(`coverage ${share.toFixed(1)} % is below 90 %`);

  // --- Selectors in the templates ---
  const templates = Object.fromEntries(
    Object.entries(PLACE_FILES).map(([place, files]) => [place, files.map((f) => read(join(APP, f))).join('\n')]),
  );
  for (const r of rows) {
    for (const place of r.places) {
      if (!(place in templates)) fail(`${r.id}: unknown place "${place}"`);
      else if (!has(templates[place], r.selector)) fail(`${r.id}: ${r.selector} is not in the ${place} templates`);
    }
  }
  for (const [place, selectors] of Object.entries(REQUIRED)) {
    for (const selector of selectors) if (!has(templates[place], selector)) fail(`${place}: required ${selector} is missing (AC-27)`);
  }

  // --- The kit by its package name only; styles without workarounds ---
  const sources = walk(join(ROOT, 'apps/demo/src'), /\.(ts|scss|html)$/);
  for (const file of sources) {
    const text = read(file);
    const name = relative(ROOT, file);
    if (/(?:from|import|@use|@import)\s*\(?\s*['"](?:[^'"]*libs\/angular-ui-kit|(?:\.\.\/){4,})/.test(text)) {
      fail(`${name}: imports the kit by a path; use @lifecorner/angular-ui-kit`);
    }
    const css = file.endsWith('.scss') ? text : [...text.matchAll(/styles:\s*\[?`([\s\S]*?)`/g)].map((m) => m[1]).join('\n');
    const styles = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    if (/::ng-deep|!important/.test(styles)) fail(`${name}: ::ng-deep or !important in the demo's styles`);
    if (/(^|[\s,>+~(])\.lc-[\w-]/m.test(styles)) fail(`${name}: a selector on a kit inner class (.lc-…)`);
  }
  // --- A chart keeps its data in its accessible name ---
  for (const file of sources.filter((f) => /\.(html|ts)$/.test(f))) {
    for (const [tag] of read(file).matchAll(/<lc-(?:[\w-]+-chart|sparkline|heatmap)\b(?:"[^"]*"|[^>"])*>/g)) {
      if (/\bariaLabel\b/.test(tag)) fail(`${relative(ROOT, file)}: ${tag.match(/^<([\w-]+)/)[1]} has ariaLabel, which replaces its data in the accessible name; use chartLabel`);
    }
  }
  const tsconfig = read(join(ROOT, 'apps/demo/tsconfig.json'));
  if (/"paths"|"extends"/.test(tsconfig)) fail('apps/demo/tsconfig.json: no "paths" or "extends" (the kit resolves to its build)');

  const pages = existsSync(join(BROWSER, 'index.html')) ? checkHtml() : 0;
  summary =
    `demo guard: ${rows.length}/${components.length} components in the demo (${share.toFixed(1)} %), ${excluded.length} excluded, ` +
    `${rows.reduce((n, r) => n + r.places.length, 0)} placements, ${pages ? `${pages} prerendered pages` : 'no demo build (HTML not checked)'}`;
}

for (const message of failures) console.error(`demo guard: ${message}`);
console.log(failures.length ? `${summary}; ${failures.length} failure(s)` : `${summary}; ok`);
process.exit(failures.length ? 1 : 0);
