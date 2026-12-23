/**
 * Which kit component appears where in the demo. One row per component of the
 * MCP manifest (`components.json`), keyed by its Storybook ID; the docs link is
 * `<id>--docs`. `scripts/guard.mjs` checks every row against the page
 * templates and Storybook's `index.json`, and fails for a manifest component
 * in neither `COVERAGE` nor `EXCLUDED`.
 */

/** A place in the demo: a page, or `shell` (the header, navigation and footer around the pages). */
export type DemoPlace = 'start' | 'overview' | 'projects' | 'detail' | 'settings' | 'components' | 'notFound' | 'shell';

export type DemoCategory = 'components' | 'editors' | 'form' | 'data-display' | 'charts' | 'feedback' | 'navigation' | 'layout';

export interface CoverageRow {
  /** Storybook ID of the component (`components-button`). */
  readonly id: string;
  /** Name as in the docs. */
  readonly name: string;
  /** What the guard looks for in the templates (a tag, or an attribute such as `lcButton`). */
  readonly selector: string;
  /** Where it appears; the first is the link target. */
  readonly places: readonly DemoPlace[];
}

/** The route of each place (below the base href). */
export const PLACE_ROUTES: Readonly<Record<DemoPlace, string>> = {
  start: '/',
  overview: '/overview',
  projects: '/projects',
  detail: '/projects/halmgrund-green-roof',
  settings: '/settings',
  components: '/components',
  notFound: '/not-found',
  shell: '/overview',
};

const row = (id: string, name: string, selector: string, ...places: DemoPlace[]): CoverageRow => ({ id, name, selector, places });

export const COVERAGE: readonly CoverageRow[] = [
  row('components-accordion', 'Accordion', 'lc-accordion', 'start'),
  row('components-accordion-group', 'Accordion Group', 'lc-accordion-group', 'start'),
  row('components-button', 'Button', 'lc-button', 'shell', 'overview', 'projects', 'settings', 'detail'),
  row('components-button-link', 'Button Link', 'lcButton', 'shell', 'start', 'notFound'),
  row('components-card', 'Card', 'lc-card', 'start', 'overview'),
  row('components-chat', 'Chat', 'lc-chat', 'detail'),
  row('components-description-list', 'Description List', 'lc-description-list', 'detail'),
  row('components-disclosure', 'Disclosure', 'lc-disclosure', 'settings'),
  row('components-icon', 'Icon', 'lc-icon', 'shell', 'overview', 'projects'),
  row('components-markdown', 'Markdown', 'lc-markdown', 'detail'),
  row('components-note', 'Note', 'lc-note', 'start', 'detail'),
  row('components-pipeline', 'Pipeline', 'lc-pipeline', 'detail'),
  row('components-split-button', 'Split Button', 'lc-split-button', 'projects'),
  row('components-treeview', 'Tree View', 'lc-tree-view', 'detail'),
  row('components-typography', 'Typography', 'lc-typography', 'start'),
  row('editors-rich-text-editor', 'Rich Text Editor', 'lc-rich-text-editor', 'settings'),
  row('form-assignment', 'Assignment', 'lc-assignment', 'projects'),
  row('form-checkbox', 'Checkbox', 'lc-checkbox', 'settings'),
  row('form-checkbox-group', 'Checkbox Group', 'lc-checkbox-group', 'settings'),
  row('form-color-picker', 'Color Picker', 'lc-color-picker', 'settings'),
  row('form-combobox', 'Combobox', 'lc-combobox', 'settings'),
  row('form-copy-field', 'Copy Field', 'lc-copy-field', 'detail'),
  row('form-date-range-picker', 'Date Range Picker', 'lc-date-range-picker', 'overview'),
  row('form-datepicker', 'Datepicker', 'lc-datepicker', 'settings'),
  row('form-email-input', 'Email Input', 'lc-email-input', 'start', 'settings'),
  row('form-file-upload', 'File Upload', 'lc-file-upload', 'detail'),
  row('form-input', 'Input', 'lc-input', 'settings', 'projects'),
  row('form-number-input', 'Number Input', 'lc-number-input', 'settings'),
  row('form-password-input', 'Password Input', 'lc-password-input', 'settings'),
  row('form-provider-button', 'Provider Button', 'lc-provider-button', 'start'),
  row('form-radio', 'Radio', 'lc-radio', 'settings'),
  row('form-radio-group', 'Radio Group', 'lc-radio-group', 'settings'),
  row('form-rating', 'Rating', 'lc-rating', 'start'),
  row('form-search-input', 'Search Input', 'lc-search-input', 'projects', 'components'),
  row('form-select', 'Select', 'lc-select', 'settings'),
  row('form-slider', 'Slider', 'lc-slider', 'settings'),
  row('form-switch', 'Switch', 'lc-switch', 'settings'),
  row('form-tag-input', 'Tag Input', 'lc-tag-input', 'settings'),
  row('form-textarea', 'Textarea', 'lc-textarea', 'settings'),
  row('form-toggle-group', 'Toggle Group', 'lc-toggle-group', 'overview'),
  row('form-verification-code-input', 'Verification Code Input', 'lc-verification-code-input', 'settings'),
  row('data-display-area-map', 'Area Map', 'lc-area-map', 'detail'),
  row('data-display-avatar', 'Avatar', 'lc-avatar', 'projects', 'detail'),
  row('data-display-avatar-group', 'Avatar Group', 'lc-avatar-group', 'start'),
  row('data-display-badge', 'Badge', 'lc-badge', 'projects'),
  row('data-display-calendar', 'Calendar', 'lc-calendar', 'overview'),
  row('data-display-chip', 'Chip', 'lc-chip', 'projects'),
  row('data-display-code-block', 'Code Block', 'lc-code-block', 'components'),
  row('data-display-dependency-viewer', 'Dependency Viewer', 'lc-dependency-viewer', 'detail'),
  row('data-display-device-frame', 'Device Frame', 'lc-device-frame', 'start'),
  row('data-display-device-frame-notes', 'Device Frame Notes', 'lc-device-frame-notes', 'start'),
  row('data-display-diff-viewer', 'Diff Viewer', 'lc-diff-viewer', 'detail'),
  row('data-display-document-viewer', 'Document Viewer', 'lc-document-viewer', 'detail'),
  row('data-display-field-group', 'Field Group', 'lc-field-group', 'settings'),
  row('data-display-filter-bar', 'Filter Bar', 'lc-filter-bar', 'projects'),
  row('data-display-gallery', 'Gallery', 'lc-gallery', 'detail'),
  row('data-display-kanban-board', 'Kanban Board', 'lc-kanban-board', 'projects'),
  row('data-display-list', 'List', 'lc-list', 'overview', 'detail', 'components'),
  row('data-display-logviewer', 'Log Viewer', 'lc-log-viewer', 'detail'),
  row('data-display-money', 'Money', 'lc-money', 'projects'),
  row('data-display-month-grid', 'Month Grid', 'lc-month-grid', 'overview'),
  row('data-display-picture', 'Picture', 'lc-picture', 'start'),
  row('data-display-stage-list', 'Stage List', 'lc-stage-list', 'detail'),
  row('data-display-state-strip', 'State Strip', 'lc-state-strip', 'overview'),
  row('data-display-status-dot', 'Status Dot', 'lc-status-dot', 'overview'),
  row('data-display-steps', 'Steps', 'lc-steps', 'detail'),
  row('data-display-table', 'Table', 'lc-table', 'projects'),
  row('data-display-timeline', 'Timeline', 'lc-timeline', 'detail'),
  row('charts-area-chart', 'Area Chart', 'lc-area-chart', 'overview'),
  row('charts-bar-chart', 'Bar Chart', 'lc-bar-chart', 'overview'),
  row('charts-donut-chart', 'Donut Chart', 'lc-donut-chart', 'overview'),
  row('charts-funnel-chart', 'Funnel Chart', 'lc-funnel-chart', 'overview'),
  row('charts-gantt-chart', 'Gantt Chart', 'lc-gantt-chart', 'detail'),
  row('charts-gauge', 'Gauge', 'lc-gauge', 'overview', 'detail'),
  row('charts-heatmap', 'Heatmap', 'lc-heatmap', 'overview'),
  row('charts-line-chart', 'Line Chart', 'lc-line-chart', 'overview'),
  row('charts-pie-chart', 'Pie Chart', 'lc-pie-chart', 'overview'),
  row('charts-progress-ring', 'Progress Ring', 'lc-progress-ring', 'overview'),
  row('charts-radar-chart', 'Radar Chart', 'lc-radar-chart', 'overview'),
  row('charts-scatter-plot', 'Scatter Plot', 'lc-scatter-plot', 'overview'),
  row('charts-sparkline', 'Sparkline', 'lc-sparkline', 'overview'),
  row('charts-stacked-bar-chart', 'Stacked Bar Chart', 'lc-stacked-bar-chart', 'overview'),
  row('charts-stat-trend', 'Stat Trend', 'lc-stat-trend', 'overview'),
  row('charts-target-bar', 'Target Bar', 'lc-target-bar', 'overview', 'projects'),
  row('charts-term-band', 'Term Band', 'lc-term-band', 'projects'),
  row('charts-waterfall-chart', 'Waterfall Chart', 'lc-waterfall-chart', 'detail'),
  row('feedback-alert', 'Alert', 'lc-alert', 'overview'),
  row('feedback-callout', 'Callout', 'lc-callout', 'start'),
  row('feedback-choice-prompt', 'Choice Prompt', 'lc-choice-prompt', 'detail'),
  row('feedback-confirmdialog', 'Confirm Dialog', 'lc-confirm-dialog', 'settings'),
  row('feedback-drawer', 'Drawer', 'lc-drawer', 'shell', 'projects'),
  row('feedback-empty-state', 'Empty State', 'lc-empty-state', 'projects', 'components'),
  row('feedback-error-display', 'Error Display', 'lc-error-display', 'notFound'),
  row('feedback-modal', 'Modal', 'lc-modal', 'start', 'projects', 'settings'),
  row('feedback-next-step-card', 'Next Step Card', 'lc-next-step-card', 'overview'),
  row('feedback-notification-center', 'Notification Center', 'lc-notification-center', 'shell'),
  row('feedback-popover', 'Popover', 'lc-popover', 'overview'),
  row('feedback-progress-bar', 'Progress Bar', 'lc-progress-bar', 'projects'),
  row('feedback-skeleton', 'Skeleton', 'lc-skeleton', 'overview'),
  row('feedback-spinner', 'Spinner', 'lc-spinner', 'overview'),
  row('feedback-toast', 'Toast', 'lc-toast', 'settings'),
  row('feedback-toast-outlet', 'Toast Outlet', 'lc-toast-outlet', 'shell'),
  row('feedback-tooltip', 'Tooltip', 'lcTooltip', 'shell', 'overview'),
  row('navigation-bottom-nav', 'Bottom Nav', 'lc-bottom-nav', 'shell'),
  row('navigation-breadcrumbs', 'Breadcrumbs', 'lc-breadcrumbs', 'detail'),
  row('navigation-command-palette', 'Command Palette', 'lc-command-palette', 'shell'),
  row('navigation-header', 'Header', 'lc-header', 'shell'),
  row('navigation-menu', 'Menu', 'lc-menu', 'projects'),
  row('navigation-pagination', 'Pagination', 'lc-pagination', 'projects'),
  row('navigation-sidenav', 'Sidenav', 'lc-sidenav', 'shell'),
  row('navigation-stepper', 'Stepper', 'lc-stepper', 'projects'),
  row('navigation-tabs', 'Tabs', 'lc-tabs', 'detail'),
  row('layout-app-shell', 'App Shell', 'lc-app-shell', 'shell'),
  row('layout-container', 'Container', 'lc-container', 'start', 'notFound'),
  row('layout-divider', 'Divider', 'lc-divider', 'start'),
  row('layout-footer', 'Footer', 'lc-footer', 'shell'),
  row('layout-hero', 'Hero', 'lc-hero', 'start'),
  row('layout-page-header', 'Page Header', 'lc-page-header', 'overview', 'projects', 'detail', 'settings', 'components'),
  row('layout-pagelayout', 'Page Layout', 'lc-page-layout', 'detail'),
  row('layout-section', 'Section', 'lc-section', 'start'),
  row('layout-spacer', 'Spacer', 'lc-spacer', 'start'),
  row('layout-splitpane', 'Split Pane', 'lc-split-pane', 'detail'),
  row('layout-stack', 'Stack', 'lc-stack', 'start'),
  row('layout-toolbar', 'Toolbar', 'lc-toolbar', 'projects'),
];

/** Manifest components the demo leaves out, each with its reason. */
export const EXCLUDED: readonly { readonly id: string; readonly name: string; readonly reason: { readonly en: string; readonly de: string } }[] = [
  {
    id: 'components-logo',
    name: 'Logo',
    reason: { en: "The kit's own brand; the sample company shows its own logo.", de: 'Die eigene Marke des Kits; die Beispielfirma zeigt ihr eigenes Logo.' },
  },
  {
    id: 'components-character',
    name: 'Character',
    reason: { en: "The kit's own brand figure; the sample company has its own figure.", de: 'Die eigene Markenfigur des Kits; die Beispielfirma hat eine eigene Figur.' },
  },
  {
    id: 'components-icon-tile',
    name: 'Icon Tile',
    reason: { en: 'New in 4.0; the demo gets it when it moves to the 4.0 look.', de: 'Neu in 4.0; die Demo bekommt sie mit dem Umstieg auf das Aussehen von 4.0.' },
  },
  {
    id: 'charts-bar-list',
    name: 'Bar List',
    reason: { en: 'New in 4.0; the demo gets it when it moves to the 4.0 look.', de: 'Neu in 4.0; die Demo bekommt sie mit dem Umstieg auf das Aussehen von 4.0.' },
  },
  {
    id: 'data-display-summary-band',
    name: 'Summary Band',
    reason: { en: 'New in 4.0; the demo gets it when it moves to the 4.0 look.', de: 'Neu in 4.0; die Demo bekommt sie mit dem Umstieg auf das Aussehen von 4.0.' },
  },
  {
    id: 'layout-action-bar',
    name: 'Action Bar',
    reason: { en: 'New in 4.0; the demo gets it when it moves to the 4.0 look.', de: 'Neu in 4.0; die Demo bekommt sie mit dem Umstieg auf das Aussehen von 4.0.' },
  },
  {
    id: 'navigation-sidenav-placeholder',
    name: 'Sidenav Placeholder',
    reason: { en: 'A stand-in while a lazy navigation loads; the demo prerenders its navigation.', de: 'Ein Platzhalter, solange eine nachgeladene Navigation lädt; die Demo rendert ihre Navigation vorab.' },
  },
];

/** The category of a row, from its Storybook ID. */
export const categoryOf = (id: string): DemoCategory => {
  const prefix = (['data-display', 'components', 'editors', 'form', 'charts', 'feedback', 'navigation', 'layout'] as const).find((p) => id.startsWith(`${p}-`));
  return prefix ?? 'components';
};
