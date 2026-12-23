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
    render({ cardTitle: 'Lieferscheine hochladen', message: 'Zwei fehlen noch.', primaryLabel: 'Hochladen', secondaryLabel: 'Später', variant: 'soft' });
  });

  it('adds one class, only with the soft variant, and leaves the markup alone', () => {
    const before = (fixture.nativeElement as HTMLElement).innerHTML;
    expect(before).not.toContain('--row');

    render({ layout: 'row' });
    expect(card().classList).toContain('lc-next-step-card--row');
    expect((fixture.nativeElement as HTMLElement).innerHTML.replace(' lc-next-step-card--row', '')).toBe(before);

    render({ variant: 'default' });
    expect(card().classList).not.toContain('lc-next-step-card--row');
  });

  it('CSS: one row from 44rem of card width, a 5rem minimum height, a 2.5rem icon, the large title step, actions at the end', () => {
    expect(start).toBeGreaterThan(-1);
    const flat = block.replace(/\s+/g, ' ');
    const card2 = '.lc-next-step-card--soft.lc-next-step-card--row';
    expect(flat).toContain(`${card2} { box-sizing: border-box; flex-wrap: nowrap; align-items: center; gap: 1rem; min-block-size: 5rem; padding: 1rem 1.5rem; }`);
    expect(flat).toContain(`${card2} .lc-next-step-card__icon { width: 2.5rem; height: 2.5rem; }`);
    expect(flat).toContain(`${card2} .lc-next-step-card__body { flex: 1 1 0; min-width: 0; gap: 0; }`);
    expect(flat).toContain(`${card2} .lc-next-step-card__title { font-size: var(--lc-font-size-lg); line-height: 1.25; }`);
    expect(flat).toMatch(/__actions \{ flex: none; flex-flow: row wrap; align-items: center; justify-content: flex-end; max-inline-size: 60%; margin: 0; \}/);
  });

  it('CSS: every rule of the row stands in that container query and comes after the wide soft card', () => {
    const outside = css.slice(0, start) + css.slice(start + block.length);
    expect(outside).not.toContain('--row');
    expect(css.lastIndexOf('@container lc-next-step-card', start - 1)).toBeLessThan(start);
  });
});
