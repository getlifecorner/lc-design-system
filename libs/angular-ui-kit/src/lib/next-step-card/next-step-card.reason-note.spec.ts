import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { audit, violations } from '../../testing/axe-jsdom';
import { valuesOf } from '../../testing/css-rules';
import { NextStepCardComponent, type NextStepCardActionsLayout, type NextStepCardActionsStyle } from './next-step-card.component';

/**
 * 4.1: the lines below the buttons (`showDisabledReason`, `[slot='actions-note']`) and the
 * hook for the smallest height. jsdom has no layout: positions and heights are measured on
 * the stories *Min Height De*, *Disabled Reason* and *Actions Note*.
 */
const PRIMARY_REASON = 'Match 2 delivery notes first.';
const SECONDARY_REASON = 'Every delivery note is matched.';

@Component({
  imports: [NextStepCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-next-step-card
      title="Import delivery notes"
      message="3 of 5 delivery notes have been read."
      [primaryLabel]="primaryLabel()"
      [primaryDisabled]="primaryDisabled()"
      [primaryDisabledReason]="primaryReason()"
      [secondaryLabel]="secondaryLabel()"
      [secondaryDisabled]="secondaryDisabled()"
      [secondaryDisabledReason]="secondaryReason()"
      [showDisabledReason]="show()"
      [linkLabel]="link() ? 'Open the delivery notes' : undefined"
      [linkHref]="link() ? '#/delivery-notes' : undefined"
      [actionsLayout]="layout()"
      [actionsStyle]="answers()"
      actionSize="lg"
    >
      @if (note()) {
        <span slot="actions-note">The approval goes to purchasing.</span>
      }
    </lc-next-step-card>
  `,
})
class BuiltInHost {
  readonly primaryLabel = signal<string | undefined>('Finish the import');
  readonly primaryDisabled = signal(true);
  readonly primaryReason = signal(PRIMARY_REASON);
  readonly secondaryLabel = signal<string | undefined>('Match them');
  readonly secondaryDisabled = signal(false);
  readonly secondaryReason = signal(SECONDARY_REASON);
  readonly show = signal(true);
  readonly link = signal(false);
  readonly note = signal(false);
  readonly layout = signal<NextStepCardActionsLayout>('inline');
  readonly answers = signal<NextStepCardActionsStyle>('default');
}

/** The page's own button: its reason stands in the slot while the button is disabled. */
@Component({
  imports: [NextStepCardComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-next-step-card title="Import delivery notes" primaryLabel="Finish" [primaryDisabled]="true" primaryDisabledReason="Not shown" [showDisabledReason]="true">
      <lc-button slot="actions" [disabled]="open() > 0" [ariaDescribedBy]="open() > 0 ? 'open-notes' : ''">Finish the import</lc-button>
      @if (open() > 0) {
        <span slot="actions-note" id="open-notes">Match {{ open() }} delivery notes first.</span>
      }
    </lc-next-step-card>
  `,
})
class ProjectedHost {
  readonly open = signal(2);
}

@Component({
  imports: [NextStepCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (title of ['Roof garden', 'Courtyard']; track title) {
      <lc-next-step-card [title]="title" primaryLabel="Approve" [primaryDisabled]="true" primaryDisabledReason="Sign off the waterproofing first." [showDisabledReason]="true" />
    }
    <lc-next-step-card title="Nothing to do"><span slot="actions-note">Without actions</span></lc-next-step-card>
  `,
})
class SeveralCardsHost {}

const text = (element: Element | null | undefined) => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();

describe('lc-next-step-card: the lines below the buttons (since 4.1)', () => {
  function render(set: (host: BuiltInHost) => void = () => undefined) {
    const fixture = TestBed.createComponent(BuiltInHost);
    set(fixture.componentInstance);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const actions = () => root.querySelector('.lc-next-step-card__actions') as HTMLElement;
    return {
      fixture,
      host: fixture.componentInstance,
      root,
      actions,
      button: (label: string) => [...actions().querySelectorAll('button')].find((button) => text(button) === label) as HTMLButtonElement,
      lines: () => [...root.querySelectorAll<HTMLElement>('.lc-next-step-card__reason')],
    };
  }
  /** What the button is described by, read as a screen reader does; every id must exist once. */
  const description = (root: HTMLElement, button: HTMLElement) => {
    const id = button.getAttribute('aria-describedby');
    if (!id) return null;
    const found = root.querySelectorAll(`[id="${id}"]`);
    expect(found).toHaveLength(1);
    return text(found[0]);
  };

  it('is off by default: the reason stays the tooltip, without a line and without a reference', () => {
    const { actions, button, lines } = render((host) => host.show.set(false));
    expect(lines()).toEqual([]);
    expect(button('Finish the import').title).toBe(PRIMARY_REASON);
    expect(button('Finish the import').hasAttribute('aria-describedby')).toBe(false);
    // The buttons in a box of their own, and the slot for the note: empty, so it takes no room.
    expect([...actions().children].map((child) => child.className)).toEqual(['lc-next-step-card__buttons', 'lc-next-step-card__note']);
    expect(actions().querySelector('.lc-next-step-card__note')?.matches(':empty')).toBe(true);
  });

  it('shows the reason of a disabled button once, as a line tied to it instead of the tooltip', () => {
    const { root, button, lines } = render();
    const primary = button('Finish the import');
    expect(lines().map(text)).toEqual([PRIMARY_REASON]);
    expect(description(root, primary)).toBe(PRIMARY_REASON);
    expect(primary.disabled).toBe(true);
    expect(primary.hasAttribute('title')).toBe(false);
    expect(text(root).split(PRIMARY_REASON)).toHaveLength(2);
    // The enabled secondary has a reason, too; it is not the time for it.
    expect(button('Match them').hasAttribute('aria-describedby')).toBe(false);
    expect(text(root)).not.toContain(SECONDARY_REASON);
  });

  it('takes line and reference away with the disabled state', () => {
    const { fixture, host, button, lines } = render();
    host.primaryDisabled.set(false);
    fixture.detectChanges();
    expect(lines()).toEqual([]);
    expect(button('Finish the import').hasAttribute('aria-describedby')).toBe(false);
    host.primaryDisabled.set(true);
    fixture.detectChanges();
    expect(lines().map(text)).toEqual([PRIMARY_REASON]);
  });

  it('shows no line without the button or without a text', () => {
    // The button is not there: no label, or a link in its place.
    expect(render((host) => host.primaryLabel.set(undefined)).lines()).toEqual([]);
    expect(render((host) => host.link.set(true)).lines()).toEqual([]);
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(render((host) => host.primaryReason.set('')).lines()).toEqual([]);
    warn.mockRestore();
  });

  it.each(['inline', 'stacked'] as const)('shows two different reasons, the primary first (%s)', (layout) => {
    const { root, button, lines } = render((host) => {
      host.layout.set(layout);
      host.secondaryDisabled.set(true);
    });
    expect(lines().map(text)).toEqual([PRIMARY_REASON, SECONDARY_REASON]);
    expect(description(root, button('Finish the import'))).toBe(PRIMARY_REASON);
    expect(description(root, button('Match them'))).toBe(SECONDARY_REASON);
  });

  it('shows a reason both buttons share once and ties both to it, for equal answers too', () => {
    for (const answers of ['default', 'equal'] as const) {
      const { root, button, lines } = render((host) => {
        host.answers.set(answers);
        host.secondaryDisabled.set(true);
        host.secondaryReason.set(PRIMARY_REASON);
      });
      expect(lines()).toHaveLength(1);
      expect(description(root, button('Finish the import'))).toBe(PRIMARY_REASON);
      expect(description(root, button('Match them'))).toBe(PRIMARY_REASON);
    }
  });

  it('gives every card its own ids', () => {
    const fixture = TestBed.createComponent(SeveralCardsHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('.lc-next-step-card__buttons button')];
    expect(buttons).toHaveLength(2);
    expect(new Set(buttons.map((button) => button.getAttribute('aria-describedby'))).size).toBe(2);
    expect(buttons.map((button) => description(root, button))).toEqual(['Sign off the waterproofing first.', 'Sign off the waterproofing first.']);
  });

  it('puts [slot=actions-note] last, below the reasons, and only with actions', () => {
    const { actions } = render((host) => host.note.set(true));
    expect([...actions().children].map(text)).toEqual(['Match them Finish the import', PRIMARY_REASON, 'The approval goes to purchasing.']);

    const fixture = TestBed.createComponent(SeveralCardsHost);
    fixture.detectChanges();
    const note = [...(fixture.nativeElement as HTMLElement).querySelectorAll('[slot="actions-note"]')].pop() as HTMLElement;
    expect(note.closest('.lc-next-step-card__actions')?.classList).toContain('lc-next-step-card__actions--empty');
  });

  it('leaves the reason of a projected button to the note, and adds no line of its own', () => {
    const fixture = TestBed.createComponent(ProjectedHost);
    fixture.detectChanges();
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const button = root.querySelector('button') as HTMLButtonElement;
    expect(root.querySelectorAll('button')).toHaveLength(1);
    expect(root.querySelector('.lc-next-step-card__reason')).toBeNull();
    expect(description(root, button)).toBe('Match 2 delivery notes first.');

    // The last one is matched: the line goes with the disabled state, and the slot is empty again.
    fixture.componentInstance.open.set(0);
    fixture.detectChanges();
    expect(button.disabled).toBe(false);
    expect(button.hasAttribute('aria-describedby')).toBe(false);
    expect(root.querySelector('.lc-next-step-card__note')?.matches(':empty')).toBe(true);
  });

  it('is axe clean with two reasons and a note', async () => {
    const { root } = render((host) => {
      host.secondaryDisabled.set(true);
      host.note.set(true);
    });
    document.body.append(root);
    expect(violations(await audit(root))).toEqual([]);
    root.remove();
  });

  describe('sheet', () => {
    const SHEET = 'next-step-card/next-step-card.component.scss';
    const WIDE = /width >= 44rem/;
    const ACTIONS = '.lc-next-step-card__actions';

    it('reads one hook for the smallest height; unset, only the row has one', () => {
      expect(valuesOf(SHEET, '.lc-next-step-card')).toMatchObject({
        'min-block-size': 'var(--lc-next-step-card-min-height, auto)',
        // The actions below the text go to the end of a card that is higher than its content.
        'align-content': 'space-between',
      });
      expect(valuesOf(SHEET, '.lc-next-step-card--row', WIDE)['min-block-size']).toBe('var(--lc-next-step-card-min-height, 5rem)');
    });

    it('stands the lines 8px below the buttons, as wide as they are, wrapped at 16rem', () => {
      expect(valuesOf(SHEET, ACTIONS)).toMatchObject({ display: 'flex', 'flex-direction': 'column', gap: '0.5rem' });
      for (const line of ['.lc-next-step-card__reason', '.lc-next-step-card__note']) {
        expect(valuesOf(SHEET, line)).toMatchObject({
          'min-inline-size': '100%',
          'max-inline-size': '16rem',
          'font-size': 'var(--lc-text-sm)',
          color: 'var(--lc-ink-2)',
        });
      }
      expect(valuesOf(SHEET, '.lc-next-step-card__note:empty')).toEqual({ display: 'none' });
    });

    it('moves the buttons to the start of the line only when there is one', () => {
      const lines = ['.lc-next-step-card__note:not(:empty)', '.lc-next-step-card__reason'];
      const withLine = `${ACTIONS}:has(> ${lines.join(', > ')}) > .lc-next-step-card__buttons`;
      expect(valuesOf(SHEET, '.lc-next-step-card__buttons')['justify-content']).toBe('flex-end');
      expect(valuesOf(SHEET, withLine)).toEqual({ 'justify-content': 'flex-start' });

      // jsdom can't match the list in `:has()`, so the spec looks for the two children it names.
      const hasLine = (set: (host: BuiltInHost) => void) => [...render(set).actions().children].some((child) => child.matches(lines.join(', ')));
      expect(hasLine((host) => host.show.set(false))).toBe(false);
      expect(hasLine((host) => host.show.set(true))).toBe(true);
      expect(hasLine((host) => (host.show.set(false), host.note.set(true)))).toBe(true);
    });
  });
});
