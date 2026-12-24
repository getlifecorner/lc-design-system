import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RichTextEditorComponent, ToolbarAction } from './rich-text-editor.component';
import { type AxeOutcome, LABEL_IN_NAME as RULE, audit, computedName, installFakeCanvas, outcome, outcomeFor, violations } from '../../testing/axe-jsdom';

/**
 * Request 015 (AS-33, AC-1, AC-2, AC-5, AC-8): the toolbar buttons under
 * axe-core 4.14. A label with letters or digits that the title lacks is
 * appended ("Heading 1, H1"); symbol labels keep the title, and axe leaves
 * them undecided (single letters, punctuation, emoji: "incomplete").
 */
describe('RichTextEditorComponent — axe-core 4.14 (AS-33)', () => {
  let fixture: ComponentFixture<RichTextEditorComponent>;
  let restoreCanvas: () => void;

  beforeAll(() => {
    restoreCanvas = installFakeCanvas();
  });

  afterAll(() => {
    restoreCanvas();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RichTextEditorComponent] }).compileComponents();
  });

  async function render(inputs: Record<string, unknown> = {}): Promise<HTMLElement> {
    fixture = TestBed.createComponent(RichTextEditorComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const buttons = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLButtonElement>('.lc-rich-text-editor__toolbar-btn'));

  /** The default toolbar in order (4.0: glyphs, no visible text): the name is the title, the rule has nothing to compare. */
  const EN: readonly [ToolbarAction, string, string, AxeOutcome | 'not violation'][] = [
    ['bold', '', 'Bold', 'not violation'],
    ['italic', '', 'Italic', 'not violation'],
    ['underline', '', 'Underline', 'not violation'],
    ['strikethrough', '', 'Strikethrough', 'not violation'],
    ['h1', '', 'Heading 1', 'not violation'],
    ['h2', '', 'Heading 2', 'not violation'],
    ['h3', '', 'Heading 3', 'not violation'],
    ['ul', '', 'Unordered List', 'not violation'],
    ['ol', '', 'Ordered List', 'not violation'],
    ['blockquote', '', 'Blockquote', 'not violation'],
    ['code', '', 'Inline Code', 'not violation'],
    ['codeblock', '', 'Code Block', 'not violation'],
    ['link', '', 'Insert Link', 'not violation'],
    ['hr', '', 'Horizontal Rule', 'not violation'],
  ];

  it('names the default toolbar as designed (EN), title equal to the name', async () => {
    const root = await render();
    const toolbar = buttons(root);
    // 4.0: the glyphs are icons, so the buttons carry no visible text.
    expect(toolbar.map((b) => b.textContent?.trim())).toEqual(EN.map((r) => r[1]));
    expect(toolbar.map((b) => computedName(root, b))).toEqual(EN.map((r) => r[2]));
    // AC-8: the tooltip is the name, so there is no description repeating it.
    for (const b of toolbar) expect(b.title).toBe(b.getAttribute('aria-label'));
    const results = await audit(root);
    expect(violations(results)).toEqual([]);
    toolbar.forEach((b, i) => {
      const expected = EN[i]?.[3];
      if (expected === 'not violation') expect(outcomeFor(results, RULE, b)).not.toBe('violation');
      else expect(outcomeFor(results, RULE, b)).toBe(expected);
    });
  });

  it('names German titles as they are, the glyph carries no text (DE, AC-5, 4.0)', async () => {
    const root = await render({
      toolbar: { actions: ['bold', 'h1', 'h2', 'ul', 'ol'] },
      actionTitles: { bold: 'Fett', h1: 'Überschrift 1', h2: 'Überschrift 2', ul: 'Aufzählung', ol: 'Nummerierte Liste' },
    });
    const toolbar = buttons(root);
    expect(toolbar.map((b) => computedName(root, b))).toEqual(['Fett', 'Überschrift 1', 'Überschrift 2', 'Aufzählung', 'Nummerierte Liste']);
    const results = await audit(root);
    expect(violations(results)).toEqual([]);
    expect(outcomeFor(results, RULE, toolbar[1] as Element)).not.toBe('violation');
    expect(outcomeFor(results, RULE, toolbar[4] as Element)).not.toBe('violation');
  });

  it('keeps a title that already contains the label', async () => {
    const root = await render({ toolbar: { actions: ['h1'] }, actionTitles: { h1: 'H1 heading' } });
    expect(buttons(root)[0]?.getAttribute('aria-label')).toBe('H1 heading');
  });

  it('fails label-content-name-mismatch with the pre-3.11.5 names (negative control, AC-2)', async () => {
    const root = await render({ toolbar: { actions: ['h1', 'ol'] } });
    const [h1, ol] = buttons(root);
    if (!h1 || !ol) throw new Error('no toolbar buttons');
    // 4.0: a glyph has no visible text, so a name that differs from it is no mismatch;
    // a visible text that the name lacks still is one.
    h1.textContent = 'H1';
    ol.textContent = '1.';
    h1.setAttribute('aria-label', 'Heading 1');
    ol.setAttribute('aria-label', 'Ordered List');
    const results = await audit(root);
    expect(outcome(results, RULE)).toBe('violation');
    expect(results.violations.map((v) => v.id)).toEqual([RULE]);
    expect(outcomeFor(results, RULE, h1)).toBe('violation');
    expect(outcomeFor(results, RULE, ol)).toBe('violation');
  });
});
