import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { AccordionComponent } from './accordion.component';
import { AccordionHeaderDirective } from './accordion-header.directive';
import { AccordionContentDirective } from './accordion-content.directive';
import { computedName } from '../../testing/axe-jsdom';

/** Probe whose ngOnInit we spy on to prove lazy instantiation. */
@Component({
  selector: 'lc-test-probe',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<span class="probe">probe</span>',
})
class ProbeComponent implements OnInit {
  static initCount = 0;
  ngOnInit(): void {
    ProbeComponent.initCount++;
  }
}

describe('AccordionComponent', () => {
  function header(fixture: ComponentFixture<unknown>): HTMLElement {
    return fixture.nativeElement.querySelector('.lc-accordion__header');
  }

  function details(fixture: ComponentFixture<unknown>): HTMLDetailsElement {
    return fixture.nativeElement.querySelector('details');
  }

  describe('plain title', () => {
    @Component({
      standalone: true,
      imports: [AccordionComponent],
      template: `
        <lc-accordion [title]="title" [(expanded)]="open">
          <p class="body-text">Body content</p>
        </lc-accordion>
      `,
    })
    class Host {
      title = 'Section Title';
      open = false;
    }

    let fixture: ComponentFixture<Host>;

    beforeEach(() => {
      fixture = TestBed.createComponent(Host);
      fixture.autoDetectChanges();
    });

    it('renders the title string in the header', () => {
      expect(header(fixture).textContent).toContain('Section Title');
    });

    it('projects <ng-content> body eagerly', () => {
      expect(fixture.nativeElement.querySelector('.body-text')).toBeTruthy();
    });

    it('toggles expanded on click and syncs two-way binding', () => {
      header(fixture).click();
      TestBed.flushEffects();
      expect(fixture.componentInstance.open).toBe(true);
    });

    // 4.0: native details/summary. The browser announces the state and keeps the
    // closed body out of the tab order, so aria-expanded, aria-controls, the
    // region and `inert` are gone.
    it('is a details/summary without ARIA of its own', () => {
      const root = details(fixture);
      expect(root.open).toBe(false);
      expect(header(fixture).tagName).toBe('SUMMARY');
      expect(header(fixture).parentElement).toBe(root);
      expect(root.querySelector('.body-text')?.closest('summary')).toBeNull();
      for (const name of ['role', 'aria-expanded', 'aria-controls', 'aria-hidden', 'inert']) {
        expect(root.matches(`[${name}]`)).toBe(false);
        expect(root.querySelector(`summary[${name}], .lc-accordion__body[${name}]`)).toBeNull();
      }
    });

    it('opens and closes with its model', () => {
      header(fixture).click();
      TestBed.flushEffects();
      fixture.detectChanges();
      expect(details(fixture).open).toBe(true);
      expect(details(fixture).classList).toContain('lc-accordion--expanded');
      header(fixture).click();
      TestBed.flushEffects();
      fixture.detectChanges();
      expect(details(fixture).open).toBe(false);
    });

    it('follows the browser when it opens the item itself (page search, a link into the body)', () => {
      details(fixture).open = true;
      details(fixture).dispatchEvent(new Event('toggle'));
      expect(fixture.componentInstance.open).toBe(true);
      details(fixture).open = false;
      details(fixture).dispatchEvent(new Event('toggle'));
      expect(fixture.componentInstance.open).toBe(false);
    });
  });

  describe('heading', () => {
    @Component({
      standalone: true,
      imports: [AccordionComponent],
      template: `<lc-accordion title="How long does delivery take?" [headingLevel]="level()">Two days</lc-accordion>`,
    })
    class Host {
      readonly level = signal<1 | 2 | 3 | 4 | 5 | 6>(3);
    }

    it.each([1, 2, 3, 4, 5, 6] as const)('headingLevel %i renders one h%i in the summary', (level) => {
      const fixture = TestBed.createComponent(Host);
      fixture.componentInstance.level.set(level);
      fixture.detectChanges();
      const headings = fixture.nativeElement.querySelectorAll('h1, h2, h3, h4, h5, h6');
      expect(headings).toHaveLength(1);
      expect(headings[0].tagName).toBe(`H${level}`);
      expect(headings[0].closest('summary')).toBe(header(fixture));
      expect(computedName(fixture.nativeElement, header(fixture))).toBe('How long does delivery take?');
    });
  });

  describe('disabled', () => {
    @Component({
      standalone: true,
      imports: [AccordionComponent],
      template: `<lc-accordion title="Invoices" [disabled]="true" (expandedChange)="events.push($event)">Body</lc-accordion>`,
    })
    class Host {
      readonly events: boolean[] = [];
    }

    it('stays closed, leaves the tab order and says so', () => {
      const fixture = TestBed.createComponent(Host);
      fixture.detectChanges();
      header(fixture).click();
      fixture.detectChanges();
      expect(details(fixture).open).toBe(false);
      expect(fixture.componentInstance.events).toEqual([]);
      expect(header(fixture).getAttribute('aria-disabled')).toBe('true');
      expect(header(fixture).tabIndex).toBe(-1);
    });
  });

  describe('rich header (lcAccordionHeader)', () => {
    @Component({
      standalone: true,
      imports: [AccordionComponent, AccordionHeaderDirective],
      template: `
        <lc-accordion title="fallback-label">
          <ng-template lcAccordionHeader>
            <span class="rich-title">Rich Header</span>
            <span class="rich-time" style="margin-left: auto;">12:04</span>
          </ng-template>
        </lc-accordion>
      `,
    })
    class Host {}

    let fixture: ComponentFixture<Host>;

    beforeEach(() => {
      fixture = TestBed.createComponent(Host);
      fixture.autoDetectChanges();
    });

    it('renders projected header content instead of the title', () => {
      expect(fixture.nativeElement.querySelector('.rich-title')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('.rich-time')).toBeTruthy();
      // The plain title span is not rendered when a header template is present.
      expect(fixture.nativeElement.querySelector('.lc-accordion__title')).toBeNull();
    });

    // 3.11.5 (AS-33, WCAG 2.5.3): the title still starts the name, and the
    // template's visible text follows it through aria-labelledby.
    it('keeps the title as the accessible label fallback', () => {
      const btn = header(fixture);
      expect(btn.hasAttribute('aria-label')).toBe(false);
      expect(computedName(fixture.nativeElement, btn).startsWith('fallback-label, ')).toBe(true);
    });
  });

  describe('chevron position', () => {
    @Component({
      standalone: true,
      imports: [AccordionComponent],
      template: `<lc-accordion title="x" [chevronPosition]="pos"></lc-accordion>`,
    })
    class Host {
      pos: 'leading' | 'trailing' = 'trailing';
    }

    it('defaults to trailing', () => {
      const fixture = TestBed.createComponent(Host);
      fixture.autoDetectChanges();
      expect(
        fixture.nativeElement.querySelector('.lc-accordion--chevron-trailing')
      ).toBeTruthy();
    });

    it('applies the leading modifier when requested', () => {
      const fixture = TestBed.createComponent(Host);
      fixture.componentInstance.pos = 'leading';
      fixture.autoDetectChanges();
      expect(
        fixture.nativeElement.querySelector('.lc-accordion--chevron-leading')
      ).toBeTruthy();
    });
  });

  describe('lazy body (lcAccordionContent + [lazy])', () => {
    @Component({
      standalone: true,
      imports: [AccordionComponent, AccordionContentDirective, ProbeComponent],
      template: `
        <lc-accordion title="x" [lazy]="true">
          <ng-template lcAccordionContent>
            <lc-test-probe />
          </ng-template>
        </lc-accordion>
      `,
    })
    class Host {}

    let fixture: ComponentFixture<Host>;

    beforeEach(() => {
      ProbeComponent.initCount = 0;
      fixture = TestBed.createComponent(Host);
      fixture.autoDetectChanges();
    });

    it('does not instantiate the body before the first open', () => {
      expect(fixture.nativeElement.querySelector('.probe')).toBeNull();
      expect(ProbeComponent.initCount).toBe(0);
    });

    it('instantiates the body on first open and keeps it on close', () => {
      header(fixture).click();
      TestBed.flushEffects();

      expect(fixture.nativeElement.querySelector('.probe')).toBeTruthy();
      expect(ProbeComponent.initCount).toBe(1);

      // Collapse — body stays in the DOM, not re-created.
      header(fixture).click();
      TestBed.flushEffects();

      expect(fixture.nativeElement.querySelector('.probe')).toBeTruthy();
      expect(ProbeComponent.initCount).toBe(1);
    });
  });

  describe('destroyOnClose body', () => {
    @Component({
      standalone: true,
      imports: [AccordionComponent, AccordionContentDirective, ProbeComponent],
      template: `
        <lc-accordion title="x" [destroyOnClose]="true">
          <ng-template lcAccordionContent>
            <lc-test-probe />
          </ng-template>
        </lc-accordion>
      `,
    })
    class Host {}

    let fixture: ComponentFixture<Host>;

    beforeEach(() => {
      ProbeComponent.initCount = 0;
      fixture = TestBed.createComponent(Host);
      fixture.autoDetectChanges();
    });

    it('discards the body on collapse and recreates it on reopen', () => {
      expect(fixture.nativeElement.querySelector('.probe')).toBeNull();

      header(fixture).click();
      TestBed.flushEffects();
      expect(fixture.nativeElement.querySelector('.probe')).toBeTruthy();
      expect(ProbeComponent.initCount).toBe(1);

      header(fixture).click();
      TestBed.flushEffects();
      expect(fixture.nativeElement.querySelector('.probe')).toBeNull();

      header(fixture).click();
      TestBed.flushEffects();
      expect(fixture.nativeElement.querySelector('.probe')).toBeTruthy();
      expect(ProbeComponent.initCount).toBe(2);
    });
  });

  describe('expandedChange', () => {
    @Component({
      standalone: true,
      imports: [AccordionComponent],
      template: `
        <lc-accordion title="x" (expandedChange)="events.push($event)"></lc-accordion>
      `,
    })
    class Host {
      events: boolean[] = [];
    }

    // A summary fires `click` for Enter and Space too, so one path covers all.
    it('emits once per toggle, also when the browser reports it afterwards', () => {
      const fixture = TestBed.createComponent(Host);
      fixture.autoDetectChanges();
      header(fixture).click();
      TestBed.flushEffects();
      fixture.detectChanges();
      details(fixture).dispatchEvent(new Event('toggle'));
      expect(fixture.componentInstance.events).toEqual([true]);
      header(fixture).click();
      TestBed.flushEffects();
      fixture.detectChanges();
      details(fixture).dispatchEvent(new Event('toggle'));
      expect(fixture.componentInstance.events).toEqual([true, false]);
    });
  });

  describe('lazy over a dynamic @for list', () => {
    @Component({
      standalone: true,
      imports: [AccordionComponent, AccordionContentDirective, ProbeComponent],
      template: `
        @for (id of ids(); track id) {
          <lc-accordion [title]="id" [lazy]="true">
            <ng-template lcAccordionContent><lc-test-probe /></ng-template>
          </lc-accordion>
        }
      `,
    })
    class Host {
      ids = signal(['a', 'b']);
    }

    it('keeps bodies lazy per-row', () => {
      ProbeComponent.initCount = 0;
      const fixture = TestBed.createComponent(Host);
      fixture.autoDetectChanges();

      expect(ProbeComponent.initCount).toBe(0);

      const first = fixture.nativeElement.querySelector('.lc-accordion__header');
      first.click();
      TestBed.flushEffects();

      // Only the opened row's body is instantiated.
      expect(ProbeComponent.initCount).toBe(1);
    });
  });
});
