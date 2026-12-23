import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { compile } from 'sass';
import { resolve } from 'path';
import { AccordionComponent } from './accordion.component';
import { audit, installFakeCanvas, violations } from '../../testing/axe-jsdom';

/**
 * An `lc-accordion` in the body of another one keeps its own size, variant and
 * state. jsdom applies no stylesheets, so the compiled selectors are checked:
 * a modifier or `[open]` reaches the parts of its own accordion only.
 */
const css = compile(resolve(__dirname, 'accordion.component.scss')).css;

const selectors = [...css.matchAll(/([^{}]+)\{[^{}]*\}/g)]
  .flatMap((match) => match[1].split(/,(?![^(]*\))/))
  .map((selector) => selector.trim())
  .filter((selector) => selector.includes('.lc-accordion'));

@Component({
  imports: [AccordionComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de">
      <lc-accordion class="parent" title="Kostenstelle 4711 · Betrieb" variant="plain" size="lg" chevronPosition="leading" [(expanded)]="parentOpen">
        <lc-accordion class="child" title="Budget Cloud-Dienste" size="sm" [(expanded)]="childOpen">
          <p>Plan 120.000,00 € · Ist 128.040,00 €</p>
        </lc-accordion>
      </lc-accordion>
    </div>
  `,
})
class HostComponent {
  readonly parentOpen = signal(true);
  readonly childOpen = signal(false);
}

describe('lc-accordion nested', () => {
  let fixture: ComponentFixture<HostComponent>;

  function render(parentOpen = true, childOpen = false) {
    fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.parentOpen.set(parentOpen);
    fixture.componentInstance.childOpen.set(childOpen);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }
  const item = (el: HTMLElement, which: 'parent' | 'child') => el.querySelector(`lc-accordion.${which} > details`) as HTMLDetailsElement;
  const header = (el: HTMLElement, which: 'parent' | 'child') => item(el, which).querySelector(':scope > summary') as HTMLElement;

  it('a modifier and [open] reach a part through child combinators only', () => {
    const stateful = selectors.filter((selector) => /--(?:sm|md|lg|outlined|flat|plain|grouped|disabled|chevron-\w+)|\[open\]/.test(selector));
    expect(stateful.length).toBeGreaterThan(12);
    expect(stateful.filter((selector) => /(?:--[\w-]+|\[open\]|\))\s+\.lc-accordion/.test(selector))).toEqual([]);
  });

  it('every size and variant sets the same private properties, so none is inherited from the outer one', () => {
    const own = (selector: string) => {
      const start = css.indexOf(`${selector} {`);
      expect(start).toBeGreaterThan(-1);
      return [...css.slice(start, css.indexOf('}', start)).matchAll(/(--_[\w-]+):/g)].map((match) => match[1]);
    };
    const size = ['--_lc-accordion-height', '--_lc-accordion-block', '--_lc-accordion-inline', '--_lc-accordion-text', '--_lc-accordion-body-text'];
    for (const name of ['sm', 'md', 'lg']) expect(own(`.lc-accordion--${name}`)).toEqual(size);
    expect(own('\n.lc-accordion')).toEqual(['--_lc-accordion-radius']);
  });

  it('opening and closing the child changes only the child, and the other way round', () => {
    const el = render();
    header(el, 'child').click();
    fixture.detectChanges();
    expect([item(el, 'parent').open, item(el, 'child').open]).toEqual([true, true]);
    header(el, 'child').click();
    fixture.detectChanges();
    expect([item(el, 'parent').open, item(el, 'child').open]).toEqual([true, false]);
    header(el, 'child').click();
    fixture.detectChanges();
    header(el, 'parent').click();
    fixture.detectChanges();
    expect([item(el, 'parent').open, item(el, 'child').open]).toEqual([false, true]);
    expect(fixture.componentInstance.childOpen()).toBe(true);
  });

  it('the toggle event of the child does not reach the parent', () => {
    const el = render(true, false);
    item(el, 'child').open = true;
    item(el, 'child').dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    expect(fixture.componentInstance.childOpen()).toBe(true);
    expect(fixture.componentInstance.parentOpen()).toBe(true);
  });

  describe('axe', () => {
    let restoreCanvas: () => void;
    beforeAll(() => {
      restoreCanvas = installFakeCanvas();
    });
    afterAll(() => restoreCanvas());

    it.each([
      [true, false],
      [false, true],
      [true, true],
    ])('nested accordions pass axe (parent open %s, child open %s)', async (parentOpen, childOpen) => {
      const el = render(parentOpen, childOpen);
      await fixture.whenStable();
      expect(violations(await audit(el))).toEqual([]);
    });
  });
});
