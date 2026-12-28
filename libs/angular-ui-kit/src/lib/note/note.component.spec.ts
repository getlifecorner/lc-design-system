import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { audit, violations } from '../../testing/axe-jsdom';
import { valuesOf } from '../../testing/css-rules';
import { NoteComponent, type NoteHeadingLevel } from './note.component';

const SHEET = 'note/note.component.scss';

/** lc-note (3.55): anatomy, semantics and the look. */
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

describe('NoteComponent (3.55)', () => {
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

  const names = (box: Element | null) => Array.from(box?.children ?? []).map((el) => `${el.tagName.toLowerCase()}.${el.className}`);
  const parts = (note: HTMLElement) => names(note.querySelector('.lc-note'));
  /** Since 4.1 the title and the detail line stand in a row with the slot for a picture. */
  const text = (note: HTMLElement) => names(note.querySelector('.lc-note > .lc-note__head > .lc-note__text'));

  describe('anatomy and semantics', () => {
    it('a plain block: chip, title paragraph, detail paragraph, an empty slot; read in that order', () => {
      const { staticNote } = render();
      expect(parts(staticNote)).toEqual(['span.lc-note__example', 'div.lc-note__head', 'div.lc-note__body']);
      expect(text(staticNote)).toEqual(['p.lc-note__title', 'p.lc-note__detail']);
      expect(staticNote.querySelector('.lc-note__example')?.textContent).toBe('Beispiel');
      // Reading order = DOM order: chip, title, detail (each its own block box).
      expect(Array.from(staticNote.querySelectorAll('.lc-note__example, .lc-note__text > *, .lc-note__body')).map((el) => el.textContent)).toEqual([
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
      expect(parts(boundNote)).toEqual(['div.lc-note__head', 'div.lc-note__body']);
      expect(text(boundNote)).toEqual(['p.lc-note__title']);
      expect(boundNote.querySelector('.lc-note__title')?.textContent).toBe('Strom: höhere Abbuchung');
    });

    it('example shows the chip first, with the English default label', () => {
      const { boundNote, set } = render();
      set((c) => {
        c.example.set(true);
        c.detail.set('89 € statt 74 € im Monat');
      });
      expect(parts(boundNote)).toEqual(['span.lc-note__example', 'div.lc-note__head', 'div.lc-note__body']);
      expect(text(boundNote)).toEqual(['p.lc-note__title', 'p.lc-note__detail']);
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

    it('the host keeps no title attribute, static or bound', () => {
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

  describe('a picture at the start (since 4.1)', () => {
    @Component({
      imports: [NoteComponent],
      changeDetection: ChangeDetectionStrategy.Eager,
      template: `
        <lc-note title="Raised beds planted" detail="Rotkessel terrace" example>
          @if (picture()) {
            <img slot="start" src="data:," alt="" width="56" height="56" />
          }
          <strong>12 beds</strong>
        </lc-note>
      `,
    })
    class PictureHostComponent {
      readonly picture = signal(true);
    }

    function renderPicture() {
      const fixture = TestBed.createComponent(PictureHostComponent);
      fixture.detectChanges();
      return { fixture, note: fixture.nativeElement.querySelector('lc-note') as HTMLElement };
    }

    it('stands before the title in the DOM, under the chip and above the projected content', () => {
      const { note } = renderPicture();
      expect(names(note.querySelector('.lc-note'))).toEqual(['span.lc-note__example', 'div.lc-note__head', 'div.lc-note__body']);
      expect(names(note.querySelector('.lc-note__head'))).toEqual(['div.lc-note__start', 'div.lc-note__text']);
      expect(names(note.querySelector('.lc-note__start'))).toEqual(['img.']);
      expect(note.querySelector('.lc-note__body')?.innerHTML.trim()).toBe('<strong>12 beds</strong>');
    });

    it('leaves no box without a picture', () => {
      const { staticNote, boundNote } = render();
      for (const note of [staticNote, boundNote]) expect(note.querySelector('.lc-note__start')?.childNodes).toHaveLength(0);
      expect(valuesOf(SHEET, '.lc-note__start:empty')).toEqual({ display: 'none' });
    });

    it('leaves no box when the page takes the picture away', () => {
      const { fixture, note } = renderPicture();
      const start = note.querySelector('.lc-note__start') as HTMLElement;
      expect(start.matches(':empty')).toBe(false);
      fixture.componentInstance.picture.set(false);
      fixture.detectChanges();
      expect(start.matches(':empty')).toBe(true);
    });

    it('keeps the size of the picture; the text takes the rest, from its top or at its middle, and the body moves off by 8 px', () => {
      expect(valuesOf(SHEET, '.lc-note__head')).toEqual({ display: 'flex', gap: 'var(--lc-space-3)' });
      expect(valuesOf(SHEET, '.lc-note__start')).toEqual({ display: 'flex', flex: 'none', 'align-self': 'flex-start' });
      expect(valuesOf(SHEET, '.lc-note__text')).toEqual({
        display: 'flex',
        'flex-direction': 'column',
        flex: '1 1 0',
        'align-self': 'center',
        gap: 'var(--lc-space-1)',
        'min-inline-size': '0',
      });
      expect(valuesOf(SHEET, '.lc-note__head:has(> .lc-note__start:not(:empty)) + .lc-note__body')).toEqual({ 'margin-block-start': 'var(--lc-space-1)' });
    });

    it('passes axe with an image that says nothing', async () => {
      expect(violations(await audit(renderPicture().fixture.nativeElement))).toEqual([]);
    });
  });

  describe('styles and theme', () => {
    const scss = readFileSync(resolve(__dirname, 'note.component.scss'), 'utf-8');
    const css = '\n' + compile(resolve(__dirname, 'note.component.scss')).css;
    const rule = (selector: string) => {
      const at = css.indexOf(`\n${selector} {`);
      expect([selector, at > -1]).toEqual([selector, true]);
      return css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at)).replace(/\s+/g, ' ').trim();
    };

    it('a flat card from tokens and two hooks, no shadow, no raw colour, nothing moves', () => {
      const card = rule('.lc-note');
      expect(card).toContain('border-radius: var(--lc-note-radius, var(--lc-radius-card));');
      expect(card).toContain('background: var(--lc-note-bg, var(--lc-surface));');
      expect(card).not.toContain('box-shadow');
      expect(card).toContain('border: 1px solid var(--lc-hairline);');
      expect(rule('.lc-note__example')).toContain('border: 1px solid transparent;');
      expect(rule('.lc-note__body:empty')).toBe('display: none;');
      expect(scss).not.toMatch(/#[0-9a-f]{3,6}\b|rgba?\(/i);
      expect(scss).not.toMatch(/animation|transition|@keyframes/);
    });

    // Since 4.2: the size of running text (14 px, 15 px below 1024 px, on touch and in `roomy`).
    it('the title is as large as the running text around it, at every width', () => {
      expect(rule('.lc-note__title')).toContain('font-size: var(--lc-text);');
    });

    it('on a band it returns to the page\'s roles: the lc-surface marker, which the foundation gives them back', () => {
      const { boundNote, set } = render();
      expect(boundNote.querySelector('.lc-note')?.classList.contains('lc-surface')).toBe(true);
      set((c) => c.title.set('Pflege: 1.312 € im Monat'));
      expect(boundNote.querySelector('.lc-note')?.classList.contains('lc-surface')).toBe(true);
      const foundation = readFileSync(resolve(__dirname, '../../styles/_foundation.scss'), 'utf-8');
      expect(foundation).toContain('.lc-band :is(lc-card, lc-next-step-card)');
    });
  });
});
