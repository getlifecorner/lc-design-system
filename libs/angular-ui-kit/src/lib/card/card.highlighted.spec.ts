import { TestBed } from '@angular/core/testing';
import { valuesOf } from '../../testing/css-rules';
import { CardComponent } from './card.component';

/**
 * 4.1: `highlighted` draws the border in the accent colour, for the one card of a
 * page that asks for something. It is a look, not a state: no tint and nothing
 * for a screen reader.
 */
describe('lc-card highlighted (4.1)', () => {
  const render = (inputs: Record<string, unknown> = {}) => {
    const fixture = TestBed.createComponent(CardComponent);
    Object.entries({ title: 'Freigabe', ...inputs }).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector('.card') as HTMLElement;
  };
  const attributes = (el: HTMLElement) =>
    el
      .getAttributeNames()
      .filter((name) => name !== 'class' && !name.startsWith('_ng'))
      .map((name) => `${name}=${el.getAttribute(name)}`)
      .sort();

  it('is off by default', () => {
    const fixture = TestBed.createComponent(CardComponent);
    expect(fixture.componentInstance.highlighted()).toBe(false);
    expect(render().classList).not.toContain('card-highlighted');
  });

  it.each<[string, Record<string, unknown>]>([
    ['plain', {}],
    ['clickable', { clickable: true }],
    ['link', { href: '#freigabe' }],
    ['collapsible', { collapsible: true }],
    ['flat', { variant: 'flat' }],
  ])('adds one class to a %s card and no attribute', (_, inputs) => {
    const before = render(inputs);
    const after = render({ ...inputs, highlighted: true });
    expect([...after.classList].filter((name) => !before.classList.contains(name))).toEqual(['card-highlighted']);
    expect(attributes(after)).toEqual(attributes(before));
  });

  it('keeps the tint of `selected`', () => {
    const card = render({ clickable: true, selected: true, highlighted: true });
    expect(card.classList).toContain('card-selected');
    expect(card.classList).toContain('card-highlighted');
  });

  it('does nothing on a muted card', () => {
    expect(render({ variant: 'muted', highlighted: true }).classList).not.toContain('card-highlighted');
  });

  it('is a border and nothing else, also while hovered; 2 px in forced colours', () => {
    for (const selector of ['.card-highlighted', '.card-highlighted:hover']) {
      expect(valuesOf('card/card.component.scss', selector)).toEqual({ border: '1px solid var(--lc-mark)' });
      expect(valuesOf('card/card.component.scss', selector, /forced-colors: active/)).toEqual({ border: '2px solid Highlight' });
    }
  });
});
