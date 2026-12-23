import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { AccordionComponent } from './accordion.component';
import { AccordionHeaderDirective } from './accordion-header.directive';
import { LABEL_IN_NAME as RULE, audit, computedName, installFakeCanvas, outcome, outcomeFor, violations } from '../../testing/axe-jsdom';

/**
 * The summary under axe-core 4.14. A plain title is named `ariaLabel` (or the
 * title), then the title unless contained; a rich header with a label is named
 * by its hidden label and the template's text through `aria-labelledby`; a rich
 * header without one by its content.
 */
@Component({
  standalone: true,
  imports: [AccordionComponent, AccordionHeaderDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-accordion class="plain" [title]="title()" [ariaLabel]="label()">Body</lc-accordion>
    <lc-accordion class="rich" [ariaLabel]="label()">
      <ng-template lcAccordionHeader>
        <span>{{ first() }}</span>&ngsp;
        <span class="status">{{ status() }}</span>&ngsp;
        <span style="margin-left: auto;">12:04</span>
      </ng-template>
      Body
    </lc-accordion>
  `,
})
class HostComponent {
  readonly title = signal('Versand');
  readonly label = signal('');
  readonly first = signal('Item One');
  readonly status = signal('Complete');
}

describe('AccordionComponent — axe-core 4.14', () => {
  let fixture: ComponentFixture<HostComponent>;
  let restoreCanvas: () => void;

  beforeAll(() => {
    restoreCanvas = installFakeCanvas();
  });

  afterAll(() => {
    restoreCanvas();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
  });

  async function render(values: Partial<Record<'title' | 'label' | 'first' | 'status', string>>): Promise<HTMLElement> {
    fixture = TestBed.createComponent(HostComponent);
    const host = fixture.componentInstance;
    for (const [key, value] of Object.entries(values)) host[key as keyof typeof values].set(value);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const summary = (root: HTMLElement, which: 'plain' | 'rich') =>
    root.querySelector<HTMLElement>(`lc-accordion.${which} .lc-accordion__header`) as HTMLElement;

  /** Inputs, the plain and the rich header's computed names. */
  const rows: readonly { case: string; values: Partial<Record<'title' | 'label' | 'first' | 'status', string>>; plain: string; rich: string }[] = [
    { case: 'EN, no label', values: { title: 'Shipping' }, plain: 'Shipping', rich: 'Item One Complete 12:04' },
    { case: 'EN, label', values: { title: 'Shipping', label: 'Pipeline run' }, plain: 'Pipeline run, Shipping', rich: 'Pipeline run, Item One Complete 12:04' },
    {
      case: 'DE, label',
      values: { title: 'Versand', label: 'Pipeline-Lauf', first: 'Schritt Eins', status: 'Fertig' },
      plain: 'Pipeline-Lauf, Versand',
      rich: 'Pipeline-Lauf, Schritt Eins Fertig 12:04',
    },
    // The label already holds the plain title: unchanged.
    { case: 'DE, label holds the title', values: { title: 'Versand', label: 'Versand und Rückgabe' }, plain: 'Versand und Rückgabe', rich: 'Versand und Rückgabe, Item One Complete 12:04' },
  ];

  describe.each(rows)('$case', (row) => {
    it(`names the plain header "${row.plain}" and the rich one "${row.rich}", both pass`, async () => {
      const root = await render(row.values);
      expect(computedName(root, summary(root, 'plain'))).toBe(row.plain);
      expect(computedName(root, summary(root, 'rich'))).toBe(row.rich);
      // The label starts both names.
      if (row.values.label) {
        expect(summary(root, 'plain').getAttribute('aria-label')?.startsWith(row.values.label)).toBe(true);
        expect(computedName(root, summary(root, 'rich')).startsWith(`${row.values.label}, `)).toBe(true);
      }
      const results = await audit(root);
      expect(violations(results)).toEqual([]);
      expect(outcomeFor(results, RULE, summary(root, 'plain'))).not.toBe('violation');
      expect(outcomeFor(results, RULE, summary(root, 'rich'))).not.toBe('violation');
    });
  });

  it('wires a labelled rich header through aria-labelledby', async () => {
    const root = await render({ label: 'Pipeline run' });
    const rich = summary(root, 'rich');
    expect(rich.hasAttribute('aria-label')).toBe(false);
    const ids = rich.getAttribute('aria-labelledby')?.split(' ') ?? [];
    expect(ids).toEqual([`${rich.id}-label`, `${rich.id}-content`]);
    const label = root.querySelector(`#${ids[0]}`) as HTMLElement;
    expect(label.hidden).toBe(true);
    expect(label.textContent).toBe('Pipeline run,');
    expect(root.querySelector(`#${ids[1]}`)?.classList).toContain('lc-accordion__header-content');
  });

  it('leaves a rich header without a label to its own text: no aria-label, no labelledby', async () => {
    const root = await render({});
    const rich = summary(root, 'rich');
    expect(rich.hasAttribute('aria-label')).toBe(false);
    expect(rich.hasAttribute('aria-labelledby')).toBe(false);
    expect(rich.querySelector('[hidden]')).toBeNull();
    expect(rich.querySelector('.lc-accordion__header-content')?.hasAttribute('id')).toBe(false);
  });

  it('follows the label and the template text in the same change detection pass', async () => {
    const root = await render({ label: 'Pipeline run' });
    fixture.componentInstance.label.set('Build');
    fixture.componentInstance.status.set('Failed');
    fixture.detectChanges();
    expect(computedName(root, summary(root, 'rich'))).toBe('Build, Item One Failed 12:04');
    expect(summary(root, 'plain').getAttribute('aria-label')).toBe('Build, Versand');
  });

  it('fails label-content-name-mismatch when the label replaces the visible text (negative control)', async () => {
    const root = await render({ label: 'Item one details' });
    const rich = summary(root, 'rich');
    rich.removeAttribute('aria-labelledby');
    rich.setAttribute('aria-label', 'Item one details');
    const results = await audit(root);
    expect(outcome(results, RULE)).toBe('violation');
    expect(results.violations.map((v) => v.id)).toEqual([RULE]);
    expect(outcomeFor(results, RULE, rich)).toBe('violation');
  });
});

/** `variant="plain"` at every size, collapsed and expanded, in German. */
@Component({
  standalone: true,
  imports: [AccordionComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div lang="de">
      <lc-accordion class="sm" variant="plain" size="sm" title="Quelle ansehen" [expanded]="true">Quelle: Sparkasse KölnBonn (FinTS)</lc-accordion>
      <lc-accordion class="md" variant="plain" title="Herkunft und Abrufzeitpunkt der Buchung">Die Bank hat diese Buchung geliefert.</lc-accordion>
      <lc-accordion class="lg" variant="plain" size="lg" chevronPosition="leading" title="Abruf" ariaLabel="Abrufprotokoll">Protokoll</lc-accordion>
    </div>
  `,
})
class PlainHostComponent {}

describe('AccordionComponent variant="plain" — axe-core 4.14', () => {
  let restoreCanvas: () => void;

  beforeAll(() => {
    restoreCanvas = installFakeCanvas();
  });

  afterAll(() => {
    restoreCanvas();
  });

  it('has no violations, and the label starts the name of every plain header', async () => {
    await TestBed.configureTestingModule({ imports: [PlainHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(PlainHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const header = (which: string) => root.querySelector(`lc-accordion.${which} .lc-accordion__header`) as HTMLElement;
    expect(root.querySelectorAll('.lc-accordion--plain')).toHaveLength(3);
    expect(computedName(root, header('sm'))).toBe('Quelle ansehen');
    expect(computedName(root, header('md'))).toBe('Herkunft und Abrufzeitpunkt der Buchung');
    expect(computedName(root, header('lg'))).toBe('Abrufprotokoll, Abruf');
    const results = await audit(root);
    expect(violations(results)).toEqual([]);
    for (const which of ['sm', 'md', 'lg']) expect(outcomeFor(results, RULE, header(which))).not.toBe('violation');
  });
});
