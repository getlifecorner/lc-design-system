import type { BottomNavItem } from '@lifecorner/angular-ui-kit/bottom-nav';
import type { CommandPaletteGroup } from '@lifecorner/angular-ui-kit/command-palette';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
import { customerById, invoices, nextVisits, openTasks, projectOf, projects, type Text } from '../data/sample';
import type { Dict } from '../i18n/en';

/** What the navigation reads: the texts and the current language. */
interface Words {
  readonly t: Dict;
  readonly text: (value: Text) => string;
}

const openIn = (slug: string): number => openTasks.filter((task) => task.project === slug).length;

/**
 * The tree of the workspace: the overview, then the areas in named sections.
 * Each area has its own colour, a project its own; a plain number counts what
 * is open, a pill asks for attention.
 */
export function navigationTree({ t, text }: Words): NavigationItem[] {
  const n = t.nav;
  const count = (value: number) => ({ value, ariaLabel: n.openCount.replace('{n}', String(value)) });
  const overdue = invoices.filter((invoice) => invoice.status === 'overdue').length;
  return [
    { id: 'overview', icon: 'home', label: n.overview, route: '/overview', displayOrder: 1, accent: 1 },
    {
      id: 'work', icon: '', label: n.work, route: '', displayOrder: 2, isSection: true,
      children: [
        {
          id: 'projects', icon: 'folder', label: n.projects, route: '', displayOrder: 1, accent: 5,
          badge: { value: projects.length, ariaLabel: n.projectCount.replace('{n}', String(projects.length)) },
          children: [
            { id: 'all-projects', icon: 'list', label: n.allProjects, route: '/projects', displayOrder: 0 },
            ...projects.map((project, i): NavigationItem => ({
              id: project.slug, icon: project.icon, label: project.short, tooltip: text(project.name), route: `/projects/${project.slug}`, displayOrder: i + 1, accent: project.accent,
              ...(project.status === 'delayed'
                ? { badge: { value: openIn(project.slug), tone: 'warning', ariaLabel: n.openCount.replace('{n}', String(openIn(project.slug))) } }
                : openIn(project.slug) ? { badge: count(openIn(project.slug)) } : {}),
            })),
          ],
        },
        { id: 'tasks', icon: 'checklist', label: n.tasks, route: '/tasks', matchRoutes: ['/tasks'], displayOrder: 2, accent: 3, badge: count(openTasks.length) },
        { id: 'visits', icon: 'calendar', label: n.visits, route: '/visits', displayOrder: 3, accent: 2, badge: { value: nextVisits.length, ariaLabel: n.visitCount.replace('{n}', String(nextVisits.length)) } },
      ],
    },
    {
      id: 'money', icon: '', label: n.money, route: '', displayOrder: 3, isSection: true,
      children: [
        { id: 'costs', icon: 'wallet', label: n.costs, route: '/costs', displayOrder: 1, accent: 4, badge: { value: overdue, tone: 'warning', ariaLabel: n.overdueCount.replace('{n}', String(overdue)) } },
        { id: 'reports', icon: 'chart-bar-square', label: n.reports, route: '/reports', displayOrder: 2, accent: 6 },
      ],
    },
    {
      id: 'other', icon: '', label: n.other, route: '', displayOrder: 4, isSection: true,
      children: [
        { id: 'settings', icon: 'settings', label: n.settings, route: '/settings', displayOrder: 1 },
        { id: 'components', icon: 'stack-2', label: n.components, route: '/components', displayOrder: 2 },
      ],
    },
  ];
}

/** The folded navigation: one symbol per area, without the section names. */
export const railItems = (tree: readonly NavigationItem[]): NavigationItem[] => tree.flatMap((item) => (item.isSection ? (item.children ?? []) : [item]));

/** The bottom bar on phones and tablets: the four areas used most, then "More", which opens the whole tree. */
export function barItems({ t }: Words): BottomNavItem[] {
  const n = t.nav;
  return [
    { id: 'overview', icon: 'home', label: n.overview, route: '/overview', displayOrder: 1 },
    { id: 'projects', icon: 'folder', label: n.projects, route: '/projects', displayOrder: 2 },
    { id: 'tasks', icon: 'checklist', label: n.tasks, route: '/tasks', displayOrder: 3 },
    { id: 'costs', icon: 'wallet', label: n.costs, route: '/costs', displayOrder: 4 },
  ];
}

/** The groups of the command palette: pages, projects and open tasks that match the query. */
export function paletteGroups(words: Words, query: string): CommandPaletteGroup<string>[] {
  const { t, text } = words;
  const q = query.trim().toLowerCase();
  const match = (...values: string[]) => !q || values.some((value) => value.toLowerCase().includes(q));
  const n = t.nav;
  const pages = railItems(navigationTree(words)).map((item) => ({ id: `p-${item.id}`, label: item.label, icon: item.icon, data: item.route || '/projects' }));
  return [
    { id: 'pages', heading: n.pages, items: pages.filter((item) => match(item.label)) },
    {
      id: 'projects', heading: n.projects,
      items: projects
        .map((p) => ({ id: `pr-${p.slug}`, label: text(p.name), description: text(customerById(p.customer).name), icon: p.icon, data: `/projects/${p.slug}` }))
        .filter((item) => match(item.label, item.description)),
    },
    {
      id: 'tasks', heading: n.tasks,
      items: openTasks
        .map((task) => ({ id: `t-${task.id}`, label: text(task.title), description: text(projectOf(task.project).name), icon: 'checklist', data: `/projects/${task.project}` }))
        .filter((item) => match(item.label, item.description))
        .slice(0, q ? 9 : 4),
    },
  ].filter((group) => group.items.length);
}
