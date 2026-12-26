import type { ConnectedPosition } from '@angular/cdk/overlay';

/**
 * Where the list of a field opens: below it, or above it where the window has no
 * room, along its start or its end, and 4 px from it on either side. The list is
 * never pushed, so the distance can't move it off the field.
 */
export const FIELD_LIST_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
  { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 4 },
  { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -4 },
];
