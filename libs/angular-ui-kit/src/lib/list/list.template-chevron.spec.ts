import { ChangeDetectionStrategy, Component, Type, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { ListComponent, ListItem, ListLinkClickEvent } from './list.component';
import { ListItemTemplateDirective } from './list-item-template.directive';
import { audit, installFakeCanvas, violations } from '../../testing/axe-jsdom';

/**
 * 3.54 (request 075, finance-intelligence designsprache-2 row 2, AC-4…7):
 * `showChevron` also ends `clickable` and `href` rows drawn by an
 * `lcListItem` template, with the plain rows' chevron, after the template.
 */
const POSTS: ListItem[] = [
  { id: 'rz', label: 'Rechenzentrumsbetrieb', subtitle: 'offen', metadata: '12.400,00 €' },
  { id: 'liz', label: 'Lizenzen Arbeitsplatz', subtitle: 'in Prüfung', metadata: '8.150,00 €' },
];
const STANDS: ListItem[] = [
  { id: 'sep', label: 'Monatsstand September 2026', subtitle: 'Fassung 2 · freigegeben', href: '/staende/2026-09' },
  { id: 'aug', label: 'Monatsstand August 2026', subtitle: 'gesperrt', href: '/staende/2026-08', disabled: true },
];
/** `showChevron` bound. */
@Component({
  standalone: true,
  imports: [ListComponent, ListItemTemplateDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-list [items]="items()" [clickable]="clickable()" [showChevron]="showChevron()"><ng-template lcListItem let-item><span class="own">{{ item.label }}</span><span class="amount">{{ item.metadata }}</span></ng-template></lc-list>`,
})
class BoundHost {
  readonly items = input<ListItem[]>(POSTS);
  readonly clickable = input(false);
  readonly showChevron = input(false);
}

/** `showChevron` not bound: the list's own default. */
@Component({
  standalone: true,
  imports: [ListComponent, ListItemTemplateDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-list [items]="items()" [clickable]="clickable()"><ng-template lcListItem let-item><span class="own">{{ item.label }}</span><span class="amount">{{ item.metadata }}</span></ng-template></lc-list>`,
})
class DefaultHost {
  readonly items = input<ListItem[]>(POSTS);
  readonly clickable = input(false);
}

type Inputs = Partial<{ items: ListItem[]; clickable: boolean; showChevron: boolean }>;

// The 3.53.0 output of the three row kinds (captured on main eae8e4d before
// the template changed). Anchors sit after the content they belong to.
const A = '<!--container-->';
const CLICKABLE_353 =
  `${A.repeat(4)}<div role="listitem" class="lc-list__item-wrapper"><div role="button" class="lc-list__item" tabindex="0"><span class="own">Rechenzentrumsbetrieb</span><span class="amount">12.400,00 €</span>${A.repeat(4)}</div>${A}</div>` +
  `${A.repeat(6)}<div role="listitem" class="lc-list__item-wrapper"><div role="button" class="lc-list__item" tabindex="0"><span class="own">Lizenzen Arbeitsplatz</span><span class="amount">8.150,00 €</span>${A.repeat(4)}</div>${A}</div>${A.repeat(5)}`;
const HREF_353 =
  `${A.repeat(2)}<div role="listitem" class="lc-list__item-wrapper"><a class="lc-list__item lc-list__item--link" href="/staende/2026-09"><span class="own">Monatsstand September 2026</span><span class="amount"></span>${A.repeat(4)}</a>${A}</div>` +
  `${A.repeat(9)}<div role="listitem" class="lc-list__item lc-list__item--disabled" aria-disabled="true"><span class="own">Monatsstand August 2026</span><span class="amount"></span>${A.repeat(4)}</div>${A.repeat(5)}`;
const PLAIN_353 =
  `${A.repeat(5)}<div role="listitem" class="lc-list__item"><span class="own">Rechenzentrumsbetrieb</span><span class="amount">12.400,00 €</span>${A.repeat(4)}</div>` +
  `${A.repeat(7)}<div role="listitem" class="lc-list__item"><span class="own">Lizenzen Arbeitsplatz</span><span class="amount">8.150,00 €</span>${A.repeat(4)}</div>${A.repeat(5)}`;

describe('ListComponent — showChevron on lcListItem template rows (3.54, request 075)', () => {
  let restoreCanvas: () => void;
  beforeAll(() => (restoreCanvas = installFakeCanvas()));
  afterAll(() => restoreCanvas());

  beforeEach(() => TestBed.configureTestingModule({ imports: [BoundHost, DefaultHost] }));

  const render = <T>(type: Type<T>, inputs: Inputs) => {
    const host = TestBed.createComponent(type);
    for (const [name, value] of Object.entries(inputs)) host.componentRef.setInput(name, value);
    host.detectChanges();
    return host;
  };
  const list = (type: Type<unknown>, inputs: Inputs) => {
    const host = render(type, inputs);
    const html = (host.nativeElement as HTMLElement).querySelector('.lc-list')?.innerHTML ?? '';
    host.destroy();
    return html;
  };
  const rows = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('.lc-list__item')];

  describe('AC-7: without the chevron the rows render the 3.53.0 DOM, comment anchors included', () => {
    it.each([
      ['clickable', { clickable: true }, CLICKABLE_353],
      ['href', { items: STANDS }, HREF_353],
      ['plain', {}, PLAIN_353],
    ] as const)('%s template rows: unbound, bound false', (_kind, inputs, expected) => {
      expect(list(DefaultHost, inputs)).toBe(expected);
      expect(list(BoundHost, { ...inputs, showChevron: false })).toBe(expected);
    });

    it('plain template rows (neither clickable nor href) get none with showChevron set', () => {
      expect(list(BoundHost, { showChevron: true })).toBe(PLAIN_353);
    });

    it('the JSDoc says template rows get it and that an own chevron must go', () => {
      const ts = readFileSync(resolve(__dirname, 'list.component.ts'), 'utf8');
      const doc = ts
        .slice(ts.lastIndexOf('/**', ts.indexOf('showChevron = input')), ts.indexOf('showChevron = input'))
        .replace(/\n\s*\* ?/g, ' ');
      // 3.63.1: the JSDoc gives an origin as a version only, so the sentence changed.
      expect(doc).toContain('or after the content of an `lcListItem` template (since 3.54)');
      expect(doc).toContain('A template that draws its own chevron must drop it when it sets `showChevron`, or the row shows two.');
      expect(doc).not.toContain('neither do rows drawn by an');
      expect(doc).toContain('@default false');
    });
  });

  describe('AC-4: clickable and href template rows end with the plain rows’ chevron', () => {
    const expectChevronLast = (row: HTMLElement) => {
      const last = row.lastElementChild as HTMLElement;
      expect(last.tagName).toBe('LC-ICON');
      expect(last.className).toBe('lc-list__chevron');
      expect(last.getAttribute('name')).toBe('chevron-right');
      expect(last.getAttribute('size')).toBe('sm');
      expect((last.querySelector('svg') ?? last).getAttribute('aria-hidden')).toBe('true');
      expect(last.hasAttribute('aria-label')).toBe(false);
      expect(last.previousElementSibling?.className).toBe('amount');
      expect(row.querySelectorAll('.lc-list__chevron')).toHaveLength(1);
    };

    it('clickable rows: one chevron each, after the template content', () => {
      const host = render(BoundHost, { clickable: true, showChevron: true });
      const el = host.nativeElement as HTMLElement;
      expect(rows(el)).toHaveLength(2);
      rows(el).forEach(expectChevronLast);
      host.destroy();
    });

    it('href rows: the link row and a disabled href row (a plain row) get it', () => {
      const host = render(BoundHost, { items: STANDS, showChevron: true });
      const [link, disabled] = rows(host.nativeElement);
      expect(link.tagName).toBe('A');
      expectChevronLast(link);
      expect(disabled.classList).toContain('lc-list__item--disabled');
      expectChevronLast(disabled);
      host.destroy();
    });

    it('a mixed plain list: only the href row gets it', () => {
      const host = render(BoundHost, { items: [POSTS[0], STANDS[0]], showChevron: true });
      const [plain, link] = rows(host.nativeElement);
      expect(plain.querySelector('.lc-list__chevron')).toBeNull();
      expectChevronLast(link);
      host.destroy();
    });

    it('the row keeps its 3.53.0 nodes, the chevron comes after the template, and no anchor is added', () => {
      const host = render(BoundHost, { clickable: true, showChevron: true });
      const row = rows(host.nativeElement)[0];
      const kinds = [...row.childNodes].map((n) => (n.nodeType === Node.COMMENT_NODE ? '#' : (n as Element).className));
      expect(kinds).toEqual(['own', 'amount', 'lc-list__chevron', '#', '#', '#', '#']);
      host.destroy();
    });

    it('follows showChevron and item changes in place (the template view is kept)', () => {
      const host = render(BoundHost, { clickable: true, showChevron: true });
      const el = host.nativeElement as HTMLElement;
      const own = el.querySelector('.own');
      host.componentRef.setInput('showChevron', false);
      host.detectChanges();
      expect(el.querySelectorAll('.lc-list__chevron')).toHaveLength(0);
      expect(el.querySelector('.lc-list')?.innerHTML).toBe(CLICKABLE_353);
      host.componentRef.setInput('items', [{ ...POSTS[0], label: 'Rechenzentrum' }, POSTS[1]]);
      host.componentRef.setInput('showChevron', true);
      host.detectChanges();
      expect(el.querySelector('.own')).toBe(own);
      expect(own?.textContent).toBe('Rechenzentrum');
      rows(el).forEach((row) => expect(row.lastElementChild?.className).toBe('lc-list__chevron'));
      host.destroy();
    });
  });

  describe('AC-6: behaviour, names and Tab stops as without the chevron', () => {
    it('itemClick from the row, the chevron and Enter; the chevron is no control', () => {
      const host = render(BoundHost, { clickable: true, showChevron: true });
      const list = host.debugElement.children[0].componentInstance as ListComponent;
      const clicks: string[] = [];
      list.itemClick.subscribe((i) => clicks.push(i.id as string));
      const [first, second] = rows(host.nativeElement);
      first.click();
      (second.querySelector('.lc-list__chevron') as HTMLElement).click();
      second.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      expect(clicks).toEqual(['rz', 'liz', 'liz']);
      const chevron = first.querySelector('.lc-list__chevron') as HTMLElement;
      expect(chevron.hasAttribute('tabindex')).toBe(false);
      expect(chevron.hasAttribute('role')).toBe(false);
      host.destroy();
    });

    it('linkClick from an href row and its chevron', () => {
      const host = render(BoundHost, { items: STANDS, showChevron: true });
      const list = host.debugElement.children[0].componentInstance as ListComponent;
      const events: ListLinkClickEvent[] = [];
      list.linkClick.subscribe((e) => events.push(e));
      const link = rows(host.nativeElement)[0];
      const stop = (e: Event) => e.preventDefault();
      document.addEventListener('click', stop);
      try {
        (link.querySelector('.lc-list__chevron') as HTMLElement).click();
      } finally {
        document.removeEventListener('click', stop);
      }
      expect(events.map((e) => e.item.id)).toEqual(['sep']);
      host.destroy();
    });

    it('row attributes (role, tabindex, aria-label) are those of the row without the chevron', () => {
      const attrs = (showChevron: boolean, items: ListItem[], clickable: boolean) => {
        const host = render(BoundHost, { items, clickable, showChevron });
        const out = rows(host.nativeElement).map((r) => [...r.attributes].map((a) => `${a.name}=${a.value}`).join(' '));
        host.destroy();
        return out;
      };
      expect(attrs(true, POSTS, true)).toEqual(attrs(false, POSTS, true));
      expect(attrs(true, STANDS, false)).toEqual(attrs(false, STANDS, false));
    });

    it('axe: no violations with clickable, link and disabled template rows', async () => {
      const clickable = render(BoundHost, { clickable: true, showChevron: true });
      const links = render(BoundHost, { items: STANDS, showChevron: true });
      const root = document.createElement('div');
      root.append(clickable.nativeElement, links.nativeElement);
      document.body.appendChild(root);
      try {
        const results = await audit(root);
        expect(violations(results)).toEqual([]);
        expect(results.passes.map((r) => r.id)).toEqual(expect.arrayContaining(['link-name', 'aria-required-children', 'aria-required-parent']));
      } finally {
        root.remove();
        clickable.destroy();
        links.destroy();
      }
    });
  });
});
