import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { MarkdownComponent } from './markdown.component';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * 3.62 (request 086, 085-s1 / 085-s2): a list needs no blank line before or
 * after it. `- a` directly followed by `1. b` opens an ol; a list right after a
 * paragraph line ends the paragraph (no <br> inside the list, no list in a p);
 * text after a list and a blank line is a paragraph.
 */
describe('lc-markdown lists without blank lines (086)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [MarkdownComponent], providers: [provideHttpClient(withXhr())] });
  });

  const render = (content: string, inputs: Record<string, unknown> = {}) => {
    const fixture = TestBed.createComponent(MarkdownComponent);
    fixture.componentRef.setInput('content', content);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('.lc-markdown > div') as HTMLElement;
  };
  /** Parsed HTML, task ids normalised (the instance number varies). */
  const html = (content: string, inputs: Record<string, unknown> = {}) =>
    render(content, inputs).innerHTML.replace(/lc-md-\d+-task/g, 'lc-md-N-task');
  /** Element structure only: tags and their order, whitespace ignored (AC-4). */
  const shape = (el: Element): string =>
    Array.from(el.children)
      .map((c) => `${c.tagName.toLowerCase()}${c.children.length ? `(${shape(c)})` : ''}`)
      .join(' ');
  /** No `<br>` or other non-`li` child in a list, no list in a p, no empty p (AC-2). */
  const clean = (el: Element) => {
    expect(el.querySelectorAll('ul > :not(li), ol > :not(li)').length).toBe(0);
    expect(el.querySelectorAll('p ul, p ol').length).toBe(0);
    expect(el.querySelectorAll('p:empty').length).toBe(0);
  };

  const TASK =
    '<li class="lc-markdown__task-item"><span class="lc-markdown__checkbox" role="checkbox" aria-checked="false" aria-disabled="true" aria-labelledby="lc-md-N-task-0"></span><span class="lc-markdown__task-label" id="lc-md-N-task-0">a</span></li>';

  const AC1: [string, string][] = [
    ['- a\n1. b', '<ul><li>a</li></ul>\n<ol><li>b</li></ol>'],
    ['* a\n1. b', '<ul><li>a</li></ul>\n<ol><li>b</li></ol>'],
    ['- [ ] a\n1. b', `<ul>${TASK}</ul>\n<ol><li>b</li></ol>`],
    ['- a\n1. b\n- c', '<ul><li>a</li></ul>\n<ol><li>b</li>\n</ol><ul><li>c</li></ul>'],
    ['1. a\n- b', '<ol><li>a</li>\n</ol><ul><li>b</li></ul>'],
  ];

  const AC2: [string, string][] = [
    ['Intro:\n- a\n- b', '<p>Intro:</p>\n<ul><li>a</li>\n<li>b</li></ul>'],
    ['Intro:\n1. a\n2. b', '<p>Intro:</p>\n<ol><li>a</li>\n<li>b</li></ol>'],
    ['l1\nl2\n- a', '<p>l1<br>l2</p>\n<ul><li>a</li></ul>'],
    ['Intro\n- a\n  - b', '<p>Intro</p>\n<ul><li>a<ul><li>b</li></ul></li></ul>'],
    ['Intro\n- [ ] a', `<p>Intro</p>\n<ul>${TASK}</ul>`],
  ];

  for (const sanitize of [true, false]) {
    for (const [md, expected] of AC1) {
      it(`AC-1 ${JSON.stringify(md)}: a list per marker kind, no „1. b“ text (sanitize=${sanitize})`, () => {
        expect(html(md, { sanitize })).toBe(expected);
        expect(render(md, { sanitize }).textContent).not.toMatch(/\d\. /);
      });
    }
    for (const [md, expected] of AC2) {
      it(`AC-2 ${JSON.stringify(md)}: the paragraph ends before the list (sanitize=${sanitize})`, () => {
        expect(html(md, { sanitize })).toBe(expected);
        clean(render(md, { sanitize }));
      });
    }
    it(`AC-3 a paragraph after a flat list and a blank line is a p (sanitize=${sanitize})`, () => {
      expect(html('- a\n\npara', { sanitize })).toBe('<ul><li>a</li>\n</ul>\n<p>para</p>');
      expect(html('1. a\n\npara', { sanitize })).toBe('<ol><li>a</li>\n</ol>\n<p>para</p>');
      expect(html('- a\n- b\n\npara\nline 2', { sanitize })).toBe(
        '<ul><li>a</li>\n<li>b</li>\n</ul>\n<p>para<br>line 2</p>'
      );
    });
  }

  it('AC-4: without a blank line the elements and their order equal those with one', () => {
    const pairs: [string, string][] = [
      ['- a\n1. b', '- a\n\n1. b'],
      ['- a\n1. b\n- c', '- a\n\n1. b\n\n- c'],
      ['Intro:\n- a\n- b\n\npara', 'Intro:\n\n- a\n- b\n\npara'],
      ['Intro:\n1. a\n2. b', 'Intro:\n\n1. a\n2. b'],
      ['l1\nl2\n- a', 'l1\nl2\n\n- a'],
      ['Intro\n- a\n  - b', 'Intro\n\n- a\n  - b'],
      ['Intro\n- [ ] a\n- [x] b', 'Intro\n\n- [ ] a\n- [x] b'],
      ['Intro\n- a\n\npara', 'Intro\n\n- a\n\npara'],
    ];
    for (const [tight, loose] of pairs) {
      expect(shape(render(tight))).toBe(shape(render(loose)));
    }
    expect(shape(render('Intro:\n- a\n1. b\n\npara'))).toBe('p ul(li) ol(li) p');
  });

  it('AC-4: the lazy continuation of a list item is not changed in meaning', () => {
    expect(html('- a\ntext')).toBe('<ul><li>a</li>\n</ul>text');
  });

  it('AC-4: highlightChanges marks the changed li of a list after a paragraph line', () => {
    const el = (render('Offene Punkte:\n- Zeitraum prüfen\n- Summen bestätigen', {
      highlightChanges: true,
      previousContent: 'Offene Punkte:\n- Zeitraum prüfen\n- Auszug importieren',
    }).closest('.lc-markdown') as HTMLElement);
    const changed = Array.from(el.querySelectorAll('.lc-markdown__block--changed'));
    expect(changed.map((c) => c.tagName)).toEqual(['LI']);
    expect(changed[0].textContent).toContain('Summen bestätigen');
  });

  it('AC-5: a list that ends the text, or is followed by a blank line and a block, keeps its HTML', () => {
    expect(html('- a\n\n# H')).toBe('<ul><li>a</li>\n</ul>\n<h1 id="h">H</h1>');
    expect(html('- a\n\n- b')).toBe('<ul><li>a</li>\n</ul>\n<ul><li>b</li></ul>');
    expect(html('- a\n\n')).toBe('<ul><li>a</li>\n</ul>');
    expect(html('- a\n\n\npara')).toBe('<ul><li>a</li>\n</ul>\n<p>para</p>');
  });

  it('axe: no violations (list, listitem)', async () => {
    const host = render('Intro:\n- a\n1. b\n- [ ] c\n\npara\n1. d').parentElement as HTMLElement;
    expect(violations(await audit(host))).toEqual([]);
  });
});
