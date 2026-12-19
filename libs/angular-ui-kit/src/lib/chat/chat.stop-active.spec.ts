import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatComponent, type ChatSendEvent } from './chat.component';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * 3.63 (request 087, finance-intelligence fragen-2026-12-15 row 15, AC-26…AC-29):
 * `stopActive` turns the send button into the stop button without
 * `isStreaming` and keeps it enabled while `disabled` locks the field.
 */
describe('lc-chat stopActive (3.63)', () => {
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
  const region = () => el().querySelector('.lc-chat__messages') as HTMLElement;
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
    set({ messages: [{ id: 'a', role: 'agent', status: 'info', content: 'Ich lese die Auszüge …' }] });
  });

  afterEach(() => {
    fixture.destroy();
    (fixture.nativeElement as HTMLElement).remove();
  });

  it('defaults to false', () => {
    expect(fixture.componentInstance.stopActive()).toBe(false);
  });

  it('without stoppable does nothing: the send button stays (AC-29)', () => {
    set({ stopActive: true });
    expect(button().classList.contains('lc-chat__send-btn--stop')).toBe(false);
    expect(button().getAttribute('aria-label')).toBe('Send');
  });

  it('with stoppable the send button is the stop button, without dots, cursor or badge (AC-26)', () => {
    set({ stoppable: true, stopActive: true, stopLabel: 'Antwort stoppen' });
    expect(button().classList.contains('lc-chat__send-btn--stop')).toBe(true);
    expect(button().getAttribute('aria-label')).toBe('Antwort stoppen');
    expect(button().disabled).toBe(false);
    expect(el().querySelector('.lc-chat__typing')).toBeNull();
    expect(el().querySelector('.lc-chat__cursor--visible')).toBeNull();
    expect(el().querySelector('.lc-chat__streaming-badge')).toBeNull();
  });

  it('stays enabled while disabled locks the field and attach; a click emits stopRequest once (AC-27)', () => {
    set({ stoppable: true, stopActive: true, disabled: true, allowFileUpload: true });
    expect(field().disabled).toBe(true);
    const attach = el().querySelector('.lc-chat__attach-btn') as HTMLButtonElement | null;
    if (attach) expect(attach.disabled).toBe(true);
    expect(button().disabled).toBe(false);
    // A native <button> turns Enter and Space into a click; jsdom doesn't, so the click stands for all three.
    button().click();
    expect(stops).toBe(1);
    expect(sent).toEqual([]);
  });

  it('stop mode through isStreaming alone: disabled still disables the button (as 3.62, AC-27)', () => {
    set({ stoppable: true, isStreaming: true, disabled: true });
    expect(button().disabled).toBe(true);
    button().click();
    expect(stops).toBe(0);
  });

  it('Enter in the field sends nothing and keeps the text in stop mode (AC-28)', () => {
    set({ stoppable: true, stopActive: true });
    field().value = 'Nächste Frage';
    field().dispatchEvent(new Event('input', { bubbles: true }));
    const event = enter();
    expect(event.defaultPrevented).toBe(true);
    expect(sent).toEqual([]);
    expect(field().value).toBe('Nächste Frage');
  });

  it('stop mode ending with the focus on the stop button and the field still disabled: the focus goes to the history region (AC-28)', () => {
    set({ stoppable: true, stopActive: true, disabled: true });
    button().focus();
    expect(document.activeElement).toBe(button());
    set({ stopActive: false });
    expect(button().disabled).toBe(true);
    expect(document.activeElement).toBe(region());
    expect(document.activeElement).not.toBe(document.body);
  });

  it('stop mode ending with the field enabled in the same change: the focus ends on the field (AC-28)', async () => {
    set({ stoppable: true, stopActive: true, disabled: true });
    button().focus();
    set({ stopActive: false, disabled: false });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(document.activeElement).toBe(field());
  });

  it('stop mode ending with an enabled field: the focus goes to the field, as 3.61 (AC-28)', () => {
    set({ stoppable: true, stopActive: true });
    button().focus();
    set({ stopActive: false });
    expect(document.activeElement).toBe(field());
  });

  it('axe: no violations with stopActive and disabled', async () => {
    set({ stoppable: true, stopActive: true, disabled: true, stopLabel: 'Antwort stoppen' });
    expect(violations(await audit(el()))).toEqual([]);
  });
});
