import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { ModalComponent } from './modal.component';

/**
 * 4.1: `[showDividers]="false"` leaves out the lines of a short dialog and moves title
 * and buttons closer to the text, and `--lc-modal-title-font-size` sizes the title.
 */
describe('ModalComponent showDividers and title size', () => {
  const SHEET = 'modal/modal.component.scss';
  const OFF = '.lc-modal--no-dividers';

  beforeEach(() =>
    TestBed.configureTestingModule({ providers: [provideHttpClient(withXhr()), provideHttpClientTesting()] }),
  );

  function modal(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(ModalComponent);
    fixture.componentRef.setInput('open', true);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    const classes = () => Array.from((fixture.nativeElement as HTMLElement).querySelector('.lc-modal')?.classList ?? []).sort();
    return { fixture, classes };
  }

  it('draws the lines by default, and the dialog has the classes of 4.0', () => {
    const { fixture, classes } = modal({});
    expect(fixture.componentInstance.showDividers()).toBe(true);
    expect(classes()).toEqual(['lc-modal', 'lc-modal--md', 'lc-modal--placement-center', 'lc-surface']);
    expect(valuesOf(SHEET, '.lc-modal__header')).toMatchObject({
      padding: '1rem var(--lc-card-padding)',
      'border-bottom': '1px solid var(--lc-divider)',
    });
    expect(valuesOf(SHEET, '.lc-modal__body')).toMatchObject({ padding: 'var(--lc-card-padding)' });
    expect(valuesOf(SHEET, '.lc-modal__footer')).toMatchObject({
      padding: 'var(--lc-card-padding-sm) var(--lc-card-padding)',
      'border-top': '1px solid var(--lc-divider)',
    });
  });

  it.each(['center', 'auto', 'sheet', 'top'])('without them the dialog gets one class more, in placement %s', (placement) => {
    const { fixture, classes } = modal({ placement, size: 'sm', showDividers: false });
    const before = ['lc-modal', 'lc-modal--sm', `lc-modal--placement-${placement}`, 'lc-surface'].sort();
    expect(classes()).toEqual([...before, 'lc-modal--no-dividers'].sort());
    fixture.componentRef.setInput('showDividers', true);
    fixture.detectChanges();
    expect(classes()).toEqual(before);
  });

  it('CSS: no line, 4 px from the title to the text and from the text to the buttons, the card padding below them', () => {
    // The head lies over the body: the 44 px target of the × is higher than its room.
    expect(valuesOf(SHEET, `${OFF} .lc-modal__header`)).toEqual({ 'z-index': '1', 'padding-block-end': 'var(--lc-space-1)', 'border-block-end': '0' });
    expect(valuesOf(SHEET, `${OFF} .lc-modal__footer`)).toEqual({ 'padding-block': 'var(--lc-card-padding)', 'border-block-start': '0' });
    // A body without padding keeps none, and one without buttons below it keeps its end.
    const body = `${OFF}:not(.lc-modal--body-flush) .lc-modal__body`;
    expect(valuesOf(SHEET, body)).toEqual({ 'padding-block-start': 'var(--lc-space-1)' });
    expect(valuesOf(SHEET, `${body}:has(+ .lc-modal__footer:not(:empty))`)).toEqual({ 'padding-block-end': 'var(--lc-space-1)' });
    // The four rules are all, each stronger than the rule it changes (one class).
    expect(rulesOf(SHEET).filter((rule) => rule.selectors.some((selector) => selector.includes(OFF)))).toHaveLength(4);
  });

  it('a dialog without a footer has an empty one, so its body keeps its padding at the end', () => {
    const { fixture } = modal({ showDividers: false });
    const footer = (fixture.nativeElement as HTMLElement).querySelector('.lc-modal__footer') as HTMLElement;
    expect(footer.matches(':empty')).toBe(true);
  });

  it('CSS: the title takes --lc-modal-title-font-size, 18 px without it', () => {
    for (const level of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']) {
      expect(valuesOf(SHEET, `.lc-modal__header ${level}`)['font-size']).toBe('var(--lc-modal-title-font-size, var(--lc-font-size-lg))');
    }
  });
});
