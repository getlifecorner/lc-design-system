import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { ChatComponent, type ChatMessage, type ChatSendEvent } from './chat.component';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * 3.61 (AC-12 to AC-15 and the counter):
 * `stoppable` (AC-12, AC-13), `#messageFooter` (AC-14, AC-15), `actionSize`
 * (AC-21), `characterCountFrom` (AC-22) and the grouped counter (AC-23).
 */
describe('lc-chat stop, counter and action size (3.61)', () => {
  let fixture: ComponentFixture<ChatComponent>;
  let sent: ChatSendEvent[];
  let stops: number;

  const set = (inputs: Record<string, unknown>) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  const el = () => fixture.nativeElement as HTMLElement;
  const field = () => el().querySelector('textarea.lc-chat__input') as HTMLTextAreaElement;
  const button = () => el().querySelector('.lc-chat__send-btn') as HTMLButtonElement;
  const counter = () => el().querySelector('.lc-chat__counter') as HTMLElement | null;
  const live = () => el().querySelector('.lc-chat__composer-actions [aria-live="polite"]') as HTMLElement | null;
  const type = (value: string) => {
    field().value = value;
    field().dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };
  const enter = () => {
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    field().dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(ChatComponent);
    sent = [];
    stops = 0;
    fixture.componentInstance.messageSend.subscribe((e) => sent.push(e));
    fixture.componentInstance.stopRequest.subscribe(() => stops++);
    document.body.appendChild(fixture.nativeElement);
    set({ messages: [] });
  });

  afterEach(() => {
    fixture.destroy();
    (fixture.nativeElement as HTMLElement).remove();
  });

  describe('defaults', () => {
    it('are false, the English stop name, sm and 0.8', () => {
      const chat = fixture.componentInstance;
      expect([chat.stoppable(), chat.stopLabel(), chat.actionSize(), chat.characterCountFrom()]).toEqual([false, 'Stop response', 'sm', 0.8]);
    });

    it('without stoppable, streaming keeps the send button: Enter still sends (as 3.60.1)', () => {
      set({ isStreaming: true });
      expect(button().classList.contains('lc-chat__send-btn--stop')).toBe(false);
      expect(button().getAttribute('aria-label')).toBe('Send');
      type('Frage');
      enter();
      expect(sent.map((e) => e.content)).toEqual(['Frage']);
    });

    it('adds no class to the root or the button', () => {
      expect(el().querySelector('.lc-chat')?.className).toBe('lc-chat lc-chat--width-full');
      expect(button().className).toBe('lc-chat__send-btn');
    });
  });

  describe('stoppable (AC-12)', () => {
    beforeEach(() => set({ stoppable: true, stopLabel: 'Antwort stoppen' }));

    it('replaces the send button in place while streaming: same element, stop name, enabled with an empty field', () => {
      const before = button();
      expect(before.disabled).toBe(true);
      set({ isStreaming: true });
      expect(button()).toBe(before);
      expect(button().classList.contains('lc-chat__send-btn--stop')).toBe(true);
      expect(button().getAttribute('aria-label')).toBe('Antwort stoppen');
      expect(button().disabled).toBe(false);
      button().click();
      expect(stops).toBe(1);
      expect(sent).toEqual([]);
    });

    it('is enabled with sendDisabled too (no reason attached), disabled only by disabled', () => {
      set({ isStreaming: true, sendDisabled: true });
      expect(button().disabled).toBe(false);
      expect(button().hasAttribute('aria-describedby')).toBe(false);
      set({ disabled: true });
      expect(button().disabled).toBe(true);
    });

    it('Enter in the field sends nothing and keeps the text while stop shows', () => {
      set({ isStreaming: true });
      type('Nächste Frage');
      const event = enter();
      expect(event.defaultPrevented).toBe(true);
      expect(sent).toEqual([]);
      expect(stops).toBe(0);
      expect(field().value).toBe('Nächste Frage');
    });

    it('Enter and Space on the native button click it (stopRequest)', () => {
      set({ isStreaming: true });
      // A native <button type="submit|button"> turns Enter/Space into a click; jsdom doesn't, so the click stands for both.
      expect(button().tagName).toBe('BUTTON');
      button().dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(stops).toBe(1);
    });

    it('the send button returns when streaming ends', () => {
      set({ isStreaming: true });
      set({ isStreaming: false });
      expect(button().classList.contains('lc-chat__send-btn--stop')).toBe(false);
      expect(button().getAttribute('aria-label')).toBe('Send');
      type('Weiter');
      button().click();
      expect(sent.map((e) => e.content)).toEqual(['Weiter']);
    });
  });

  describe('focus (AC-13)', () => {
    it('after Send by button the focus is on the field, never on <body> (also without stoppable)', () => {
      type('Frage');
      button().focus();
      expect(document.activeElement).toBe(button());
      button().click();
      expect(document.activeElement).toBe(field());
      fixture.detectChanges();
      expect(button().disabled).toBe(true);
      expect(document.activeElement).toBe(field());
    });

    it('stop mode ending with the focus on the stop button: the focus goes to the field before the button is disabled', () => {
      set({ stoppable: true, isStreaming: true });
      button().focus();
      const seen: Element[] = [];
      const onFocusOut = () => seen.push(document.activeElement as Element);
      button().addEventListener('blur', onFocusOut);
      set({ isStreaming: false });
      expect(document.activeElement).toBe(field());
      expect(button().disabled).toBe(true);
      expect(seen.every((e) => e !== document.body || document.activeElement === field())).toBe(true);
    });

    it('stop mode ending with text in the field: the focus stays on the (enabled) send button', () => {
      set({ stoppable: true, isStreaming: true });
      type('Text');
      button().focus();
      set({ isStreaming: false });
      expect(document.activeElement).toBe(button());
      expect(button().disabled).toBe(false);
    });
  });

  describe('characterCountFrom and digit grouping (AC-22, AC-23)', () => {
    beforeEach(() => set({ locale: 'de-DE', maxLength: 4000, characterCountLabel: '{n} von {max} Zeichen', characterCountFrom: 0.9 }));

    it('0.9 of 4000: hidden at 3,599, shown at 3,600, grouped in de-DE', () => {
      type('a'.repeat(3599));
      expect(counter()).toBeNull();
      type('a'.repeat(3600));
      expect(counter()?.textContent).toBe('3.600 von 4.000 Zeichen');
      type('a'.repeat(3612));
      expect(counter()?.textContent).toBe('3.612 von 4.000 Zeichen');
    });

    it('announces once when crossing and once at the limit', () => {
      const texts: string[] = [];
      for (const n of [10, 3599, 3600, 3700, 3999, 4000]) {
        type('c'.repeat(n));
        const text = live()?.textContent ?? '';
        if (texts[texts.length - 1] !== text) texts.push(text);
      }
      expect(texts).toEqual(['', '3.600 von 4.000 Zeichen', '4.000 von 4.000 Zeichen']);
    });

    it('en-US: „3,612 of 4,000 characters“', () => {
      set({ locale: 'en-US', characterCountLabel: '{n} of {max} characters' });
      type('a'.repeat(3612));
      expect(counter()?.textContent).toBe('3,612 of 4,000 characters');
    });

    // Since 4.0 a tag that Intl refuses counts as not set (plain digits before).
    it('an invalid locale falls back to the language of the page without throwing', () => {
      expect(() => set({ locale: 'not a locale!' })).not.toThrow();
      type('a'.repeat(3612));
      expect(counter()?.textContent).toBe('3,612 von 4,000 Zeichen');
    });

    it.each([
      [-1, 0, true],
      [0, 0, true],
      [2, 3999, false],
      [2, 4000, true],
    ])('clamps %s: at %s characters the counter shows: %s', (from, n, shown) => {
      set({ characterCountFrom: from });
      type('a'.repeat(n));
      expect(counter() !== null).toBe(shown);
    });

    it('counts below 1000 read as before', () => {
      set({ maxLength: 500, characterCountFrom: 0.8 });
      type('a'.repeat(420));
      expect(counter()?.textContent).toBe('420 von 500 Zeichen');
    });
  });

  describe('actionSize (AC-21)', () => {
    it.each([
      ['sm', 'lc-chat lc-chat--width-full'],
      ['touch', 'lc-chat lc-chat--width-full lc-chat--action-touch'],
      ['lg', 'lc-chat lc-chat--width-full lc-chat--action-lg'],
    ])('%s → root class "%s"', (size, className) => {
      set({ actionSize: size });
      expect(el().querySelector('.lc-chat')?.className).toBe(className);
    });

    it('CSS: 44 px below 1024 px for touch, always for lg; the hit area never smaller than the button', () => {
      const css = compile(resolve(__dirname, 'chat.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] }).css.replace(/\s+/g, ' ');
      expect(css).toContain('.lc-chat--action-lg { --_lc-chat-action: max(2rem, 44px); }');
      expect(css).toContain('@media (max-width: 1023.98px) { .lc-chat--action-touch { --_lc-chat-action: max(2rem, 44px); } }');
      expect(css).toContain(
        '.lc-chat--action-touch .lc-chat__send-btn, .lc-chat--action-touch .lc-chat__attach-btn, .lc-chat--action-lg .lc-chat__send-btn, .lc-chat--action-lg .lc-chat__attach-btn { width: var(--_lc-chat-action, 2rem); height: var(--_lc-chat-action, 2rem); }',
      );
      // Sass drops the inner calc(): a sum in parentheses is valid inside min().
      expect(css).toContain('inset: min(0px, (var(--_lc-chat-action, 2rem) - var(--lc-touch)) / 2);');
      // The stop square: 12 px in the button's ink, ButtonText in forced colours.
      expect(css).toMatch(/\.lc-chat__send-btn--stop::after \{\s*content: ["']{2};\s*width: 12px;\s*height: 12px;\s*border-radius: var\(--lc-radius-mark\);\s*background: currentColor;\s*\}/);
      expect(css).toMatch(/@media \(forced-colors: active\) \{ \.lc-chat__send-btn--stop::after \{ forced-color-adjust: none; background: ButtonText; \} \}/);
    });
  });

  it('axe: no violations in stop mode with a counter', async () => {
    set({ stoppable: true, isStreaming: true, stopLabel: 'Antwort stoppen', maxLength: 4000, characterCountFrom: 0 });
    expect(violations(await audit(el()))).toEqual([]);
  });
});

@Component({
  standalone: true,
  imports: [ChatComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-chat [messages]="messages()" [renderMarkdown]="false">
      @if (footer()) {
        <ng-template #messageFooter let-msg>
          <button type="button" class="t-origin">Herkunft {{ msg.id }}</button>
          <button type="button" class="t-details">Details</button>
        </ng-template>
      }
      @if (custom()) {
        <ng-template #messageTemplate let-msg><span class="t-custom">{{ msg.content }}</span></ng-template>
      }
    </lc-chat>
  `,
})
class FooterHostComponent {
  readonly footer = signal(true);
  readonly custom = signal(false);
  readonly messages = signal<ChatMessage[]>([
    { id: 'u1', role: 'user', content: 'Was kostet Strom?' },
    { id: 'a1', role: 'agent', content: 'Strom kostet 44.310 €.' },
    { id: 's1', role: 'agent', content: 'Quelle fehlt.', tone: 'warning' },
    { id: 'a2', role: 'agent', content: 'Teil', streaming: true },
  ]);
}

describe('lc-chat #messageFooter (3.61, AC-14, AC-15)', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [FooterHostComponent] }));

  function render(setup?: (h: FooterHostComponent) => void) {
    const fixture = TestBed.createComponent(FooterHostComponent);
    setup?.(fixture.componentInstance);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el, messages: () => [...el.querySelectorAll<HTMLElement>('.lc-chat__message')] };
  }

  it('renders below each completed non-status message, inside the bubble, after the content', () => {
    const { messages } = render();
    const footers = messages().map((m) => m.querySelector('.lc-chat__message-footer'));
    expect(footers.map((f) => !!f)).toEqual([true, true, false, false]);
    const bubble = messages()[1].querySelector('.lc-chat__bubble') as HTMLElement;
    expect(bubble.lastElementChild).toBe(footers[1]);
    expect(footers[1]?.textContent).toContain('Herkunft a1');
    // Focus order: the text, then the footer controls, then the next message.
    const order = [...(messages()[1].parentElement as HTMLElement).querySelectorAll('.lc-chat__content, .lc-chat__message-footer button')].map(
      (n) => n.className || n.textContent,
    );
    expect(order.slice(0, 5)).toEqual(['lc-chat__content', 't-origin', 't-details', 'lc-chat__content', 't-origin']);
  });

  it('appears when the streaming message completes', () => {
    const { fixture, messages } = render();
    fixture.componentInstance.messages.update((list) => list.map((m) => (m.id === 'a2' ? { ...m, streaming: false, content: 'Teil zwei' } : m)));
    fixture.detectChanges();
    expect(messages()[3].querySelector('.lc-chat__message-footer')).not.toBeNull();
  });

  it('works with #messageTemplate', () => {
    const { messages } = render((h) => h.custom.set(true));
    expect(messages()[1].querySelector('.t-custom')).not.toBeNull();
    expect(messages()[1].querySelector('.lc-chat__message-footer .t-details')).not.toBeNull();
  });

  it('without the template: no element is added (DOM as 3.60.1 apart from comment anchors)', () => {
    const withFooter = render();
    const without = render((h) => h.footer.set(false));
    expect(without.el.querySelector('.lc-chat__message-footer')).toBeNull();
    const elements = (el: HTMLElement) => [...el.querySelectorAll('*')].filter((n) => !n.closest('.lc-chat__message-footer')).map((n) => n.tagName + '.' + n.className);
    expect(elements(without.el)).toEqual(elements(withFooter.el).filter((t) => !t.startsWith('NG-TEMPLATE')));
  });

  it('AC-15: the announcer never holds the footer text', () => {
    const { el } = render();
    const announcer = el.querySelector('.lc-chat__announcer') as HTMLElement;
    expect(announcer.textContent).toBe('Strom kostet 44.310 €.');
    expect(announcer.textContent).not.toContain('Herkunft');
    expect(announcer.contains(el.querySelector('.lc-chat__message-footer'))).toBe(false);
  });
});

/** 3.61 (request 085 review N-2): the live region speaks a Markdown message's words, not its syntax. */
describe('lc-chat announcer without Markdown syntax (3.61)', () => {
  const content = [
    '## IT-Kosten 2026',
    '',
    'Die Kosten liegen bei **3,1 Mio. €** (_Plan_: ~~2,9~~ 3,0).',
    '',
    '| Bereich | Kosten |',
    '| :--- | ---: |',
    '| Beratung | 1,2 Mio. € |',
    '',
    '- [Details](https://example.com/kosten) im `Bericht`',
    '> Hinweis: Stand Dezember',
    '---',
    '```',
    'a * b',
    '```',
  ].join('\n');

  const announce = (inputs: Record<string, unknown>) => {
    const fixture = TestBed.createComponent(ChatComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).querySelector('.lc-chat__announcer')?.textContent ?? '';
    fixture.destroy();
    return text;
  };

  it('drops heading, emphasis, table, link, list, quote, rule and code marks and keeps every word', () => {
    const text = announce({ messages: [{ id: 'a', role: 'agent', name: 'Assistent', content }] });
    expect(text).toBe(
      [
        'Assistent: IT-Kosten 2026',
        '',
        'Die Kosten liegen bei 3,1 Mio. € (Plan: 2,9 3,0).',
        '',
        'Bereich, Kosten',
        'Beratung, 1,2 Mio. €',
        '',
        'Details im Bericht',
        'Hinweis: Stand Dezember',
        'a * b',
      ].join('\n'),
    );
    expect(text).not.toMatch(/[#|`]|\*\*|~~|https:/);
  });

  it('keeps plain arithmetic, snake_case and a trailing „#“ that are not syntax', () => {
    const text = announce({ messages: [{ id: 'a', role: 'agent', content: '2 * 3 * 4 in cost_center_7, Ticket #' }] });
    expect(text).toBe('2 * 3 * 4 in cost_center_7, Ticket #');
  });

  it('announces a message that is not rendered as Markdown verbatim, as before', () => {
    expect(announce({ renderMarkdown: false, messages: [{ id: 'a', role: 'agent', content: '## Rohtext **bleibt**' }] })).toBe('## Rohtext **bleibt**');
    expect(announce({ messages: [{ id: 'a', role: 'system', content: '**Hinweis**' }] })).toBe('**Hinweis**');
  });
});
