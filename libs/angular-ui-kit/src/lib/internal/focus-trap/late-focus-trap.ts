import { FactoryProvider, Injector, afterNextRender, inject } from '@angular/core';
import { FocusTrapFactory } from '@angular/cdk/a11y';

/**
 * `cdkTrapFocus` puts an anchor before and after the panel while Angular still takes over the
 * nodes of a prerendered page. The server sent no anchors, so every node Angular looks up past
 * the panel is one off (NG0502). Here the anchors come after the render: the focus moves in
 * later than that, so Tab finds them. For the `viewProviders` of a component whose panel the
 * server can draw; a panel that only opens in the browser doesn't need it.
 */
export const lateFocusTrap: FactoryProvider = {
  provide: FocusTrapFactory,
  useFactory: (): Pick<FocusTrapFactory, 'create'> => {
    const factory = inject(FocusTrapFactory, { skipSelf: true });
    const injector = inject(Injector);
    return {
      create: (panel) => {
        const trap = factory.create(panel, true);
        const attach = trap.attachAnchors.bind(trap);
        let drawn = false;
        trap.attachAnchors = () => drawn && attach();
        afterNextRender(
          () => {
            drawn = true;
            trap.attachAnchors();
          },
          { injector },
        );
        return trap;
      },
    };
  },
};
