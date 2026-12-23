import { readdirSync } from 'fs';
import { basename, join, resolve } from 'path';
import { compile } from 'sass';

/**
 * Compiled sheets as a flat list of rules, for specs that check a rule of the kit
 * over many sheets ("every focus ring …") or the values of one selector.
 */
export interface CssRule {
  /** The sheet: the file name without `.component.scss`. */
  readonly sheet: string;
  readonly selectors: readonly string[];
  /** The at-rules around it, outermost first, joined by a space; empty at the top level. */
  readonly at: string;
  readonly body: Readonly<Record<string, string>>;
}

const LIB = resolve(__dirname, '../lib');
const cache = new Map<string, readonly CssRule[]>();

/** Every sheet a component loads, relative to `src/lib` (partials come through the sheet that uses them). */
export const componentSheets: readonly string[] = (readdirSync(LIB, { recursive: true }) as string[])
  .filter((file) => file.endsWith('.scss') && !basename(file).startsWith('_'))
  .sort();

/** Splits at commas outside brackets. */
export const splitSelectors = (selector: string): string[] => selector.split(/,(?![^(]*\))/).map((part) => part.trim().replace(/\s+/g, ' '));

function declarations(body: string): Record<string, string> {
  return Object.fromEntries([...body.matchAll(/([\w-]+)\s*:\s*([^;]+);/g)].map((match) => [match[1], match[2].replace(/\s+/g, ' ').trim()]));
}

function parse(css: string, sheet: string): CssRule[] {
  const rules: CssRule[] = [];
  const open: { selector: string; body: string }[] = [];
  let text = '';
  for (const char of css.replace(/\/\*[\s\S]*?\*\//g, '')) {
    if (char === '{') {
      open.push({ selector: text.trim(), body: '' });
      text = '';
    } else if (char === '}') {
      const block = open.pop();
      if (block && !block.selector.startsWith('@')) {
        const at = open.map((outer) => outer.selector).filter((selector) => selector.startsWith('@'));
        rules.push({ sheet, selectors: splitSelectors(block.selector), at: at.join(' '), body: declarations(`${block.body}${text};`) });
      }
      text = '';
    } else {
      text += char;
      if (char === ';') {
        const block = open[open.length - 1];
        if (block) block.body += text;
        text = '';
      }
    }
  }
  return rules;
}

/** The rules of a sheet: `button/button.component.scss` below `src/lib`, or `styles/index.scss`. */
export function rulesOf(file: string): readonly CssRule[] {
  let rules = cache.get(file);
  if (!rules) {
    const path = file.startsWith('styles/') ? join(LIB, '..', file) : join(LIB, file);
    rules = parse(compile(path).css, basename(file).replace(/^_|(?:\.component)?\.scss$/g, ''));
    cache.set(file, rules);
  }
  return rules;
}

/** The declarations of every rule with exactly this selector, merged in source order; `at` picks the at-rules around it. */
export function valuesOf(file: string, selector: string, at: RegExp | '' = ''): Record<string, string> {
  const found = rulesOf(file).filter((rule) => rule.selectors.includes(selector) && (at === '' ? rule.at === '' : at.test(rule.at)));
  return Object.assign({}, ...found.map((rule) => rule.body));
}
