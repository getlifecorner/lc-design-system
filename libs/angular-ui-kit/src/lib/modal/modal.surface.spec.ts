import { TestBed } from '@angular/core/testing';
import { join } from 'path';
import { compile } from 'sass';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ModalComponent } from './modal.component';

/**
 * 3.63 (request 087 AC-35, AC-36, finance-intelligence fragen-2026-12-15
 * row 18): `bodyPadding` and `surface`.
 */
describe('ModalComponent bodyPadding and surface (3.63)', () => {
  const css = compile(join(__dirname, 'modal.component.scss')).css;
  const rule = (sel: string) => {
    const at = css.search(new RegExp(`(^|\\n)${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{`));
    expect(at).toBeGreaterThan(-1);
    return css.slice(at, css.indexOf('}', at));
  };

  beforeEach(() =>
    TestBed.configureTestingModule({ providers: [provideHttpClient(withXhr()), provideHttpClientTesting()] }),
  );

  const classes = (el: Element) => Array.from(el.classList).sort();

  function dialog(inputs: Record<string, unknown>): HTMLElement {
    const fixture = TestBed.createComponent(ModalComponent);
    fixture.componentRef.setInput('open', true);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector('.lc-modal') as HTMLElement;
  }

  it("defaults to 'default' and 'gradient' and adds no class (DOM as 3.62)", () => {
    const fixture = TestBed.createComponent(ModalComponent);
    expect([fixture.componentInstance.bodyPadding(), fixture.componentInstance.surface()]).toEqual(['default', 'gradient']);
    expect(classes(dialog({}))).toEqual(['lc-modal', 'lc-modal--md', 'lc-modal--placement-center']);
  });

  it.each(['center', 'auto', 'sheet', 'top'])("'none' and 'plain' add their classes in placement %s", (placement) => {
    expect(classes(dialog({ placement, bodyPadding: 'none', surface: 'plain' }))).toEqual(
      ['lc-modal', 'lc-modal--body-flush', 'lc-modal--md', `lc-modal--placement-${placement}`, 'lc-modal--plain'].sort(),
    );
  });

  it('CSS: plain drops the gradient, none removes the body padding (the gap stays)', () => {
    expect(rule('.lc-modal.lc-modal--plain')).toMatch(/background-image: none;/);
    expect(rule('.lc-modal--body-flush .lc-modal__body')).toMatch(/padding: 0;/);
    expect(rule('.lc-modal--body-flush .lc-modal__body')).not.toMatch(/gap/);
    // Appended after every placement rule, so it wins at equal or higher weight.
    expect(css.indexOf('.lc-modal--body-flush')).toBeGreaterThan(css.indexOf('.lc-modal--placement-top:not(.lc-modal--full)'));
  });
});
