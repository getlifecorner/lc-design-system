import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { ZoomControl } from './zoom-control';

/** The one zoom of the dependency viewer, the document viewer and the gallery. */
@Component({
  selector: 'lc-zoom-probe',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ image.text() }} {{ graph.text() }}`,
})
class Probe {
  readonly image = new ZoomControl();
  readonly graph = new ZoomControl({ max: 300 });
}

describe('ZoomControl', () => {
  let fixture: ComponentFixture<Probe>;
  let probe: Probe;
  const times = (n: number, act: () => void) => {
    for (let i = 0; i < n; i++) act();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(Probe);
    probe = fixture.componentInstance;
  });

  afterEach(() => document.documentElement.removeAttribute('lang'));

  it('starts at 100 % and changes by 25 a press', () => {
    const { image } = probe;
    expect([image.level(), image.factor()]).toEqual([100, 1]);
    image.in();
    expect([image.level(), image.factor()]).toEqual([125, 1.25]);
    image.out();
    image.out();
    expect(image.level()).toBe(75);
    image.reset();
    expect(image.level()).toBe(100);
  });

  it('stops at its limits: 25 % and 500 %, or what the viewer sets', () => {
    const { image, graph } = probe;
    times(30, () => image.in());
    times(30, () => graph.in());
    expect([image.level(), graph.level()]).toEqual([500, 300]);
    times(30, () => image.out());
    times(30, () => graph.out());
    expect([image.level(), graph.level()]).toEqual([25, 25]);
  });

  it('takes the finer step of a wheel, up to the same limits', () => {
    const { graph } = probe;
    graph.by(10);
    expect(graph.level()).toBe(110);
    graph.by(-10);
    graph.by(-10);
    expect(graph.level()).toBe(90);
    times(30, () => graph.by(10));
    expect(graph.level()).toBe(300);
    times(30, () => graph.by(-10));
    expect(graph.level()).toBe(25);
  });

  it('takes any level that a view sets, and goes on from there', () => {
    const { graph } = probe;
    graph.level.set(63.4199);
    expect(graph.factor()).toBeCloseTo(0.634199, 6);
    expect(graph.text()).toBe('63%');
    graph.in();
    expect(graph.level()).toBeCloseTo(88.4199, 6);
    // A graph fitted below the lower limit: the next press on "minus" ends at the limit.
    graph.level.set(12);
    expect(graph.text()).toBe('12%');
    graph.out();
    expect(graph.level()).toBe(25);
  });

  it('writes the level in the language of the page', () => {
    document.documentElement.lang = 'de';
    TestBed.resetTestingModule();
    fixture = TestBed.createComponent(Probe);
    fixture.componentInstance.image.in();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('125\u00a0% 100\u00a0%');
  });
});
