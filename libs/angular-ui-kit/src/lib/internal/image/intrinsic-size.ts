/**
 * The intrinsic size of a consumer's image file, written as the `<img>`
 * `width`/`height` so the browser reserves the box before the file loads.
 *
 * One rule for every input that takes such a size (`lc-logo` `srcWidth` since
 * 3.11.2, G-38; `lc-header` and `lc-sidenav` `logoSrcWidth` … and
 * `brandLogoSrcWidth` since 3.57, request 078): moved here from
 * `logo.component.ts` unchanged.
 */

/** The `width`/`height` pair written on one `<img>`; `null` writes no size attributes. */
export type IntrinsicSize = { readonly width: number; readonly height: number } | null;

/**
 * `srcWidth="160"` from a template is the number 160. A finite value > 0 is
 * rounded to whole px; `''`, `0`, negative values, `NaN`, `null` and
 * `undefined` become `undefined` (no attribute).
 */
export function toIntrinsicSize(value: number | string | null | undefined): number | undefined {
  if (value === null || value === undefined || value === '') {
    return undefined;
  }
  const px = Number(value);
  return Number.isFinite(px) && px > 0 ? Math.round(px) : undefined;
}

/** A pair only when both values are defined. */
export function intrinsicPair(width: number | undefined, height: number | undefined): IntrinsicSize {
  return width !== undefined && height !== undefined ? { width, height } : null;
}
