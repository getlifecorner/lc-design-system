import { afterNextRender, ChangeDetectionStrategy, Component, inject, Injector, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccordionComponent } from './accordion.component';

/**
 * 4.3: an app opens a section and puts the focus into its field, as a form does with the first
 * wrong field. After a key press Firefox scrolls only as far as the line of the caret, and in the
 * body of a dialog the field's last 11 to 15 px stayed below the edge. The section now asks for the
 * whole field once it is open. jsdom has no layout, so the call is checked; the place is measured
 * in the browsers (story *First Wrong Field In A Dialog*).
 */
@Component({
  imports: [AccordionComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <input class="outside" />
    <lc-accordion title="Access" [(expanded)]="open">
      <input class="field" />
      <lc-accordion title="More" [(expanded)]="inner"><p>Text</p></lc-accordion>
    </lc-accordion>
  `,
})
class HostComponent {
  private readonly injector = inject(Injector);
  readonly open = signal(false);
  readonly inner = signal(false);
  show(selector: string) {
    this.open.set(true);
    afterNextRender(() => document.querySelector<HTMLElement>(selector)?.focus(), { injector: this.injector });
  }
}

describe('lc-accordion, a field that takes the focus as its section opens (4.3)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let calls: { element: Element; options: unknown }[];

  /** The browser's own event after `open` changed, and the frame after it. */
  const settle = async () => {
    fixture.nativeElement.querySelectorAll('details').forEach((details: HTMLElement) => details.dispatchEvent(new Event('toggle')));
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  };

  beforeEach(() => {
    calls = [];
    Element.prototype.scrollIntoView = function (this: Element, options) {
      calls.push({ element: this, options });
    };
    fixture = TestBed.createComponent(HostComponent);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.nativeElement.remove();
    delete (Element.prototype as Partial<Element>).scrollIntoView;
  });

  it('is brought into view as a whole, no further than needed', async () => {
    fixture.componentInstance.show('.field');
    fixture.detectChanges();
    await settle();
    expect(calls.length).toBeGreaterThan(0);
    for (const call of calls) {
      expect(call.element).toBe(fixture.nativeElement.querySelector('.field'));
      expect(call.options).toEqual({ block: 'nearest' });
    }
  });

  it('leaves the page where it is when the focus is elsewhere, or on the header', async () => {
    fixture.componentInstance.show('.outside');
    fixture.detectChanges();
    await settle();
    fixture.nativeElement.querySelector('summary').focus();
    await settle();
    expect(calls).toEqual([]);
  });

  it('does nothing when a section closes, or when another one opens beside the field', async () => {
    fixture.componentInstance.show('.field');
    fixture.detectChanges();
    await settle();
    calls = [];
    fixture.componentInstance.inner.set(true);
    fixture.detectChanges();
    fixture.nativeElement.querySelectorAll('details')[1].dispatchEvent(new Event('toggle'));
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    expect(calls).toEqual([]);

    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    await settle();
    expect(calls).toEqual([]);
  });

  it('works where the browser has no scrollIntoView', async () => {
    delete (Element.prototype as Partial<Element>).scrollIntoView;
    fixture.componentInstance.show('.field');
    fixture.detectChanges();
    await expect(settle()).resolves.toBeUndefined();
  });
});
