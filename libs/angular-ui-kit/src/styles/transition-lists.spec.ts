import { readdirSync, statSync } from 'fs';
import { join, relative, resolve } from 'path';
import { compile } from 'sass';

/**
 * 3.59 (request 082 O-1, owner 2026-12-08): no kit rule transitions `all`.
 * With `all`, CSS that arrives late (a dev server's component styles) or a
 * size switch animated radius, border widths, margins, paddings and font size.
 * Every rule lists its properties instead, as `.btn` has since 3.11.2
 * (`button.styles.spec.ts`), and keeps its duration and timing. Three lists
 * (design §1 O-1): P (paint) for fields, small buttons, chips, days, options
 * and step dots; M (mark) for the check mark and the radio dot, which scale
 * and fade in; O (overlay) for panels that fade and slide in.
 */
const lib = resolve(__dirname, '../lib');

const P = 'color, background-color, border-color, box-shadow';
const M = 'color, background-color, opacity, transform';
const O = 'opacity, transform';
const BASE = 'var(--animation-duration-base)';
const FAST = 'var(--animation-duration-fast)';
const EASE = 'var(--animation-timing-ease)';

/** Every stylesheet of the components (no partials). */
function stylesheets(dir = lib): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return stylesheets(p);
    return f.endsWith('.scss') && !f.startsWith('_') ? [p] : [];
  });
}

const compiled = new Map<string, string>();
function css(file: string): string {
  if (!compiled.has(file)) compiled.set(file, '\n' + compile(join(lib, file)).css);
  return compiled.get(file) as string;
}

/** The transition declarations of the first rule `selector` at or after `from`, in order. */
function transitions(file: string, selector: string, from = 0): string[] {
  const text = css(file);
  const re = new RegExp(`\\n\\s*${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{([^{}]*)\\}`, 'g');
  re.lastIndex = from;
  const m = re.exec(text);
  expect([file, selector, m !== null]).toEqual([file, selector, true]);
  return [...(m as RegExpExecArray)[1].matchAll(/(transition[\w-]*):\s*([^;]+);/g)].map((d) => `${d[1]}: ${d[2]}`);
}

/** [file, selector, list, duration, timing (null: none, = ease)] — design §1 O-1. */
const RULES: [string, string, string, string, string | null][] = [
  ['input/input.component.scss', '.input-container', P, BASE, EASE],
  ['textarea/textarea.component.scss', '.lc-textarea', P, BASE, EASE],
  ['password-input/password-input.component.scss', '.lc-input', P, '0.2s', 'ease'],
  ['verification-code-input/verification-code-input.component.scss', '.lc-digit-input', P, '0.2s', 'ease'],
  ['select/select.component.scss', '.lc-select', P, BASE, EASE],
  ['select/select.component.scss', '.lc-select__clear', P, FAST, EASE],
  ['select/select.component.scss', '.lc-select__dropdown', O, BASE, EASE],
  ['select/select.component.scss', '.lc-select__search-input', P, FAST, EASE],
  ['select/select.component.scss', '.lc-select__option', P, FAST, EASE],
  ['datepicker/datepicker.component.scss', '.lc-datepicker', P, BASE, EASE],
  ['datepicker/datepicker.component.scss', '.lc-datepicker-clear', P, FAST, EASE],
  ['datepicker/datepicker.component.scss', '.lc-datepicker-calendar', O, BASE, EASE],
  ['datepicker/datepicker.component.scss', '.lc-datepicker-nav-button', P, FAST, EASE],
  ['datepicker/datepicker.component.scss', '.lc-datepicker-today-button', P, FAST, EASE],
  ['datepicker/datepicker.component.scss', '.lc-datepicker-day', P, FAST, EASE],
  ['date-range-picker/date-range-picker.component.scss', '.lc-drp__day', P, '0.1s', null],
  ['checkbox/checkbox.component.scss', '.checkbox-box', P, '150ms', 'ease-in-out'],
  ['checkbox/checkbox.component.scss', '.checkbox-icon', M, '150ms', 'ease-in-out'],
  ['radio/radio.component.scss', '.radio-circle', P, '150ms', 'ease-in-out'],
  ['radio/radio.component.scss', '.radio-dot', M, '150ms', 'ease-in-out'],
  ['gallery/gallery.component.scss', '.gallery__filter-btn', P, '0.15s', 'ease'],
  ['stepper/stepper.component.scss', '.lc-stepper__indicator', P, '0.2s', 'ease'],
  ['notification-center/notification-center.component.scss', '.lc-nc__filter', P, '0.15s', null],
];

/** The four `prefers-reduced-motion: no-preference` overrides: duration only, the list stays. */
const MOTION_OVERRIDES: [string, string][] = [
  ['checkbox/checkbox.component.scss', '.checkbox-box'],
  ['checkbox/checkbox.component.scss', '.checkbox-icon'],
  ['radio/radio.component.scss', '.radio-circle'],
  ['radio/radio.component.scss', '.radio-dot'],
];

describe('transition lists (3.59, request 082 O-1)', () => {
  it('no component stylesheet transitions `all` or resets the list with the shorthand to `all`', () => {
    const offenders = stylesheets()
      .filter((f) => /transition(-property)?:\s*all\b/.test(css(relative(lib, f))))
      .map((f) => relative(lib, f));
    expect(offenders).toEqual([]);
  });

  it('covers the 27 rules of design §1 O-1 (23 lists + 4 duration overrides)', () => {
    expect(RULES.length + MOTION_OVERRIDES.length).toBe(27);
  });

  it.each(RULES.map((r) => [r]))('%s', ([file, selector, list, duration, timing]) => {
    const expected = [`transition-property: ${list}`, `transition-duration: ${duration}`];
    if (timing) expected.push(`transition-timing-function: ${timing}`);
    expect(transitions(file, selector)).toEqual(expected);
  });

  it.each(MOTION_OVERRIDES.map((r) => [r]))('%s: no-preference override sets the duration only', ([file, selector]) => {
    const media = css(file).indexOf('\n@media (prefers-reduced-motion: no-preference) {');
    expect(media).toBeGreaterThan(-1);
    expect(transitions(file, selector, media)).toEqual(['transition-duration: 10ms']);
  });
});
