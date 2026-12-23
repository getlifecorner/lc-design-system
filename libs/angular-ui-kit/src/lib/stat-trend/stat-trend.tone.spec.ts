import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { compile } from 'sass';
import { resolve } from 'path';
import { StatTrendComponent, StatTrendDirection, StatTrendLabels } from './stat-trend.component';
import { SparklineComponent } from '../sparkline/sparkline.component';

/** `tone` decouples the colour from the direction. */
describe('StatTrendComponent tone', () => {
  let fixture: ComponentFixture<StatTrendComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatTrendComponent],
      providers: [provideHttpClient(withXhr())],
    }).compileComponents();
    fixture = TestBed.createComponent(StatTrendComponent);
  });

  function render(inputs: Record<string, unknown>): HTMLElement {
    fixture.componentRef.setInput('value', '48.2m');
    fixture.componentRef.setInput('sparklineData', [1, 2, 3]);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  const change = (el: HTMLElement) => el.querySelector('.lc-stat-trend__change') as HTMLElement;
  const sparkline = () =>
    fixture.debugElement.query(By.directive(SparklineComponent)).componentInstance as SparklineComponent;

  // Unset tone renders as before for every direction.
  it.each<[string, StatTrendDirection | undefined, string, string, string]>([
    ['+3.1%', undefined, 'up', '↑', 'success'],
    ['-0.8%', undefined, 'down', '↓', 'danger'],
    ['0%', undefined, 'neutral', '→', 'info'],
    ['+5%', 'down', 'down', '↓', 'danger'],
  ])('without tone, %s (direction %s) keeps the %s class, arrow and sparkline', (text, direction, cls, arrow, color) => {
    const el = render(direction ? { change: text, direction } : { change: text });
    const pill = change(el);
    expect([...pill.classList].sort()).toEqual(['lc-stat-trend__change', `lc-stat-trend__change--${cls}`]);
    expect(pill.textContent?.trim()).toBe(`${arrow} ${text}`);
    // The text node as rendered before 3.14, its collapsed spaces included.
    expect(pill.textContent).toBe(`${arrow} ${text} `);
    expect(pill.children).toHaveLength(1);
    expect(pill.querySelector('.lc-stat-trend__icon')?.hasAttribute('aria-hidden')).toBe(false);
    expect(el.querySelector('.lc-stat-trend__sr-only')).toBeNull();
    expect(sparkline().tone()).toBe(color);
  });

  // The colour follows the tone, the arrow follows the direction.
  it('up + danger keeps the up arrow and uses the danger class and the danger sparkline', () => {
    const el = render({ change: '+3.1%', tone: 'danger' });
    const pill = change(el);
    expect(pill.querySelector('.lc-stat-trend__icon')?.textContent).toBe('↑');
    expect(pill.classList.contains('lc-stat-trend__change--danger')).toBe(true);
    expect(pill.classList.contains('lc-stat-trend__change--up')).toBe(false);
    expect(sparkline().tone()).toBe('danger');
  });

  it.each([
    ['success', '-0.8%', '↓', 'success'],
    ['neutral', '+0.4%', '↑', 'info'],
  ])('%s tone colours %s with its own class and sparkline', (tone, text, arrow, color) => {
    const el = render({ change: text, tone });
    const pill = change(el);
    expect(pill.querySelector('.lc-stat-trend__icon')?.textContent).toBe(arrow);
    expect([...pill.classList].sort()).toEqual(['lc-stat-trend__change', `lc-stat-trend__change--${tone}`]);
    expect(sparkline().tone()).toBe(color);
  });

  it('an explicit sparklineTone still wins over the tone', () => {
    render({ change: '+3.1%', tone: 'danger', sparklineTone: 'primary' });
    expect(sparkline().tone()).toBe('primary');
  });

  // The meaning does not rest on colour, and a screen reader hears it.
  it('with tone, the arrow is aria-hidden and a hidden text names direction and tone (EN)', () => {
    const el = render({ change: '+3.1%', tone: 'danger' });
    expect(el.querySelector('.lc-stat-trend__icon')?.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('.lc-stat-trend__sr-only')?.textContent).toBe(', up, unfavourable');
  });

  it.each([
    ['-0.8%', 'success', ', down, favourable'],
    ['0%', 'neutral', ', unchanged, neutral'],
  ])('%s with %s reads "%s"', (text, tone, expected) => {
    const el = render({ change: text, tone });
    expect(el.querySelector('.lc-stat-trend__sr-only')?.textContent).toBe(expected);
  });

  it('German labels replace the words; missing keys fall back to English', () => {
    const de: StatTrendLabels = {
      up: 'gestiegen',
      down: 'gesunken',
      unchanged: 'unverändert',
      success: 'günstig',
      danger: 'ungünstig',
      neutral: 'neutral',
    };
    const el = render({ change: '+3,1 %', tone: 'danger', labels: de });
    expect(el.querySelector('.lc-stat-trend__sr-only')?.textContent).toBe(', gestiegen, ungünstig');
    // Review r1 (N2): no space before the comma (braille read "+3,1 %, gestiegen").
    expect(change(el).textContent).toBe('↑ +3,1 %, gestiegen, ungünstig');
    fixture.componentRef.setInput('labels', { danger: 'ungünstig' });
    fixture.detectChanges();
    expect(el.querySelector('.lc-stat-trend__sr-only')?.textContent).toBe(', up, ungünstig');
  });

  // The pills use the ink and tint roles of their tone (contrast is checked centrally).
  it('up/success and down/danger pills use the text-on-subtle token pairs', () => {
    const css = compile(resolve(__dirname, 'stat-trend.component.scss')).css;
    const rule = (selector: string) => {
      const start = css.indexOf(selector);
      return css.slice(start, css.indexOf('}', start));
    };
    expect(css).toContain('.lc-stat-trend__change--up,\n.lc-stat-trend__change--success {');
    expect(css).toContain('.lc-stat-trend__change--down,\n.lc-stat-trend__change--danger {');
    expect(rule('.lc-stat-trend__change--up,')).toContain('color: var(--lc-tone-success)');
    expect(rule('.lc-stat-trend__change--up,')).toContain('background-color: var(--lc-tone-success-soft)');
    expect(rule('.lc-stat-trend__change--down,')).toContain('color: var(--lc-tone-danger)');
    expect(rule('.lc-stat-trend__change--down,')).toContain('background-color: var(--lc-tone-danger-soft)');
    expect(rule('\n.lc-stat-trend__sr-only {')).toContain('clip: rect(0, 0, 0, 0)');
  });
});
