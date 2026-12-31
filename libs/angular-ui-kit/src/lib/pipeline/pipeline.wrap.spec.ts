import { ComponentFixture, TestBed } from '@angular/core/testing';
import { encapsulateStyle } from '@angular/compiler';
import { compile } from 'sass';
import { resolve } from 'path';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { PipelineComponent, PipelineStep } from './pipeline.component';

/**
 * 3.64 (request 089, AC-1, AC-2): a horizontal label or caption wider than its
 * column breaks inside the column instead of running into the next step's
 * label (*All Statuses* at 360 px had 2.0 px between two labels, *Horizontal*
 * overlapped by 5.3 px at 320 px). jsdom lays nothing out, so the rule is read
 * from the compiled CSS; the gaps are measured on the stories.
 */
const SHEET = 'pipeline/pipeline.component.scss';
const css = compile(resolve(__dirname, 'pipeline.component.scss')).css;

describe('pipeline: horizontal labels break inside their column (3.64, request 089)', () => {
  // 4.1: with hyphens again; they reach only a word that is wider than its step.
  it('the label and caption of every horizontal line wrap anywhere, a word at a syllable', () => {
    expect(css).toMatch(
      // 4.2: with the kit's limit for enlarged text; at normal text the limit of the text around it, as before.
      /\n\.lc-pipeline--horizontal \.lc-pipeline__label,\n\.lc-pipeline--horizontal \.lc-pipeline__caption \{\s*overflow-wrap: anywhere;\s*hyphens: auto;\s*hyphenate-limit-chars: var\(--_lc-hyphenate-limit, inherit\);\s*\}/,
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
    // 4.2: beside the two rules of a long English word (`__word--long`, below).
    expect(css.match(/\.lc-pipeline__word(?!--long)/g)).toHaveLength(1);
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

    it('says from 8 letters that the word is long (4.2)', () => {
      render(['Construction', 'Released'], ['Preview', 'In construction']);
      expect(
        [...(fixture.nativeElement as HTMLElement).querySelectorAll('.lc-pipeline__word--long')].map((el) => (el.textContent ?? '').trim()),
      ).toEqual(['Construction', 'Released']);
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

/**
 * 4.2: Chromium and Firefox don't hyphenate an English word with a capital, so *Construction* broke before its last
 * letter. In Chromium it gets its hyphen as soon as its first letter is a box of its own, in Firefox it breaks into halves.
 */
describe('pipeline: a long English word (4.2)', () => {
  const LONG = '.lc-pipeline--horizontal .lc-pipeline__word--long:lang(en)';

  it('gets a hyphen, on a horizontal line only', () => {
    expect(valuesOf(SHEET, `${LONG}::first-letter`)).toEqual({ color: 'inherit' });
    const firefox = rulesOf(SHEET).filter((rule) => rule.at === '@supports (-moz-appearance: none)');
    expect(firefox.map((rule) => [rule.selectors, rule.body])).toEqual([[[LONG], { 'word-break': 'break-all', 'text-wrap': 'balance' }]]);
    expect(css.match(/__word--long/g)).toHaveLength(2);
  });
});

/** 4.2: six steps on a phone at 200 % text have 46 px each, a word broke letter by letter. */
describe('pipeline: a horizontal line in a narrow place (4.2)', () => {
  const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;
  const NARROW = /^@container lc-pipeline \(width < 16rem\)$/;
  const PROGRESS = ':host(.lc-pipeline-host--progress)';
  const HORIZONTAL = ':host(.lc-pipeline-host--horizontal)';
  const AUTO = ':host(.lc-pipeline-host--auto)';

  // 4.3: `auto` measures its place too, under a name of its own and before the two others, so the 16rem reach it with enlarged text only.
  it('with enlarged text every horizontal line measures its place, at normal text only the progress line and `auto`', () => {
    const containers = rulesOf(SHEET).filter((rule) => rule.body['container']);
    expect(containers.map((rule) => [rule.at, rule.selectors, rule.body['container']])).toEqual([
      ['', [`${AUTO} > .lc-pipeline-frame`], 'lc-pipeline-auto/inline-size'],
      ['', [`${PROGRESS} > .lc-pipeline-frame`], 'lc-pipeline/inline-size'],
      [expect.stringMatching(ENLARGED), [`${HORIZONTAL} > .lc-pipeline-frame`], 'lc-pipeline/inline-size'],
    ]);
  });

  // The width a container asks for is its least one too. With both at the host, two lines in equal columns
  // widened a page of 360 px by 332 px at 200 % text, and one with `activeStep` was 0 px wide in a flex row.
  // No `max-inline-size` either: it would cut a width of the app's own in a box that scrolls.
  it.each([
    ['with activeStep, at every text size', PROGRESS, ''],
    ['every horizontal line, with enlarged text', HORIZONTAL, ENLARGED],
  ] as const)('%s: the frame asks for 16rem, the host around it gets as narrow as its place', (_, host, at) => {
    expect(valuesOf(SHEET, `${host} > .lc-pipeline-frame`, at)).toEqual({
      container: 'lc-pipeline/inline-size',
      'contain-intrinsic-inline-size': 'min(16rem, 80vw)',
    });
    expect(valuesOf(SHEET, host, at)).toEqual({ display: 'grid', 'grid-template-columns': 'minmax(0, 1fr)' });
  });

  it('the frame is a plain block around the list, the only child of the host', () => {
    const fixture = TestBed.createComponent(PipelineComponent);
    fixture.componentRef.setInput('steps', [{ label: 'Planung', status: 'current' }]);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(Array.from(host.children).map((el) => el.className)).toEqual(['lc-pipeline-frame']);
    expect(Array.from(host.children[0].children).map((el) => el.tagName)).toEqual(['OL']);
    expect(rulesOf(SHEET).filter((rule) => rule.selectors.includes('.lc-pipeline-frame'))).toEqual([]);
  });

  it('stands upright below 16rem, a step that is a button too', () => {
    const at = (selector: string) => valuesOf(SHEET, selector, NARROW);
    expect(at('.lc-pipeline--horizontal')).toEqual({ 'flex-direction': 'column', gap: '0' });
    for (const part of ['step', 'hit']) {
      expect(at(`.lc-pipeline--horizontal .lc-pipeline__${part}`)).toMatchObject({ 'flex-direction': 'row', 'align-items': 'flex-start', gap: 'var(--lc-space-3)' });
    }
    expect(css).not.toContain('.lc-pipeline--progress.lc-pipeline--horizontal');
  });

  it.each([
    ['horizontal', true],
    ['vertical', false],
  ] as const)('a %s line: %s', (orientation, horizontal) => {
    const fixture = TestBed.createComponent(PipelineComponent);
    fixture.componentRef.setInput('steps', [{ label: 'Planung', status: 'current' }]);
    fixture.componentRef.setInput('orientation', orientation);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).classList.contains('lc-pipeline-host--horizontal')).toBe(horizontal);
  });
});

/** 4.3: in a column of 104 px at 200 % text a label had 24 px beside its node, one or two letters a line. */
describe('pipeline: an upright line in a column narrower than 7rem (4.3)', () => {
  const at = (selector: string, place = /^@container lc-pipeline \(width < 7rem\)$/) => valuesOf(SHEET, `.lc-pipeline--horizontal .lc-pipeline__${selector}`, place);

  it('puts the label below its node, over the whole column', () => {
    expect(at('step')).toEqual({ 'inline-size': '100%', 'flex-direction': 'column', gap: 'var(--lc-space-1)', 'padding-bottom': 'var(--lc-space-5)' });
    expect(at('hit')).toEqual({ 'flex-direction': 'column', gap: 'var(--lc-space-1)' });
    expect(at('text')).toEqual({ 'inline-size': '100%', 'padding-top': '0' });
    expect(at('step--last')).toEqual({ 'padding-bottom': '0' });
  });

  it('leads to the next node with a short line that never runs through a label', () => {
    expect(at('connector')).toEqual({ top: 'auto', bottom: 'var(--lc-space-1)', height: 'calc(var(--lc-space-5) - 2 * var(--lc-space-1))' });
  });

  it('stands after the 16rem it narrows down', () => {
    expect(css.indexOf('@container lc-pipeline (width < 7rem)')).toBeGreaterThan(css.indexOf('@container lc-pipeline (width < 16rem)'));
  });
});

/**
 * 4.3: at 200 % text Safari left "Bestands-" 42 px out of a column of 62 px, on top of the next one. The other
 * engines break a syllable that is wider than its line; they don't know the font and don't see the block.
 */
describe('pipeline: a syllable wider than its column in Safari (4.3)', () => {
  const SAFARI = '@supports (font: -apple-system-body)';
  const TEXTS = '.lc-pipeline--horizontal :is(.lc-pipeline__label, .lc-pipeline__caption)';

  it('has two rules for Safari only: the hyphens of normal text, and none where no syllable has room', () => {
    const rules = rulesOf(SHEET).filter((rule) => rule.at.includes('-apple-system-body'));
    expect(rules.map((rule) => [rule.at, rule.selectors, rule.body])).toEqual([
      // `initial` leaves the fallback of `hyphenate(inherit)`: the limit of the text around it, as at normal text.
      [SAFARI, ['.lc-pipeline--horizontal'], { '--_lc-hyphenate-limit': 'initial' }],
      [`${SAFARI} @container lc-pipeline (width < 3.25rem)`, [TEXTS], { hyphens: 'manual' }],
    ]);
    expect(css.match(/hyphens: manual/g)).toHaveLength(1);
  });

  it('stands after the hyphens it takes back, which weigh the same', () => {
    expect(css.indexOf('hyphens: manual')).toBeGreaterThan(css.indexOf('hyphens: auto'));
  });

  it("reaches the texts with Angular's scope too", () => {
    expect(encapsulateStyle(css, 'c1')).toMatch(/\.lc-pipeline--horizontal\[_ngcontent-c1\]\s+:is\(\.lc-pipeline__label\[_ngcontent-c1\],\s*\.lc-pipeline__caption\[_ngcontent-c1\]\)/);
  });
});

/** 4.3: five steps in two cards side by side on a phone widened the page by 84 px. */
describe('pipeline: orientation="auto" (4.3)', () => {
  const OVER = /^@container style\(--_lc-pipeline-over: 1px\)$/;
  const render = (inputs: Record<string, unknown>): { host: HTMLElement; list: HTMLElement } => {
    const fixture = TestBed.createComponent(PipelineComponent);
    fixture.componentRef.setInput('steps', ['Planung', 'Pflanzung', 'Abnahme'].map((label): PipelineStep => ({ label, status: 'pending' })));
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    return { host, list: host.querySelector('ol') as HTMLElement };
  };

  it('is a horizontal line that knows how many nodes it has', () => {
    const { host, list } = render({ orientation: 'auto' });
    expect([...host.classList].sort()).toEqual(['lc-pipeline-host--auto', 'lc-pipeline-host--horizontal']);
    expect([...list.classList].sort()).toEqual(['lc-pipeline', 'lc-pipeline--auto', 'lc-pipeline--horizontal', 'lc-pipeline--size-md']);
    expect(list.style.getPropertyValue('--_n')).toBe('3');
  });

  it.each(['horizontal', 'vertical'] as const)('%s has neither the class nor the number', (orientation) => {
    const { host, list } = render({ orientation });
    expect(host.classList).not.toContain('lc-pipeline-host--auto');
    expect([...list.classList].sort()).toEqual(['lc-pipeline', `lc-pipeline--${orientation}`, 'lc-pipeline--size-md'].sort());
    expect(list.hasAttribute('style')).toBe(false);
  });

  it('with `activeStep` it is the progress line, as `horizontal`', () => {
    const [auto, horizontal] = (['auto', 'horizontal'] as const).map((orientation) => {
      const { host } = render({ orientation, activeStep: 1 });
      return [host.className, host.innerHTML];
    });
    expect(auto).toEqual(horizontal);
  });

  // With the node alone (28 px) five steps just fitted in 172 px, with labels of 28 px.
  it('compares the room of the steps and gaps with the place, in the sheet; a step has room for a finger', () => {
    expect(valuesOf(SHEET, '.lc-pipeline--auto')).toMatchObject({
      'flex-wrap': 'wrap',
      '--_lc-pipeline-over': 'clamp(0px, (var(--_n) * max(var(--lc-pipeline-node-size), 2.75rem) + (var(--_n) - 1) * var(--lc-pipeline-gap) - 100cqi) * 1000, 1px)',
    });
  });

  it('stands upright where they don\'t fit, as below 16rem, every step in a line of its own', () => {
    const narrow = (part: string) => valuesOf(SHEET, `.lc-pipeline--horizontal .lc-pipeline__${part}`, /^@container lc-pipeline \(width < 16rem\)$/);
    const over = (part: string) => valuesOf(SHEET, `.lc-pipeline--auto .lc-pipeline__${part}`, OVER);
    expect(over('step')).toEqual({ ...narrow('step'), flex: '0 0 100%' });
    for (const part of ['hit', 'connector', 'text']) expect(over(part)).toEqual(narrow(part));
  });

  it('below 7rem its label stands below the node too', () => {
    const below = /^@container style\(--_lc-pipeline-over: 1px\) @container lc-pipeline-auto \(width < 7rem\)$/;
    for (const part of ['step', 'hit', 'connector', 'text']) {
      expect(valuesOf(SHEET, `.lc-pipeline--auto .lc-pipeline__${part}`, below)).toEqual(
        valuesOf(SHEET, `.lc-pipeline--horizontal .lc-pipeline__${part}`, /^@container lc-pipeline \(width < 7rem\)$/),
      );
    }
  });
});

/** Without background graphics a sheet showed the labels of the steps only: the state is in the grounds. */
describe('pipeline: on paper (4.3)', () => {
  it.each(['.lc-pipeline__node', '.lc-pipeline__connector'])('%s is printed without background graphics too', (selector) => {
    expect(valuesOf(SHEET, selector, /^@media print$/)).toEqual({ 'print-color-adjust': 'exact' });
  });
});
