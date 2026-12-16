import { TestBed } from '@angular/core/testing';
import { ChatComponent, type ChatMessage } from './chat.component';

/**
 * 3.62 (request 086, review r1 #1): a plain-text message is shown with
 * `white-space: pre-wrap`, so the template's whitespace around
 * `{{ msg.content }}` used to render: Angular kept one space before and after
 * the text, which indented every message's first line by 4 px and put a space
 * before the streaming cursor. The text node is now exactly the content.
 */
describe('lc-chat plain-text messages without template whitespace (086 r1 #1)', () => {
  const render = (messages: ChatMessage[], renderMarkdown: 'agent' | 'none' = 'agent') => {
    const fixture = TestBed.createComponent(ChatComponent);
    fixture.componentRef.setInput('messages', messages);
    fixture.componentRef.setInput('renderMarkdown', renderMarkdown);
    fixture.componentRef.setInput('showTimestamps', false);
    fixture.detectChanges();
    return [...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.lc-chat__content')];
  };
  /** Text nodes of the content, without the screen-reader prefix. */
  const texts = (el: HTMLElement) =>
    [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent);

  beforeEach(() => TestBed.configureTestingModule({ imports: [ChatComponent] }));

  it('a user message is one text node equal to its content, then the cursor', () => {
    const [content] = render([{ id: 'u', role: 'user', content: 'Und wie viel war es im März?' }]);
    expect(texts(content)).toEqual(['Und wie viel war es im März?']);
    expect(content.textContent).toBe('Und wie viel war es im März?');
    expect(content.lastElementChild?.className).toBe('lc-chat__cursor');
  });

  it('keeps the content as written: inner spaces, line breaks, leading and trailing spaces', () => {
    const raw = '  eingerückt\nzweite Zeile  ';
    const [content] = render([{ id: 'u', role: 'user', content: raw }]);
    expect(texts(content)).toEqual([raw]);
  });

  it('agent messages without Markdown and a streaming message get no extra space either', () => {
    const [agent, streaming] = render(
      [
        { id: 'a', role: 'agent', content: 'Für 2026 fehlen März und Juli.' },
        { id: 's', role: 'agent', content: 'Ich rechne', streaming: true },
      ],
      'none'
    );
    expect(texts(agent)).toEqual(['Für 2026 fehlen März und Juli.']);
    expect(texts(streaming)).toEqual(['Ich rechne']);
    expect(streaming.querySelector('.lc-chat__cursor--visible')).not.toBeNull();
  });

  it('a status message keeps its screen-reader prefix and its space, the visible text starts at the edge', () => {
    const [content] = render([{ id: 'e', role: 'system', content: 'Verbindung verloren', status: 'error' }]);
    const prefix = content.querySelector('.lc-chat__sr-only');
    expect(prefix?.textContent?.endsWith(' ')).toBe(true);
    expect(texts(content)).toEqual(['Verbindung verloren']);
  });
});
