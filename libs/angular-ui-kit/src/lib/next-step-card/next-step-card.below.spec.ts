import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { audit, violations } from '../../testing/axe-jsdom';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import {
  NextStepCardComponent,
  type NextStepCardActionsLayout,
  type NextStepCardActionsStyle,
  type NextStepCardLayout,
  type NextStepCardVariant,
} from './next-step-card.component';

/**
 * 4.1: `actionsLayout="below"`, for a card with a form: the buttons stand under the field they
 * submit at every width, and a narrow card gives the field its full width. jsdom has no layout,
 * so this spec reads the classes, the order of the elements and the rules; widths and distances
 * are measured on the stories *Actions Below*, *Actions Below De*, *Actions Below Large Text*
 * and *Actions Below Cases*.
 */
@Component({
  imports: [NextStepCardComponent, InputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-next-step-card
      title="Ask for a site visit"
      message="We will call you and find a date."
      primaryLabel="Send request"
      [primaryDisabled]="disabled()"
      primaryDisabledReason="Enter your phone number first."
      [showDisabledReason]="true"
      secondaryLabel="Write to us"
      actionSize="lg"
      [actionsLayout]="actionsLayout()"
      [actionsStyle]="actionsStyle()"
      [layout]="layout()"
      [variant]="variant()"
      [dismissible]="dismissible()"
      [linkLabel]="link() ? 'Open the calendar' : undefined"
      [linkHref]="link() ? '#/calendar' : undefined"
    >
      <lc-input slot="body" type="tel" size="lg" label="Phone number" autocomplete="tel" />
      <span slot="actions-note">We call on working days.</span>
    </lc-next-step-card>
  `,
})
class FormHost {
  readonly disabled = signal(false);
  readonly actionsLayout = signal<NextStepCardActionsLayout>('below');
  readonly actionsStyle = signal<NextStepCardActionsStyle>('default');
  readonly layout = signal<NextStepCardLayout>('default');
  readonly variant = signal<NextStepCardVariant>('default');
  readonly dismissible = signal(false);
  readonly link = signal(false);
}

const SHEET = 'next-step-card/next-step-card.component.scss';
const BELOW = '.lc-next-step-card--actions-below';
const NARROW = /^@container lc-next-step-card \(width < 30rem\)$/;

const text = (element: Element | null | undefined) => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();

describe('lc-next-step-card: actionsLayout="below" (since 4.1)', () => {
  function render(set: (host: FormHost) => void = () => undefined) {
    const fixture = TestBed.createComponent(FormHost);
    set(fixture.componentInstance);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const card = root.querySelector('.lc-next-step-card') as HTMLElement;
    return { root, card, actions: () => [...card.querySelectorAll('.lc-next-step-card__actions .btn')].map(text) };
  }

  it('adds one class, and none with the other values', () => {
    expect(render().card.className.split(' ').sort()).toEqual(['lc-next-step-card', 'lc-next-step-card--actions-below', 'lc-next-step-card--neutral']);
    expect(render((host) => host.actionsLayout.set('inline')).card.className.split(' ').sort()).toEqual(['lc-next-step-card', 'lc-next-step-card--neutral']);
    expect(render((host) => host.actionsLayout.set('stacked')).card.className).not.toContain('actions-below');
  });

  it('wins over layout="row", which would put the button beside the field again', () => {
    const row = 'lc-next-step-card--row';
    expect(render((host) => host.layout.set('row')).card.classList).not.toContain(row);
    for (const value of ['inline', 'stacked'] as const) {
      expect(
        render((host) => {
          host.layout.set('row');
          host.actionsLayout.set(value);
        }).card.classList,
      ).toContain(row);
    }
  });

  it('keeps the classes of the soft and of the dismissible card', () => {
    const { card } = render((host) => {
      host.variant.set('soft');
      host.dismissible.set(true);
    });
    expect([...card.classList]).toEqual(expect.arrayContaining(['lc-next-step-card--soft', 'lc-next-step-card--dismissible', 'lc-next-step-card--actions-below']));
  });

  it('puts the primary, or the link in its place, before the secondary; inline keeps it last', () => {
    expect(render().actions()).toEqual(['Send request', 'Write to us']);
    expect(render((host) => host.link.set(true)).actions()).toEqual(['Open the calendar', 'Write to us']);
    expect(render((host) => host.actionsStyle.set('equal')).actions()).toEqual(['Send request', 'Write to us']);
    expect(render((host) => host.actionsLayout.set('inline')).actions()).toEqual(['Write to us', 'Send request']);
  });

  it('keeps the order of reading and of the Tab key: field, buttons, reason, note, ×', () => {
    const { card } = render((host) => {
      host.disabled.set(true);
      host.dismissible.set(true);
    });
    const parts = ['input', '.lc-next-step-card__buttons', '.lc-next-step-card__reason', '.lc-next-step-card__note', '.lc-next-step-card__dismiss'];
    const elements = parts.map((part) => card.querySelector(part) as HTMLElement);
    expect(elements).not.toContain(null);
    for (const [index, element] of elements.entries()) {
      if (index) expect(elements[index - 1].compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(card.querySelector('[tabindex]')).toBeNull();
  });

  it('is axe clean as a form card with a reason, a note and a ×', async () => {
    const { root } = render((host) => {
      host.disabled.set(true);
      host.dismissible.set(true);
    });
    document.body.append(root);
    expect(violations(await audit(root))).toEqual([]);
    root.remove();
  });

  describe('sheet', () => {
    const narrow = (selector: string) => valuesOf(SHEET, selector, NARROW);

    it('gives the actions a line of their own under the body, at the start of the text, at every width', () => {
      const line = { order: '1', flex: '1 1 100%', 'margin-inline-start': '0', 'padding-inline-start': 'var(--_nsc-indent)' };
      expect(valuesOf(SHEET, `${BELOW} .lc-next-step-card__actions`)).toEqual(line);
      expect(valuesOf(SHEET, `${BELOW} .lc-next-step-card__buttons`)).toEqual({ 'justify-content': 'flex-start' });
      // The same line as the stacked actions have.
      expect(valuesOf(SHEET, '.lc-next-step-card--actions-stacked .lc-next-step-card__actions')).toEqual(line);
    });

    it('leaves each button its own width: the full-width rules of stacked reach none of them', () => {
      const { card } = render();
      const reached = rulesOf(SHEET)
        .filter((rule) => rule.body['inline-size'] === '100%')
        .flatMap((rule) => rule.selectors.map((selector) => selector.replace(':host ::ng-deep ', '')))
        // The host is as wide as its parent; that is the card, not a button.
        .filter((selector) => selector !== ':host');
      expect(reached.length).toBeGreaterThan(0);
      expect(reached.every((selector) => selector.startsWith('.lc-next-step-card--actions-stacked '))).toBe(true);
      expect(reached.flatMap((selector) => [...(card.parentElement as HTMLElement).querySelectorAll(selector)])).toEqual([]);
    });

    it('puts only the title beside the icon tile of a narrow card; the rest has the full width', () => {
      expect(narrow(BELOW)).toEqual({ display: 'grid', 'grid-template-columns': 'minmax(0, 1fr)' });
      for (const part of ['icon', 'body', 'dismiss']) expect(narrow(`${BELOW} .lc-next-step-card__${part}`)).toMatchObject({ 'grid-area': '1/1' });
      expect(narrow(`${BELOW} .lc-next-step-card__dismiss`)).toMatchObject({ 'justify-self': 'end' });
      expect(narrow(`${BELOW} .lc-next-step-card__actions`)).toEqual({ 'padding-inline-start': '0' });

      const body = `${BELOW} .lc-next-step-card__body`;
      expect(narrow(body)).toMatchObject({ display: 'flex', 'flex-wrap': 'wrap', gap: 'var(--lc-gap-xs) var(--lc-gap)' });
      // The room of the tile in the first line of the text, as large as the tile itself.
      const tile = valuesOf(SHEET, '.lc-next-step-card__icon');
      expect(narrow(`${body}::before`)).toEqual({ content: '""', 'inline-size': tile['inline-size'], 'block-size': tile['block-size'] });
      expect(narrow(`${body} > *`)).toEqual({ flex: '1 1 100%', 'min-inline-size': '0' });
    });

    it('moves the title under the tile when its longest word has no room beside it', () => {
      const title = `${BELOW} .lc-next-step-card__body > .lc-next-step-card__title`;
      // `anywhere`, the value of the base rule, would make its narrowest width one letter.
      expect(narrow(title)).toEqual({ 'flex-basis': 'min-content', 'align-self': 'center', 'overflow-wrap': 'break-word' });
      expect(narrow(`${BELOW}.lc-next-step-card--dismissible .lc-next-step-card__body > .lc-next-step-card__title`)).toEqual({
        'margin-inline-end': 'calc(20px + var(--lc-gap))',
      });
    });

    it('stands after the block of the dismissible card, whose indent weighs the same', () => {
      const rules = rulesOf(SHEET);
      const indent = rules.findIndex((rule) => rule.selectors.includes('.lc-next-step-card--dismissible .lc-next-step-card__actions') && rule.at.includes('width < 44rem'));
      const own = rules.findIndex((rule) => rule.selectors.includes(`${BELOW} .lc-next-step-card__actions`) && NARROW.test(rule.at));
      expect(indent).toBeGreaterThan(-1);
      expect(own).toBeGreaterThan(indent);
    });

    it('asks no rule what the body holds, so a card with a field and without the value stays as it is', () => {
      const asking = rulesOf(SHEET).flatMap((rule) => rule.selectors.filter((selector) => selector.includes(':has(')));
      expect(asking.length).toBeGreaterThan(0);
      // The lines under the buttons, and a `fullWidth` button in the actions slot (next-step-card.full-width.spec.ts).
      const allowed = /:has\((?:> \.lc-next-step-card__note:not\(:empty\), > \.lc-next-step-card__reason|(?:\.lc-next-step-card__actions-slot )?\.btn-full-width(?:-mobile)?)\)/;
      for (const selector of asking) expect(selector).toMatch(allowed);
    });
  });
});
