import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { StatTrendComponent } from './stat-trend.component';

/**
 * 3.53 (request 074, backlog 073-n1, AC-9, review r1 F-1): in RTL the change
 * pill lays out left to right (`direction` inherits into the anonymous flex
 * item that holds the text, in every engine), so "+12.5%" keeps the sign in
 * front; `order: 1` puts the icon back at the RTL start. CSS only, RTL only:
 * the DOM and the text are unchanged. The visual order is measured in the
 * browser (build.md).
 */
describe('lc-stat-trend change sign in RTL (3.53, request 074)', () => {
  const css = compile(resolve(__dirname, 'stat-trend.component.scss')).css;

  it('two rules, keyed to :dir(rtl), before the 3.52 host rules', () => {
    expect(css).toMatch(/\n\.lc-stat-trend__change:dir\(rtl\) \{\s*direction: ltr;\s*\}\n\n\.lc-stat-trend__change:dir\(rtl\) > \.lc-stat-trend__icon \{\s*order: 1;\s*\}/);
    expect(css.match(/:dir\(rtl\)/g)).toHaveLength(2);
    expect(css.match(/\border:/g)).toHaveLength(1);
    expect(css.indexOf('.lc-stat-trend__change:dir(rtl) >')).toBeLessThan(css.indexOf(':host(.lc-stat-trend--full-width) {'));
  });

  it('no unicode-bidi and no row-reverse (they hold in Chromium only, or move the baseline)', () => {
    expect(css).not.toMatch(/unicode-bidi|row-reverse/);
  });

  it('the change text node is unchanged in LTR and RTL', () => {
    const texts = ['ltr', 'rtl'].map((dir) => {
      const fixture = TestBed.createComponent(StatTrendComponent);
      fixture.componentRef.setInput('label', 'Umsatz');
      fixture.componentRef.setInput('value', '€48,200');
      fixture.componentRef.setInput('change', '+12.5%');
      (fixture.nativeElement as HTMLElement).setAttribute('dir', dir);
      fixture.detectChanges();
      const change = (fixture.nativeElement as HTMLElement).querySelector('.lc-stat-trend__change') as HTMLElement;
      const text = [...change.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent).join('');
      fixture.destroy();
      return text.trim();
    });
    expect(texts).toEqual(['+12.5%', '+12.5%']);
  });
});
