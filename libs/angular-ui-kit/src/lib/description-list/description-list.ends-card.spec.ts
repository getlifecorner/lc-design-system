import { reflectComponentType } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DescriptionListComponent, type DescriptionListItem } from './description-list.component';
import { rulesOf } from '../../testing/css-rules';

/**
 * 4.2: `flushEnd`, a total that ends its card from a component of the app. The rule for
 * the element around the list is in the sheets of the card and the popover; this spec
 * pins the classes they look for. The pixels are measured on the story "Total Ends Its Card".
 */
describe('DescriptionListComponent flushEnd (4.2)', () => {
  const rows: DescriptionListItem[] = [
    { term: 'Morgenbucht roof garden', value: '€84,000.00' },
    { term: 'Ostkai courtyard', value: '€46,500.00' },
  ];
  const total: DescriptionListItem = { term: 'Budget total', value: '€130,500.00', total: true };
  let fixture: ComponentFixture<DescriptionListComponent>;
  let root: HTMLElement;

  const set = (inputs: Record<string, unknown>) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return [...root.classList].sort();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [DescriptionListComponent] });
    fixture = TestBed.createComponent(DescriptionListComponent);
    root = fixture.nativeElement as HTMLElement;
    set({ items: [...rows, total] });
  });

  it('is an optional input, off by default, and changes only classes of the host', () => {
    expect(reflectComponentType(DescriptionListComponent)?.inputs.map((input) => input.propName)).toContain('flushEnd');
    expect(fixture.componentInstance.flushEnd()).toBe(false);
    expect([...root.classList]).toEqual(['lc-dl-host--sum']);
    const markup = root.innerHTML;
    expect(set({ flushEnd: true })).toEqual(['lc-dl-host--flush', 'lc-dl-host--sum', 'lc-ends-card']);
    expect(root.innerHTML).toBe(markup);
  });

  it('includes `flush`, whether that is set or not', () => {
    expect(set({ flush: true })).toEqual(['lc-dl-host--flush', 'lc-dl-host--sum']);
    expect(set({ flushEnd: true })).toEqual(['lc-dl-host--flush', 'lc-dl-host--sum', 'lc-ends-card']);
    expect(set({ flush: false })).toEqual(['lc-dl-host--flush', 'lc-dl-host--sum', 'lc-ends-card']);
    expect(set({ flushEnd: false })).toEqual(['lc-dl-host--sum']);
  });

  it('a list that does not end with a total ends no card', () => {
    expect(set({ flushEnd: true, items: rows })).toEqual(['lc-dl-host--flush']);
    expect(set({ items: [total, ...rows] })).toEqual(['lc-dl-host--flush']);
    expect(set({ items: [...rows, total] })).toContain('lc-ends-card');
  });

  it('has no rule for the class itself: directly in the body the total ends the card already', () => {
    const selectors = rulesOf('description-list/description-list.component.scss').flatMap((rule) => rule.selectors);
    expect(selectors.filter((selector) => selector.includes('lc-ends-card'))).toEqual([]);
    expect(selectors).toContain('.card__body:last-child > :host(.lc-dl-host--sum:last-child)');
    expect(selectors).toContain('.popover__panel > :host(.lc-dl-host--sum:last-child)');
  });
});
