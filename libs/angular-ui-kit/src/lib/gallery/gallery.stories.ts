import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ButtonComponent } from '../button/button.component';
import { DrawerComponent } from '../drawer/drawer.component';
import { ModalComponent } from '../modal/modal.component';
import { ToastOutletComponent } from '../toast/toast-outlet.component';
import { ToastService } from '../toast/toast.service';
import { GalleryComponent, GalleryItem } from './gallery.component';

/** Story helper: saves a note and says so with a toast, the way a page calls it. */
@Component({
  selector: 'lc-story-gallery-note-button',
  standalone: true,
  imports: [ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-button variant="ghost" (clicked)="save()">{{ label() }}</lc-button>`,
})
class StoryGalleryNoteButtonComponent {
  readonly label = input.required<string>();
  readonly message = input.required<string>();
  private readonly toasts = inject(ToastService);

  protected save(): void {
    this.toasts.show({ message: this.message(), tone: 'success', duration: 0, position: 'bottom-center' });
  }
}

/** Drawings of the sample company's projects (served for the stories only). */
const DRAWINGS = [
  { file: 'before', caption: 'The roof before', category: 'Planning' },
  { file: 'waterproofing', caption: 'Waterproofing', category: 'Building' },
  { file: 'raised-beds', caption: 'Raised beds', category: 'Building' },
  { file: 'grasses', caption: 'Grasses', category: 'Planting' },
  { file: 'terrace', caption: 'Terrace', category: 'Building' },
  { file: 'irrigation', caption: 'Irrigation', category: 'Planning' },
];

function drawings(count: number, withCategories = false): GalleryItem[] {
  return Array.from({ length: count }, (_, i) => {
    const { file, caption, category } = DRAWINGS[i % DRAWINGS.length];
    const src = `/sample/sketch-${file}.svg`;
    const name = i < DRAWINGS.length ? caption : `${caption}, view ${Math.floor(i / DRAWINGS.length) + 1}`;
    return { src, thumbnail: src, alt: name, caption: name, ...(withCategories ? { category } : {}) };
  });
}

const meta: Meta<GalleryComponent> = {
  title: 'Data Display/Gallery',
  component: GalleryComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
Gallery component for displaying image collections with lightbox.

Use for a set of images with a lightbox and filters. One responsive image is \`lc-picture\`.

**Key Features:**
- Grid and masonry layout modes
- Responsive column count via size presets (sm, md, lg thumbnails)
- Configurable custom column count
- Lightbox overlay with navigation (prev/next); since 4.2 in the browser's top layer, so it covers the whole window also from a dialog or a drawer, and toasts stay above it
- Keyboard navigation (Arrow keys, Escape)
- Optional captions and category filtering
- Lazy loading with placeholder shimmer
- Zoom control in lightbox
- Download button in lightbox
- Dark/light theme support
`,
      },
    },
  },
  argTypes: {
    layout: { control: 'select', options: ['grid', 'masonry'], description: '`grid` (tiles of one `aspectRatio`) or `masonry` (columns, each image at its own height)', table: { defaultValue: { summary: 'grid' } } },
    size: { control: 'select', options: ['sm', 'md', 'lg'], description: 'Thumbnail size preset — controls column count (sm=4col, md=3col, lg=2col)', table: { defaultValue: { summary: 'md' } } },
    maxItems: { control: 'number', description: 'Show at most this many tiles; the last one shows the count of the rest', table: { defaultValue: { summary: 'null' } } },
  },
};
export default meta;

type Story = StoryObj<GalleryComponent>;

export const Default: Story = {
  args: {
    items: drawings(9),
    layout: 'grid',
    size: 'md',
    gap: 8,
    showCaptions: false,
    enableLightbox: true,
  },
};

export const WithCaptions: Story = {
  args: {
    items: drawings(6),
    layout: 'grid',
    size: 'md',
    showCaptions: true,
  },
};

export const WithCategories: Story = {
  args: {
    items: drawings(12, true),
    layout: 'grid',
    size: 'md',
    showCaptions: true,
  },
};

export const MasonryLayout: Story = {
  args: {
    items: drawings(12),
    layout: 'masonry',
    size: 'md',
    showCaptions: true,
  },
};

export const SmallThumbnails: Story = {
  args: {
    items: drawings(16),
    layout: 'grid',
    size: 'sm',
    gap: 4,
  },
};

export const LargeThumbnails: Story = {
  args: {
    items: drawings(4),
    layout: 'grid',
    size: 'lg',
    showCaptions: true,
    gap: 12,
  },
};

/** Twelve pictures in a row of six: the last tile counts the rest ("+6") and opens the lightbox. Since 4.0. */
export const MaxVisible: Story = {
  name: 'Count of the rest (maxItems)',
  args: {
    items: drawings(12),
    layout: 'grid',
    columns: 3,
    gap: 12,
    showCaptions: true,
    maxItems: 6,
  },
};

export const CustomColumns: Story = {
  args: {
    items: drawings(10),
    layout: 'grid',
    columns: 5,
    gap: 6,
  },
};

export const LightboxDisabled: Story = {
  args: {
    items: drawings(6),
    layout: 'grid',
    size: 'md',
    enableLightbox: false,
  },
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27: the second category filter is focused as Tab would focus it (in the story view). Filter buttons show the kit ring: 2 px `--lc-focus`, 2 px outside, `Highlight` in forced colours. A mouse click shows none (`:focus-visible`). Since 4.3, Previous and Next pass the focus on to the full-size view when they disappear at the first or last picture, so the next Tab goes on inside it.',
      },
    },
  },
  args: {
    items: drawings(4, true),
    layout: 'grid',
    size: 'md',
    showCaptions: true,
  },
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelectorAll<HTMLElement>('.gallery__filter-btn')[1]?.focus({ preventScroll: true });
  },
};

/** Opens the dialog of the story and the second picture in it, in the story view only. */
const openPictureInDialog: Story['play'] = async ({ canvasElement, viewMode }) => {
  if (viewMode !== 'story') return;
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  await wait(100);
  canvasElement.querySelector<HTMLButtonElement>('lc-button button')?.click();
  await wait(300);
  document.querySelectorAll<HTMLElement>('.lc-modal .gallery__item')[1]?.click();
  await wait(200);
};

/** Since 4.2: a picture opened from a dialog or a drawer covers the whole window. */
export const InADialog: Story = {
  name: 'In a Dialog',
  decorators: [moduleMetadata({ imports: [ButtonComponent, DrawerComponent, ModalComponent, StoryGalleryNoteButtonComponent, ToastOutletComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: a picture opened from „Site plan“ (a dialog) or „All drawings“ (a drawer) lies above both, over the whole window. Escape and × close the picture first and give the focus back to its tile; the dialog stays open and the page below stays locked. „Save the note“ shows a toast, and it stays above the picture. The story opens the dialog and its second picture (in the story view).',
      },
      story: { inline: false, height: '560px' },
    },
  },
  render: () => ({
    props: { planOpen: false, allOpen: false, planTrigger: null, allTrigger: null, few: drawings(3), many: drawings(12) },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: var(--lc-gap-sm);">
        <lc-button variant="outline" (click)="planTrigger = $any($event.currentTarget); planOpen = true">Site plan</lc-button>
        <lc-button variant="outline" (click)="allTrigger = $any($event.currentTarget); allOpen = true">All drawings</lc-button>
      </div>
      <lc-modal [open]="planOpen" (openChange)="planOpen = $event" [returnFocusTo]="planTrigger" ariaLabelledBy="site-plan-title">
        <h2 slot="header" id="site-plan-title">Site plan</h2>
        <lc-gallery slot="body" [items]="few" [showCaptions]="true" />
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: var(--lc-gap-sm); justify-content: flex-end;">
          <lc-story-gallery-note-button label="Save the note" message="Note saved." />
          <lc-button variant="primary" (click)="planOpen = false">Done</lc-button>
        </div>
      </lc-modal>
      <lc-drawer [open]="allOpen" (closed)="allOpen = false" title="All drawings" [returnFocusTo]="allTrigger">
        <lc-gallery [items]="many" size="lg" [showCaptions]="true" />
      </lc-drawer>
      <lc-toast-outlet />`,
  }),
  play: openPictureInDialog,
};

/** The same in German. */
export const InADialogDe: Story = {
  name: 'In a Dialog DE',
  decorators: InADialog.decorators,
  parameters: {
    controls: { disable: true },
    docs: {
      description: { story: '*In a Dialog* in German, with every name of the picture view translated.' },
      story: { inline: false, height: '560px' },
    },
  },
  render: () => ({
    props: {
      planOpen: false,
      planTrigger: null,
      few: [
        ['before', 'Das Dach vorher'],
        ['waterproofing', 'Abdichtung'],
        ['raised-beds', 'Hochbeete'],
      ].map(([file, caption]) => ({ src: `/sample/sketch-${file}.svg`, alt: caption, caption })),
    },
    template: `
      <lc-button lang="de" variant="outline" (click)="planTrigger = $any($event.currentTarget); planOpen = true">Lageplan</lc-button>
      <lc-modal lang="de" [open]="planOpen" (openChange)="planOpen = $event" [returnFocusTo]="planTrigger" ariaLabelledBy="lageplan-title" closeAriaLabel="Schließen">
        <h2 slot="header" id="lageplan-title">Lageplan</h2>
        <lc-gallery slot="body" [items]="few" [showCaptions]="true" lightboxAriaLabel="Bild in voller Größe" zoomOutAriaLabel="Verkleinern"
          zoomInAriaLabel="Vergrößern" resetZoomAriaLabel="Zoom zurücksetzen" downloadAriaLabel="Herunterladen" closeAriaLabel="Schließen"
          previousAriaLabel="Vorheriges Bild" nextAriaLabel="Nächstes Bild" imageFallbackLabel="Bild" />
        <div slot="footer" style="display: flex; flex-wrap: wrap; gap: var(--lc-gap-sm); justify-content: flex-end;">
          <lc-story-gallery-note-button label="Notiz speichern" message="Notiz gespeichert." />
          <lc-button variant="primary" (click)="planOpen = false">Fertig</lc-button>
        </div>
      </lc-modal>
      <lc-toast-outlet closeAriaLabel="Benachrichtigung schließen" />`,
  }),
  play: openPictureInDialog,
};
