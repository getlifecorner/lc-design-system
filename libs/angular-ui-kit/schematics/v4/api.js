/**
 * What changed in the API from 3.x to 4.0: elements, inputs, outputs, slots, types.
 * Data only; `templates.js` and `code.js` apply it.
 *
 * A rule for an input or a property:
 *   to      the new name (left out: the name stays)
 *   once    two old inputs became `to`: this one is dropped when the element sets the other one too
 *   values  old value to new value; a value that isn't listed stays
 *   split   old value to a set of attributes: `danger: { tone: 'danger' }`
 *   else    with `split` and a condition: what a value stands for whose set doesn't name the attribute
 *   flag    a boolean that became a value of another input: `{ to, on, off }`
 *   unless  with `flag`: the 3.x input that switched this one off
 *   wins    in 3.x this one came before the input or property it becomes, so it replaces that one
 *   into    the input that takes this one as its key `key`; `defaults` fills the keys nobody set
 *   objects the interface of the objects in the value
 *   keys    old key to new key of an object literal in the value
 *   tell    what to do, per old value that has no successor
 *   gone    the input has no successor; the text says what to do, '' drops it silently
 */

/** One word for meaning: `tone` with these values, everywhere. */
const STATUS = { error: 'danger', default: 'neutral', secondary: 'neutral' };
const tone = (values = STATUS) => ({ to: 'tone', values });
const badgeTone = { to: 'badgeTone', values: STATUS };

/** Sides that follow the reading direction. */
const SIDES = { left: 'start', right: 'end' };
const CHEVRON = { leading: 'start', trailing: 'end' };
const PRIORITY_WORDS = { low: 'Low', high: 'High', urgent: 'Urgent' };

const BUTTON_VARIANT = {
  split: {
    danger: { tone: 'danger' },
    warning: { tone: 'warning' },
    info: { tone: 'info' },
    inverse: { variant: 'primary' },
    'inverse-outline': { variant: 'outline' },
    'inverse-ghost': { variant: 'ghost' },
  },
  /** Values that were made for a dark ground: the ground says so itself since 4.0. */
  onBand: ['inverse', 'inverse-outline', 'inverse-ghost'],
};
const BUTTON = { variant: BUTTON_VARIANT, tone: { split: { neutral: {} } } };

/** The action of a list's rows: a button with input names of its own, `ghost` by default. */
const LIST_ACTION_VARIANT = {
  split: {
    danger: { actionVariant: 'primary', actionTone: 'danger' },
    warning: { actionVariant: 'primary', actionTone: 'warning' },
    info: { actionVariant: 'primary', actionTone: 'info' },
    inverse: { actionVariant: 'primary' },
    'inverse-outline': { actionVariant: 'outline' },
    'inverse-ghost': { actionVariant: 'ghost' },
  },
};

const CHIP_VARIANT = {
  split: {
    default: {},
    primary: { tone: 'primary' },
    success: { tone: 'success' },
    warning: { tone: 'warning' },
    error: { tone: 'danger' },
    info: { tone: 'info' },
  },
};

const STATUS_DOT = { done: 'success', run: 'primary', wait: 'warning', blocked: 'danger', open: 'neutral', critical: 'danger', low: 'neutral' };
const STATE_LABELS = { keys: { error: 'danger' } };
const TREND_LABELS = { keys: { positive: 'success', negative: 'danger' } };
const TREND = { positive: 'success', negative: 'danger' };
const CARD_VARIANT = { elevated: 'outlined', raised: 'outlined', dashed: 'muted' };

/** An entry had `state` and `color`, and the state came first. */
const TIMELINE_STATE = {
  split: { failed: { tone: 'danger' }, success: { tone: 'success' }, pending: { tone: 'neutral' }, running: { tone: 'primary', running: true } },
  wins: true,
};
const LOADING = { to: 'loading' };

/** Interfaces of the kit whose properties changed. */
const OBJECTS = {
  BottomNavBadge: { variant: tone() },
  BreadcrumbItem: { url: { to: 'href' } },
  CalendarEvent: { color: tone() },
  ChatMessage: { status: tone({ error: 'danger', default: undefined }) },
  ChoicePromptDecision: { optionId: { to: 'value' } },
  ChoicePromptOption: { id: { to: 'value' } },
  CommandPaletteGroup: { emptyText: { to: 'emptyMessage' }, items: { objects: 'CommandPaletteItem' } },
  CommandPaletteItem: { badgeVariant: badgeTone },
  ConfirmOptions: { variant: tone({ default: 'primary', destructive: 'danger' }), buttonSize: { to: 'actionSize' } },
  DependencyNode: { status: tone({ default: 'neutral', active: 'primary', error: 'danger' }) },
  DescriptionListItem: { badgeVariant: badgeTone, statusTone: { values: STATUS_DOT } },
  GanttTask: { color: tone() },
  HeaderContextBadge: { variant: tone() },
  ItemRowState: { busy: LOADING },
  KanbanCard: { priority: { values: { critical: 'urgent' } } },
  KanbanColumn: { cards: { objects: 'KanbanCard' } },
  ListItem: { badgeVariant: badgeTone, busy: LOADING },
  MenuItem: { variant: tone({ default: 'neutral' }), badgeVariant: badgeTone, busy: LOADING },
  NavigationItem: { badge: { objects: 'NavigationItemBadge' }, busy: LOADING },
  NavigationItemBadge: { variant: tone() },
  Notification: { type: tone(), priority: { values: { normal: 'medium' } } },
  StateStripSegment: { state: tone() },
  StateStripLabels: { error: { to: 'danger' } },
  StatTrendLabels: { positive: { to: 'success' }, negative: { to: 'danger' } },
  TableAction: { key: { to: 'id' }, variant: BUTTON_VARIANT },
  TableColumn: { bar: { objects: 'TableColumnBar' } },
  TableColumnBar: { tone: { values: STATUS } },
  TermMarker: { tone: { values: STATUS } },
  TimelineItem: { badgeVariant: badgeTone, color: tone(), state: TIMELINE_STATE },
  Toast: { variant: tone() },
  ToastOptions: { variant: tone() },
  ToggleOption: { dot: { values: { error: 'danger' } } },
};

const LOCALE = 'was German without `locale`; now it follows the language of the page (`<html lang>`), and English is the default. Set `locale`';

/** An input that no one needs any more. */
const DROPPED = { gone: '' };
const REQUIRED_LABEL = { requiredAriaLabel: DROPPED };
const RADIO_IN_A_FORM = 'a single radio is no form field any more; put the binding on `lc-radio-group`, its value is the `value` of the chosen radio';
const COMBOBOX_IN_A_FORM = "the form's value is the option's `value` now (a string, with `multiple` a list of them), no longer the option object";
const COMBOBOX_VALUE_CHANGE = "gives the option's `value` now (a string, with `multiple` a list of them); the option object comes with `(optionSelect)`";

/** Three components that only repeated a bigger one. */
const ERROR_DISPLAY = 'the message is an `lc-alert` with `tone="danger"`, `title` and `message` now; map error codes to texts in the app, and use `ToastService` for a message that leaves by itself';
const FIELD_GROUP = 'a label with its value is an item of `lc-description-list`; content of your own stands in an `lc-card`';
const AREA_MAP = 'the area map left the kit: show an `lc-card` for each state with its `lc-chip`s, or take the component over from 3.65';
const STAGE_LIST = 'an `lc-bar-list` shows the stages: `stages` is `items`, `hint` is `description`, `showBar` is `showBars`, and `clickable` with `(stageClick)` is `selectable` with `[(selected)]`';

/** The colours of a hero are a tone or one of the six accents now. */
const HERO_COLOR = {
  split: {
    secondary: { color: 'neutral' },
    'accent-orange': { color: 'primary', accent: 2 },
    'accent-purple': { color: 'primary', accent: 3 },
    'accent-violet': { color: 'primary', accent: 3 },
  },
  else: { accent: 0 },
};
const INPUT_TYPE = {
  tell: { number: 'a number is an `lc-number-input` now', password: 'a password is an `lc-password-input` now' },
};

/**
 * Elements of the kit.
 *   element   the new selector
 *   inputs    rules per input
 *   outputs   old name to new name (two-way bindings follow `inputs`), `{ to, part }`: `$event` is a part of the new one,
 *             or `{ note }`: the name stays, its value changed
 *   pair      the flag `error` with the text `errorMessage` became the text `error` and the flag `invalid`
 *   form      tell when a form directive (`formControl`, `ngModel`, …) sits on the element
 *   add       attributes that keep the 3.x look, unless the element sets them
 *   gone      the element left the kit; what to do
 *   language  tell when none of `unless` is set, or which of the `labels` (name to the old German text) aren't
 */
const COMPONENTS = {
  'lc-accordion': { inputs: { chevronPosition: { values: CHEVRON } } },
  'lc-alert': { inputs: { variant: tone(), surface: { values: { tint: 'card' } } } },
  'lc-app-shell': {
    inputs: { horizon: { gone: '' }, horizonPlacement: { gone: '' } },
    slots: { 'shell-horizon-figure': 'the horizon left the kit; put your own block into `[shell-end]`' },
  },
  'lc-area-map': { gone: AREA_MAP },
  'lc-badge': { inputs: { variant: tone() } },
  'lc-bar-chart': { inputs: { targetLegend: { to: 'targetLabel', once: true } } },
  'lc-breadcrumbs': { inputs: { items: { objects: 'BreadcrumbItem' } } },
  'lc-bottom-nav': { inputs: { moreBadge: { objects: 'BottomNavBadge' } } },
  'lc-button': { inputs: BUTTON },
  'a[lcButton]': { inputs: BUTTON },
  'lc-calendar': {
    inputs: { events: { objects: 'CalendarEvent' } },
    language: { unless: ['locale', 'labels'], message: LOCALE },
  },
  'lc-callout': {
    element: 'lc-alert',
    inputs: { variant: tone(), dismissAriaLabel: { to: 'closeAriaLabel' } },
  },
  'lc-card': { inputs: { badgeVariant: badgeTone, variant: { values: CARD_VARIANT } } },
  'lc-character': { gone: 'the character left the kit; take the component and its pictures over from 3.65' },
  'lc-chat': {
    inputs: { bordered: { to: 'framed' }, messages: { objects: 'ChatMessage' } },
    language: {
      labels: {
        placeholder: 'Nachricht eingeben…',
        inputLabel: 'Nachricht',
        attachAriaLabel: 'Datei anhängen',
        removeAttachmentAriaLabel: 'Entfernen:',
        statusSuccessLabel: 'Erfolg:',
        statusWarningLabel: 'Warnung:',
        statusErrorLabel: 'Fehler:',
      },
    },
  },
  'lc-checkbox': { pair: true },
  'lc-chip': { inputs: { variant: CHIP_VARIANT } },
  'lc-choice-prompt': {
    inputs: { options: { objects: 'ChoicePromptOption' } },
    language: { labels: { customToggleLabel: 'Eigene Antwort …', submitLabel: 'Übernehmen', recommendedLabel: 'Empfehlung' } },
  },
  'lc-color-picker': { outputs: { colorChange: 'valueChange' } },
  'lc-combobox': {
    inputs: { selectedValue: { to: 'value' } },
    outputs: { selectedValueChange: 'valueChange', valueChange: { note: COMBOBOX_VALUE_CHANGE } },
    form: COMBOBOX_IN_A_FORM,
  },
  'lc-command-palette': { inputs: { groups: { objects: 'CommandPaletteGroup' } } },
  'lc-confirm-dialog': { inputs: { variant: tone({ default: 'primary', destructive: 'danger' }) } },
  // `noPadding` came first and switched `paddingY` off, too.
  'lc-container': { inputs: { paddingY: { flag: { to: 'spacing', on: 'md', off: 'none' }, unless: 'noPadding' } } },
  'lc-copy-field': { inputs: { layout: DROPPED } },
  'lc-date-range-picker': { outputs: { rangeChange: 'valueChange' }, language: { unless: ['locale'], message: LOCALE } },
  'lc-datepicker': { pair: true },
  'lc-dependency-viewer': {
    inputs: { root: { objects: 'DependencyNode' }, autoFit: { flag: { to: 'fitMode', on: 'contain', off: 'none' } } },
  },
  'lc-description-list': { inputs: { items: { objects: 'DescriptionListItem' } } },
  'lc-disclosure': {
    element: 'lc-accordion',
    inputs: { summary: { to: 'title' }, open: { to: 'expanded', boolean: true } },
  },
  'lc-disclosure-group': { element: 'lc-accordion-group', add: { variant: 'outlined', '[multiple]': 'true' } },
  // The body had no padding in 3.x, so the content has its own.
  'lc-drawer': { inputs: { surface: { gone: '' } }, add: { bodyPadding: 'none' } },
  'lc-error-display': { gone: ERROR_DISPLAY },
  'lc-field-group': { gone: FIELD_GROUP },
  'lc-file-upload': {
    inputs: { typeRejectedLabel: { into: 'rejectionLabels', key: 'type' }, sizeRejectedLabel: { into: 'rejectionLabels', key: 'size' } },
  },
  // The names are the rows now, and the chart is as wide as its container and as high as its rows.
  'lc-funnel-chart': { inputs: { width: DROPPED, height: DROPPED, showLabels: DROPPED, orientation: DROPPED } },
  'lc-gantt-chart': {
    inputs: { tasks: { objects: 'GanttTask' } },
    language: { unless: ['locale', 'labelsHeader'], message: LOCALE },
  },
  'lc-gauge': { inputs: { color: tone() } },
  'lc-header': { inputs: { contextBadge: { objects: 'HeaderContextBadge' }, userMenuItems: { objects: 'MenuItem' } } },
  'lc-hero': { inputs: { color: HERO_COLOR } },
  'lc-input': { inputs: { ...REQUIRED_LABEL, type: INPUT_TYPE } },
  'lc-kanban-board': { inputs: { columns: { objects: 'KanbanColumn' } } },
  'lc-list': { inputs: { items: { objects: 'ListItem' }, actionVariant: LIST_ACTION_VARIANT } },
  'lc-markdown': { language: { when: ['highlightChanges', 'previousContent'], labels: { changedMarkerLabel: '(geändert)', changedSummaryOneLabel: 'Abschnitt geändert', changedSummaryManyLabel: 'Abschnitte geändert' } } },
  'lc-menu': { inputs: { items: { objects: 'MenuItem' }, busyLabel: { to: 'loadingLabel', once: true } } },
  'lc-modal': { inputs: { surface: { gone: '' } } },
  'lc-next-step-card': {
    inputs: { titleTag: { split: { div: {}, h2: { headingLevel: 2 }, h3: { headingLevel: 3 } } } },
  },
  'lc-notification-center': {
    inputs: {
      notifications: { objects: 'Notification' },
      lowPriorityLabel: { into: 'priorityLabels', key: 'low', defaults: PRIORITY_WORDS },
      highPriorityLabel: { into: 'priorityLabels', key: 'high', defaults: PRIORITY_WORDS },
      urgentPriorityLabel: { into: 'priorityLabels', key: 'urgent', defaults: PRIORITY_WORDS },
    },
    language: { unless: ['locale'], message: 'wrote dates in German without `dateLocale`; now they follow the language of the page. Set `locale`' },
  },
  'lc-page-header': { inputs: { size: { values: { title: 'default' } } } },
  'lc-pie-chart': { element: 'lc-donut-chart', add: { '[thickness]': '1' } },
  'lc-progress-bar': {
    inputs: { color: tone(), variant: { gone: 'the round bar is `lc-progress-ring` now', values: { linear: undefined } } },
  },
  'lc-progress-ring': { inputs: { color: tone(), showLabel: { to: 'showValue' } } },
  'lc-radio': { pair: true, form: RADIO_IN_A_FORM },
  'lc-rating': { outputs: { ratingChange: 'valueChange' } },
  'lc-rich-text-editor': { outputs: { contentChange: 'valueChange' } },
  'lc-section': {
    inputs: {
      background: { values: { gray: 'sunken', secondary: 'sunken', primary: 'selected' } },
      noPaddingY: { flag: { to: 'spacing', on: 'none', off: 'md' }, wins: true },
    },
  },
  'lc-select': { pair: true },
  'lc-sidenav': { inputs: { items: { objects: 'NavigationItem' }, railItems: { objects: 'NavigationItem' } } },
  'lc-sidenav-placeholder': { inputs: { items: { objects: 'NavigationItem' } } },
  'lc-sparkline': { inputs: { color: tone(), curve: { split: { linear: { smooth: false }, smooth: {} }, else: { smooth: true } } } },
  'lc-stage-list': { gone: STAGE_LIST },
  'lc-split-button': { inputs: { ...BUTTON, items: { objects: 'MenuItem' } } },
  'lc-stat-trend': { inputs: { sentiment: tone(TREND), sparklineColor: { to: 'sparklineTone', values: STATUS }, labels: TREND_LABELS } },
  'lc-state-strip': { inputs: { segments: { objects: 'StateStripSegment' }, stateLabels: STATE_LABELS } },
  'lc-status-dot': { inputs: { tone: { values: STATUS_DOT } } },
  'lc-switch': { inputs: { variant: tone(), labelPosition: { values: SIDES } } },
  'lc-tab': { inputs: { badgeVariant: badgeTone } },
  'lc-tabs': { inputs: { selectedIndexInput: { to: 'selectedIndex' } } },
  'lc-table': {
    inputs: { actions: { objects: 'TableAction' }, columns: { objects: 'TableColumn' }, headStyle: DROPPED },
    language: { when: ['treeColumn'], labels: { expandRowAriaLabel: 'Aufklappen:', collapseRowAriaLabel: 'Einklappen:' } },
  },
  'lc-target-bar': { inputs: { tone: { values: STATUS }, forecastTone: { values: STATUS } } },
  'lc-term-band': { inputs: { tone: { values: STATUS }, markers: { objects: 'TermMarker' } } },
  // The bar takes the density around it; the attribute sets it for one bar, as for any element.
  'lc-toolbar': { inputs: { density: { split: { compact: { 'data-lc-density': 'compact' }, cosy: {}, comfortable: { 'data-lc-density': 'roomy' } } } } },
  'lc-textarea': { pair: true, inputs: REQUIRED_LABEL },
  'lc-timeline': { inputs: { items: { objects: 'TimelineItem' } } },
  'lc-toggle-group': { inputs: { options: { objects: 'ToggleOption' }, touchTarget: DROPPED } },
  'lc-typography': { inputs: { color: { values: { error: 'danger' } }, align: { values: SIDES } } },
  'lc-verification-code-input': { inputs: { autoSubmit: DROPPED } },
};

/** Inputs that only got another name: one word for one thing in every component. */
const RENAMED_INPUTS = {
  'lc-accordion-group': { multi: 'multiple' },
  'lc-app-page': { asideLabelledby: 'asideLabelledBy', busy: 'loading' },
  'lc-avatar': { ring: 'showRing' },
  'lc-avatar-group': { max: 'maxItems', ring: 'showRing' },
  'lc-bar-chart': { noDataLabel: 'emptyMessage' },
  'lc-chat': { isStreaming: 'streaming', maxFileSize: 'maxSizeBytes', stopLabel: 'stopAriaLabel' },
  'lc-checkbox': { helpText: 'helperText', id: 'controlId' },
  'lc-checkbox-group': { helpText: 'helperText', requiredIndicator: 'showRequiredIndicator' },
  'lc-choice-prompt': { busy: 'loading', promptLabel: 'ariaLabel' },
  'lc-combobox': { requiredIndicator: 'showRequiredIndicator' },
  'lc-confirm-dialog': { buttonSize: 'actionSize' },
  'lc-container': { noPadding: 'noPaddingX' },
  'lc-dependency-viewer': { resetZoomLabel: 'resetZoomAriaLabel', zoomInLabel: 'zoomInAriaLabel', zoomOutLabel: 'zoomOutAriaLabel' },
  'lc-description-list': { leaders: 'showLeaders' },
  'lc-drawer': { closeOnOverlayClick: 'closeOnBackdropClick', hasOverlay: 'showBackdrop', heading: 'title' },
  'lc-email-input': { requiredIndicator: 'showRequiredIndicator' },
  'lc-empty-state': { heading: 'title' },
  'lc-header': { homeAriaLabel: 'brandAriaLabel', homeHref: 'brandHref', homeLink: 'brandLink' },
  'lc-hero': { grid: 'showGrid' },
  'lc-input': {
    charCountAnnounceThreshold: 'characterCountAnnounceThreshold',
    charCountRemainingLabel: 'characterCountRemainingLabel',
    iconAfter: 'iconEnd',
    iconBefore: 'iconStart',
    requiredIndicator: 'showRequiredIndicator',
    showCharCount: 'showCharacterCount',
  },
  'lc-list': { busyLabel: 'loadingLabel' },
  'lc-log-viewer': { searchQuery: 'query' },
  'lc-logo': { colorMode: 'theme' },
  'lc-menu': { isOpen: 'open' },
  'lc-month-grid': { legend: 'showLegend' },
  'lc-next-step-card': { cardTitle: 'title' },
  'lc-notification-center': { dateLocale: 'locale', showTimestamp: 'showTimestamps' },
  'lc-page-header': { level: 'headingLevel' },
  'lc-pagination': { infoText: 'infoLabel', nextAriaLabel: 'nextPageAriaLabel', previousAriaLabel: 'previousPageAriaLabel' },
  'lc-password-input': { requiredIndicator: 'showRequiredIndicator' },
  'lc-progress-bar': { showLabel: 'showValue' },
  'lc-provider-button': { appearance: 'theme' },
  'lc-radar-chart': { size: 'height' },
  'lc-radio': { helpText: 'helperText', id: 'controlId' },
  'lc-radio-group': { helpText: 'helperText', requiredIndicator: 'showRequiredIndicator' },
  'lc-rich-text-editor': { requiredIndicator: 'showRequiredIndicator' },
  'lc-search-input': { inputId: 'controlId' },
  'lc-select': { noOptionsLabel: 'emptyMessage', requiredIndicator: 'showRequiredIndicator' },
  'lc-sidenav': { busyLabel: 'loadingLabel', hasOverlay: 'showBackdrop', isOpen: 'open' },
  'lc-sidenav-placeholder': { isOpen: 'open' },
  'lc-split-pane': { separatorLabel: 'separatorAriaLabel' },
  'lc-stack': { direction: 'orientation' },
  'lc-stat-trend': { iconPlacement: 'iconPosition' },
  'lc-switch': { describedBy: 'ariaDescribedBy', helpText: 'helperText' },
  'lc-table': { emptyText: 'emptyMessage' },
  'lc-tag-input': { removeTagAriaLabel: 'removeAriaLabel', requiredIndicator: 'showRequiredIndicator' },
  'lc-target-bar': { emptyText: 'emptyMessage' },
  'lc-textarea': { requiredIndicator: 'showRequiredIndicator' },
  'lc-timeline': { scrollLabel: 'regionLabel' },
  'lc-toggle-group': { selected: 'value' },
  'lc-typography': { noWrap: 'truncate' },
  'lc-verification-code-input': { hint: 'helperText', requiredIndicator: 'showRequiredIndicator' },
  'th[lcSortableHead]': { busy: 'loading' },
};

/** Events that got another name: a part and a verb, or `<name>Change` for a two-way value. */
const RENAMED_OUTPUTS = {
  'lc-bottom-nav': { reselect: 'itemReselect' },
  'lc-card': { cardClick: 'clicked' },
  'lc-chip': { chipClick: 'clicked', remove: 'removed' },
  'lc-choice-prompt': { secondaryAction: 'secondaryActionClick' },
  'lc-combobox': { created: 'optionCreate', optionSelected: 'optionSelect' },
  'lc-datepicker': { dateChange: 'valueChange', stringValueChange: 'valueChange' },
  'lc-email-input': { blurred: 'touch', enterPressed: 'enterPress' },
  'lc-file-upload': { fileRejected: 'fileReject', filesSelected: 'filesSelect', imageRemoved: 'imageRemove' },
  'lc-input': { blurred: 'touch', enterPressed: 'enterPress' },
  'lc-kanban-board': { cardMoved: 'cardMove' },
  'lc-modal': { backdropClicked: 'backdropClick', modalClosed: 'closed', modalOpened: 'opened' },
  'lc-notification-center': { notificationAction: 'notificationActionClick' },
  'lc-number-input': { stringValueChange: 'valueChange' },
  'lc-select': { selectionChange: 'valueChange' },
  'lc-sidenav': { expandRequested: 'expandRequest', itemClicked: 'itemClick', itemAction: { to: 'itemActionClick', part: 'item' } },
  'lc-stepper': { stepChange: 'activeStepChange' },
  'lc-table': { sort: 'sortChange' },
  'lc-tag-input': { tagAdded: 'tagAdd', tagRemoved: 'tagRemove' },
  'lc-toggle-group': { selectedChange: 'valueChange', selectionChange: 'valueChange' },
  'lc-verification-code-input': { complete: 'completed' },
};

for (const [element, names] of Object.entries(RENAMED_INPUTS)) {
  const component = (COMPONENTS[element] ??= {});
  component.inputs = { ...Object.fromEntries(Object.entries(names).map(([old, to]) => [old, { to }])), ...component.inputs };
}
for (const [element, names] of Object.entries(RENAMED_OUTPUTS)) {
  const component = (COMPONENTS[element] ??= {});
  component.outputs = { ...names, ...component.outputs };
}

/** `variant="circular"` of the bar became the ring. */
const CIRCULAR_BAR = {
  element: 'lc-progress-ring',
  inputs: { color: tone(), variant: { gone: '' }, showLabel: { to: 'showValue' }, inline: { gone: '' } },
  add: { '[showValue]': 'false' },
};

/** Attributes on any element. */
const ATTRIBUTES = { 'hero-surface': { class: 'lc-surface' } };

/** Elements that are a dark band for the controls inside them. */
const BANDS = ['lc-hero', 'lc-summary-band', 'lc-footer'];

/** Exported names. */
const EXPORTS = {
  AlertVariant: 'AlertTone',
  BadgeVariant: 'BadgeTone',
  CalloutComponent: 'AlertComponent',
  CalloutVariant: 'AlertTone',
  ChatMessageStatus: 'ChatMessageTone',
  ConfirmDialogVariant: 'ConfirmDialogTone',
  DependencyNodeStatus: 'DependencyNodeTone',
  DisclosureComponent: 'AccordionComponent',
  DisclosureGroupComponent: 'AccordionGroupComponent',
  DisclosureGroupVariant: 'AccordionGroupVariant',
  DisclosureHeadingLevel: 'AccordionHeadingLevel',
  DisclosureSize: 'AccordionSize',
  DisclosureVariant: 'AccordionVariant',
  GaugeColor: 'GaugeTone',
  MarkdownLinkClick: 'MarkdownLinkClickEvent',
  MonthGridClick: 'MonthGridClickEvent',
  NotificationType: 'NotificationTone',
  PieChartComponent: 'DonutChartComponent',
  PieChartSize: 'DonutChartSize',
  PieSegment: 'DonutSegment',
  ProgressBarColor: 'ProgressBarTone',
  ProgressBarFillColor: 'ProgressBarTone',
  ProgressRingColor: 'ProgressRingTone',
  ProgressRingFillColor: 'ProgressRingTone',
  ProviderButtonAppearance: 'ProviderButtonTheme',
  SparklineColor: 'SparklineTone',
  StackDirection: 'StackOrientation',
  StatTrendIconPlacement: 'StatTrendIconPosition',
  StatTrendSentiment: 'StatTrendTone',
  StateStripState: 'StateStripTone',
  StepsItem: 'StepsStep',
  ToastConfig: 'ToastOptions',
  ToastVariant: 'ToastTone',
  'ɵavatarInitials': 'avatarInitials',
};

const CHARACTER = 'the character left the kit; take it over from 3.65';
const CHARACTER_EXPORTS = [
  'CharacterColorMode', 'CharacterComponent', 'CharacterDrawing', 'CharacterLoading', 'CharacterPose', 'CharacterSize', 'CharacterSvgPair',
  'CHARACTER_POSES', 'LC_CHARACTER_BASE_PATH', 'CHARACTER_SVG',
  ...['ALL_DONE', 'CALM', 'COMFORTS', 'CONNECTION_PAUSED', 'CONNECTS', 'DISCOVERED', 'HAPPY', 'HELLO', 'IN_HIS_CORNER', 'LOOKS_AHEAD', 'PEEKS_AROUND_CORNER',
    'RESTING', 'SEE_YOU', 'SHOWS_THE_WAY', 'THINKING', 'WELCOMES_MEMBER'].map((pose) => `CHARACTER_SVG_${pose}`),
];

/** Exported names without a successor. */
const EXPORTS_GONE = {
  ...Object.fromEntries(CHARACTER_EXPORTS.map((name) => [name, CHARACTER])),
  AppShellHorizonPlacement: 'the horizon left the kit',
  AreaMapArea: AREA_MAP,
  AreaMapComponent: AREA_MAP,
  AreaMapGroup: AREA_MAP,
  AreaMapPlacement: AREA_MAP,
  CopyFieldLayout: 'the label stands above the field, as on every field',
  ErrorDisplayComponent: ERROR_DISPLAY,
  ErrorSeverity: ERROR_DISPLAY,
  FieldGroupComponent: FIELD_GROUP,
  StageItem: STAGE_LIST,
  StageListComponent: STAGE_LIST,
  StageListSize: STAGE_LIST,
  DrawerSurface: 'every panel is `--lc-surface` now',
  ModalSurface: 'every dialog is `--lc-surface` now',
  NextStepCardTitleTag: '`headingLevel` takes the number of the level, `NextStepCardHeadingLevel`',
  ProgressBarVariant: 'the round bar is `lc-progress-ring` now',
  SparklineCurve: '`smooth` is a boolean now',
  TableHeadStyle: 'the head has one look now, as it is written',
  TimelineItemState: 'an entry has `tone` and `running` now',
};

/** The token values as constants, which the entry `tokens` and the primary entry exported. */
const TOKENS = {
  names: new RegExp(
    '^(?:Color(?:Primary|Secondary|Neutral|Success|Error|Warning|Info|Accent|Member|Surface|Background|Sidebar|Text)\\w*|Spacing\\d\\w*' +
      '|Typography(?:Font|LineHeight)\\w+|Elevation\\d|BorderRadius\\w+|Animation(?:Duration|Easing)\\w+|Size(?:Interactive|MinTouch|ContentMax)\\w+)$',
  ),
  message: 'the token constants left the kit; read the custom property (`var(--…)`, in code `getComputedStyle`) or keep the value in the app',
};

/** Entry points that moved; `null`: gone. */
const ENTRIES = {
  '@lifecorner/angular-ui-kit/callout': '@lifecorner/angular-ui-kit/alert',
  '@lifecorner/angular-ui-kit/disclosure': '@lifecorner/angular-ui-kit/accordion',
  '@lifecorner/angular-ui-kit/pie-chart': '@lifecorner/angular-ui-kit/donut-chart',
  '@lifecorner/angular-ui-kit/area-map': null,
  '@lifecorner/angular-ui-kit/character': null,
  '@lifecorner/angular-ui-kit/character-svg': null,
  '@lifecorner/angular-ui-kit/error-display': null,
  '@lifecorner/angular-ui-kit/field-group': null,
  '@lifecorner/angular-ui-kit/stage-list': null,
  '@lifecorner/angular-ui-kit/tokens': null,
};

/** Values of a type's string literals, by the name of the type. `*`: every other tone type of the kit. */
const TYPE_VALUES = {
  '*': { ...STATUS, ...SIDES, critical: 'urgent' },
  AccordionChevronPosition: CHEVRON,
  ButtonVariant: {},
  ButtonTone: {},
  CardVariant: CARD_VARIANT,
  ChipVariant: { default: 'soft' },
  ConfirmDialogTone: { default: 'primary', destructive: 'danger' },
  DependencyNodeTone: { default: 'neutral', active: 'primary', error: 'danger' },
  NotificationPriority: { normal: 'medium' },
  PageHeaderSize: { title: 'default' },
  SectionBackground: { gray: 'sunken', secondary: 'sunken', primary: 'selected' },
  StatTrendTone: TREND,
  StatusDotTone: STATUS_DOT,
  StepState: { active: 'current', completed: 'complete' },
};

/** Classes in the markup that a stylesheet may read. */
const CLASSES = {
  'lc-disclosure-group': 'lc-accordion-group',
  'lc-disclosure__summary': 'lc-accordion__header',
  'lc-disclosure__heading': 'lc-accordion__title',
  'lc-disclosure__chevron': 'lc-accordion__icon',
  'lc-disclosure__body': 'lc-accordion__body',
  'lc-disclosure': 'lc-accordion',
  'lc-callout__dismiss': 'lc-alert__close',
  'lc-callout': 'lc-alert',
  'lc-alert--error': 'lc-alert--danger',
  'lc-badge--default': 'lc-badge--neutral',
  'lc-badge--error': 'lc-badge--danger',
  'lc-toast--error': 'lc-toast--danger',
  'lc-switch--secondary': 'lc-switch--neutral',
  'lc-list__badge--default': 'lc-list__badge--neutral',
  'lc-table__bar-fill--error': 'lc-table__bar-fill--danger',
  'timeline__marker--error': 'timeline__marker--danger',
  'lc-pie-chart__svg': 'lc-donut-chart__svg',
  'lc-pie-chart__segment': 'lc-donut-chart__segment',
  'lc-pie-chart__legend': 'lc-donut-chart__legend',
  'lc-pie-chart': 'lc-donut-chart',
  'lc-stepper__step--active': 'lc-stepper__step--current',
  'lc-stepper__step--completed': 'lc-stepper__step--complete',
  'lc-stepper__connector--completed': 'lc-stepper__connector--complete',
  'lc-switch-wrapper--label-left': 'lc-switch-wrapper--label-start',
  'lc-switch-wrapper--label-right': 'lc-switch-wrapper--label-end',
  'lc-typography--align-left': 'lc-typography--align-start',
  'lc-typography--align-right': 'lc-typography--align-end',
};

/** `data-density` on `<html>` or on a part of the page. */
const DENSITY = { compact: 'compact', cosy: 'compact', comfortable: 'roomy' };

module.exports = {
  ATTRIBUTES,
  BANDS,
  CIRCULAR_BAR,
  CLASSES,
  COMPONENTS,
  DENSITY,
  ENTRIES,
  EXPORTS,
  EXPORTS_GONE,
  OBJECTS,
  TOKENS,
  TYPE_VALUES,
};
