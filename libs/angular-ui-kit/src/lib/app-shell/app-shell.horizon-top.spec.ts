import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { join } from 'path';
import { compile } from 'sass';
import { AppShellComponent, type AppShellHorizonPlacement } from './app-shell.component';

@Component({
  imports: [AppShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-app-shell [horizon]="horizon()" [horizonPlacement]="placement()" navPlacement="full-height">
      @if (phone()) {
        <header shell-header>Header</header>
      }
      <nav shell-nav>Navigation</nav>
      <main>Seite</main>
      <img shell-horizon-figure src="/sample/figure.svg" alt="" />
      <footer shell-footer>Footer</footer>
    </lc-app-shell>
  `,
})
class HostComponent {
  readonly horizon = signal(true);
  readonly placement = signal<AppShellHorizonPlacement>('top');
  readonly phone = signal(false);
}

/** Request 090 (3.65), AC-30 and AC-34…37. */
describe('lc-app-shell horizonPlacement (3.65)', () => {
  const css = '\n' + compile(join(__dirname, 'app-shell.component.scss')).css;
  const flat = css.replace(/\s+/g, ' ');

  const render = (setup?: (host: HostComponent) => void) => {
    const fixture = TestBed.createComponent(HostComponent);
    setup?.(fixture.componentInstance);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el, shell: el.querySelector('.lc-app-shell') as HTMLElement };
  };
  const regions = (shell: HTMLElement) => [...shell.children].map((child) => child.classList[0].replace('lc-app-shell__', ''));

  it('AC-34: `top` puts the one horizon with its figure before the page, `end` after it', () => {
    const { fixture, shell } = render();
    expect(shell.classList).toContain('lc-app-shell--horizon-top');
    expect(regions(shell)).toEqual(['header', 'nav', 'horizon', 'body', 'footer', 'bottom-nav']);
    expect(shell.querySelectorAll('.lc-horizon')).toHaveLength(1);
    expect(shell.querySelector('.lc-horizon > [shell-horizon-figure]')).not.toBeNull();

    fixture.componentInstance.placement.set('end');
    fixture.detectChanges();
    expect(shell.classList).not.toContain('lc-app-shell--horizon-top');
    expect(regions(shell)).toEqual(['header', 'nav', 'body', 'horizon', 'footer', 'bottom-nav']);
    expect(shell.querySelectorAll('.lc-horizon > [shell-horizon-figure]')).toHaveLength(1);
  });

  it('AC-35: the band is decoration: `aria-hidden`, no tab stop, no wrapper around the page', () => {
    const { shell } = render();
    const horizon = shell.querySelector('.lc-horizon') as HTMLElement;
    expect(horizon.getAttribute('aria-hidden')).toBe('true');
    expect(horizon.querySelector('a, button, [tabindex]')).toBeNull();
    expect(shell.querySelector(':scope > .lc-app-shell__body > main')).not.toBeNull();
  });

  it('has no effect without `horizon`', () => {
    const { shell } = render((host) => host.horizon.set(false));
    expect(shell.className).toBe('lc-app-shell lc-app-shell--nav-full-height');
    expect(regions(shell)).toEqual(['header', 'nav', 'body', 'footer', 'bottom-nav']);
  });

  it('AC-34: CSS from 1024 px only: 148 px by default, the line on the bottom edge, the sun inside the band', () => {
    for (const at of [...css.matchAll(/horizon-top/g)].map((match) => match.index)) {
      const block = css.lastIndexOf('\n@media', at);
      expect(css.slice(block, css.indexOf('{', block))).toMatch(/@media (\(min-width: (1024|1280|1440)px\)|print)/);
      // No rule closes the block between its head and the class.
      expect(css.slice(block, at)).not.toContain('\n}');
    }
    expect(flat).toContain('--_band-height: var(--lc-app-shell-horizon-height, 148px);');
    for (const radius of [70, 90, 96]) {
      expect(flat).toContain(`--_band-sun: min(var(--lc-horizon-sun-radius, ${radius}px), calc(var(--_band-height) - 48px));`);
    }
    const band = flat.match(/\.lc-app-shell--horizon\.lc-app-shell--horizon-top > \.lc-app-shell__horizon \{([^}]*)\}/g)?.at(-1) ?? '';
    for (const declaration of [
      '--_lc-horizon-land: 1px;',
      '--_lc-horizon-x: calc(100% - var(--_band-sun) - 56px);',
      'grid-area: body;',
      'align-self: start;',
      'min-height: 0;',
      'block-size: var(--_band-height);',
    ]) {
      expect(band).toContain(declaration);
    }
  });

  it('the page paints above the band by tree order; the footer leaves the land', () => {
    const own = css.split('\n').filter((line) => /z-index|isolation/.test(line));
    expect(own.filter((line) => /isolation|z-index: -/.test(line))).toHaveLength(0);
    expect(flat).toContain('.lc-app-shell--horizon-top > .lc-app-shell__body { position: relative; }');
    expect(flat).toContain(
      '.lc-app-shell--horizon.lc-app-shell--horizon-top > .lc-app-shell__footer { position: static; z-index: auto; grid-area: end; grid-column: 1/-1; background: none; }',
    );
  });

  it('publishes the width that sun and figure take, with and without a figure', () => {
    expect(flat).toContain('--lc-app-shell-horizon-clear: calc(2 * var(--_band-sun) + 112px);');
    expect(flat).toMatch(
      /\.lc-app-shell--horizon-top:has\(> \.lc-app-shell__horizon:not\(:empty\)\) \{ --lc-app-shell-horizon-clear: calc\(2 \* var\(--_band-sun\) \+ 80px \+ 96px\); \}/,
    );
  });

  it('AC-30: a header on phones only leaves an empty slot, which takes no row', () => {
    const { fixture, shell } = render();
    const slot = shell.querySelector('.lc-app-shell__header') as HTMLElement;
    // `:empty` ignores Angular's anchor comments.
    expect([...slot.childNodes].filter((node) => node.nodeType !== Node.COMMENT_NODE)).toHaveLength(0);
    expect(flat).toMatch(/\.lc-app-shell__footer:empty, \.lc-app-shell__header:empty \{ display: none; \}/);

    fixture.componentInstance.phone.set(true);
    fixture.detectChanges();
    expect(slot.querySelector('header')).not.toBeNull();
  });
});
