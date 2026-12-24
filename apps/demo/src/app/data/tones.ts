import type { Tone } from '@lifecorner/angular-ui-kit/tone';
import type { InvoiceStatus, ProjectStatus, TaskStatus, TicketPriority, TicketStatus } from './sample';

/**
 * The meaning of every status word, the same on every page: a dot (or a badge)
 * in this tone stands beside the word, so colour is never the only sign.
 */
export const PROJECT_TONE: Readonly<Record<ProjectStatus, Tone>> = {
  progress: 'info',
  planning: 'neutral',
  completed: 'success',
  delayed: 'danger',
  proposal: 'neutral',
};

export const TASK_TONE: Readonly<Record<TaskStatus, Tone>> = {
  todo: 'neutral',
  progress: 'info',
  review: 'warning',
  done: 'success',
};

/** The same meaning as the colour of a bar or a column's dot. */
export const TASK_COLOR: Readonly<Record<TaskStatus, string>> = {
  todo: 'var(--lc-signal-neutral)',
  progress: 'var(--lc-signal-info)',
  review: 'var(--lc-signal-warning)',
  done: 'var(--lc-signal-success)',
};

export const INVOICE_TONE: Readonly<Record<InvoiceStatus, Tone>> = {
  paid: 'success',
  overdue: 'danger',
  open: 'warning',
  draft: 'neutral',
};

/** The same meaning as the colour of a bar. */
export const INVOICE_COLOR: Readonly<Record<InvoiceStatus, string>> = {
  paid: 'var(--lc-signal-success)',
  overdue: 'var(--lc-signal-danger)',
  open: 'var(--lc-signal-warning)',
  draft: 'var(--lc-signal-neutral)',
};

export const TICKET_TONE: Readonly<Record<TicketStatus, Tone>> = {
  open: 'warning',
  progress: 'info',
  waiting: 'neutral',
  solved: 'success',
};

/** A project's (or an area's) colour, for the kit inputs that take a CSS colour. */
export const areaColor = (accent: number): string => `var(--lc-area-${accent})`;

/** The same meaning as the colour of a segment. */
export const PRIORITY_COLOR: Readonly<Record<TicketPriority, string>> = { high: 'var(--lc-signal-danger)', medium: 'var(--lc-signal-warning)', low: 'var(--lc-signal-neutral)' };

export const PRIORITY_TONE: Readonly<Record<TicketPriority, Tone>> = { high: 'danger', medium: 'warning', low: 'neutral' };
