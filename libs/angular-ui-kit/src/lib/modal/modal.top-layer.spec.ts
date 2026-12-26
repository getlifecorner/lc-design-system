import { ChangeDetectionStrategy, Component, createComponent, EnvironmentInjector, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { InteractivityChecker } from '@angular/cdk/a11y';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { fakeTopLayer, nameOf, type FakeTopLayer } from '../../testing/top-layer';
import { ModalComponent } from './modal.component';

/**
 * Since 4.1 an open dialog stands in the browser's top layer, above every
 * `z-index` of the page. jsdom has no popover API, so without the fake the dialog
 * is the one of 4.0: `position: fixed` with 999 and 1000.
 */
@Component({
  imports: [ModalComponent],
  template: `
    <button type="button" class="trigger">Rename</button>
    <lc-modal [open]="open()" [size]="size()" ariaLabel="Rename the file">
      <div slot="body">
        <button type="button" class="first">Names</button>
        <!-- eslint-disable-next-line @angular-eslint/template/no-autofocus -- an app may set it, and showPopover() reads it -->
        <input class="field" autofocus (focus)="log.push('focus')" (blur)="log.push('blur')" />
      </div>
    </lc-modal>
    <lc-modal [open]="second()" size="sm" ariaLabel="Discard the change?">
      <div slot="body"><button type="button" class="discard">Discard</button></div>
    </lc-modal>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly open = signal(false);
  readonly second = signal(false);
  readonly size = signal<'sm' | 'md'>('md');
  readonly log: string[] = [];
}

const TABBABLE = 'button, input, [tabindex]';
const q = <T extends HTMLElement>(selector: string) => document.querySelector(selector) as T;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];

describe('ModalComponent in the top layer (4.1)', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let layer: FakeTopLayer | undefined;

  const start = () => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [
        {
          provide: InteractivityChecker,
          useValue: { isFocusable: (e: Element) => e.matches(TABBABLE), isTabbable: (e: Element) => e.matches(TABBABLE), isVisible: () => true },
        },
      ],
    });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  };

  afterEach(() => {
    fixture?.destroy();
    layer?.restore();
    layer = undefined;
    document.body.style.overflow = '';
  });

  describe('with the popover API', () => {
    beforeEach(() => {
      layer = fakeTopLayer();
      start();
    });

    it('raises the backdrop, then the dialog, once and in the render that inserts them', () => {
      expect(layer?.calls).toEqual([]);
      host.open.set(true);
      fixture.detectChanges();
      expect(layer?.calls).toEqual(['show lc-modal-backdrop', 'show lc-modal']);
      expect(all('[popover]').map((el) => el.getAttribute('popover'))).toEqual(['manual', 'manual']);
      host.size.set('sm');
      fixture.detectChanges();
      expect(layer?.calls).toHaveLength(2);
    });

    it('gives the backdrop no part in the accessibility tree, and leaves the dialog its role', () => {
      host.open.set(true);
      fixture.detectChanges();
      expect(q('.lc-modal-backdrop').getAttribute('role')).toBe('presentation');
      expect(q('.lc-modal').getAttribute('role')).toBe('dialog');
      expect(q('.lc-modal').getAttribute('aria-modal')).toBe('true');
    });

    it('a dialog opened from a dialog stands above it, and leaves it there', () => {
      host.open.set(true);
      fixture.detectChanges();
      host.second.set(true);
      fixture.detectChanges();
      const [below, above] = all('.lc-modal');
      expect(layer?.shown()).toEqual([all('.lc-modal-backdrop')[0], below, all('.lc-modal-backdrop')[1], above]);
      host.second.set(false);
      fixture.detectChanges();
      expect(layer?.shown().map(nameOf)).toEqual(['lc-modal-backdrop', 'lc-modal']);
      host.open.set(false);
      fixture.detectChanges();
      expect(layer?.shown()).toEqual([]);
      // Leaving the document is enough.
      expect(layer?.calls.filter((call) => call.startsWith('hide'))).toEqual([]);
    });

    it('raises it before the focus goes in, and moves no focus itself: a field with `autofocus` stays untouched', async () => {
      q('.trigger').focus();
      let atRaise: Element | null = null;
      const show = HTMLElement.prototype.showPopover;
      jest.spyOn(HTMLElement.prototype, 'showPopover').mockImplementation(function (this: HTMLElement) {
        show.call(this);
        atRaise = document.activeElement;
      });
      host.open.set(true);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(atRaise).toBe(q('.trigger'));
      expect(document.activeElement).toBe(q('.lc-modal__close'));
      expect(host.log).toEqual([]);
      expect(q('.field').hasAttribute('autofocus')).toBe(true);
      host.open.set(false);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(document.activeElement).toBe(q('.trigger'));
      jest.restoreAllMocks();
    });

    it('`data-lc-top-layer="off"` on <html> keeps it on the page, read each time it opens', () => {
      document.documentElement.setAttribute('data-lc-top-layer', 'off');
      host.open.set(true);
      fixture.detectChanges();
      expect(all('[popover]')).toEqual([]);
      expect(q('.lc-modal-backdrop').hasAttribute('role')).toBe(false);
      expect(layer?.calls).toEqual([]);
      host.open.set(false);
      fixture.detectChanges();
      document.documentElement.removeAttribute('data-lc-top-layer');
      host.open.set(true);
      fixture.detectChanges();
      expect(layer?.shown().map(nameOf)).toEqual(['lc-modal-backdrop', 'lc-modal']);
    });

    it('drawn outside the document it stays on the page instead of failing', () => {
      const ref = createComponent(ModalComponent, { environmentInjector: TestBed.inject(EnvironmentInjector), hostElement: document.createElement('div') });
      ref.setInput('open', true);
      expect(() => {
        ref.changeDetectorRef.detectChanges();
        fixture.detectChanges();
      }).not.toThrow();
      expect(ref.location.nativeElement.querySelector('.lc-modal')).not.toBeNull();
      expect(ref.location.nativeElement.querySelector('[popover]')).toBeNull();
      ref.destroy();
    });
  });

  it('without the popover API the dialog has the elements and attributes of 4.0', () => {
    expect('showPopover' in document.body).toBe(false);
    start();
    host.open.set(true);
    fixture.detectChanges();
    expect(q('.lc-modal')).not.toBeNull();
    expect(all('[popover]')).toEqual([]);
    expect(q('.lc-modal-backdrop').getAttributeNames()).toEqual(['class']);
  });

  it('never carries the attribute in the template: a prerendered open dialog would be hidden', () => {
    expect(readFileSync(resolve(__dirname, 'modal.component.html'), 'utf8')).not.toMatch(/<[^!][^>]*popover/i);
  });

  describe('styles', () => {
    const file = 'modal/modal.component.scss';

    it('keep the place and the look the browser gives a popover away from both parts', () => {
      expect(valuesOf(file, '.lc-modal-backdrop', '')).toMatchObject({
        position: 'fixed', 'z-index': '999', width: 'auto', height: 'auto', margin: '0', padding: '0', border: '0', overflow: 'visible', color: 'inherit',
      });
      expect(valuesOf(file, '.lc-modal', '')).toMatchObject({
        position: 'fixed', 'z-index': '1000', inset: 'auto', top: '50%', left: '50%', height: 'auto', margin: '0', padding: '0', overflow: 'visible',
        'background-color': 'var(--lc-surface)', border: '1px solid var(--lc-hairline)', color: 'var(--lc-ink)',
      });
      // The reset comes first: `inset` after `top` and `left` would take the place away again.
      const names = Object.keys(valuesOf(file, '.lc-modal', ''));
      expect(names.indexOf('inset')).toBeLessThan(names.indexOf('top'));
      expect(names.indexOf('background')).toBeLessThan(names.indexOf('background-color'));
    });

    it('come before the sizes and the placements, which still win', () => {
      const rules = rulesOf(file);
      const at = (selector: string) => rules.findIndex((rule) => rule.selectors.includes(selector));
      const base = at('.lc-modal');
      expect(base).toBeGreaterThan(-1);
      expect(rules.filter((rule) => rule.at === '' && rule.selectors.includes('.lc-modal'))).toHaveLength(1);
      expect(at('.lc-modal--full')).toBeGreaterThan(base);
      expect(at('.lc-modal--placement-sheet:not(.lc-modal--full)')).toBeGreaterThan(base);
      expect(valuesOf(file, '.lc-modal--full', '')).toMatchObject({ height: '100%' });
      expect(valuesOf(file, '.lc-modal--placement-sheet:not(.lc-modal--full)', '')).toMatchObject({ right: '0', bottom: '0' });
    });

    it('draw no backdrop of the browser: an app rule for `::backdrop` would dim twice', () => {
      expect(valuesOf(file, '.lc-modal-backdrop::backdrop', '')).toEqual({ display: 'none' });
      expect(valuesOf(file, '.lc-modal::backdrop', '')).toEqual({ display: 'none' });
    });
  });
});
