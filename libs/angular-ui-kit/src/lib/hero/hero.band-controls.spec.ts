import { TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component, viewChildren } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { resolve } from 'path';
import { compile } from 'sass';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { SwitchComponent } from '@lifecorner/angular-ui-kit/switch';
import { DatepickerComponent } from '@lifecorner/angular-ui-kit/datepicker';
import { ComboboxComponent } from '@lifecorner/angular-ui-kit/combobox';
import { NumberInputComponent } from '@lifecorner/angular-ui-kit/number-input';
import { SearchInputComponent } from '@lifecorner/angular-ui-kit/search-input';
import { SelectComponent } from '@lifecorner/angular-ui-kit/select';
import { HeroComponent } from './hero.component';
import { contrast, over, Rgba } from '../../testing/theme-tokens';

/**
 * 3.60 (request 083, 082-n1, AC-1, AC-2, design D-1, D-2, §3 B1 parts): on an
 * lc-hero band the six other controls take the band ink as the 082 fields do.
 * The hosts take the light palette (`_theme-light.scss`, rule 12), their texts
 * the ink (rules 6/8, 9), the switch's ring and track ring the ink (rule 13),
 * and the select, combobox and datepicker panels, which render outside the
 * hero, the light palette through `lc-panel-on-band`. Outside a hero and in a
 * surface nothing matches (AC-2). The story `layout-hero--controls-on-the-band`
 * shows the look.
 */
const hero = '\n' + compile(resolve(__dirname, 'hero.component.scss')).css;
const light = '\n' + compile(resolve(__dirname, '../../styles/_theme-light.scss')).css;
const switchCss = '\n' + compile(resolve(__dirname, '../switch/switch.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] }).css;

const SURFACES = '[hero-media], [hero-surface], lc-card, lc-next-step-card';
const N = `:not(:is(${SURFACES}) *)`;
const B = ':host ::ng-deep ';
const SWITCH_RING = `${B}.lc-switch${N}:focus-visible`;
const SWITCH_TRACK = `${B}.lc-switch:not(.lc-switch--disabled)${N} .lc-switch-track`;
const FIELD = `lc-hero :is(lc-input, lc-textarea, lc-select, lc-checkbox, lc-radio, lc-switch, lc-datepicker, lc-combobox, lc-number-input, lc-search-input)${N}`;
const TEXT_SELECTOR_START = `${B}:is(.input-label,`;

function rule(selector: string, text = hero): string {
  const at = text.indexOf(`\n${selector} {`);
  expect([selector.slice(0, 70), at > -1]).toEqual([selector.slice(0, 70), true]);
  const open = text.indexOf('{', at + selector.length);
  return text.slice(open + 1, text.indexOf('}', open)).replace(/\s+/g, ' ').trim();
}

/** Class-level weight with emulation: `:host` = 1, each compound of a component rule + 1 (ngContent). */
function classWeight(selector: string, ngContent = 0): number {
  let sel = selector.replace(/:host ::ng-deep /, '[_nghost] ');
  const inner = /:(?:is|not)\(([^()]*)\)/;
  let extra = 0;
  for (let m = inner.exec(sel); m; m = inner.exec(sel)) {
    extra += Math.max(...m[1].split(',').map((a) => classWeight(a.trim())));
    sel = sel.slice(0, m.index) + ' ' + sel.slice(m.index + m[0].length);
  }
  return extra + ngContent + (sel.match(/\.[\w-]+|\[[^\]]+\]|(?<!:):(?!:)[\w-]+/g) ?? []).length;
}

describe('lc-hero: the other controls on the band (3.60, request 083)', () => {
  describe('the rules', () => {
    it('12: the five other field hosts join the light-palette block of _theme-light.scss', () => {
      const block = rule(FIELD, light);
      expect(block).toContain('--color-surface-2: #f9fafb;');
      expect(block).toContain('--color-field-border: #6b7280;');
      expect(light).not.toContain('\nlc-hero :is(lc-input, lc-textarea, lc-select, lc-checkbox, lc-radio) {');
    });

    it('panels: `.lc-panel-on-band` gets the light palette in its own block', () => {
      const block = rule('.lc-panel-on-band', light);
      expect(block).toContain('--color-surface: #ffffff;');
      expect(block).toContain('--color-text-primary: #111827;');
      expect(light.match(/lc-panel-on-band/g)).toHaveLength(1);
    });

    it('6/8 and 9: the texts and the combobox `*` are in the ink lists', () => {
      const texts = hero.slice(hero.indexOf(`\n${TEXT_SELECTOR_START}`));
      const list = texts.slice(0, texts.indexOf('{'));
      for (const c of ['.lc-switch-label', '.lc-switch-help', '.lc-datepicker__label', '.lc-datepicker__helper', '.lc-datepicker__error', '.lc-combobox__label', '.lc-combobox__helper', '.lc-combobox__error', '.number-input__label', '.number-input__helper', '.number-input__error']) {
        expect([c, list.includes(`${c},`) || list.includes(`${c})`)]).toEqual([c, true]);
      }
      expect(hero).toContain('.lc-combobox__required)');
    });

    it('13: the switch ring and the enabled track ring take the ink; forced colours: Highlight, no track ring', () => {
      expect(rule(SWITCH_RING)).toBe('outline-color: var(--_lc-hero-ink);');
      expect(rule(SWITCH_TRACK)).toBe('box-shadow: inset 0 0 0 1px var(--_lc-hero-ink);');
      const fc = hero.slice(hero.lastIndexOf('@media (forced-colors: active)'));
      expect(fc).toContain(`  ${SWITCH_RING} {\n    outline-color: Highlight;`);
      expect(fc).toContain(`  ${SWITCH_TRACK} {\n    box-shadow: none;`);
    });

    it('13 weighs more than the switch rules it overrides; the track has no own box-shadow', () => {
      expect(classWeight(SWITCH_RING)).toBeGreaterThan(classWeight('.lc-switch:focus-visible', 1));
      // The switch's own forced-colours ring (D-4c) ties at most; the hero FC block repeats Highlight.
      expect(switchCss).not.toMatch(/\.lc-switch-track \{[^}]*box-shadow/);
      // Rule 8's weight vs the four components' own text rules (all one class).
      expect(classWeight(`${B}:is(.lc-switch-label)${N}`)).toBeGreaterThan(classWeight('.lc-switch-label', 1));
    });
  });

  describe('reach', () => {
    @Component({
      standalone: true,
      imports: [HeroComponent, CardComponent, SwitchComponent, DatepickerComponent, ComboboxComponent, NumberInputComponent, SearchInputComponent, SelectComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <lc-switch label="Außen" data-k="out-switch" />
        <lc-select label="Außen" [options]="opts" data-k="out-select" />
        <lc-hero title="Band" color="aurora">
          <lc-switch label="Benachrichtigungen" helpText="Per E-Mail" data-k="switch" />
          <lc-switch label="Aus" [disabled]="true" data-k="switch-off" />
          <lc-datepicker label="Datum" helperText="TT.MM.JJJJ" data-k="date" />
          <lc-combobox label="Kategorie" [required]="true" helperText="Hilfe" [options]="opts" data-k="combo" />
          <lc-number-input label="Betrag" helperText="in Euro" data-k="num" />
          <lc-search-input placeholder="Suchen" data-k="search" />
          <lc-select label="Konto" [options]="opts" data-k="select" />
          <div hero-footer>
            <lc-card>
              <lc-switch label="In der Karte" data-k="card-switch" />
              <lc-select label="In der Karte" [options]="opts" data-k="card-select" />
            </lc-card>
          </div>
        </lc-hero>
      `,
    })
    class HostComponent {
      readonly opts = [{ value: 'a', label: 'Alltag' }, { value: 'b', label: 'Bank' }];
      readonly selects = viewChildren(SelectComponent);
      readonly combos = viewChildren(ComboboxComponent);
      readonly dates = viewChildren(DatepickerComponent);
    }

    const host = (s: string) => s.replace(/:host ::ng-deep /g, 'lc-hero ');
    let root: HTMLElement;
    const el = (k: string, css = '') => root.querySelector(`[data-k="${k}"]${css ? ' ' + css : ''}`) as HTMLElement;
    let fixture: ReturnType<typeof TestBed.createComponent<HostComponent>>;

    beforeEach(() => {
      TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideHttpClient(withXhr())] });
      fixture = TestBed.createComponent(HostComponent);
      fixture.detectChanges();
      root = fixture.nativeElement;
      document.body.appendChild(root);
    });
    afterEach(() => {
      root.remove();
      fixture.destroy();
    });

    it('the five hosts on the band match rule 12; outside and in the card they do not (AC-2)', () => {
      for (const k of ['switch', 'date', 'combo', 'num', 'search']) expect([k, el(k).matches(FIELD)]).toEqual([k, true]);
      for (const k of ['out-switch', 'card-switch']) expect([k, el(k).matches(FIELD)]).toEqual([k, false]);
    });

    it('the texts on the band match the ink list; the card switch label does not', () => {
      const texts = hero.slice(hero.indexOf(`\n${TEXT_SELECTOR_START}`) + 1);
      const sel = host(texts.slice(0, texts.indexOf(' {')));
      for (const [k, css] of [['switch', '.lc-switch-label'], ['switch', '.lc-switch-help'], ['date', '.lc-datepicker__label'], ['date', '.lc-datepicker__helper'], ['combo', '.lc-combobox__label'], ['combo', '.lc-combobox__helper'], ['num', '.number-input__label'], ['num', '.number-input__helper']]) {
        expect([k, css, el(k, css)?.matches(sel)]).toEqual([k, css, true]);
      }
      expect(el('card-switch', '.lc-switch-label').matches(sel)).toBe(false);
      expect(el('out-switch', '.lc-switch-label').matches(sel)).toBe(false);
    });

    it('rule 13 reaches the enabled band switch only', () => {
      expect(el('switch', '.lc-switch-track').matches(host(SWITCH_TRACK))).toBe(true);
      expect(el('switch-off', '.lc-switch-track').matches(host(SWITCH_TRACK))).toBe(false);
      expect(el('card-switch', '.lc-switch-track').matches(host(SWITCH_TRACK))).toBe(false);
      expect(el('out-switch', '.lc-switch-track').matches(host(SWITCH_TRACK))).toBe(false);
    });

    it('panels: the band select, combobox and datepicker panels get lc-panel-on-band while open; the card and outside ones do not', async () => {
      const c = fixture.componentInstance;
      const panelOf = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];
      // Closed: no panel carries the class.
      expect(document.querySelectorAll('.lc-panel-on-band')).toHaveLength(0);
      const [outSelect, bandSelect, cardSelect] = c.selects();
      for (const s of [outSelect, bandSelect, cardSelect]) {
        s.open();
        fixture.detectChanges();
        await fixture.whenStable();
        const panels = panelOf('.lc-select__dropdown');
        expect(panels).toHaveLength(1);
        expect(panels[0].classList.contains('lc-panel-on-band')).toBe(s === bandSelect);
        s.close();
        fixture.detectChanges();
        await fixture.whenStable();
      }
      (c.combos()[0] as unknown as { isOpen: { set(v: boolean): void } }).isOpen.set(true);
      c.dates()[0].open();
      fixture.detectChanges();
      await fixture.whenStable();
      expect(panelOf('.lc-combobox__dropdown')[0]?.classList.contains('lc-panel-on-band')).toBe(true);
      expect(panelOf('.lc-datepicker-calendar')[0]?.classList.contains('lc-panel-on-band')).toBe(true);
      // The panels render outside the hero (the reason for the class).
      expect(panelOf('.lc-combobox__dropdown')[0]?.closest('lc-hero')).toBeNull();
    });
  });

  describe('contrast (design §5, floored)', () => {
    const hex = (h: string): Rgba => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(1) as Rgba;
    const floor = (n: number) => Math.floor(n * 100) / 100;

    it('before: the off track on the pastel band 1.08, the checked track on aurora 1.88; the ink ring: white on aurora 6.21, neutral-800 on the pastel 10.57+', () => {
      expect(floor(contrast(hex('#d1d5db'), hex('#c1e3e9')))).toBeLessThan(3);
      expect(floor(contrast(hex('#1a6a79'), hex('#0f3e47')))).toBeLessThan(3);
      expect(floor(contrast(over(hex('#ffffff'), hex('#1a6a79')), hex('#1a6a79')))).toBeGreaterThanOrEqual(6.21);
      expect(floor(contrast(hex('#1f2937'), hex('#c1e3e9')))).toBeGreaterThanOrEqual(10.57);
    });
  });
});
