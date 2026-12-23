import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { MenuComponent } from './menu.component';

@Component({
  imports: [MenuComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<lc-menu [items]="[{ id: 'a', label: 'Projects' }]" [fullWidth]="full()"><button trigger type="button">Area</button></lc-menu>`,
})
class HostComponent {
  readonly full = signal(false);
}

/** Since 4.0: `fullWidth`, the trigger of a picker in a sidebar or a form column. */
describe('lc-menu fullWidth (4.0)', () => {
  it('is off by default and switches the host class', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const menu = fixture.nativeElement.querySelector('lc-menu') as HTMLElement;
    expect(menu.classList).not.toContain('lc-menu-host--full');
    fixture.componentInstance.full.set(true);
    fixture.detectChanges();
    expect(menu.classList).toContain('lc-menu-host--full');
  });

  it('gives the host and the trigger the whole width', () => {
    const css = compile(resolve(__dirname, 'menu.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] }).css;
    expect(css).toMatch(/:host\(\.lc-menu-host--full\)[^{]*\{[^}]*(width|inline-size): 100%;/);
  });
});
