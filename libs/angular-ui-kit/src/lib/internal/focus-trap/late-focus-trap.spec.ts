import { type Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { InteractivityChecker } from '@angular/cdk/a11y';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { SidenavComponent } from '@lifecorner/angular-ui-kit/sidenav';
import { fakeTopLayer } from '../../../testing/top-layer';

const TABBABLE = 'button:not([tabindex="-1"]), a[href], input, [tabindex="0"]';
const ITEMS = [{ id: 'overview', label: 'Overview', route: '/overview' }, { id: 'tasks', label: 'Tasks', route: '/tasks' }];

/** The panels the server can draw: their anchors come after the render (4.2; the pages are in `hydration.spec.ts`). */
describe('the focus trap of a panel the server can draw', () => {
  let topLayer: ReturnType<typeof fakeTopLayer>;
  let fixture: ComponentFixture<unknown>;
  const anchors = () => [...document.querySelectorAll<HTMLElement>('.cdk-focus-trap-anchor')];

  beforeEach(() => {
    topLayer = fakeTopLayer();
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: (media: string) => ({ media, matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }),
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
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

  const draw = async (type: Type<unknown>, inputs: Record<string, unknown>) => {
    fixture = TestBed.createComponent(type);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
  };

  it.each<[string, Type<unknown>, Record<string, unknown>]>([
    ['lc-drawer', DrawerComponent, { open: true, title: 'Filters' }],
    ['lc-modal', ModalComponent, { open: true, ariaLabel: 'Move the task' }],
    ['lc-sidenav as a drawer', SidenavComponent, { open: true, mode: 'drawer', items: ITEMS }],
  ])('%s: an anchor on both sides keeps Tab and Shift+Tab inside', async (_, type, inputs) => {
    await draw(type, inputs);
    const [start, end] = anchors();
    const panel = start.nextElementSibling as HTMLElement;

    expect(anchors()).toHaveLength(2);
    expect(panel.nextElementSibling).toBe(end);
    expect([start, end].map((anchor) => anchor.getAttribute('tabindex'))).toEqual(['0', '0']);
    expect(panel.contains(document.activeElement)).toBe(true);
    const inside = [...panel.querySelectorAll<HTMLElement>(TABBABLE)];
    end.focus();
    expect(document.activeElement).toBe(inside[0]);
    start.focus();
    expect(document.activeElement).toBe(inside[inside.length - 1]);
  });

  it('lets Tab past a docked lc-sidenav', async () => {
    await draw(SidenavComponent, { mode: 'docked', items: ITEMS });

    expect(anchors().some((anchor) => anchor.hasAttribute('tabindex'))).toBe(false);
  });
});
