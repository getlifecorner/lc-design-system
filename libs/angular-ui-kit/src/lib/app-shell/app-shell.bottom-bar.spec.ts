import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { encapsulateStyle } from '@angular/compiler';
import { join } from 'path';
import { compile } from 'sass';
import { OverlayInsetsService } from '@lifecorner/angular-ui-kit/internal/overlay';
import { AppShellComponent } from './app-shell.component';

/**
 * 3.61 (AC-10, AC-11): `[shell-bottom-bar]` above lc-bottom-nav below 1024 px. The shell
 * measures it (jsdom has no layout: a ResizeObserver stub plays the browser,
 * as in app-shell.toast-offsets.spec.ts), places it 8 px above the nav, grows
 * the clearance by its height + 8 px and keeps toasts above it. Also the
 * header height for `lc-app-page asideFill` (AC-8).
 */
@Component({
  imports: [AppShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-app-shell>
      <header shell-header class="t-header">Header</header>
      <p>Inhalt</p>
      @if (extra()) {
        <div shell-bottom-bar class="t-extra"><button type="button">Anzeigen</button></div>
      }
      @if (nav()) {
        <div shell-bottom-nav><nav class="lc-bottom-nav t-bar" style="bottom: 16px" aria-label="Leiste">Bar</nav></div>
      }
    </lc-app-shell>
  `,
})
class BottomBarHostComponent {
  readonly extra = signal(true);
  readonly nav = signal(true);
}

type Size = { blockSize: number; inlineSize: number }[];
type Entry = { target: Element; contentRect: DOMRectReadOnly; contentBoxSize: Size; borderBoxSize?: Size };

class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  readonly targets = new Set<Element>();
  disconnected = false;
  constructor(private readonly callback: (entries: Entry[]) => void) {
    FakeResizeObserver.instances.push(this);
  }
  observe(target: Element) {
    this.targets.add(target);
  }
  unobserve(target: Element) {
    this.targets.delete(target);
  }
  disconnect() {
    this.disconnected = true;
    this.targets.clear();
  }
  resize(content: number, border = content) {
    const [target] = this.targets;
    this.callback([
      { target, contentRect: { height: content } as DOMRectReadOnly, contentBoxSize: [{ blockSize: content, inlineSize: 0 }], borderBoxSize: [{ blockSize: border, inlineSize: 0 }] },
    ]);
  }
}

describe('AppShellComponent [shell-bottom-bar] (3.61, request 085)', () => {
  const original = global.ResizeObserver;

  afterEach(() => {
    global.ResizeObserver = original;
    FakeResizeObserver.instances = [];
  });

  async function render(setup?: (host: BottomBarHostComponent) => void) {
    global.ResizeObserver = FakeResizeObserver as unknown as typeof ResizeObserver;
    TestBed.configureTestingModule({ imports: [BottomBarHostComponent] });
    const fixture = TestBed.createComponent(BottomBarHostComponent);
    setup?.(fixture.componentInstance);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const shell = el.querySelector('.lc-app-shell') as HTMLElement;
    // Order: the bar (AS-31), the header (AS-34), then [shell-bottom-bar].
    const [nav, header, extra] = FakeResizeObserver.instances;
    return { fixture, el, shell, nav, header, extra, insets: TestBed.inject(OverlayInsetsService) };
  }
  const v = (shell: HTMLElement, name: string) => shell.style.getPropertyValue(name);

  it('projects the bar into the bar wrapper, before the nav (focus order: bar, then nav)', async () => {
    const { el } = await render();
    const slot = el.querySelector('.lc-app-shell__bottom-nav') as HTMLElement;
    expect([...slot.children].map((c) => c.className)).toEqual(['t-extra', '']);
    expect(slot.children[1].hasAttribute('shell-bottom-nav')).toBe(true);
  });

  it('observes the nav (not the bar) and the bar on its own', async () => {
    const { el, nav, extra } = await render();
    expect([...nav.targets]).toEqual([el.querySelector('.t-bar')]);
    expect([...extra.targets]).toEqual([el.querySelector('.t-extra')]);
  });

  it('AC-10: stands 8 px above the nav; the clearance grows by its border box', async () => {
    const { shell, nav, extra } = await render();
    nav.resize(72, 74);
    extra.resize(60, 62);
    expect(v(shell, '--_lc-app-shell-bottom-bar')).toBe('62px');
    // nav: bottom 16 + border box 74 = 90 from the viewport bottom; + 8.
    expect(v(shell, '--_lc-app-shell-bottom-bar-bottom')).toBe('98px');
    expect(v(shell, '--_lc-app-shell-bottom-base')).toBe('');
    // 200 % text: it grows, the values follow.
    extra.resize(120, 122);
    expect(v(shell, '--_lc-app-shell-bottom-bar')).toBe('122px');
  });

  it('AC-11: toasts end above the bar: its bottom + its border box', async () => {
    const { shell, nav, extra, insets } = await render();
    nav.resize(72, 74);
    expect(insets.bottom()).toBe('90px');
    extra.resize(60, 62);
    expect(insets.bottom()).toBe('160px'); // the nav's top 90 + 8 + its border box 62
    // 085 F-2: the nav grows (200 % text) after the bar was measured: the inset follows the
    // nav's new top, not the bar's old computed `bottom` (stale in the browser: toast over the bar).
    nav.resize(150, 152);
    expect(insets.bottom()).toBe('238px'); // 16 + 152 + 8 + 62
    extra.resize(120, 122);
    expect(insets.bottom()).toBe('298px'); // 168 + 8 + 122
    nav.resize(72, 74);
    extra.resize(60, 62);
    expect(insets.bottom()).toBe('160px');
    extra.resize(0, 0); // hidden from 1024 px
    expect(insets.bottom()).toBe('90px');
    expect(v(shell, '--_lc-app-shell-bottom-bar')).toBe('');
  });

  it('AC-11: without a nav it stands 16 px above the inset and the clearance base is 32 px + the inset', async () => {
    const { shell, extra, insets } = await render((h) => h.nav.set(false));
    extra.resize(60, 62);
    expect(v(shell, '--_lc-app-shell-bottom-bar-bottom')).toBe('calc(16px + env(safe-area-inset-bottom, 0px))');
    expect(v(shell, '--_lc-app-shell-bottom-base')).toBe('calc(32px + env(safe-area-inset-bottom, 0px))');
    // 16 px + the inset + its border box (085 F-2: computed, no longer the inline test `bottom` 98 + 62).
    expect(insets.bottom()).toBe('calc(78px + env(safe-area-inset-bottom, 0px))');
  });

  it('removing the bar clears its values and gives the toasts back to the nav', async () => {
    const { fixture, shell, nav, extra, insets } = await render();
    nav.resize(72, 74);
    extra.resize(60, 62);
    fixture.componentInstance.extra.set(false);
    fixture.detectChanges();
    await Promise.resolve();
    expect(extra.targets.size).toBe(0);
    for (const name of ['--_lc-app-shell-bottom-bar', '--_lc-app-shell-bottom-bar-bottom', '--_lc-app-shell-bottom-base']) expect(v(shell, name)).toBe('');
    expect(insets.bottom()).toBe('90px');
  });

  it('AC-8: writes the header slot height for lc-app-page asideFill, and removes it for an empty header', async () => {
    const { shell, header } = await render();
    header.resize(64, 64);
    expect(v(shell, '--_lc-app-shell-header')).toBe('64px');
    header.resize(0, 0);
    expect(v(shell, '--_lc-app-shell-header')).toBe('');
  });

  it('an empty slot: no style attribute from the bar, nav values as 3.60.1', async () => {
    const { shell, nav, insets } = await render((h) => h.extra.set(false));
    nav.resize(72, 74);
    expect(shell.getAttribute('style')).toBe('--_lc-app-shell-bar: 72px;');
    expect(insets.bottom()).toBe('90px');
  });
});

describe('[shell-bottom-bar] styles (3.61, AC-10, AC-11)', () => {
  const css = compile(join(__dirname, 'app-shell.component.scss'), { loadPaths: [join(__dirname, '../../styles')] }).css;
  const scoped = encapsulateStyle(css, 'c1');

  it('is fixed above the nav, 16 px from the side edges, on the hook ground', () => {
    const rules = [...scoped.matchAll(/\[_nghost-c1\]\s+\.lc-app-shell__bottom-nav > \[shell-bottom-bar\] \{([^}]*)\}/g)].map((m) => m[1]);
    // The first is the print block's `display: none`; the screen rule follows.
    expect(rules).toHaveLength(2);
    expect(rules[0].trim()).toBe('display: none;');
    const rule = rules[1];
    expect(rule).toContain('position: fixed');
    // 4.1 (AC-38): `left` and `right` instead of the inline pair. The inset belongs to a side of the
    // phone, not of the text: under `dir="rtl"` the bar kept the room of a notch on the wrong side.
    expect(rule).toContain('left: max(16px, env(safe-area-inset-left, 0px))');
    expect(rule).toContain('right: max(16px, env(safe-area-inset-right, 0px))');
    expect(rule).not.toContain('inset-inline');
    expect(rule).toContain('bottom: var(--_lc-app-shell-bottom-bar-bottom, calc(var(--_lc-app-shell-bar, 72px) + 24px + env(safe-area-inset-bottom, 0px)))');
    expect(rule).toContain('background: var(--lc-app-shell-bottom-bar-bg, var(--lc-surface))');
    expect(rule).toContain('border-radius: var(--lc-app-shell-bottom-bar-radius, var(--lc-radius-control))');
  });

  it('grows the clearance only while the bar has content, on screen below 1024 px; the hook wins', () => {
    expect(css).toMatch(
      /@media screen and \(max-width: 1023\.98px\) \{\s*\.lc-app-shell:has\(> \.lc-app-shell__bottom-nav > \[shell-bottom-bar\]:not\(:empty\)\) \{\s*--_clearance: var\(\s*--lc-app-shell-bottom-clearance,/,
    );
    expect(css).toMatch(/var\(--_lc-app-shell-bottom-bar, 0px\) \+ 8px/);
  });

  it('is hidden from 1024 px with the bar wrapper, and when empty', () => {
    expect(css).toMatch(/@media \(min-width: 1024px\) \{[\s\S]*?\.lc-app-shell__bottom-nav \{\s*display: none;/);
    expect(scoped).toMatch(/\[_nghost-c1\]\s+\.lc-app-shell__bottom-nav > \[shell-bottom-bar\]:empty \{\s*display: none;/);
  });
});
