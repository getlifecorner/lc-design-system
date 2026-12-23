import { TestBed } from '@angular/core/testing';
import { join } from 'path';
import { compile } from 'sass';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ModalComponent } from './modal.component';

/**
 * `bodyPadding="none"` lets a chat or a list fill the body edge to edge on the
 * page's surface (a sheet with a chat). The modal always stands on `--lc-surface`.
 */
describe('ModalComponent bodyPadding', () => {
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

  it("defaults to 'default' and adds no body class", () => {
    const fixture = TestBed.createComponent(ModalComponent);
    expect(fixture.componentInstance.bodyPadding()).toBe('default');
    expect(classes(dialog({}))).toEqual(['lc-modal', 'lc-modal--md', 'lc-modal--placement-center', 'lc-surface']);
  });

  it.each(['center', 'auto', 'sheet', 'top'])("'none' adds lc-modal--body-flush in placement %s", (placement) => {
    expect(classes(dialog({ placement, bodyPadding: 'none' }))).toEqual(
      ['lc-modal', 'lc-modal--body-flush', 'lc-modal--md', `lc-modal--placement-${placement}`, 'lc-surface'].sort(),
    );
  });

  it('CSS: none removes the body padding and keeps the gap', () => {
    expect(rule('.lc-modal--body-flush .lc-modal__body')).toMatch(/padding: 0;/);
    expect(rule('.lc-modal--body-flush .lc-modal__body')).not.toMatch(/gap/);
    // Appended after every placement rule, so it wins at equal or higher weight.
    expect(css.indexOf('.lc-modal--body-flush')).toBeGreaterThan(css.indexOf('.lc-modal--placement-top:not(.lc-modal--full)'));
  });
});
