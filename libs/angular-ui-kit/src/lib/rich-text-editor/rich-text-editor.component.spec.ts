import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { resolve } from 'path';
import { compile } from 'sass';
import { valuesOf } from '../../testing/css-rules';
import { RichTextEditorComponent } from './rich-text-editor.component';

/** Writes a value the way a form does: the `value` model, then the view. */
function writeValue(fixture: ComponentFixture<RichTextEditorComponent>, value: string | null) {
  fixture.componentRef.setInput('value', value);
  fixture.detectChanges();
}

@Component({
  standalone: true,
  imports: [RichTextEditorComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<lc-rich-text-editor [formControl]="control" [mode]="mode()" />`,
})
class FormHost {
  control = new FormControl('# Hello **world**');
  mode = signal<'rich' | 'markdown' | 'split'>('rich');
}

describe('RichTextEditorComponent', () => {
  let component: RichTextEditorComponent;
  let fixture: ComponentFixture<RichTextEditorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RichTextEditorComponent, FormHost],
    }).compileComponents();

    fixture = TestBed.createComponent(RichTextEditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Basic Structure', () => {
    it('should render the editor container', () => {
      const el = fixture.debugElement.query(By.css('.lc-rich-text-editor'));
      expect(el).toBeTruthy();
    });

    it('should render the toolbar', () => {
      const toolbar = fixture.debugElement.query(By.css('.lc-rich-text-editor__toolbar'));
      expect(toolbar).toBeTruthy();
    });

    it('should render toolbar action buttons', () => {
      const buttons = fixture.debugElement.queryAll(By.css('.lc-rich-text-editor__toolbar-btn'));
      expect(buttons.length).toBeGreaterThan(0);
    });

    it('should render mode toggle buttons', () => {
      const modes = fixture.debugElement.queryAll(By.css('.lc-rich-text-editor__mode-btn'));
      expect(modes.length).toBe(3);
    });

    it('should show word count footer by default', () => {
      const footer = fixture.debugElement.query(By.css('.lc-rich-text-editor__footer'));
      expect(footer).toBeTruthy();
    });
  });

  describe('Modes', () => {
    it('should default to rich mode', () => {
      const richArea = fixture.debugElement.query(By.css('.lc-rich-text-editor__rich'));
      expect(richArea).toBeTruthy();
    });

    it('should switch to markdown mode', () => {
      const mdBtn = fixture.debugElement.queryAll(By.css('.lc-rich-text-editor__mode-btn'))[1];
      mdBtn.nativeElement.click();
      fixture.detectChanges();

      const textarea = fixture.debugElement.query(By.css('.lc-rich-text-editor__textarea'));
      expect(textarea).toBeTruthy();
    });

    it('should switch to split mode', () => {
      const splitBtn = fixture.debugElement.queryAll(By.css('.lc-rich-text-editor__mode-btn'))[2];
      splitBtn.nativeElement.click();
      fixture.detectChanges();

      const split = fixture.debugElement.query(By.css('.lc-rich-text-editor__split'));
      expect(split).toBeTruthy();
    });

    it('should highlight active mode button', () => {
      const richBtn = fixture.debugElement.queryAll(By.css('.lc-rich-text-editor__mode-btn'))[0];
      expect(richBtn.nativeElement.classList.contains('active')).toBe(true);
    });
  });

  describe('Markdown Input', () => {
    beforeEach(() => {
      // Switch to markdown mode
      const mdBtn = fixture.debugElement.queryAll(By.css('.lc-rich-text-editor__mode-btn'))[1];
      mdBtn.nativeElement.click();
      fixture.detectChanges();
    });

    it('should accept text input in markdown mode', () => {
      const textarea = fixture.debugElement.query(By.css('.lc-rich-text-editor__textarea'));
      textarea.nativeElement.value = 'Hello World';
      textarea.nativeElement.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(component['wordCount']()).toBe(2);
    });

    it('should emit valueChange on input', () => {
      const emitted = jest.fn(); component.value.subscribe(emitted);
      const textarea = fixture.debugElement.query(By.css('.lc-rich-text-editor__textarea'));
      textarea.nativeElement.value = 'Test content';
      textarea.nativeElement.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(emitted).toHaveBeenCalledWith('Test content');
    });

    it('should show word count', () => {
      const textarea = fixture.debugElement.query(By.css('.lc-rich-text-editor__textarea'));
      textarea.nativeElement.value = 'one two three four five';
      textarea.nativeElement.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(component['wordCount']()).toBe(5);
    });

    it('should show character count', () => {
      const textarea = fixture.debugElement.query(By.css('.lc-rich-text-editor__textarea'));
      textarea.nativeElement.value = 'hello';
      textarea.nativeElement.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(component['charCount']()).toBe(5);
    });
  });

  describe('Markdown to HTML', () => {
    it('should convert headings', () => {
      writeValue(fixture, '# Title\n## Subtitle');
      expect(component['renderedHtml']()).toContain('<h1>Title</h1>');
      expect(component['renderedHtml']()).toContain('<h2>Subtitle</h2>');
    });

    it('should convert bold text', () => {
      writeValue(fixture, '**bold**');
      expect(component['renderedHtml']()).toContain('<strong>bold</strong>');
    });

    it('should convert italic text', () => {
      writeValue(fixture, '*italic*');
      expect(component['renderedHtml']()).toContain('<em>italic</em>');
    });

    it('should convert inline code', () => {
      writeValue(fixture, '`code`');
      expect(component['renderedHtml']()).toContain('<code>code</code>');
    });

    it('should convert links', () => {
      writeValue(fixture, '[link](http://example.com)');
      expect(component['renderedHtml']()).toContain('<a href="http://example.com">link</a>');
    });

    it('should convert horizontal rules', () => {
      writeValue(fixture, '---');
      expect(component['renderedHtml']()).toContain('<hr>');
    });

    it('should convert blockquotes', () => {
      writeValue(fixture, '> quote');
      expect(component['renderedHtml']()).toContain('<blockquote>quote</blockquote>');
    });

    it('should convert strikethrough', () => {
      writeValue(fixture, '~~deleted~~');
      expect(component['renderedHtml']()).toContain('<del>deleted</del>');
    });

    // 4.0: the lines of a numbered list stood on their own, outside any list (axe `listitem`).
    it('makes a list of its own from numbered lines, from the number they start with', () => {
      writeValue(fixture, '- a\n- **b**\n\n1. c\n2. d\n\n5. e');
      expect(component['renderedHtml']().replace(/&#10;/g, '')).toBe(
        '<ul><li>a</li><li><strong>b</strong></li></ul><ol><li>c</li><li>d</li></ol><ol start="5"><li>e</li></ol>',
      );
    });

    it('leaves what stands in code as it is', () => {
      writeValue(fixture, '```\n# no heading\n- no list\n```\n\nWrite `**x**` or `- y`.');
      expect(component['renderedHtml']().replace(/&#10;/g, '\n')).toContain('<code class="language-"># no heading\n- no list\n</code>');
      expect(component['renderedHtml']()).toContain('<p>Write <code>**x**</code> or <code>- y</code>.</p>');
    });

    it('a line that starts with bold text or a link is a paragraph too', () => {
      writeValue(fixture, '**First** line\n[Link](https://example.com) and text');
      expect(component['renderedHtml']()).toContain('<p><strong>First</strong> line</p>');
      expect(component['renderedHtml']()).toContain('<p><a href="https://example.com">Link</a> and text</p>');
    });
  });

  // 4.0: the text is written as HTML, without a scope attribute, so its rules need `::ng-deep`.
  it('gives the text the look of lc-markdown in the rich area and in the preview', () => {
    const flat = (file: string) => compile(resolve(__dirname, file)).css.replace(/\s+/g, ' ');
    const [css, markdown] = [flat('rich-text-editor.component.scss'), flat('../markdown/markdown.component.scss')];
    const [rich, preview] = ['rich', 'split-preview'].map((area) => `:host ::ng-deep .lc-rich-text-editor__${area}`);
    for (const [element, look] of [
      ['ul', 'list-style: disc;'],
      ['ol', 'list-style: decimal;'],
      ['blockquote', 'margin: 1rem 0; padding: 0.625rem 0.875rem; border-radius: var(--lc-radius-badge); background-color: var(--lc-sunken); color: var(--lc-ink-2);'],
      ['strong', 'font-weight: var(--lc-font-weight-semibold);'],
    ]) {
      expect(css).toContain(`${rich} ${element}, ${preview} ${element} { ${look} }`);
      expect(markdown).toContain(`.lc-markdown ${element} { ${look} }`);
    }
    expect(css).toContain(`${rich} a, ${preview} a { color: var(--lc-markdown-link-fg, var(--lc-mark)); text-decoration: var(--lc-markdown-link-text-decoration, underline);`);
  });

  // 4.0: an edit in the rich mode turned a numbered list into one with dashes.
  describe('Lists on the way back to Markdown', () => {
    const edit = (html: string) => {
      const area = fixture.nativeElement.querySelector('.lc-rich-text-editor__rich') as HTMLElement;
      area.innerHTML = html;
      area.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      return component.value();
    };

    it('keeps the numbers, the start and a blank line after the list', () => {
      expect(edit('<p>Steps</p><ol><li>Sign off</li><li>Deliver</li></ol><p>Done</p>')).toBe('Steps\n\n1. Sign off\n2. Deliver\n\nDone');
      expect(edit('<ol start="3"><li>c</li><li>d</li></ol>')).toBe('3. c\n4. d');
      expect(edit('<ul><li>a</li><li><strong>b</strong></li></ul><p>x</p>')).toBe('- a\n- **b**\n\nx');
    });

    it('keeps every item of a list in a list, on one level', () => {
      expect(edit('<ul><li>a<ol><li>one</li><li>two</li></ol></li><li>b</li></ul>')).toBe('- a\n1. one\n2. two\n- b');
    });

    it('comes back as it went in', () => {
      const markdown = '## Plan\n\n- a\n- b\n\n1. c\n2. d\n\nText with `code`.';
      writeValue(fixture, markdown);
      expect(edit((fixture.nativeElement.querySelector('.lc-rich-text-editor__rich') as HTMLElement).innerHTML)).toBe(markdown);
    });
  });

  // ── Safety of the built-in markdown renderer ─────────────────────────
  // The rich area is filled via innerHTML, and the markdown may come from a
  // server or another user — nothing in it may become live markup.
  describe('Sanitisation', () => {
    const rendered = () => component['renderedHtml']();
    // What the browser would actually build from the HTML — the only thing that
    // matters. (Text that merely *reads* like an attribute is harmless.)
    const dom = (html: string) => {
      const el = document.createElement('div');
      el.innerHTML = html;
      return el;
    };
    const hasEventHandler = (root: HTMLElement) =>
      Array.from(root.querySelectorAll('*')).some((n) =>
        Array.from(n.attributes).some((a) => a.name.startsWith('on')),
      );

    it('should show raw HTML in the markdown as text, not markup', () => {
      writeValue(fixture, 'Hello <img src=x onerror="alert(1)"> <script>alert(2)</script>');
      const root = dom(rendered());
      expect(root.querySelector('img')).toBeNull();
      expect(root.querySelector('script')).toBeNull();
      expect(hasEventHandler(root)).toBe(false);
      expect(root.textContent).toContain('<img src=x onerror="alert(1)">');
    });

    it('should drop javascript: links but keep their text', () => {
      writeValue(fixture, '[click me](javascript:alert(1))');
      const html = rendered();
      expect(html).not.toContain('javascript:');
      expect(html).not.toContain('<a');
      expect(html).toContain('click me');
    });

    // The URL parser drops these characters, so the scheme is read without them (since 3.65).
    it.each([
      ['a tab', 'java\tscript:alert(1)'],
      ['a leading control character', '\u0001javascript:alert(1)'],
      ['a tab before the colon', 'javascript\t:alert(1)'],
    ])('drops links and images whose javascript: contains %s', (_name, url) => {
      writeValue(fixture, `[click me](${url}) ![plan](${url})`);
      const root = dom(rendered());
      expect(root.querySelector('a, img')).toBeNull();
      expect(root.textContent).toContain('click me');
      expect(root.textContent).toContain('plan');
    });

    it('should keep http(s), mailto and relative links', () => {
      writeValue(fixture, '[a](https://example.com) [b](mailto:x@example.com) [c](/docs) [d](#top)');
      const html = rendered();
      expect(html).toContain('href="https://example.com"');
      expect(html).toContain('href="mailto:x@example.com"');
      expect(html).toContain('href="/docs"');
      expect(html).toContain('href="#top"');
    });

    it('should not let a quote in a URL break out of the attribute', () => {
      writeValue(fixture, '![x](x" onerror="alert(1))');
      const root = dom(rendered());
      const img = root.querySelector('img');
      // Either no image at all, or one whose only attributes are alt/src.
      expect(img === null || !img.hasAttribute('onerror')).toBe(true);
      expect(hasEventHandler(root)).toBe(false);
    });

    it('should never put unsanitised markup into the rich area', () => {
      writeValue(fixture, '<b onclick="alert(1)">x</b> <img src=x onerror=alert(1)>');
      fixture.detectChanges();
      const rich = fixture.debugElement.query(By.css('.lc-rich-text-editor__rich')).nativeElement as HTMLElement;
      expect(rich.querySelector('img')).toBeNull();
      expect(rich.querySelector('b')).toBeNull();
      expect(hasEventHandler(rich)).toBe(false);
    });

    it('should still support the underline markup the toolbar writes', () => {
      writeValue(fixture, '<u>under</u>');
      expect(rendered()).toContain('<u>under</u>');
    });
  });

  // ── Form integration ─────────────────────────────────────────────────
  describe('Form integration', () => {
    let hostFixture: ComponentFixture<FormHost>;
    let host: FormHost;

    beforeEach(() => {
      hostFixture = TestBed.createComponent(FormHost);
      host = hostFixture.componentInstance;
      hostFixture.detectChanges();
    });

    const richArea = () =>
      hostFixture.nativeElement.querySelector('.lc-rich-text-editor__rich') as HTMLElement;

    it('should render the initial form value into the rich area', () => {
      // writeValue runs before the view exists — the rich area must still be filled.
      expect(richArea().innerHTML).toContain('<h1>Hello <strong>world</strong></h1>');
    });

    it('should render a later setValue into the rich area', () => {
      host.control.setValue('*later*');
      hostFixture.detectChanges();
      expect(richArea().innerHTML).toContain('<em>later</em>');
    });

    it('should re-render when switching back into rich mode', () => {
      host.mode.set('markdown');
      hostFixture.detectChanges();
      expect(richArea()).toBeNull();
      host.mode.set('rich');
      hostFixture.detectChanges();
      expect(richArea().innerHTML).toContain('<h1>');
    });

    it('should honour control.disable(): toolbar and rich area become inert', () => {
      host.control.disable();
      hostFixture.detectChanges();
      expect(richArea().getAttribute('contenteditable')).toBe('false');
      expect(richArea().getAttribute('aria-disabled')).toBe('true');
      const btns = hostFixture.nativeElement.querySelectorAll('.lc-rich-text-editor__toolbar-btn') as NodeListOf<HTMLButtonElement>;
      btns.forEach((b) => expect(b.disabled).toBe(true));

      host.control.enable();
      hostFixture.detectChanges();
      expect(richArea().getAttribute('contenteditable')).toBe('true');
    });
  });

  // 4.2: the browser breaks a long word only in a text that can be edited. In the preview and
  // in a read-only field it stood past its list item.
  it.each(['rich', 'split-preview'])('should break a word that is longer than its line (%s)', (area) => {
    expect(valuesOf('rich-text-editor/rich-text-editor.component.scss', `.lc-rich-text-editor__${area}`)['overflow-wrap']).toBe('anywhere');
  });

  describe('Readonly', () => {
    it('should make the rich area non-editable', () => {
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      const rich = fixture.debugElement.query(By.css('.lc-rich-text-editor__rich')).nativeElement as HTMLElement;
      expect(rich.getAttribute('contenteditable')).toBe('false');
      expect(rich.getAttribute('aria-readonly')).toBe('true');
    });

    it('has no formatting buttons, and the modes still switch (4.0)', () => {
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      expect(host.querySelector('.lc-rich-text-editor__toolbar-btn')).toBeNull();
      const modes = Array.from(host.querySelectorAll<HTMLButtonElement>('.lc-rich-text-editor__mode-btn'));
      expect(modes.map((mode) => mode.disabled)).toEqual([false, false, false]);
      modes[1].click();
      fixture.detectChanges();
      expect(host.querySelector<HTMLTextAreaElement>('.lc-rich-text-editor__textarea')?.readOnly).toBe(true);
    });
  });

  describe('ControlValueAccessor', () => {
    it('should write value', () => {
      writeValue(fixture, 'Hello World');
      expect(component['wordCount']()).toBe(2);
    });

    it('should register onChange', () => {
      const fn = jest.fn();
      component.value.subscribe(fn);
      // Switch to markdown mode to trigger input
      const mdBtn = fixture.debugElement.queryAll(By.css('.lc-rich-text-editor__mode-btn'))[1];
      mdBtn.nativeElement.click();
      fixture.detectChanges();

      const textarea = fixture.debugElement.query(By.css('.lc-rich-text-editor__textarea'));
      textarea.nativeElement.value = 'New text';
      textarea.nativeElement.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(fn).toHaveBeenCalledWith('New text');
    });

    it('should register onTouched', () => {
      const fn = jest.fn();
      component.touch.subscribe(fn);
      // Switch to markdown mode
      const mdBtn = fixture.debugElement.queryAll(By.css('.lc-rich-text-editor__mode-btn'))[1];
      mdBtn.nativeElement.click();
      fixture.detectChanges();

      const textarea = fixture.debugElement.query(By.css('.lc-rich-text-editor__textarea'));
      textarea.nativeElement.dispatchEvent(new Event('blur'));
      fixture.detectChanges();

      expect(fn).toHaveBeenCalled();
    });
  });

  describe('Disabled State', () => {
    it('should apply disabled class when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();

      const el = fixture.debugElement.query(By.css('.lc-rich-text-editor--disabled'));
      expect(el).toBeTruthy();
    });

    it('should disable toolbar buttons when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();

      const btns = fixture.debugElement.queryAll(By.css('.lc-rich-text-editor__toolbar-btn'));
      btns.forEach(btn => {
        expect(btn.nativeElement.disabled).toBe(true);
      });
    });

    // 3.65: the mode buttons too; the active one keeps its state.
    it('should disable the mode buttons natively and keep aria-pressed', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      const modes = Array.from(fixture.nativeElement.querySelectorAll('.lc-rich-text-editor__mode-btn')) as HTMLButtonElement[];
      expect(modes.map((b) => b.disabled)).toEqual([true, true, true]);
      expect(modes.map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false']);
      modes[1].click();
      fixture.detectChanges();
      expect(modes[1].getAttribute('aria-pressed')).toBe('false');
      fixture.componentRef.setInput('disabled', false);
      fixture.detectChanges();
      expect(modes.map((b) => b.disabled)).toEqual([false, false, false]);
    });

    // 3.65: a disabled editor stays readable, so no opacity over the whole box.
    it('shows the disabled state with colours, not with opacity on the editor', () => {
      const css = compile(resolve(__dirname, 'rich-text-editor.component.scss')).css;
      const at = css.indexOf('.lc-rich-text-editor--disabled {');
      expect(at).toBeGreaterThan(-1);
      expect(css.slice(at, css.indexOf('}', at))).not.toMatch(/opacity/);
    });
  });

  describe('Configuration', () => {
    it('should hide word count when showWordCount is false', () => {
      fixture.componentRef.setInput('showWordCount', false);
      fixture.detectChanges();

      const footer = fixture.debugElement.query(By.css('.lc-rich-text-editor__footer'));
      expect(footer).toBeFalsy();
    });

    it('should apply minHeight', () => {
      fixture.componentRef.setInput('minHeight', 300);
      fixture.detectChanges();

      const content = fixture.debugElement.query(By.css('.lc-rich-text-editor__content'));
      expect(content.nativeElement.style.minHeight).toBe('300px');
    });

    it('should respect custom toolbar config', () => {
      fixture.componentRef.setInput('toolbar', { actions: ['bold', 'italic'] });
      fixture.detectChanges();

      const btns = fixture.debugElement.queryAll(By.css('.lc-rich-text-editor__toolbar-btn'));
      expect(btns.length).toBe(2);
    });
  });

  // 3.65: the toolbar's `image` action in the rich mode.
  describe('Image in the rich mode', () => {
    let asked: jest.SpyInstance;
    const changes: string[] = [];
    const area = () => fixture.nativeElement.querySelector('[contenteditable]') as HTMLElement;
    const insert = (answer: string | null) => {
      asked.mockReturnValue(answer);
      (fixture.nativeElement.querySelector('.lc-rich-text-editor__toolbar-btn') as HTMLButtonElement).click();
      fixture.detectChanges();
    };

    beforeEach(() => {
      asked = jest.spyOn(window, 'prompt').mockReturnValue(null);
      changes.length = 0;
      fixture.componentRef.setInput('toolbar', { actions: ['image'] });
      writeValue(fixture, 'Site plan');
      component.value.subscribe((value: string) => changes.push(value));
      fixture.detectChanges();
    });
    afterEach(() => {
      document.getSelection()?.removeAllRanges();
      asked.mockRestore();
    });

    it('asks with imagePromptLabel, English by default', () => {
      insert(null);
      expect(asked).toHaveBeenLastCalledWith('Enter image URL:');
      fixture.componentRef.setInput('imagePromptLabel', 'Bildadresse eingeben:');
      fixture.detectChanges();
      insert(null);
      expect(asked).toHaveBeenLastCalledWith('Bildadresse eingeben:');
    });

    it('inserts an image for a safe address at the end of the text and reports the markdown', () => {
      insert('https://example.com/plan.png');
      const image = area().querySelector('img') as HTMLImageElement;
      expect(image.getAttribute('src')).toBe('https://example.com/plan.png');
      expect(image.getAttribute('alt')).toBe('');
      expect(changes[changes.length - 1]).toContain('![](https://example.com/plan.png)');
    });

    it('takes a selection as the alternative text', () => {
      const range = document.createRange();
      range.selectNodeContents(area());
      document.getSelection()?.removeAllRanges();
      document.getSelection()?.addRange(range);
      insert('/img/plan (1).png');
      expect(changes[changes.length - 1]).toContain('![Site plan](/img/plan %281%29.png)');
    });

    it.each([
      ['cancelled', null],
      ['empty', ''],
      ['blank', '   '],
      ['javascript:', 'javascript:alert(1)'],
      ['spaced javascript:', ' java\tscript:alert(1)'],
      ['javascript: after a control character', '\u0001javascript:alert(1)'],
      ['data: HTML', 'data:text/html,<script>alert(1)</script>'],
      ['vbscript:', 'vbscript:msgbox(1)'],
    ])('inserts nothing and reports no change: %s', (_name, answer) => {
      const before = area().innerHTML;
      insert(answer);
      expect(area().innerHTML).toBe(before);
      expect(changes).toEqual([]);
    });

    it('never lets an address break out of its attribute', () => {
      insert('https://example.com/a.png" onerror="alert(1)');
      const image = area().querySelector('img');
      expect(image?.hasAttribute('onerror') ?? false).toBe(false);
      expect(area().querySelectorAll('*:not(img):not(p):not(br)').length).toBe(0);
    });

    it('an image without alternative text survives the way through the markdown mode', () => {
      insert('https://example.com/plan.png');
      const mode = (i: number) => {
        (fixture.nativeElement.querySelectorAll('.lc-rich-text-editor__mode-btn')[i] as HTMLButtonElement).click();
        fixture.detectChanges();
      };
      mode(1);
      expect((fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement).value).toContain('![](https://example.com/plan.png)');
      mode(0);
      expect(area().querySelector('img')?.getAttribute('src')).toBe('https://example.com/plan.png');
    });
  });
});
