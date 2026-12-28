import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FocusTrapFactory, InteractivityChecker } from '@angular/cdk/a11y';
import { fakeTopLayer } from '../../testing/top-layer';
import { DrawerComponent } from './drawer.component';

/**
 * The anchors of the focus trap come after the render, so a prerendered page is taken over
 * before they stand in it (4.2; the pages are in `hydration.spec.ts`). What they do is as before.
 */
@Component({
  imports: [DrawerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="opener">Filters</button>
    <lc-drawer [open]="open()" title="Filters" [showBackdrop]="backdrop()" (closed)="open.set(false)">
      <button type="button" class="apply">Apply</button>
    </lc-drawer>
  `,
})
class Host {
  readonly open = signal(false);
  readonly backdrop = signal(true);
}

const TABBABLE = 'button, input, [tabindex]';

describe('DrawerComponent: the focus trap (4.2)', () => {
  let fixture: ComponentFixture<Host>;
  let topLayer: ReturnType<typeof fakeTopLayer>;
  const el = <T extends HTMLElement>(selector: string) => document.querySelector(selector) as T;
  const anchors = () => [...document.querySelectorAll<HTMLElement>('.cdk-focus-trap-anchor')];

  beforeEach(() => {
    topLayer = fakeTopLayer();
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: InteractivityChecker, useValue: { isFocusable: (e: Element) => e.matches(TABBABLE), isTabbable: (e: Element) => e.matches(TABBABLE) } },
      ],
    });
  });

  afterEach(() => {
    fixture?.destroy();
    topLayer.restore();
    document.body.style.overflow = '';
  });

  const open = async (backdrop = true) => {
    fixture = TestBed.createComponent(Host);
    fixture.componentInstance.backdrop.set(backdrop);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    el('.opener').focus();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
  };

  it('stands on both sides of the panel once it is drawn', async () => {
    await open();
    const panel = el('.lc-drawer__panel');

    expect(anchors()).toEqual([panel.previousElementSibling, panel.nextElementSibling]);
    expect(anchors().map((anchor) => anchor.getAttribute('tabindex'))).toEqual(['0', '0']);
    expect(document.activeElement).toBe(el('.lc-drawer__close'));
  });

  it('keeps Tab and Shift+Tab in the panel', async () => {
    await open();
    const [start, end] = anchors();

    end.focus();
    expect(document.activeElement).toBe(el('.lc-drawer__close'));
    start.focus();
    expect(document.activeElement).toBe(el('.apply'));
  });

  it('lets Tab out of a panel without a backdrop', async () => {
    await open(false);

    expect(anchors()).toHaveLength(2);
    expect(anchors().some((anchor) => anchor.hasAttribute('tabindex'))).toBe(false);
  });

  it('takes the anchors away with the drawer', async () => {
    await open();
    fixture.destroy();

    expect(anchors()).toEqual([]);
  });

  it('builds the trap with the factory of the app', async () => {
    const create = jest.spyOn(TestBed.inject(FocusTrapFactory), 'create');
    await open();

    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0]).toEqual([el('.lc-drawer__panel'), true]);
  });
});
