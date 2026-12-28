import { valuesOf } from '../../testing/css-rules';

/**
 * 4.2: a `secondary` button is a tint of its label's colour. On a row or a part with a
 * tint of its own the two added up and took the label to 3.2 to 4.5:1. The tinted part
 * sets `--_lc-plate`, and the button stands on the plain surface there. The contrast is
 * computed in role-contrast.spec.ts and measured in the browser; this pins the rules.
 */
describe('lc-button: secondary on a tinted row', () => {
  const SHEET = 'button/button.component.scss';
  const PLATE = 'var(--lc-surface)';

  it('takes the hook, then the plate of the row, then its own tint', () => {
    expect(valuesOf(SHEET, '.btn-secondary')).toEqual({
      '--_ink': 'var(--lc-mark)',
      'background-color': 'var(--lc-button-secondary-bg, var(--_lc-plate, color-mix(in oklab, var(--_ink) 10%, transparent)))',
      color: 'var(--_ink)',
    });
  });

  it.each(['success', 'warning', 'danger', 'info'])('stands on the soft ground of the tone %s in a band, not in a card on it', (tone) => {
    const selector = `.lc-band .btn-secondary:is(.btn-tone-success, .btn-tone-warning, .btn-tone-danger, .btn-tone-info):not(.lc-band :is(.lc-surface, lc-card, lc-next-step-card) *)`;
    expect(selector).toContain(`.btn-tone-${tone}`);
    expect(valuesOf(SHEET, selector)).toEqual({ 'background-color': 'var(--lc-button-secondary-bg, var(--_soft))' });
  });

  it('has the tint again on a surface of its own inside a tinted part, at zero weight', () => {
    const selector =
      ':where(.lc-surface, .card, .lc-next-step-card, .lc-list, .lc-table, .lc-alert, .lc-accordion--outlined, .lc-accordion-group--outlined, .lc-chat, .lc-toolbar--bg-surface, .lc-band)';
    expect(valuesOf(SHEET, selector)).toEqual({ '--_lc-plate': 'initial' });
  });

  it.each([
    ['card/card.component.scss', '.card-clickable:hover'],
    ['card/card.component.scss', '.card-linked:hover'],
    ['card/card.component.scss', '.card-clickable:active'],
    ['card/card.component.scss', '.card-linked:active'],
    ['card/card.component.scss', '.card-selected'],
    ['next-step-card/next-step-card.component.scss', '.lc-next-step-card--soft'],
    ['section/section.component.scss', ':host(.section-bg-selected)'],
    ['chat/chat.component.scss', '.lc-chat__message--user .lc-chat__bubble'],
  ])('%s: %s sets the plate beside its ground', (sheet, selector) => {
    const rule = valuesOf(sheet, selector);
    expect(rule['--_lc-plate']).toBe(PLATE);
    expect(rule['background-color'] ?? rule['background']).toBeDefined();
  });
});
