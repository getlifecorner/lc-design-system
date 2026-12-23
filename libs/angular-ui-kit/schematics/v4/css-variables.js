const { RENAMED, RAMPS, DROPPED, LEFT, HOOKS, PALETTE } = require('./tokens.js');

/** A whole custom property name; `--color-primary-500` never matches inside `--my--color-primary-500`. */
const NAME = /(?<![\w-])--[a-z][a-zA-Z0-9]*(?:-[a-zA-Z0-9]+)*(-?)(?=([^\w-]|$))/g;

/** A name put together at run time: `--spacing-${n}`, `--color-member-#{$i}`. */
const PREFIXES = {
  '--spacing-': '--lc-space-',
  '--font-size-': '--lc-font-size-',
  '--typography-font-size-': '--lc-font-size-',
  '--font-weight-': '--lc-font-weight-',
  '--typography-font-weight-': '--lc-font-weight-',
  '--line-height-': '--lc-line-height-',
  '--typography-line-height-': '--lc-line-height-',
  '--color-member-': '--lc-member-',
  '--lc-density-gap-': '--lc-gap-',
  '--lc-density-padding-': '--lc-card-padding-',
};

const KINDS = [
  ['focus', /^outline|focus|ring$/],
  ['line', /border|outline|shadow|line$|rule|divider|stroke-line/],
  ['ground', /background|ground|surface|-bg$|^bg$|-fill$|track/],
  ['text', /color$|^fill$|^stroke$|text|ink|icon|decoration/],
];

/** What a declaration with this property paints. */
function kindOf(property) {
  if (!property) return 'any';
  const name = property.replace(/^(?:style\.|--lc-|--_|--|\$)/, '').replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  for (const [kind, pattern] of KINDS) if (pattern.test(name)) return kind;
  return 'any';
}

/** The property whose value contains `index`: CSS, SCSS, a style attribute, a style binding or an object key. */
function propertyAt(text, index) {
  let start = index;
  let depth = 0;
  while (start > 0) {
    const c = text[start - 1];
    if (c === ')') depth++;
    else if (c === '(') depth = Math.max(0, depth - 1);
    else if (c === ';' || c === '{' || c === '}') {
      if (!(c === '{' && /[#$]$/.test(text.slice(0, start - 1)))) break;
    } else if (c === ',' && depth === 0 && /^\s*['"]?[\w.-]+['"]?\s*:\s/.test(text.slice(start, index))) break;
    start--;
    if (index - start > 1200) break;
  }
  const before = text.slice(start, index).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\n)\s*\/\/[^\n]*/g, '$1');
  const attribute = before.match(/\[(style\.[\w.-]+)\]\s*=\s*["'][^"']*(?:'[^"]*)?$/);
  if (attribute) return attribute[1];
  const declaration = before.match(/^[\s\S]*?(?:^|[\s"'`,(])['"]?((?:--|\$)?[a-zA-Z_][\w-]*)['"]?\s*[:=]\s*/);
  return declaration ? declaration[1] : null;
}

function lineOf(text, index) {
  let line = 1;
  for (let i = 0; i < index; i++) if (text.charCodeAt(i) === 10) line++;
  return line;
}

/**
 * Finds the kit's custom properties in any text: SCSS, CSS, templates, TypeScript, docs.
 *
 * @param {string} text
 * @param {(entry: { index: number, name: string, message: string }) => void} [report] what a person has to decide
 * @returns {[number, number, string][]}
 */
function variableEdits(text, report) {
  const edits = [];
  if (!text.includes('--')) return edits;
  for (const match of text.matchAll(NAME)) {
    const name = match[0];
    const index = match.index;
    const end = index + name.length;
    const tell = (message) => report?.({ index, name, message });

    if (match[1] === '-' || /^(?:\$\{|#\{)/.test(text.slice(end, end + 2))) {
      const prefix = PREFIXES[name];
      if (prefix) edits.push([index, end, prefix]);
      else if (/^--(?:color|size|elevation|border-radius|animation|typography|gradient|shadow)-/.test(name))
        tell('is put together at run time; write the 4.0 names out');
      continue;
    }

    const defines = /^\s*:(?!:)/.test(text.slice(end, end + 8)) && /(?:^|[;{}\s"'`])$/.test(text.slice(Math.max(0, index - 1), index));
    if (LEFT.test(name)) {
      tell('left the kit with the horizon and the character; take it over from 3.65 if you still use it');
      continue;
    }
    if (name in HOOKS) {
      tell(HOOKS[name]);
      continue;
    }
    if (defines && PALETTE.test(name)) {
      tell('defines a palette of your own; set `--lc-brand` on `:root` instead, the shades and the dark mode follow from it');
      continue;
    }

    if (name in DROPPED) {
      const { value, why } = DROPPED[name];
      const call = callAround(text, index, end);
      if (call) edits.push([call.start, call.end, value]);
      else tell(`is gone: ${why}`);
      continue;
    }

    let next = RENAMED[name];
    const property = next || name in RAMPS ? propertyAt(text, index) : null;
    const kind = kindOf(property);
    if (name in RAMPS) next = RAMPS[name][kind];
    if (!next) continue;
    if (kind === 'focus' && /^--lc-(?:mark|mark-hover|fill)$/.test(next)) next = '--lc-focus';
    // A gradient became one colour, and `background-image` takes no colour.
    const image = name.startsWith('--gradient-') && /background-?image$/i.test(property ?? '') && callAround(text, index, end);
    if (image) edits.push([image.start, image.end, `linear-gradient(var(${next}), var(${next}))`]);
    else edits.push([index, end, next]);
  }
  return edits;
}

/** The text with the names of 4.0. */
function renameVariables(text, report) {
  return collapse(apply(text, variableEdits(text, report)));
}

/** The `var( … )` around a name, when the name is its first argument. */
function callAround(text, index, end) {
  const open = text.slice(0, index).match(/var\(\s*$/);
  if (!open) return null;
  let depth = 1;
  for (let i = end; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')' && --depth === 0) return { start: index - open[0].length, end: i + 1 };
  }
  return null;
}

/** Replaces from the back, and leaves out an edit inside a range that is replaced as a whole. */
function apply(text, edits) {
  const outer = edits.filter(([s, e]) => !edits.some(([s2, e2]) => (s2 < s && e2 >= e) || (s2 <= s && e2 > e)));
  let out = text;
  for (const [start, end, value] of outer.sort((a, b) => b[0] - a[0])) out = out.slice(0, start) + value + out.slice(end);
  return out;
}

/** `var(--lc-mark, var(--lc-mark))`: two old names were one value. */
function collapse(text) {
  let out = text;
  for (let before; before !== out; ) {
    before = out;
    out = out.replace(/var\(\s*(--lc-[\w-]+)\s*,\s*var\(\s*\1\s*\)\s*\)/g, 'var($1)');
  }
  return out;
}

module.exports = { variableEdits, renameVariables, collapse, kindOf, propertyAt, applyEdits: apply, lineOf };
