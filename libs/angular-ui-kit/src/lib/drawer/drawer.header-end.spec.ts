import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { DrawerComponent } from './drawer.component';

/**
 * (request 085 AC-19, AC-20, finance-intelligence fragen-2026-12-15
 * row 7): `[drawer-header-end]` between the heading and ×.
 */
@Component({
  standalone: true,
  imports: [DrawerComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-drawer [open]="true" [title]="heading()" [showBackdrop]="false">
      @if (slot()) {
        <div drawer-header-end class="t-end"><a href="#verlauf">Frühere Gespräche</a><span>1.240 Tokens</span></div>
      }
      <p>Inhalt</p>
    </lc-drawer>
  `,
})
class HostComponent {
  readonly heading = signal('Fragen');
  readonly slot = signal(true);
}

describe('DrawerComponent [drawer-header-end]', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [HostComponent] }));

  function render(setup?: (h: HostComponent) => void) {
    const fixture = TestBed.createComponent(HostComponent);
    setup?.(fixture.componentInstance);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }
  const markup = (el: Element) => el.outerHTML.replace(/ _ng(?:host|content)-[a-z0-9-]+=""/g, '').replace(/<!--[^>]*-->/g, '');

  it('AC-19: projects into the header between heading and × (focus order heading, slot, ×)', () => {
    const { el } = render();
    const header = el.querySelector('.lc-drawer__header') as HTMLElement;
    expect([...header.children].map((c) => c.className.split(' ')[0])).toEqual(['lc-drawer__heading', 't-end', 'lc-drawer__close']);
    const focusables = [...header.querySelectorAll('a, button')].map((n) => n.tagName);
    expect(focusables).toEqual(['A', 'BUTTON']);
  });

  it('AC-19: an empty slot leaves the header markup as 3.60.1', () => {
    const { el } = render((h) => h.slot.set(false));
    const header = el.querySelector('.lc-drawer__header') as HTMLElement;
    expect([...header.children].map((c) => c.className.split(' ')[0])).toEqual(['lc-drawer__heading', 'lc-drawer__close']);
    expect(markup(header)).toMatch(/^<header class="lc-drawer__header"><h2 class="lc-drawer__heading">Fragen<\/h2><button type="button" class="lc-drawer__close" aria-label="[^"]+">/);
  });

  it('AC-20: without a heading the slot is not shown (the floating × has no header row)', () => {
    const { el } = render((h) => h.heading.set(''));
    expect(el.querySelector('.lc-drawer__header')).toBeNull();
    expect(el.querySelector('.t-end')).toBeNull();
    expect(el.querySelector('.lc-drawer__close--floating')).not.toBeNull();
  });

  it('CSS: the header wraps on the baseline and keeps × at the top end; only with the slot', () => {
    const css = compile(resolve(__dirname, 'drawer.component.scss')).css;
    const rule = (sel: string) => {
      const at = css.indexOf(`${sel} {`);
      expect(at).toBeGreaterThan(-1);
      return css.slice(at, css.indexOf('}', at));
    };
    const header = rule('.lc-drawer__header:has(> [drawer-header-end])');
    // Stated reason (4.0): the end padding and the × offset follow `--lc-drawer-header-padding-inline`, whose default is the padding of a card (3.x: 1.25rem).
    for (const d of ['position: relative', 'flex-wrap: wrap', 'align-items: baseline', 'column-gap: 12px', 'row-gap: 8px', 'padding-inline-end: calc(var(--lc-drawer-header-padding-inline, var(--lc-card-padding)) + 2rem + 12px)']) expect(header).toContain(d);
    expect(rule('.lc-drawer__header:has(> [drawer-header-end]) > .lc-drawer__heading')).toContain('flex: 1 1 auto');
    const close = rule('.lc-drawer__header:has(> [drawer-header-end]) > .lc-drawer__close');
    for (const d of ['position: absolute', 'inset-block-start: 1rem', 'inset-inline-end: var(--lc-drawer-header-padding-inline, var(--lc-card-padding))']) expect(close).toContain(d);
    const slot = rule(':host ::ng-deep .lc-drawer__header > [drawer-header-end]');
    for (const d of ['display: flex', 'flex-wrap: wrap', 'align-items: baseline', 'min-width: 0']) expect(slot).toContain(d);
    // Every new rule is appended and needs the projected attribute.
    const before = css.slice(0, css.indexOf('.lc-drawer__header:has(')).replace(/\/\*[\s\S]*?\*\//g, '');
    expect(before).not.toContain('drawer-header-end');
  });
});
