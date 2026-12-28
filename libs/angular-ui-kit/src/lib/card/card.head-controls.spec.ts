import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { CardComponent } from './card.component';

/**
 * 4.2: controls of the head wrap inside the card, a count keeps its width beside
 * a long title, and a selected card keeps its line under the pointer. The
 * geometry (0 px past the card, at least 12 px under the title, 13 px above the
 * body, in Chromium, WebKit and Firefox) is measured on the stories *Head
 * Controls* and *Long Title With Badge*.
 */
const SHEET = 'card/card.component.scss';
const TWO = ':where(:has(> :nth-child(2)):not(:has(input, select, textarea)))';
const ENLARGED = /@container style\(/;

@Component({
  imports: [CardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-card title="Aufgaben">
      <button card-header-action type="button">Duplizieren</button>
      <button card-header-action type="button">Archivieren</button>
      <button card-header-action type="button">Hinzufügen</button>
      <p>Inhalt</p>
    </lc-card>
  `,
})
class HostComponent {}

describe('lc-card: two or more controls in the head (4.2)', () => {
  it('are children of the action, which is what the rule counts', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const action = (fixture.nativeElement as HTMLElement).querySelector('.card__header-action') as HTMLElement;
    expect([...action.children].map((child) => child.tagName)).toEqual(['BUTTON', 'BUTTON', 'BUTTON']);
  });

  it('wrap; one control and a field beside a button stay as they were', () => {
    expect(valuesOf(SHEET, `.card__header-action${TWO}`)).toEqual({ 'flex-wrap': 'wrap', 'row-gap': '0' });
    expect(valuesOf(SHEET, '.card__header-action')).not.toHaveProperty('flex-wrap');
    expect(valuesOf(SHEET, '.card__header-action:where(:not(:empty))')).not.toHaveProperty('flex-wrap');
  });

  // The action reaches 12 px above and below its line. On a line of its own the first and the last row
  // bring that room with them; beside the title no width is free, so the boxes have no height there.
  it('the first and the last row bring the room above and below them', () => {
    for (const side of ['before', 'after']) {
      expect(valuesOf(SHEET, `.card__header-action${TWO}::${side}`)).toMatchObject({
        content: '""',
        flex: '1 1 0',
        'min-inline-size': '0',
        'max-inline-size': '0.1px',
        'aspect-ratio': '1/1000',
        'max-block-size': 'calc(var(--lc-control-height) + 24px)',
      });
    }
    expect(valuesOf(SHEET, `.card__header-action${TWO}::before`)['margin-inline-end']).toBe('-0.5rem');
    expect(valuesOf(SHEET, `.card__header-action${TWO}::after`)['margin-inline-start']).toBe('-0.5rem');
    // Then the head needs neither its own box nor the 12 px of a head with a subtitle.
    const head = '.card > .card__header:where(:has(> .card__header-action > :nth-child(2)):not(:has(> .card__header-action :is(input, select, textarea))))';
    expect(valuesOf(SHEET, head)).toEqual({ '--_lc-card-head-top': '0px' });
    expect(valuesOf(SHEET, `${head}::after`)).toEqual({ content: 'none' });
  });

  it('a control wider than its row narrows, whatever an app sets weighs more', () => {
    const selector = `:where(.card__header-action:has(> :nth-child(2)):not(:has(input, select, textarea))) > ::ng-deep *`;
    expect(valuesOf(SHEET, selector)).toEqual({ 'max-width': 'calc(100% - 0.1px)' });
  });

  it('with `headerActionWrap` and at enlarged text the rows are 8 px (0.5rem) apart, without the boxes', () => {
    const wrap = '.card-header-wrap .card__header-action:where(:has(> :nth-child(2)))';
    expect(valuesOf(SHEET, wrap)).toEqual({ 'row-gap': '0.5rem' });
    expect(valuesOf(SHEET, '.card-header-wrap.card-collapsible .card__header-action:where(:has(> :nth-child(2)))')).toEqual({
      'max-width': 'calc(100% - var(--lc-gap) - 20px)',
    });
    const large = '.card__header-action:where(:has(> :nth-child(2)))';
    expect(valuesOf(SHEET, large, ENLARGED)).toEqual({ 'row-gap': '0.5rem' });
    for (const side of ['before', 'after']) {
      expect(valuesOf(SHEET, `${wrap}::${side}`)).toEqual({ content: 'none' });
      expect(valuesOf(SHEET, `${large}::${side}`, ENLARGED)).toEqual({ content: 'none' });
    }
  });
});

describe('lc-card: a long title beside its badge (4.2)', () => {
  it('the title wraps and the badge keeps its width', () => {
    expect(valuesOf(SHEET, '.card__badge')['flex-shrink']).toBe('0');
    expect(valuesOf(SHEET, '.card__title')).not.toHaveProperty('white-space');
  });
});

describe('lc-card: a selected card under the pointer (4.2)', () => {
  it('keeps its accent line, on a button card and on a link card', () => {
    const line = valuesOf(SHEET, '.card-selected')['border'];
    expect(line).toBe('1px solid var(--lc-mark)');
    expect(valuesOf(SHEET, '.card-selected:hover')).toEqual({ 'border-color': 'var(--lc-mark)' });
    expect(valuesOf(SHEET, '.card-clickable:hover')['border-color']).toBe('var(--lc-field-line)');
  });

  // Equal weight: the later rule wins.
  it('stands after the hover of a clickable card and before `highlighted`', () => {
    const order = ['.card-clickable:hover', '.card-selected:hover', '.card-highlighted:hover'].map((selector) =>
      rulesOf(SHEET).findIndex((rule) => rule.selectors.includes(selector)),
    );
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(order[0]).toBeGreaterThan(-1);
  });
});
