import { ComponentFixture, TestBed } from '@angular/core/testing';
import { encapsulateStyle } from '@angular/compiler';
import { compile } from 'sass';
import { resolve } from 'path';
import { PipelineComponent, PipelineStep } from './pipeline.component';

/**
 * 3.64 (request 089, AC-1, AC-2): a horizontal label or caption wider than its
 * column breaks inside the column instead of running into the next step's
 * label (*All Statuses* at 360 px had 2.0 px between two labels, *Horizontal*
 * overlapped by 5.3 px at 320 px). jsdom lays nothing out, so the rule is read
 * from the compiled CSS; the gaps are measured on the stories.
 */
const css = compile(resolve(__dirname, 'pipeline.component.scss')).css;

describe('pipeline: horizontal labels break inside their column (3.64, request 089)', () => {
  // 4.1: with hyphens again; they reach only a word that is wider than its step.
  it('the label and caption of every horizontal line wrap anywhere, a word at a syllable', () => {
    expect(css).toMatch(
      /\n\.lc-pipeline--horizontal \.lc-pipeline__label,\n\.lc-pipeline--horizontal \.lc-pipeline__caption \{\s*overflow-wrap: anywhere;\s*hyphens: auto;\s*\}/,
    );
  });

  it('the rule follows the horizontal text padding and comes before the vertical orientation', () => {
    const rule = css.indexOf('.lc-pipeline--horizontal .lc-pipeline__label,');
    expect(rule).toBeGreaterThan(css.indexOf('.lc-pipeline--horizontal .lc-pipeline__text {'));
    expect(rule).toBeLessThan(css.indexOf('.lc-pipeline--vertical {'));
  });

  it('the vertical orientation gets no wrap rule of its own', () => {
    expect(css).not.toMatch(/\.lc-pipeline--vertical[^{]*\{[^}]*overflow-wrap/);
  });

  it('the progress rule (3.63) keeps its weights', () => {
    expect(css).toMatch(/\.lc-pipeline--progress \.lc-pipeline__label \{[^}]*font-weight: var\(--lc-font-weight-medium\);[^}]*overflow-wrap: anywhere;/);
    // 4.1: hyphens stand once, in the rule of every horizontal line; five steps and more on a phone change only the size.
    expect(css.match(/hyphens: auto/g)).toHaveLength(1);
    expect(css).toMatch(/@media \(max-width: 30rem\) \{\s*\.lc-pipeline--horizontal:has\(\.lc-pipeline__step:nth-child\(5\)\) \.lc-pipeline__label \{\s*font-size: var\(--lc-font-size-2xs\);\s*\}/);
  });
});

/**
 * Without a language the browser has no syllables: a text of one word then breaks into
 * even halves, so no single letter is left on the next line.
 */
describe('pipeline: a word without a language (4.1)', () => {
  const RULE = '.lc-pipeline--horizontal .lc-pipeline__word:not([lang] *) {';

  it('breaks into even halves, on a horizontal line only', () => {
    expect(css).toMatch(/\n\.lc-pipeline--horizontal \.lc-pipeline__word:not\(\[lang\] \*\) \{\s*word-break: break-all;\s*text-wrap: balance;\s*\}/);
    expect(css.split('.lc-pipeline__word')).toHaveLength(2);
    expect(css.indexOf(RULE)).toBeGreaterThan(css.indexOf('.lc-pipeline--horizontal .lc-pipeline__label,'));
    expect(css.indexOf(RULE)).toBeLessThan(css.indexOf('.lc-pipeline--vertical {'));
  });

  it("keeps the language check free of Angular's scope attribute, so `lang` on <html> counts", () => {
    const scoped = encapsulateStyle(css, 'c1');
    expect(scoped).toContain('.lc-pipeline--horizontal[_ngcontent-c1]   .lc-pipeline__word[_ngcontent-c1]:not([lang] *)');
  });

  describe('the class', () => {
    let fixture: ComponentFixture<PipelineComponent>;
    const marked = (): string[] =>
      [...(fixture.nativeElement as HTMLElement).querySelectorAll('.lc-pipeline__word')].map((el) => (el.textContent ?? '').trim());
    const render = (...steps: readonly [label: string, caption?: string][]): void => {
      fixture = TestBed.createComponent(PipelineComponent);
      fixture.componentRef.setInput('steps', steps.map(([label, caption]): PipelineStep => ({ label, caption, status: 'complete' })));
      fixture.detectChanges();
    };

    it('is on a text of one word, label or caption', () => {
      render(['Pflanzung', 'Freigegeben'], ['Offen', 'In Prüfung']);
      expect(marked()).toEqual(['Pflanzung', 'Freigegeben', 'Offen']);
    });

    it('is not on a text with a space, a hyphen or a soft hyphen: it breaks there', () => {
      render(['In Prüfung', 'Soll-Ist'], ['Pflanz\u00ADung', ' Freigegeben ']);
      expect(marked()).toEqual(['Freigegeben']);
    });

    it('changes neither the text nor the order of the elements', () => {
      render(['Planung', 'In Prüfung']);
      const text = (fixture.nativeElement as HTMLElement).querySelector('.lc-pipeline__text');
      expect([...(text?.children ?? [])].map((el) => [el.classList[0], el.textContent])).toEqual([
        ['lc-pipeline__label', 'Planung'],
        ['lc-pipeline__sr-only', ', done'],
        ['lc-pipeline__caption', 'In Prüfung'],
      ]);
    });
  });
});
