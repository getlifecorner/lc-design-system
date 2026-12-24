import type { IconTileAccent } from '@lifecorner/angular-ui-kit/icon-tile';
import { costCentreList, type Text } from './sample';

/** The figures behind the reports, January to November 2026 (docs page *Sample data → Report figures*). */
export const MONTHS = 11;

/** Hours of the whole team. */
export const hours = {
  worked: [318, 326, 372, 398, 421, 410, 455, 498, 520, 486, 462],
  planned: [330, 340, 370, 400, 420, 420, 440, 480, 500, 480, 460],
} as const;

/** The share of the hours that three services take; the rest is the others. The colours are those of the cost centres. */
export const serviceShare: readonly { readonly id: string; readonly share: number; readonly accent: IconTileAccent }[] = [
  { id: 'planning', share: 0.3, accent: 4 },
  { id: 'green-roofs', share: 0.26, accent: 3 },
  { id: 'garden-care', share: 0.22, accent: 2 },
];

/** Booked hours of each service in percent of the planned ones, in the order of `services`. */
export const load = [85, 60, 70, 55, 30, 75] as const;

export interface CostSeries {
  /** The cost centre, or `rest` for the small ones together. */
  readonly id: string;
  readonly name: Text;
  readonly accent: IconTileAccent;
  /** Whole euros per month. Their sums are the "actual" figures of the cost centres. */
  readonly months: readonly number[];
}

/** The largest first. */
const COSTS: readonly (readonly [id: string, months: readonly number[]])[] = [
  ['4713', [3000, 4000, 7000, 9300, 10000, 11000, 11500, 11500, 18000, 17000, 16000]],
  ['4711', [2000, 2400, 5000, 7000, 7500, 7000, 7000, 7000, 8000, 9000, 10000]],
  ['4716', [1400, 2000, 4000, 6000, 7000, 7000, 7000, 8000, 8000, 8000, 8000]],
  ['4712', [5700, 5000, 5000, 4000, 4000, 3500, 3500, 4000, 5000, 6000, 7000]],
  ['4719', [3400, 3400, 3400, 3400, 3400, 3400, 3400, 3400, 3400, 3400, 3400]],
];
const REST = [8100, 8000, 9000, 9000, 10000, 10000, 11000, 11000, 11000, 10000, 10000];

export const costSeries: readonly CostSeries[] = [
  ...COSTS.map(([id, months]) => {
    const { name, accent } = costCentreList.find((centre) => centre.id === id)!;
    return { id, name, accent, months };
  }),
  { id: 'rest', name: { en: 'Others', de: 'Andere' }, accent: 0, months: REST },
];

/** Hours on site, Monday to Friday, in the calendar weeks 44 to 47. */
export const onSite = [
  [24, 30, 18, 38, 10],
  [20, 36, 26, 30, 14],
  [30, 26, 32, 42, 8],
  [12, 28, 18, 14, 6],
] as const;

/** Square metres and hours of each project, in the order of `projects`. */
export const areaAndHours = [
  { area: 420, hours: 380 },
  { area: 260, hours: 120 },
  { area: 180, hours: 210 },
  { area: 640, hours: 450 },
  { area: 90, hours: 20 },
] as const;

/** From the first talk to the finished project. */
export const pipeline = [6, 5, 4, 1] as const;

/** The nights of 10 to 16 November: how the irrigation ran, and what went wrong. */
export const nights: readonly { readonly tone: 'success' | 'warning' | 'danger'; readonly fault?: Text }[] = [
  { tone: 'success' },
  { tone: 'success' },
  { tone: 'warning', fault: { en: 'Ran twice', de: 'Lief zweimal' } },
  { tone: 'success' },
  { tone: 'success' },
  { tone: 'danger', fault: { en: 'No water pressure', de: 'Kein Wasserdruck' } },
  { tone: 'success' },
];

/** The last six months of the four figures on top (the budget in thousands of euros). */
export const trends = {
  budget: [248, 262, 271, 280, 296, 308.6],
  invoices: [2, 3, 3, 4, 3, 4],
  tasks: [12, 11, 11, 10, 10, 9],
  tickets: [5, 6, 5, 6, 7, 6],
} as const;
