import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DiffViewerComponent } from '@lifecorner/angular-ui-kit/diff-viewer';
import { DocumentViewerComponent } from '@lifecorner/angular-ui-kit/document-viewer';
import { FileUploadComponent, type FileUploadFile } from '@lifecorner/angular-ui-kit/file-upload';
import { GalleryComponent, type GalleryItem } from '@lifecorner/angular-ui-kit/gallery';
import { SplitPaneComponent } from '@lifecorner/angular-ui-kit/split-pane';
import { TreeViewComponent, type TreeNode } from '@lifecorner/angular-ui-kit/tree-view';
import { other, type Project } from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

/** Square metres of each area in the two versions of the planting plan. */
const PLAN_2 = [12, 40, 18, 4];
const PLAN_3 = [16, 36, 18, 6, 2];
const SKETCHES = ['before', 'waterproofing', 'raised-beds', 'grasses', 'terrace', 'irrigation'];

/** The third tab: the folders with a preview beside them, the sketches, and what changed in the plan. */
@Component({
  selector: 'demo-project-files',
  imports: [CardComponent, DiffViewerComponent, DocumentViewerComponent, FileUploadComponent, GalleryComponent, SplitPaneComponent, TreeViewComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-files.html',
  styleUrl: './project-files.scss',
})
export class ProjectFiles {
  readonly project = input.required<Project>();

  protected readonly lang = inject(LangService);
  protected readonly t = computed(() => this.lang.t().detail);
  protected readonly kit = this.lang.kit;

  protected readonly selected = signal<string | null>('plan3');
  private readonly added = signal<readonly string[]>([]);
  protected readonly tree = computed((): TreeNode[] => {
    const t = this.t();
    return [
      { id: 'plans', name: t.plans, type: 'folder', expanded: true, children: [{ id: 'plan3', name: t.plan3, type: 'file' }, { id: 'plan2', name: t.plan2, type: 'file', status: 'muted' }] },
      {
        id: 'notes', name: t.notes, type: 'folder', expanded: true,
        children: [{ id: 'note', name: this.lang.text(other.deliveryNote).replace('.pdf', '.md'), type: 'file' }, ...this.added().map((name) => ({ id: `new-${name}`, name, type: 'file' as const, status: 'added' as const }))],
      },
    ];
  });

  private planText(sizes: readonly number[], version: string): string {
    const t = this.t();
    const names = [t.area1, t.area2, t.area3, t.area4, t.area5];
    const rows = sizes.map((size, i) => `| ${names[i]} | ${size}${i < 3 ? ' m²' : ''} |`).join('\n');
    return `## ${t.diff}, ${version}\n\n${this.lang.text(this.project().name)}\n\n| ${t.areas} | |\n|---|---|\n${rows}`;
  }
  /** The file that is chosen in the tree. */
  protected readonly file = computed(() => {
    const t = this.t();
    const id = this.selected();
    if (id === 'plan2') return { name: t.plan2, content: this.planText(PLAN_2, t.oldLabel) };
    if (id === 'note') return { name: this.lang.text(other.deliveryNote).replace('.pdf', '.md'), content: this.deliveryNote() };
    if (id?.startsWith('new-')) return { name: id.slice(4), content: `## ${id.slice(4)}\n\n${t.uploaded}` };
    return { name: t.plan3, content: this.planText(PLAN_3, t.newLabel) };
  });
  private readonly deliveryNote = computed(() => {
    const name = this.lang.text(this.project().name);
    const supplier = this.lang.text(other.supplier);
    return this.lang.lang() === 'de'
      ? `## Lieferschein November 2026\n\n${supplier} an Farnholm, ${name}\n\n| Position | Menge |\n|---|---|\n| Substrat | 12 Paletten |\n| Gräser | 240 Stück |`
      : `## Delivery note November 2026\n\n${supplier} to Farnholm, ${name}\n\n| Item | Quantity |\n|---|---|\n| Substrate | 12 pallets |\n| Grasses | 240 pieces |`;
  });

  protected choose(id: string | null): void {
    // A folder opens and closes; the preview stays with the last file.
    if (id && id !== 'plans' && id !== 'notes') this.selected.set(id);
  }
  protected add(files: FileUploadFile[]): void {
    const names = files.map((file) => file.name);
    if (!names.length) return;
    this.added.update((list) => [...new Set([...list, ...names])]);
    this.selected.set(`new-${names[0]}`);
  }

  protected readonly sketches = computed((): GalleryItem[] => {
    const t = this.t();
    const names = [t.sketch1, t.sketch2, t.sketch3, t.sketch4, t.sketch5, t.sketch6];
    return SKETCHES.map((file, i) => ({ src: `sample/sketch-${file}.svg`, alt: names[i], caption: names[i] }));
  });

  private lines(sizes: readonly number[]): string {
    const t = this.t();
    return sizes.map((size, i) => `${[t.area1, t.area2, t.area3, t.area4, t.area5][i]}: ${size}${i < 3 ? ' m²' : ''}`).join('\n');
  }
  protected readonly before = computed(() => this.lines(PLAN_2));
  protected readonly after = computed(() => this.lines(PLAN_3));
}
