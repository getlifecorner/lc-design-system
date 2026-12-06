import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { resolve } from 'path';
import { compile } from 'sass';
import { SidenavComponent } from './sidenav.component';
import { NavigationItem } from '../models/navigation-item.interface';

// JSDOM has no matchMedia (the sidenav reads its breakpoint); desktop here.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

/**
 * 3.53 (request 074, finance-intelligence app-shell-prove-2026-11-29 row 1,
 * AC-17): the collapsed rail's label in the top layer (`popover="manual"`),
 * created on the first hover or keyboard focus; and 072-n2 (AC-5): the CDK
 * focus-trap anchors without their -1 px margin in RTL. jsdom has no popover
 * API, so the tests that need the tip stub `showPopover` / `hidePopover`.
 */
describe('lc-sidenav — rail tip in the top layer (3.53, request 074)', () => {
  let fixture: ComponentFixture<SidenavComponent>;
  let el: HTMLElement;
  let shown: HTMLElement[];
  let hidden: HTMLElement[];
  const proto = HTMLElement.prototype as unknown as Record<string, unknown>;

  const items: NavigationItem[] = [
    { id: 'overview', label: 'Übersicht', icon: 'home', route: '/', displayOrder: 1 },
    { id: 'costs', label: 'Kosten', icon: 'wallet', route: '/kosten', displayOrder: 2 },
  ];

  function render(collapsed = true): void {
    TestBed.configureTestingModule({ imports: [SidenavComponent], providers: [provideRouter([]), provideHttpClient(withXhr())] });
    fixture = TestBed.createComponent(SidenavComponent);
    const inputs = { mode: 'docked', isOpen: true, width: '240px', items, collapsed, brandName: 'Finance Intelligence', brandToggle: true };
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    TestBed.flushEffects?.();
    fixture.detectChanges();
    el = fixture.nativeElement;
  }

  function stubPopover(): void {
    shown = [];
    hidden = [];
    proto['showPopover'] = function (this: HTMLElement) {
      shown.push(this);
    };
    proto['hidePopover'] = function (this: HTMLElement) {
      hidden.push(this);
    };
  }

  afterEach(() => {
    fixture?.destroy();
    delete proto['showPopover'];
    delete proto['hidePopover'];
    jest.restoreAllMocks();
  });

  const item = (label: string) =>
    [...el.querySelectorAll<HTMLElement>('.lc-sidenav__nav-item')].find((e) => e.getAttribute('data-tooltip') === label) as HTMLElement;
  const tip = () => el.querySelector<HTMLElement>('.lc-sidenav__rail-tip');
  // jsdom has no PointerEvent: a MouseEvent of the pointer type carries relatedTarget the same way.
  const over = (target: Element, related: Element | null = null) =>
    target.dispatchEvent(new MouseEvent('pointerover', { bubbles: true, relatedTarget: related }));
  const out = (target: Element, related: Element | null = null) =>
    target.dispatchEvent(new MouseEvent('pointerout', { bubbles: true, relatedTarget: related }));
  const rect = (target: Element, box: { left: number; top: number; width: number; height: number }) =>
    jest.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      ...box,
      x: box.left,
      y: box.top,
      right: box.left + box.width,
      bottom: box.top + box.height,
      toJSON: () => box,
    } as DOMRect);

  it('at rest: no tip element (the DOM is as before)', () => {
    stubPopover();
    render();
    expect(tip()).toBeNull();
    expect(el.querySelector('[data-lc-tip]')).toBeNull();
  });

  it('hover: one aria-hidden popover with the data-tooltip text, 8 px beside the item, centred on it', async () => {
    stubPopover();
    render();
    const cost = item('Kosten');
    rect(cost, { left: 6, top: 100, width: 44, height: 44 });
    over(cost);
    const t = tip() as HTMLElement;
    expect(t).not.toBeNull();
    expect([t.getAttribute('popover'), t.getAttribute('aria-hidden'), t.textContent]).toEqual(['manual', 'true', 'Kosten']);
    expect(shown).toEqual([t]);
    expect(cost.hasAttribute('data-lc-tip')).toBe(true);
    expect([t.style.left, t.style.top]).toEqual(['58px', '122px']);
    // Moving to another item moves the one tip.
    const overview = item('Übersicht');
    rect(overview, { left: 6, top: 54, width: 44, height: 44 });
    over(overview, cost);
    expect(el.querySelectorAll('.lc-sidenav__rail-tip')).toHaveLength(1);
    expect([t.textContent, t.style.top, cost.hasAttribute('data-lc-tip'), overview.hasAttribute('data-lc-tip')]).toEqual(['Übersicht', '76px', false, true]);
  });

  it('flips to the other side when the right has no room, and stays 8 px inside the viewport', () => {
    stubPopover();
    render();
    const cost = item('Kosten');
    rect(cost, { left: window.innerWidth - 50, top: 2, width: 44, height: 44 });
    over(cost);
    const t = tip() as HTMLElement;
    Object.defineProperty(t, 'offsetWidth', { configurable: true, value: 80 });
    Object.defineProperty(t, 'offsetHeight', { configurable: true, value: 28 });
    over(cost);
    expect(t.style.left).toBe(`${window.innerWidth - 50 - 8 - 80}px`);
    // Centre 24 is below 8 + 14, so it stays: 24 px.
    expect(t.style.top).toBe('24px');
  });

  it('pointerout and Escape hide it (Escape is not consumed); hover again shows it after leaving', () => {
    stubPopover();
    render();
    const cost = item('Kosten');
    over(cost);
    out(cost);
    expect(hidden).toEqual([tip()]);
    expect(cost.hasAttribute('data-lc-tip')).toBe(false);
    over(cost);
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(false);
    expect(hidden).toHaveLength(2);
    over(cost);
    expect(shown).toHaveLength(2); // dismissed until the pointer leaves
    out(cost);
    over(cost);
    expect(shown).toHaveLength(3);
  });

  it('keyboard focus (:focus-visible) shows it; mouse focus does not; focusout hides it', () => {
    stubPopover();
    render();
    const cost = item('Kosten');
    let visible = false;
    const matches = Element.prototype.matches;
    jest.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selector: string) {
      return selector === ':focus-visible' ? visible && this === cost : matches.call(this, selector);
    });
    cost.focus();
    expect(tip()).toBeNull();
    cost.blur();
    visible = true;
    cost.focus();
    expect(tip()?.textContent).toBe('Kosten');
    cost.blur();
    expect(hidden).toHaveLength(1);
  });

  it('the brand toggle has its tip too', () => {
    stubPopover();
    render();
    const brand = el.querySelector('.lc-sidenav__brand') as HTMLElement;
    over(brand);
    expect(tip()?.textContent).toBe('Finance Intelligence');
  });

  it('an item that opens (aria-expanded="true") hides it', async () => {
    stubPopover();
    render();
    const cost = item('Kosten');
    over(cost);
    cost.setAttribute('aria-expanded', 'true');
    await Promise.resolve();
    expect(hidden).toHaveLength(1);
    over(cost);
    expect(shown).toHaveLength(1);
  });

  it('expanded rail: no tip', () => {
    stubPopover();
    render(false);
    const first = el.querySelector('.lc-sidenav__brand') as HTMLElement;
    over(first);
    expect(tip()).toBeNull();
  });

  it('without the popover API: no tip, the ::after labels work as before', () => {
    render();
    over(item('Kosten'));
    expect(tip()).toBeNull();
    expect(item('Kosten').hasAttribute('data-lc-tip')).toBe(false);
  });

  it('destroying the sidenav removes the tip', () => {
    stubPopover();
    render();
    over(item('Kosten'));
    const t = tip() as HTMLElement;
    fixture.destroy();
    expect(t.isConnected).toBe(false);
  });

  describe('rules', () => {
    const css = compile(resolve(__dirname, 'sidenav.component.scss')).css;
    const body = (selector: string) => {
      const at = css.indexOf(`\n${selector} {`);
      expect([selector, at > -1]).toEqual([selector, true]);
      return css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at)).trim().replace(/\s+/g, ' ');
    };

    it('the tip has the ::after look, fixed in the top layer, shown only while open', () => {
      expect(body('::ng-deep .lc-sidenav__rail-tip')).toBe(
        'display: none; position: fixed; inset: auto; box-sizing: border-box; margin: 0; padding: 4px 10px; border: 1px solid var(--color-border); border-radius: 4px; background-color: var(--color-surface-raised); color: var(--color-text-primary); box-shadow: var(--elevation-2, 0 4px 6px -1px rgba(0, 0, 0, 0.1)); font-size: 0.75rem; white-space: nowrap; max-inline-size: calc(100vw - 16px); overflow: hidden; text-overflow: ellipsis; transform: translateY(-50%); pointer-events: none;',
      );
      expect(body('::ng-deep .lc-sidenav__rail-tip:popover-open')).toBe('display: block;');
    });

    it('while the tip shows, the three ::after show rules (plus [data-lc-tip]) draw nothing; the ::after rules stay first', () => {
      expect(css).toContain(
        '.lc-sidenav--collapsed .lc-sidenav__nav-item[data-lc-tip]:hover::after,\n.lc-sidenav--collapsed .lc-sidenav__nav-item[data-lc-tip]:focus-visible::after,\n.lc-sidenav--collapsed .lc-sidenav__brand[data-lc-tip]:hover::after,\n.lc-sidenav--collapsed .lc-sidenav__brand[data-lc-tip]:focus-visible::after,\n::ng-deep .lc-sidenav__rail-item[data-tooltip][data-lc-tip]:hover::after,\n::ng-deep .lc-sidenav__rail-item[data-tooltip][data-lc-tip]:focus-visible::after {\n  display: none;\n}',
      );
      expect(css.indexOf('[data-lc-tip]')).toBeGreaterThan(css.indexOf('::ng-deep .lc-sidenav__rail-item[data-tooltip]:hover::after'));
    });

    it('072-n2: the focus-trap anchors lose their -1 px margin in RTL only', () => {
      expect(body(':host > ::ng-deep .cdk-focus-trap-anchor:dir(rtl)')).toBe('margin: 0;');
      expect(css.match(/cdk-focus-trap-anchor/g)).toHaveLength(1);
    });
  });
});
