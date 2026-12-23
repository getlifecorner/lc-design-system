import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { IconTileComponent } from './icon-tile.component';

describe('IconTileComponent', () => {
  const render = (inputs: Record<string, unknown> = {}): HTMLElement => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(withXhr()), provideHttpClientTesting()] });
    const fixture = TestBed.createComponent(IconTileComponent);
    fixture.componentRef.setInput('name', 'folder');
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('is neutral, 38 px and hidden from assistive technology by default', () => {
    const el = render();
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.getAttribute('data-accent')).toBe('0');
    expect(el.classList).not.toContain('lc-icon-tile--sm');
    expect(el.querySelector('lc-icon')).not.toBeNull();
  });

  it('takes an area colour and the small size', () => {
    const el = render({ accent: 4, size: 'sm' });
    expect(el.getAttribute('data-accent')).toBe('4');
    expect(el.classList).toContain('lc-icon-tile--sm');
  });

  it('has one rule per area colour, from the roles only', () => {
    const css = compile(resolve(__dirname, 'icon-tile.component.scss')).css;
    for (let n = 1; n <= 6; n++) expect(css).toMatch(new RegExp(`:host\\(\\[data-accent="?${n}"?\\]\\) \\{\\s*background-color: var\\(--lc-area-${n}\\);`));
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});
