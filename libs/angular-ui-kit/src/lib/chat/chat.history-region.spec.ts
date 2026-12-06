import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { ChatComponent, type ChatMessage } from './chat.component';
import { audit, computedName, outcomeFor, violations } from '../../testing/axe-jsdom';

/**
 * Review 074 S-1 (3.53, design.md § Addendum 074-s1): the message history is a
 * named tab stop (`tabindex="0"`, `role="region"`, `regionLabel`), so the
 * keyboard can scroll it (WCAG 2.1.1). S1-1 … S1-4; the ring itself is in
 * `focus-indicators.spec` (offset −2px, Highlight).
 */
describe('lc-chat history region (3.53, S-1)', () => {
  let fixture: ComponentFixture<ChatComponent>;

  const messages: ChatMessage[] = [
    { id: '1', role: 'user', content: 'Wie hoch waren die IT-Kosten im Oktober?', name: 'Jana Berger' },
    { id: '2', role: 'agent', content: 'Im Oktober lagen sie bei 4,82 Mio. €.', name: 'Assistent' },
  ];
  const set = (inputs: Record<string, unknown>) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  const el = () => fixture.nativeElement as HTMLElement;
  const region = () => el().querySelector('.lc-chat__messages') as HTMLElement;
  const attrs = () => ['tabindex', 'role', 'aria-label'].map((a) => region().getAttribute(a));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChatComponent);
    set({ messages });
  });

  afterEach(() => {
    fixture.destroy();
    document.body.innerHTML = '';
  });

  describe('S1-1, S1-2: semantics and name', () => {
    it('defaults to the English name', () => {
      expect(fixture.componentInstance.regionLabel()).toBe('Message history');
      expect(attrs()).toEqual(['0', 'region', 'Message history']);
      expect(region().tabIndex).toBe(0);
    });

    it('takes a localised name, and "" falls back to the default', () => {
      set({ regionLabel: 'Nachrichtenverlauf' });
      expect(attrs()).toEqual(['0', 'region', 'Nachrichtenverlauf']);
      set({ regionLabel: '' });
      expect(attrs()).toEqual(['0', 'region', 'Message history']);
    });

    it('axe computes the name from the label', () => {
      document.body.appendChild(el());
      set({ regionLabel: 'Nachrichtenverlauf' });
      expect(computedName(el(), region())).toBe('Nachrichtenverlauf');
    });

    it.each([
      ['empty', { messages: [] }],
      ['disabled', { disabled: true }],
      ['streaming', { isStreaming: true }],
      ['without header', { showHeader: false }],
      ['borderless', { bordered: false }],
      ['bottom-anchored', { messageAnchor: 'bottom' }],
    ])('stays a named stop when %s', (_state, inputs) => {
      set(inputs);
      expect(attrs()).toEqual(['0', 'region', 'Message history']);
    });

    it('is region, not log (no live region of its own; the announcer stays the only one)', () => {
      expect(region().hasAttribute('aria-live')).toBe(false);
      expect(el().querySelectorAll('[aria-live="polite"][aria-atomic="true"]')).toHaveLength(1);
    });

    it('comes after the header and before the composer in the tab order', () => {
      set({ allowFileUpload: true });
      const tabbables = [...el().querySelectorAll<HTMLElement>('[tabindex], a[href], button, textarea')].filter(
        (e) => e.tabIndex >= 0 && !(e as HTMLButtonElement).disabled,
      );
      expect(tabbables[0]).toBe(region());
      expect(tabbables.slice(1).map((e) => e.className.split(' ')[0])).toEqual(['lc-chat__input', 'lc-chat__attach-btn']);
    });
  });

  describe('S1-1: axe scrollable-region-focusable on an overflowing history', () => {
    // jsdom has no layout: give the history a scroll overflow and its text a
    // rect below the scrollport (axe's `matches` reads text rects via Range),
    // so the rule applies.
    const proto = Range.prototype as unknown as { getClientRects?: () => DOMRect[] };
    const original = proto.getClientRects;
    beforeEach(() => {
      proto.getClientRects = () => [{ left: 0, right: 100, top: 900, bottom: 920, width: 100, height: 20 } as DOMRect];
    });
    afterEach(() => {
      if (original) proto.getClientRects = original;
      else delete proto.getClientRects;
    });
    const overflow = () => {
      document.body.appendChild(el());
      region().style.overflowY = 'auto';
      Object.defineProperty(region(), 'scrollHeight', { configurable: true, value: 900 });
      Object.defineProperty(region(), 'clientHeight', { configurable: true, value: 344 });
    };

    it('passes, with no violation at all', async () => {
      overflow();
      const results = await audit(el());
      expect(outcomeFor(results, 'scrollable-region-focusable', region())).toBe('pass');
      expect(violations(results)).toEqual([]);
    });

    it('would fail without the tab stop (the setup makes the rule apply)', async () => {
      overflow();
      region().removeAttribute('tabindex');
      expect(outcomeFor(await audit(el()), 'scrollable-region-focusable', region())).toBe('violation');
    });
  });

  describe('S1-4: the rest of the default DOM is unchanged', () => {
    it('adds no element: header, history, announcer, composer area; the thread is the only child', () => {
      const root = el().querySelector('.lc-chat') as HTMLElement;
      expect([...root.children].map((c) => c.className)).toEqual([
        'lc-chat__header',
        'lc-chat__messages',
        'lc-chat__sr-only lc-chat__announcer',
        'lc-chat__input-area',
      ]);
      expect([...region().children].map((c) => c.className)).toEqual(['lc-chat__thread']);
      expect(region().getAttributeNames().sort()).toEqual(['aria-label', 'class', 'role', 'tabindex']);
    });
  });

  describe('S1-3: the ring paints above the scrolled thread (SCSS)', () => {
    const css = compile(resolve(__dirname, 'chat.component.scss')).css;
    const rule = (selector: string) => {
      const at = css.indexOf(`\n${selector} {`);
      expect([selector, at >= 0]).toEqual([selector, true]);
      return css.slice(at, css.indexOf('}', at));
    };

    it('the history is a stacking context and the thread sits at z-index -1 inside it (both or neither)', () => {
      expect(rule('.lc-chat__messages')).toMatch(/\bisolation: isolate;/);
      expect(rule('.lc-chat__thread')).toMatch(/\bz-index: -1;/);
      expect(rule('.lc-chat__thread')).toMatch(/\bposition: relative;/);
    });

    it('without a header the ring follows the root corners (17 17 0 0), borderless keeps 0', () => {
      expect(rule('.lc-chat:not(.lc-chat--borderless) > .lc-chat__messages:first-child:focus-visible')).toMatch(
        /border-radius: calc\(var\(--border-radius-lg\) - 1px\) calc\(var\(--border-radius-lg\) - 1px\) 0 0;/,
      );
    });

    it('draws nothing at rest: no outline, border or radius on the history itself', () => {
      expect(rule('.lc-chat__messages')).not.toMatch(/outline|border/);
    });
  });
});
