import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { compile } from 'sass';
import { resolve } from 'path';
import { SelectComponent } from './select/select.component';
import { TextareaComponent } from './textarea/textarea.component';
import { DatepickerComponent } from './datepicker/datepicker.component';
import { Foundation } from '../testing/foundation-tokens';

/**
 * Every state of a filled and of an outline field has a visible boundary: the
 * border that wins on the real field element of lc-select, lc-textarea and
 * lc-datepicker is a role colour, and reaches 3:1 against the page in both
 * themes (WCAG 1.4.11). Disabled fields are exempt from the contrast rule and
 * only need a drawn border. The cascade (specificity, then source order) is
 * resolved over the compiled component SCSS, because jsdom's getComputedStyle
 * ignores specificity; `:hover` and `:focus` are emulated by classes.
 */
type Field = 'select' | 'textarea' | 'datepicker';
type State = 'rest' | 'hover' | 'focus' | 'focus+hover' | 'error' | 'error+hover' | 'error+focus' | 'disabled' | 'disabled+hover' | 'readonly' | 'readonly+hover';
const STATES: State[] = ['rest', 'hover', 'focus', 'focus+hover', 'error', 'error+hover', 'error+focus', 'disabled', 'disabled+hover', 'readonly', 'readonly+hover'];
type Look = [border: string, background: string, outline: string];
type Variant = 'outline' | 'filled';

const FIELDS: Record<Field, { component: Type<unknown>; scss: string; element: string; readonly: boolean }> = {
  select: { component: SelectComponent, scss: 'select/select.component.scss', element: '.lc-select', readonly: false },
  textarea: { component: TextareaComponent, scss: 'textarea/textarea.component.scss', element: 'textarea.lc-textarea', readonly: true },
  datepicker: { component: DatepickerComponent, scss: 'datepicker/datepicker.component.scss', element: 'input.lc-datepicker', readonly: true },
};

const atRules = /@[\w-]+[^{;]*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g;
const rulesOf = (text: string) =>
  [...text.replace(atRules, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selectors: m[1].split(/,(?![^(]*\))/).map((s) => s.trim()),
    decls: [...m[2].matchAll(/([\w-]+):\s*([^;]+);/g)].map((d) => [d[1], d[2].replace(/\s+/g, ' ').trim()] as const),
  }));

/** The value a declaration gives the longhand, if it sets it (`border: 1px solid x` → x). */
const longhands: Record<string, (property: string, value: string) => string | undefined> = {
  border: (p, v) => (p === 'border-color' ? v : p === 'border' ? (v === 'none' ? 'none' : v.split(' ').slice(2).join(' ')) : undefined),
  background: (p, v) => (p === 'background-color' || p === 'background' ? v : undefined),
  outline: (p, v) => (p === 'outline-color' ? v : p === 'outline' ? (/^(none|0)\b/.test(v) ? 'none' : v.split(' ').slice(2).join(' ')) : undefined),
};

const specificity = (selector: string): number => {
  const s = selector.replace(/:not\(/g, '(');
  const ids = (s.match(/#[\w-]+/g) ?? []).length;
  const classes = (s.match(/\.[\w-]+|\[[^\]]*\]|:[\w-]+/g) ?? []).length;
  const types = (s.match(/(^|[(])[a-z][\w-]*/gi) ?? []).length;
  return ids * 10000 + classes * 100 + types;
};

/** The winning value of one longhand on `el` (`-` when no rule sets it). */
function cascade(css: string, el: Element, longhand: keyof typeof longhands): string {
  let best: { weight: number; order: number; value: string } | undefined;
  rulesOf(css).forEach((rule, order) => {
    let value: string | undefined;
    for (const [p, v] of rule.decls) value = longhands[longhand](p, v) ?? value;
    if (value === undefined) return;
    for (const selector of rule.selectors) {
      // Only compound selectors on the field itself (no pseudo-elements, no combinators).
      if (selector.includes('::') || /[\s>+~](?![^(]*\))/.test(selector) || selector.startsWith(':')) continue;
      const emulated = selector.replace(/:hover\b/g, '.zz-hover').replace(/:focus(-visible)?(?![\w-])/g, '.zz-focus');
      let hit = false;
      try {
        hit = el.matches(emulated);
      } catch {
        hit = false;
      }
      if (!hit) continue;
      const weight = specificity(emulated);
      if (!best || weight > best.weight || (weight === best.weight && order >= best.order)) best = { weight, order, value };
    }
  });
  return best?.value ?? '-';
}

function look(field: Field, variant: Variant, state: State, css = compiled(field)): Look {
  const { component, element } = FIELDS[field];
  const fixture = TestBed.createComponent(component);
  fixture.componentRef.setInput('variant', variant);
  fixture.componentRef.setInput('error', state.startsWith('error') ? 'Required' : undefined);
  fixture.componentRef.setInput('disabled', state.startsWith('disabled'));
  if (FIELDS[field].readonly) fixture.componentRef.setInput('readonly', state.startsWith('readonly'));
  fixture.detectChanges();
  const el = (fixture.nativeElement as HTMLElement).querySelector(element) as HTMLElement;
  expect([field, element, el !== null]).toEqual([field, element, true]);
  if (state.includes('hover')) el.classList.add('zz-hover');
  if (state.includes('focus')) el.classList.add('zz-focus');
  const result: Look = [cascade(css, el, 'border'), cascade(css, el, 'background'), cascade(css, el, 'outline')];
  fixture.destroy();
  return result;
}

const sheets = new Map<Field, string>();
function compiled(field: Field): string {
  if (!sheets.has(field)) sheets.set(field, compile(resolve(__dirname, FIELDS[field].scss)).css);
  return sheets.get(field) as string;
}

/** The role the border of an active state takes: error, then focus, then hover (not on read-only), then rest. */
function borderRole(field: Field, state: State): string {
  if (state.startsWith('error')) return 'var(--lc-tone-danger)';
  if (state.includes('focus')) return 'var(--lc-mark)';
  if (state.includes('hover') && !(FIELDS[field].readonly && state.startsWith('readonly'))) return 'var(--lc-ink-2)';
  return 'var(--lc-field-line)';
}

const THEMES = ['light', 'dark'] as const;
const PAGE = 'var(--lc-surface)';
const ACTIVE = STATES.filter((state) => !state.startsWith('disabled'));

describe('Field boundary of filled and outline fields', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SelectComponent, TextareaComponent, DatepickerComponent] }).compileComponents();
  });

  describe.each(Object.keys(FIELDS) as Field[])('lc-%s', (field) => {
    describe.each(['filled', 'outline'] as Variant[])('%s', (variant) => {
      it.each(ACTIVE)('%s: the border takes its role and reaches 3:1 against the page in both themes', (state) => {
        const [border] = look(field, variant, state);
        expect([state, border]).toEqual([state, borderRole(field, state)]);
        for (const theme of THEMES) {
          const ratio = new Foundation({ theme }).contrast(border, PAGE);
          expect([theme, ratio >= 3]).toEqual([theme, true]);
        }
      });

      it.each(STATES.filter((state) => state.startsWith('disabled')))('%s: a drawn border, never transparent', (state) => {
        const [border] = look(field, variant, state);
        expect([state, border]).not.toEqual([state, 'transparent']);
        expect([state, border]).not.toEqual([state, 'none']);
      });
    });
  });

  it('keeps the filled error border on top: the datepicker error rule comes after the filled focus rule', () => {
    const selectors = rulesOf(compiled('datepicker')).flatMap((r) => r.selectors);
    const error = selectors.indexOf('.lc-datepicker.lc-datepicker--filled.lc-datepicker--error');
    expect(error).toBeGreaterThan(selectors.indexOf('.lc-datepicker.lc-datepicker--filled:focus'));
    expect(error).toBeGreaterThan(selectors.indexOf('.lc-datepicker.lc-datepicker--filled'));
  });
});
