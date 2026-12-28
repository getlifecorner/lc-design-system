import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccordionComponent } from './accordion.component';
import { AccordionGroupComponent } from './accordion-group.component';
import { rulesOf, valuesOf } from '../../testing/css-rules';

/**
 * 4.1: `animated` on an item or its group, and a body that may be narrower than a
 * line in it that never wraps (jsdom has no layout, so the rules are checked).
 */
@Component({
  imports: [AccordionComponent, AccordionGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-accordion class="alone" title="Alone" [(expanded)]="open" [animated]="alone()"><p>Body</p></lc-accordion>
    <lc-accordion-group [animated]="group()">
      <lc-accordion class="first" title="First" [animated]="first()">
        <lc-accordion class="nested" title="Nested"><p>Body</p></lc-accordion>
      </lc-accordion>
      <lc-accordion class="second" title="Second"><p>Body</p></lc-accordion>
    </lc-accordion-group>
  `,
})
class HostComponent {
  readonly open = signal(false);
  readonly alone = signal(true);
  readonly group = signal(true);
  readonly first = signal(true);
}

const SHEET = 'accordion/accordion.component.scss';
const MOTION = /prefers-reduced-motion: no-preference/;

describe('lc-accordion animated (4.1)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  /** The accordions that open and close at once. */
  const instant = () =>
    ['alone', 'first', 'nested', 'second'].filter((name) =>
      fixture.nativeElement.querySelector(`.${name} > details`).classList.contains('lc-accordion--instant'),
    );

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('is on by default: no class, the element looks as in 4.0', () => {
    expect(instant()).toEqual([]);
    expect([...fixture.nativeElement.querySelector('.alone > details').classList].sort()).toEqual([
      'lc-accordion',
      'lc-accordion--chevron-end',
      'lc-accordion--md',
      'lc-accordion--outlined',
    ]);
  });

  it('off, marks the item and still opens and closes it with its model', () => {
    host.alone.set(false);
    fixture.detectChanges();
    expect(instant()).toEqual(['alone']);

    const details: HTMLDetailsElement = fixture.nativeElement.querySelector('.alone > details');
    details.querySelector<HTMLElement>('summary')?.click();
    fixture.detectChanges();
    expect([details.open, host.open()]).toEqual([true, true]);
  });

  it('off on the group, counts for all of its items and not for one in the body of an item', () => {
    host.group.set(false);
    fixture.detectChanges();
    expect(instant()).toEqual(['first', 'second']);
  });

  it('off on one item, leaves the others of an animated group as they are', () => {
    host.first.set(false);
    fixture.detectChanges();
    expect(instant()).toEqual(['first']);
  });

  it('takes the time from the body and the chevron, after the rules that give it', () => {
    const body = '.lc-accordion--instant::details-content';
    const chevron = '.lc-accordion--instant > .lc-accordion__header > .lc-accordion__icon';
    expect(valuesOf(SHEET, body, MOTION)).toEqual({ 'transition-duration': '0s' });
    expect(valuesOf(SHEET, chevron, MOTION)).toEqual({ 'transition-duration': '0s' });

    const moving = rulesOf(SHEET).filter((rule) => MOTION.test(rule.at)).map((rule) => rule.selectors);
    const at = (selector: string) => moving.findIndex((selectors) => selectors.includes(selector));
    expect(at(body)).toBeGreaterThan(Math.max(at('.lc-accordion::details-content'), at('.lc-accordion__icon')));
  });
});

describe('lc-accordion, the focus in a section that has just been opened (4.2)', () => {
  const open = '.lc-accordion[open]::details-content';
  const closed = '.lc-accordion::details-content';

  // Only the property: a time here would win over the 0s of `animated` off, whose selector is weaker.
  it('shows the content from the first frame: opening moves the height only', () => {
    expect(valuesOf(SHEET, open, MOTION)).toEqual({ 'block-size': 'auto', 'transition-property': 'block-size' });
  });

  it('keeps the content visible until the end of closing', () => {
    expect(valuesOf(SHEET, closed, MOTION)['transition']).toMatch(
      /^block-size var\(--lc-duration\) ease,\s*content-visibility var\(--lc-duration\) allow-discrete$/,
    );
  });
});

describe('lc-accordion, a place the browser scrolls to while the section opens (4.2)', () => {
  const section = '.lc-accordion[open]:has(> .lc-accordion__column';
  const field = `${section}:focus-within)::details-content`;
  // Since 4.3 not in a section that its header opened: the address keeps its target.
  const target = '.lc-accordion[open]:not(.lc-accordion--by-header):has(> .lc-accordion__column :target)::details-content';

  it.each([['the field with the focus', field], ['the target of a link', target]])('%s ends the movement: the page has its height at once', (_, selector) => {
    expect(valuesOf(SHEET, selector, MOTION)).toEqual({ 'transition-property': 'none' });
  });

  it('counts the body only, and nothing of it applies to a header with the focus', () => {
    const ends = rulesOf(SHEET).filter((rule) => rule.body['transition-property'] === 'none');
    expect(ends.flatMap((rule) => rule.selectors)).toEqual([field, target]);
  });

  it('comes after the rule that moves the height', () => {
    const at = (selector: string) => rulesOf(SHEET).findIndex((rule) => MOTION.test(rule.at) && rule.selectors.includes(selector));
    expect(at(field)).toBeGreaterThan(at('.lc-accordion[open]::details-content'));
  });
});

describe('lc-accordion, a header of several parts (4.2)', () => {
  const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;
  const parts = '.lc-accordion__header-content';

  it('wraps its parts with enlarged text', () => {
    expect(valuesOf(SHEET, parts, ENLARGED)).toEqual({ 'flex-wrap': 'wrap', 'row-gap': 'var(--lc-gap-xs)' });
  });

  it('keeps them on one line at normal text', () => {
    expect(valuesOf(SHEET, parts)).toEqual({ display: 'flex', 'align-items': 'center', gap: 'var(--lc-card-padding-sm)', 'min-width': '0' });
  });
});

describe('lc-accordion with a line that never wraps (4.1)', () => {
  const alone = () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('.alone') as HTMLElement;
  };

  it('puts the body in a column that may be narrower than its content', () => {
    expect(valuesOf(SHEET, '.lc-accordion__column')).toEqual({ display: 'grid', 'grid-template-columns': 'minmax(0, 1fr)' });
    expect(alone().querySelector('.lc-accordion__column > .lc-accordion__body')).not.toBeNull();
  });

  // In that column, too, the header would shrink to 0 px beside a text without a width.
  it('leaves the header out of it, so the accordion keeps the width of its title', () => {
    expect(valuesOf(SHEET, ':host')).toEqual({ display: 'block' });
    expect(alone().querySelector('.lc-accordion__column .lc-accordion__header')).toBeNull();
  });

  it('still breaks a long word in the title and the body, never a short one', () => {
    expect(valuesOf(SHEET, '.lc-accordion__body')['overflow-wrap']).toBe('break-word');
    expect(valuesOf(SHEET, '.lc-accordion__title')['overflow-wrap']).toBe('break-word');
  });
});

describe('lc-accordion, opened by its header while the address names a target in it (4.3)', () => {
  const openedBy = (act: (fixture: ComponentFixture<HostComponent>, details: HTMLDetailsElement) => void): string[] => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const details = fixture.nativeElement.querySelector('.alone > details') as HTMLDetailsElement;
    act(fixture, details);
    fixture.detectChanges();
    expect(details.open).toBe(true);
    return [...details.classList].filter((name) => name === 'lc-accordion--by-header');
  };
  const click = (details: HTMLDetailsElement) => details.querySelector<HTMLElement>('summary')?.click();
  const byBrowser = (details: HTMLDetailsElement, open: boolean) => {
    details.open = open;
    details.dispatchEvent(new Event('toggle'));
  };

  it('is marked, so the rule for a target leaves its movement alone', () => {
    expect(openedBy((_, details) => click(details))).toEqual(['lc-accordion--by-header']);
  });

  it('is not marked when the browser opens it for a link, nor when the app does', () => {
    expect(openedBy((_, details) => byBrowser(details, true))).toEqual([]);
    expect(openedBy((fixture) => fixture.componentInstance.open.set(true))).toEqual([]);
  });

  it('loses the mark on closing, so a link into it opens it at once again', () => {
    expect(
      openedBy((fixture, details) => {
        click(details);
        fixture.detectChanges();
        click(details);
        fixture.detectChanges();
        expect(details.classList).not.toContain('lc-accordion--by-header');
        byBrowser(details, true);
      }),
    ).toEqual([]);
  });
});
