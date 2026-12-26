import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { InteractivityChecker } from '@angular/cdk/a11y';
import { TopLayerService } from '@lifecorner/angular-ui-kit/internal/overlay';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { valuesOf } from '../../testing/css-rules';
import { fakeTopLayer, nameOf, type FakeTopLayer } from '../../testing/top-layer';
import { AssignmentComponent, type AssignmentValue } from './assignment.component';

/**
 * Since 4.1 a dialog stands in the browser's top layer, above everything on the page.
 * The copy of a dragged item goes there too, or the dialog would cover it. jsdom has
 * no popover API, so without the fake both stay on the page, as in 4.0.
 */
@Component({
  imports: [AssignmentComponent, ModalComponent],
  template: `
    <lc-modal [open]="true" ariaLabel="Import tasks">
      <div slot="body"><lc-assignment [slots]="slots" [items]="items" [(value)]="value" /></div>
    </lc-modal>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly items = [
    { key: 'title', label: 'Title', sample: 'Order the raised beds' },
    { key: 'due', label: 'Due on' },
  ];
  readonly slots = [{ key: 'task', label: 'Task' }];
  readonly value = signal<AssignmentValue>({});
}

const FOCUSABLE = 'button, [tabindex]';
const DIALOG = ['lc-modal-backdrop', 'lc-modal'];
const copy = () => document.querySelector<HTMLElement>('.cdk-overlay-container .lc-assignment__ghost');

describe('AssignmentComponent in a dialog of the top layer (4.1)', () => {
  let fixture: ComponentFixture<Host>;
  let layer: FakeTopLayer | undefined;

  const start = () => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [
        {
          provide: InteractivityChecker,
          useValue: { isFocusable: (e: Element) => e.matches(FOCUSABLE), isTabbable: (e: Element) => e.matches(FOCUSABLE), isVisible: () => true },
        },
      ],
    });
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
  };
  const under = (element: Element | null) => {
    (document as unknown as { elementFromPoint: unknown }).elementFromPoint = () => element;
  };
  const mouse = (type: string, target: EventTarget, x: number, y: number, buttons = 1) => {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, buttons, clientX: x, clientY: y });
    Object.defineProperties(event, { pointerType: { value: 'mouse' }, pointerId: { value: 1 } });
    target.dispatchEvent(event);
    fixture.detectChanges();
  };
  const drag = () => {
    under(null);
    mouse('pointerdown', document.querySelector('[data-item-key="title"]') as HTMLElement, 100, 100);
    mouse('pointermove', document, 140, 120);
  };

  afterEach(async () => {
    fixture?.destroy();
    layer?.restore();
    layer = undefined;
    document.body.style.overflow = '';
    // The guard against the click that ends a drag goes with the next task.
    await new Promise((resolve) => setTimeout(resolve));
  });

  describe('with the popover API', () => {
    beforeEach(() => {
      layer = fakeTopLayer();
      start();
    });

    it('raises the copy above the dialog while the mouse holds the item', () => {
      expect(layer?.shown().map(nameOf)).toEqual(DIALOG);
      drag();
      expect(layer?.shown().map(nameOf)).toEqual([...DIALOG, 'lc-assignment__ghost']);
      expect([copy()?.getAttribute('popover'), copy()?.getAttribute('aria-hidden')]).toEqual(['manual', 'true']);
      // jsdom puts the item at 0, 0; it is held at 100, 100.
      expect(copy()?.style.transform).toBe('translate(40px, 20px)');
      // Raised once; the moves after it only shift it.
      mouse('pointermove', document, 160, 130);
      expect(layer?.calls.filter((call) => call.endsWith('lc-assignment__ghost'))).toEqual(['show lc-assignment__ghost']);
    });

    it('takes it away with the drop and with Escape, and the dialog stays', () => {
      drag();
      under(document.querySelector('.lc-assignment__target'));
      mouse('pointermove', document, 160, 130);
      mouse('pointerup', document, 160, 130, 0);
      expect(fixture.componentInstance.value()).toEqual({ task: 'title' });
      expect([copy(), layer?.shown().map(nameOf)]).toEqual([null, DIALOG]);

      fixture.componentInstance.value.set({});
      fixture.detectChanges();
      drag();
      document.querySelector('.lc-modal__close')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      fixture.detectChanges();
      expect([copy(), layer?.shown().map(nameOf)]).toEqual([null, DIALOG]);
    });

    it('does not count as a layer, so the toasts stay where they are', () => {
      const top = TestBed.inject(TopLayerService).top();
      expect(top).toBeGreaterThan(0);
      drag();
      expect(copy()).not.toBeNull();
      expect(TestBed.inject(TopLayerService).top()).toBe(top);
    });

    it('`data-lc-top-layer="off"` on <html> keeps it on the page, like the dialog', () => {
      document.documentElement.setAttribute('data-lc-top-layer', 'off');
      drag();
      expect(copy()?.hasAttribute('popover')).toBe(false);
      expect(layer?.shown().map(nameOf)).toEqual(DIALOG);
    });
  });

  it('without the popover API it stands in the overlay container, as in 4.0', () => {
    start();
    drag();
    expect(copy()?.hasAttribute('popover')).toBe(false);
    expect(copy()?.hasAttribute('role')).toBe(false);
  });

  it('keeps the place and the look of 4.0: the browser\'s styles for a popover are undone', () => {
    expect(valuesOf('assignment/assignment.component.scss', '.lc-assignment__ghost')).toMatchObject({
      position: 'fixed',
      top: '0',
      left: '0',
      right: 'auto',
      bottom: 'auto',
      margin: '0',
      overflow: 'visible',
      padding: '3px 12px',
      border: '1px solid var(--lc-hairline)',
      color: 'var(--lc-ink)',
      'background-color': 'var(--lc-surface)',
    });
  });
});
