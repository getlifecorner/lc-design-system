import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { StatusDotComponent } from './status-dot.component';
import { valuesOf } from '../../testing/css-rules';

describe('StatusDotComponent', () => {
  let component: StatusDotComponent;
  let fixture: ComponentFixture<StatusDotComponent>;

  const dot = (): HTMLElement => fixture.debugElement.query(By.css('.lc-status-dot')).nativeElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusDotComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StatusDotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Tones', () => {
    it('should default to the neutral tone', () => {
      expect(dot().classList.contains('lc-status-dot--neutral')).toBe(true);
    });

    // The seven tones of the kit, then the two steps of a priority between danger and neutral.
    it.each(['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'pending', 'high', 'medium'] as const)('should apply the %s tone class', (tone) => {
      fixture.componentRef.setInput('tone', tone);
      fixture.detectChanges();
      expect(dot().classList.contains(`lc-status-dot--${tone}`)).toBe(true);
    });
  });

  describe('Sizes', () => {
    it('should default to md', () => {
      expect(dot().classList.contains('lc-status-dot--md')).toBe(true);
    });

    it('should apply the sm size class', () => {
      fixture.componentRef.setInput('size', 'sm');
      fixture.detectChanges();
      expect(dot().classList.contains('lc-status-dot--sm')).toBe(true);
    });
  });

  describe('Pulse', () => {
    it('should not pulse by default', () => {
      expect(dot().classList.contains('lc-status-dot--pulse')).toBe(false);
    });

    it('should apply the pulse class', () => {
      fixture.componentRef.setInput('pulse', true);
      fixture.detectChanges();
      expect(dot().classList.contains('lc-status-dot--pulse')).toBe(true);
    });
  });

  describe('Accessibility', () => {
    it('should be hidden from assistive technology without a label', () => {
      expect(dot().getAttribute('aria-hidden')).toBe('true');
      expect(dot().hasAttribute('role')).toBe(false);
    });

    it('should expose the label via role=img and aria-label', () => {
      fixture.componentRef.setInput('label', 'In progress');
      fixture.detectChanges();
      expect(dot().getAttribute('role')).toBe('img');
      expect(dot().getAttribute('aria-label')).toBe('In progress');
      expect(dot().hasAttribute('aria-hidden')).toBe(false);
    });
  });

  // Since 4.2: the tones of the dark theme are light, and on a white page of the system they have 2.3 to 2.6:1.
  it('has a ring in the colour of the text in forced colours, and none outside them', () => {
    const file = 'status-dot/status-dot.component.scss';
    expect(valuesOf(file, '.lc-status-dot', /forced-colors/)).toEqual({ 'forced-color-adjust': 'none', 'box-shadow': '0 0 0 1px CanvasText' });
    expect(valuesOf(file, '.lc-status-dot')['box-shadow']).toBeUndefined();
  });
});
