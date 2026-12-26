import { ChangeDetectionStrategy, Component, effect, signal, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { debounce, form, FormField, validate } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { RadioComponent } from './radio.component';
import { RadioGroupComponent } from './radio-group.component';

/**
 * Who decides which option is marked (4.1): the page through `value` with `controlled`,
 * the form in a form, and the person's tap in a group that has neither.
 */

/** What the page does with a `valueChange`. */
type Answer = 'keeps its value' | 'writes the new value and the old one again' | 'writes the old value' | 'accepts';

@Component({
  imports: [RadioComponent, RadioGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-radio-group legend="Plan" [value]="v()" [controlled]="controlled()" (valueChange)="on($event)">
      <lc-radio value="a" label="A" /><lc-radio value="b" label="B" /><lc-radio value="c" label="C" />
    </lc-radio-group>
  `,
})
class OneWay {
  readonly v = signal('a');
  readonly controlled = signal(true);
  readonly events: string[] = [];
  answer: Answer = 'keeps its value';

  on(next: string): void {
    this.events.push(next);
    if (this.answer !== 'keeps its value') this.v.set(next);
    if (this.answer === 'writes the new value and the old one again') this.v.set('a');
  }
}

@Component({
  imports: [RadioComponent, RadioGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-radio-group legend="Plan" [(value)]="v" [controlled]="controlled()" (valueChange)="on($event)">
      <lc-radio value="a" label="A" /><lc-radio value="b" label="B" /><lc-radio value="c" label="C" />
    </lc-radio-group>
  `,
})
class TwoWay {
  readonly v = signal('a');
  readonly controlled = signal(true);
  readonly events: string[] = [];
  answer: Answer = 'writes the old value';

  on(next: string): void {
    this.events.push(next);
    if (this.answer === 'writes the old value') this.v.set('a');
  }
}

@Component({
  imports: [RadioComponent, RadioGroupComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-radio-group legend="Plan" [formControl]="c" (valueChange)="events.push($event)">
      <lc-radio value="a" label="A" /><lc-radio value="b" label="B" /><lc-radio value="c" label="C" />
    </lc-radio-group>
  `,
})
class Reactive {
  c = new FormControl<string | null>('a');
  readonly events: string[] = [];
}

@Component({
  imports: [RadioComponent, RadioGroupComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-radio-group legend="Plan" [formField]="f.plan" (valueChange)="events.push($event)">
      <lc-radio value="a" label="A" /><lc-radio value="b" label="B" /><lc-radio value="c" label="C" />
    </lc-radio-group>
  `,
})
class Signals {
  readonly model = signal({ plan: 'a' });
  readonly refuses = signal('');
  readonly rejects = signal(false);
  readonly wait = signal(0);
  readonly f = form(this.model, (p) => {
    validate(p.plan, ({ value }) => (this.rejects() && value() === 'b' ? { kind: 'budget', message: 'No budget left' } : undefined));
    debounce(p.plan, () => (this.wait() ? new Promise((resolve) => setTimeout(resolve, this.wait())) : undefined));
  });
  readonly events: string[] = [];

  constructor() {
    // On the model, not in `(valueChange)`: in Angular 22.0 the form takes the value after that handler.
    effect(() => {
      if (this.refuses() && this.model().plan === this.refuses()) this.model.set({ plan: 'a' });
    });
  }
}

@Component({
  imports: [RadioComponent, RadioGroupComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-radio-group legend="Plan" [(ngModel)]="v">
      <lc-radio value="a" label="A" /><lc-radio value="b" label="B" /><lc-radio value="c" label="C" />
    </lc-radio-group>
  `,
})
class Model {
  readonly v = signal('a');
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

async function open<T>(host: Type<T>, prepare: (page: T) => void = () => undefined) {
  const fixture = TestBed.createComponent(host);
  const page = fixture.componentInstance;
  prepare(page);
  await settle(fixture);
  const boxes = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('input'));
  const group = fixture.debugElement.query(By.directive(RadioGroupComponent)).componentInstance as RadioGroupComponent;
  return {
    fixture,
    page,
    boxes,
    /**
     * The marked option as the browser (`checked`, which assistive technology reads), the kit's
     * look (the class of the label) and the group's `value` say it. All three must agree.
     */
    marked: () => {
      const native = boxes.filter((box) => box.checked).map((box) => box.value);
      const look = boxes.filter((box) => box.closest('label')?.classList.contains('radio-checked')).map((box) => box.value);
      expect(look).toEqual(native);
      expect(group.value() || '').toBe(native[0] ?? '');
      return native.join();
    },
    tap: async (value: string) => {
      boxes.find((box) => box.value === value)?.click();
      await settle(fixture);
    },
  };
}

describe('lc-radio-group controlled (since 4.1)', () => {
  it.each<Answer>(['keeps its value', 'writes the new value and the old one again'])('[value]: the page %s, so the old option is marked again', async (answer) => {
    const { page, marked, tap } = await open(OneWay, (it) => (it.answer = answer));
    expect(marked()).toBe('a');
    await tap('b');
    expect(marked()).toBe('a');
    expect(page.events).toEqual(['b']);
  });

  it('[(value)]: the page writes the old value in its handler, so the old option is marked again', async () => {
    const { page, marked, tap } = await open(TwoWay);
    await tap('b');
    expect(marked()).toBe('a');
    expect(page.v()).toBe('a');
    expect(page.events).toEqual(['b']);
  });

  it('emits once for each tap, also for a second tap on the option that was refused', async () => {
    const { page, marked, tap } = await open(OneWay);
    await tap('b');
    await tap('b');
    await tap('c');
    expect(page.events).toEqual(['b', 'b', 'c']);
    expect(marked()).toBe('a');
  });

  it('follows an arrow key as a tap: the browser moves the focus and clicks the next option', async () => {
    const { page, boxes, marked, fixture } = await open(OneWay);
    boxes[0].focus();
    boxes[1].focus();
    boxes[1].click();
    await settle(fixture);
    expect(marked()).toBe('a');
    expect(document.activeElement).toBe(boxes[1]);
    // The next key goes on from where the focus is.
    boxes[2].focus();
    boxes[2].click();
    await settle(fixture);
    expect(marked()).toBe('a');
    expect(page.events).toEqual(['b', 'c']);
  });

  it('marks the tapped option when the page accepts it, at once or later', async () => {
    const accepting = await open(OneWay, (it) => (it.answer = 'accepts'));
    await accepting.tap('b');
    expect(accepting.marked()).toBe('b');
    expect(accepting.page.events).toEqual(['b']);

    const twoWay = await open(TwoWay, (it) => (it.answer = 'accepts'));
    await twoWay.tap('b');
    expect(twoWay.marked()).toBe('b');
    await twoWay.tap('c');
    expect(twoWay.marked()).toBe('c');

    const later = await open(OneWay);
    await later.tap('b');
    expect(later.marked()).toBe('a');
    later.page.v.set('b');
    await settle(later.fixture);
    expect(later.marked()).toBe('b');
  });

  it('goes back to no choice when the page holds an empty value', async () => {
    const { page, marked, tap } = await open(OneWay, (it) => it.v.set(''));
    expect(marked()).toBe('');
    await tap('b');
    expect(marked()).toBe('');
    expect(page.events).toEqual(['b']);
  });

  it.each([OneWay, TwoWay])('is off by default: the tapped option stays marked until value changes (as in 4.0)', async (host) => {
    const { page, marked, tap, fixture } = await open<OneWay | TwoWay>(host, (it) => it.controlled.set(false));
    await tap('b');
    expect(marked()).toBe('b');
    expect(page.v()).toBe('a');
    expect(page.events).toEqual(['b']);
    page.v.set('c');
    await settle(fixture);
    expect(marked()).toBe('c');
  });
});

describe('lc-radio-group in a form follows the form (since 4.1)', () => {
  it('[formControl]: a control that is set back marks the old option again', async () => {
    const { page, marked, tap } = await open(Reactive, (it) =>
      it.c.valueChanges.subscribe((next) => next === 'b' && it.c.setValue('a', { emitEvent: false })),
    );
    await tap('b');
    expect(marked()).toBe('a');
    expect(page.c.value).toBe('a');
    expect(page.events).toEqual(['b']);
    await tap('c');
    expect(marked()).toBe('c');
    expect(page.c.value).toBe('c');
  });

  it('[formControl]: goes back to no choice, too', async () => {
    const { marked, tap } = await open(Reactive, (it) => {
      it.c = new FormControl<string | null>(null);
      it.c.valueChanges.subscribe((next) => next && it.c.setValue(null, { emitEvent: false }));
    });
    await tap('b');
    expect(marked()).toBe('');
  });

  it('[formField]: a model that is set back marks the old option again', async () => {
    const { page, marked, tap } = await open(Signals, (it) => it.refuses.set('b'));
    await tap('b');
    expect(marked()).toBe('a');
    expect(page.model().plan).toBe('a');
    expect(page.events).toEqual(['b']);
  });

  it('[formField]: a rule that rejects the choice keeps it, with its message (a rule never changes a value)', async () => {
    const { page, marked, tap, fixture, boxes } = await open(Signals, (it) => it.rejects.set(true));
    await tap('b');
    boxes[1].dispatchEvent(new FocusEvent('blur'));
    await settle(fixture);
    expect(marked()).toBe('b');
    expect(page.model().plan).toBe('b');
    expect((fixture.nativeElement as HTMLElement).querySelector('[role=alert]')?.textContent?.trim()).toBe('No budget left');
  });

  it('keeps the choice while the form still waits: a debounced field, a control that updates on blur', async () => {
    const waiting = await open(Signals, (it) => it.wait.set(50));
    waiting.boxes[1].click();
    waiting.fixture.detectChanges();
    TestBed.tick();
    expect(waiting.marked()).toBe('b');
    expect(waiting.page.model().plan).toBe('a');
    await new Promise((resolve) => setTimeout(resolve, 80));
    await settle(waiting.fixture);
    expect(waiting.marked()).toBe('b');
    expect(waiting.page.model().plan).toBe('b');

    const onBlur = await open(Reactive, (it) => (it.c = new FormControl<string | null>('a', { updateOn: 'blur' })));
    await onBlur.tap('b');
    expect(onBlur.marked()).toBe('b');
  });

  it('[(ngModel)]: takes the choice and follows a later change', async () => {
    const { page, marked, tap, fixture } = await open(Model);
    await tap('b');
    expect(marked()).toBe('b');
    expect(page.v()).toBe('b');
    page.v.set('c');
    await settle(fixture);
    expect(marked()).toBe('c');
  });
});
