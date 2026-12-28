import { valuesOf } from '../../testing/css-rules';

/** 4.2: the icon stands at the start of the alert, and the text begins beside it in every parent. */
describe('lc-alert in a centred parent', () => {
  it('with its icon it starts its text at the start, with a rule of no weight, so an app can change it', () => {
    expect(valuesOf('alert/alert.component.scss', ':where(.lc-alert--with-icon)')).toEqual({ 'text-align': 'start' });
  });

  it('without an icon it follows its parent', () => {
    expect(valuesOf('alert/alert.component.scss', '.lc-alert')).not.toHaveProperty('text-align');
  });
});
