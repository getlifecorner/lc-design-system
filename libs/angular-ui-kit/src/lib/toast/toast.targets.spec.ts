import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { ToastComponent } from './toast.component';
import type { Toast } from './toast.service';

/**
 * the toast close button
 * (28 × 28) and the action (94 × 29) become 44 px tap targets. Negative
 * margins keep the toast, the message and the icon where they were.
 */
describe('ToastComponent tap targets', () => {
  // Without the block for enlarged text (4.0), which names some of the parts again.
  const css = compile(resolve(__dirname, 'toast.component.scss')).css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@charset[^;]*;/g, '')
    .split('@container style(--_lc-text-enlarged')[0];
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim(), body: m[2] }));
  const rule = (selector: string) => {
    const found = rules.filter((r) => r.selector === selector);
    expect(found).toHaveLength(1);
    return found[0].body;
  };

  it('AC-6: the close button is a 44 × 44 box whose margin keeps the 20 px icon slot', () => {
    const close = rule('.lc-toast__close');
    // Stated reason (4.0): the × is the shared part `close`, whose 32 px ground is the box without its padding.
    // Stated reason (4.2): it stays 44 px with enlarged text (`styles/parts.spec.ts` computes it).
    expect(close).toMatch(/\sinline-size: min\(var\(--lc-touch\), 44px\);/);
    expect(close).toMatch(/\sblock-size: min\(var\(--lc-touch\), 44px\);/);
    expect(close).toMatch(/background-clip: content-box;/);
    expect(close).toMatch(/margin: calc\(\(20px - min\(var\(--lc-touch\), 44px\)\) \/ 2\);/);
  });

  it('AC-6: the action is at least 44 × 44, centred on its old one-line box', () => {
    const action = rule('.lc-toast__action');
    expect(action).toMatch(/display: inline-flex;/);
    expect(action).toMatch(/align-items: center;/);
    expect(action).toMatch(/min-width: var\(--lc-touch\);/);
    expect(action).toMatch(/min-height: var\(--lc-touch\);/);
    expect(action).toMatch(
      /margin-block: min\(0px, (calc\()?\(1lh \+ 2 \* var\(--lc-space-1\) - var\(--lc-touch\)\) \/ 2\)?\);/,
    );
    expect(action).toMatch(/padding: var\(--lc-space-1\) var\(--lc-space-2\);/);
  });

  it('AC-9: both rings sit inside their boxes', () => {
    const action = rule('.lc-toast__action:focus-visible');
    expect(action).toMatch(/outline: 2px solid currentColor;/);
    expect(action).toMatch(/outline-offset: -2px;/);
    // Stated reason (4.0): the ring of the × is the kit's focus colour, on its 32 px ground.
    const close = rule('.lc-toast__close:focus-visible');
    expect(close).toMatch(/outline: 2px solid var\(--lc-focus\);/);
    // Stated reason (4.2): 44 px and 32 px at most, with enlarged text too.
    expect(close).toMatch(/outline-offset: calc\(-1 \* \(min\(var\(--lc-touch\), 44px\) - min\(2rem, 32px\)\) \/ 2\);/);
  });

  it('AC-6: a long word breaks inside the message', () => {
    expect(rule('.lc-toast__message')).toMatch(/overflow-wrap: break-word;/);
  });

  it('AC-9: keeps the DOM, the order and the names of 3.18', async () => {
    await TestBed.configureTestingModule({
      imports: [ToastComponent],
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(ToastComponent);
    const toast: Toast = {
      id: '1',
      message: 'Benachrichtigungseinstellungen gespeichert.',
      tone: 'info',
      position: 'top-right',
      duration: 5000,
      showCloseButton: true,
      action: { label: 'Rückgängig', onClick: () => undefined },
    };
    fixture.componentRef.setInput('toast', toast);
    fixture.componentRef.setInput('closeAriaLabel', 'Benachrichtigung schließen');
    fixture.detectChanges();
    const container = (fixture.nativeElement as HTMLElement).querySelector('.lc-toast__container') as HTMLElement;
    expect([...container.children].map((c) => [c.tagName, c.className, c.getAttribute('aria-label'), c.textContent?.trim()])).toEqual([
      ['DIV', 'lc-toast__icon', null, ''],
      ['DIV', 'lc-toast__message', null, 'Benachrichtigungseinstellungen gespeichert.'],
      ['BUTTON', 'lc-toast__action', null, 'Rückgängig'],
      ['BUTTON', 'lc-toast__close', 'Benachrichtigung schließen', ''],
    ]);
  });
});
