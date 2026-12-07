import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { audit, violations } from '../../testing/axe-jsdom';
import { themeTokens, tokenContrast, type Theme } from '../../testing/theme-tokens';
import { NoteComponent, type NoteHeadingLevel } from './note.component';

/** lc-note (3.55, request 076, G-OP11): AC-13 and AC-14, D-8 and D-9. */
@Component({
  imports: [NoteComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ul role="list" aria-label="Beispiele" lang="de">
      <li>
        <lc-note title="Kündigen bis 31. Januar" detail="Fitnessstudio-Vertrag" example exampleLabel="Beispiel" />
      </li>
      <li>
        <lc-note [title]="title()" [detail]="detail()" [example]="example()" [headingLevel]="headingLevel()">
          @if (rich()) {
            <strong>89 €</strong>
          }
        </lc-note>
      </li>
    </ul>
  `,
})
class HostComponent {
  readonly title = signal('Strom: höhere Abbuchung');
  readonly detail = signal('');
  readonly example = signal(false);
  readonly headingLevel = signal<NoteHeadingLevel | undefined>(undefined);
  readonly rich = signal(false);
}

describe('NoteComponent (3.55, G-OP11)', () => {
  function render() {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const [staticNote, boundNote] = Array.from(fixture.nativeElement.querySelectorAll('lc-note')) as HTMLElement[];
    const set = (fn: (c: HostComponent) => void) => {
      fn(fixture.componentInstance);
      fixture.detectChanges();
    };
    return { root: fixture.nativeElement as HTMLElement, staticNote, boundNote, set };
  }

  const parts = (note: HTMLElement) =>
    Array.from((note.querySelector('.lc-note') as HTMLElement).children).map((el) => `${el.tagName.toLowerCase()}.${el.className}`);

  describe('AC-13, AC-14: anatomy and semantics', () => {
    it('a plain block: chip, title paragraph, detail paragraph, an empty slot; read in that order', () => {
      const { staticNote } = render();
      expect(parts(staticNote)).toEqual(['span.lc-note__example', 'p.lc-note__title', 'p.lc-note__detail', 'div.lc-note__body']);
      expect(staticNote.querySelector('.lc-note__example')?.textContent).toBe('Beispiel');
      // Reading order = DOM order: chip, title, detail (each its own block box).
      expect(Array.from(staticNote.querySelectorAll('.lc-note > *')).map((el) => el.textContent)).toEqual([
        'Beispiel',
        'Kündigen bis 31. Januar',
        'Fitnessstudio-Vertrag',
        '',
      ]);
      expect(staticNote.querySelector('.lc-note__body')?.childNodes).toHaveLength(0);
      expect(staticNote.querySelectorAll('h1, h2, h3, h4, h5, h6, button, a, [tabindex]')).toHaveLength(0);
      expect(staticNote.hasAttribute('role')).toBe(false);
    });

    it('defaults: no chip, no detail, title only', () => {
      const { boundNote } = render();
      expect(parts(boundNote)).toEqual(['p.lc-note__title', 'div.lc-note__body']);
      expect(boundNote.querySelector('.lc-note__title')?.textContent).toBe('Strom: höhere Abbuchung');
    });

    it('example shows the chip first, with the English default label', () => {
      const { boundNote, set } = render();
      set((c) => {
        c.example.set(true);
        c.detail.set('89 € statt 74 € im Monat');
      });
      expect(parts(boundNote)).toEqual(['span.lc-note__example', 'p.lc-note__title', 'p.lc-note__detail', 'div.lc-note__body']);
      expect(boundNote.querySelector('.lc-note__example')?.textContent).toBe('Example');
    });

    it('headingLevel renders the title as hN; projected content follows the detail', () => {
      const { boundNote, set } = render();
      set((c) => {
        c.headingLevel.set(3);
        c.rich.set(true);
      });
      expect(boundNote.querySelector('.lc-note__title')?.tagName).toBe('H3');
      expect(boundNote.querySelector('.lc-note__body')?.textContent).toBe('89 €');
      set((c) => c.headingLevel.set(undefined));
      expect(boundNote.querySelector('.lc-note__title')?.tagName).toBe('P');
    });

    it('D-9: the host keeps no title attribute, static or bound', () => {
      const { staticNote, boundNote, set } = render();
      expect(staticNote.hasAttribute('title')).toBe(false);
      expect(boundNote.hasAttribute('title')).toBe(false);
      set((c) => c.title.set('Fixkosten: 1.312 € im Monat'));
      expect(boundNote.hasAttribute('title')).toBe(false);
      expect(boundNote.querySelector('.lc-note__title')?.textContent).toBe('Fixkosten: 1.312 € im Monat');
    });

    it('passes axe in a ul role="list"', async () => {
      const { root, set } = render();
      expect(violations(await audit(root))).toEqual([]);
      set((c) => c.headingLevel.set(3));
      expect(violations(await audit(root))).toEqual([]);
    });
  });

  describe('AC-13: styles and theme', () => {
    const scss = readFileSync(resolve(__dirname, 'note.component.scss'), 'utf-8');
    const css = '\n' + compile(resolve(__dirname, 'note.component.scss')).css;
    const rule = (selector: string) => {
      const at = css.indexOf(`\n${selector} {`);
      expect([selector, at > -1]).toEqual([selector, true]);
      return css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at)).replace(/\s+/g, ' ').trim();
    };

    it('a card from tokens and three hooks, no raw colour, nothing moves', () => {
      const card = rule('.lc-note');
      expect(card).toContain('border-radius: var(--lc-note-radius, var(--border-radius-md));');
      expect(card).toContain('background: var(--lc-note-bg, var(--color-surface-raised));');
      expect(card).toContain('box-shadow: var(--lc-note-shadow, var(--elevation-4));');
      expect(card).toContain('border: 1px solid var(--color-border);');
      expect(rule('.lc-note__example')).toContain('border: 1px solid transparent;');
      expect(rule('.lc-note__body:empty')).toBe('display: none;');
      expect(scss).not.toMatch(/#[0-9a-f]{3,6}\b|rgba?\(/i);
      expect(scss).not.toMatch(/animation|transition|@keyframes/);
    });

    it('D-8: in lc-hero it takes the light palette in both themes, from its own block in the light file', () => {
      const light = compile(resolve(__dirname, '../../styles/_theme-light.scss')).css;
      const dark = compile(resolve(__dirname, '../../styles/_theme-dark.scss')).css;
      expect(light.match(/\nlc-hero lc-note \{/g)).toHaveLength(1);
      expect(light.match(/lc-hero lc-note/g)).toHaveLength(1);
      expect(dark).not.toContain('lc-note');
      const block = light.slice(light.indexOf('\nlc-hero lc-note {'));
      const declared = Object.fromEntries(
        [...block.slice(0, block.indexOf('}')).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
      );
      const root = themeTokens('light');
      for (const name of ['--color-surface-raised', '--color-border', '--color-text-primary', '--color-text-secondary', '--color-primary-subtle', '--color-on-primary-subtle']) {
        expect([name, declared[name]]).toEqual([name, root[name]]);
      }
    });
  });

  describe('AC-13: contrast (design §5)', () => {
    it.each<[Theme, number, number, number]>([
      // [theme, title, detail, chip] on the card fill; in lc-hero always the light row.
      ['light', 17.73, 7.55, 8.48],
      ['dark', 13.15, 9.25, 6.35],
    ])('%s: title %s, detail %s, chip %s', (theme, title, detail, chip) => {
      const card = '--color-surface-raised';
      const values = [
        tokenContrast(theme, '--color-text-primary', card),
        tokenContrast(theme, '--color-text-secondary', card),
        tokenContrast(theme, '--color-on-primary-subtle', '--color-primary-subtle', card),
      ];
      expect(values).toEqual([title, detail, chip]);
      for (const value of values) expect(value).toBeGreaterThanOrEqual(4.5);
    });
  });
});
