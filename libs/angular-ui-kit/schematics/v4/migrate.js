const fs = require('node:fs');
const { dirname, extname, join, relative, resolve, sep } = require('node:path');
const { createRequire } = require('node:module');
const { pathToFileURL } = require('node:url');
const { CLASSES } = require('./api.js');
const { applyEdits, collapse, lineOf, variableEdits } = require('./css-variables.js');
const { templateEdits } = require('./templates.js');
const { followed, ownerAt, syntaxEdits, typeEditor, KIT, MARKUP } = require('./code.js');

const SKIP = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', 'tmp', 'storybook-static']);
const TYPESCRIPT = new Set(['.ts', '.mts']);
const TEMPLATES = new Set(['.html']);
/** Files that can carry custom properties and class names. */
const STYLES = new Set(['.scss', '.sass', '.css', '.less', '.ftl', '.mdx', '.js', '.mjs', '.tsx', '.jsx', '.svg']);
const REPORT = 'kit-4-migration.md';
/** Messages where the names are one decision per file. */
const ONE_DECISION = ['defines a palette', 'left the kit with the horizon'];
/** Written by a tool of the project: its next run brings the new names. */
const GENERATED = /\.generated\.\w+$/;

const CLASS = new RegExp(`(?<![\\w-])(?:${Object.keys(CLASSES).sort((a, b) => b.length - a.length).join('|')})(?![\\w]|-(?!-)|__)`, 'g');
/** Files of the package that a stylesheet or a build reads by their path. */
const FILES = [
  [/angular-ui-kit\/src\/styles\/_horizon(?:\.scss)?/g, 'the horizon left the kit; take the file over from 3.65'],
  [/angular-ui-kit\/src\/assets\/(?:character|horizon)[\w/-]*/g, 'these pictures left the kit; take them over from 3.65'],
  [/angular-ui-kit\/src\/styles\/(?:_?theme-(?:light|dark)|_?density|tokens\/[\w-]+)(?:\.s?css)?/g, 'this file is gone; `@lifecorner/angular-ui-kit/styles` brings everything'],
];

/** One file: its text changes in steps, and what was reported moves along with it. */
class Doc {
  constructor(path, text) {
    this.path = path;
    this.before = text;
    this.text = text;
    this.notes = [];
  }

  note = ({ index, name, message }) => this.notes.push({ index, name, message });

  apply(edits) {
    if (!edits.length) return;
    this.text = applyEdits(this.text, edits);
    for (const note of this.notes) {
      let shift = 0;
      for (const [start, end, value] of edits) if (end <= note.index) shift += value.length - (end - start);
      note.index = Math.max(0, note.index + shift);
    }
  }

  get changed() {
    return this.text !== this.before;
  }
}

/**
 * Moves a workspace from 3.x to 4.0.
 *
 * @param {object} options
 * @param {string} options.root the workspace
 * @param {string} [options.folder] only this part of it, and also where the kit isn't imported
 * @param {string} [options.tools] where `typescript` and `@angular/compiler` are installed; default: the workspace
 * @param {(path: string) => boolean} [options.accept] leaves files out
 * @param {(line: string) => void} [options.log]
 * @returns {Promise<{ files: { path: string, text: string }[], notes: { path: string, line: number, name: string, message: string }[], report: string, open: number, read: number }>}
 */
async function migrate({ root, folder, tools = root, accept = () => true, log = () => undefined }) {
  const load = createRequire(join(tools, 'package.json'));
  const ts = load('typescript');
  const compiler = await import(pathToFileURL(resolveEsm(load, '@angular/compiler')).href);
  const start = folder ? resolve(root, folder) : root;

  const docs = [...files(start)].map((path) => new Doc(path, fs.readFileSync(path, 'utf8')));
  const projects = kitProjects(docs, root);
  const used = docs.filter(({ path }) => (folder || projects.has(projectOf(path, root))) && !GENERATED.test(path) && accept(path));
  const generated = docs.filter(({ path, text }) => GENERATED.test(path) && variableEdits(text).length);
  log(`${used.length} files in ${projects.size} projects that use the kit`);

  const follow = [];
  /** Template file to its component. */
  const owners = new Map();

  for (const doc of used) {
    if (!TYPESCRIPT.has(extname(doc.path))) continue;
    if (!doc.text.includes(KIT) && !MARKUP.test(doc.text) && !doc.text.includes('templateUrl')) continue;
    doc.apply(
      syntaxEdits(doc.text, {
        ts,
        compiler,
        path: doc.path,
        report: doc.note,
        follow: (entry) => follow.push(track(doc, { ...entry, file: doc.path })),
        templateUrl: (url, owner) => owners.set(resolve(dirname(doc.path), url), { file: doc.path, owner }),
      }),
    );
  }
  for (const doc of used) {
    if (!TEMPLATES.has(extname(doc.path)) || !(MARKUP.test(doc.text) || doc.text.includes('data-density'))) continue;
    const { edits, error } = templateEdits(doc.text, compiler, {
      report: doc.note,
      follow: (entry) => follow.push(track(doc, { ...entry, ...owners.get(doc.path) })),
    });
    if (error) doc.note({ index: 0, name: 'template', message: `could not be read (${error.split('\n')[0]}); check it by hand` });
    doc.apply(edits);
  }
  for (const doc of used) {
    doc.apply([...doc.text.matchAll(CLASS)].map((match) => [match.index, match.index + match[0].length, CLASSES[match[0]]]));
    doc.apply(variableEdits(doc.text, doc.note));
    if (doc.changed) doc.text = collapse(doc.text);
    for (const [pattern, message] of FILES) for (const match of doc.text.matchAll(pattern)) doc.note({ index: match.index, name: match[0], message });
  }

  types({ ts, compiler, docs: used, follow, root, log });

  const seen = new Set();
  for (const doc of generated) doc.notes = [{ index: 0, name: 'generated file', message: 'has names of 3.x; run the tool that writes it again' }];
  const notes = [...used, ...generated]
    .flatMap((doc) => doc.notes.map(({ index, name, message }) => ({ path: relative(root, doc.path), line: lineOf(doc.text, index), name, message })))
    .filter((note) => !seen.has(JSON.stringify(note)) && seen.add(JSON.stringify(note)));
  const changed = used.filter((doc) => doc.changed).map(({ path, text }) => ({ path, text }));
  const list = notes.length ? write(notes, changed.length) : { report: '', open: 0 };
  return { files: changed, notes, ...list, read: used.length };
}

/** A followed value moves with its file, like a note. */
function track(doc, entry) {
  const note = { index: entry.index, name: entry.name, message: null };
  doc.notes.push(note);
  return { ...entry, note, doc };
}

/** The second round: with the types of 4.0, over the texts as they are after the first one. */
function types({ ts, compiler, docs, follow, root, log }) {
  const byPath = new Map(docs.map((doc) => [doc.path, doc]));
  const wanted = new Set(docs.filter(({ path, text }) => TYPESCRIPT.has(extname(path)) && !path.endsWith('.d.ts') && text).map(({ path }) => path));
  const groups = new Map();
  for (const path of wanted) {
    const config = ts.findConfigFile(dirname(path), fs.existsSync, 'tsconfig.json');
    const key = config && config.startsWith(root) ? config : null;
    groups.set(key, [...(groups.get(key) ?? []), path]);
  }
  const editors = new Map();
  let known = false;
  for (const [config, paths] of groups) {
    const options = { ...(config ? optionsOf(ts, config) : {}), noEmit: true, skipLibCheck: true, allowJs: false, composite: false, incremental: false, declaration: false };
    const host = ts.createCompilerHost(options, true);
    const read = host.readFile.bind(host);
    const source = host.getSourceFile.bind(host);
    host.readFile = (name) => byPath.get(resolve(name))?.text ?? read(name);
    host.getSourceFile = (name, target, ...rest) => {
      const doc = byPath.get(resolve(name));
      return doc ? ts.createSourceFile(name, doc.text, target, true) : source(name, target, ...rest);
    };
    const program = ts.createProgram(paths, options, host);
    const checker = program.getTypeChecker();
    known ||= program.getSourceFiles().some(({ fileName }) => /angular-ui-kit/.test(fileName));
    for (const path of paths) {
      const file = program.getSourceFile(path);
      if (file) editors.set(path, typeEditor(file, { ts, checker, report: byPath.get(path).note }));
    }
    for (const entry of follow) {
      if (entry.file && !paths.includes(entry.file)) continue;
      if (entry.message !== undefined) continue;
      const file = entry.file && program.getSourceFile(entry.file);
      const owner = file && (entry.file === entry.doc.path ? ownerAt(ts, file, entry.note.index) : classOf(ts, file, entry.owner));
      const editor = (node) => (paths.includes(node.getSourceFile().fileName) ? editors.get(node.getSourceFile().fileName) : undefined);
      entry.message = followed(entry, owner, { ts, compiler, checker, editor, relative: (name) => relative(root, name) });
      entry.note.message = entry.message;
    }
  }
  if (!known && wanted.size) log('the types of the kit were not found: run the package manager first, then this command again');
  for (const [path, { edits }] of editors) byPath.get(path).apply(edits);
  for (const doc of docs) doc.notes = doc.notes.filter(({ message }) => message);
}

function classOf(ts, file, name) {
  let found = null;
  const visit = (node) => {
    if (found) return;
    if (ts.isClassDeclaration(node) && node.name?.text === name) found = node;
    else ts.forEachChild(node, visit);
  };
  if (file) visit(file);
  return found;
}

function optionsOf(ts, config) {
  const { config: json } = ts.readConfigFile(config, ts.sys.readFile);
  return ts.parseJsonConfigFileContent({ ...json, files: [], include: [], references: [] }, ts.sys, dirname(config)).options;
}

function* files(folder) {
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP.has(entry.name) && (!entry.name.startsWith('.') || entry.name === '.storybook')) yield* files(path);
    } else if (entry.isFile()) {
      const type = extname(entry.name);
      if ((TYPESCRIPT.has(type) || TEMPLATES.has(type) || STYLES.has(type)) && !/\.min\.\w+$/.test(entry.name) && fs.statSync(path).size < 2_000_000) yield path;
    }
  }
}

const projectCache = new Map();
/** The nearest folder with a `project.json` or `package.json`. */
function projectOf(path, root) {
  const folder = dirname(path);
  if (!projectCache.has(folder)) {
    const own = folder === root || !folder.startsWith(root + sep) || ['project.json', 'package.json'].some((name) => fs.existsSync(join(folder, name)));
    projectCache.set(folder, own ? folder : projectOf(folder, root));
  }
  return projectCache.get(folder);
}

/** The kit's old names are common words (`--spacing-4`): only projects that use the kit are changed. */
function kitProjects(docs, root) {
  const found = new Set();
  for (const { path, text } of docs) if (text.includes(KIT) || /<lc-[a-z]/.test(text)) found.add(projectOf(path, root));
  return found;
}

function resolveEsm(load, name) {
  const manifest = load.resolve(`${name}/package.json`);
  const { exports, module } = JSON.parse(fs.readFileSync(manifest, 'utf8'));
  return join(dirname(manifest), exports?.['.']?.default ?? module);
}

/** The list for a person: what repeats is named once, with its places. */
function write(notes, changed) {
  const groups = new Map();
  const together = new Map();
  for (const { path, line, name, message } of notes) {
    if (ONE_DECISION.some((start) => message.startsWith(start))) {
      const key = `${path} ${message}`;
      together.set(key, [...(together.get(key) ?? []), { path, line, name, message }]);
      continue;
    }
    const key = `\`${name}\` ${message}`;
    groups.set(key, [...(groups.get(key) ?? []), `${path}:${line}`]);
  }
  for (const list of together.values()) {
    const [{ path, line, message }] = list;
    const names = [...new Set(list.map(({ name }) => `\`${name}\``))];
    const key = `${names.slice(0, 3).join(', ')}${names.length > 3 ? ` and ${names.length - 3} more` : ''} ${message}`;
    groups.set(key, [...(groups.get(key) ?? []), `${path}:${line}`]);
  }
  const lines = [
    '# Moving to version 4 of @lifecorner/angular-ui-kit',
    '',
    `The migration changed ${changed} files. ${groups.size === 1 ? 'This point needs' : `These ${groups.size} points need`} a decision from you. Delete this file when you are done.`,
    '',
    'The guide: https://design.lifecorner.de/?path=/docs/guides-moving-to-4-0--docs',
    '',
  ];
  for (const [text, places] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
    lines.push(`- [ ] ${text}`);
    for (const one of [...new Set(places)]) lines.push(`  - ${one}`);
  }
  return { report: `${lines.join('\n')}\n`, open: groups.size };
}

module.exports = { migrate, REPORT };
