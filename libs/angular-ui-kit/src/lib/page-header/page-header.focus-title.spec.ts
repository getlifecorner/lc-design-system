import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { join } from 'path';
import { compile } from 'sass';
import { PageHeaderComponent } from './page-header.component';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * 3.60 (request 083, finance-intelligence app-shell row 1, AC-9, AC-10):
 * `focusTitle()` gives the title heading `tabindex="-1"` and focuses it at
 * every level; without a title it does nothing.
 */
@Component({
  standalone: true,
  imports: [PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" id="retry">Erneut versuchen</button>
    <lc-page-header [title]="title()" [level]="level()" badge="Beta" subtitle="Monat Dezember 2026">
      <span slot="title-suffix">(vorläufig)</span>
      <button type="button" slot="actions">Exportieren</button>
    </lc-page-header>
  `,
})
class Host {
  readonly header = viewChild.required(PageHeaderComponent);
  readonly title = signal<string | undefined>('Kosten');
  readonly level = signal<1 | 2 | 3>(1);
}

describe('PageHeaderComponent — focusTitle() (3.60, request 083)', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const el = (): HTMLElement => fixture.nativeElement;
  const heading = (): HTMLElement | null => el().querySelector('.lc-page-header__title');
  const tabbables = (): string[] =>
    [...el().querySelectorAll<HTMLElement>('a[href], button, [tabindex]:not([tabindex="-1"])')].map((e) => e.textContent?.trim() ?? '');

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Host] });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
    document.body.appendChild(el());
    (el().querySelector('#retry') as HTMLElement).focus();
  });

  afterEach(() => {
    el().remove();
    fixture.destroy();
  });

  it('renders no tabindex until it is called (default DOM unchanged)', () => {
    expect(heading()?.getAttributeNames()).toEqual(['class']);
    expect(document.activeElement?.id).toBe('retry');
  });

  it.each([[1], [2], [3]] as const)('focuses the h%s with tabindex="-1", keeping its level and name', (level) => {
    host.level.set(level);
    fixture.detectChanges();
    const before = tabbables();
    host.header().focusTitle();
    const active = document.activeElement as HTMLElement;
    expect(active).toBe(heading());
    expect(active.tagName).toBe(`H${level}`);
    expect(active.getAttribute('tabindex')).toBe('-1');
    expect(active.textContent?.replace(/\s+/g, ' ').trim()).toBe('Kosten Beta(vorläufig)') // the 3.59 heading text, unchanged;
    expect(tabbables()).toEqual(before);
  });

  it('does nothing without a title', () => {
    host.title.set(undefined);
    fixture.detectChanges();
    const html = el().innerHTML;
    expect(() => host.header().focusTitle()).not.toThrow();
    expect(document.activeElement?.id).toBe('retry');
    expect(el().innerHTML).toBe(html);
  });

  it('follows a title rendered after a state change (the new heading)', () => {
    host.title.set(undefined);
    fixture.detectChanges();
    host.title.set('Kosten');
    host.level.set(2);
    fixture.detectChanges();
    host.header().focusTitle();
    expect(document.activeElement?.tagName).toBe('H2');
  });

  it('passes axe with the focused heading (AC-10)', async () => {
    host.header().focusTitle();
    expect(violations(await audit(el()))).toEqual([]);
  });
});

describe('PageHeaderComponent focused title ring (3.60, request 083, D-13)', () => {
  const css = compile(join(__dirname, 'page-header.component.scss')).css.replace(/\s+/g, ' ');

  it('is a 2 px primary outline on :focus-visible only, offset 2 px, radius sm; Highlight in forced colours', () => {
    expect(css).toContain(
      '.lc-page-header__title:focus-visible { outline: 2px solid var(--color-primary-500); outline-offset: 2px; border-radius: var(--border-radius-sm); }',
    );
    expect(css).toMatch(/@media \(forced-colors: active\) \{ \.lc-page-header__title:focus-visible \{ outline-color: Highlight; \} \}/);
  });
});
