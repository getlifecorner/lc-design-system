import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { encapsulateStyle } from '@angular/compiler';
import { resolve } from 'path';
import { compile } from 'sass';
import { NoteComponent } from '@lifecorner/angular-ui-kit/note';
import { audit, violations } from '../../testing/axe-jsdom';
import { DeviceFrameComponent, type DeviceFrameDevice, type DeviceFrameSize } from './device-frame.component';
import { DeviceFrameNotesComponent, type DeviceFrameNotesSide } from './device-frame-notes.component';

/**
 * lc-device-frame-notes (3.55): AC-15 and
 * AC-16. The geometry (note ∩ screen = 0, 2 px of bezel, stacked at 360 px)
 * is measured in the story shots; here the DOM, the stylesheet's selectors
 * after Angular's style shim, and the switch arithmetic per device and size.
 */
@Component({
  imports: [DeviceFrameNotesComponent, DeviceFrameComponent, NoteComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-device-frame-notes [side]="side()" lang="de">
      <lc-device-frame [device]="device()" [size]="size()"><img src="data:," alt="Startseite" width="360" height="780" /></lc-device-frame>
      <ul frame-notes role="list" aria-label="Beispiele">
        <li><lc-note title="Kündigen bis 31. Januar" detail="Fitnessstudio-Vertrag" example exampleLabel="Beispiel" /></li>
        <li><lc-note title="Strom: höhere Abbuchung" detail="89 € statt 74 € im Monat" /></li>
      </ul>
    </lc-device-frame-notes>
  `,
})
class HostComponent {
  readonly side = signal<DeviceFrameNotesSide>('end');
  readonly device = signal<DeviceFrameDevice>('phone');
  readonly size = signal<DeviceFrameSize>('sm');
}

describe('DeviceFrameNotesComponent (3.55)', () => {
  function render() {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement.querySelector('lc-device-frame-notes') as HTMLElement;
    const set = (fn: (c: HostComponent) => void) => {
      fn(fixture.componentInstance);
      fixture.detectChanges();
    };
    return { host, set };
  }

  describe('DOM ', () => {
    it('projects the frame, then the notes, as the host\'s own children (frame first in both layouts)', () => {
      const { host, set } = render();
      expect(host.className).toBe('lc-device-frame-notes');
      expect(Array.from(host.children).map((el) => el.tagName.toLowerCase())).toEqual(['lc-device-frame', 'ul']);
      set((c) => c.side.set('start'));
      expect(host.classList).toContain('lc-device-frame-notes--start');
      expect(Array.from(host.children).map((el) => el.tagName.toLowerCase())).toEqual(['lc-device-frame', 'ul']);
      set((c) => c.side.set('end'));
      expect(host.classList).not.toContain('lc-device-frame-notes--start');
    });

    it('adds no role, name, tab stop or element of its own', () => {
      const { host } = render();
      for (const attr of ['role', 'aria-label', 'tabindex', 'title']) expect(host.hasAttribute(attr)).toBe(false);
      expect(host.querySelectorAll('[tabindex], button, a')).toHaveLength(0);
    });

    it('passes axe with a frame and a notes list', async () => {
      const { host } = render();
      expect(violations(await audit(host))).toEqual([]);
    });

    it('leaves lc-device-frame as it is: the frame\'s classes still carry device and size', () => {
      const { host, set } = render();
      const frame = host.querySelector('lc-device-frame') as HTMLElement;
      expect(frame.className).toBe('lc-device-frame lc-device-frame--phone lc-device-frame--sm');
      set((c) => {
        c.device.set('laptop');
        c.size.set('md');
      });
      expect(frame.className).toBe('lc-device-frame lc-device-frame--laptop lc-device-frame--md');
    });
  });

  describe('stylesheet ', () => {
    const css = compile(resolve(__dirname, 'device-frame-notes.component.scss')).css;
    // The shim pads combinators with several spaces: one space each.
    const scoped = encapsulateStyle(css, 'c1').replace(/[ \t]+/g, ' ');
    /** The declarations of the first rule whose selector is exactly `selector` in the scoped CSS. */
    const rule = (selector: string) => {
      const at = scoped.indexOf(`${selector} {`);
      expect([selector, at > -1]).toEqual([selector, true]);
      return scoped.slice(scoped.indexOf('{', at) + 1, scoped.indexOf('}', at)).replace(/\s+/g, ' ').trim();
    };

    it('the host is a wrapping, centring flex row and an inline-size container', () => {
      const host = rule('[_nghost-c1]');
      expect(host).toContain('display: flex; flex-wrap: wrap; justify-content: center; align-items: center;');
      expect(host).toContain('row-gap: var(--lc-device-frame-notes-gap, var(--lc-space-3));');
      expect(host).toContain('container-type: inline-size;');
      expect(host).toContain(
        '--_lc-device-frame-notes-wide: clamp(0px, (100cqi - var(--_lc-device-frame-notes-room)) * 10000 + 10000px, 10000px);',
      );
    });

    it('reads the projected frame through:has(), left unscoped by the shim, and styles the slots as direct children', () => {
      for (const frame of ['sm', 'lg', 'laptop', 'laptop.lc-device-frame--sm', 'laptop.lc-device-frame--lg']) {
        expect(scoped).toContain(`[_nghost-c1]:has(> lc-device-frame.lc-device-frame--${frame}) {`);
      }
      const notes = rule('[_nghost-c1] > [frame-notes]');
      expect(notes).toContain('flex: 0 1 max(var(--_lc-device-frame-notes-width), 100% - var(--_lc-device-frame-notes-wide));');
      expect(notes).toContain('position: relative;');
      expect(notes).toContain('margin-inline-start: calc(-1 * min(var(--_lc-device-frame-notes-overlap), var(--_lc-device-frame-notes-wide)));');
      expect(notes).toContain('list-style: none;');
      expect(rule('[_nghost-c1] > lc-device-frame')).toBe('flex: none;');
      expect(rule('.lc-device-frame-notes--start[_nghost-c1]')).toBe('flex-direction: row-reverse;');
    });

    it('registers bezel and overhang as lengths (a bare 0 hook still computes), not the switch', () => {
      for (const name of ['bezel', 'overhang']) {
        expect(css).toMatch(new RegExp(`@property --_lc-device-frame-notes-${name} \\{\\s*syntax: "<length>";\\s*inherits: false;\\s*initial-value: 0px;`));
      }
      expect(css).not.toMatch(/@property --_lc-device-frame-notes-(wide|room|overlap|width|frame-width)/);
    });

    // design §3: side by side from frame + 16rem − (overhang + bezel − 2 px), with the frame's own defaults.
    const SPACING: Record<string, number> = { 'lc-space-1-5': 6, 'lc-space-2': 8, 'lc-space-2-5': 10, 'lc-space-3': 12, 'lc-space-4': 16, 'lc-space-6': 24 };
    const px = (value: string) => (value.endsWith('px') ? parseFloat(value) : SPACING[(value.match(/var\(--([\w-]+)\)/) ?? [])[1]]);
    const defaults = (selector: string, name: string) => {
      const m = rule(selector).match(new RegExp(`--_lc-device-frame-notes-${name}: var\\(--lc-device-frame-[\\w-]+, (.+?)\\);`));
      return m ? px(m[1]) : undefined;
    };

    it.each([
      ['phone sm', ['sm'], 4, 452],
      ['phone md', [], 6, 498],
      ['phone lg', ['lg'], 8, 568],
      ['laptop sm', ['sm', 'laptop', 'laptop.lc-device-frame--sm'], 16, 560],
      ['laptop md', ['laptop'], 22, 714],
      ['laptop lg', ['lg', 'laptop', 'laptop.lc-device-frame--lg'], 32, 864],
    ])('%s: overlap %s px, side by side from %s px', (_, rules, overlap, room) => {
      // The cascade of the:has() rules for this frame, in stylesheet order (each later one wins).
      const value: Record<'frame-width' | 'bezel' | 'overhang', number | undefined> = { 'frame-width': defaults('[_nghost-c1]', 'frame-width'), bezel: defaults('[_nghost-c1]', 'bezel'), overhang: 0 };
      for (const r of rules as string[]) {
        const selector = `[_nghost-c1]:has(> lc-device-frame.lc-device-frame--${r})`;
        for (const name of ['frame-width', 'bezel', 'overhang'] as const) value[name] = defaults(selector, name) ?? value[name];
      }
      const ov = (value.overhang ?? 0) + (value.bezel ?? 0) - 2;
      expect(ov).toBe(overlap);
      expect((value['frame-width'] ?? 0) + 256 - ov).toBe(room);
    });
  });
});
