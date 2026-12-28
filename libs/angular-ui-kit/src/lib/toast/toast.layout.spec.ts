import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { ToastComponent } from './toast.component';
import { ToastOutletComponent } from './toast-outlet.component';
import { ToastService, type Toast } from './toast.service';
import { valuesOf } from '../../testing/css-rules';

/**
 * 3.19.1:
 * - The toast's `:host` rule never applied (the component is
 *   `ViewEncapsulation.None`), so a standalone toast was inline and as wide as
 *   its parent. The rule now targets the element, outlet toasts excluded: the
 *   outlet sizes its stack (content-wide, 8 px apart, request
 *   053) and keeps doing so.
 * - A long German compound in the message is hyphenated at a syllable; the
 *   limit keeps short English words unhyphenated.
 */
describe('ToastComponent layout', () => {
  // Without the block for enlarged text (4.0), which names some of the parts again.
  const css = compile(resolve(__dirname, 'toast.component.scss')).css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@charset[^;]*;/g, '')
    .split('@container style(--_lc-text-enlarged')[0];
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim(), body: m[2] }));
  const rule = (selector: string) => {
    const found = rules.filter((r) => r.selector === selector);
    expect(found).toHaveLength(1);
    return found[0].body;
  };
  const STANDALONE = 'lc-toast:not(lc-toast-outlet lc-toast)';

  it('AC-3: a standalone toast is a block of at most 400 px with an 8 px bottom margin', () => {
    const host = rule(STANDALONE);
    expect(host).toMatch(/display: block;/);
    expect(host).toMatch(/\swidth: 100%;/);
    expect(host).toMatch(/max-width: 400px;/);
    expect(host).toMatch(/margin-bottom: var\(--lc-space-2\);/);
    // The dead rule is gone (it would mislead the next reader).
    expect(css).not.toMatch(/:host/);
  });

  it('AC-1: the message breaks long words with a hyphen, short words stay whole', () => {
    const message = rule('.lc-toast__message');
    expect(message).toMatch(/overflow-wrap: break-word;/);
    expect(message).toMatch(/hyphens: auto;/);
    // Stated reason (4.2): the limit is shared; enlarged text sets the property to 6 3 3 (styles/hyphenation.spec.ts).
    expect(message).toMatch(/hyphenate-limit-chars: var\(--_lc-hyphenate-limit, 12 4 3\);/);
  });

  it.each(['.lc-toast__message', '.lc-toast__action'])('4.2: %s reads the role of running text, not the base size', (selector) => {
    expect(valuesOf('toast/toast.component.scss', selector)['font-size']).toBe('var(--lc-text)');
  });

  it('4.2: an action goes below a message that would keep less than 6.75rem, at every text size', () => {
    const SHEET = 'toast/toast.component.scss';
    const row = '.lc-toast__container:has(> .lc-toast__action)';
    expect(valuesOf(SHEET, row)).toEqual({ 'flex-wrap': 'wrap', 'justify-content': 'flex-end' });
    expect(valuesOf(SHEET, `${row} > .lc-toast__message`)).toEqual({ 'flex-basis': 'min(6.75rem, 100% - 36px - var(--lc-space-3))' });
    // Without an action the message keeps its row.
    expect(valuesOf(SHEET, '.lc-toast__container')).not.toHaveProperty('flex-wrap');
  });

  it('4.2: the action wraps together with the ×, and a long label breaks', () => {
    const SHEET = 'toast/toast.component.scss';
    const action = valuesOf(SHEET, '.lc-toast__action');
    expect([action['max-width'], action['overflow-wrap'], action['hyphens']]).toEqual(['100%', 'anywhere', 'auto']);
    expect(valuesOf(SHEET, '.lc-toast__action:has(+ .lc-toast__close)')).toEqual({
      'max-width': 'calc(100% - var(--lc-space-3) - 20px)',
      'margin-inline-end': 'calc(var(--lc-space-3) + 20px)',
    });
    expect(valuesOf(SHEET, '.lc-toast__action + .lc-toast__close')).toEqual({
      // The size of the × itself: with `--lc-touch` (88 px at 200 % text) it lay over the action.
      'margin-inline-start': 'calc((20px - min(var(--lc-touch), 44px)) / 2 - var(--lc-space-3) - 20px)',
    });
  });

  it('4.1: from 125 % text on the parts wrap, and what wraps stands at the end; on one line nothing changes', () => {
    const SHEET = 'toast/toast.component.scss';
    expect(valuesOf(SHEET, '.lc-toast__container', /--_lc-text-enlarged: 1px/)).toEqual({ 'flex-wrap': 'wrap', 'justify-content': 'flex-end' });
    expect(valuesOf(SHEET, '.lc-toast__container')).toEqual({
      display: 'flex',
      'align-items': 'center',
      gap: 'var(--lc-space-3)',
      padding: '0.75rem 0.875rem',
    });
  });

  describe('which toasts the rule reaches', () => {
    const toast: Toast = {
      id: '1',
      message: 'Gespeichert.',
      tone: 'success',
      position: 'top-right',
      duration: 0,
      showCloseButton: true,
    };

    // TestBed renders a root component into a <div>: host the elements in a template.
    @Component({
      standalone: true,
      imports: [ToastComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `<div><lc-toast [toast]="toast" /></div>`,
    })
    class StandaloneHost {
      readonly toast = toast;
    }

    @Component({
      standalone: true,
      imports: [ToastOutletComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `<lc-toast-outlet />`,
    })
    class OutletHost {}

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [StandaloneHost, OutletHost],
        providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
      }).compileComponents();
    });

    it('AC-3: a toast placed directly matches; its host classes are unchanged', () => {
      const fixture = TestBed.createComponent(StandaloneHost);
      fixture.detectChanges();
      const host = (fixture.nativeElement as HTMLElement).querySelector('lc-toast') as HTMLElement;
      expect(host.matches(STANDALONE)).toBe(true);
      expect(host.className.split(' ').sort()).toEqual(['lc-toast', 'lc-toast--success']);
    });

    it('AC-4: a toast in lc-toast-outlet does not match (the outlet keeps its sizes)', () => {
      const fixture = TestBed.createComponent(OutletHost);
      const service = TestBed.inject(ToastService);
      fixture.detectChanges();
      service.show({ message: 'Gespeichert.', tone: 'success', duration: 0 });
      fixture.detectChanges();
      const toasts = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('lc-toast-outlet lc-toast'));
      expect(toasts).toHaveLength(1);
      expect(toasts[0].matches(STANDALONE)).toBe(false);
      service.closeAll();
    });
  });
});
