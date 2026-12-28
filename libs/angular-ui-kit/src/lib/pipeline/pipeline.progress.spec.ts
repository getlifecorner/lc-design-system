import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import {
  DEFAULT_PIPELINE_STATUS_LABELS,
  PipelineComponent,
  PipelineStatusLabels,
  PipelineStep,
} from './pipeline.component';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * 3.63 (request 087 AC-20…AC-24, life-os ST-11): `activeStep` makes
 * `lc-pipeline` a read-only progress line; `statusLabels` names each step's
 * state for assistive technology.
 */
@Component({
  standalone: true,
  imports: [PipelineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-pipeline
      [steps]="steps()"
      [activeStep]="active()"
      [clickable]="clickable()"
      [statusLabels]="labels()"
      (stepClick)="clicks.push($event)"
    />
  `,
})
class HostComponent {
  readonly steps = signal<PipelineStep[]>([
    { label: 'Wählen', status: 'pending', icon: 'x' },
    { label: 'Lesen', status: 'error' },
    { label: 'Prüfen', status: 'complete' },
    { label: 'Fertig', status: 'warning' },
  ]);
  readonly active = signal<number | null>(1);
  readonly clickable = signal(true);
  readonly labels = signal<Partial<PipelineStatusLabels>>({ complete: 'erledigt', current: 'läuft' });
  readonly clicks: PipelineStep[] = [];
}

describe('PipelineComponent activeStep (3.63, request 087)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  const el = () => fixture.nativeElement as HTMLElement;
  const items = () => Array.from(el().querySelectorAll('li'));
  const statuses = () => items().map((li) => (li.className.match(/lc-pipeline__step--(complete|current|pending|warning|error)/) ?? [])[1]);
  const current = () => items().filter((li) => li.getAttribute('aria-current') === 'step').map((li) => li.querySelector('.lc-pipeline__label')?.textContent);
  /** What a screen reader reads per step: the label and its state word. */
  const read = () => items().map((li) => li.querySelector('.lc-pipeline__text')?.textContent?.replace(/\s+/g, ' ').trim());
  const set = (setup: (h: HostComponent) => void) => {
    setup(host);
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });

  afterEach(() => (fixture.nativeElement as HTMLElement).remove());

  it('defaults: activeStep null and statusLabels {}; the English words', () => {
    const plain = TestBed.createComponent(PipelineComponent).componentInstance;
    expect(plain.activeStep()).toBeNull();
    expect(plain.statusLabels()).toEqual({});
    expect(DEFAULT_PIPELINE_STATUS_LABELS).toEqual({
      complete: 'done',
      current: 'in progress',
      pending: '',
      warning: 'needs attention',
      error: 'failed',
    });
  });

  it('AC-20: steps before it are done, it is current, the rest pending; own statuses and icons are ignored', () => {
    expect(statuses()).toEqual(['complete', 'current', 'pending', 'pending']);
    expect(el().querySelector('.lc-pipeline')?.classList.contains('lc-pipeline--progress')).toBe(true);
    expect(el().querySelector('lc-pipeline')?.classList.contains('lc-pipeline-host--progress')).toBe(true);
    // The first step's own `icon: 'x'` is ignored: it is done (check); a pending step draws no glyph.
    expect(items()[0].querySelector('.lc-pipeline__node lc-icon')).not.toBeNull();
    expect(items()[2].querySelector('lc-icon')).toBeNull();
  });

  it('AC-20: no button, no focusable element, no tab stop, even with clickable; a click emits nothing', () => {
    expect(el().querySelector('button, [tabindex], a[href], input')).toBeNull();
    (items()[0].querySelector('.lc-pipeline__label') as HTMLElement).click();
    items()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(host.clicks).toEqual([]);
  });

  it('AC-21: exactly one aria-current="step", none out of range', () => {
    expect(current()).toEqual(['Lesen']);
    set((h) => h.active.set(-1));
    expect(current()).toEqual([]);
    expect(statuses()).toEqual(['pending', 'pending', 'pending', 'pending']);
    set((h) => h.active.set(4));
    expect(current()).toEqual([]);
    expect(statuses()).toEqual(['complete', 'complete', 'complete', 'complete']);
  });

  it('AC-22: the done step has its word, the current one is announced by aria-current, pending reads nothing', () => {
    expect(read()).toEqual(['Wählen, erledigt', 'Lesen', 'Prüfen', 'Fertig']);
    expect(items()[0].querySelector('.lc-pipeline__node lc-icon')).not.toBeNull();
    set((h) => h.labels.set({}));
    expect(read()).toEqual(['Wählen, done', 'Lesen', 'Prüfen', 'Fertig']);
  });

  it('AC-22: the current label is semibold, every other label medium (compiled CSS)', () => {
    const css = compile(resolve(__dirname, 'pipeline.component.scss')).css;
    expect(css).toMatch(/\.lc-pipeline--progress \.lc-pipeline__label \{[^}]*font-weight: var\(--lc-font-weight-medium\);[^}]*overflow-wrap: anywhere;/);
    expect(css).toMatch(/\.lc-pipeline--progress \.lc-pipeline__step--current \.lc-pipeline__label \{\s*font-weight: var\(--lc-font-weight-semibold\);/);
    // 4.2: the container is the frame inside the host, no longer the host itself (`pipeline.wrap.spec.ts` says why).
    expect(css).toMatch(/:host\(\.lc-pipeline-host--progress\) > \.lc-pipeline-frame \{\s*container: lc-pipeline ?\/ ?inline-size;/);
    // 4.2: for every horizontal line; one without `activeStep` is a container with enlarged text only (`pipeline.wrap.spec.ts`).
    expect(css).toMatch(/@container lc-pipeline \(width < 16rem\) \{\s*\.lc-pipeline--horizontal \{\s*flex-direction: column;/);
  });

  it('review 087 r1-1: every node is top-aligned, so a pending label sits as far below its node as the others (compiled CSS)', () => {
    // An icon-less inline-flex node took its baseline at its bottom edge: the
    // pending marker grew to 34 px (md) / 26 px (sm) and its label sat 6 / 2 px
    // lower. Measured after the fix: label top − node bottom 8 (md) / 12 (sm)
    // for complete, current and pending alike (build.md).
    const css = compile(resolve(__dirname, 'pipeline.component.scss')).css;
    expect(css).toMatch(/\.lc-pipeline__node \{[^}]*display: inline-flex;[^}]*vertical-align: top;/);
  });

  it('review 087 r1-3: connectors keep a CanvasText line in forced colours, above the status fills (compiled CSS)', () => {
    const css = compile(resolve(__dirname, 'pipeline.component.scss')).css;
    expect(css).toMatch(
      /@media \(forced-colors: active\) \{\s*\.lc-pipeline \.lc-pipeline__step \.lc-pipeline__connector \{\s*forced-color-adjust: none;\s*background-color: CanvasText;/,
    );
  });

  it('status mode (null): own statuses, buttons with clickable, no aria-current, the words read too', () => {
    set((h) => h.active.set(null));
    expect(statuses()).toEqual(['pending', 'error', 'complete', 'warning']);
    expect(current()).toEqual([]);
    expect(el().querySelectorAll('button.lc-pipeline__hit').length).toBe(4);
    expect(el().querySelector('.lc-pipeline--progress')).toBeNull();
    expect(el().querySelector('lc-pipeline')?.classList.contains('lc-pipeline-host--progress')).toBe(false);
    set((h) => h.labels.set({}));
    expect(read()).toEqual(['Wählen', 'Lesen, failed', 'Prüfen, done', 'Fertig, needs attention']);
  });

  it('axe: no violations in progress mode', async () => {
    expect(violations(await audit(el()))).toEqual([]);
  });
});
