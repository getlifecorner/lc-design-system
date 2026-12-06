import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CdkTrapFocus, InteractivityChecker } from '@angular/cdk/a11y';
import { ModalComponent, type ModalPlacement } from './modal.component';

/**
 * 3.53 (request 074, finance-intelligence benutzer-2026-12-04 row 1, AC-22):
 * `initialFocus` names the element that gets the focus at open. The CDK
 * focus trap runs here (a checker that sees the buttons), so the default
 * initial focus is the × as in the browser.
 */
@Component({
  standalone: true,
  imports: [ModalComponent],
  template: `
    <button type="button" class="trigger">Zugriff entziehen</button>
    <lc-modal [open]="open()" [placement]="placement()" [initialFocus]="initialFocus()" [returnFocusTo]="returnTo()" ariaLabel="Zugriff entziehen?" closeAriaLabel="Schließen">
      <div slot="body"><p>Jana Berger verliert den Zugriff.</p><div class="plain">Kein Ziel</div></div>
      <div slot="footer">
        <x-button data-autofocus class="cancel-host"><button type="button" class="cancel">Abbrechen</button></x-button>
        <button type="button" class="confirm">Entziehen</button>
      </div>
    </lc-modal>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
class Host {
  readonly open = signal(false);
  readonly placement = signal<ModalPlacement>('center');
  readonly initialFocus = signal<HTMLElement | string | null>(null);
  readonly returnTo = signal<HTMLElement | null>(null);
}

const TABBABLE = 'button, input, [tabindex]';
const q = <T extends HTMLElement>(selector: string) => document.querySelector(selector) as T;

describe('ModalComponent — initialFocus (3.53, request 074)', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  beforeEach(() => {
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
  });

  afterEach(() => {
    fixture.destroy();
    (document.activeElement as HTMLElement | null)?.blur();
  });

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function open() {
    (document.activeElement as HTMLElement | null)?.blur();
    host.open.set(true);
    await settle();
  }

  async function close() {
    host.open.set(false);
    await settle();
  }

  it('defaults to null: the first focusable element (the ×) gets the focus, as before', async () => {
    expect(fixture.debugElement.query(By.directive(ModalComponent)).componentInstance.initialFocus()).toBeNull();
    await open();
    expect(document.activeElement).toBe(q('.lc-modal__close'));
    expect(document.querySelector('[cdkfocusinitial]')).toBeNull();
  });

  it.each<ModalPlacement>(['center', 'auto'])(
    'a selector (%s): a custom-element host hands the focus to its button; the attribute goes at close',
    async (placement) => {
      host.placement.set(placement);
      host.initialFocus.set('[data-autofocus]');
      await open();
      expect(document.activeElement).toBe(q('.cancel'));
      expect(q('.cancel-host').hasAttribute('cdkfocusinitial')).toBe(true);
      await close();
      expect(q('.cancel-host')?.hasAttribute('cdkfocusinitial') ?? false).toBe(false);
    },
  );

  it('an element inside the dialog gets the focus', async () => {
    // The projected nodes live as long as the host view: take the element while it shows.
    await open();
    const confirm = q('.confirm');
    await close();
    host.initialFocus.set(confirm);
    await open();
    expect(document.activeElement).toBe(q('.confirm'));
  });

  it("either callback order: the trap's own initial focus lands on the target too", async () => {
    host.initialFocus.set('[data-autofocus]');
    await open();
    const trap = fixture.debugElement.query(By.directive(CdkTrapFocus)).injector.get(CdkTrapFocus);
    (document.activeElement as HTMLElement).blur();
    expect(trap.focusTrap.focusInitialElement()).toBe(true);
    expect(document.activeElement).toBe(q('.cancel'));
  });

  it('nothing matches, an invalid selector or a target that cannot take focus: the × as before', async () => {
    for (const wanted of ['.missing', '[[', '.plain']) {
      host.initialFocus.set(wanted);
      await open();
      expect([wanted, document.activeElement === q('.lc-modal__close')]).toEqual([wanted, true]);
      expect(document.querySelector('[cdkfocusinitial]')).toBeNull();
      await close();
    }
  });

  it('an element outside the dialog is ignored', async () => {
    host.initialFocus.set(q('.trigger'));
    await open();
    expect(document.activeElement).toBe(q('.lc-modal__close'));
  });

  it('read at every opening: back to null gives the × again', async () => {
    host.initialFocus.set('[data-autofocus]');
    await open();
    await close();
    host.initialFocus.set(null);
    await open();
    expect(document.activeElement).toBe(q('.lc-modal__close'));
  });

  it('returnFocusTo still returns the focus on close', async () => {
    host.initialFocus.set('[data-autofocus]');
    host.returnTo.set(q('.trigger'));
    await open();
    await close();
    expect(document.activeElement).toBe(q('.trigger'));
  });
});
