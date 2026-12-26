import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { ListComponent, type ListVariant } from './list.component';

const ITEMS = [{ id: 'a', label: 'Have the roof load checked' }, { id: 'b', label: 'Order the raised beds' }];

/** The list of an app stands in a component of the app, not in the card's body itself. */
@Component({
  selector: 'lc-test-task-list',
  standalone: true,
  imports: [ListComponent],
  template: `<div><lc-list class="own" [items]="items" [flush]="true" /></div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TaskListComponent {
  readonly items = ITEMS;
}

@Component({
  standalone: true,
  imports: [CardComponent, ListComponent, TaskListComponent],
  template: `
    <lc-list class="page" [items]="items" [flush]="true" />
    <lc-card>
      <lc-list class="default" [items]="items" />
      <lc-list class="on-card" [items]="items" [flush]="flush()" [framed]="framed()" [variant]="variant()" />
      <lc-test-task-list />
    </lc-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  readonly items = ITEMS;
  readonly flush = signal(true);
  readonly framed = signal(false);
  readonly variant = signal<ListVariant>('default');
}

/**
 * 4.1: `flush` on a card, a drawer, a dialog or a popover. The host takes back the
 * padding of the body and the rows get it as their own, so the ground of a row and its
 * divider reach the edges while the texts stay on the edge of the heading. jsdom has no
 * layout: the classes are checked here, the pixels with story-shots on the story.
 */
describe('ListComponent flush', () => {
  const SHEET = 'list/list.component.scss';

  const render = () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const hosts = (name: string) => [...(el.querySelector(`.${name}`)?.classList ?? [])].filter((c) => c.startsWith('lc-list-host'));
    return { fixture, el, hosts };
  };

  it('works on a card, also in a component in between, and has no effect on the page', () => {
    const { hosts } = render();
    expect(hosts('on-card')).toEqual(['lc-list-host--flush']);
    expect(hosts('own')).toEqual(['lc-list-host--flush']);
    expect(hosts('page')).toEqual([]);
  });

  it('left out, the list lines up with the card as before', () => {
    const { hosts, fixture } = render();
    expect(hosts('default')).toEqual(['lc-list-host--bare']);
    fixture.componentInstance.flush.set(false);
    fixture.detectChanges();
    expect(hosts('on-card')).toEqual(['lc-list-host--bare']);
  });

  it('has no effect with a frame of its own: framed, or the variant card', () => {
    const { hosts, fixture } = render();
    fixture.componentInstance.framed.set(true);
    fixture.detectChanges();
    expect(hosts('on-card')).toEqual([]);
    fixture.componentInstance.framed.set(false);
    fixture.componentInstance.variant.set('card');
    fixture.detectChanges();
    expect(hosts('on-card')).toEqual([]);
  });

  it('changes nothing below the host: rows, roles and texts are those of the default list', () => {
    const { el } = render();
    const markup = (name: string) => el.querySelector(`.${name} .lc-list`)?.outerHTML;
    expect(markup('on-card')).toBeTruthy();
    expect(markup('on-card')).toBe(markup('default'));
  });

  it('takes back the padding of the body and gives it to the rows, whose ground and divider have no inset', () => {
    // In a body without padding `--_lc-surface-in` is unset: no margin, and the rows start where the card's title does.
    expect(valuesOf(SHEET, ':host(.lc-list-host--flush)')).toEqual({
      display: 'block',
      'margin-inline': 'calc(-1 * var(--_lc-surface-in, 0px))',
      '--_lc-list-in': 'var(--_lc-surface-in, var(--lc-card-padding))',
      '--_lc-list-divider-end': '0px',
      '--_lc-list-row-radius': '0',
    });
    expect(valuesOf(SHEET, ':host(.lc-list-host--flush) .lc-list')).toEqual({ 'border-radius': '0' });
  });

  it('stands after the reset of the host, which has less weight, and beside the rule of a list that lines up', () => {
    const hosts = rulesOf(SHEET).flatMap((rule) => rule.selectors).filter((selector) => selector.startsWith(':host'));
    expect(hosts.slice(0, 4)).toEqual([
      ':host',
      ':host(.lc-list-host--bare)',
      ':host(.lc-list-host--flush)',
      ':host(.lc-list-host--flush) .lc-list',
    ]);
  });
});
