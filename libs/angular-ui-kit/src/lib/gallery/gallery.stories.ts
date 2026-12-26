import type { Meta, StoryObj } from '@storybook/angular';
import { GalleryComponent, GalleryItem } from './gallery.component';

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
- Lightbox overlay with navigation (prev/next)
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
          'Since 3.27: the second category filter is focused as Tab would focus it (in the story view). Filter buttons show the kit ring: 2 px `--lc-focus`, 2 px outside, `Highlight` in forced colours. A mouse click shows none (`:focus-visible`).',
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
