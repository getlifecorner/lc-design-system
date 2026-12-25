import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { ListComponent, type ListItem, type ListSize } from './list.component';

/** 4.0: `ListItem.iconAccent` puts the icon in an `lc-icon-tile`; without it the icon stands bare. */
@Component({
  standalone: true,
  imports: [ListComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<lc-list [items]="items" [size]="size" />`,
})
class HostComponent {
  size: ListSize = 'md';
  items: ListItem[] = [
    { label: 'Tiled', icon: 'folder', iconAccent: 2 },
    { label: 'Bare', icon: 'folder' },
    { label: 'Marlene Lindqvist', avatar: 'ML' },
    { label: 'Loading', icon: 'folder', iconAccent: 2, loading: true },
  ];
}

describe('ListComponent iconAccent (4.0)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let root: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    root = fixture.nativeElement as HTMLElement;
  });

  it('renders the icon of a row with iconAccent in an lc-icon-tile of that accent', () => {
    const tile = root.querySelectorAll<HTMLElement>('lc-icon-tile')[0];
    expect(tile).toBeTruthy();
    expect(tile.getAttribute('data-accent')).toBe('2');
    expect(tile.getAttribute('aria-hidden')).toBe('true');
    expect(tile.querySelector('lc-icon')).toBeTruthy();
  });

  it('renders the bare icon, without a tile, for a row without iconAccent', () => {
    const rows = root.querySelectorAll<HTMLElement>('.lc-list__item');
    expect(rows[1].querySelector('lc-icon-tile')).toBeNull();
    expect(rows[1].querySelector('lc-icon.lc-list__icon')).toBeTruthy();
  });

  it('gives a tile, an avatar and the spinner of a busy row one column, so texts and dividers start on one line', () => {
    const rows = [...root.querySelectorAll<HTMLElement>('.lc-list__item')];
    expect(rows.map((row) => row.classList.contains('lc-list__item--lead'))).toEqual([true, false, true, true]);
    expect(rows[3].querySelector('.lc-list__busy')?.className).toBe('lc-list__busy lc-list__busy--lead');

    const css = compile(resolve(__dirname, 'list.component.scss')).css;
    for (const box of ['.lc-list__avatar', '.lc-list__busy--lead']) {
      const at = css.indexOf(`\n${box} {`);
      expect(at).toBeGreaterThan(-1);
      expect(css.slice(at, css.indexOf('}', at))).toContain('width: var(--_lc-list-lead);');
    }
    expect(css).toContain('--_lc-list-divider-start: calc(var(--_lc-list-lead) + var(--_lc-list-lead-gap));');
  });

  it('shows the small tile in a small list', () => {
    fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.size = 'sm';
    fixture.detectChanges();
    const tile = (fixture.nativeElement as HTMLElement).querySelector('lc-icon-tile') as HTMLElement;
    expect(tile.classList).toContain('lc-icon-tile--sm');
  });
});
