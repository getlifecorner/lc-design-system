import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { ChatComponent, type ChatSendEvent } from './chat.component';
import { ModalComponent } from '../modal/modal.component';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * Request 074 (finance-intelligence fragen-2026-12-04 rows 1–3): `maxLength`
 * with a counter (AC-19), `focusInput()` (AC-20) and `sendDisabled` (AC-21).
 */
describe('lc-chat maxLength, sendDisabled and focusInput (3.53)', () => {
  let fixture: ComponentFixture<ChatComponent>;
  let sent: ChatSendEvent[];

  const set = (inputs: Record<string, unknown>) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  const el = () => fixture.nativeElement as HTMLElement;
  const field = () => el().querySelector('textarea.lc-chat__input') as HTMLTextAreaElement;
  const sendBtn = () => el().querySelector('.lc-chat__send-btn') as HTMLButtonElement;
  const counter = () => el().querySelector('.lc-chat__counter') as HTMLElement | null;
  const live = () => el().querySelector('.lc-chat__composer-actions [aria-live="polite"]') as HTMLElement | null;
  const type = (value: string) => {
    field().value = value;
    field().dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };
  const enter = (shiftKey = false) => {
    const event = new KeyboardEvent('keydown', { key: 'Enter', shiftKey, bubbles: true, cancelable: true });
    field().dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(ChatComponent);
    sent = [];
    fixture.componentInstance.messageSend.subscribe((e) => sent.push(e));
    set({ messages: [] });
  });

  afterEach(() => fixture.destroy());

  describe('defaults', () => {
    it('are null, the English texts and false', () => {
      const chat = fixture.componentInstance;
      expect([chat.maxLength(), chat.characterCountLabel(), chat.sendDisabled(), chat.sendDisabledLabel()]).toEqual([
        null,
        '{n} of {max} characters',
        false,
        'Sending is not possible right now',
      ]);
    });

    it('render no maxlength, no description, no counter and no extra elements', () => {
      type('x'.repeat(900));
      expect(field().hasAttribute('maxlength')).toBe(false);
      expect(field().hasAttribute('aria-describedby')).toBe(false);
      expect(sendBtn().hasAttribute('aria-describedby')).toBe(false);
      expect(field().value).toHaveLength(900);
      const actions = el().querySelector('.lc-chat__composer-actions') as HTMLElement;
      expect([...actions.children].map((c) => c.className)).toEqual(['lc-chat__send-btn']);
    });
  });

  describe('maxLength (AC-19)', () => {
    beforeEach(() => set({ maxLength: 500, characterCountLabel: '{n} von {max} Zeichen' }));

    it('sets maxlength on the field', () => {
      expect(field().getAttribute('maxlength')).toBe('500');
    });

    it('shows no counter below 80 %, then "n von 500 Zeichen" from 400', () => {
      type('a'.repeat(399));
      expect(counter()).toBeNull();
      type('a'.repeat(400));
      expect(counter()?.textContent).toBe('400 von 500 Zeichen');
      type('a'.repeat(420));
      expect(counter()?.textContent).toBe('420 von 500 Zeichen');
      expect(counter()?.classList.contains('lc-chat__counter--limit')).toBe(false);
    });

    it('cuts a paste over the limit, visibly, and marks the limit', () => {
      type('b'.repeat(600));
      expect(field().value).toHaveLength(500);
      expect(counter()?.textContent).toBe('500 von 500 Zeichen');
      expect(counter()?.classList.contains('lc-chat__counter--limit')).toBe(true);
    });

    it('describes the field by the counter only while it shows', () => {
      type('a'.repeat(10));
      expect(field().hasAttribute('aria-describedby')).toBe(false);
      type('a'.repeat(450));
      const id = field().getAttribute('aria-describedby') as string;
      expect(el().querySelector(`[id="${id}"]`)).toBe(counter());
    });

    it('changes the live region text only when crossing 80 % upwards and at the limit', () => {
      const texts: string[] = [];
      const record = () => {
        const text = live()?.textContent ?? '';
        if (texts[texts.length - 1] !== text) texts.push(text);
      };
      record();
      for (let n = 0; n <= 500; n += 1) {
        type('c'.repeat(n));
        record();
      }
      expect(texts).toEqual(['', '400 von 500 Zeichen', '500 von 500 Zeichen']);
      expect(live()?.classList.contains('lc-chat__sr-only')).toBe(true);
    });

    it('sends up to the limit', () => {
      type('d'.repeat(500));
      expect(sendBtn().disabled).toBe(false);
      sendBtn().click();
      expect(sent.map((e) => e.content.length)).toEqual([500]);
    });
  });

  describe('sendDisabled (AC-21)', () => {
    beforeEach(() => set({ sendDisabled: true, sendDisabledLabel: 'Senden ist gerade nicht möglich' }));

    it('keeps the field editable and disables the send button, with the reason', () => {
      type('Und im Vorjahr?');
      expect(field().disabled).toBe(false);
      expect(field().value).toBe('Und im Vorjahr?');
      expect(sendBtn().disabled).toBe(true);
      const reasonId = sendBtn().getAttribute('aria-describedby') as string;
      expect(el().querySelector(`[id="${reasonId}"]`)?.textContent).toBe('Senden ist gerade nicht möglich');
      expect(field().getAttribute('aria-describedby')).toBe(reasonId);
    });

    it('Enter sends nothing and adds no line break; Shift+Enter keeps the default', () => {
      type('Und im Vorjahr?');
      expect(enter().defaultPrevented).toBe(true);
      expect(enter(true).defaultPrevented).toBe(false);
      sendBtn().click();
      expect(sent).toEqual([]);
    });

    it('turning it off sends nothing by itself; afterwards sending works', () => {
      type('Und im Vorjahr?');
      set({ sendDisabled: false });
      expect(sent).toEqual([]);
      expect(sendBtn().disabled).toBe(false);
      expect(sendBtn().hasAttribute('aria-describedby')).toBe(false);
      enter();
      expect(sent.map((e) => e.content)).toEqual(['Und im Vorjahr?']);
    });

    it('disabled still locks everything', () => {
      set({ disabled: true });
      expect(field().disabled).toBe(true);
      expect(sendBtn().disabled).toBe(true);
    });

    it('combines with the counter in the field description', () => {
      set({ maxLength: 20 });
      type('x'.repeat(18));
      expect(field().getAttribute('aria-describedby')?.split(' ')).toHaveLength(2);
    });

    it('axe: no violations while blocked with a counter', async () => {
      set({ maxLength: 20 });
      type('x'.repeat(18));
      expect(violations(await audit(el()))).toEqual([]);
    });
  });

  describe('focusInput (AC-20)', () => {
    it('puts the focus on the message field; nothing is focused without the call', () => {
      document.body.appendChild(el());
      expect(document.activeElement).not.toBe(field());
      fixture.componentInstance.focusInput();
      expect(document.activeElement).toBe(field());
    });

    it('has no effect while disabled', () => {
      document.body.appendChild(el());
      set({ disabled: true });
      fixture.componentInstance.focusInput();
      expect(document.activeElement).not.toBe(field());
    });
  });

  it('pins the counter look of design §3 (12 px tabular, auto margin, warning at the limit)', () => {
    const css = compile(resolve(__dirname, 'chat.component.scss')).css.replace(/\s+/g, ' ');
    expect(css).toContain(
      '.lc-chat__counter { margin-inline-start: auto; font-size: var(--font-size-xs); line-height: var(--line-height-normal); font-variant-numeric: tabular-nums; color: var(--color-text-secondary); white-space: nowrap; }',
    );
    expect(css).toContain('.lc-chat__counter--limit { color: var(--color-text-warning); font-weight: var(--font-weight-semibold); }');
    expect(css).toContain('.lc-chat__counter + .lc-chat__send-btn { margin-left: 0; }');
  });
});

@Component({
  imports: [ChatComponent, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="opener">Frage stellen</button>
    <lc-modal [open]="open()" ariaLabel="Fragen">
      <div slot="body"><lc-chat [messages]="[]" /></div>
    </lc-modal>
  `,
})
class ModalHost {
  readonly open = signal(false);
  readonly chat = viewChild.required(ChatComponent);
}

describe('lc-chat focusInput inside lc-modal (3.53, AC-20)', () => {
  it('focuses the message field after the dialog rendered', async () => {
    const fixture = TestBed.createComponent(ModalHost);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    fixture.componentInstance.open.set(true);
    fixture.componentInstance.chat().focusInput();
    fixture.detectChanges();
    await fixture.whenStable();
    const textarea = document.querySelector('.lc-modal textarea.lc-chat__input');
    expect(textarea).not.toBeNull();
    expect(document.activeElement).toBe(textarea);
    fixture.destroy();
  });
});
