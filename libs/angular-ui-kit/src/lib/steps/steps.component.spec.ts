import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { audit, violations } from '../../testing/axe-jsdom';
import { StepsComponent, type StepsHeadingLevel, type StepsStep, type StepsOrientation } from './steps.component';

/** lc-steps (3.55, request 076, G-OP8): AC-10 to AC-12. The layout is proven by the story shots and measures. */
const DE: StepsStep[] = [
  { label: 'Warteliste', description: 'Trag deine E-Mail ein und bestätige sie.' },
  { label: 'Einladung', description: 'Wir laden dich ein, sobald du dran bist.' },
  { label: 'Bank verbinden' },
  { label: 'Datenschutzerklärung', description: 'Deine Konten stehen da, ohne dass du etwas abtippst.' },
];

@Component({
  imports: [StepsComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<lc-steps [steps]="steps()" [orientation]="orientation()" [headingLevel]="headingLevel()" />`,
})
class HostComponent {
  readonly steps = signal<readonly StepsStep[]>(DE);
  readonly orientation = signal<StepsOrientation>('auto');
  readonly headingLevel = signal<StepsHeadingLevel | undefined>(undefined);
}

describe('StepsComponent (3.55, G-OP8)', () => {
  function render() {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement.querySelector('lc-steps') as HTMLElement;
    const list = () => host.querySelector('ol') as HTMLOListElement;
    const items = () => Array.from(list().children) as HTMLElement[];
    const set = (fn: (c: HostComponent) => void) => {
      fn(fixture.componentInstance);
      fixture.detectChanges();
    };
    return { host, list, items, set };
  }

  describe('AC-10: a semantic, static list', () => {
    it('renders one ol role="list" with one li per step: node, label, optional description', () => {
      const { list, items } = render();
      expect(list().getAttribute('role')).toBe('list');
      expect(list().className).toBe('lc-steps');
      expect(items().map((li) => li.tagName)).toEqual(['LI', 'LI', 'LI', 'LI']);
      expect(items().map((li) => li.className)).toEqual(Array(4).fill('lc-steps__step'));
      expect(items().map((li) => li.querySelector('.lc-steps__label')?.textContent)).toEqual(DE.map((s) => s.label));
      expect(items().map((li) => li.querySelector('.lc-steps__description')?.textContent ?? null)).toEqual(
        DE.map((s) => s.description ?? null),
      );
      expect(items()[0].querySelector('.lc-steps__label')?.tagName).toBe('P');
    });

    it('numbers the steps from 1 as text, once per step, before the label (no list marker, no aria-hidden)', () => {
      const { items } = render();
      expect(items().map((li) => li.querySelector('.lc-steps__node')?.textContent)).toEqual(['1', '2', '3', '4']);
      for (const [i, li] of items().entries()) {
        expect(li.querySelectorAll('.lc-steps__node')).toHaveLength(1);
        expect(li.textContent?.trim().startsWith(`${i + 1}`)).toBe(true);
        expect(li.querySelector('[aria-hidden]')).toBeNull();
      }
    });

    it('has nothing interactive: no button, link, tabindex, input or aria state', () => {
      const { host } = render();
      expect(host.querySelectorAll('button, a, input, select, textarea, [tabindex], [contenteditable]')).toHaveLength(0);
      expect(host.hasAttribute('tabindex')).toBe(false);
      expect(host.querySelectorAll('[aria-current], [aria-selected], [aria-checked], [aria-disabled]')).toHaveLength(0);
    });

    it('adds no heading by default; headingLevel renders the labels as hN', () => {
      const { host, items, set } = render();
      expect(host.querySelectorAll('h1, h2, h3, h4, h5, h6')).toHaveLength(0);
      set((c) => c.headingLevel.set(3));
      expect(items().map((li) => li.querySelector('.lc-steps__label')?.tagName)).toEqual(['H3', 'H3', 'H3', 'H3']);
      set((c) => c.headingLevel.set(6));
      expect(host.querySelectorAll('h6.lc-steps__label')).toHaveLength(4);
      set((c) => c.headingLevel.set(undefined));
      expect(host.querySelectorAll('h1, h2, h3, h4, h5, h6')).toHaveLength(0);
    });

    it('renders an empty ol for no steps', () => {
      const { list, set } = render();
      set((c) => c.steps.set([]));
      expect(list().children).toHaveLength(0);
    });

    it('passes axe, with and without headings', async () => {
      const { host, set } = render();
      expect(violations(await audit(host))).toEqual([]);
      set((c) => c.headingLevel.set(2));
      expect(violations(await audit(host))).toEqual([]);
    });
  });

  describe('AC-11: orientation', () => {
    it('auto adds no class; vertical and horizontal pin the switch', () => {
      const { list, set } = render();
      expect(list().className).toBe('lc-steps');
      set((c) => c.orientation.set('vertical'));
      expect(list().classList).toContain('lc-steps--vertical');
      expect(list().classList).not.toContain('lc-steps--horizontal');
      set((c) => c.orientation.set('horizontal'));
      expect(list().classList).toContain('lc-steps--horizontal');
      expect(list().classList).not.toContain('lc-steps--vertical');
    });
  });

  describe('stylesheet (AC-11, AC-12, design D-6)', () => {
    const scss = readFileSync(resolve(__dirname, 'steps.component.scss'), 'utf-8');
    const css = '\n' + compile(resolve(__dirname, 'steps.component.scss')).css;
    const rule = (selector: string) => {
      const at = css.indexOf(`\n${selector} {`);
      expect([selector, at > -1]).toEqual([selector, true]);
      return css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at)).replace(/\s+/g, ' ').trim();
    };

    it('the host is an inline-size container: the layout needs no JavaScript', () => {
      expect(rule(':host')).toBe('display: block; container-type: inline-size;');
    });

    it('switches at --lc-steps-breakpoint (48rem) with a length, registered so a bare 0 works', () => {
      expect(css).toMatch(/@property --_lc-steps-breakpoint \{\s*syntax: "<length>";\s*inherits: false;\s*initial-value: 0px;\s*\}/);
      const list = rule('.lc-steps');
      expect(list).toContain('--_lc-steps-breakpoint: var(--lc-steps-breakpoint, 48rem);');
      expect(list).toContain('--_lc-steps-h: clamp(0px, (100cqi - var(--_lc-steps-breakpoint)) * 10000 + 10000px, 10000px);');
      expect(list).toContain('list-style: none;');
      expect(rule('.lc-steps--vertical')).toBe('--_lc-steps-h: 0px;');
      expect(rule('.lc-steps--horizontal')).toBe('--_lc-steps-h: 10000px;');
      expect(rule('.lc-steps__step')).toContain('flex: 1 1 max(0px, 100% - var(--_lc-steps-h));');
      expect(rule('.lc-steps__text')).toContain('flex: 1 1 min(100%, var(--_lc-steps-h));');
    });

    it('32 px soft circles from the shared marker, a thin solid connector in theme tokens', () => {
      const node = rule('.lc-steps__node');
      expect(node).toContain('inline-size: 2rem;');
      expect(node).toContain('block-size: 2rem;');
      expect(node).toContain('background-color: var(--lc-selected);');
      expect(node).toContain('color: var(--lc-mark);');
      expect(rule('.lc-steps__step:not(:last-child)::before')).toContain(
        'border-inline-start: max(0px, 2px - var(--_lc-steps-h)) solid var(--lc-field-line);',
      );
      expect(rule('.lc-steps__step:not(:last-child)::after')).toContain(
        'border-block-start: min(2px, var(--_lc-steps-h)) solid var(--lc-field-line);',
      );
      expect(css).not.toMatch(/dashed/);
    });

    it('uses no raw colour and moves nothing', () => {
      expect(scss).not.toMatch(/#[0-9a-f]{3,6}\b|rgba?\(/i);
      expect(scss).not.toMatch(/animation|transition|@keyframes/);
    });
  });
});
