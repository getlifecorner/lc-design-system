import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { computeAccessibleName } from 'dom-accessibility-api';
import { MarkdownComponent } from './markdown.component';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * 3.61 (request 085, F-4, WCAG 4.1.2): every task-list checkbox has a name,
 * the text of its item. The checkbox points at its label span with
 * `aria-labelledby`; the span's id is the parser's own `[\w-]` token, unique
 * per instance and per render, and it survives the sanitizer (which drops
 * `id`) as well as `sanitize=false`.
 */
describe('lc-markdown task-list checkbox names (085 F-4)', () => {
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
  const boxes = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>('[role="checkbox"]'));
  const TASKS = '- [ ] Write documentation\n- [x] Completed item';

  for (const sanitize of [true, false]) {
    describe(`sanitize=${sanitize}`, () => {
      it('names each checkbox by its label span, state and disabled kept', () => {
        const el = render(TASKS, { sanitize });
        const [open, done] = boxes(el);
        expect(computeAccessibleName(open)).toBe('Write documentation');
        expect(computeAccessibleName(done)).toBe('Completed item');
        expect(open.getAttribute('aria-checked')).toBe('false');
        expect(done.getAttribute('aria-checked')).toBe('true');
        for (const box of [open, done]) {
          expect(box.getAttribute('aria-disabled')).toBe('true');
          expect(box.hasAttribute('aria-label')).toBe(false);
          expect(box.childNodes.length).toBe(0);
          const label = box.nextElementSibling as HTMLElement;
          expect(label.classList.contains('lc-markdown__task-label')).toBe(true);
          expect(label.id).toMatch(/^[\w-]+$/);
          expect(box.getAttribute('aria-labelledby')).toBe(label.id);
        }
      });

      it('a label with a link: the name is the whole text, the link stays a link', () => {
        const el = render('- [ ] Read [the guide](https://example.com/guide) first', { sanitize });
        const [box] = boxes(el);
        expect(computeAccessibleName(box)).toBe('Read the guide first');
        const link = el.querySelector('.lc-markdown__task-label a') as HTMLAnchorElement;
        expect(link.getAttribute('href')).toBe('https://example.com/guide');
        expect(link.closest('[role="checkbox"]')).toBeNull();
      });
    });
  }

  it('two equal texts in one render get distinct ids', () => {
    const el = render('- [ ] Same\n- [ ] Same');
    const ids = boxes(el).map((box) => box.getAttribute('aria-labelledby'));
    expect(new Set(ids).size).toBe(2);
    expect(boxes(el).map((box) => computeAccessibleName(box))).toEqual(['Same', 'Same']);
  });

  it('two instances on one page never share an id', () => {
    const a = render(TASKS);
    const b = render(TASKS);
    const page = document.body.appendChild(document.createElement('div'));
    page.append(a, b);
    const ids = [...boxes(a), ...boxes(b)].map((box) => box.getAttribute('aria-labelledby') as string);
    expect(new Set(ids).size).toBe(4);
    for (const id of ids) expect(document.querySelectorAll(`#${id}`).length).toBe(1);
    expect(boxes(b).map((box) => computeAccessibleName(box))).toEqual(['Write documentation', 'Completed item']);
    page.remove();
  });

  it('ids come back in every HTML part around a code block, and with change highlights', () => {
    const el = render('- [ ] Before\n\n```ts\nconst a = 1;\n```\n\n- [x] After');
    expect(boxes(el).map((box) => computeAccessibleName(box))).toEqual(['Before', 'After']);

    const host = render('- [ ] One\n- [x] Two', { highlightChanges: true, previousContent: '- [ ] One' });
    expect(host.querySelector('.lc-markdown__block--changed')).not.toBeNull();
    expect(boxes(host).map((box) => computeAccessibleName(box))).toEqual(['One', 'Two']);
  });

  it('source text cannot forge a label id', () => {
    const el = render('- [ ] x" id="evil\n\naria-labelledby="lc-md-1-task-0"></span><span class="lc-markdown__task-label">');
    expect(el.querySelector('#evil')).toBeNull();
    expect(el.querySelectorAll('.lc-markdown__task-label[id]').length).toBe(1);
  });

  it('axe: no violations (aria-toggle-field-name)', async () => {
    const el = render(`${TASKS}\n- [ ] Read [the guide](https://example.com)`);
    expect(violations(await audit(el))).toEqual([]);
  });
});
