import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { TitleStrategy, provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { provideLcIcons } from '@lifecorner/angular-ui-kit/icon';
import { routes } from './app.routes';
import { DEMO_ICONS } from './icons';
import { DemoTitleStrategy } from './i18n/title.strategy';

/** Built like a consumer app: zoneless, hydration, the kit by its package name. */
export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' })),
    provideClientHydration(withEventReplay()),
    { provide: TitleStrategy, useExisting: DemoTitleStrategy },
    provideLcIcons(DEMO_ICONS, { unregistered: 'placeholder' }),
  ],
};
