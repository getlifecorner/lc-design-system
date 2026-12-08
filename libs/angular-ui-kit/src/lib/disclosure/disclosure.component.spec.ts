import { TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { DisclosureComponent, type DisclosureHeadingLevel, type DisclosureSize } from './disclosure.component';
import { DisclosureGroupComponent, type DisclosureGroupVariant } from './disclosure-group.component';
import { audit, installFakeCanvas, violations } from '../../testing/axe-jsdom';
import { tokenContrast } from '../../testing/theme-tokens';

/**
 * 3.59 (request 082 G, G-OP28, AC-23 … AC-30): lc-disclosure and
 * lc-disclosure-group, a native details/summary. jsdom applies no
 * stylesheets: the rules are read from the compiled SCSS, the toggling
 * without JavaScript is proven by `tools/agents/webkit-check.mjs
 * --check=details` on the prerendered compat page, the geometry by the
 * stories (`components-disclosure--*`).
 */
@Component({
  standalone: true,
  imports: [DisclosureComponent, DisclosureGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-disclosure class="single" [summary]="summary()" [headingLevel]="level()" [open]="open()" [size]="size()">
      Nur du und <a href="#einladen">die Menschen, die du einlädst</a>.
    </lc-disclosure>
    <lc-disclosure-group [variant]="groupVariant()">
      <lc-disclosure class="g1" summary="Wo werden meine Daten gespeichert?" variant="plain">In Frankfurt.</lc-disclosure>
      <lc-disclosure class="g2" summary="Wie lösche ich mein Konto?" [open]="true">In den Einstellungen.</lc-disclosure>
    </lc-disclosure-group>
  `,
})
class HostComponent {
  readonly summary = signal('Wer kann meine Daten sehen?');
  readonly level = signal<DisclosureHeadingLevel>(3);
  readonly open = signal(false);
  readonly size = signal<DisclosureSize>('md');
  readonly groupVariant = signal<DisclosureGroupVariant>('outlined');
}

describe('lc-disclosure (3.59, request 082 G, G-OP28)', () => {
  let root: HTMLElement;
  let host: HostComponent;
  let detect: () => void;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    detect = () => fixture.detectChanges();
    detect();
    root = fixture.nativeElement;
  });

  const details = (which: string) => root.querySelector(`lc-disclosure.${which} > details`) as HTMLDetailsElement;
  const summaryOf = (which: string) => details(which).querySelector(':scope > summary') as HTMLElement;

  describe('AC-23: native details / summary, nothing to run', () => {
    it('renders details > summary + body, with no aria-expanded, aria-controls or role', () => {
      const d = details('single');
      expect(d.tagName).toBe('DETAILS');
      expect([...d.children].map((c) => c.tagName.toLowerCase() + '.' + c.className)).toEqual([
        'summary.lc-disclosure__summary',
        'div.lc-disclosure__body',
      ]);
      for (const el of [d, summaryOf('single'), ...d.querySelectorAll('*')]) {
        expect(el.hasAttribute('aria-expanded')).toBe(false);
        expect(el.hasAttribute('aria-controls')).toBe(false);
        expect(el.hasAttribute('role')).toBe(false);
      }
    });

    it('binds no event in either template (the browser toggles it)', () => {
      const html = readFileSync(resolve(__dirname, 'disclosure.component.html'), 'utf8');
      expect(html).not.toMatch(/\(\w+(\.\w+)*\)=/);
      expect(html).not.toMatch(/\son[a-z]+=/);
      for (const file of ['disclosure.component.ts', 'disclosure-group.component.ts']) {
        const ts = readFileSync(resolve(__dirname, file), 'utf8');
        expect([file, /HostListener|\(click\)|\(keydown|addEventListener|output\(/.test(ts)]).toEqual([file, false]);
      }
    });

    it('the projected answer is in the body: text and links', () => {
      const body = details('single').querySelector('.lc-disclosure__body') as HTMLElement;
      expect(body.textContent?.replace(/\s+/g, ' ').trim()).toBe('Nur du und die Menschen, die du einlädst.');
      expect(body.querySelector('a')?.getAttribute('href')).toBe('#einladen');
    });
  });

  describe('AC-24: the question is a heading inside the summary', () => {
    it.each([1, 2, 3, 4, 5, 6] as const)('headingLevel %i renders one h%i holding the text', (level) => {
      host.level.set(level);
      detect();
      const s = summaryOf('single');
      const headings = s.querySelectorAll('h1, h2, h3, h4, h5, h6');
      expect(headings).toHaveLength(1);
      expect(headings[0].tagName).toBe(`H${level}`);
      expect(headings[0].className).toBe('lc-disclosure__heading');
      expect(s.textContent?.trim()).toBe('Wer kann meine Daten sehen?');
    });

    it('defaults to h3; the chevron is decorative (aria-hidden), so the name is the question only', () => {
      expect(summaryOf('g1').querySelector('h3')?.textContent).toBe('Wo werden meine Daten gespeichert?');
      const svg = summaryOf('single').querySelector('lc-icon.lc-disclosure__chevron svg') as SVGElement;
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    });

    it('axe (WCAG 2.2 AA): no violations, closed and open, single and grouped', async () => {
      const restore = installFakeCanvas();
      try {
        expect(violations(await audit(root))).toEqual([]);
        host.open.set(true);
        detect();
        expect(violations(await audit(root))).toEqual([]);
      } finally {
        restore();
      }
    });
  });

  describe('AC-25: open sets the initial state', () => {
    it('closed by default: no open attribute', () => {
      expect(details('single').hasAttribute('open')).toBe(false);
      expect(details('g1').hasAttribute('open')).toBe(false); // no [open] binding at all
    });

    it('[open]="true" renders open="" ; a later change sets the state again', () => {
      host.open.set(true);
      detect();
      expect(details('single').getAttribute('open')).toBe('');
      host.open.set(false);
      detect();
      expect(details('single').hasAttribute('open')).toBe(false);
      expect(details('g2').getAttribute('open')).toBe('');
    });
  });

  describe('classes: variant, size, group', () => {
    it('a single item: outlined, md by default; size switches the class', () => {
      // jsdom lists [class] bindings sorted.
      expect([...details('single').classList].sort()).toEqual(['lc-disclosure', 'lc-disclosure--md', 'lc-disclosure--outlined']);
      host.size.set('lg');
      detect();
      expect(details('single').classList).toContain('lc-disclosure--lg');
    });

    it("AC-28: in a group the group's variant wins and the items are marked grouped; items stay independent (no name)", () => {
      const group = root.querySelector('lc-disclosure-group') as HTMLElement;
      expect(group.className).toBe('lc-disclosure-group lc-disclosure-group--outlined');
      expect([...details('g1').classList].sort()).toEqual(['lc-disclosure', 'lc-disclosure--grouped', 'lc-disclosure--md', 'lc-disclosure--outlined']);
      host.groupVariant.set('plain');
      detect();
      expect(group.className).toBe('lc-disclosure-group lc-disclosure-group--plain');
      expect(details('g2').classList).toContain('lc-disclosure--plain');
      for (const d of root.querySelectorAll('details')) expect(d.hasAttribute('name')).toBe(false);
      expect(group.hasAttribute('role')).toBe(false);
    });
  });

  describe('AC-29: contrast (WCAG 2.2, floored; design §5)', () => {
    it.each([
      ['light', '--color-surface', 17.73, 7.55, 4.36],
      ['dark', '--color-surface', 15.85, 11.15, 9.12],
      ['light', '--color-surface-hover', 16.11, 6.86, 3.96],
    ] as const)('%s on %s: question %f, answer and chevron %f, ring %f', (theme, ground, question, answer, ring) => {
      expect(tokenContrast(theme, '--color-text-primary', ground)).toBe(question);
      expect(tokenContrast(theme, '--color-text-secondary', ground)).toBe(answer);
      expect(tokenContrast(theme, '--color-primary', ground)).toBe(ring);
    });
  });

  describe('stylesheet (AC-26, AC-27, AC-28)', () => {
    const css = '\n' + compile(resolve(__dirname, 'disclosure.component.scss')).css;
    const groupCss = '\n' + compile(resolve(__dirname, 'disclosure-group.component.scss')).css;
    function rule(selector: string, text = css, from = 0): string {
      const at = text.indexOf(`\n${selector} {`, from);
      expect([selector, at > -1]).toEqual([selector, true]);
      const open = text.indexOf('{', at + selector.length);
      return text.slice(open + 1, text.indexOf('}', open)).replace(/\s+/g, ' ').trim();
    }

    it('AC-27: the summary is a full-width block, at least 44 px, without the browser marker', () => {
      const s = rule('.lc-disclosure__summary');
      expect(s).toContain('display: block;');
      expect(s).toContain('min-height: var(--size-min-touch-height, 2.75rem);');
      expect(s).toContain('list-style: none;');
      expect(rule('.lc-disclosure__summary::-webkit-details-marker')).toBe('display: none;');
    });

    it('AC-27: the kit focus ring inside the frame, Highlight in forced colours', () => {
      expect(rule('.lc-disclosure__summary:focus-visible')).toBe('outline: 2px solid var(--color-primary); outline-offset: -2px;');
      const fc = css.indexOf('\n@media (forced-colors: active) {');
      expect(rule('  .lc-disclosure__summary:focus-visible', css, fc)).toBe('outline-color: Highlight;');
    });

    it('AC-26: the chevron turns with [open] in CSS; its transition only without reduced motion', () => {
      expect(rule('.lc-disclosure[open] > .lc-disclosure__summary > .lc-disclosure__chevron')).toBe('transform: rotate(180deg);');
      const motion = css.indexOf('\n@media (prefers-reduced-motion: no-preference) {');
      expect(motion).toBeGreaterThan(-1);
      expect(rule('  .lc-disclosure__chevron', css, motion)).toBe(
        'transition-property: transform; transition-duration: var(--animation-duration-base);',
      );
      // No other transition in either sheet: nothing can run on load (AC-8).
      expect(css.match(/transition/g)).toHaveLength(2);
      expect(groupCss).not.toContain('transition');
    });

    it('AC-27: sizes keep the summary at 44 px or more (sm 13 + 19.5 + 13) and the chevron room at the end', () => {
      expect(rule('.lc-disclosure--sm > .lc-disclosure__summary')).toBe('padding-block: 0.8125rem; padding-inline: 0.875rem 2.875rem; font-size: 0.8125rem;');
      expect(rule('.lc-disclosure--md > .lc-disclosure__summary')).toBe('padding-block: 0.875rem; padding-inline: 1.125rem 3.125rem; font-size: 0.9375rem;');
      expect(rule('.lc-disclosure--lg > .lc-disclosure__summary')).toBe('padding-block: 1.125rem; padding-inline: 1.375rem 3.375rem; font-size: 1.0625rem;');
      expect(rule('.lc-disclosure__summary')).toContain('line-height: 1.5;');
    });

    it('AC-29: long words wrap in the question and the answer', () => {
      expect(rule('.lc-disclosure__heading')).toContain('overflow-wrap: break-word;');
      expect(rule('.lc-disclosure__heading')).toContain('hyphens: auto;');
      expect(rule('.lc-disclosure__body')).toContain('overflow-wrap: break-word;');
      // Review 082 N-2: the answer hyphenates as the question.
      expect(rule('.lc-disclosure__body')).toContain('hyphens: auto;');
    });

    it('AC-28: the group frame and the 1 px dividers read --lc-disclosure-border', () => {
      expect(rule(':host(.lc-disclosure-group--outlined)', groupCss)).toBe(
        'border: 1px solid var(--lc-disclosure-border, var(--color-border)); border-radius: var(--border-radius-lg); background: var(--color-surface); box-shadow: var(--elevation-1);',
      );
      expect(rule(':host(.lc-disclosure-group--plain)', groupCss)).toBe('border-block: 1px solid var(--lc-disclosure-border, var(--color-border));');
      expect(rule(':host(:not(:first-child)) > .lc-disclosure--grouped')).toBe('border-top: 1px solid var(--lc-disclosure-border, var(--color-border));');
    });
  });
});
