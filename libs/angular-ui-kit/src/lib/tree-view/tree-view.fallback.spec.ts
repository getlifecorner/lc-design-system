import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { resetIconCache, resetIconWarnings } from '../icon/icon.component';
import { ICON_FILE, ICON_FOLDER, ICON_FOLDER_OPEN } from '@lifecorner/angular-ui-kit/icons';
import { TreeViewComponent, type TreeNode } from './tree-view.component';

/** An app that serves no Tabler folder (4.2): a file or folder row shows its plain glyph, never the "?" box. */
const NODES: TreeNode[] = [
  { name: 'server.ts' },
  { name: 'invoice.pdf', icon: 'brand-adobe' },
  { name: 'open', icon: 'brand-git', expanded: true, children: [{ name: 'a.zip' }] },
  { name: 'closed', icon: 'brand-docker', children: [{ name: 'b.txt' }] },
  { name: 'Orders', type: 'service', icon: 'brand-golang' },
  { name: 'Customers', type: 'service' },
];

describe('TreeViewComponent without the icon folder', () => {
  let fixture: ComponentFixture<TreeViewComponent>;
  let http: HttpTestingController;

  beforeEach(() => {
    resetIconCache();
    resetIconWarnings();
    TestBed.configureTestingModule({
      imports: [TreeViewComponent],
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(TreeViewComponent);
    fixture.componentRef.setInput('nodes', NODES);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  const pathsOf = (markup: string) => [...markup.matchAll(/<path[^>]* d="([^"]*)"/g)].map(([, d]) => d).join(' ');
  const row = (name: string) =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.lc-tree-view__item')).find((item) => item.textContent?.includes(name));
  const glyph = (name: string) =>
    Array.from(row(name)?.querySelectorAll('.lc-tree-view__icon svg > *') ?? [], (part) => part.getAttribute('d') ?? part.tagName).join(' ');

  it('asks once for each glyph and shows the plain file or folder', () => {
    const requests = http.match(() => true);
    expect(requests.map((request) => request.request.url.split('/').pop()).sort()).toEqual([
      'brand-adobe.svg', 'brand-docker.svg', 'brand-git.svg', 'brand-golang.svg', 'brand-typescript.svg', 'file-zip.svg',
    ]);
    for (const request of requests) request.flush('', { status: 403, statusText: 'Forbidden' });
    fixture.detectChanges();

    expect(glyph('server.ts')).toBe(pathsOf(ICON_FILE.svg));
    expect(glyph('a.zip')).toBe(pathsOf(ICON_FILE.svg));
    expect(glyph('invoice.pdf')).toBe(pathsOf(ICON_FILE.svg));
    expect(glyph('open')).toBe(pathsOf(ICON_FOLDER_OPEN.svg));
    expect(glyph('closed')).toBe(pathsOf(ICON_FOLDER.svg));
    // A type of the app has no plain glyph: its own icon shows the box, no icon shows the dot.
    expect(glyph('Orders')).toBe('rect text');
    expect(row('Customers')?.querySelector('.lc-tree-view__type-dot')).not.toBeNull();
  });
});
