import { ApplicationRef, ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { InteractivityChecker } from '@angular/cdk/a11y';
import type { ModalPlacement } from '@lifecorner/angular-ui-kit/modal';
import { ConfirmDialogComponent, type ConfirmDialogInitialFocus, type RequireTextConfig } from './confirm-dialog.component';
import { ConfirmService } from './confirm.service';

/**
 * 3.53 (request 074, finance-intelligence benutzer-2026-12-04 row 1, AC-22):
 * `initialFocus` 'first' | 'cancel' | 'confirm', also in `ConfirmOptions`.
 */
@Component({
  standalone: true,
  imports: [ConfirmDialogComponent],
  template: `
    <button type="button" class="trigger">Zugriff entziehen</button>
    <lc-confirm-dialog
      [open]="open()"
      variant="destructive"
      title="Zugriff entziehen?"
      message="Jana Berger verliert den Zugriff."
      confirmLabel="Entziehen"
      cancelLabel="Abbrechen"
      closeAriaLabel="Schließen"
      [placement]="placement()"
      [initialFocus]="initialFocus()"
      [requireText]="requireText()"
      [returnFocusTo]="returnTo()"
      (confirmed)="open.set(false)"
      (cancelled)="open.set(false)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly open = signal(false);
  readonly placement = signal<ModalPlacement>('center');
  readonly initialFocus = signal<ConfirmDialogInitialFocus>('first');
  readonly requireText = signal<RequireTextConfig | undefined>(undefined);
  readonly returnTo = signal<HTMLElement | null>(null);
}

const TABBABLE = 'button:not([disabled]), input, [tabindex]';
const q = <T extends HTMLElement>(selector: string) => document.querySelector(selector) as T;
const footerButton = (label: string) =>
  Array.from(document.querySelectorAll<HTMLButtonElement>('.lc-confirm__footer button')).find((b) => b.textContent?.includes(label)) as HTMLButtonElement;

describe('ConfirmDialogComponent — initialFocus (3.53, request 074)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [
        provideRouter([]),
        {
          provide: InteractivityChecker,
          useValue: { isFocusable: (e: Element) => e.matches(TABBABLE), isTabbable: (e: Element) => e.matches(TABBABLE), isVisible: () => true },
        },
      ],
    });
  });

  afterEach(() => (document.activeElement as HTMLElement | null)?.blur());

  describe('the component', () => {
    let fixture: ComponentFixture<Host>;
    let host: Host;

    async function settle() {
      fixture.detectChanges();
      await fixture.whenStable();
    }

    async function open(setup: (h: Host) => void = () => undefined) {
      fixture = TestBed.createComponent(Host);
      host = fixture.componentInstance;
      setup(host);
      await settle();
      (document.activeElement as HTMLElement | null)?.blur();
      host.open.set(true);
      await settle();
    }

    afterEach(() => fixture?.destroy());

    it("defaults to 'first': the × gets the focus, as before", async () => {
      await open();
      const dialog = fixture.debugElement.query((d) => d.name === 'lc-confirm-dialog').componentInstance as ConfirmDialogComponent;
      expect(dialog.initialFocus()).toBe('first');
      expect(document.activeElement).toBe(q('.lc-modal__close'));
    });

    it.each<ModalPlacement>(['center', 'auto'])("'cancel' (%s): the cancel button", async (placement) => {
      await open((h) => {
        h.placement.set(placement);
        h.initialFocus.set('cancel');
      });
      expect(document.activeElement).toBe(footerButton('Abbrechen'));
    });

    it("'confirm': the confirm button", async () => {
      await open((h) => h.initialFocus.set('confirm'));
      expect(document.activeElement).toBe(footerButton('Entziehen'));
    });

    it("'confirm' while it is disabled (requireText): the first focusable element", async () => {
      await open((h) => {
        h.initialFocus.set('confirm');
        h.requireText.set({ prompt: 'Zum Bestätigen „Jana“ eingeben', expected: 'Jana' });
      });
      expect(footerButton('Entziehen').disabled).toBe(true);
      expect(document.activeElement).toBe(q('.lc-modal__close'));
    });

    it("'cancel' with requireText: the cancel button", async () => {
      await open((h) => {
        h.initialFocus.set('cancel');
        h.requireText.set({ prompt: 'Zum Bestätigen „Jana“ eingeben', expected: 'Jana' });
      });
      expect(document.activeElement).toBe(footerButton('Abbrechen'));
    });

    it('returnFocusTo still works after a cancel', async () => {
      await open((h) => {
        h.initialFocus.set('cancel');
        h.returnTo.set(q('.trigger'));
      });
      footerButton('Abbrechen').click();
      await settle();
      expect(document.querySelector('[role="dialog"]')).toBeNull();
      expect(document.activeElement).toBe(q('.trigger'));
    });
  });

  describe('ConfirmService', () => {
    it("ConfirmOptions.initialFocus 'cancel' starts on the cancel button", async () => {
      const appRef = TestBed.inject(ApplicationRef);
      const result = TestBed.inject(ConfirmService).confirm({
        title: 'Zugriff entziehen?',
        message: 'Jana Berger verliert den Zugriff.',
        confirmLabel: 'Entziehen',
        cancelLabel: 'Abbrechen',
        initialFocus: 'cancel',
      });
      appRef.tick();
      await appRef.whenStable();
      expect(document.activeElement).toBe(footerButton('Abbrechen'));
      footerButton('Abbrechen').click();
      appRef.tick();
      await appRef.whenStable();
      await expect(result).resolves.toBe(false);
    });

    it('without the option the × gets the focus, as before', async () => {
      const appRef = TestBed.inject(ApplicationRef);
      const result = TestBed.inject(ConfirmService).confirm({ title: 'Zugriff entziehen?', message: 'Jana Berger verliert den Zugriff.' });
      appRef.tick();
      await appRef.whenStable();
      expect(document.activeElement).toBe(q('.lc-modal__close'));
      q<HTMLButtonElement>('.lc-modal__close').click();
      appRef.tick();
      await appRef.whenStable();
      await expect(result).resolves.toBe(false);
    });
  });
});
