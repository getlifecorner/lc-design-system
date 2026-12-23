import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { SummaryBandComponent } from './summary-band.component';

@Component({
  standalone: true,
  imports: [SummaryBandComponent],
  template: `
    <lc-summary-band value="Good morning">
      <button slot="action">Open board</button>
      <p class="hint">Two tasks are due today.</p>
    </lc-summary-band>
  `,
})
class SlotsHostComponent {}

describe('SummaryBandComponent', () => {
  const render = (inputs: Record<string, unknown>): HTMLElement => {
    const fixture = TestBed.createComponent(SummaryBandComponent);
    fixture.componentRef.setInput('value', 'Good morning');
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('shows only the value by default: no label, bar, note, figures or heading', () => {
    const el = render({});
    expect(el.classList).toContain('lc-summary-band');
    expect(el.textContent?.trim()).toBe('Good morning');
    expect(el.querySelector('[role], dl, lc-progress-bar, .lc-summary-band__note, .lc-summary-band__label')).toBeNull();
    // Empty slots leave no gap: `:empty` hides them.
    expect(el.querySelector('.lc-summary-band__action:empty')).not.toBeNull();
    expect(el.querySelector('.lc-summary-band__side:empty')).not.toBeNull();
  });

  it('reads label and value as one heading with a space between them', () => {
    const heading = render({ label: 'Left in November', value: '€1,236', headingLevel: 2 }).querySelector('[role=heading]');
    expect(heading?.getAttribute('aria-level')).toBe('2');
    expect(heading?.textContent?.replace(/\s+/g, ' ').trim()).toBe('Left in November €1,236');
  });

  it('can be the title of the page', () => {
    const heading = render({ value: 'Good morning, Marlene', headingLevel: 1 }).querySelector('[role=heading]');
    expect(heading?.getAttribute('aria-level')).toBe('1');
  });

  it('hides the bar from assistive technology unless it has a name', () => {
    const hidden = render({ progress: 64 }).querySelector('.lc-summary-band__progress');
    expect(hidden?.getAttribute('aria-hidden')).toBe('true');
    const named = render({ progress: 0, progressLabel: 'Budget spent' }).querySelector('.lc-summary-band__progress');
    expect(named?.hasAttribute('aria-hidden')).toBe(false);
    const bar = named?.querySelector('[role=progressbar]');
    expect([bar?.getAttribute('aria-label'), bar?.getAttribute('aria-valuenow')]).toEqual(['Budget spent', '0']);
  });

  it('lists the figures as term and description', () => {
    const list = render({ figures: [{ label: 'Open', value: '12' }, { label: 'Due', value: '3' }] }).querySelector('dl');
    expect(list?.getAttribute('data-count')).toBe('2');
    expect(Array.from(list?.querySelectorAll('dt') ?? []).map((n) => n.textContent)).toEqual(['Open', 'Due']);
    expect(Array.from(list?.querySelectorAll('dd') ?? []).map((n) => n.textContent)).toEqual(['12', '3']);
  });

  it('puts the action beside the value and everything else below the figures', () => {
    const fixture = TestBed.createComponent(SlotsHostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.lc-summary-band__action button')).not.toBeNull();
    expect(el.querySelector('.lc-summary-band__side .hint')).not.toBeNull();
  });

  describe('styles', () => {
    const css = compile(resolve(__dirname, 'summary-band.component.scss')).css;

    it('follows its own width and is one column until 640 px', () => {
      expect(css).toMatch(/:host \{[^}]*container: lc-summary-band\s*\/\s*inline-size;/);
      const wide = css.slice(css.indexOf('@container'));
      expect(wide).toMatch(/^@container lc-summary-band \(min-width: 640px\)/);
      expect(css.slice(0, css.indexOf('@container'))).not.toMatch(/__box--split \{/);
    });

    it('reads its ground from the roles and keeps an edge in forced colours', () => {
      expect(css).toMatch(/var\(--lc-band-1\), var\(--lc-band-2\)/);
      expect(css).toMatch(/__box \{[^}]*border: 1px solid transparent;/);
      expect(css).not.toMatch(/#(?!000)[0-9a-f]{3,8}\b/i);
    });
  });
});
