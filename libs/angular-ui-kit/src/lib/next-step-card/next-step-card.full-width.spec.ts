import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ButtonComponent, ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { NextStepCardComponent, type NextStepCardActionsLayout, type NextStepCardLayout } from './next-step-card.component';

/**
 * A projected button with `fullWidth` fills a line of its own in the card; in 4.0 it was as wide
 * as its label. jsdom has no layout, so this spec reads the rules and asks which elements of a
 * rendered card they reach; the widths are measured on the stories *Full Width Action*,
 * *Full Width On Mobile* and *Row Layout Full Width*.
 */
@Component({
  imports: [NextStepCardComponent, ButtonComponent, ButtonLinkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-next-step-card id="two-buttons" title="Approve the planting plan" [layout]="layout()" [actionsLayout]="actionsLayout()">
      <lc-button slot="actions" [fullWidth]="true">Approve</lc-button>
      <lc-button slot="actions" variant="outline">Ask a question</lc-button>
    </lc-next-step-card>
    <lc-next-step-card id="link" title="Approve the planting plan" [layout]="layout()" [actionsLayout]="actionsLayout()">
      <a lcButton slot="actions" href="#" [fullWidth]="true">Open the plan</a>
    </lc-next-step-card>
    <lc-next-step-card id="wrapper" title="Approve the planting plan" [layout]="layout()" [actionsLayout]="actionsLayout()">
      <div slot="actions"><lc-button [fullWidth]="true">Approve</lc-button></div>
    </lc-next-step-card>
    <lc-next-step-card id="mobile" title="Approve the planting plan" [layout]="layout()" [actionsLayout]="actionsLayout()">
      <lc-button slot="actions" fullWidth="mobile">Approve</lc-button>
    </lc-next-step-card>
    <lc-next-step-card id="own-width" title="Approve the planting plan" [layout]="layout()" [actionsLayout]="actionsLayout()">
      <lc-button slot="actions">Approve</lc-button>
    </lc-next-step-card>
    <lc-next-step-card id="in-the-body" title="Approve the planting plan" [layout]="layout()" [actionsLayout]="actionsLayout()">
      <lc-button slot="body" [fullWidth]="true">Choose a date</lc-button>
      <lc-button slot="actions">Approve</lc-button>
    </lc-next-step-card>
  `,
})
class HostComponent {
  readonly layout = signal<NextStepCardLayout>('default');
  readonly actionsLayout = signal<NextStepCardActionsLayout>('inline');
}

const SHEET = 'next-step-card/next-step-card.component.scss';
const NARROWER = '@container lc-next-step-card (width < 44rem)';
const WIDE = '@container lc-next-step-card (width >= 44rem)';
const PHONE = '@media (max-width: 480.98px)';
const CARD = '.lc-next-step-card';
const NOT_A_ROW = '.lc-next-step-card:not(.lc-next-step-card--row)';

/** The actions area that gets a line of its own. */
const area = (button: string, card = CARD) => `${card}:not(.lc-next-step-card--actions-below) .lc-next-step-card__actions:has(.lc-next-step-card__actions-slot ${button})`;
/** The element in the slot that fills that line. */
const item = (button: string, card = CARD) => `:host ::ng-deep ${card} .lc-next-step-card__actions-slot > :has(${button})`;

const exactly = (at: string) => new RegExp(`^${at.replace(/[()]/g, '\\$&')}$`);

describe('lc-next-step-card: a projected button with fullWidth', () => {
  function render(layout: NextStepCardLayout = 'default', actionsLayout: NextStepCardActionsLayout = 'inline') {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.layout.set(layout);
    fixture.componentInstance.actionsLayout.set(actionsLayout);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const matching = (part: string, selector: string) =>
      [...root.querySelectorAll(part)]
        .filter((element) => element.matches(selector.replace(':host ::ng-deep ', '')))
        .map((element) => `${element.closest('lc-next-step-card')?.id}${part.endsWith('> *') ? `: ${element.localName}` : ''}`);
    return {
      /** The cards whose actions get a line of their own. */
      lines: (button: string, card?: string) => matching('.lc-next-step-card__actions', area(button, card)),
      /** The elements in the slot that fill it. */
      items: (button: string, card?: string) => matching('.lc-next-step-card__actions-slot > *', item(button, card)),
    };
  }

  it('has its rule on both sides of 44rem, and for "mobile" in the media query of the button only', () => {
    const at = (button: string) => rulesOf(SHEET).filter((rule) => rule.selectors.some((selector) => selector.includes(`${button})`))).map((rule) => rule.at);
    expect(at('.btn-full-width')).toEqual([NARROWER, NARROWER, NARROWER, WIDE, WIDE, WIDE]);
    expect(at('.btn-full-width-mobile')).toEqual([PHONE, PHONE, PHONE]);
    expect(valuesOf('button/button.component.scss', '.btn-full-width-mobile', exactly(PHONE))).toEqual({ width: '100%' });
  });

  it.each([
    ['below 44rem', '.btn-full-width', NARROWER, CARD],
    ['from 44rem, unless the card is a row', '.btn-full-width', WIDE, NOT_A_ROW],
    ['"mobile", on a phone', '.btn-full-width-mobile', PHONE, CARD],
  ])('gives the actions a line of their own at the start of the text, and the button fills it: %s', (_name, button, at, card) => {
    expect(valuesOf(SHEET, area(button, card), exactly(at))).toEqual({
      order: '1',
      flex: '1 1 100%',
      'margin-inline-start': '0',
      'padding-inline-start': 'var(--_nsc-indent)',
    });
    expect(valuesOf(SHEET, `${area(button, card)} > .lc-next-step-card__buttons`, exactly(at))).toEqual({ 'justify-content': 'flex-start' });
    expect(valuesOf(SHEET, item(button, card), exactly(at))).toEqual({ flex: '1 1 100%' });
  });

  it('reaches a button, a button link and a button in a wrapper, but none without fullWidth and none in the body', () => {
    const { lines, items } = render();
    expect(lines('.btn-full-width')).toEqual(['two-buttons', 'link', 'wrapper']);
    expect(lines('.btn-full-width-mobile')).toEqual(['mobile']);
    // Once per card: "Ask a question" keeps its own width. The link has the class, and with it 100 %, itself.
    expect(items('.btn-full-width')).toEqual(['two-buttons: lc-button', 'wrapper: div']);
    expect(items('.btn-full-width-mobile')).toEqual(['mobile: lc-button']);
  });

  it('leaves the line of actionsLayout="below" as it is; the button fills it', () => {
    const { lines, items } = render('default', 'below');
    expect([...lines('.btn-full-width'), ...lines('.btn-full-width-mobile')]).toEqual([]);
    expect(items('.btn-full-width')).toEqual(['two-buttons: lc-button', 'wrapper: div']);
  });

  it('leaves a row from 44rem as it is; a narrower one is the default card', () => {
    const { lines, items } = render('row');
    expect([...lines('.btn-full-width', NOT_A_ROW), ...items('.btn-full-width', NOT_A_ROW)]).toEqual([]);
    expect(lines('.btn-full-width')).toEqual(['two-buttons', 'link', 'wrapper']);
  });
});
