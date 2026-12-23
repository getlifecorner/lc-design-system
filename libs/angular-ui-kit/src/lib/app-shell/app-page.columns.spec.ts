import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { join } from 'path';
import { compile } from 'sass';
import { AppPageComponent, type AppPageColumns, type AppPageContentWidth } from './app-page.component';

@Component({
  imports: [AppPageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-app-page [columns]="columns()" [contentWidth]="contentWidth()" [reserveAside]="reserveAside()">
      <header>Kopf</header>
      <section page-column aria-label="Aufgaben">Aufgaben</section>
      <div page-column>Team</div>
    </lc-app-page>
  `,
})
class HostComponent {
  readonly columns = signal<AppPageColumns | undefined>(undefined);
  readonly contentWidth = signal<AppPageContentWidth>('default');
  readonly reserveAside = signal(false);
}

/** Request 090 (3.65), AC-38…41: `columns` of `lc-app-page`. */
describe('lc-app-page columns (3.65)', () => {
  const css = '\n' + compile(join(__dirname, 'app-page.component.scss')).css;
  const flat = css.replace(/\s+/g, ' ');
  const content = '> .lc-app-page__main > .lc-app-page__content';

  const render = (setup?: (host: HostComponent) => void) => {
    const fixture = TestBed.createComponent(HostComponent);
    setup?.(fixture.componentInstance);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector('.lc-app-page') as HTMLElement;
  };

  it('AC-41: without `columns` the page has no new class', () => {
    expect(render().className).toBe('lc-app-page');
  });

  it.each(['main-side', 'list-detail', 'equal'] as const)('AC-38: `%s` adds its two classes and leaves the markup and its order alone', (columns) => {
    const page = render((host) => host.columns.set(columns));
    expect(page.className).toBe(`lc-app-page lc-app-page--columns lc-app-page--columns-${columns}`);
    const children = [...(page.querySelector('.lc-app-page__content') as HTMLElement).children];
    expect(children.map((child) => child.textContent)).toEqual(['Kopf', 'Aufgaben', 'Team']);
    expect(children[1].tagName).toBe('SECTION');
  });

  it('AC-39: `contentWidth="wide"` yields to `columns`, `reserveAside` stays', () => {
    const page = render((host) => {
      host.columns.set('equal');
      host.contentWidth.set('wide');
      host.reserveAside.set(true);
    });
    expect(page.classList).not.toContain('lc-app-page--wide');
    expect(page.classList).toContain('lc-app-page--aside');
    expect(page.querySelector('.lc-app-page__aside--reserved')).not.toBeNull();
  });

  it('AC-38: tracks from 1024 px, each flexible one `minmax(0, 1fr)`, behind the hooks', () => {
    const tracks = {
      'main-side': 'minmax(0, 1fr) var(--_side)',
      'list-detail': 'var(--_list) minmax(0, 1fr)',
      equal: 'minmax(0, 1fr) minmax(0, 1fr)',
    };
    const three = {
      'main-side': 'minmax(0, 1fr) minmax(0, 1fr) var(--_side)',
      'list-detail': 'var(--_list) minmax(0, 1fr) var(--_side)',
      equal: 'minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)',
    };
    const third = ':has(> [page-column] ~ [page-column] ~ [page-column])';
    for (const name of ['main-side', 'list-detail', 'equal'] as const) {
      expect(flat).toContain(`.lc-app-page--columns-${name} ${content} { --_tracks: ${tracks[name]}; }`);
      expect(flat).toContain(`.lc-app-page--columns-${name} ${content}${third} { --_tracks: ${three[name]}; }`);
    }
    expect(flat).toContain(
      `.lc-app-page--columns ${content} { display: grid; align-items: start; grid-template-columns: var(--lc-app-page-columns, var(--_tracks, minmax(0, 1fr))); }`,
    );
    for (const [side, list] of [[280, 240], [320, 272], [344, 304], [396, 360]]) {
      expect(flat).toContain(`--_side: var(--lc-app-page-side-width, ${side}px); --_list: var(--lc-app-page-list-width, ${list}px);`);
    }
    expect(flat).toContain('.lc-app-page.lc-app-page--columns { --_gap: var(--lc-app-page-gap, var(--lc-gap, 24px));');
  });

  it('AC-39, AC-41: DOM order only, and nothing widens a track', () => {
    expect(css).not.toMatch(/\border:/);
    expect(flat).toContain(`:host ::ng-deep .lc-app-page--columns ${content} > * { grid-column: 1/-1; min-inline-size: 0; }`);
    expect(flat).toContain(`:host ::ng-deep .lc-app-page--columns ${content} > [page-column] { grid-column: auto; }`);
    expect(flat).toContain(
      `:host ::ng-deep .lc-app-page--columns ${content} > [page-column] { display: flex; flex-direction: column; gap: var(--_gap); min-inline-size: 0; }`,
    );
    expect(flat).toContain(`:host ::ng-deep .lc-app-page--columns ${content} > [page-column]:empty { display: none; }`);
  });

  it('AC-40: the first column of `main-side` takes its own tracks', () => {
    expect(flat).toContain('grid-template-columns: var(--lc-app-page-main-columns, minmax(0, 1fr));');
  });
});
