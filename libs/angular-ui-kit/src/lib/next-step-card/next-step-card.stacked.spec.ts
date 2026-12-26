import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { SplitButtonComponent } from '@lifecorner/angular-ui-kit/split-button';
import { splitSelectors, valuesOf } from '../../testing/css-rules';
import { NextStepCardComponent, type NextStepCardActionsLayout, type NextStepCardActionsStyle } from './next-step-card.component';

/**
 * 4.1: with `actionsLayout="stacked"` each button fills its line, not only its host.
 * jsdom has no layout, so the spec reads which elements the rule reaches; the widths are
 * measured in the stories *Stacked Cases* and *Stacked Cases DE* (each pair and each single
 * action, in both styles), *Stacked Actions*, *Stacked Built-in Actions (DE)* and *Equal
 * Answers Stacked*.
 */
@Component({
  imports: [NextStepCardComponent, ButtonComponent, SplitButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (projected()) {
      <lc-next-step-card title="No workspace yet" [actionsLayout]="layout()">
        <lc-button slot="actions" size="lg">Create a workspace</lc-button>
        <a slot="actions" class="btn btn-secondary" href="#/invite">Ask for an invitation</a>
        <lc-split-button slot="actions" [items]="[{ id: 'copy', label: 'Copy' }]" menuAriaLabel="More">Save</lc-split-button>
      </lc-next-step-card>
    } @else {
      <lc-next-step-card
        title="Waiting for approval"
        primaryLabel="Approve"
        secondaryLabel="Request changes"
        [actionsLayout]="layout()"
        [actionsStyle]="answers()"
        [linkLabel]="link() ? 'Open the plan' : undefined"
        [linkHref]="link() ? '#/plan' : undefined"
      />
    }
  `,
})
class Host {
  readonly projected = signal(false);
  readonly link = signal(false);
  readonly layout = signal<NextStepCardActionsLayout>('stacked');
  readonly answers = signal<NextStepCardActionsStyle>('default');
}

const SHEET = 'next-step-card/next-step-card.component.scss';
const AREA = ':host ::ng-deep .lc-next-step-card--actions-stacked .lc-next-step-card__actions';
const FILLS = ['> .btn', '> lc-button > .btn', '> .lc-next-step-card__actions-slot > .btn', '> .lc-next-step-card__actions-slot > lc-button > .btn'];
/** The rule as the browser matches it: Angular replaces `:host`, and `::ng-deep` leaves the rest unscoped. */
const SELECTOR = FILLS.map((part) => `lc-next-step-card .lc-next-step-card--actions-stacked .lc-next-step-card__actions ${part}`).join(', ');

describe('lc-next-step-card: stacked buttons fill their line (since 4.1)', () => {
  const render = (set: (host: Host) => void = () => undefined) => {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    set(fixture.componentInstance);
    fixture.detectChanges();
    // The card finds its projected actions after the first render.
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    return [...root.querySelectorAll<HTMLElement>('.lc-next-step-card__actions .btn')];
  };
  const filled = (buttons: HTMLElement[]) => buttons.filter((button) => button.matches(SELECTOR)).map((button) => button.textContent?.trim());

  it('gives the four places a button can stand in the full width', () => {
    for (const part of FILLS) expect(valuesOf(SHEET, `${AREA} ${part}`)).toEqual({ 'inline-size': '100%' });
    expect(splitSelectors(SELECTOR)).toHaveLength(FILLS.length);
  });

  it('reaches the built-in buttons, the link and both equal answers', () => {
    expect(filled(render())).toEqual(['Approve', 'Request changes']);
    TestBed.resetTestingModule();
    expect(filled(render((host) => host.link.set(true)))).toEqual(['Open the plan', 'Request changes']);
    TestBed.resetTestingModule();
    expect(filled(render((host) => host.answers.set('equal')))).toEqual(['Approve', 'Request changes']);
  });

  it('reaches projected buttons and links, but not the two parts of a split button', () => {
    const buttons = render((host) => host.projected.set(true));
    expect(buttons).toHaveLength(4);
    expect(filled(buttons)).toEqual(['Create a workspace', 'Ask for an invitation']);
  });

  it('leaves the inline layout alone', () => {
    expect(filled(render((host) => host.layout.set('inline')))).toEqual([]);
  });
});
