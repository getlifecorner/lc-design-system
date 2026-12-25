/**
 * What changed in the API from 3.x to 4.0: elements, inputs, outputs, slots, types.
 * Data only; `templates.js` and `code.js` apply it.
 *
 * A rule for an input or a property:
 *   to      the new name (left out: the name stays)
 *   values  old value to new value; a value that isn't listed stays
 *   split   old value to a set of attributes: `danger: { tone: 'danger' }`
 *   objects the interface of the objects in the value
 *   keys    old key to new key of an object literal in the value
 *   gone    the input has no successor; the text says what to do, '' drops it silently
 */

/** One word for meaning: `tone` with these values, everywhere. */
const STATUS = { error: 'danger', default: 'neutral', secondary: 'neutral' };
const tone = (values = STATUS) => ({ to: 'tone', values });
const badgeTone = { to: 'badgeTone', values: STATUS };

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

/** Interfaces of the kit whose properties changed. */
const OBJECTS = {
  AreaMapGroup: { statusVariant: { to: 'statusTone', values: STATUS }, chipVariant: { gone: '' } },
  BottomNavBadge: { variant: tone() },
  CalendarEvent: { color: tone() },
  ChatMessage: { status: tone({ error: 'danger', default: undefined }) },
  CommandPaletteItem: { badgeVariant: badgeTone },
  ConfirmOptions: { variant: tone({ default: 'primary', destructive: 'danger' }) },
  DependencyNode: { status: tone({ default: 'neutral', active: 'primary', error: 'danger' }) },
  DescriptionListItem: { badgeVariant: badgeTone, statusTone: { values: STATUS_DOT } },
  GanttTask: { color: tone() },
  HeaderContextBadge: { variant: tone() },
  ListItem: { badgeVariant: badgeTone },
  MenuItem: { variant: tone({ default: 'neutral' }), badgeVariant: badgeTone },
  NavigationItem: { badge: { objects: 'NavigationItemBadge' } },
  NavigationItemBadge: { variant: tone() },
  Notification: { type: tone() },
  StateStripSegment: { state: tone() },
  StateStripLabels: { error: { to: 'danger' } },
  StatTrendLabels: { positive: { to: 'success' }, negative: { to: 'danger' } },
  TableAction: { variant: BUTTON_VARIANT },
  TimelineItem: { badgeVariant: badgeTone, color: tone() },
  Toast: { variant: tone() },
  ToastConfig: { variant: tone() },
  ToggleOption: { dot: { values: { error: 'danger' } } },
};

const LOCALE = 'was German without `locale`; now it follows the language of the page (`<html lang>`), and English is the default. Set `locale`';

/** An input that no one needs any more. */
const DROPPED = { gone: '' };
const REQUIRED_LABEL = { requiredAriaLabel: DROPPED };
const RADIO_IN_A_FORM = 'a single radio is no form field any more; put the binding on `lc-radio-group`, its value is the `value` of the chosen radio';
const COMBOBOX_IN_A_FORM = "the form's value is the option's `value` now (a string, with `multiple` a list of them), no longer the option object";
const COMBOBOX_VALUE_CHANGE = "gives the option's `value` now (a string, with `multiple` a list of them); the option object comes with `(optionSelected)`";

/** Three components that only repeated a bigger one. */
const ERROR_DISPLAY = 'the message is an `lc-alert` with `tone="danger"`, `title` and `message` now; map error codes to texts in the app, and use `ToastService` for a message that leaves by itself';
const FIELD_GROUP = 'a label with its value is an item of `lc-description-list`; content of your own stands in an `lc-card`';
const STAGE_LIST = '`lc-bar-list layout="stacked"` shows stages: `stages` is `items`, `hint` is `description`, `clickable` with `(stageClick)` is `selectable` with `[(selected)]`';

/**
 * Elements of the kit.
 *   element   the new selector
 *   inputs    rules per input
 *   outputs   old name to new name (two-way bindings follow `inputs`), or `{ note }`: the name stays, its value changed
 *   form      tell when a form directive (`formControl`, `ngModel`, …) sits on the element
 *   add       attributes that keep the 3.x look, unless the element sets them
 *   gone      the element left the kit; what to do
 *   language  tell when none of `unless` is set, or which of the `labels` (name to the old German text) aren't
 */
const COMPONENTS = {
  'lc-alert': { inputs: { variant: tone(), surface: { values: { tint: 'card' } } } },
  'lc-app-shell': {
    inputs: { horizon: { gone: '' }, horizonPlacement: { gone: '' } },
    slots: { 'shell-horizon-figure': 'the horizon left the kit; put your own block into `[shell-end]`' },
  },
  'lc-area-map': { inputs: { groups: { objects: 'AreaMapGroup' } } },
  'lc-badge': { inputs: { variant: tone() } },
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
  'lc-card': { inputs: { badgeVariant: badgeTone } },
  'lc-character': { gone: 'the character left the kit; take the component and its pictures over from 3.65' },
  'lc-character-svg': { gone: 'the character left the kit; take the component and its pictures over from 3.65' },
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
  'lc-chip': { inputs: { variant: CHIP_VARIANT } },
  'lc-choice-prompt': { language: { labels: { customToggleLabel: 'Eigene Antwort …', submitLabel: 'Übernehmen', recommendedLabel: 'Empfehlung' } } },
  'lc-color-picker': { outputs: { colorChange: 'valueChange' } },
  'lc-combobox': {
    inputs: { selectedValue: { to: 'value' } },
    outputs: { selectedValueChange: 'valueChange', valueChange: { note: COMBOBOX_VALUE_CHANGE } },
    form: COMBOBOX_IN_A_FORM,
  },
  'lc-command-palette': { inputs: { items: { objects: 'CommandPaletteItem' } } },
  'lc-confirm-dialog': { inputs: { variant: tone({ default: 'primary', destructive: 'danger' }) } },
  'lc-copy-field': { inputs: { layout: DROPPED } },
  'lc-date-range-picker': { outputs: { rangeChange: 'valueChange' }, language: { unless: ['locale'], message: LOCALE } },
  'lc-dependency-viewer': { inputs: { nodes: { objects: 'DependencyNode' }, root: { objects: 'DependencyNode' } } },
  'lc-description-list': { inputs: { items: { objects: 'DescriptionListItem' } } },
  'lc-description-list-item': { inputs: { badgeVariant: badgeTone, statusTone: { values: STATUS_DOT } } },
  'lc-disclosure': {
    element: 'lc-accordion',
    inputs: { summary: { to: 'title' }, open: { to: 'expanded', boolean: true } },
  },
  'lc-disclosure-group': { element: 'lc-accordion-group', add: { variant: 'outlined', '[multi]': 'true' } },
  // The body had no padding in 3.x, so the content has its own.
  'lc-drawer': { inputs: { surface: { gone: '' } }, add: { bodyPadding: 'none' } },
  'lc-error-display': { gone: ERROR_DISPLAY },
  'lc-field-group': { gone: FIELD_GROUP },
  // The names are the rows now, and the chart is as wide as its container and as high as its rows.
  'lc-funnel-chart': { inputs: { width: DROPPED, height: DROPPED, showLabels: DROPPED, orientation: DROPPED } },
  'lc-gantt-chart': {
    inputs: { tasks: { objects: 'GanttTask' } },
    language: { unless: ['locale', 'labels', 'labelsHeader'], message: LOCALE },
  },
  'lc-gauge': { inputs: { color: tone() } },
  'lc-header': { inputs: { contextBadge: { objects: 'HeaderContextBadge' }, userMenuItems: { objects: 'MenuItem' } } },
  'lc-input': { inputs: REQUIRED_LABEL },
  'lc-list': { inputs: { items: { objects: 'ListItem' }, badgeVariant: badgeTone, actionVariant: LIST_ACTION_VARIANT } },
  'lc-list-item': { inputs: { badgeVariant: badgeTone } },
  'lc-markdown': { language: { when: ['highlightChanges', 'previousContent'], labels: { changedMarkerLabel: '(geändert)', changedSummaryOneLabel: 'Abschnitt geändert', changedSummaryManyLabel: 'Abschnitte geändert' } } },
  'lc-menu': { inputs: { items: { objects: 'MenuItem' } } },
  'lc-modal': { inputs: { surface: { gone: '' } } },
  'lc-notification-center': {
    inputs: { notifications: { objects: 'Notification' } },
    language: { unless: ['dateLocale'], message: 'wrote dates in German without `dateLocale`; now they follow the language of the page. Set `dateLocale`' },
  },
  'lc-page-header': { inputs: { size: { values: { title: 'default' } } } },
  'lc-pie-chart': { element: 'lc-donut-chart', add: { '[thickness]': '1' } },
  'lc-progress-bar': {
    inputs: { color: tone(), variant: { gone: 'the round bar is `lc-progress-ring` now', values: { linear: undefined } } },
  },
  'lc-progress-ring': { inputs: { color: tone(), showLabel: { to: 'showValue' } } },
  'lc-radio': { form: RADIO_IN_A_FORM },
  'lc-rating': { outputs: { ratingChange: 'valueChange' } },
  'lc-rich-text-editor': { outputs: { contentChange: 'valueChange' } },
  'lc-section': { inputs: { background: { values: { gray: 'sunken', secondary: 'sunken', primary: 'selected' } } } },
  'lc-sidenav': { inputs: { items: { objects: 'NavigationItem' }, railItems: { objects: 'NavigationItem' } } },
  'lc-sidenav-placeholder': { inputs: { items: { objects: 'NavigationItem' } } },
  'lc-sparkline': { inputs: { color: tone() } },
  'lc-stage-list': { gone: STAGE_LIST },
  'lc-split-button': { inputs: { ...BUTTON, items: { objects: 'MenuItem' } } },
  'lc-stat-trend': { inputs: { sentiment: tone(TREND), sparklineColor: { to: 'sparklineTone', values: STATUS }, labels: TREND_LABELS } },
  'lc-state-strip': { inputs: { segments: { objects: 'StateStripSegment' }, stateLabels: STATE_LABELS } },
  'lc-status-dot': { inputs: { tone: { values: STATUS_DOT } } },
  'lc-switch': { inputs: { variant: tone() } },
  'lc-tab': { inputs: { badgeVariant: badgeTone } },
  'lc-tabs': { inputs: { selectedIndexInput: { to: 'selectedIndex' } } },
  'lc-table': {
    inputs: { actions: { objects: 'TableAction' }, headStyle: DROPPED },
    language: { when: ['treeColumn'], labels: { expandRowAriaLabel: 'Aufklappen:', collapseRowAriaLabel: 'Einklappen:' } },
  },
  // The bar takes the density around it; the attribute sets it for one bar, as for any element.
  'lc-toolbar': { inputs: { density: { split: { compact: { 'data-lc-density': 'compact' }, cosy: {}, comfortable: { 'data-lc-density': 'roomy' } } } } },
  'lc-textarea': { inputs: REQUIRED_LABEL },
  'lc-timeline': { inputs: { items: { objects: 'TimelineItem' } } },
  'lc-toggle-group': { inputs: { options: { objects: 'ToggleOption' }, touchTarget: DROPPED } },
  'lc-typography': { inputs: { color: { values: { error: 'danger' } } } },
  'lc-verification-code-input': { inputs: { autoSubmit: DROPPED } },
};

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
  NotificationType: 'NotificationTone',
  PieChartComponent: 'DonutChartComponent',
  PieChartSize: 'DonutChartSize',
  PieSegment: 'DonutSegment',
  ProgressBarColor: 'ProgressBarTone',
  ProgressBarFillColor: 'ProgressBarTone',
  ProgressRingColor: 'ProgressRingTone',
  ProgressRingFillColor: 'ProgressRingTone',
  SparklineColor: 'SparklineTone',
  StatTrendSentiment: 'StatTrendTone',
  StateStripState: 'StateStripTone',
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
  CopyFieldLayout: 'the label stands above the field, as on every field',
  ErrorDisplayComponent: ERROR_DISPLAY,
  ErrorSeverity: ERROR_DISPLAY,
  FieldGroupComponent: FIELD_GROUP,
  StageItem: STAGE_LIST,
  StageListComponent: STAGE_LIST,
  StageListSize: STAGE_LIST,
  DrawerSurface: 'every panel is `--lc-surface` now',
  ModalSurface: 'every dialog is `--lc-surface` now',
  ProgressBarVariant: 'the round bar is `lc-progress-ring` now',
  TableHeadStyle: 'the head has one look now, as it is written',
};

/** Entry points that moved; `null`: gone. */
const ENTRIES = {
  '@lifecorner/angular-ui-kit/callout': '@lifecorner/angular-ui-kit/alert',
  '@lifecorner/angular-ui-kit/disclosure': '@lifecorner/angular-ui-kit/accordion',
  '@lifecorner/angular-ui-kit/pie-chart': '@lifecorner/angular-ui-kit/donut-chart',
  '@lifecorner/angular-ui-kit/character': null,
  '@lifecorner/angular-ui-kit/character-svg': null,
  '@lifecorner/angular-ui-kit/error-display': null,
  '@lifecorner/angular-ui-kit/field-group': null,
  '@lifecorner/angular-ui-kit/stage-list': null,
  '@lifecorner/angular-ui-kit/tokens': null,
};

/** Values of a type's string literals, by the name of the type. `*`: every other tone type of the kit. */
const TYPE_VALUES = {
  '*': STATUS,
  ButtonVariant: {},
  ButtonTone: {},
  ChipVariant: { default: 'soft' },
  ConfirmDialogTone: { default: 'primary', destructive: 'danger' },
  DependencyNodeTone: { default: 'neutral', active: 'primary', error: 'danger' },
  StatTrendTone: TREND,
  StatusDotTone: STATUS_DOT,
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
  TYPE_VALUES,
};
