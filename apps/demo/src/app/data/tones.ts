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

export const INVOICE_TONE: Readonly<Record<InvoiceStatus, Tone>> = {
  paid: 'success',
  overdue: 'danger',
  open: 'warning',
  draft: 'neutral',
};

export const TICKET_TONE: Readonly<Record<TicketStatus, Tone>> = {
  open: 'warning',
  progress: 'info',
  waiting: 'neutral',
  solved: 'success',
};

export const PRIORITY_TONE: Readonly<Record<TicketPriority, Tone>> = { high: 'danger', medium: 'warning', low: 'neutral' };
