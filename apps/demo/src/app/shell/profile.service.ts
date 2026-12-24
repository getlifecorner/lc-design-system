import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

/** The frame of the app: `brand` colours the header and the navigation, `light` keeps them light. */
export type DemoFrame = 'brand' | 'light';

/** The density: `compact` for tools (the default), `roomy` for websites. */
export type DemoDensity = 'compact' | 'roomy';

/** A sample brand colour; the kit computes its shades and checks the contrast. */
export interface DemoBrand {
  readonly id: 'petrol' | 'green' | 'clay';
  readonly hex: string;
}

/** The three sample brands. `petrol` is the sample company's own colour and the kit's default. */
export const DEMO_BRANDS: readonly DemoBrand[] = [
  { id: 'petrol', hex: '#1a6a79' },
  { id: 'green', hex: '#2f7d6d' },
  { id: 'clay', hex: '#9a4f2e' },
];

const STORAGE_KEY = 'lc-demo-profile';

/**
 * The profile of the demo app (4.0): the frame and the density go on `<html>`
 * as `data-lc-frame` and `data-lc-density`, the brand as `--lc-brand` on the
 * root. Without a stored choice nothing is written: the page shows the kit's
 * defaults, which are the sample company's; `restore()` runs after hydration.
 */
@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly document = inject(DOCUMENT);
  readonly frame = signal<DemoFrame>('brand');
  readonly density = signal<DemoDensity>('compact');
  readonly brand = signal<DemoBrand>(DEMO_BRANDS[0]);

  /** Reads the stored profile and applies it. */
  restore(): void {
    try {
      const stored = this.document.defaultView?.localStorage.getItem(STORAGE_KEY);
      if (!stored) return;
      const value = JSON.parse(stored) as { frame?: DemoFrame; density?: DemoDensity; brand?: DemoBrand['id'] };
      if (value.frame === 'brand' || value.frame === 'light') this.frame.set(value.frame);
      if (value.density === 'compact' || value.density === 'roomy') this.density.set(value.density);
      const brand = DEMO_BRANDS.find((b) => b.id === value.brand);
      if (brand) this.brand.set(brand);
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

  setBrand(id: DemoBrand['id']): void {
    this.brand.set(DEMO_BRANDS.find((b) => b.id === id) ?? DEMO_BRANDS[0]);
    this.changed();
  }

  private changed(): void {
    this.apply();
    try {
      this.document.defaultView?.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ frame: this.frame(), density: this.density(), brand: this.brand().id }),
      );
    } catch {
      // Private mode: the choice lasts until the tab closes.
    }
  }

  private apply(): void {
    const root = this.document.documentElement;
    root.dataset['lcFrame'] = this.frame();
    root.dataset['lcDensity'] = this.density();
    root.style.setProperty('--lc-brand', this.brand().hex);
  }
}
