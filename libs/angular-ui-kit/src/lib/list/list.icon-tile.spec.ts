import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListComponent, type ListItem } from './list.component';

/** 4.0: `ListItem.iconAccent` puts the icon in an `lc-icon-tile`; without it the icon stands bare. */
@Component({
  standalone: true,
  imports: [ListComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<lc-list [items]="items" />`,
})
class HostComponent {
  items: ListItem[] = [
    { label: 'Tiled', icon: 'folder', iconAccent: 2 },
    { label: 'Bare', icon: 'folder' },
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

  it('marks a tiled row so its divider starts at the text', () => {
    const rows = root.querySelectorAll<HTMLElement>('.lc-list__item');
    expect(rows[0].classList).toContain('lc-list__item--tiled');
    expect(rows[1].classList).not.toContain('lc-list__item--tiled');
  });
});
