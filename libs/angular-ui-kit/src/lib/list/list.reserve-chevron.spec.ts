import { ChangeDetectionStrategy, Component, Type, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { computeAccessibleName } from 'dom-accessibility-api';
import { ListComponent, ListItem } from './list.component';
import { ListItemTemplateDirective } from './list-item-template.directive';
import { audit, installFakeCanvas, violations } from '../../testing/axe-jsdom';

/**
 * 3.60 (request 083, finance-intelligence services row 1, AC-14, AC-15, D-8):
 * `reserveChevron` keeps the chevron's room at the end of rows that show
 * none: the same `lc-icon.lc-list__chevron`, hidden by
 * `lc-list__chevron--reserved`. Off (default): the DOM is as before.
 */
const MIXED: ListItem[] = [
  { id: 'leb', label: 'Lebensmittel', metadata: '1.234,56 €', href: '/kosten/lebensmittel' },
  { id: 'kto', label: 'Kontoführung', metadata: '9,90 €' },
  { id: 'gez', label: 'Rundfunkbeitrag', metadata: '18,36 €', href: '/kosten/rundfunk', disabled: true },
];

@Component({
  standalone: true,
  imports: [ListComponent, ListItemTemplateDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-list [items]="items()" [showChevron]="showChevron()" [reserveChevron]="reserveChevron()"><ng-template lcListItem let-item><span class="own">{{ item.label }}</span><span class="amount">{{ item.metadata }}</span></ng-template></lc-list>`,
})
class TemplateHost {
  readonly items = input<ListItem[]>(MIXED);
  readonly showChevron = input(true);
  readonly reserveChevron = input(false);
}

@Component({
  standalone: true,
  imports: [ListComponent, ListItemTemplateDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-list [items]="items()" [showChevron]="showChevron()"><ng-template lcListItem let-item><span class="own">{{ item.label }}</span><span class="amount">{{ item.metadata }}</span></ng-template></lc-list>`,
})
class UnboundTemplateHost {
  readonly items = input<ListItem[]>(MIXED);
  readonly showChevron = input(true);
}

@Component({
  standalone: true,
  imports: [ListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-list [items]="items()" [showChevron]="true" [reserveChevron]="reserveChevron()" />`,
})
class PlainHost {
  readonly items = input<ListItem[]>(MIXED);
  readonly reserveChevron = input(false);
}

type Inputs = Partial<{ items: ListItem[]; showChevron: boolean; reserveChevron: boolean }>;

describe('ListComponent — reserveChevron (3.60, request 083)', () => {
  let restoreCanvas: () => void;
  beforeAll(() => (restoreCanvas = installFakeCanvas()));
  afterAll(() => restoreCanvas());
  beforeEach(() => TestBed.configureTestingModule({ imports: [TemplateHost, UnboundTemplateHost, PlainHost] }));

  const render = <T>(type: Type<T>, inputs: Inputs = {}) => {
    const host = TestBed.createComponent(type);
    for (const [name, value] of Object.entries(inputs)) host.componentRef.setInput(name, value);
    host.detectChanges();
    return host;
  };
  const html = (type: Type<unknown>, inputs: Inputs = {}): string => {
    const host = render(type, inputs);
    const out = (host.nativeElement as HTMLElement).querySelector('.lc-list')?.innerHTML ?? '';
    host.destroy();
    return out;
  };
  const rows = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('.lc-list__item')];

  it('off (default): the DOM equals the unbound list, comment anchors included (AC-15)', () => {
    expect(html(TemplateHost)).toBe(html(UnboundTemplateHost));
    expect(html(TemplateHost, { showChevron: false })).toBe(html(UnboundTemplateHost, { showChevron: false }));
  });

  it('on: a plain template row ends with the hidden room, after its amount; href rows keep their chevron', () => {
    const host = render(TemplateHost, { reserveChevron: true });
    const [link, plain, disabled] = rows(host.nativeElement);
    for (const row of [link, plain, disabled]) {
      expect(row.lastElementChild?.tagName).toBe('LC-ICON');
      expect(row.lastElementChild?.previousElementSibling?.className).toBe('amount');
      expect(row.querySelectorAll('.lc-list__chevron')).toHaveLength(1);
    }
    expect(link.lastElementChild?.className).toBe('lc-list__chevron');
    expect(disabled.lastElementChild?.className).toBe('lc-list__chevron');
    const room = plain.lastElementChild as HTMLElement;
    expect([...room.classList].sort()).toEqual(['lc-list__chevron', 'lc-list__chevron--reserved']);
    host.destroy();
  });

  it('the room is the same icon, hidden: aria-hidden svg, no text, no tabindex, name unchanged (AC-14)', () => {
    const host = render(TemplateHost, { reserveChevron: true });
    const el = host.nativeElement as HTMLElement;
    const plain = rows(el)[1];
    const room = plain.querySelector('.lc-list__chevron--reserved') as HTMLElement;
    expect(room.getAttribute('name')).toBe('chevron-right');
    expect(room.getAttribute('size')).toBe('sm');
    expect((room.querySelector('svg') ?? room).getAttribute('aria-hidden')).toBe('true');
    expect(room.textContent?.trim()).toBe('');
    expect(room.querySelector('[tabindex], a, button')).toBeNull();
    expect(room.hasAttribute('tabindex')).toBe(false);
    expect(computeAccessibleName(plain)).toBe(computeAccessibleName(rows(html2(TemplateHost))[1]));
    host.destroy();
  });

  function html2(type: Type<unknown>): HTMLElement {
    const host = render(type);
    return host.nativeElement as HTMLElement;
  }

  it('without showChevron nothing is reserved', () => {
    expect(html(TemplateHost, { showChevron: false, reserveChevron: true })).toBe(html(UnboundTemplateHost, { showChevron: false }));
  });

  it('plain (non-template) rows get the room too; off they stay as before', () => {
    expect(html(PlainHost)).not.toContain('lc-list__chevron--reserved');
    const host = render(PlainHost, { reserveChevron: true });
    const [link, plain] = rows(host.nativeElement);
    expect(link.lastElementChild?.className).toBe('lc-list__chevron');
    expect([...(plain.lastElementChild as HTMLElement).classList].sort()).toEqual(['lc-list__chevron', 'lc-list__chevron--reserved']);
    host.destroy();
  });

  it('toggling the input adds and removes the room', () => {
    const host = render(TemplateHost);
    const el = host.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.lc-list__chevron--reserved')).toHaveLength(0);
    host.componentRef.setInput('reserveChevron', true);
    host.detectChanges();
    expect(el.querySelectorAll('.lc-list__chevron--reserved')).toHaveLength(1);
    host.componentRef.setInput('reserveChevron', false);
    host.detectChanges();
    expect(el.querySelectorAll('.lc-list__chevron--reserved')).toHaveLength(0);
    expect(el.querySelector('.lc-list')?.innerHTML).toBe(html(UnboundTemplateHost));
    host.destroy();
  });

  it('axe passes with the room', async () => {
    const host = render(TemplateHost, { reserveChevron: true });
    document.body.appendChild(host.nativeElement);
    expect(violations(await audit(host.nativeElement))).toEqual([]);
    (host.nativeElement as HTMLElement).remove();
    host.destroy();
  });

  it('CSS: the room is hidden (visibility), so it keeps the icon box, gap and auto margin', () => {
    const css = '\n' + compile(resolve(__dirname, 'list.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] }).css;
    const start = css.indexOf('\n.lc-list__chevron--reserved {');
    expect(start).toBeGreaterThan(-1);
    expect(css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim()).toBe('visibility: hidden;');
  });

  it('JSDoc documents the input with @default false', () => {
    const ts = readFileSync(resolve(__dirname, 'list.component.ts'), 'utf8');
    const at = ts.indexOf('reserveChevron = input');
    const doc = ts.slice(ts.lastIndexOf('/**', at), at).replace(/\n\s*\* ?/g, ' ');
    expect(doc).toContain('Only with `showChevron`.');
    expect(doc).toContain('@default false');
  });
});
