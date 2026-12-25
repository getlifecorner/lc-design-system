import { TestBed } from '@angular/core/testing';
import { PaginationComponent } from './pagination.component';

/** 4.0: the phone line "Page 3 of 12" (`pageOfLabel`) and the count are computed from the current page. */
describe('PaginationComponent pageOfLabel (4.0)', () => {
  function create(inputs: Record<string, unknown>) {
    TestBed.configureTestingModule({ imports: [PaginationComponent] });
    const fixture = TestBed.createComponent(PaginationComponent);
    for (const [name, value] of Object.entries({ totalItems: 120, pageSize: 10, ...inputs })) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    return fixture;
  }

  it('writes the current page of the total', () => {
    const fixture = create({ currentPage: 3 });
    expect(fixture.componentInstance.pageOfLine()).toBe('Page 3 of 12');
    expect(fixture.nativeElement.querySelector('.lc-pagination__compact').textContent.trim()).toBe('Page 3 of 12');
  });

  it('takes the localized text', () => {
    const fixture = create({ currentPage: 2, pageOfLabel: 'Seite {page} von {total}' });
    expect(fixture.componentInstance.pageOfLine()).toBe('Seite 2 von 12');
  });

  it('the count follows the pages in the DOM (read after them) and is drawn first by CSS', () => {
    const fixture = create({ currentPage: 1, showInfo: true });
    const bar = fixture.nativeElement.querySelector('.lc-pagination__bar');
    expect(bar.firstElementChild.classList).toContain('lc-pagination');
    expect(bar.lastElementChild.classList).toContain('lc-pagination__info');
  });
});
