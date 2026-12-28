import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { NgTemplateOutlet } from '@angular/common';
import { TmplAstContent, TmplAstElement, TmplAstLetDeclaration, TmplAstNode, parseTemplate } from '@angular/compiler';
import { Component, TemplateRef, Type, contentChild, input } from '@angular/core';
import { provideRouter } from '@angular/router';
import { AppShellComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { ConfirmDialogComponent } from '@lifecorner/angular-ui-kit/confirm-dialog';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
import { PipelineComponent } from '@lifecorner/angular-ui-kit/pipeline';
import { SidenavComponent, SidenavLabelDirective, SidenavRailDirective } from '@lifecorner/angular-ui-kit/sidenav';
import { SidenavPlaceholderComponent } from '@lifecorner/angular-ui-kit/sidenav-placeholder';
import { WaterfallChartComponent } from '@lifecorner/angular-ui-kit/waterfall-chart';
import { PAGE, hydrate } from '../testing/hydrate';
import { fakeTopLayer } from '../testing/top-layer';

const item = (id: string, label: string, more: Partial<NavigationItem> = {}): NavigationItem => ({ id, label, icon: '', route: `/${id}`, displayOrder: 0, ...more });

const ITEMS: NavigationItem[] = [
  item('overview', 'Overview', { icon: 'home' }),
  item('projects', 'Projects', {
    icon: 'folder',
    children: [
      item('roof-garden', 'Morgenbucht roof garden', { action: { icon: 'plus', ariaLabel: 'New task' } }),
      item('courtyard', 'Ostkai courtyard', { icon: 'building-library', children: [item('plans', 'Plans')] }),
    ],
  }),
  item('people', 'People', { isSection: true, collapsible: true, children: [item('team', 'Team', { children: [item('absences', 'Absences')] })] }),
  item('tasks', 'Tasks', { icon: 'check-circle' }),
];

const page = (template: string, imports: Type<unknown>[]): Type<unknown> => {
  @Component({ selector: PAGE, template, imports })
  class PageComponent {
    readonly items = ITEMS;
    readonly open = ['projects', 'courtyard', 'team'];
    readonly steps = [{ label: 'Plan', status: 'done' }, { label: 'Build', status: 'active' }];
    readonly costs = [{ label: 'Budget', value: 40 }, { label: 'Plants', value: -8 }];
  }
  return PageComponent;
};

/** A component of the app that draws a template of its page, as `lcSidenavLabel` does. */
@Component({ selector: 'lc-rows', template: '@for (row of rows(); track row) {<ng-container [ngTemplateOutlet]="cell()" [ngTemplateOutletContext]="{ $implicit: row }" />}', imports: [NgTemplateOutlet] })
class RowsComponent {
  readonly rows = input<readonly unknown[]>([]);
  readonly cell = contentChild.required(TemplateRef);
}

const nav = '[items]="items" [expandedGroups]="open"';
/** What the page is, a text or attribute that proves it was drawn, its template and its components. */
const PAGES: [string, string, string, Type<unknown>[]][] = [
  ['a sidenav with open groups', 'Absences', `<lc-sidenav mode="docked" ${nav} />`, [SidenavComponent]],
  ['a sidenav whose groups are links', 'Absences', `<lc-sidenav mode="docked" ${nav} [groupLinks]="true" [reserveIcon]="true" />`, [SidenavComponent]],
  ['a sidenav as a rail', 'lc-sidenav--collapsed', `<lc-sidenav mode="docked" ${nav} [collapsed]="true" />`, [SidenavComponent]],
  ['an open navigation drawer', 'aria-modal="true"', `<lc-sidenav mode="drawer" ${nav} [open]="true" />`, [SidenavComponent]],
  ['a sidenav in the app shell', 'Absences', `<lc-app-shell><lc-sidenav shell-nav mode="docked" ${nav} /><p>Page</p></lc-app-shell>`, [AppShellComponent, SidenavComponent]],
  ['a sidenav with labels of the app', '<b>Absences</b>', `<lc-sidenav mode="docked" ${nav}><ng-template lcSidenavLabel let-item><span>@let label = item.label;@if (label) {<b>{{ label }}</b>}</span></ng-template></lc-sidenav>`, [SidenavComponent, SidenavLabelDirective]],
  ['the placeholder of a sidenav', 'lc-sidenav__nav-children', `<lc-sidenav-placeholder ${nav} [reserveIcon]="true" />`, [SidenavPlaceholderComponent]],
  ['an open modal', 'role="dialog"', '<lc-modal [open]="true" title="Move the task">@if (items.length) {<p>To which project?</p>}</lc-modal>', [ModalComponent]],
  ['an open drawer', 'role="dialog"', '<lc-drawer [open]="true" title="Filters">@if (items.length) {<p>Status</p>}</lc-drawer>', [DrawerComponent]],
  ['an open drawer around a template of the page', '<b>Overview</b>', '<lc-drawer [open]="true" title="Filters"><lc-rows [rows]="items"><ng-template let-row>@let label = row.label;@if (label) {<b>{{ label }}</b>}</ng-template></lc-rows></lc-drawer>', [DrawerComponent, RowsComponent]],
  ['… with an element before the @let', '<b>Overview</b>', '<lc-drawer [open]="true" title="Filters"><lc-rows [rows]="items"><ng-template let-row><i></i>@let label = row.label;@if (label) {<b>{{ label }}</b>}</ng-template></lc-rows></lc-drawer>', [DrawerComponent, RowsComponent]],
  ['… in a drawer without a backdrop', '<b>Overview</b>', '<lc-drawer [open]="true" title="Filters" [showBackdrop]="false"><lc-rows [rows]="items"><ng-template let-row><i></i>@let label = row.label;@if (label) {<b>{{ label }}</b>}</ng-template></lc-rows></lc-drawer>', [DrawerComponent, RowsComponent]],
  ['an open modal around a template of the page', '<b>Overview</b>', '<lc-modal [open]="true" title="Move the task"><lc-rows [rows]="items"><ng-template let-row>@let label = row.label;@if (label) {<b>{{ label }}</b>}</ng-template></lc-rows></lc-modal>', [ModalComponent, RowsComponent]],
  ['… in the footer of the modal', '<b>Overview</b>', '<lc-modal [open]="true" title="Move the task"><lc-rows slot="footer" [rows]="items"><ng-template let-row>@let label = row.label;@if (label) {<b>{{ label }}</b>}</ng-template></lc-rows></lc-modal>', [ModalComponent, RowsComponent]],
  ['an open navigation drawer around a template of the page', '<b>Overview</b>', `<lc-sidenav mode="drawer" ${nav} [open]="true"><lc-rows [rows]="items"><ng-template let-row>@let label = row.label;@if (label) {<b>{{ label }}</b>}</ng-template></lc-rows></lc-sidenav>`, [SidenavComponent, RowsComponent]],
  ['… above the entries of the drawer', '<b>Overview</b>', `<lc-sidenav mode="drawer" ${nav} [open]="true"><lc-rows sidenav-top [rows]="items"><ng-template let-row>@let label = row.label;@if (label) {<b>{{ label }}</b>}</ng-template></lc-rows></lc-sidenav>`, [SidenavComponent, RowsComponent]],
  ['a docked sidenav around a template of the page', '<b>Overview</b>', `<lc-sidenav mode="docked" ${nav}><lc-rows sidenav-bottom [rows]="items"><ng-template let-row>@let label = row.label;@if (label) {<b>{{ label }}</b>}</ng-template></lc-rows></lc-sidenav>`, [SidenavComponent, RowsComponent]],
  ['a sidenav with labels of the app that begin with an @let', '<b>Absences</b>', `<lc-sidenav mode="docked" ${nav}><ng-template lcSidenavLabel let-item>@let label = item.label;@if (label) {<b>{{ label }}</b>}</ng-template></lc-sidenav>`, [SidenavComponent, SidenavLabelDirective]],
  ['a rail drawn by the app that begins with an @let', '<b>Overview</b>', `<lc-sidenav mode="docked" ${nav} [collapsed]="true"><ng-template lcSidenavRail let-entries>@let first = entries[0];@if (first) {<b>{{ first.label }}</b>}</ng-template></lc-sidenav>`, [SidenavComponent, SidenavRailDirective]],
  ['an open confirm dialog', 'role="dialog"', '<lc-confirm-dialog [open]="true" title="Delete the task?" message="The task is removed." />', [ConfirmDialogComponent]],
  ['an @let at the top of a loop', 'Plants', '<lc-pipeline [steps]="steps" /><lc-waterfall-chart [data]="costs" />', [PipelineComponent, WaterfallChartComponent]],
];

/**
 * A prerendered page has to start on the HTML it was sent with. Angular finds the node after an
 * `@let` or an `<ng-content>` by a path. At the top of a block or an `<ng-template>`, with no
 * element of that block above it, the path starts at the component's host. If the template has a
 * `cdkTrapFocus`, its anchor stands in front of the trapped element by then, and the server
 * didn't send it: the path ends one node off (NG0502), links do nothing and rows are missing.
 * A page can write such a template too and have it drawn inside a panel. That is why `lc-drawer`,
 * `lc-modal` and `lc-sidenav` (docked too) add the anchors of their trap after the render (since
 * 4.2). The lightbox of `lc-gallery` and the calendar of `lc-date-range-picker` open only in the
 * browser.
 */
describe('hydration of a prerendered page', () => {
  let topLayer: ReturnType<typeof fakeTopLayer>;

  beforeAll(() => {
    topLayer = fakeTopLayer();
    const none = () => undefined;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: (media: string) => ({ media, matches: false, addEventListener: none, removeEventListener: none, addListener: none, removeListener: none }),
    });
    // Angular counts the nodes it took over, and the CDK finds nothing focusable without a layout.
    jest.spyOn(console, 'log').mockImplementation(none);
    jest.spyOn(console, 'warn').mockImplementation(none);
  });

  afterAll(() => {
    topLayer.restore();
    jest.restoreAllMocks();
  });

  it.each(PAGES)('%s starts on the HTML it was sent with', async (_name, shows, template, imports) => {
    const { html, errors, lost } = await hydrate(page(template, imports), [provideRouter([{ path: '**', children: [] }])]);

    expect(html).toContain(shows);
    expect(errors).toEqual([]);
    expect(lost).toEqual([]);
  }, 20_000);
});

/** The same trap in the parts of a template that no page above draws. */
describe('templates with a focus trap', () => {
  /** A block, an `<ng-template>` or a part of a block (a branch, a case, `@empty`): it draws its nodes as a view of its own. */
  interface Block {
    children?: TmplAstNode[];
    branches?: Block[];
    groups?: Block[];
    empty?: Block;
    placeholder?: Block;
    loading?: Block;
    error?: Block;
  }
  const viewsOf = (node: Block): TmplAstNode[][] =>
    [node, ...(node.branches ?? []), ...(node.groups ?? []), node.empty, node.placeholder, node.loading, node.error].flatMap((part) => (part?.children ? [part.children] : []));

  const leavesPath = (node: TmplAstNode) => node instanceof TmplAstLetDeclaration || node instanceof TmplAstContent;

  /** The lines of each `@let` and `<ng-content>` whose next node is looked up from the host. (An `@let` that no inner block reads would be harmless; the rule asks for its place too.) */
  const fromHost = (nodes: TmplAstNode[], inView = false, inElement = false): number[] =>
    nodes.flatMap((node, i) => [
      ...(inView && !inElement && leavesPath(node) && nodes.slice(i + 1).some((next) => !leavesPath(next)) ? [node.sourceSpan.start.line + 1] : []),
      // An ng-container is no node of the page.
      ...(node instanceof TmplAstElement ? fromHost(node.children, inView, node.name !== 'ng-container') : viewsOf(node as Block).flatMap((view) => fromHost(view, true))),
    ]);

  const linesOf = (template: string) => fromHost(parseTemplate(template, 'template.html').nodes);

  const trapped = (readdirSync(__dirname, { recursive: true }) as string[])
    .filter((file) => /\.component\.(html|ts)$/.test(file))
    .flatMap((file): [string, string][] => {
      const text = readFileSync(join(__dirname, file), 'utf8');
      return (file.endsWith('.html') ? [text] : [...text.matchAll(/\btemplate:\s*`([^`]*)`/g)].map((match) => match[1])).map((template) => [file, template]);
    })
    .filter(([, template]) => /[\s[]cdkTrapFocus[\]\s=>]/.test(template));

  it('finds an @let or an <ng-content> that has no element of its block above it', () => {
    expect(linesOf('<p>@if (a) {\n@let b = a;\n<i>{{ b }}</i>}</p>')).toEqual([2]);
    expect(linesOf('@for (a of b; track a) {<p></p>} @empty {\n<ng-content /><p></p>}')).toEqual([2]);
    expect(linesOf('@switch (a) {@case (1) {<ng-container>\n@let b = a;{{ b }}</ng-container>}}')).toEqual([2]);
    expect(linesOf('<ng-template>\n@let b = a;<p>{{ b }}</p></ng-template>')).toEqual([2]);
    expect(linesOf('@let b = a;<ng-content /><p>@if (b) {<i>@let c = b;{{ c }}</i><ng-content select="x" />}</p>')).toEqual([]);
  });

  it.each(trapped)('%s: each @let and <ng-content> of a block stands in an element', (_file, template) => {
    expect(linesOf(template)).toEqual([]);
  });
});
