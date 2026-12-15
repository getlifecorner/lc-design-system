import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { computeAccessibleName } from 'dom-accessibility-api';
import { MarkdownComponent } from './markdown.component';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * 3.61 (request 085, F-5): an indented list line under a list item is a
 * nested list inside that item, after its text (model output nests lists
 * routinely). Markdown without indented list lines renders byte-identical.
 */
describe('lc-markdown nested lists (085 F-5)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [MarkdownComponent], providers: [provideHttpClient(withXhr())] });
  });

  const render = (content: string, inputs: Record<string, unknown> = {}) => {
    const fixture = TestBed.createComponent(MarkdownComponent);
    fixture.componentRef.setInput('content', content);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };
  /** The parsed HTML part, task ids normalised (the instance number varies). */
  const html = (content: string, inputs: Record<string, unknown> = {}) =>
    (render(content, inputs).querySelector('.lc-markdown > div') as HTMLElement).innerHTML.replace(
      /lc-md-\d+-task/g,
      'lc-md-N-task'
    );

  const AC16 =
    '- Personal: +120.000 €\n- Externe Beratung: +61.000 €\n  - davon Rechenzentrum 2027: 48.000 €';
  const AC16_HTML =
    '<ul><li>Personal: +120.000 €</li><li>Externe Beratung: +61.000 €' +
    '<ul><li>davon Rechenzentrum 2027: 48.000 €</li></ul></li></ul>';

  it('a 2-space indented line is a list inside the item before it, no „- “ text left', () => {
    expect(html(AC16)).toBe(AC16_HTML);
    const el = render(AC16);
    const nested = el.querySelector('ul > li > ul > li') as HTMLElement;
    expect(nested.textContent).toBe('davon Rechenzentrum 2027: 48.000 €');
    expect(nested.parentElement?.parentElement?.firstChild?.textContent).toBe('Externe Beratung: +61.000 €');
    expect(el.textContent).not.toMatch(/- davon/);
  });

  it('4 spaces and a tab nest the same way (a tab = 4)', () => {
    expect(html(AC16.replace('  - davon', '    - davon'))).toBe(AC16_HTML);
    expect(html(AC16.replace('  - davon', '\t- davon'))).toBe(AC16_HTML);
  });

  it('three levels, siblings on a level, back-out to level 1', () => {
    expect(html('- a\n  - b\n    - c\n    - d\n  - e\n- f')).toBe(
      '<ul><li>a<ul><li>b<ul><li>c</li><li>d</li></ul></li><li>e</li></ul></li><li>f</li></ul>'
    );
  });

  it('a line between two levels stays on the deeper one (still inside the item)', () => {
    expect(html('- a\n    - b\n  - c')).toBe('<ul><li>a<ul><li>b</li><li>c</li></ul></li></ul>');
  });

  it('one space is not deeper: a sibling', () => {
    expect(html('- a\n - b')).toBe('<ul><li>a</li><li>b</li></ul>');
  });

  it('the nested type follows its own marker: ol in ul, ul in ol, a new list on a type switch', () => {
    expect(html('- a\n  1. one\n  2. two')).toBe('<ul><li>a<ol><li>one</li><li>two</li></ol></li></ul>');
    expect(html('1. one\n   - x\n2. two')).toBe('<ol><li>one<ul><li>x</li></ul></li><li>two</li></ol>');
    expect(html('- a\n  - x\n  1. y')).toBe('<ul><li>a<ul><li>x</li></ul><ol><li>y</li></ol></li></ul>');
  });

  it('inline formatting works in nested items', () => {
    const el = render('- a\n  - **b** `c` [d](https://example.com)');
    const nested = el.querySelector('li li') as HTMLElement;
    expect(nested.querySelector('strong')?.textContent).toBe('b');
    expect(nested.querySelector('code')?.textContent).toBe('c');
    expect(nested.querySelector('a')?.getAttribute('href')).toBe('https://example.com');
  });

  for (const sanitize of [true, false]) {
    it(`nested task items keep their checkbox and name, ids in document order (sanitize=${sanitize})`, () => {
      const el = render('- [ ] First\n\n- [ ] Ship the release\n  - [x] Changelog written\n  - Plain note', {
        sanitize,
      });
      const boxes = Array.from(el.querySelectorAll<HTMLElement>('[role="checkbox"]'));
      expect(boxes.map((box) => computeAccessibleName(box))).toEqual([
        'First',
        'Ship the release',
        'Changelog written',
      ]);
      const ids = boxes.map((box) => box.getAttribute('aria-labelledby') as string);
      expect(ids.map((id) => id.replace(/^lc-md-\d+-/, ''))).toEqual(['task-0', 'task-1', 'task-2']);
      for (const [i, box] of boxes.entries()) expect(box.nextElementSibling?.id).toBe(ids[i]);
      const parent = boxes[1].parentElement as HTMLElement;
      expect(parent.classList.contains('lc-markdown__task-item')).toBe(true);
      expect(parent.lastElementChild?.tagName).toBe('UL');
      expect(parent.lastElementChild?.children.length).toBe(2);
      expect(boxes[2].getAttribute('aria-checked')).toBe('true');
    });
  }

  it('ol markers never become tasks (as at column 0)', () => {
    expect(html('- a\n  1. [x] b')).toBe('<ul><li>a<ol><li>[x] b</li></ol></li></ul>');
  });

  it('a nested list is a block of its own: a paragraph after a blank line stays a paragraph', () => {
    expect(html(`${AC16}\n\nSumme: 181.000 €`)).toBe(`${AC16_HTML}\n<p>Summe: 181.000 €</p>`);
  });

  // The HTML of markdown without indented list lines, as before 3.61 (quirks
  // included: those are separate faults, not this change's).
  const UNCHANGED: [string, string][] = [
    ['- a\n- b\n* c', '<ul><li>a</li>\n<li>b</li>\n<li>c</li></ul>'],
    ['1. one\n2. two\n10. ten', '<ol><li>one</li>\n<li>two</li>\n<li>ten</li></ol>'],
    [
      '- [x] Done\n- [ ] Open\n- Plain',
      '<ul><li class="lc-markdown__task-item"><span class="lc-markdown__checkbox lc-markdown__checkbox--checked" role="checkbox" aria-checked="true" aria-disabled="true" aria-labelledby="lc-md-N-task-0"></span><span class="lc-markdown__task-label" id="lc-md-N-task-0">Done</span></li>\n' +
        '<li class="lc-markdown__task-item"><span class="lc-markdown__checkbox" role="checkbox" aria-checked="false" aria-disabled="true" aria-labelledby="lc-md-N-task-1"></span><span class="lc-markdown__task-label" id="lc-md-N-task-1">Open</span></li>\n' +
        '<li>Plain</li></ul>',
    ],
    ['Paragraph\n  - not an item\n    1. nor this', '<p>Paragraph<br>  - not an item<br>    1. nor this</p>'],
    ['  - lead\n\n- a', '<p>- lead</p>\n<ul><li>a</li></ul>'],
    [
      '> - quoted\n\n---\n\n- a **b** `c` [d](https://e.example)',
      '<blockquote>- quoted</blockquote>\n<hr>\n<ul><li>a <strong>b</strong> <code>c</code> <a href="https://e.example" target="_self" rel="noopener">d</a></li></ul>',
    ],
  ];

  for (const [i, [md, expected]] of UNCHANGED.entries()) {
    it(`without indented list lines the HTML is unchanged (#${i + 1})`, () => {
      expect(html(md)).toBe(expected);
      expect(html(md, { sanitize: false })).toBe(expected);
    });
  }

  it('axe: no violations (list, listitem)', async () => {
    const el = render('- a\n  - b\n    1. c\n- [ ] d\n  - [x] e\n- f');
    expect(violations(await audit(el))).toEqual([]);
  });
});
