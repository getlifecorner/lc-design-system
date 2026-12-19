import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatComponent, ChatMessage } from './chat.component';

/**
 * 3.63 (review 087 r1-2): a reader at the bottom stays at the bottom when the
 * history re-wraps or resizes without a new message (Storybook's padding
 * arriving late narrowed it by 32 px at 360 and left the latest turn 21–41 px
 * below the fold). r2-1: a turn that grows on its own (an image loads) is
 * followed too; the thread is clamped to the history's height, so every
 * turn is observed. jsdom has no ResizeObserver and no layout: a fake records
 * the targets and fires the callback only for an observed element, and the
 * layout reads the real turns' heights from `data-h`.
 */
class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  readonly targets: Element[] = [];
  disconnected = false;
  constructor(private readonly cb: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this);
  }
  observe(target: Element): void {
    this.targets.push(target);
  }
  unobserve(target: Element): void {
    this.targets.splice(this.targets.indexOf(target), 1);
  }
  disconnect(): void {
    this.disconnected = true;
  }
  fire(): void {
    this.cb([], this as unknown as ResizeObserver);
  }
  /** Fires as a browser would for a size change of `target`: only if it is observed. */
  fireFor(target: Element): boolean {
    if (!this.targets.includes(target)) return false;
    this.cb([{ target } as ResizeObserverEntry], this as unknown as ResizeObserver);
    return true;
  }
}

const messages: ChatMessage[] = [
  { id: '1', role: 'user', content: 'Hallo' },
  { id: '2', role: 'agent', content: 'Ich lese die Auszüge …', name: 'Assistent' },
];

describe('ChatComponent follows size changes at the bottom (3.63)', () => {
  let fixture: ComponentFixture<ChatComponent>;
  const original = (globalThis as { ResizeObserver?: unknown }).ResizeObserver;
  const container = (): HTMLElement => fixture.nativeElement.querySelector('.lc-chat__messages');
  const layout = (el: HTMLElement, scrollHeight: number, clientHeight: number) => {
    Object.defineProperty(el, 'scrollHeight', { get: () => scrollHeight, configurable: true });
    Object.defineProperty(el, 'clientHeight', { get: () => clientHeight, configurable: true });
  };
  /** The chat's own observer (child components, e.g. the icons or Markdown, may have theirs). */
  const ro = (): FakeResizeObserver => {
    const own = FakeResizeObserver.instances.find((o) => o.targets.includes(container()));
    if (!own) throw new Error('the chat observes no history');
    return own;
  };

  beforeEach(async () => {
    FakeResizeObserver.instances = [];
    (globalThis as { ResizeObserver?: unknown }).ResizeObserver = FakeResizeObserver;
    await TestBed.configureTestingModule({ imports: [ChatComponent] }).compileComponents();
    fixture = TestBed.createComponent(ChatComponent);
    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();
  });

  afterEach(() => {
    (globalThis as { ResizeObserver?: unknown }).ResizeObserver = original;
  });

  it('observes the history region, its thread and every turn', () => {
    expect(FakeResizeObserver.instances.filter((o) => o.targets.includes(container())).length).toBe(1);
    const thread: HTMLElement = fixture.nativeElement.querySelector('.lc-chat__thread');
    // r2-1: the turns are observed too (was: history and thread only).
    expect(ro().targets).toEqual([container(), thread, ...Array.from(thread.querySelectorAll('.lc-chat__message'))]);
  });

  it('scrolls to the bottom when the thread grows without a new message', () => {
    const el = container();
    layout(el, 560, 345);
    el.scrollTop = 215;
    el.dispatchEvent(new Event('scroll'));
    // The turns re-wrap: 21 px more, no scroll event.
    layout(el, 581, 345);
    ro().fire();
    expect(el.scrollTop).toBe(581);
  });

  it('does not move a reader who scrolled up', () => {
    const el = container();
    layout(el, 1000, 200);
    el.scrollTop = 100;
    el.dispatchEvent(new Event('scroll'));
    layout(el, 1040, 200);
    ro().fire();
    expect(el.scrollTop).toBe(100);
  });

  describe('a turn that grows on its own (r2-1, an image loads)', () => {
    const PAD = 16;
    const CLIENT = 345;
    const thread = (): HTMLElement => fixture.nativeElement.querySelector('.lc-chat__thread');
    const turns = (): HTMLElement[] => Array.from(thread().querySelectorAll<HTMLElement>('.lc-chat__message'));
    const lastTurn = (): HTMLElement => turns()[turns().length - 1];
    /** scrollHeight from the real turns: padding + each turn's `data-h` + 12 px gaps. */
    const realLayout = () => {
      const el = container();
      Object.defineProperty(el, 'clientHeight', { get: () => CLIENT, configurable: true });
      Object.defineProperty(el, 'scrollHeight', {
        get: () => {
          const hs = turns().map((t) => Number(t.dataset['h'] ?? 0));
          return Math.max(CLIENT, PAD + hs.reduce((a, b) => a + b, 0) + 12 * (hs.length - 1));
        },
        configurable: true,
      });
    };
    /** The last turn gains an image 120 px high once it has loaded. */
    const growLastTurn = (px: number) => {
      const last = lastTurn();
      const img = document.createElement('img');
      img.alt = '';
      last.querySelector('.lc-chat__bubble')?.appendChild(img);
      last.dataset['h'] = String(Number(last.dataset['h']) + px);
      return last;
    };

    beforeEach(() => {
      turns().forEach((t) => (t.dataset['h'] = '280'));
      realLayout();
    });

    it('keeps a reader at the bottom at the bottom when the last turn grows 120 px', () => {
      const el = container();
      el.scrollTop = el.scrollHeight - CLIENT; // 243 of 243
      el.dispatchEvent(new Event('scroll'));
      const last = growLastTurn(120);
      expect(el.scrollHeight - CLIENT).toBe(363); // 120 px below the reader
      // No scroll event and no new `messages` array: only the turn's size changed.
      expect(ro().fireFor(last)).toBe(true);
      expect(el.scrollTop).toBe(el.scrollHeight);
      expect(el.scrollHeight - el.scrollTop - CLIENT).toBeLessThanOrEqual(0);
    });

    it('does not move a reader who scrolled up when the last turn grows 120 px', () => {
      const el = container();
      el.scrollTop = 100;
      el.dispatchEvent(new Event('scroll'));
      const last = growLastTurn(120);
      expect(ro().fireFor(last)).toBe(true);
      expect(el.scrollTop).toBe(100);
    });

    it('observes a turn added later and stops observing a removed one', async () => {
      const removed = turns()[0];
      fixture.componentRef.setInput('messages', [
        ...messages.slice(1),
        { id: '3', role: 'agent', content: 'Hier ist das Diagramm.', name: 'Assistent' },
      ]);
      fixture.detectChanges();
      await Promise.resolve(); // MutationObserver records are delivered as a microtask
      const added = lastTurn();
      expect(added.textContent).toContain('Hier ist das Diagramm.');
      expect(ro().targets).toContain(added);
      expect(ro().targets).not.toContain(removed);
      added.dataset['h'] = '280';
      turns().forEach((t) => (t.dataset['h'] ??= '280'));
      const el = container();
      el.scrollTop = el.scrollHeight - CLIENT;
      el.dispatchEvent(new Event('scroll'));
      expect(ro().fireFor(growLastTurn(120))).toBe(true);
      expect(el.scrollTop).toBe(el.scrollHeight);
    });

    it('observes the typing row while it shows', async () => {
      fixture.componentRef.setInput('isStreaming', true);
      fixture.detectChanges();
      await Promise.resolve();
      const typing = fixture.nativeElement.querySelector('.lc-chat__typing')?.closest('.lc-chat__message');
      expect(typing).toBeTruthy();
      expect(ro().targets).toContain(typing);
    });
  });

  it('disconnects on destroy', () => {
    const observer = ro();
    fixture.destroy();
    expect(observer.disconnected).toBe(true);
  });
});
