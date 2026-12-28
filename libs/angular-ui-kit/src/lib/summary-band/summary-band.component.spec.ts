import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { computeAccessibleName } from 'dom-accessibility-api';
import { resolve } from 'path';
import { compile } from 'sass';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { formatMoney } from '@lifecorner/angular-ui-kit/money';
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

@Component({
  standalone: true,
  imports: [SummaryBandComponent],
  template: `
    <lc-summary-band label="Left in November" value="€1,236" [headingLevel]="2" [progress]="64" note="64% of the budget is spent">
      @if (shown()) {
        <span slot="status">On track</span>
      }
    </lc-summary-band>
  `,
})
class StatusHostComponent {
  readonly shown = signal(true);
}

/** The markup without comments and Angular's own attributes. */
const markup = (el: Element | null): string =>
  (el?.innerHTML ?? '').replace(/<!--[\s\S]*?-->/g, '').replace(/ (?:_ng\w+-[\w-]+|ng-reflect-[\w-]+)="[^"]*"/g, '');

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
    const heading = render({ label: 'Left in November', value: '€1,236', headingLevel: 2 }).querySelector('.lc-summary-band__heading');
    expect(heading?.tagName).toBe('H2');
    expect(heading?.textContent?.replace(/\s+/g, ' ').trim()).toBe('Left in November €1,236');
  });

  describe('the value in words (4.1)', () => {
    const { text, spoken } = formatMoney(123600, 'EUR', { locale: 'en-US', precision: 'whole' }) ?? { text: '', spoken: '' };

    it('is read instead of the shown value, which stays in the heading', () => {
      const heading = render({ label: 'Left in November', value: text, valueAriaLabel: spoken, headingLevel: 2 }).querySelector('h2') as HTMLElement;
      expect(computeAccessibleName(heading)).toBe('Left in November 1,236 euros');
      expect(heading.querySelector('.lc-summary-band__value')?.textContent).toBe('€1,236');
      expect(heading.querySelector('.lc-summary-band__value')?.getAttribute('aria-hidden')).toBe('true');
    });

    it('is out of the layout and never selected with the amount', () => {
      expect(valuesOf('summary-band/summary-band.component.scss', '.lc-summary-band__spoken')).toMatchObject({ position: 'absolute', width: '1px', height: '1px', 'user-select': 'none' });
    });

    // Since 4.2 the value is isolated (`<bdi>`), so an amount keeps its order in a page from right to left.
    it('without it the markup is the one of 4.0, but for the empty box of the status and the isolated value', () => {
      const el = render({ label: 'Left in November', value: '€1,236', valueSize: 'lg', note: '64% of the budget is spent', headingLevel: 2 });
      expect(markup(el.querySelector('.lc-summary-band__text'))).toBe(
        '<h2 class="lc-summary-band__heading"><span class="lc-summary-band__label">Left in November</span> ' +
          '<span class="lc-summary-band__value lc-summary-band__value--lg"><bdi>€1,236</bdi></span></h2>' +
          '<div class="lc-summary-band__status lc-summary-band__status--lg"></div>' +
          '<p class="lc-summary-band__note">64% of the budget is spent</p>',
      );
    });
  });

  describe('the status beside the value (4.1)', () => {
    const statusOf = (el: HTMLElement): Element | null => el.querySelector('.lc-summary-band__text > .lc-summary-band__status');

    it('stands between the heading and the bar and is not part of the heading', () => {
      const fixture = TestBed.createComponent(StatusHostComponent);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      expect(statusOf(el)?.textContent).toBe('On track');
      expect(statusOf(el)?.previousElementSibling?.tagName).toBe('H2');
      expect(statusOf(el)?.nextElementSibling?.className).toBe('lc-summary-band__progress');
      expect(computeAccessibleName(el.querySelector('h2') as HTMLElement)).toBe('Left in November €1,236');
    });

    it('leaves an empty box when it goes away, and an empty box takes no room', () => {
      const fixture = TestBed.createComponent(StatusHostComponent);
      fixture.componentInstance.shown.set(false);
      fixture.detectChanges();
      expect(statusOf(fixture.nativeElement)?.matches(':empty')).toBe(true);
      expect(valuesOf('summary-band/summary-band.component.scss', '.lc-summary-band__status:empty')).toEqual({ display: 'none' });
    });

    it('changes the arrangement of the texts only when there is one', () => {
      const flex = rulesOf('summary-band/summary-band.component.scss').filter((rule) => /__text/.test(rule.selectors.join()) && rule.body['display']);
      expect(flex.map((rule) => rule.selectors)).toEqual([['.lc-summary-band__text:has(> .lc-summary-band__status:not(:empty))']]);
      expect(flex[0].body).toMatchObject({ 'flex-wrap': 'wrap', 'align-items': 'last baseline', 'column-gap': '12px' });
    });

    it('is as tall as the figures of the value at every size, so it is centred on them', () => {
      const file = 'summary-band/summary-band.component.scss';
      const sizes = (selector: string, name: string): string[] => ['' as const, /min-width: 640px/].map((at) => valuesOf(file, selector, at)[name]);
      expect(sizes('.lc-summary-band__status', '--_value')).toEqual(sizes('.lc-summary-band__value', 'font-size'));
      expect(sizes('.lc-summary-band__status--lg', '--_value')).toEqual(sizes('.lc-summary-band__value--lg', 'font-size'));
      expect(valuesOf(file, '.lc-summary-band__status::after')['block-size']).toBe('calc(0.7 * var(--_value))');
    });
  });

  it('can be the title of the page', () => {
    const heading = render({ value: 'Good morning, Marlene', headingLevel: 1 }).querySelector('.lc-summary-band__heading');
    expect(heading?.tagName).toBe('H1');
  });

  it('hides the bar from assistive technology unless it has a name', () => {
    const hidden = render({ progress: 64 }).querySelector('.lc-summary-band__progress');
    expect(hidden?.getAttribute('aria-hidden')).toBe('true');
    const named = render({ progress: 0, progressAriaLabel: 'Budget spent' }).querySelector('.lc-summary-band__progress');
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

  describe('the figures in words (4.2)', () => {
    const spent = formatMoney(2184000, 'EUR', { locale: 'en-US', precision: 'whole' }) ?? { text: '', spoken: '' };
    const values = (figures: unknown[]): string[] => Array.from(render({ figures }).querySelectorAll('dd')).map((dd) => markup(dd));

    it('are read instead of the shown value, which stays on the page', () => {
      const [dd] = Array.from(render({ figures: [{ label: 'Spent', value: spent.text, valueAriaLabel: spent.spoken }] }).querySelectorAll('dd'));
      expect(dd.querySelector('bdi[aria-hidden="true"]')?.textContent).toBe('€21,840');
      expect(dd.querySelector('.lc-summary-band__spoken')?.textContent).toBe('21,840 euros');
      expect(dd.children).toHaveLength(2);
    });

    it('hide nothing without the text, or with an empty one', () => {
      expect(values([{ label: 'Open', value: '12' }, { label: 'Due', value: '3', valueAriaLabel: '' }])).toEqual(['<bdi>12</bdi>', '<bdi>3</bdi>']);
    });
  });

  it('isolates the value, so an amount keeps its order in a page from right to left', () => {
    const el = render({ value: '12.360 €', figures: [{ label: 'الميزانية', value: '34.200 €' }] });
    expect(Array.from(el.querySelectorAll('bdi')).map((bdi) => bdi.textContent)).toEqual(['12.360 €', '34.200 €']);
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

    // At 200 % text on a phone a name ran out of its tile and an amount broke inside the number.
    it('has two columns of figures, and one where a name of 6.5rem no longer fits', () => {
      expect(valuesOf('summary-band/summary-band.component.scss', '.lc-summary-band__figures')['grid-template-columns']).toBe(
        'repeat(auto-fit, minmax(max(min(100%, 6.5rem), 50% - 6px), 1fr))',
      );
    });

    // At 200 % text on a phone nine characters broke: "123.456" over "€".
    it('bounds the large number by the room of the band with enlarged text, and only there', () => {
      const file = 'summary-band/summary-band.component.scss';
      const fit = 'min(var(--lc-summary-band-value-font-size, 2.25rem), max(36px, (100cqi - 2.4 * var(--lc-card-padding)) / 5))';
      const enlarged = /style\(--_lc-text-enlarged: 1px\).*max-width: 639\.98px/;
      expect(valuesOf(file, '.lc-summary-band__value--lg', enlarged)['font-size']).toBe(fit);
      expect(valuesOf(file, '.lc-summary-band__status--lg', enlarged)['--_value']).toBe(fit);
      expect(valuesOf(file, '.lc-summary-band__value--lg')['font-size']).not.toContain('cqi');
    });

    it('reads its ground from the roles and keeps an edge in forced colours', () => {
      expect(css).toMatch(/var\(--lc-band-1\), var\(--lc-band-2\)/);
      expect(css).toMatch(/__box \{[^}]*border: 1px solid transparent;/);
      expect(css).not.toMatch(/#(?!000)[0-9a-f]{3,8}\b/i);
    });
  });
});
