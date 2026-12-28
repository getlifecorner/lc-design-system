import { resolve } from 'path';
import { compile } from 'sass';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { By } from '@angular/platform-browser';
import { StepperComponent, StepperStep } from './stepper.component';
import { rulesOf, valuesOf } from '../../testing/css-rules';

@Component({
  standalone: true,
  imports: [StepperComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-stepper
      [steps]="steps()"
      [(activeStep)]="activeStep"
      [linear]="linear()"
      [optionalLabel]="optionalLabel()"
      (activeStepChange)="changes.push($event)"
    >
      <p>Body</p>
    </lc-stepper>
  `,
})
class TestHostComponent {
  readonly steps = signal<StepperStep[]>([
    { label: 'Step 1', description: 'First step' },
    { label: 'Step 2', description: 'Second step' },
    { label: 'Step 3', description: 'Third step', optional: true },
    { label: 'Step 4' },
  ]);
  readonly activeStep = signal(1);
  readonly linear = signal(true);
  readonly optionalLabel = signal('Optional');
  readonly changes: number[] = [];
}

describe('StepperComponent', () => {
  let component: StepperComponent;
  let fixture: ComponentFixture<StepperComponent>;

  const mockSteps: StepperStep[] = [
    { label: 'Step 1', description: 'First step' },
    { label: 'Step 2', description: 'Second step' },
    { label: 'Step 3', description: 'Third step', optional: true },
    { label: 'Step 4' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StepperComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StepperComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('steps', mockSteps);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // `$&`, `$$`, `` $` `` and `$'` mean something in the text a `replace` puts in (4.2).
  it('writes a label with a dollar sign as it is in the name of the step', () => {
    const label = "Offer $& $$ $` $' 2026";
    fixture.componentRef.setInput('steps', [{ label }, { label: 'Send' }]);
    fixture.componentRef.setInput('stepAriaLabel', 'Step {n} of {m}: {label}');
    fixture.detectChanges();
    expect(component.getStepAriaLabel(0)).toBe(`Step 1 of 2: ${label}`);
    fixture.componentRef.setInput('stepAriaLabel', '{label} ({n}/{m})');
    expect(component.getStepAriaLabel(0)).toBe(`${label} (1/2), ${label}`);
  });

  it('should have 4 total steps', () => {
    expect(component.totalSteps()).toBe(4);
  });

  it('should start at step 0', () => {
    expect(component.activeStep()).toBe(0);
  });

  it('should report first step correctly', () => {
    expect(component.isFirstStep()).toBe(true);
    expect(component.isLastStep()).toBe(false);
  });

  it('should navigate to next step', () => {
    component.next();
    expect(component.activeStep()).toBe(1);
    expect(component.isFirstStep()).toBe(false);
  });

  it('should navigate to previous step', () => {
    component.next();
    component.next();
    component.previous();
    expect(component.activeStep()).toBe(1);
  });

  it('should not go below step 0', () => {
    component.previous();
    expect(component.activeStep()).toBe(0);
  });

  it('should not exceed last step', () => {
    component.next();
    component.next();
    component.next();
    component.next(); // try to go past
    expect(component.activeStep()).toBe(3);
    expect(component.isLastStep()).toBe(true);
  });

  it('should return correct step state', () => {
    component.next();
    expect(component.getStepState(0)).toBe('complete');
    expect(component.getStepState(1)).toBe('current');
    expect(component.getStepState(2)).toBe('pending');
  });

  it('should allow going back in linear mode', () => {
    component.next();
    component.next();
    component.goToStep(0);
    expect(component.activeStep()).toBe(0);
  });

  it('should not allow jumping ahead in linear mode', () => {
    component.goToStep(3);
    expect(component.activeStep()).toBe(0);
  });

  it('should allow jumping ahead in non-linear mode', () => {
    fixture.componentRef.setInput('linear', false);
    fixture.detectChanges();
    component.goToStep(3);
    expect(component.activeStep()).toBe(3);
  });

  describe('Markup & accessibility', () => {
    const stepButtons = () =>
      fixture.debugElement.queryAll(By.css('ol.lc-stepper__header > li > button'));

    it('should render the steps as buttons inside an ordered list', () => {
      const items = fixture.debugElement.queryAll(By.css('ol.lc-stepper__header > li'));
      expect(items.length).toBe(4);
      const buttons = stepButtons();
      expect(buttons.length).toBe(4);
      buttons.forEach((b) => expect(b.nativeElement.getAttribute('type')).toBe('button'));
      // no click-only <div> steps left
      expect(fixture.debugElement.queryAll(By.css('div.lc-stepper__step')).length).toBe(0);
    });

    it('should keep the visual state classes on the step buttons', () => {
      component.next();
      fixture.detectChanges();
      const buttons = stepButtons();
      expect(buttons[0]?.nativeElement.classList).toContain('lc-stepper__step--complete');
      expect(buttons[0]?.nativeElement.classList).toContain('lc-stepper__step--clickable');
      expect(buttons[1]?.nativeElement.classList).toContain('lc-stepper__step--current');
      expect(buttons[2]?.nativeElement.classList).toContain('lc-stepper__step--pending');
    });

    it('should mark the active step with aria-current="step"', () => {
      component.next();
      fixture.detectChanges();
      const buttons = stepButtons();
      expect(buttons[1]?.nativeElement.getAttribute('aria-current')).toBe('step');
      expect(buttons[0]?.nativeElement.hasAttribute('aria-current')).toBe(false);
      expect(buttons[2]?.nativeElement.hasAttribute('aria-current')).toBe(false);
    });

    it('should disable pending steps in linear mode and enable them otherwise', () => {
      component.next();
      fixture.detectChanges();
      let buttons = stepButtons();
      expect(buttons[0]?.nativeElement.disabled).toBe(false); // complete
      expect(buttons[1]?.nativeElement.disabled).toBe(false); // current
      expect(buttons[2]?.nativeElement.disabled).toBe(true); // pending
      expect(buttons[3]?.nativeElement.disabled).toBe(true);

      fixture.componentRef.setInput('linear', false);
      fixture.detectChanges();
      buttons = stepButtons();
      buttons.forEach((b) => expect(b.nativeElement.disabled).toBe(false));
    });

    // 3.11.5 (AS-33, WCAG 2.5.3): the visible description is part of the name.
    it('should give every step an accessible name with its position', () => {
      const buttons = stepButtons();
      expect(buttons[0]?.nativeElement.getAttribute('aria-label')).toBe('Step 1 of 4: Step 1, First step');
      expect(buttons[2]?.nativeElement.getAttribute('aria-label')).toBe(
        'Step 3 of 4: Step 3, Third step, Optional',
      );
      expect(buttons[3]?.nativeElement.getAttribute('aria-label')).toBe('Step 4 of 4: Step 4');
    });

    // 3.11.5 (AS-33): the description is in the name, so it is no longer also
    // the description (it would be read twice); the element keeps its id.
    it('should put the description into the name, without aria-describedby', () => {
      const buttons = stepButtons();
      for (const button of buttons) expect(button.nativeElement.hasAttribute('aria-describedby')).toBe(false);
      const desc = buttons[0]?.nativeElement.querySelector('.lc-stepper__description');
      expect(desc?.id).toBe(component.getDescriptionId(0));
      expect(desc?.textContent?.trim()).toBe('First step');
      expect(buttons[0]?.nativeElement.getAttribute('aria-label')).toContain('First step');
      // step 4 has no description
      expect(buttons[3]?.nativeElement.querySelector('.lc-stepper__description')).toBeNull();
    });

    it('should navigate when a completed step button is clicked', () => {
      component.next();
      component.next();
      fixture.detectChanges();
      const buttons = stepButtons();
      (buttons[0]?.nativeElement as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(component.activeStep()).toBe(0);
    });

    it('should render steps with duplicate labels', () => {
      fixture.componentRef.setInput('steps', [
        { label: 'Same' },
        { label: 'Same' },
        { label: 'Same' },
      ]);
      fixture.detectChanges();
      expect(stepButtons().length).toBe(3);
    });

    it('should hide the connectors from assistive tech', () => {
      const connectors = fixture.debugElement.queryAll(By.css('.lc-stepper__connector'));
      expect(connectors.length).toBe(3);
      connectors.forEach((c) => expect(c.nativeElement.getAttribute('aria-hidden')).toBe('true'));
    });
  });
});

describe('StepperComponent (host)', () => {
  let fixture: ComponentFixture<TestHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHostComponent] }).compileComponents();
    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
  });

  it('should render the optional label from the input', () => {
    expect(fixture.nativeElement.querySelector('.lc-stepper__optional')?.textContent?.trim()).toBe(
      'Optional',
    );

    fixture.componentInstance.optionalLabel.set('Optionaler Schritt');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.lc-stepper__optional')?.textContent?.trim()).toBe(
      'Optionaler Schritt',
    );
    const buttons = fixture.debugElement.queryAll(By.css('button.lc-stepper__step'));
    expect(buttons[2]?.nativeElement.getAttribute('aria-label')).toContain('Optionaler Schritt');
  });

  it('should update the two-way binding and emit activeStepChange on click', () => {
    const buttons = fixture.debugElement.queryAll(By.css('button.lc-stepper__step'));
    (buttons[0]?.nativeElement as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.activeStep()).toBe(0);
    expect(fixture.componentInstance.changes).toEqual([0]);
  });

  it('should emit activeStepChange once per real change, not for a re-selected step', () => {
    const { componentInstance: host } = fixture;
    const buttons = () => fixture.debugElement.queryAll(By.css('button.lc-stepper__step'));
    (buttons()[0]?.nativeElement as HTMLButtonElement).click();
    fixture.detectChanges();
    (buttons()[0]?.nativeElement as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(host.changes).toEqual([0]);
  });

  it('should emit activeStepChange on next() and previous()', () => {
    const stepper = fixture.debugElement.query(By.directive(StepperComponent)).componentInstance as StepperComponent;
    stepper.next();
    stepper.next();
    stepper.previous();
    fixture.detectChanges();
    expect(fixture.componentInstance.changes).toEqual([2, 3, 2]);
  });

  it('should reflect an outside change of activeStep', () => {
    fixture.componentInstance.activeStep.set(3);
    fixture.detectChanges();
    const buttons = fixture.debugElement.queryAll(By.css('button.lc-stepper__step'));
    expect(buttons[3]?.nativeElement.getAttribute('aria-current')).toBe('step');
    expect(buttons[0]?.nativeElement.classList).toContain('lc-stepper__step--complete');
  });

  it('should project content', () => {
    expect(fixture.nativeElement.querySelector('.lc-stepper__content p')?.textContent).toBe('Body');
  });
});

// Since 3.65: a horizontal stepper follows its own width, in CSS only. Since 4.0
// below 36rem it is compact: a summary line and thin segments.
describe('StepperComponent narrow form', () => {
  const css = compile(resolve(__dirname, 'stepper.component.scss')).css;
  const CROWDED = '@container lc-stepper (36rem <= width < 50.5rem)';
  const ENLARGED = '@container style(--_lc-text-enlarged: 1px)';
  const query = (size: string) => {
    const at = css.indexOf(`@container lc-stepper (width < ${size}) {`);
    expect(at).toBeGreaterThan(-1);
    return css.slice(at, css.indexOf('\n}', at));
  };

  it('the horizontal stepper is the container; a vertical one is not', () => {
    expect(css).toMatch(/\.lc-stepper--horizontal \{\s*container: lc-stepper ?\/ ?inline-size;/);
    expect(css).not.toMatch(/--vertical[^{]*\{[^}]*container/);
  });

  // The intrinsic size is the wished and the least width of the box: until 4.1 two steppers in
  // equal columns widened the page by 416 px at 768 px.
  it('gives up the wished width in a narrow column, down to a least width; a vertical or hidden one keeps its host', () => {
    const sheet = 'stepper/stepper.component.scss';
    expect(valuesOf(sheet, '.lc-stepper--horizontal')['contain-intrinsic-inline-size']).toBe('min(36rem, 100vw - 5rem)');
    expect(valuesOf(sheet, ':where(:host:has(> .lc-stepper--horizontal):not([hidden]))')).toEqual({
      display: 'grid',
      'grid-template-columns': 'minmax(min(6rem, 26vw), 1fr)',
    });
    expect(rulesOf(sheet).flatMap((rule) => rule.selectors).filter((selector) => selector.includes(':host'))).toHaveLength(1);
  });

  it('a word wider than the compact line breaks, with a hyphen in a narrow column', () => {
    const summary = '.lc-stepper--horizontal > .lc-stepper__summary';
    expect(valuesOf('stepper/stepper.component.scss', '.lc-stepper__summary')['overflow-wrap']).toBe('break-word');
    expect(valuesOf('stepper/stepper.component.scss', summary, /width < 8rem\) or \(width < 160px/)['hyphens']).toBe('auto');
    expect(valuesOf('stepper/stepper.component.scss', summary, /width < 36rem/)).toEqual({ display: 'block' });
  });

  it('below 36rem: a summary line and one thin segment per step, no circles or connectors', () => {
    const narrow = query('36rem');
    expect(narrow).toMatch(/\.lc-stepper--horizontal > \.lc-stepper__summary \{\s*display: block;/);
    expect(narrow).toMatch(/__step > :is\(\.lc-stepper__indicator, \.lc-stepper__label\) \{\s*display: none;/);
    expect(narrow).toMatch(/__step::after \{[^}]*block-size: 6px;/);
    expect(narrow).toMatch(/__connector \{\s*display: none;/);
    // Only for the horizontal form.
    const selectors = (narrow.match(/[^{}]+(?=\{)/g)?.slice(1) ?? []).filter((selector) => !selector.trim().startsWith('@'));
    for (const selector of selectors) {
      for (const part of selector.split(/,\n/)) expect(part.trim()).toMatch(/^\.lc-stepper--horizontal/);
    }
    // Forced colours take a ground away: there the three states are full, highlighted and empty.
    expect(narrow).toMatch(/@media \(forced-colors: active\) \{[^@]*__step::after \{\s*forced-color-adjust: none;[^}]*background-color: Canvas;/);
  });

  it('hides the labels of the steps visually only (the buttons keep their names)', () => {
    // Since 4.2 the vertical labels and the compact line's description are hyphenated; since 4.3
    // the labels of the row too, but only in its crowded third (below).
    const sheet = 'stepper/stepper.component.scss';
    expect(valuesOf(sheet, '.lc-stepper__label')['hyphens']).toBeUndefined();
    const inTheRow = rulesOf(sheet).filter((rule) => rule.body['hyphens'] && rule.selectors.some((selector) => /--horizontal.*__label/.test(selector)));
    expect(inTheRow.map((rule) => rule.at)).toEqual([CROWDED]);
    // 4.3: a word breaks inside only with enlarged text, and only in the vertical form.
    const anywhere = rulesOf(sheet).filter((rule) => rule.body['overflow-wrap'] === 'anywhere');
    expect(anywhere.map(({ at, selectors }) => ({ at, selectors }))).toEqual([{ at: ENLARGED, selectors: ['.lc-stepper--vertical .lc-stepper__label'] }]);
  });

  // 4.3: at 608 to 820 px „Projektbeteiligte“ and „Zusammenfassung“ broke inside a syllable.
  it('a crowded row gives the line between two steps away first, then a long word gets a hyphen', () => {
    const sheet = 'stepper/stepper.component.scss';
    const crowded = (part: string) => rulesOf(sheet).filter((rule) => rule.at === CROWDED && rule.selectors.some((selector) => selector.includes(part)));
    expect(crowded('__connector').map((rule) => rule.body)).toEqual([{ 'min-width': '0.75rem' }]);
    expect(crowded('__label').map((rule) => rule.body)).toEqual([{ hyphens: 'auto', 'hyphenate-limit-chars': 'var(--_lc-hyphenate-limit, 6 3 3)' }]);
    // Chromium hyphenates an English word with a capital only with this.
    expect(crowded('__title').flatMap((rule) => rule.selectors)).toEqual([expect.stringMatching(/:lang\(en\)::first-letter$/)]);
    // Wider rows are as they were.
    expect(valuesOf(sheet, '.lc-stepper__connector')['min-width']).not.toBe('0.75rem');
  });

  // 4.3: two vertical steppers beside each other widened the page by 156 px at 360 px and 200 % text.
  it('with enlarged text a vertical stepper gets as narrow as its column; the label stands below the circle where it has no room beside it', () => {
    const at = /--_lc-text-enlarged: 1px/;
    const sheet = 'stepper/stepper.component.scss';
    expect(valuesOf(sheet, '.lc-stepper--vertical', at)).toEqual({ 'min-inline-size': 'min(6rem, 26vw)' });
    expect(valuesOf(sheet, '.lc-stepper--vertical .lc-stepper__step', at)).toEqual({ 'flex-wrap': 'wrap', 'row-gap': '0.125rem' });
    expect(valuesOf(sheet, '.lc-stepper--vertical .lc-stepper__label', at)).toEqual({ flex: '1 1 4rem', 'overflow-wrap': 'anywhere' });
    // The row and the compact form follow their own width already.
    const enlarged = rulesOf(sheet).filter((rule) => at.test(rule.at));
    expect(enlarged.flatMap((rule) => rule.selectors).filter((selector) => !selector.startsWith('.lc-stepper--vertical'))).toEqual([]);
  });

  // 4.2: 14 px in the compact density, 15 px below 1024 px, on touch and in the roomy one.
  it('the titles and the summary read the text size of the measures', () => {
    for (const part of ['title', 'summary']) expect(valuesOf('stepper/stepper.component.scss', `.lc-stepper__${part}`)['font-size']).toBe('var(--lc-text)');
  });

  // Until 4.1 a word wider than the column ran out of the page with 200 % text.
  it('a vertical step is at most as wide as the column, and a longer word breaks', () => {
    const sheet = 'stepper/stepper.component.scss';
    expect(valuesOf(sheet, '.lc-stepper--vertical .lc-stepper__item')['max-inline-size']).toBe('100%');
    expect(valuesOf(sheet, '.lc-stepper--vertical .lc-stepper__step')).toEqual({ 'max-inline-size': '100%' });
    expect(valuesOf(sheet, '.lc-stepper__label')).toMatchObject({ 'min-width': '0', 'overflow-wrap': 'break-word' });
    expect(valuesOf(sheet, '.lc-stepper--vertical .lc-stepper__label')['hyphens']).toBe('auto');
  });

  // 4.2: the track alone stands at 1.2:1 on a card, and each segment is a button.
  it('a segment to come has the edge of the progress bar; forced colours have a border there', () => {
    const sheet = 'stepper/stepper.component.scss';
    expect(valuesOf(sheet, '.lc-stepper--horizontal .lc-stepper__step--pending::after', /width < 36rem/)['box-shadow']).toBe('inset 0 0 0 1px var(--lc-field-line)');
    expect(valuesOf(sheet, '.lc-stepper--horizontal .lc-stepper__step::after', /forced-colors/)['box-shadow']).toBe('none');
  });

  // Until 4.1 the text of the current step was gone below 36rem (WCAG 1.4.10).
  it('the summary shows the description of the current step, and nothing for a step without one', () => {
    const fixture = TestBed.createComponent(StepperComponent);
    fixture.componentRef.setInput('steps', [{ label: 'Cart', description: '3 items' }, { label: 'Shipping', description: 'Delivery address' }, { label: 'Pay' }]);
    const summary = fixture.nativeElement.querySelector('.lc-stepper__summary') as HTMLElement;
    const at = (step: number) => {
      fixture.componentRef.setInput('activeStep', step);
      fixture.detectChanges();
      return [summary.querySelector('.lc-stepper__summary-description')?.textContent, summary.textContent?.replace(/\s+/g, ' ').trim()];
    };
    expect(at(0)).toEqual(['3 items', 'Step 1 of 3 Cart 3 items']);
    expect(at(1)).toEqual(['Delivery address', 'Step 2 of 3 Shipping Delivery address']);
    expect(at(2)).toEqual([undefined, 'Step 3 of 3 Pay']);
    expect(summary.getAttribute('aria-hidden')).toBe('true');
    expect(valuesOf('stepper/stepper.component.scss', '.lc-stepper__summary-description')).toMatchObject({ display: 'block', 'font-size': 'var(--lc-text-sm)', hyphens: 'auto' });
  });

  it('the summary is hidden from assistive tech and shows the progress text', () => {
    const fixture = TestBed.createComponent(StepperComponent);
    fixture.componentRef.setInput('steps', [{ label: 'Cart' }, { label: 'Shipping' }, { label: 'Pay' }]);
    fixture.componentRef.setInput('orientation', 'horizontal');
    fixture.componentRef.setInput('activeStep', 1);
    fixture.detectChanges();
    const summary = fixture.nativeElement.querySelector('.lc-stepper__summary') as HTMLElement;
    expect(summary.getAttribute('aria-hidden')).toBe('true');
    expect(summary.textContent?.replace(/\s+/g, ' ').trim()).toBe('Step 2 of 3 Shipping');
  });
});
