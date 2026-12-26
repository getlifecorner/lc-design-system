import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AlertComponent } from './alert/alert.component';
import { ChipComponent } from './chip/chip.component';
import { DrawerComponent } from './drawer/drawer.component';
import { ModalComponent } from './modal/modal.component';
import { ToastComponent } from './toast/toast.component';
import { ToastOutletComponent } from './toast/toast-outlet.component';
import { ToastService } from './toast/toast.service';
import { NumberInputComponent } from './number-input/number-input.component';
import { SearchInputComponent } from './search-input/search-input.component';
import { InputComponent } from './input/input.component';
import { SelectComponent } from './select/select.component';
import { ComboboxComponent } from './combobox/combobox.component';
import { DateRangePickerComponent } from './date-range-picker/date-range-picker.component';
import { DatepickerComponent } from './datepicker/datepicker.component';
import { SidenavComponent } from './sidenav/sidenav.component';
import { SpinnerComponent } from './spinner/spinner.component';
import { StatTrendComponent } from './stat-trend/stat-trend.component';
import { TreeViewComponent } from './tree-view/tree-view.component';
import { FileUploadComponent } from './file-upload/file-upload.component';
import { KanbanBoardComponent } from './kanban-board/kanban-board.component';
import { CodeBlockComponent } from './code-block/code-block.component';
import { ChatComponent } from './chat/chat.component';
import { LogViewerComponent } from './log-viewer/log-viewer.component';
import { MarkdownComponent } from './markdown/markdown.component';
import { NotificationCenterComponent } from './notification-center/notification-center.component';
import { GalleryComponent } from './gallery/gallery.component';
import { DocumentViewerComponent } from './document-viewer/document-viewer.component';
import { DiffViewerComponent } from './diff-viewer/diff-viewer.component';
import { DependencyViewerComponent } from './dependency-viewer/dependency-viewer.component';
import { RichTextEditorComponent, type ToolbarAction } from './rich-text-editor/rich-text-editor.component';
import { PasswordInputComponent } from './password-input/password-input.component';
import { EmailInputComponent } from './email-input/email-input.component';
import { TagInputComponent } from './tag-input/tag-input.component';
import { RatingComponent } from './rating/rating.component';
import { TableComponent } from './table/table.component';
import { VerificationCodeInputComponent } from './verification-code-input/verification-code-input.component';
import { ColorPickerComponent } from './color-picker/color-picker.component';
import { FilterBarComponent } from './filter-bar/filter-bar.component';
import { MoneyComponent } from './money/money.component';
import { CheckboxGroupComponent } from './checkbox/checkbox-group.component';
import { AssignmentComponent } from './assignment/assignment.component';
import { BarChartComponent } from './bar-chart/bar-chart.component';
import { PageLayoutComponent } from './page-layout/page-layout.component';
import { TargetBarComponent } from './target-bar/target-bar.component';
import { TermBandComponent } from './term-band/term-band.component';
import { TermScaleComponent } from './term-band/term-scale.component';
import { AreaChartComponent } from './area-chart/area-chart.component';
import { DonutChartComponent } from './donut-chart/donut-chart.component';
import { FunnelChartComponent } from './funnel-chart/funnel-chart.component';
import { GaugeComponent } from './gauge/gauge.component';
import { HeatmapComponent } from './heatmap/heatmap.component';
import { LineChartComponent } from './line-chart/line-chart.component';
import { RadarChartComponent } from './radar-chart/radar-chart.component';
import { ScatterPlotComponent } from './scatter-plot/scatter-plot.component';
import { SparklineComponent } from './sparkline/sparkline.component';
import { StackedBarChartComponent } from './stacked-bar-chart/stacked-bar-chart.component';
import { WaterfallChartComponent } from './waterfall-chart/waterfall-chart.component';
import { computedName } from '../testing/axe-jsdom';

/**
 * Every built-in text of the kit is an input whose default is the text it
 * always had (item 3 of 3.2). Each block checks the default and that an
 * override reaches the DOM.
 */

function create<T>(component: Type<T>, inputs: Record<string, unknown> = {}): ComponentFixture<T> {
  TestBed.configureTestingModule({
    imports: [component],
    providers: [provideHttpClient(withXhr()), provideRouter([])],
  });
  const fixture = TestBed.createComponent(component);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}

function set<T>(fixture: ComponentFixture<T>, inputs: Record<string, unknown>): void {
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
}

const attr = (root: HTMLElement, selector: string, name = 'aria-label') =>
  root.querySelector(selector)?.getAttribute(name) ?? null;
const text = (root: HTMLElement, selector: string) =>
  root.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? null;
// Text lives in the overlay container for CDK-overlay panels.
const overlay = () => document.querySelector('.cdk-overlay-container') as HTMLElement;

describe('Translatable labels (i18n)', () => {
  beforeAll(() => {
    // jsdom has no matchMedia (lc-sidenav follows the viewport).
    window.matchMedia ??= ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    document.querySelector('.cdk-overlay-container')?.replaceChildren();
  });

  it('lc-alert: closeAriaLabel', () => {
    const f = create(AlertComponent, { dismissible: true });
    expect(attr(f.nativeElement, '.lc-alert__close')).toBe('Close alert');
    set(f, { closeAriaLabel: 'Hinweis schließen' });
    expect(attr(f.nativeElement, '.lc-alert__close')).toBe('Hinweis schließen');
  });

  it('lc-chip: removeAriaLabel', () => {
    const f = create(ChipComponent, { removable: true });
    expect(attr(f.nativeElement, '.lc-chip__delete')).toBe('Remove chip');
    set(f, { removeAriaLabel: 'Entfernen' });
    expect(attr(f.nativeElement, '.lc-chip__delete')).toBe('Entfernen');
  });

  it('lc-drawer: closeAriaLabel, with and without a title', () => {
    const f = create(DrawerComponent, { open: true, title: 'Filter' });
    expect(attr(document.body, '.lc-drawer__close')).toBe('Close drawer');
    set(f, { closeAriaLabel: 'Schließen' });
    expect(attr(document.body, '.lc-drawer__close')).toBe('Schließen');
    set(f, { title: '' });
    expect(attr(document.body, '.lc-drawer__close--floating')).toBe('Schließen');
  });

  it('lc-modal: closeAriaLabel', () => {
    const f = create(ModalComponent, { open: true });
    expect(attr(document.body, '.lc-modal__close')).toBe('Close modal');
    set(f, { closeAriaLabel: 'Dialog schließen' });
    expect(attr(document.body, '.lc-modal__close')).toBe('Dialog schließen');
  });

  it('lc-toast: closeAriaLabel, also forwarded by lc-toast-outlet', () => {
    const f = create(ToastComponent, {
      toast: { id: 't', message: 'Gespeichert', variant: 'success', position: 'top-right', showCloseButton: true },
    });
    expect(attr(f.nativeElement, '.lc-toast__close')).toBe('Close notification');
    set(f, { closeAriaLabel: 'Meldung schließen' });
    expect(attr(f.nativeElement, '.lc-toast__close')).toBe('Meldung schließen');

    TestBed.resetTestingModule();
    const outlet = create(ToastOutletComponent, { closeAriaLabel: 'Meldung schließen' });
    TestBed.inject(ToastService).show({ message: 'Gespeichert', tone: 'success', showCloseButton: true, duration: 0 });
    outlet.detectChanges();
    expect(attr(outlet.nativeElement, '.lc-toast__close')).toBe('Meldung schließen');
  });

  it('lc-number-input: decrementAriaLabel / incrementAriaLabel', () => {
    const f = create(NumberInputComponent);
    expect(attr(f.nativeElement, '.number-input__button--decrement')).toBe('Decrease value');
    expect(attr(f.nativeElement, '.number-input__button--increment')).toBe('Increase value');
    set(f, { decrementAriaLabel: 'Weniger', incrementAriaLabel: 'Mehr' });
    expect(attr(f.nativeElement, '.number-input__button--decrement')).toBe('Weniger');
    expect(attr(f.nativeElement, '.number-input__button--increment')).toBe('Mehr');
  });

  it('lc-search-input: clearAriaLabel', () => {
    const f = create(SearchInputComponent, { value: 'Strom' });
    expect(attr(f.nativeElement, '.search-input__clear')).toBe('Clear search');
    set(f, { clearAriaLabel: 'Suche leeren' });
    expect(attr(f.nativeElement, '.search-input__clear')).toBe('Suche leeren');
  });

  // 3.12: the `*` is decorative and unnamed, as in lc-textarea; the
  // native required state is announced in the screen reader's own language, so the
  // deprecated `requiredAriaLabel` has no effect (a name on the `*` said "required" twice).
  it('lc-input: the required marker is silent (the 3.12 requiredAriaLabel input is gone in 4.0)', () => {
    const f = create(InputComponent, { label: 'Name', required: true });
    expect(attr(f.nativeElement, '.required-indicator')).toBeNull();
    expect(attr(f.nativeElement, '.required-indicator', 'aria-hidden')).toBe('true');
    expect(attr(f.nativeElement, 'input', 'aria-required')).toBe('true');
  });

  it('lc-select: clear, search and no-results labels', () => {
    const f = create(SelectComponent, { options: [{ value: 'a', label: 'Alpha' }], searchable: true, value: 'a' });
    expect(attr(f.nativeElement, '.lc-select__clear')).toBe('Clear selection');
    f.componentInstance.open();
    f.detectChanges();
    const search = overlay().querySelector('.lc-select__search-input') as HTMLInputElement;
    expect(search.placeholder).toBe('Search...');
    expect(search.getAttribute('aria-label')).toBe('Search options');
    search.value = 'zzz';
    search.dispatchEvent(new Event('input'));
    f.detectChanges();
    expect(text(overlay(), '.lc-select__option--no-results')).toBe('No options found');

    set(f, { clearAriaLabel: 'Auswahl löschen', searchPlaceholder: 'Suchen …', searchAriaLabel: 'Optionen durchsuchen', emptyMessage: 'Keine Treffer' });
    expect(search.placeholder).toBe('Suchen …');
    expect(search.getAttribute('aria-label')).toBe('Optionen durchsuchen');
    expect(text(overlay(), '.lc-select__option--no-results')).toBe('Keine Treffer');
    f.componentInstance.close();
    f.detectChanges();
    expect(attr(f.nativeElement, '.lc-select__clear')).toBe('Auswahl löschen');
  });

  it('lc-combobox: clearAriaLabel and createOptionLabel', () => {
    const f = create(ComboboxComponent, { options: [{ value: 'a', label: 'Alpha' }], allowCreate: true, value: 'a' });
    expect(attr(f.nativeElement, '.lc-combobox__clear')).toBe('Clear');
    set(f, { clearAriaLabel: 'Leeren' });
    expect(attr(f.nativeElement, '.lc-combobox__clear')).toBe('Leeren');

    const cmp = f.componentInstance as unknown as { createOptionLabel: () => string; query: { set(q: string): void }; isOpen: { set(o: boolean): void } };
    expect(cmp.createOptionLabel()).toBe('Create');
    set(f, { createOptionLabel: 'Anlegen' });
    cmp.query.set('Neu');
    cmp.isOpen?.set(true);
    f.detectChanges();
    expect(text(overlay(), '.lc-combobox__option--create')).toBe('Anlegen "Neu"');
  });

  it('lc-combobox: removeAriaLabel names the × of each chosen chip', () => {
    const options = [{ value: 'a', label: 'Dachgarten Morgenbucht' }, { value: 'b', label: 'Beete $& Wege' }];
    const f = create(ComboboxComponent, { options, multiple: true, value: ['a', 'b'] });
    const names = () => [...f.nativeElement.querySelectorAll('.lc-chip__delete')].map((x) => (x as HTMLElement).getAttribute('aria-label'));
    expect(names()).toEqual(['Remove chip', 'Remove chip']);
    set(f, { removeAriaLabel: '{label} entfernen' });
    expect(names()).toEqual(['Dachgarten Morgenbucht entfernen', 'Beete $& Wege entfernen']);
  });

  it('lc-date-range-picker: clear and month navigation labels', () => {
    const f = create(DateRangePickerComponent, { value: { start: new Date(2026, 9, 1), end: new Date(2026, 9, 5) } });
    expect(attr(f.nativeElement, '.lc-drp__clear')).toBe('Clear');
    (f.nativeElement.querySelector('.lc-drp__trigger, button') as HTMLButtonElement).click();
    f.detectChanges();
    // Since 3.65 the panel opens in the CDK overlay.
    const navs = [...overlay().querySelectorAll('.lc-drp__nav')] as HTMLElement[];
    expect(navs.map((n) => n.getAttribute('aria-label'))).toEqual(['Previous month', 'Next month']);
    set(f, { clearAriaLabel: 'Zurücksetzen', previousMonthAriaLabel: 'Vorheriger Monat', nextMonthAriaLabel: 'Nächster Monat' });
    expect(attr(f.nativeElement, '.lc-drp__clear')).toBe('Zurücksetzen');
    expect([...overlay().querySelectorAll('.lc-drp__nav')].map((n) => (n as HTMLElement).getAttribute('aria-label'))).toEqual([
      'Vorheriger Monat',
      'Nächster Monat',
    ]);
    // 3.64 (089 review r3 A-2): the hint under the calendar, for the start and then the end date.
    const day = () => overlay().querySelector('.lc-drp__day:not(.lc-drp__day--outside)') as HTMLButtonElement;
    expect(text(overlay(), '.lc-drp__hint')).toBe('Select start date');
    set(f, { selectStartLabel: 'Startdatum wählen' });
    expect(text(overlay(), '.lc-drp__hint')).toBe('Startdatum wählen');
    day().click();
    f.detectChanges();
    expect(text(overlay(), '.lc-drp__hint')).toBe('Select end date');
    set(f, { selectEndLabel: 'Enddatum wählen' });
    expect(text(overlay(), '.lc-drp__hint')).toBe('Enddatum wählen');
  });

  describe('lc-datepicker', () => {
    function openAt(inputs: Record<string, unknown> = {}) {
      const f = create(DatepickerComponent, { value: new Date(2026, 9, 10), ...inputs });
      f.componentInstance.open();
      f.detectChanges();
      return f;
    }
    const weekdays = () => [...overlay().querySelectorAll('.lc-datepicker-weekday')].map((d) => d.textContent?.trim());

    it('has English names, Monday first (4.0) and the English labels by default', () => {
      const f = openAt();
      expect(text(overlay(), '.lc-datepicker-month-year')).toBe('October 2026');
      // 4.0: the names come from the locale, and the week starts on Monday unless `firstDayOfWeek` says otherwise.
      expect(weekdays()).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
      expect(attr(overlay(), '.lc-datepicker-calendar')).toBe('Choose date');
      expect([...overlay().querySelectorAll('.lc-datepicker-nav-button')].map((b) => b.getAttribute('aria-label'))).toEqual([
        'Previous month',
        'Next month',
      ]);
      expect(text(overlay(), '.lc-datepicker-today-button')).toBe('Today');
      // 3.30.1 (047-f2): the long en-US date, which contains the visible day number (was `toDateString()`).
      expect(attr(overlay(), '.lc-datepicker-day--selected')).toBe('Saturday, October 10, 2026, selected');
      // October 2026 starts on a Thursday: the grid starts with Monday, September 28.
      expect((overlay().querySelector('.lc-datepicker-day') as HTMLElement).textContent?.trim()).toBe('28');
      f.componentInstance.close();
      f.detectChanges();
      expect(attr(f.nativeElement, '.lc-datepicker-clear')).toBe('Clear date');
    });

    it('uses the locale for names and day labels, and firstDayOfWeek for the grid', () => {
      openAt({
        locale: 'de-DE',
        firstDayOfWeek: 1,
        dialogAriaLabel: 'Datum wählen',
        todayLabel: 'Heute',
        selectedAriaLabel: 'ausgewählt',
      });
      expect(text(overlay(), '.lc-datepicker-month-year')).toBe('Oktober 2026');
      expect(weekdays()).toEqual(['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']);
      expect(attr(overlay(), '.lc-datepicker-calendar')).toBe('Datum wählen');
      expect(text(overlay(), '.lc-datepicker-today-button')).toBe('Heute');
      expect(attr(overlay(), '.lc-datepicker-day--selected')).toBe('Samstag, 10. Oktober 2026, ausgewählt');
      // Monday first: three days of September lead the grid (28, 29, 30).
      expect((overlay().querySelector('.lc-datepicker-day') as HTMLElement).textContent?.trim()).toBe('28');
    });
  });

  it('lc-sidenav: toggle, collapse and close labels', () => {
    const f = create(SidenavComponent, { mode: 'docked', showLogo: true, items: [] });
    expect(attr(f.nativeElement, '.lc-sidenav__logo-link')).toBe('Toggle sidebar');
    expect(attr(f.nativeElement, '.lc-sidenav__logo-toggle')).toBe('Collapse navigation to the left');
    expect(attr(f.nativeElement, '.lc-sidenav__logo-toggle', 'title')).toBe('Collapse sidebar');
    set(f, { toggleAriaLabel: 'Seitenleiste umschalten', collapseAriaLabel: 'Navigation einklappen', collapseTitle: 'Einklappen' });
    expect(attr(f.nativeElement, '.lc-sidenav__logo-link')).toBe('Seitenleiste umschalten');
    expect(attr(f.nativeElement, '.lc-sidenav__logo-toggle')).toBe('Navigation einklappen');
    expect(attr(f.nativeElement, '.lc-sidenav__logo-toggle', 'title')).toBe('Einklappen');
    set(f, { mode: 'drawer', open: true });
    const close = document.querySelector('.lc-sidenav__close') ?? f.nativeElement.querySelector('.lc-sidenav__close');
    expect(close?.getAttribute('aria-label')).toBe('Close navigation');
    set(f, { closeAriaLabel: 'Navigation schließen' });
    expect((document.querySelector('.lc-sidenav__close') ?? f.nativeElement.querySelector('.lc-sidenav__close'))?.getAttribute('aria-label')).toBe(
      'Navigation schließen',
    );
  });

  it('lc-sidenav: collapse button labels and brandAriaLabel (3.14)', () => {
    const f = create(SidenavComponent, { mode: 'docked', open: true, showCollapseToggle: true, brandName: 'Finanz-Controlling Cockpit', items: [] });
    expect(attr(f.nativeElement, '.lc-sidenav__collapse-toggle')).toBe('Collapse navigation to the left');
    expect(attr(f.nativeElement, '.lc-sidenav__brand')).toBeNull();
    set(f, { collapsed: true });
    expect(attr(f.nativeElement, '.lc-sidenav__collapse-toggle')).toBe('Expand navigation');
    set(f, { expandAriaLabel: 'Navigation ausklappen', brandAriaLabel: 'Finanz-Controlling Cockpit – Startseite' });
    expect(attr(f.nativeElement, '.lc-sidenav__collapse-toggle')).toBe('Navigation ausklappen');
    expect(attr(f.nativeElement, '.lc-sidenav__brand')).toBe('Finanz-Controlling Cockpit – Startseite');
  });

  it('lc-stat-trend: labels of the sentiment text (3.14)', () => {
    const f = create(StatTrendComponent, { value: '48,2 Mio. €', change: '+3,1 %', direction: 'up', tone: 'danger' });
    expect(text(f.nativeElement, '.lc-stat-trend__sr-only')).toBe(', up, unfavourable');
    set(f, { labels: { up: 'gestiegen', danger: 'ungünstig' } });
    expect(text(f.nativeElement, '.lc-stat-trend__sr-only')).toBe(', gestiegen, ungünstig');
  });

  it('lc-stat-trend: sparklineAriaLabel names the sparkline, unset it keeps the generated summary (3.64)', () => {
    const f = create(StatTrendComponent, { value: '4', sparklineData: [2, 3, 3, 4, 3, 4] });
    const names = () => [attr(f.nativeElement, 'svg.lc-sparkline'), text(f.nativeElement, 'svg.lc-sparkline title')];
    expect(names()).toEqual(Array(2).fill('Sparkline: 6 points, min 2, max 4, last 4'));
    set(f, { sparklineAriaLabel: 'Letzte 6 Monate: Minimum 2, Maximum 4, zuletzt 4' });
    expect(names()).toEqual(Array(2).fill('Letzte 6 Monate: Minimum 2, Maximum 4, zuletzt 4'));
  });

  it('lc-spinner: loadingLabel', () => {
    const f = create(SpinnerComponent);
    expect(text(f.nativeElement, '.spinner__sr-only')).toBe('Loading');
    set(f, { loadingLabel: 'Lädt' });
    expect(text(f.nativeElement, '.spinner__sr-only')).toBe('Lädt');
  });

  it('lc-tree-view: toolbar and toggle labels', () => {
    const f = create(TreeViewComponent, { nodes: [{ name: 'src', children: [{ name: 'main.ts' }] }] });
    const tools = () => [...f.nativeElement.querySelectorAll('.lc-tree-view__tool-btn')].map((b) => (b as HTMLElement).textContent?.trim());
    expect(tools()).toEqual(['Expand all', 'Collapse all']);
    const toggle = () => f.nativeElement.querySelector('[aria-label="Expand"], [aria-label="Collapse"], [aria-label="Aufklappen"], [aria-label="Zuklappen"]');
    expect(['Expand', 'Collapse']).toContain(toggle()?.getAttribute('aria-label'));
    set(f, { expandAllLabel: 'Alle aufklappen', collapseAllLabel: 'Alle zuklappen', expandAriaLabel: 'Aufklappen', collapseAriaLabel: 'Zuklappen' });
    expect(tools()).toEqual(['Alle aufklappen', 'Alle zuklappen']);
    expect(['Aufklappen', 'Zuklappen']).toContain(toggle()?.getAttribute('aria-label'));
  });

  it('lc-file-upload: accepted, max size and remove labels', () => {
    const f = create(FileUploadComponent, { accept: '.pdf', maxSizeBytes: 1024 * 1024 });
    const lines = () => [...f.nativeElement.querySelectorAll('.file-upload__accept')].map((p) => (p as HTMLElement).textContent?.trim());
    expect(lines()).toEqual(['Accepted: .pdf', 'Max: 1.0 MB']);
    set(f, { acceptedLabel: 'Erlaubt:', maxSizeLabel: 'Höchstens:' });
    expect(lines()).toEqual(['Erlaubt: .pdf', 'Höchstens: 1.0 MB']);
    const cmp = f.componentInstance as unknown as { removeFileAriaLabel: () => string };
    expect(cmp.removeFileAriaLabel()).toBe('Remove file');
  });

  it('lc-kanban-board: empty column and priority labels', () => {
    const f = create(KanbanBoardComponent, {
      columns: [
        { id: 'a', title: 'Offen', cards: [] },
        { id: 'b', title: 'Erledigt', cards: [{ id: 'c', title: 'Karte', priority: 'high' }] },
      ],
    });
    expect(text(f.nativeElement, '.lc-kanban__empty')).toBe('Drop here');
    const cmp = f.componentInstance as unknown as { priorityAriaLabel: () => string };
    expect(cmp.priorityAriaLabel()).toBe('Priority:');
    set(f, { emptyColumnLabel: 'Hierher ziehen', priorityAriaLabel: 'Priorität:' });
    expect(text(f.nativeElement, '.lc-kanban__empty')).toBe('Hierher ziehen');
    // Since 4.0 the priority is read as its prefix (screen reader only) and its word beside the icon.
    expect(text(f.nativeElement, '.lc-kanban__sr-only')).toBe('Priorität:');
  });

  it('lc-code-block: copy labels', () => {
    const f = create(CodeBlockComponent, { code: 'const a = 1;' });
    // Since 4.0 the copy button is an icon: its label is the title (the tooltip).
    expect(attr(f.nativeElement, '.code-block__copy', 'title')).toBe('Copy');
    expect(attr(f.nativeElement, '.code-block__copy')).toBe('Copy code');
    set(f, { copyLabel: 'Kopieren', copyAriaLabel: 'Code kopieren', copiedLabel: 'Kopiert', copiedAnnouncement: 'In die Zwischenablage kopiert' });
    expect(attr(f.nativeElement, '.code-block__copy', 'title')).toBe('Kopieren');
    expect(attr(f.nativeElement, '.code-block__copy')).toBe('Code kopieren');
    (f.componentInstance as unknown as { copied: { set(v: boolean): void } }).copied.set(true);
    f.detectChanges();
    expect(attr(f.nativeElement, '.code-block__copy', 'title')).toBe('Kopiert');
    expect(attr(f.nativeElement, '.code-block__copy')).toBe('Kopiert');
    expect(text(f.nativeElement, '.code-block__live')).toBe('In die Zwischenablage kopiert');
  });

  it('lc-chat: locale of the times and every label', () => {
    const when = new Date(2026, 9, 10, 14, 5);
    const f = create(ChatComponent, {
      messages: [{ id: '1', role: 'agent', content: 'Hallo', timestamp: when, status: 'warning', streaming: true }],
      allowFileUpload: true,
    });
    const cmp = f.componentInstance as unknown as { formatTime(d: Date): string; toneLabel(s: string): string };
    // Without a locale the times follow the page's language (English here).
    expect(cmp.formatTime(when)).toBe(when.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
    expect(attr(f.nativeElement, '.lc-chat__attach-btn')).toBe('Attach file');
    expect(attr(f.nativeElement, '.lc-chat__send-btn')).toBe('Send');
    expect(attr(f.nativeElement, '.lc-chat__messages')).toBe('Message history');
    expect(cmp.toneLabel('warning')).toBe('Warning:');
    set(f, {
      locale: 'en-US',
      attachAriaLabel: 'Attach file',
      sendAriaLabel: 'Senden',
      regionLabel: 'Nachrichtenverlauf',
      statusInfoLabel: 'Info',
      statusSuccessLabel: 'Done:',
      statusWarningLabel: 'Warning:',
      statusErrorLabel: 'Error:',
      removeAttachmentAriaLabel: 'Entfernen:',
    });
    expect(cmp.formatTime(when)).toBe(when.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
    expect(attr(f.nativeElement, '.lc-chat__attach-btn')).toBe('Attach file');
    expect(attr(f.nativeElement, '.lc-chat__send-btn')).toBe('Senden');
    expect(attr(f.nativeElement, '.lc-chat__messages')).toBe('Nachrichtenverlauf');
    expect(cmp.toneLabel('warning')).toBe('Warning:');
    expect(cmp.toneLabel('success')).toBe('Done:');
    expect((f.componentInstance as unknown as { removeAttachmentAriaLabel: () => string }).removeAttachmentAriaLabel()).toBe('Entfernen:');
  });

  it('lc-log-viewer: locale of the timestamps and the toolbar labels', () => {
    const at = new Date(2026, 9, 10, 14, 5, 9);
    const f = create(LogViewerComponent, {
      lines: [
        { text: 'boom', level: 'error', timestamp: at },
        { text: 'hm', level: 'warn', timestamp: at },
      ],
    });
    const cmp = f.componentInstance as unknown as { formatTimestamp(d: Date): string };
    expect(cmp.formatTimestamp(at)).toBe(at.toLocaleTimeString('en-US', { hour12: false }));
    const tools = () => [...f.nativeElement.querySelectorAll('.lc-log-viewer__tool-btn')].map((b) => [(b as HTMLElement).title, b.getAttribute('aria-label')]);
    expect(tools()).toEqual([
      ['Clear', 'Clear log'],
      ['Copy all', 'Copy all lines'],
      ['Search (/)', 'Search log'],
    ]);
    // 4.0: a count of one has a word of its own.
    expect(text(f.nativeElement, '.lc-log-viewer__level-pill--error')).toBe('1 error');
    expect(text(f.nativeElement, '.lc-log-viewer__line-count')).toBe('2 lines');
    expect(attr(f.nativeElement, '.lc-log-viewer__content')).toBe('Log output');
    set(f, {
      locale: 'de-DE',
      clearLabel: 'Leeren',
      clearAriaLabel: 'Protokoll leeren',
      copyLabel: 'Alles kopieren',
      copyAriaLabel: 'Alle Zeilen kopieren',
      searchLabel: 'Suchen (/)',
      searchAriaLabel: 'Protokoll durchsuchen',
      errorLabel: 'Fehler',
      linesLabel: 'Zeilen',
      outputAriaLabel: 'Protokollausgabe',
    });
    expect(cmp.formatTimestamp(at)).toBe(at.toLocaleTimeString('de-DE', { hour12: false }));
    expect(tools()).toEqual([
      ['Leeren', 'Protokoll leeren'],
      ['Alles kopieren', 'Alle Zeilen kopieren'],
      ['Suchen (/)', 'Protokoll durchsuchen'],
    ]);
    expect(text(f.nativeElement, '.lc-log-viewer__level-pill--error')).toBe('1 Fehler');
    expect(text(f.nativeElement, '.lc-log-viewer__line-count')).toBe('2 Zeilen');
    expect(attr(f.nativeElement, '.lc-log-viewer__content')).toBe('Protokollausgabe');
  });

  it('lc-markdown: change-highlight and Mermaid labels', () => {
    const f = create(MarkdownComponent, { content: 'Neu\n\nAlt', previousContent: 'Alt', highlightChanges: true });
    expect(text(f.nativeElement, '.lc-markdown__block--changed .lc-markdown__sr-only')).toBe('(changed)');
    expect(text(f.nativeElement, '[role="status"]')).toBe('1 section changed');
    set(f, { changedMarkerLabel: '(geändert)', changedSummaryOneLabel: 'Abschnitt geändert', changedSummaryManyLabel: 'Abschnitte geändert' });
    expect(text(f.nativeElement, '.lc-markdown__block--changed .lc-markdown__sr-only')).toBe('(geändert)');
    expect(text(f.nativeElement, '[role="status"]')).toBe('1 Abschnitt geändert');
    set(f, { content: 'Eins\n\nZwei\n\nAlt' });
    expect(text(f.nativeElement, '[role="status"]')).toBe('2 Abschnitte geändert');

    set(f, { content: '```mermaid\ngraph TD; A-->B\n```', highlightChanges: false, mermaidLoadingLabel: 'Diagramm wird gezeichnet …' });
    expect(text(f.nativeElement, '.lc-markdown__mermaid-loading')).toBe('Diagramm wird gezeichnet …');
  });

  it('lc-notification-center: actions, filters, times and badges', () => {
    const now = Date.now();
    const f = create(NotificationCenterComponent, {
      notifications: [
        { id: '1', title: 'Neu', tone: 'danger', priority: 'urgent', timestamp: new Date(now - 5 * 60_000) },
        { id: '2', title: 'Alt', tone: 'info', timestamp: new Date(now - 3 * 3600_000), read: true },
      ],
      showPriority: true,
    });
    const filters = () => [...f.nativeElement.querySelectorAll('.lc-nc__filter')].map((b) => (b as HTMLElement).textContent?.trim());
    expect(text(f.nativeElement, '.lc-nc__action-btn')).toBe('Mark all read');
    // Stated reason (4.0): the count stands beside its word without parentheses, as in every switch.
    expect(filters()).toEqual(['All 2', 'Error 1', 'Info 1']);
    expect([...f.nativeElement.querySelectorAll('.lc-nc__item-time')].map((t) => (t as HTMLElement).textContent?.trim())).toEqual(['5m ago', '3h ago']);
    expect(text(f.nativeElement, '.lc-nc__item-priority')).toBe('Urgent');
    expect(attr(f.nativeElement, '.lc-nc__item-dismiss')).toBe('Dismiss notification: Neu');
    set(f, {
      markAllReadLabel: 'Alle gelesen',
      filterAllLabel: 'Alle',
      filterErrorLabel: 'Fehler',
      filterInfoLabel: 'Hinweise',
      minutesAgoLabel: 'vor {n} Min.',
      hoursAgoLabel: 'vor {n} Std.',
      priorityLabels: { low: 'Niedrig', high: 'Hoch', urgent: 'Dringend' },
      dismissAriaLabel: 'Ausblenden:',
    });
    expect(text(f.nativeElement, '.lc-nc__action-btn')).toBe('Alle gelesen');
    expect(filters()).toEqual(['Alle 2', 'Fehler 1', 'Hinweise 1']);
    expect([...f.nativeElement.querySelectorAll('.lc-nc__item-time')].map((t) => (t as HTMLElement).textContent?.trim())).toEqual([
      'vor 5 Min.',
      'vor 3 Std.',
    ]);
    expect(text(f.nativeElement, '.lc-nc__item-priority')).toBe('Dringend');
    expect(attr(f.nativeElement, '.lc-nc__item-dismiss')).toBe('Ausblenden: Neu');
    // 3.64 (089 review r3 A-3): the search field's name.
    expect(attr(f.nativeElement, '.lc-nc__search input')).toBe('Search');
    set(f, { searchAriaLabel: 'Benachrichtigungen durchsuchen' });
    expect(attr(f.nativeElement, '.lc-nc__search input')).toBe('Benachrichtigungen durchsuchen');
  });

  it('lc-gallery: filter and lightbox labels', () => {
    const f = create(GalleryComponent, {
      items: [{ src: 'a.png', category: 'Haus' }, { src: 'b.png', alt: 'Garten', category: 'Garten' }],
    });
    expect(text(f.nativeElement, '.gallery__filter-btn')).toBe('All');
    const thumbs = () => [...f.nativeElement.querySelectorAll('[aria-label]')].map((e) => (e as HTMLElement).getAttribute('aria-label'));
    expect(thumbs()).toContain('Image 1');
    set(f, { filterAllLabel: 'Alle', imageFallbackLabel: 'Bild' });
    expect(text(f.nativeElement, '.gallery__filter-btn')).toBe('Alle');
    expect(thumbs()).toContain('Bild 1');
    (f.componentInstance as unknown as { lightboxIndex: { set(i: number): void } }).lightboxIndex.set(0);
    f.detectChanges();
    expect(attr(f.nativeElement, '.gallery__lightbox')).toBe('Image lightbox');
    set(f, { lightboxAriaLabel: 'Bildansicht', closeAriaLabel: 'Schließen', nextAriaLabel: 'Nächstes Bild' });
    expect(attr(f.nativeElement, '.gallery__lightbox')).toBe('Bildansicht');
    expect(f.nativeElement.querySelector('[aria-label="Schließen"]')).toBeTruthy();
    expect(attr(f.nativeElement, '.gallery__lightbox-nav--next')).toBe('Nächstes Bild');
  });

  it('lc-document-viewer: toolbar, type and empty-state labels', () => {
    const f = create(DocumentViewerComponent, { content: 'x', type: 'unknown' as never });
    expect(text(f.nativeElement, '.doc-viewer__filename')).toBe('Document');
    expect(text(f.nativeElement, '.doc-viewer__badge')).toBe('File');
    expect(text(f.nativeElement, '.doc-viewer__unsupported-title')).toBe('Preview not available');
    set(f, {
      untitledLabel: 'Dokument',
      fileTypeLabel: 'Datei',
      previewUnavailableTitle: 'Keine Vorschau',
      previewUnavailableMessage: 'Dieser Dateityp hat keine Vorschau.',
    });
    expect(text(f.nativeElement, '.doc-viewer__filename')).toBe('Dokument');
    expect(text(f.nativeElement, '.doc-viewer__badge')).toBe('Datei');
    expect(text(f.nativeElement, '.doc-viewer__unsupported-title')).toBe('Keine Vorschau');
    expect(text(f.nativeElement, '.doc-viewer__unsupported-msg')).toBe('Dieser Dateityp hat keine Vorschau.');
    set(f, { type: 'markdown', markdownTypeLabel: 'Markdown-Text' });
    expect(text(f.nativeElement, '.doc-viewer__badge')).toBe('Markdown-Text');
    set(f, { type: 'image', src: 'foto.png', zoomInAriaLabel: 'Vergrößern', imageTypeLabel: 'Bild' });
    expect(text(f.nativeElement, '.doc-viewer__badge')).toBe('Bild');
    expect(f.nativeElement.querySelector('[aria-label="Vergrößern"]')).toBeTruthy();
  });

  it('lc-document-viewer: what it says without a document and for an image that fails (4.0)', () => {
    const f = create(DocumentViewerComponent, {});
    expect(f.nativeElement.textContent).toContain('No source or content provided');
    set(f, { type: 'image', src: 'foto.png', imageErrorLabel: 'Das Bild lässt sich nicht laden' });
    f.nativeElement.querySelector('img')?.dispatchEvent(new Event('error'));
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('Das Bild lässt sich nicht laden');
    set(f, { type: 'text', src: '', noSourceLabel: 'Kein Dokument gewählt' });
    expect(f.nativeElement.textContent).toContain('Kein Dokument gewählt');
  });

  it('lc-diff-viewer: the notice for texts over the limit (4.0)', () => {
    const f = create(DiffViewerComponent, { oldText: 'a\nb\nc', newText: 'a', maxLines: 2 });
    expect(text(f.nativeElement, '.lc-diff__too-large')).toBe('Diff too large to display (Original: 3 lines, Modified: 1 lines; limit 2 lines per side).');
    set(f, { oldLabel: 'Vorher', newLabel: 'Nachher', tooLargeLabel: 'Zu lang für einen Vergleich: {old} hat {oldLines}, {new} {newLines} Zeilen, höchstens {max}.' });
    expect(text(f.nativeElement, '.lc-diff__too-large')).toBe('Zu lang für einen Vergleich: Vorher hat 3, Nachher 1 Zeilen, höchstens 2.');
  });

  it('lc-dependency-viewer: zoom and detail labels', () => {
    const f = create(DependencyViewerComponent, { root: { id: 'a', label: 'A', children: [{ id: 'b', label: 'B' }] } });
    const zoom = () => [...f.nativeElement.querySelectorAll('.dep-viewer__btn')].map((b) => (b as HTMLElement).getAttribute('aria-label'));
    expect(zoom()).toEqual(['Zoom in', 'Zoom out', 'Reset zoom']);
    set(f, { zoomInAriaLabel: 'Vergrößern', zoomOutAriaLabel: 'Verkleinern', resetZoomAriaLabel: 'Zurücksetzen' });
    expect(zoom()).toEqual(['Vergrößern', 'Verkleinern', 'Zurücksetzen']);
    (f.componentInstance as unknown as { selectedNodeId: { set(id: string): void } }).selectedNodeId.set('a');
    set(f, { depthLabel: 'Tiefe:' });
    expect(f.nativeElement.querySelector('.dep-viewer__detail-meta')?.textContent).toContain('Tiefe:');
  });

  it('lc-rich-text-editor: mode, toolbar and footer labels', () => {
    const f = create(RichTextEditorComponent);
    const modes = () => [...f.nativeElement.querySelectorAll('.lc-rich-text-editor__mode-btn')].map((b) => [(b as HTMLElement).textContent?.trim(), (b as HTMLElement).title]);
    expect(modes()).toEqual([
      ['Rich', 'Rich Text'],
      ['MD', 'Markdown'],
      ['Split', 'Split View'],
    ]);
    expect(attr(f.nativeElement, '.lc-rich-text-editor__toolbar-btn')).toBe('Bold');
    set(f, { richModeLabel: 'Formatiert', markdownModeTitle: 'Markdown-Quelltext', actionTitles: { bold: 'Fett' }, wordsLabel: 'Wörter' });
    expect(modes()[0][0]).toBe('Formatiert');
    expect(modes()[1][1]).toBe('Markdown-Quelltext');
    expect(attr(f.nativeElement, '.lc-rich-text-editor__toolbar-btn')).toBe('Fett');
    expect(text(f.nativeElement, '.lc-rich-text-editor__footer')).toContain('Wörter');
  });

  it('lc-rich-text-editor: linkPromptLabel is the text of the link dialog (3.64)', () => {
    const f = create(RichTextEditorComponent);
    const asked: (string | undefined)[] = [];
    const before = window.prompt;
    window.prompt = (message?: string) => {
      asked.push(message);
      return null;
    };
    try {
      const link = f.nativeElement.querySelector('[aria-label="Insert Link"]') as HTMLButtonElement;
      link.click();
      set(f, { linkPromptLabel: 'Adresse des Links (URL):' });
      link.click();
    } finally {
      window.prompt = before;
    }
    expect(asked).toEqual(['Enter URL:', 'Adresse des Links (URL):']);
  });

  it('lc-rich-text-editor: imagePromptLabel is the text of the image dialog (3.65)', () => {
    const f = create(RichTextEditorComponent, { toolbar: { actions: ['image'] satisfies ToolbarAction[] } });
    const asked = jest.spyOn(window, 'prompt').mockReturnValue(null);
    const image = f.nativeElement.querySelector('.lc-rich-text-editor__toolbar-btn') as HTMLButtonElement;
    image.click();
    set(f, { imagePromptLabel: 'Bildadresse eingeben:' });
    image.click();
    expect(asked.mock.calls.map(([message]) => message)).toEqual(['Enter image URL:', 'Bildadresse eingeben:']);
    asked.mockRestore();
  });

  it('lc-rich-text-editor: insertTexts, per action, with the English text as fallback (3.64)', () => {
    const actions: ToolbarAction[] = [
      'bold', 'italic', 'underline', 'strikethrough', 'h1', 'h2', 'h3', 'ul', 'ol', 'blockquote', 'code', 'codeblock', 'link', 'image', 'hr',
    ];
    // One fresh editor per action: the text it inserts depends on the text before it.
    const inserted = (selection = '', inputs: Record<string, unknown> = {}) =>
      actions.map((_, i) => {
        TestBed.resetTestingModule();
        const f = create(RichTextEditorComponent, { mode: 'markdown', toolbar: { actions }, value: selection, ...inputs });
        const area = f.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
        area.setSelectionRange(0, selection.length);
        (f.nativeElement.querySelectorAll('.lc-rich-text-editor__toolbar-btn')[i] as HTMLButtonElement).click();
        f.detectChanges();
        return f.componentInstance.value();
      });
    expect(inserted()).toEqual([
      '**bold text**', '*italic text*', '<u>underlined text</u>', '~~strikethrough~~', '# Heading 1', '## Heading 2', '### Heading 3', '- List item', '1. List item',
      '> Quote', '`code`', '```\ncode\n```', '[link text](url)', '![alt text](url)', '\n---\n',
    ]);
    const german = inserted('', { insertTexts: { bold: 'fetter Text', ol: 'Listeneintrag', image: 'Bildbeschreibung', hr: 'nichts' } });
    expect([german[0], german[1], german[7], german[8], german[13], german[14]]).toEqual([
      '**fetter Text**', '*italic text*', '- List item', '1. Listeneintrag', '![Bildbeschreibung](url)', '\n---\n',
    ]);
    // A selection always wins.
    expect(inserted('Dach')[0]).toBe('**Dach**');
  });

  it('lc-password-input: toggle, strength and requirement labels', () => {
    const f = create(PasswordInputComponent, { showStrengthMeter: true, showRequirements: true });
    const toggle = () => f.nativeElement.querySelector('[aria-label="Show password"], [aria-label="Passwort anzeigen"]');
    expect(toggle()?.getAttribute('aria-label')).toBe('Show password');
    // 4.0: the meter is silent while the field is empty; the word comes after the first character.
    expect(text(f.nativeElement, '.lc-strength-label')).toBe('');
    expect(text(f.nativeElement, '.lc-requirement-label')).toBe('At least 8 characters');
    set(f, { value: 'abc' });
    expect(text(f.nativeElement, '.lc-strength-label')).toBe('Password strength: Weak');
    set(f, {
      showPasswordAriaLabel: 'Passwort anzeigen',
      strengthLabel: 'Passwortstärke:',
      weakLabel: 'Schwach',
      minLengthRequirementLabel: 'Mindestens 8 Zeichen',
      requirementNotMetLabel: '(nicht erfüllt)',
    });
    expect(toggle()?.getAttribute('aria-label')).toBe('Passwort anzeigen');
    expect(text(f.nativeElement, '.lc-strength-label')).toBe('Passwortstärke: Schwach');
    expect(text(f.nativeElement, '.lc-requirement-label')).toBe('Mindestens 8 Zeichen');
    expect(f.nativeElement.querySelector('.lc-requirement .lc-sr-only')?.textContent?.trim()).toBe('(nicht erfüllt)');
    // The level stays the English API value (class names depend on it).
    expect((f.componentInstance as unknown as { strength: () => { level: string } }).strength().level).toBe('Weak');
  });

  it('lc-email-input: validation messages', () => {
    const f = create(EmailInputComponent, { required: true, validateOnInput: true });
    const cmp = f.componentInstance as unknown as { requiredMessage: () => string; invalidMessage: () => string };
    expect(cmp.requiredMessage()).toBe('Email address is required');
    expect(cmp.invalidMessage()).toBe('Please enter a valid email address');
    set(f, { requiredMessage: 'Bitte E-Mail-Adresse eingeben', invalidMessage: 'Ungültige E-Mail-Adresse', value: 'kein-at' });
    expect(f.nativeElement.textContent).toContain('Ungültige E-Mail-Adresse');
  });

  it('lc-tag-input: limit, remove and suggestion labels', () => {
    const f = create(TagInputComponent, { maxTags: 1, value: ['Strom'] });
    const input = () => f.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input().placeholder).toBe('Maximum of 1 tags reached');
    expect(f.nativeElement.querySelector('[aria-label="Remove Strom"]')).toBeTruthy();
    set(f, { maxTagsReachedLabel: 'Höchstens {max} Schlagworte', removeAriaLabel: 'Entfernen:' });
    expect(input().placeholder).toBe('Höchstens 1 Schlagworte');
    expect(f.nativeElement.querySelector('[aria-label="Entfernen: Strom"]')).toBeTruthy();
  });

  it('lc-rating: ariaLabel without a visible label', () => {
    const f = create(RatingComponent);
    expect(attr(f.nativeElement, '[role="radiogroup"]')).toBe('Rating');
    set(f, { ariaLabel: 'Bewertung' });
    expect(attr(f.nativeElement, '[role="radiogroup"]')).toBe('Bewertung');
    // 3.64 (089 review r2 L-2): the stars' names, with {value} and {max}.
    const stars = () => [...f.nativeElement.querySelectorAll('.rating__star')].map((s) => (s as HTMLElement).getAttribute('aria-label'));
    expect(stars()).toEqual(['1 of 5 stars', '2 of 5 stars', '3 of 5 stars', '4 of 5 stars', '5 of 5 stars']);
    set(f, { starAriaLabel: '{value} von {max} Sternen', max: 3 });
    expect(stars()).toEqual(['1 von 3 Sternen', '2 von 3 Sternen', '3 von 3 Sternen']);
    // 3.64 (089 review r3 A-5): the number's locale, in the names and in `showValue`.
    set(f, { max: 5, allowHalf: true, showValue: true });
    set(f, { value: 4.5 });
    expect([stars()[4], text(f.nativeElement, '.rating__value')]).toEqual(['4.5 von 5 Sternen', '4.5/5']);
    set(f, { locale: 'de-DE' });
    expect([stars()[4], text(f.nativeElement, '.rating__value')]).toEqual(['4,5 von 5 Sternen', '4,5/5']);
  });

  it('lc-table: selection, sort, filter and pagination labels', () => {
    const f = create(TableComponent, {
      columns: [{ key: 'name', label: 'Name', sortable: true }],
      data: Array.from({ length: 12 }, (_, i) => ({ name: `Zeile ${i}` })),
      selectable: true,
      filterable: true,
      paginate: true,
      pageSize: 10,
    });
    const el = f.nativeElement as HTMLElement;
    expect(attr(el, 'thead .lc-table__checkbox')).toBe('Select all rows');
    expect(attr(el, 'tbody .lc-table__checkbox')).toBe('Select row 1');
    expect((el.querySelector('.lc-table__filter-input input') as HTMLInputElement)?.placeholder).toBe('Filter Name');
    expect(text(el, '.lc-table-pagination__info')).toBe('1–10 of 12');
    expect([...el.querySelectorAll('.lc-table-pagination__btn')].map((b) => b.getAttribute('aria-label'))).toEqual(['Previous page', 'Next page']);
    set(f, {
      selectAllAriaLabel: 'Alle Zeilen auswählen',
      selectRowAriaLabel: 'Zeile auswählen',
      filterPlaceholderLabel: 'Filtern:',
      rangeOfLabel: 'von',
      previousPageAriaLabel: 'Vorherige Seite',
      nextPageAriaLabel: 'Nächste Seite',
    });
    expect(attr(el, 'thead .lc-table__checkbox')).toBe('Alle Zeilen auswählen');
    expect(attr(el, 'tbody .lc-table__checkbox')).toBe('Zeile auswählen 1');
    expect((el.querySelector('.lc-table__filter-input input') as HTMLInputElement)?.placeholder).toBe('Filtern: Name');
    expect(text(el, '.lc-table-pagination__info')).toBe('1–10 von 12');
    expect([...el.querySelectorAll('.lc-table-pagination__btn')].map((b) => b.getAttribute('aria-label'))).toEqual(['Vorherige Seite', 'Nächste Seite']);
  });

  it('lc-verification-code-input: digitAriaLabel', () => {
    const f = create(VerificationCodeInputComponent, { length: 4 });
    const first = () => f.nativeElement.querySelector('input')?.getAttribute('aria-label');
    expect(first()).toBe('Digit 1 of 4');
    set(f, { digitAriaLabel: 'Ziffer {n} von {total}' });
    expect(first()).toBe('Ziffer 1 von 4');
  });

  it('lc-color-picker: group, hex and swatch labels', () => {
    const f = create(ColorPickerComponent);
    const labels = () => [...f.nativeElement.querySelectorAll('[aria-label]')].map((e) => (e as HTMLElement).getAttribute('aria-label'));
    expect(labels()).toEqual(expect.arrayContaining(['Color picker', 'Hex color value']));
    set(f, { ariaLabel: 'Farbauswahl', hexAriaLabel: 'Hex-Farbwert', swatchesAriaLabel: 'Farbfelder' });
    expect(labels()).toEqual(expect.arrayContaining(['Farbauswahl', 'Hex-Farbwert']));
  });

  it('lc-filter-bar: default placeholders', () => {
    const f = create(FilterBarComponent, {
      filters: [
        { key: 'q', type: 'search' },
        { key: 's', type: 'select', options: [{ value: 'a', label: 'A' }] },
      ],
    });
    const cmp = f.componentInstance as unknown as { selectPlaceholder: () => string; searchPlaceholder: () => string };
    expect(cmp.searchPlaceholder()).toBe('Search...');
    expect(cmp.selectPlaceholder()).toBe('Select an option');
    set(f, { searchPlaceholder: 'Suchen …', selectPlaceholder: 'Bitte wählen' });
    expect(f.nativeElement.innerHTML).toContain('Suchen …');
  });

  it('lc-money: minusLabel, plusLabel (3.16)', () => {
    const f = create(MoneyComponent, { amountMinor: -4217, currency: 'EUR', locale: 'de-DE' });
    expect(text(f.nativeElement, '.lc-money__spoken')).toBe('minus 42,17 Euro');
    set(f, { minusLabel: 'weniger' });
    expect(text(f.nativeElement, '.lc-money__spoken')).toBe('weniger 42,17 Euro');
    set(f, { amountMinor: 4217, signDisplay: 'always' });
    expect(text(f.nativeElement, '.lc-money__spoken')).toBe('plus 42,17 Euro');
    set(f, { plusLabel: 'mehr' });
    expect(text(f.nativeElement, '.lc-money__spoken')).toBe('mehr 42,17 Euro');
  });

  it('lc-checkbox-group: requiredAriaLabel reaches the group name (3.41)', () => {
    const f = create(CheckboxGroupComponent, { legend: 'Rollen', required: true });
    const fieldset = (f.nativeElement as HTMLElement).querySelector('fieldset') as HTMLElement;
    expect(text(f.nativeElement, '.lc-checkbox-group__required-text')).toBe('required');
    expect(computedName(f.nativeElement, fieldset)).toBe('Rollen required');
    set(f, { requiredAriaLabel: 'Pflichtfeld' });
    expect(computedName(f.nativeElement, fieldset)).toBe('Rollen Pflichtfeld');
  });

  it('lc-page-layout: regionLabel, unset by default (3.65)', () => {
    const f = create(PageLayoutComponent);
    const body = () => f.nativeElement.querySelector('.lc-page-layout__body') as HTMLElement;
    expect([body().getAttribute('role'), body().getAttribute('aria-label')]).toEqual([null, null]);
    set(f, { regionLabel: 'Projektdetails' });
    expect([body().getAttribute('role'), computedName(f.nativeElement, body())]).toEqual(['region', 'Projektdetails']);
  });

  it('lc-assignment: poolLabel, slotsLabel and labels (3.65)', () => {
    const f = create(AssignmentComponent, {
      slots: [{ key: 'title', label: 'Titel', required: true }],
      items: [{ key: 'a', label: 'Aufgabe' }],
      searchFrom: 1,
    });
    const el = f.nativeElement as HTMLElement;
    const headings = () => [...el.querySelectorAll('.lc-assignment__heading')].map((h) => h.textContent?.trim());
    const texts = () => [
      text(el, '.lc-assignment__hint'),
      text(el, '.lc-assignment__required'),
      attr(el, '.lc-assignment__search'),
      attr(el, '.lc-assignment__search', 'placeholder'),
    ];
    expect(headings()).toEqual(['Items', 'Slots']);
    // 4.1: the short text of an empty slot the page marks.
    set(f, { invalidSlots: { title: true } });
    expect(text(el, '.lc-assignment__error-text')).toBe('Choose an item');
    set(f, { labels: { missing: 'Element wählen' } });
    expect(text(el, '.lc-assignment__error-text')).toBe('Element wählen');
    set(f, { invalidSlots: {}, labels: {} });
    const counts = () => [...el.querySelectorAll('.lc-assignment__tally')].map((tally) => tally.textContent?.trim());
    const toggle = () => text(el, '.lc-assignment__toggle');
    expect(texts()).toEqual(['Select an item, then a slot, or drag it with the mouse.', 'Required', 'Search items', 'Search items']);
    expect(el.textContent).toContain('Drop or choose an item');
    expect(counts()).toEqual(['1 free', '0 of 1 assigned']);
    set(f, {
      poolLabel: 'Elemente',
      slotsLabel: 'Felder',
      // A part of the texts: the others stay English.
      labels: {
        required: 'Pflicht',
        search: 'Elemente suchen',
        placeholder: 'Element ablegen oder wählen',
        free: '{n} frei',
        assignedCount: '{n} von {m} zugeordnet',
      },
    });
    expect(headings()).toEqual(['Elemente', 'Felder']);
    expect(texts()).toEqual(['Select an item, then a slot, or drag it with the mouse.', 'Pflicht', 'Elemente suchen', 'Elemente suchen']);
    expect(el.textContent).toContain('Element ablegen oder wählen');
    expect(counts()).toEqual(['1 frei', '0 von 1 zugeordnet']);

    set(f, { value: { title: 'a' } });
    expect([text(el, '.lc-assignment__none'), toggle()]).toEqual(['All items are assigned.', 'Show all 1']);
    set(f, { labels: { allAssigned: 'Alle Elemente sind zugeordnet.', showAll: 'Alle {n} anzeigen', showFree: 'Nur freie anzeigen' } });
    expect([text(el, '.lc-assignment__none'), toggle()]).toEqual(['Alle Elemente sind zugeordnet.', 'Alle 1 anzeigen']);
    set(f, { poolShows: 'all' });
    expect(toggle()).toBe('Nur freie anzeigen');
  });

  it('lc-target-bar: valueLabel, forecastLabel, targetLabel, emptyMessage', () => {
    const f = create(TargetBarComponent, { value: 60, forecast: 104, target: 100 });
    const name = () => attr(f.nativeElement, '[role="img"]');
    expect(name()).toBe('Actual 60, Forecast 104, Target 100');
    expect(f.componentInstance.emptyMessage()).toBe('No data');
    set(f, { valueLabel: 'Ist', forecastLabel: 'Prognose', targetLabel: 'Ziel', emptyMessage: 'Keine Daten' });
    expect(name()).toBe('Ist 60, Prognose 104, Ziel 100');
    set(f, { value: undefined, forecast: undefined, target: undefined });
    expect(name()).toBe('Keine Daten');
  });

  it('lc-bar-chart: chartLabel, emptyMessage, unnamedBarLabel, targetLabel, noValueLabel, valueLegend (3.65)', () => {
    const f = create(BarChartComponent, {
      data: [
        { label: 'Okt', value: 12, target: 10 },
        { label: 'Nov', value: 0, target: 11, noValue: true },
        { value: 7 },
      ],
      showLegend: true,
    });
    const name = () => attr(f.nativeElement, 'svg[role="img"]') ?? '';
    const legend = () => (f.nativeElement as HTMLElement).textContent ?? '';
    expect(name()).toBe('Bar chart: Okt 12, Target 10, Nov no value, Target 11, Bar 3 7');
    expect(legend()).toContain('Value');
    expect(legend()).toContain('Target');
    set(f, { chartLabel: 'Balkendiagramm', emptyMessage: 'keine Daten', unnamedBarLabel: 'Balken {n}', targetLabel: 'Plan', noValueLabel: 'kein Wert', valueLegend: 'Ist' });
    expect(name()).toBe('Balkendiagramm: Okt 12, Plan 10, Nov kein Wert, Plan 11, Balken 3 7');
    expect(legend()).not.toMatch(/Value|Target/);
    set(f, { data: [] });
    expect(name()).toBe('Balkendiagramm: keine Daten');
  });

  // Every other chart names itself from the same set of labels (4.1): the English name is the one of 4.0,
  // and with the German labels no English word is left.
  const chartName = (root: HTMLElement) => attr(root, '[aria-label]') ?? '';
  const punkte = (count: number) => (count === 1 ? '1 Punkt' : `${count} Punkte`);

  it('lc-area-chart: chartLabel, emptyMessage, unnamedSeriesLabel, pointsLabel, rangeLabel (4.1)', () => {
    const f = create(AreaChartComponent, { series: [{ label: 'Planung', data: [3, 9] }, { label: '', data: [4] }, { label: 'Pflege', data: [] }] });
    const name = () => chartName(f.nativeElement);
    expect(name()).toBe('Area chart: Planung (2 points, 3 to 9), Series 2 (1 point, 4 to 4), Pflege (no data)');
    set(f, { stacked: true });
    expect(name()).toMatch(/^Stacked area chart: /);
    set(f, { chartLabel: 'Gestapeltes Flächendiagramm', emptyMessage: 'keine Daten', unnamedSeriesLabel: 'Reihe {n}', pointsLabel: punkte, rangeLabel: '{min} bis {max}' });
    expect(name()).toBe('Gestapeltes Flächendiagramm: Planung (2 Punkte, 3 bis 9), Reihe 2 (1 Punkt, 4 bis 4), Pflege (keine Daten)');
    set(f, { chartLabel: '' });
    expect(name()).toMatch(/^Planung \(2 Punkte/);
    set(f, { chartLabel: 'Flächendiagramm', series: [] });
    expect(name()).toBe('Flächendiagramm: keine Daten');
  });

  it('lc-line-chart: the labels of the area chart and noValueLabel (4.1)', () => {
    const f = create(LineChartComponent, {
      series: [{ label: 'Ist', data: [38, null, 52] }, { label: '', data: [4] }, { label: 'Plan', data: [null, null] }, { label: 'Prognose', data: [] }],
    });
    const name = () => chartName(f.nativeElement);
    expect(name()).toBe('Line chart: Ist (2 points, 1 with no value, 38 to 52), Series 2 (1 point, 4 to 4), Plan (2 points with no value), Prognose (no data)');
    set(f, {
      chartLabel: 'Liniendiagramm',
      emptyMessage: 'keine Daten',
      unnamedSeriesLabel: 'Reihe {n}',
      pointsLabel: punkte,
      rangeLabel: '{min} bis {max}',
      noValueLabel: 'ohne Wert',
    });
    expect(name()).toBe('Liniendiagramm: Ist (2 Punkte, 1 ohne Wert, 38 bis 52), Reihe 2 (1 Punkt, 4 bis 4), Plan (2 Punkte ohne Wert), Prognose (keine Daten)');
    set(f, { series: [] });
    expect(name()).toBe('Liniendiagramm: keine Daten');
  });

  it('lc-stacked-bar-chart: chartLabel, emptyMessage (4.1)', () => {
    const f = create(StackedBarChartComponent, {
      categories: [{ label: 'Okt', values: [3, 4] }],
      legends: [{ label: 'Planung' }, { label: 'Pflege' }],
    });
    const name = () => chartName(f.nativeElement);
    expect(name()).toBe('Stacked bar chart (Planung, Pflege): Okt 7');
    set(f, { chartLabel: 'Gestapeltes Balkendiagramm', emptyMessage: 'keine Daten' });
    expect(name()).toBe('Gestapeltes Balkendiagramm (Planung, Pflege): Okt 7');
    set(f, { categories: [] });
    expect(name()).toBe('Gestapeltes Balkendiagramm: keine Daten');
  });

  it('lc-scatter-plot: chartLabel, emptyMessage, unnamedSeriesLabel, pointsLabel, axesLabel (4.1)', () => {
    const f = create(ScatterPlotComponent, {
      series: [{ label: 'Projekte', data: [{ x: 1, y: 2 }, { x: 2, y: 3 }] }, { label: '', data: [{ x: 3, y: 1 }] }],
      xAxisLabel: 'Fläche',
      yAxisLabel: 'Kosten',
    });
    const name = () => chartName(f.nativeElement);
    expect(name()).toBe('Scatter plot (Fläche vs Kosten): Projekte 2 points, Series 2 1 point');
    set(f, { chartLabel: 'Streudiagramm', emptyMessage: 'keine Daten', unnamedSeriesLabel: 'Reihe {n}', pointsLabel: punkte, axesLabel: '{x} zu {y}' });
    expect(name()).toBe('Streudiagramm (Fläche zu Kosten): Projekte 2 Punkte, Reihe 2 1 Punkt');
    set(f, { series: [] });
    expect(name()).toBe('Streudiagramm (Fläche zu Kosten): keine Daten');
  });

  it('lc-radar-chart: chartLabel, emptyMessage, unnamedSeriesLabel, unnamedAxisLabel (4.1)', () => {
    const f = create(RadarChartComponent, { series: [{ label: 'Team', data: [3, 4, 5] }, { label: '', data: [1, 2, 3] }], axes: ['Planung', 'Pflege'] });
    const name = () => chartName(f.nativeElement);
    const drawn = () => [...(f.nativeElement as HTMLElement).querySelectorAll('.lc-radar-chart__label')].map((t) => t.textContent?.trim() ?? '').join('|');
    expect(name()).toBe('Radar chart: Team (Planung 3, Pflege 4, Axis 3 5); Series 2 (Planung 1, Pflege 2, Axis 3 3)');
    expect(drawn()).toContain('Axis 3');
    set(f, { chartLabel: 'Netzdiagramm', emptyMessage: 'keine Daten', unnamedSeriesLabel: 'Reihe {n}', unnamedAxisLabel: 'Achse {n}' });
    expect(name()).toBe('Netzdiagramm: Team (Planung 3, Pflege 4, Achse 3 5); Reihe 2 (Planung 1, Pflege 2, Achse 3 3)');
    expect(drawn()).toContain('Achse 3');
    expect(drawn()).not.toContain('Axis');
    set(f, { series: [] });
    expect(name()).toBe('Netzdiagramm: keine Daten');
  });

  it('lc-waterfall-chart: chartLabel, emptyMessage, unnamedBarLabel (4.1)', () => {
    const f = create(WaterfallChartComponent, { data: [{ label: 'Start', value: 10, type: 'total' }, { label: '', value: 5 }] });
    const name = () => chartName(f.nativeElement);
    expect(name()).toMatch(/^Waterfall chart: Start 10, Bar 2 \+5/);
    set(f, { chartLabel: 'Wasserfalldiagramm', emptyMessage: 'keine Daten', unnamedBarLabel: 'Balken {n}' });
    expect(name()).toMatch(/^Wasserfalldiagramm: Start 10, Balken 2 \+5/);
    set(f, { data: [] });
    expect(name()).toBe('Wasserfalldiagramm: keine Daten');
  });

  it('lc-donut-chart: chartLabel, emptyMessage, unnamedSegmentLabel (4.1)', () => {
    const f = create(DonutChartComponent, { segments: [{ label: 'Material', value: 3 }, { label: '', value: 1 }] });
    const name = () => chartName(f.nativeElement);
    expect(name()).toBe('Donut chart: Material 75%, Segment 2 25%');
    set(f, { thickness: 1 });
    expect(name()).toMatch(/^Pie chart: /);
    set(f, { chartLabel: 'Kreisdiagramm', emptyMessage: 'keine Daten', unnamedSegmentLabel: 'Teil {n}' });
    expect(name()).toBe('Kreisdiagramm: Material 75%, Teil 2 25%');
    set(f, { segments: [] });
    expect(name()).toBe('Kreisdiagramm: keine Daten');
  });

  it('lc-funnel-chart: chartLabel, emptyMessage (4.1)', () => {
    const f = create(FunnelChartComponent, { steps: [{ label: 'Anfragen', value: 200 }, { label: 'Aufträge', value: 50 }] });
    const name = () => chartName(f.nativeElement);
    expect(name()).toBe('Funnel chart: Anfragen 200 (100%), Aufträge 50 (25%)');
    set(f, { chartLabel: 'Trichterdiagramm', emptyMessage: 'keine Daten' });
    expect(name()).toBe('Trichterdiagramm: Anfragen 200 (100%), Aufträge 50 (25%)');
    set(f, { steps: [] });
    expect(name()).toBe('Trichterdiagramm: keine Daten');
  });

  it('lc-gauge: chartLabel, valueOfLabel (4.1)', () => {
    const f = create(GaugeComponent, { value: 72 });
    const name = () => chartName(f.nativeElement);
    expect(name()).toBe('Gauge: 72% of 100%');
    set(f, { chartLabel: 'Anzeige', valueOfLabel: '{value} von {max}' });
    expect(name()).toBe('Anzeige: 72% von 100%');
    set(f, { label: 'Auslastung' });
    expect(name()).toBe('Auslastung: 72% von 100%');
  });

  it('lc-heatmap: chartLabel, emptyMessage, sizeLabel, rangeLabel (4.1)', () => {
    const f = create(HeatmapComponent, { data: [[2, 5, 8]] });
    const name = () => chartName(f.nativeElement);
    expect(name()).toBe('Heatmap: 1 row by 3 columns, values from 2 to 8');
    set(f, {
      chartLabel: 'Auslastung',
      emptyMessage: 'keine Daten',
      sizeLabel: (rows: number, columns: number) => `${rows} ${rows === 1 ? 'Zeile' : 'Zeilen'} mal ${columns} ${columns === 1 ? 'Spalte' : 'Spalten'}`,
      rangeLabel: 'Werte von {min} bis {max}',
    });
    expect(name()).toBe('Auslastung: 1 Zeile mal 3 Spalten, Werte von 2 bis 8');
    set(f, { data: [] });
    expect(name()).toBe('Auslastung: keine Daten');
  });

  it('lc-sparkline: chartLabel, emptyMessage, pointsLabel, rangeLabel (4.1)', () => {
    const f = create(SparklineComponent, { data: [4, 18, 9] });
    const name = () => chartName(f.nativeElement);
    expect(name()).toBe('Sparkline: 3 points, min 4, max 18, last 9');
    set(f, { chartLabel: 'Verlauf', emptyMessage: 'keine Daten', pointsLabel: punkte, rangeLabel: 'min. {min}, max. {max}, zuletzt {last}' });
    expect(name()).toBe('Verlauf: 3 Punkte, min. 4, max. 18, zuletzt 9');
    set(f, { data: [] });
    expect(name()).toBe('Verlauf: keine Daten');
  });

  it('lc-term-band: locale and labels (3.65)', () => {
    const f = create(TermBandComponent, {
      scaleStart: '2026-10-01',
      scaleEnd: '2028-03-31',
      start: '2025-03-01',
      end: '2027-02-28',
      today: '2026-11-17',
      markers: [{ date: '2026-11-30', label: 'Kündigung bis' }],
      locale: 'en-GB',
    });
    const name = () => attr(f.nativeElement, '[role="img"]');
    expect(name()).toBe(
      'Term 1 Mar 2025 to 28 Feb 2027, starts before the period shown; Kündigung bis 30 Nov 2026; today 17 Nov 2026, within the term'
    );
    set(f, {
      locale: 'de-DE',
      labels: {
        range: 'Laufzeit {start} bis {end}',
        startsBefore: 'beginnt vor dem gezeigten Zeitraum',
        today: 'heute {date}, {place}',
        todayWithin: 'innerhalb der Laufzeit',
      },
    });
    expect(name()).toBe(
      'Laufzeit 1. März 2025 bis 28. Feb. 2027, beginnt vor dem gezeigten Zeitraum; Kündigung bis 30. Nov. 2026; heute 17. Nov. 2026, innerhalb der Laufzeit'
    );
    set(f, { start: undefined, end: undefined, markers: [], today: null });
    expect(name()).toBe('No term');
    set(f, { labels: { noTerm: 'Keine Laufzeit' } });
    expect(name()).toBe('Keine Laufzeit');
  });

  it('lc-term-scale: locale and quarterLabel (3.65)', () => {
    const f = create(TermScaleComponent, { scaleStart: '2026-10-01', scaleEnd: '2028-03-31', today: null, locale: 'de-DE' });
    const labels = () => [...(f.nativeElement as HTMLElement).querySelectorAll('.lc-term-scale__label')].map((l) => l.textContent ?? '');
    expect(labels().some((l) => l === 'Q2')).toBe(true);
    set(f, { quarterLabel: '{n}. Quartal' });
    expect(labels().some((l) => l === '2. Quartal')).toBe(true);
    expect(labels().some((l) => l.startsWith('Q'))).toBe(false);
  });
});
