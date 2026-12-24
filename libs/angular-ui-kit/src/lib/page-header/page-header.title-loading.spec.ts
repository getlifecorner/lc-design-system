import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PageHeaderComponent } from './page-header.component';

/**
 * 4.0 (`titleLoading`): while the title is not known, a placeholder stands in the title
 * row, no heading is rendered, and the header is `aria-busy`; the title replaces it.
 */
describe('lc-page-header titleLoading (4.0)', () => {
  let fixture: ComponentFixture<PageHeaderComponent>;

  function render(inputs: Record<string, unknown>): HTMLElement {
    TestBed.configureTestingModule({ imports: [PageHeaderComponent] });
    fixture = TestBed.createComponent(PageHeaderComponent);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  afterEach(() => {
    fixture?.destroy();
    TestBed.resetTestingModule();
  });

  it('renders the placeholder and no heading while loading', () => {
    const el = render({ titleLoading: true });
    expect(el.querySelector('.lc-page-header__title-placeholder')).not.toBeNull();
    expect(el.querySelector('h1, h2, h3')).toBeNull();
    expect(el.querySelector('.lc-page-header__title-placeholder')?.getAttribute('aria-hidden')).toBe('true');
    expect(el.getAttribute('aria-busy')).toBe('true');
  });

  it('the placeholder keeps the title size class, so it takes the title height', () => {
    const el = render({ titleLoading: true, size: 'display' });
    expect(el.querySelector('.lc-page-header__title-placeholder')?.classList).toContain('lc-display');
  });

  it('a title replaces the placeholder and is announced once, as the heading', () => {
    const el = render({ titleLoading: true, title: 'Reports' });
    expect(el.querySelector('.lc-page-header__title-placeholder')).toBeNull();
    expect(el.querySelectorAll('h1').length).toBe(1);
    expect(el.getAttribute('aria-busy')).toBeNull();
  });

  it('by default nothing is rendered in the title row, as before', () => {
    const el = render({});
    expect(el.querySelector('.lc-page-header__title-placeholder')).toBeNull();
    expect(el.getAttribute('aria-busy')).toBeNull();
  });
});
