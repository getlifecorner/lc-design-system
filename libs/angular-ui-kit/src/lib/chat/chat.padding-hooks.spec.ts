import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { ChatComponent, type ChatMessage } from './chat.component';

/**
 * 3.62: the spacing
 * hooks are read where they are used, so a value on `lc-chat` or any ancestor
 * wins (AC-13); with `showAvatars=false` a status marker draws no connector
 * (AC-14). jsdom resolves no `var()` and no pseudo-element, so the compiled
 * rules are pinned here and the boxes are measured in the browser (build.md).
 */
describe('lc-chat padding hooks and connector without avatars (086)', () => {
  // Comments out first: the shared mixins' header comment contains a `{ … }`.
  const css = compile(resolve(__dirname, 'chat.component.scss')).css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selector: m[1].trim(),
    body: m[2].replace(/\s+/g, ' ').trim(),
  }));
  const body = (selector: string) => {
    const found = rules.filter((r) => r.selector === selector);
    expect([selector, found.length]).toEqual([selector, 1]);
    return found[0].body;
  };

  /** The 3.61 value of each hook, now its fallback; the text reads the role since 4.2 (15 px on touch). */
  const HOOKS: Record<string, string> = {
    '--lc-chat-thread-gap': 'var(--lc-space-3)',
    '--lc-chat-messages-padding-block': 'var(--lc-space-4)',
    '--lc-chat-messages-padding-inline': 'var(--lc-space-3)',
    '--lc-chat-bubble-font-size': 'var(--lc-text)',
    '--lc-chat-bubble-line-height': 'var(--lc-line-height-normal)',
    '--lc-chat-bubble-padding-block': 'var(--lc-space-2)',
    '--lc-chat-bubble-padding-inline': 'var(--lc-space-3)',
    '--lc-chat-header-padding-block': 'var(--lc-space-2)',
    '--lc-chat-input-area-padding': 'var(--lc-space-3)',
    '--lc-chat-composer-padding': 'var(--lc-space-2)',
  };

  it('AC-13: the kit declares none of the spacing hooks, so lc-chat or an ancestor sets them', () => {
    for (const hook of Object.keys(HOOKS)) {
      expect([hook, new RegExp(`${hook}\\s*:`).test(css)]).toEqual([hook, false]);
      // The fallbacks of the hooks are the 4.0 measures (`--lc-space-*`), not literal values.
    }
    // contentWidth still drives the reading column.
    expect(body('.lc-chat')).toMatch(/^--lc-chat-content-width: 46rem;/);
  });

  it('AC-13: every use reads its hook with the 3.61 value as fallback', () => {
    for (const [hook, fallback] of Object.entries(HOOKS)) {
      const uses = css.match(new RegExp(`var\\(${hook}[^-\\w][^;]*`, 'g')) ?? [];
      expect([hook, uses.length > 0]).toEqual([hook, true]);
      for (const use of uses) expect(use.startsWith(`var(${hook}, ${fallback})`)).toBe(true);
    }
    expect(body('.lc-chat__messages')).toContain(
      'padding-block: var(--lc-chat-messages-padding-block, var(--lc-space-4)); padding-inline: var(--lc-chat-messages-padding-inline, var(--lc-space-3));'
    );
    expect(body('.lc-chat__input-area')).toContain('padding: var(--lc-chat-input-area-padding, var(--lc-space-3));');
  });

  it('AC-14: the no-avatars rule hides only the connector', () => {
    expect(body('.lc-chat--no-avatars .lc-chat__marker::before')).toBe('display: none;');
    expect(rules.filter((r) => r.selector.includes('lc-chat--no-avatars')).map((r) => r.selector)).toEqual([
      '.lc-chat--no-avatars .lc-chat__marker::before',
    ]);
  });

  describe('DOM', () => {
    let fixture: ComponentFixture<ChatComponent>;
    const messages: ChatMessage[] = [
      { id: '1', role: 'user', content: 'Welche Monate fehlen?', timestamp: new Date(2026, 11, 16, 9, 0) },
      { id: '2', role: 'agent', content: 'Abgebrochen. Bis hierher belegt:', tone: 'info', timestamp: new Date(2026, 11, 16, 9, 1) },
      { id: '3', role: 'agent', content: 'Die Verbindung ist abgebrochen.', tone: 'danger', timestamp: new Date(2026, 11, 16, 9, 2) },
    ];
    const root = () => fixture.nativeElement.querySelector('.lc-chat') as HTMLElement;

    beforeEach(() => {
      fixture = TestBed.createComponent(ChatComponent);
      fixture.componentRef.setInput('messages', messages);
    });

    it('AC-14: showAvatars=false sets lc-chat--no-avatars; the status icon, prefix and roles stay', () => {
      fixture.componentRef.setInput('showAvatars', false);
      fixture.detectChanges();
      expect(root().classList.contains('lc-chat--no-avatars')).toBe(true);
      const status = Array.from(fixture.nativeElement.querySelectorAll('.lc-chat__message--agent')) as HTMLElement[];
      expect(status).toHaveLength(2);
      for (const msg of status) {
        expect(msg.querySelector('.lc-chat__marker .lc-chat__status-icon')).toBeTruthy();
        expect(msg.querySelector('.lc-chat__sr-only')?.textContent?.trim()).toBeTruthy();
      }
      expect(status[1].getAttribute('role')).toBe('alert');
      expect(status[0].getAttribute('aria-live')).toBeTruthy();
    });

    it('AC-14: by default (showAvatars=true) the root has the 3.61 classes', () => {
      fixture.detectChanges();
      expect(root().className).toBe('lc-chat lc-chat--width-full');
    });
  });
});
