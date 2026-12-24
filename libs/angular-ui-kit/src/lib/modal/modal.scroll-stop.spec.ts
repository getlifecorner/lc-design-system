import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { jest } from '@jest/globals';
import { ModalComponent } from './modal.component';

/** Since 4.0: a scrolling body with nothing to Tab to is a named stop of its own (WCAG 2.1.1). */
@Component({
  imports: [ModalComponent],
  template: `
    <lc-modal [open]="true" ariaLabelledBy="modal-title" [showCloseButton]="true">
      <h2 slot="header" id="modal-title">Edit project</h2>
      <div slot="body">
        @if (withButton()) {
          <button type="button">Save</button>
        }
        <p>Long content</p>
      </div>
    </lc-modal>
  `,
})
class HostComponent {
  readonly withButton = signal(false);
}

describe('ModalComponent scroll stop (4.0)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let spies: jest.SpiedGetter<number>[];
  const body = (): HTMLElement => document.querySelector('.lc-modal__body') as HTMLElement;

  const scrolling = (withButton: boolean): void => {
    spies = [
      jest.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(600),
      jest.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(200),
    ];
    fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.withButton.set(withButton);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
  });

  afterEach(() => {
    spies?.forEach((spy) => spy.mockRestore());
    fixture?.destroy();
  });

  it('with nothing focusable: a region named by the title, tabbable', () => {
    scrolling(false);
    expect(body().getAttribute('tabindex')).toBe('0');
    expect(body().getAttribute('role')).toBe('region');
    expect(body().getAttribute('aria-labelledby')).toBe('modal-title');
  });

  it('with a focusable control: not a stop of its own', () => {
    scrolling(true);
    expect(body().hasAttribute('tabindex')).toBe(false);
  });
});
