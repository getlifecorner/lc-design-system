import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { readFileSync } from 'fs';
import { join } from 'path';
import { valuesOf } from '../../testing/css-rules';
import { ContainerComponent, ContainerSize, ContainerSpacing } from './container.component';

@Component({
  standalone: true,
  imports: [ContainerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-container [size]="size()" [noPaddingX]="noPaddingX()" [spacing]="spacing()">
      <div>Container Content</div>
    </lc-container>
  `,
})
class TestHostComponent {
  readonly size = signal<ContainerSize>('lg');
  readonly noPaddingX = signal(false);
  readonly spacing = signal<ContainerSpacing>('none');
}

const TAILWIND_UTILITIES = ['mx-auto', 'px-4', 'sm:px-6', 'lg:px-8', 'py-6'];

describe('ContainerComponent', () => {
  let component: ContainerComponent;
  let fixture: ComponentFixture<ContainerComponent>;
  let hostFixture: ComponentFixture<TestHostComponent>;
  let containerElement: HTMLElement;

  const hostClasses = () => Array.from(containerElement.classList);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContainerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Size Variations', () => {
    beforeEach(() => {
      hostFixture = TestBed.createComponent(TestHostComponent);
      containerElement = hostFixture.debugElement.query(By.css('lc-container')).nativeElement;
    });

    it('should render lg size by default', () => {
      hostFixture.detectChanges();
      expect(containerElement.classList).toContain('container-lg');
    });

    it.each<ContainerSize>(['sm', 'md', 'lg', 'xl', 'xxl', 'full'])(
      'should put the container-%s class on the host',
      (size) => {
        hostFixture.componentInstance.size.set(size);
        hostFixture.detectChanges();
        expect(containerElement.classList).toContain(`container-${size}`);
      },
    );

    it('should swap the size class when the input changes', () => {
      hostFixture.componentInstance.size.set('sm');
      hostFixture.detectChanges();
      expect(containerElement.classList).toContain('container-sm');

      hostFixture.componentInstance.size.set('xl');
      hostFixture.detectChanges();
      expect(containerElement.classList).toContain('container-xl');
      expect(containerElement.classList).not.toContain('container-sm');
    });

    it('should not rely on Tailwind max-w-* / mx-auto utilities', () => {
      hostFixture.componentInstance.size.set('xl');
      hostFixture.detectChanges();
      expect(hostClasses().some((c) => c.startsWith('max-w-'))).toBe(false);
      expect(hostClasses()).not.toContain('mx-auto');
    });
  });

  describe('Padding', () => {
    beforeEach(() => {
      hostFixture = TestBed.createComponent(TestHostComponent);
      containerElement = hostFixture.debugElement.query(By.css('lc-container')).nativeElement;
    });

    it('should have horizontal padding and no vertical padding by default (no modifier class)', () => {
      hostFixture.detectChanges();
      expect(containerElement.classList).not.toContain('container--no-padding');
      expect(containerElement.classList).not.toContain('container-spacing-none');
      expect(containerElement.classList).not.toContain('container-spacing-md');
    });

    it('should mark the host when noPaddingX is true', () => {
      hostFixture.componentInstance.noPaddingX.set(true);
      hostFixture.detectChanges();
      expect(containerElement.classList).toContain('container--no-padding');
    });

    it('should mark the host with its vertical spacing', () => {
      hostFixture.componentInstance.spacing.set('md');
      hostFixture.detectChanges();
      expect(containerElement.classList).toContain('container-spacing-md');
    });

    it('keeps the vertical spacing when noPaddingX is true', () => {
      hostFixture.componentInstance.noPaddingX.set(true);
      hostFixture.componentInstance.spacing.set('md');
      hostFixture.detectChanges();
      expect(containerElement.classList).toContain('container--no-padding');
      expect(containerElement.classList).toContain('container-spacing-md');
    });

    it('should not emit Tailwind padding utilities', () => {
      hostFixture.componentInstance.spacing.set('md');
      hostFixture.detectChanges();
      for (const utility of TAILWIND_UTILITIES) {
        expect(containerElement.classList).not.toContain(utility);
      }
    });
  });

  describe('Stylesheet (host-scoped layout rules)', () => {
    // Component styles are stripped under jest, so the layout contract is
    // asserted on the stylesheet text.
    const scss = readFileSync(join(__dirname, 'container.component.scss'), 'utf8');

    it.each<[ContainerSize, string]>([
      ['sm', '640px'],
      ['md', '768px'],
      ['lg', '1024px'],
      ['xl', '1280px'],
    ])('should cap container-%s at %s', (size, width) => {
      expect(scss).toMatch(
        new RegExp(`:host\\(\\.container-${size}\\)\\s*\\{[^}]*max-width:\\s*${width}`),
      );
    });

    it('should cap xxl via the --lc-content-max-width token (4.0: no literal fallback)', () => {
      expect(scss).toMatch(/:host\(\.container-xxl\)\s*\{[^}]*max-width:\s*var\(--lc-content-max-width\)/);
    });

    it('should not cap full', () => {
      expect(scss).toMatch(/:host\(\.container-full\)\s*\{[^}]*max-width:\s*none/);
    });

    it('should centre the host and pad it from density tokens', () => {
      expect(scss).toMatch(/:host\s*\{[^}]*margin-inline:\s*auto/);
      // Stated reason (4.1): the steps come from the mixin the header and the footer use
      // too, behind `--lc-content-padding-inline`, so they are read from the compiled sheet.
      const side = (at: RegExp | ''): string => valuesOf('container/container.component.scss', ':host', at)['padding-inline'];
      expect(side('')).toBe('var(--lc-content-padding-inline, var(--lc-card-padding))');
      expect(side(/min-width: 640px/)).toBe('var(--lc-content-padding-inline, var(--lc-card-padding-lg))');
      expect(side(/min-width: 1024px/)).toBe('var(--lc-content-padding-inline, var(--lc-card-padding-xl))');
      expect(scss).toMatch(/:host\(\.container--no-padding\)\s*\{[^}]*padding-inline:\s*0/);
      expect(scss).toMatch(/:host\(\.container-spacing-md\)\s*\{[^}]*padding-block:\s*var\(--lc-card-padding-lg/);
      expect(scss).toMatch(/:host\(\.container-spacing-xl\)\s*\{[^}]*padding-block:\s*calc\(var\(--lc-card-padding-xl\) \* 1\.5\)/);
    });
  });

  describe('Content Projection', () => {
    it('should project child elements', () => {
      hostFixture = TestBed.createComponent(TestHostComponent);
      hostFixture.detectChanges();

      const content = hostFixture.debugElement.query(By.css('lc-container > div'));
      expect(content).toBeTruthy();
      expect(content.nativeElement.textContent).toContain('Container Content');
    });

    it('should handle multiple children', () => {
      @Component({
        standalone: true,
        imports: [ContainerComponent],
        changeDetection: ChangeDetectionStrategy.OnPush,
        template: `
          <lc-container>
            <h1>Title</h1>
            <p>Paragraph</p>
            <div>Content</div>
          </lc-container>
        `,
      })
      class MultiChildComponent {}

      const multiFixture = TestBed.createComponent(MultiChildComponent);
      multiFixture.detectChanges();

      const children = multiFixture.debugElement.queryAll(By.css('lc-container > *'));
      expect(children.length).toBe(3);
    });
  });

  describe('Class combinations', () => {
    it('should combine size and padding classes correctly', () => {
      hostFixture = TestBed.createComponent(TestHostComponent);
      hostFixture.componentInstance.size.set('xl');
      hostFixture.componentInstance.noPaddingX.set(false);
      hostFixture.componentInstance.spacing.set('md');
      hostFixture.detectChanges();

      containerElement = hostFixture.debugElement.query(By.css('lc-container')).nativeElement;

      expect(hostClasses().sort()).toEqual(['container-spacing-md', 'container-xl']);
    });
  });
});
