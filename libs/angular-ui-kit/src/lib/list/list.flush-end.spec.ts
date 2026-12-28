import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { valuesOf } from '../../testing/css-rules';
import { ListComponent, type ListVariant } from './list.component';

@Component({
  standalone: true,
  imports: [CardComponent, ListComponent],
  template: `
    <lc-list class="page" [items]="items" [flushEnd]="true" />
    <lc-card>
      <lc-list class="flush" [items]="items" [flush]="true" />
      <lc-list class="both" [items]="items" [flush]="true" [flushEnd]="true" />
      <div><lc-list class="end" [items]="items" [flushEnd]="flushEnd()" [framed]="framed()" [variant]="variant()" /></div>
    </lc-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  readonly items = [{ id: 'a', label: 'Have the roof load checked' }, { id: 'b', label: 'Order the raised beds' }];
  readonly flushEnd = signal(true);
  readonly framed = signal(false);
  readonly variant = signal<ListVariant>('default');
}

/**
 * 4.2: `flushEnd`, the list that ends its card. It is `flush` and marks itself with
 * `lc-ends-card`, which the sheets of the card and the popover look for. jsdom has no
 * layout: the edge and the corners are measured in the browser.
 */
describe('ListComponent flushEnd', () => {
  const render = () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const hosts = (name: string) =>
      [...((fixture.nativeElement as HTMLElement).querySelector(`.${name}`)?.classList ?? [])].filter((c) => c.startsWith('lc-')).sort();
    return { fixture, hosts };
  };

  it('is `flush` and the end of the card, at any depth', () => {
    const { hosts } = render();
    expect(hosts('end')).toEqual(['lc-ends-card', 'lc-list-host--flush']);
    expect(hosts('both')).toEqual(['lc-ends-card', 'lc-list-host--flush']);
  });

  it('changes nothing for `flush` alone, on the page and left out', () => {
    const { hosts, fixture } = render();
    expect(hosts('flush')).toEqual(['lc-list-host--flush']);
    expect(hosts('page')).toEqual([]);
    fixture.componentInstance.flushEnd.set(false);
    fixture.detectChanges();
    expect(hosts('end')).toEqual(['lc-list-host--bare']);
  });

  it('has no effect with a frame of its own: framed, or the variant card', () => {
    const { hosts, fixture } = render();
    fixture.componentInstance.framed.set(true);
    fixture.detectChanges();
    expect(hosts('end')).toEqual([]);
    fixture.componentInstance.framed.set(false);
    fixture.componentInstance.variant.set('card');
    fixture.detectChanges();
    expect(hosts('end')).toEqual([]);
  });

  it.each(['.card__body:last-child > :host(.lc-ends-card:last-child)', '.popover__panel > :host(.lc-ends-card:last-child)'])(
    '%s takes the rest of the card, its padding and its lower corners',
    (selector) => {
      expect(valuesOf('list/list.component.scss', selector)).toEqual({
        'flex-grow': '1',
        overflow: 'clip',
        'margin-block-end': 'calc(-1 * var(--_lc-surface-in, 0px))',
        'border-end-start-radius': 'inherit',
        'border-end-end-radius': 'inherit',
      });
    },
  );
});
