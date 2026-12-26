import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { join } from 'path';
import { compile } from 'sass';
import { NextStepCardComponent } from './next-step-card.component';

/** (3.65), AC-31…33: `layout="row"`. */
describe('lc-next-step-card layout="row" (3.65)', () => {
  let fixture: ComponentFixture<NextStepCardComponent>;
  const card = () => (fixture.nativeElement as HTMLElement).querySelector('.lc-next-step-card') as HTMLElement;
  const render = (inputs: Record<string, unknown>) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  const css = compile(join(__dirname, 'next-step-card.component.scss')).css;
  const start = css.indexOf('@container lc-next-step-card (width >= 44rem)');
  const block = css.slice(start, css.indexOf('\n}', start));

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [NextStepCardComponent] });
    fixture = TestBed.createComponent(NextStepCardComponent);
    render({ title: 'Lieferscheine hochladen', message: 'Zwei fehlen noch.', primaryLabel: 'Hochladen', secondaryLabel: 'Später', variant: 'soft' });
  });

  it('adds one class, with both variants (4.0; only soft before), and leaves the markup alone', () => {
    const before = (fixture.nativeElement as HTMLElement).innerHTML;
    expect(before).not.toContain('--row');

    render({ layout: 'row' });
    expect(card().classList).toContain('lc-next-step-card--row');
    expect((fixture.nativeElement as HTMLElement).innerHTML.replace(' lc-next-step-card--row', '')).toBe(before);

    render({ variant: 'default' });
    expect(card().classList).toContain('lc-next-step-card--row');
  });

  it('CSS (4.0): one row from 44rem of card width, a 5rem minimum height, the icon tile and the actions at the end', () => {
    expect(start).toBeGreaterThan(-1);
    const flat = block.replace(/\s+/g, ' ');
    // Since 4.1 the hook for the smallest height stands in front of the 5rem.
    expect(flat).toContain('.lc-next-step-card--row { flex-wrap: nowrap; align-items: center; min-block-size: var(--lc-next-step-card-min-height, 5rem); }');
  });

  it('CSS: every rule of the row stands in that container query and comes after the wide soft card', () => {
    const outside = css.slice(0, start) + css.slice(start + block.length);
    expect(outside).not.toContain('--row');
    expect(css.lastIndexOf('@container lc-next-step-card', start - 1)).toBeLessThan(start);
  });
});
