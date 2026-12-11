import { TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { resolve } from 'path';
import { compile } from 'sass';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { TextareaComponent } from '@lifecorner/angular-ui-kit/textarea';
import { SelectComponent } from '@lifecorner/angular-ui-kit/select';
import { CheckboxComponent, CheckboxGroupComponent } from '@lifecorner/angular-ui-kit/checkbox';
import { RadioComponent, RadioGroupComponent } from '@lifecorner/angular-ui-kit/radio';
import { HeroComponent } from './hero.component';
import { contrast, over, tokenColor, Rgba } from '../../testing/theme-tokens';

/**
 * 3.59 (request 082 O2, review O-2, design §3 O2, §5): page-ink content on an
 * lc-hero band takes the band's ink. Outline, ghost and link buttons and the
 * texts of lc-input measured 1.00–2.85:1 on the bands before. jsdom applies no
 * stylesheets, so the rules are read from the compiled hero CSS and
 * `_theme-light.scss`, their reach is checked with `Element.matches()`, and the
 * contrast grid is computed with the WCAG 2.2 formula on 8-bit values, floored
 * to 2 decimals, from the band stops parsed out of the hero CSS. The bands and
 * the ink are fixed colours, so the values hold in both themes. The look is
 * proven by the story `layout-hero--text-on-the-band`.
 *
 * O2a (r2, owner 2026-12-08 17:05): the other fields too (lc-textarea,
 * lc-select, lc-checkbox, lc-radio and the two groups; rules 8–12; story
 * `layout-hero--fields-on-the-band`). Before: 1.00–1.08:1 on the dark bands.
 */
const hero = '\n' + compile(resolve(__dirname, 'hero.component.scss')).css;
const light = '\n' + compile(resolve(__dirname, '../../styles/_theme-light.scss')).css;

const SURFACES = '[hero-media], [hero-surface], lc-card, lc-next-step-card';
const N = `:not(:is(${SURFACES}) *)`;
const B = ':host ::ng-deep ';
const OUTLINE = `${B}.btn.btn-outline:not([aria-pressed=true])${N}`;
const OUTLINE_HOVER = `${OUTLINE}:hover:not(:disabled, .btn-loading)`;
const GHOST = `${B}.btn.btn-ghost:not([aria-pressed=true])${N}`;
const LINK = `${B}.btn.btn-link${N}`;
const PRESSED = `${B}.btn:is(.btn-outline, .btn-ghost)[aria-pressed=true]${N}`;
/** Rules 6 and 8 (O2a joins rule 6's list): every field text on the band. */
const TEXT_CLASSES = [
  '.input-label', '.input-helper', '.input-error', '.char-count',
  '.lc-textarea-label', '.lc-textarea-helper-text', '.lc-textarea-error-message', '.lc-textarea-character-count',
  '.lc-select__label', '.lc-select__helper', '.lc-select__error',
  '.checkbox-label', '.checkbox-help-text', '.checkbox-error-message',
  '.radio-label', '.radio-help-text', '.radio-error-message',
  '.lc-checkbox-group__legend', '.lc-checkbox-group__help', '.lc-checkbox-group__error',
  '.lc-radio-group__legend', '.lc-radio-group__help', '.lc-radio-group__error',
  // 3.60 (request 083, 082-n1, design D-1): the texts of lc-switch, lc-datepicker,
  // lc-combobox and lc-number-input join the list (lc-search-input shows none).
  '.lc-switch-label', '.lc-switch-help',
  '.lc-datepicker__label', '.lc-datepicker__helper', '.lc-datepicker__error',
  '.lc-combobox__label', '.lc-combobox__helper', '.lc-combobox__error',
  '.number-input__label', '.number-input__helper', '.number-input__error',
];
const TEXTS = `${B}:is(${TEXT_CLASSES.join(', ')})${N}`;
const REQUIRED = `${B}lc-input .input-label${N} .required-indicator`;
/** Rule 9: the other fields' `*`; the checkbox / radio one is an ::after. */
// 3.60 (request 083, D-1): + `.lc-combobox__required`.
const REQUIRED_O2A = `${B}:is(.lc-textarea-required-indicator, .lc-select__required, .lc-checkbox-group__required, .lc-radio-group__required, .lc-combobox__required)${N}`;
const REQUIRED_AFTER = `${B}:is(.checkbox-label.checkbox-required .checkbox-label-text, .radio-label.radio-required .radio-label-text)${N}`;
/** Rule 10: checked box / radio border. */
const CHECKED = `${B}:is(lc-checkbox .checkbox-label:is(.checkbox-checked, .checkbox-indeterminate) .checkbox-box, lc-radio .radio-label.radio-checked .radio-circle)${N}`;
/** Rule 11: the box / radio focus ring. */
const BOX_RING = `${B}:is(.checkbox-label .checkbox-input, .radio-label .radio-input)${N}:is(:focus, :focus-visible) + :is(.checkbox-box, .radio-circle)`;
/**
 * Rules 7 and 12: the fields take the light palette. O2a widened `lc-hero lc-input` to the five fields;
 * 3.60 (request 083, 082-n1, design D-1) to the other five field hosts.
 */
const FIELD = `lc-hero :is(lc-input, lc-textarea, lc-select, lc-checkbox, lc-radio, lc-switch, lc-datepicker, lc-combobox, lc-number-input, lc-search-input)${N}`;
/** Rule 13 (3.60, D-2): the switch's focus ring and its enabled track's inset ring take the ink. */
const SWITCH_RING = `${B}.lc-switch${N}:focus-visible`;
const SWITCH_TRACK = `${B}.lc-switch:not(.lc-switch--disabled)${N} .lc-switch-track`;

/**
 * Specificity [ids, classes, types] of a compiled selector, with Angular's emulation added: `:host`
 * becomes one `[_nghost]` attribute; each compound of a component's own rule gets one `[_ngcontent]`
 * (pass `ngContent`). `:is()` / `:not()` count their most specific argument. Enough for these rules.
 */
type Spec = [number, number, number];
const cmpSpec = (a: Spec, b: Spec) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
function specificity(selector: string, ngContent = 0): Spec {
  let sel = selector.replace(/:host ::ng-deep /, '[_nghost] ');
  // Innermost :is()/:not() first; each becomes a token carrying its weight.
  const inner = /:(?:is|not)\(([^()]*)\)/;
  for (let m = inner.exec(sel); m; m = inner.exec(sel)) {
    const best = m[1].split(',').map((arg) => specificity(arg.trim())).sort(cmpSpec).pop() as Spec;
    sel = sel.slice(0, m.index) + `§${best.join('_')}§` + sel.slice(m.index + m[0].length);
  }
  const out: Spec = [0, ngContent, 0];
  for (const t of sel.matchAll(/§(\d+)_(\d+)_(\d+)§/g)) [1, 2, 3].forEach((g, i) => (out[i] += +t[g]));
  sel = sel.replace(/§[\d_]+§/g, ' ');
  out[0] += (sel.match(/#[\w-]+/g) ?? []).length;
  out[1] += (sel.match(/\.[\w-]+|\[[^\]]+\]|(?<!:):(?!:)[\w-]+/g) ?? []).length;
  out[2] += (sel.match(/(?:^|[\s>+~])[a-z][\w-]*/g) ?? []).length + (sel.match(/::[\w-]+/g) ?? []).length;
  return out;
}
const weight = (s: [number, number, number]) => s[0] * 10000 + s[1] * 100 + s[2];

/** The declarations of the first rule whose selector is exactly `selector`, whitespace collapsed. */
function rule(selector: string, text = hero): string {
  const at = text.indexOf(`\n${selector} {`);
  expect([selector.slice(0, 70), at > -1]).toEqual([selector.slice(0, 70), true]);
  const open = text.indexOf('{', at + selector.length);
  return text.slice(open + 1, text.indexOf('}', open)).replace(/\s+/g, ' ').trim();
}

const hex = (h: string): Rgba => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(1) as Rgba;
const rgba = (r: number, g: number, b: number, a: number): Rgba => [r, g, b, a];
const lerp = (a: Rgba, b: Rgba, t: number): Rgba => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)).concat(1) as Rgba;

/** The nine 135° bands (default or light), read from the compiled hero CSS: 101 steps each. */
function stops(isLight: boolean): Rgba[] {
  const prefix = isLight ? '\\.hero--light\\.hero--' : '\\.hero--';
  const re = new RegExp(`\\n${prefix}([\\w-]+) \\{\\s*background: linear-gradient\\(135deg, (#[0-9a-f]{6}) 0%, (#[0-9a-f]{6}) 100%\\)`, 'gi');
  const bands = [...hero.matchAll(re)];
  expect(bands).toHaveLength(9);
  return bands.flatMap((m) => Array.from({ length: 101 }, (_, k) => lerp(hex(m[2]), hex(m[3]), k / 100)));
}
const DARK = stops(false);
const PASTEL = stops(true);
/** The aurora's lightest point: no point is lighter than primary-600 channel by channel (3.55, design D-1). */
const AURORA_LIGHTEST = hex('#1a6a79');

/** Minimum contrast of `fg` (over `ground` on the band, if given) against every stop. */
const worst = (fg: Rgba, grounds: Rgba[], ground?: Rgba) =>
  Math.min(...grounds.map((s) => (ground ? contrast(over(fg, over(ground, s)), over(ground, s)) : contrast(over(fg, s), s))));

const WHITE = hex('#ffffff');
const INK_800 = hex('#1f2937');
const INK_900 = hex('#111827');
const DARK_GLASS = rgba(17, 24, 39, 0.24);
const LIGHT_GLASS = rgba(255, 255, 255, 0.5);

describe('lc-hero: page-ink content on the band (3.59, request 082 O2)', () => {
  describe('the rules (design §3 O2)', () => {
    it('the band ink and glass the rules read: white / dark glass / #111827, neutral-800 / white glass / white on `light`', () => {
      expect(hero).toMatch(/\n\.hero \{[^}]*--_lc-hero-ink: #fff;\s*--_lc-hero-glass: rgba\(17, 24, 39, 0\.24\);\s*--_lc-hero-ring-gap: #111827;/);
      expect(hero).toMatch(/\n\.hero--light \{[^}]*--_lc-hero-ink: #1f2937;\s*--_lc-hero-glass: rgba\(255, 255, 255, 0\.5\);\s*--_lc-hero-ring-gap: #fff;/);
    });

    it('1, 2: outline at rest on the glass with ink border and text; on hover the inverted pill', () => {
      expect(rule(OUTLINE)).toBe(
        'background-color: var(--lc-button-outline-bg, var(--_lc-hero-glass)); border-color: var(--_lc-hero-ink); color: var(--_lc-hero-ink);',
      );
      expect(rule(OUTLINE_HOVER)).toBe(
        'background-color: var(--_lc-hero-ink); border-color: var(--_lc-hero-ink); color: var(--_lc-hero-ring-gap);',
      );
    });

    it('3, 4: ghost and link through the tokens the button reads, so --lc-button-ghost-* / -link-* still win', () => {
      expect(rule(GHOST)).toBe(
        '--color-text-secondary: var(--_lc-hero-ink); --color-text-primary: var(--_lc-hero-ink); --color-surface-hover: var(--_lc-hero-glass); --color-surface-selected: var(--_lc-hero-glass);',
      );
      expect(rule(LINK)).toBe('--color-primary-600: var(--_lc-hero-ink); --color-primary-700: var(--_lc-hero-ink); --color-primary-800: var(--_lc-hero-ink);');
    });

    it('5: pressed outline / ghost take the light pressed look (literal values)', () => {
      expect(rule(PRESSED)).toBe('--color-surface-selected: #e0f1f4; --color-primary-200: #c1e3e9; --color-primary-600: #1a6a79; --color-primary-700: #144f5b;');
    });

    it("6: lc-input's label, helper, error and counter take the ink; the required `*` follows the label", () => {
      expect(rule(TEXTS)).toBe('color: var(--_lc-hero-ink);');
      expect(rule(REQUIRED)).toBe('color: inherit;');
    });

    // O2a (r2, design §3 O2a rule 12): the pin moved from `lc-hero lc-input` to the widened selector,
    // because the other fields take the same light palette; the declarations it checks are unchanged.
    it('7, 12: lc-input, lc-textarea, lc-select, lc-checkbox and lc-radio on the band take the light palette, in its own block of _theme-light.scss', () => {
      const block = rule(FIELD, light);
      expect(block).toContain('--color-surface-2: #f9fafb;');
      expect(block).toContain('--color-field-border: #6b7280;');
      expect(block).toContain('--color-primary-500: #208497;');
      // Its own block: the pinned list of 3.37/3.40 stays as it was.
      expect(light).toContain('\nlc-hero lc-chip {');
    });

    // 3.60 (request 083, D-1): 23 → 34 classes, the four other fields' texts.
    it('8: the texts of every field and group take the ink (one list with rule 6)', () => {
      expect(TEXT_CLASSES).toHaveLength(34);
      expect(rule(TEXTS)).toBe('color: var(--_lc-hero-ink);');
    });

    it('9: the other fields\' `*` follows its text, also the checkbox / radio ::after', () => {
      expect(rule(REQUIRED_O2A)).toBe('color: inherit;');
      expect(rule(`${REQUIRED_AFTER}::after`)).toBe('color: inherit;');
    });

    it('10, 11: a checked box / radio has an ink border; the box / radio focus ring is the ink, Highlight in forced colours', () => {
      expect(rule(CHECKED)).toBe('border-color: var(--_lc-hero-ink);');
      expect(rule(BOX_RING)).toBe('outline-color: var(--_lc-hero-ink);');
      const fc = hero.slice(hero.lastIndexOf('@media (forced-colors: active)'));
      expect(fc).toContain(`  ${BOX_RING} {\n    outline-color: Highlight;`);
    });

    it('8–11 each weigh more than the component rule they override (design §3 O2a)', () => {
      const pairs: [string, string, string, number][] = [
        // [name, hero rule, component rule, its [_ngcontent] count]
        ['8 text', TEXTS, '.lc-textarea-character-count--over-limit', 1],
        ['8 text', TEXTS, '.checkbox-label', 1],
        ['8 text', TEXTS, '.lc-select__label', 1],
        ['9 *', REQUIRED_O2A, '.lc-textarea-required-indicator', 1],
        ['9 * after', `${REQUIRED_AFTER}::after`, '.checkbox-required .checkbox-label-text::after', 2],
        ['10 checked', CHECKED, '.checkbox-checked .checkbox-box', 2],
        // The error rule ties at (0,5,0) and its sheet can come after the hero's: the element name wins.
        ['10 checked + error', CHECKED, '.checkbox-label.checkbox-error .checkbox-box', 2],
        ['10 radio + error', CHECKED, '.radio-label.radio-error .radio-circle', 2],
        ['11 ring', BOX_RING, '.checkbox-input:focus-visible + .checkbox-box', 2],
        ['11 ring', BOX_RING, '.radio-input:focus + .radio-circle', 2],
      ];
      for (const [name, ours, theirs, ng] of pairs) {
        expect([name, theirs, weight(specificity(ours)) > weight(specificity(theirs, ng))]).toEqual([name, theirs, true]);
      }
      // Disabled + checked keeps its dimmed look: exempt (design §3 O2a rule 10).
      expect(weight(specificity(CHECKED)) < weight(specificity('.checkbox-label.checkbox-disabled.checkbox-checked .checkbox-box', 2))).toBe(true);
      expect(specificity(CHECKED)).toEqual([0, 5, 1]);
      expect(specificity(BOX_RING)).toEqual([0, 6, 0]);
    });

    it('every rule leaves the surfaces out (the N exclusion of the rings)', () => {
      for (const s of [OUTLINE, OUTLINE_HOVER, GHOST, LINK, PRESSED, TEXTS, REQUIRED, REQUIRED_O2A, REQUIRED_AFTER, CHECKED, BOX_RING, FIELD, SWITCH_RING, SWITCH_TRACK]) expect(s).toContain(N);
    });
  });

  describe('reach: which elements take the band ink', () => {
    @Component({
      standalone: true,
      imports: [HeroComponent, ButtonComponent, CardComponent, InputComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <lc-button variant="outline" data-k="outside">Außen</lc-button>
        <lc-hero title="Band" color="aurora">
          <lc-button variant="outline" data-k="body-outline">A</lc-button>
          <lc-button variant="ghost" data-k="body-ghost">B</lc-button>
          <lc-button variant="link" data-k="body-link">C</lc-button>
          <lc-button variant="outline" [ariaPressed]="true" data-k="body-pressed">D</lc-button>
          <lc-input label="E-Mail-Adresse" [required]="true" data-k="body-input" />
          <div hero-surface><lc-button variant="ghost" data-k="surface-ghost">E</lc-button></div>
          <div hero-footer>
            <lc-card><lc-button variant="outline" data-k="card-outline">F</lc-button><lc-input label="Name" data-k="card-input" /></lc-card>
          </div>
        </lc-hero>
      `,
    })
    class HostComponent {}

    const host = (s: string) => s.replace(/:host ::ng-deep /g, 'lc-hero ');
    let root: HTMLElement;
    const btn = (k: string) => root.querySelector(`[data-k="${k}"] .btn, .btn[data-k="${k}"]`) as HTMLElement;
    const input = (k: string) => root.querySelector(`lc-input[data-k="${k}"]`) as HTMLElement;

    beforeEach(() => {
      TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideHttpClient(withXhr())] });
      const fixture = TestBed.createComponent(HostComponent);
      fixture.detectChanges();
      root = fixture.nativeElement;
    });

    it('buttons on the band match their rule; outside the hero and inside a surface or a card nothing matches', () => {
      expect(btn('body-outline').matches(host(OUTLINE))).toBe(true);
      expect(btn('body-ghost').matches(host(GHOST))).toBe(true);
      expect(btn('body-link').matches(host(LINK))).toBe(true);
      expect(btn('body-pressed').matches(host(PRESSED))).toBe(true);
      expect(btn('body-pressed').matches(host(OUTLINE))).toBe(false);
      for (const k of ['outside', 'card-outline']) expect([k, btn(k).matches(host(OUTLINE))]).toEqual([k, false]);
      expect(btn('surface-ghost').matches(host(GHOST))).toBe(false);
    });

    it('the input on the band matches rules 6 and 7, the one in the card neither', () => {
      const label = input('body-input').querySelector('.input-label') as HTMLElement;
      expect(label.matches(host(TEXTS))).toBe(true);
      expect((label.querySelector('.required-indicator') as HTMLElement).matches(host(REQUIRED))).toBe(true);
      expect(input('body-input').matches(FIELD)).toBe(true);
      expect((input('card-input').querySelector('.input-label') as HTMLElement).matches(host(TEXTS))).toBe(false);
      expect(input('card-input').matches(FIELD)).toBe(false);
    });
  });

  describe('reach of O2a: the other fields on the band, not in a card', () => {
    @Component({
      standalone: true,
      imports: [HeroComponent, CardComponent, TextareaComponent, SelectComponent, CheckboxComponent, CheckboxGroupComponent, RadioComponent, RadioGroupComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <lc-hero title="Band" color="aurora">
          <lc-textarea label="Nachricht" [required]="true" helperText="Höchstens 200 Zeichen." [maxLength]="200" [showCharacterCount]="true" data-k="ta" />
          <lc-select label="Thema" [required]="true" helperText="Hilfe" [options]="[{ value: 'a', label: 'A' }]" data-k="sel" />
          <lc-checkbox-group legend="Was interessiert dich?" helpText="Mehrere" [required]="true" [value]="['a']" data-k="cg">
            <lc-checkbox value="a" label="Finanzen" data-k="cb-on" />
            <lc-checkbox value="b" label="Verträge" />
          </lc-checkbox-group>
          <lc-radio-group legend="Wie?" [required]="true" [value]="'e'" data-k="rg">
            <lc-radio value="e" label="E-Mail" data-k="rb-on" />
          </lc-radio-group>
          <lc-checkbox label="Zustimmen" [required]="true" [error]="true" errorMessage="Bitte zustimmen." data-k="cb-err" />
          <div hero-footer><lc-card><lc-checkbox label="Newsletter" [checked]="true" data-k="cb-card" /></lc-card></div>
        </lc-hero>
      `,
    })
    class FieldsHostComponent {}

    // nwsapi (jsdom) can't parse an :is() of complex selectors next to another :is(): the leading
    // :is() of rules 10 and 11 is expanded into a selector list, which matches the same elements.
    const host = (s: string) => {
      const sel = s.replace(/:host ::ng-deep /g, 'lc-hero ');
      const at = sel.indexOf('lc-hero :is(') + 'lc-hero '.length;
      if (!sel.startsWith(':is(', at) || !/^:is\([^)]* [^)]*\)/.test(sel.slice(at))) return sel;
      let depth = 0, end = at + 3;
      const parts: string[] = [];
      let from = at + 4;
      for (; end < sel.length; end++) {
        const c = sel[end];
        if (c === '(') depth++;
        else if (c === ')' && --depth === 0) break;
        else if (c === ',' && depth === 1) {
          parts.push(sel.slice(from, end).trim());
          from = end + 1;
        }
      }
      parts.push(sel.slice(from, end).trim());
      return parts.map((p) => `lc-hero ${p}${sel.slice(end + 1)}`).join(', ');
    };
    let root: HTMLElement;
    const el = (k: string, css: string) => root.querySelector(`[data-k="${k}"] ${css}`) as HTMLElement;

    beforeEach(() => {
      TestBed.configureTestingModule({ imports: [FieldsHostComponent], providers: [provideHttpClient(withXhr())] });
      const fixture = TestBed.createComponent(FieldsHostComponent);
      fixture.detectChanges();
      root = fixture.nativeElement;
    });

    it('texts and `*` of every field and group match rules 8 and 9', () => {
      const texts = [
        el('ta', '.lc-textarea-label'), el('ta', '.lc-textarea-helper-text'), el('ta', '.lc-textarea-character-count'),
        el('sel', '.lc-select__label'), el('sel', '.lc-select__helper'),
        el('cg', '.lc-checkbox-group__legend'), el('cg', '.lc-checkbox-group__help'), el('cb-on', '.checkbox-label'),
        el('rg', '.lc-radio-group__legend'), el('rb-on', '.radio-label'),
        el('cb-err', '.checkbox-label'), el('cb-err', '.checkbox-error-message'),
      ];
      texts.forEach((t, i) => expect([i, !!t && t.matches(host(TEXTS))]).toEqual([i, true]));
      for (const t of [el('ta', '.lc-textarea-required-indicator'), el('sel', '.lc-select__required'), el('cg', '.lc-checkbox-group__required'), el('rg', '.lc-radio-group__required')]) {
        expect(t.matches(host(REQUIRED_O2A))).toBe(true);
      }
      expect(el('cb-err', '.checkbox-label-text').matches(host(REQUIRED_AFTER))).toBe(true);
    });

    it('checked boxes and radios match rule 10, their inputs rule 11 when focused, the fields rule 12', () => {
      expect(el('cb-on', '.checkbox-box').matches(host(CHECKED))).toBe(true);
      expect(el('rb-on', '.radio-circle').matches(host(CHECKED))).toBe(true);
      const input = el('cb-on', '.checkbox-input');
      input.focus();
      // jsdom: `:focus` for `:is(:focus, :focus-visible)`, the checkbox branch of the sibling.
      const ring = host(BOX_RING).split(':is(:focus, :focus-visible) + :is(.checkbox-box, .radio-circle)').join(':focus + .checkbox-box');
      expect(el('cb-on', '.checkbox-box').matches(ring)).toBe(true);
      el('cb-card', '.checkbox-input').focus();
      expect(el('cb-card', '.checkbox-box').matches(ring)).toBe(false);
      for (const k of ['ta', 'sel', 'cb-on', 'rb-on', 'cb-err']) expect([k, (root.querySelector(`[data-k="${k}"]`) as HTMLElement).matches(FIELD)]).toEqual([k, true]);
    });

    it('the checkbox in the card keeps the page palette: no rule matches', () => {
      expect(el('cb-card', '.checkbox-label').matches(host(TEXTS))).toBe(false);
      expect(el('cb-card', '.checkbox-box').matches(host(CHECKED))).toBe(false);
      expect((root.querySelector('[data-k="cb-card"]') as HTMLElement).matches(FIELD)).toBe(false);
    });
  });

  describe('contrast (design §5, floored; the same in both themes)', () => {
    it('ink on the band (ghost, link, labels, outline border): white ≥ 4.58 on the nine dark bands, 6.21 on aurora; neutral-800 ≥ 10.57 on the pastels', () => {
      expect(worst(WHITE, DARK)).toBe(4.58);
      expect(worst(WHITE, [AURORA_LIGHTEST])).toBe(6.21);
      expect(worst(INK_800, PASTEL)).toBe(10.57);
    });

    it('outline text on the glass: ≥ 6.41 on the dark bands, ≥ 12.55 on the pastels', () => {
      expect(worst(WHITE, DARK, DARK_GLASS)).toBe(6.41);
      expect(worst(INK_800, PASTEL, LIGHT_GLASS)).toBe(12.55);
    });

    it('outline hover (the inverted pill): #111827 on white 17.73, white on neutral-800 14.67', () => {
      expect(contrast(INK_900, WHITE)).toBe(17.73);
      expect(contrast(WHITE, INK_800)).toBe(14.67);
    });

    it('pressed (light look): text 7.85 on the tint, 6.71 on its hover; tint ≥ 3.94 on the dark bands, border ≥ 4.47 on the pastels', () => {
      expect(contrast(hex('#144f5b'), hex('#e0f1f4'))).toBe(7.85);
      expect(contrast(hex('#144f5b'), hex('#c1e3e9'))).toBe(6.71);
      expect(worst(hex('#e0f1f4'), DARK)).toBe(3.94);
      expect(worst(hex('#1a6a79'), PASTEL)).toBe(4.47);
    });

    it('field (light palette): fill ≥ 4.38 on the dark bands, border ≥ 3.48 on the pastels and 4.62 on the fill, focus 4.17 on the fill', () => {
      const fill = tokenColor('light', '--color-surface-2');
      const border = tokenColor('light', '--color-field-border');
      const focus = tokenColor('light', '--color-primary-500');
      expect(worst(fill, DARK)).toBe(4.38);
      expect(worst(border, PASTEL)).toBe(3.48);
      expect(contrast(border, fill)).toBe(4.62);
      expect(contrast(focus, fill)).toBe(4.17);
    });

    it('O2a: the white fill of lc-textarea and the boxes ≥ 4.58 on the dark bands; the check on the fill 6.21 on aurora\'s lightest point', () => {
      expect(worst(tokenColor('light', '--color-surface'), DARK)).toBe(4.58);
      expect(contrast(WHITE, AURORA_LIGHTEST)).toBe(6.21);
    });
  });
});
