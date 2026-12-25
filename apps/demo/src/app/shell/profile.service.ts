import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

/** The frame of the app: `brand` colours the header and the navigation, `light` keeps them light. */
export type DemoFrame = 'brand' | 'light';

/** The density: `compact` for tools (the default), `roomy` for websites. */
export type DemoDensity = 'compact' | 'roomy';

const STORAGE_KEY = 'lc-demo-profile';
/** A finished colour. The field of the colour picker also reports what is still being typed. */
const HEX = /^#[0-9a-f]{6}$/i;

/**
 * The profile of the demo app (4.0): the frame and the density go on `<html>`
 * as `data-lc-frame` and `data-lc-density`, the brand as `--lc-brand` on the
 * root; the kit computes its shades from it. Without a stored choice nothing is
 * written: the page shows the kit's defaults, which are the sample company's;
 * `restore()` runs after hydration.
 */
@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly document = inject(DOCUMENT);
  readonly frame = signal<DemoFrame>('brand');
  readonly density = signal<DemoDensity>('compact');
  readonly brand = signal('#1a6a79');

  /** Reads the stored profile and applies it. */
  restore(): void {
    try {
      const stored = this.document.defaultView?.localStorage.getItem(STORAGE_KEY);
      if (!stored) return;
      const value = JSON.parse(stored) as { frame?: DemoFrame; density?: DemoDensity; brand?: string };
      if (value.frame === 'brand' || value.frame === 'light') this.frame.set(value.frame);
      if (value.density === 'compact' || value.density === 'roomy') this.density.set(value.density);
      if (value.brand && HEX.test(value.brand)) this.brand.set(value.brand);
    } catch {
      // Unreadable or private mode: the defaults stay.
    }
    this.apply();
  }

  setFrame(frame: DemoFrame): void {
    this.frame.set(frame);
    this.changed();
  }

  setDensity(density: DemoDensity): void {
    this.density.set(density);
    this.changed();
  }

  /** A value that isn't a finished colour changes nothing. */
  setBrand(brand: string): void {
    if (!HEX.test(brand)) return;
    this.brand.set(brand);
    this.changed();
  }

  private changed(): void {
    this.apply();
    try {
      this.document.defaultView?.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ frame: this.frame(), density: this.density(), brand: this.brand() }),
      );
    } catch {
      // Private mode: the choice lasts until the tab closes.
    }
  }

  private apply(): void {
    const root = this.document.documentElement;
    root.dataset['lcFrame'] = this.frame();
    root.dataset['lcDensity'] = this.density();
    root.style.setProperty('--lc-brand', this.brand());
  }
}
