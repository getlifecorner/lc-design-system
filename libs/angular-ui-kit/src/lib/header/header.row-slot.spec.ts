import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { resolve } from 'path';
import { compile } from 'sass';
import { HeaderComponent } from './header.component';

@Component({
  imports: [HeaderComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-header>
      <button slot="end" type="button" class="end">New</button>
      <nav slot="row" class="row" aria-label="Open pages"><a href="#a">A</a></nav>
    </lc-header>
  `,
})
class HostComponent {}

/** Since 4.0: `[slot='row']`, and a header without a brand of its own. */
describe('lc-header second row (4.0)', () => {
  const css = compile(resolve(__dirname, 'header.component.scss')).css;

  it('renders the row last, so the focus order follows the rows', () => {
    TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideRouter([]), provideHttpClient(withXhr())] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const header = fixture.nativeElement.querySelector('.lc-header') as HTMLElement;
    const row = header.querySelector('.row') as HTMLElement;
    expect(row.parentElement).toBe(header);
    expect(header.lastElementChild).toBe(row);
    expect(header.querySelector('.end')?.compareDocumentPosition(row)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('gives it the full width under the first row', () => {
    expect(css).toMatch(/\.lc-header > \[slot=["']?row["']?\] \{\s*flex: 1 0 100%;\s*min-width: 0;/);
  });

  it('gives the room of an empty brand to the middle slot', () => {
    expect(css).toMatch(/\.lc-header__brand:not\(:has\(\*\)\) \{\s*display: none;/);
    expect(css).toMatch(/\.lc-header > lc-tabs\[slot=["']?middle["']?\] \{\s*flex: 1 1 0;/);
  });
});
