import { EnvironmentProviders, ErrorHandler, Provider, Type, destroyPlatform, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication, provideClientHydration, withNoIncrementalHydration } from '@angular/platform-browser';
import { provideServerRendering, renderApplication, ɵENABLE_DOM_EMULATION } from '@angular/platform-server';

/** The selector of the component that `hydrate()` starts. */
export const PAGE = 'lc-page';

export interface HydratedPage {
  /** The page as the server sends it. */
  html: string;
  /** Errors of the first render in the browser, e.g. NG0502: a node isn't where the server left it. */
  errors: string[];
  /** The served elements that Angular didn't take over, without the glyphs, which `lc-icon` draws again. */
  lost: string[];
}

/**
 * Renders a page (a component with the selector `PAGE`) as the server does, writes its HTML into
 * the document and starts the app on it: what a visitor of a prerendered page gets. Both halves
 * run on jsdom, so there is no layout, and a component finds a `window` on the server too.
 * The app has a platform of its own, so a spec that calls this can't use `TestBed`.
 */
export async function hydrate(page: Type<unknown>, extra: (Provider | EnvironmentProviders)[] = []): Promise<HydratedPage> {
  const errors: string[] = [];
  const providers = [provideZonelessChangeDetection(), provideClientHydration(withNoIncrementalHydration()), ...extra];

  destroyPlatform();
  document.body.innerHTML = `<${PAGE}></${PAGE}>`;
  const html = await renderApplication((server) => bootstrapApplication(page, { providers: [...providers, provideServerRendering()] }, server), {
    document,
    url: '/',
    // jsdom's document as it is; the server's own DOM would replace the globals of the spec.
    platformProviders: [{ provide: ɵENABLE_DOM_EMULATION, useValue: false }],
  });

  document.body.innerHTML = html.replace(/^[^]*<body[^>]*>|<\/body>[^]*$/g, '');
  const served = [...document.querySelectorAll(`${PAGE} *`)];
  const app = await bootstrapApplication(page, {
    providers: [...providers, { provide: ErrorHandler, useValue: { handleError: (error: unknown) => errors.push(String(error)) } }],
  });
  await app.whenStable();
  const lost = served.filter((el) => !el.isConnected && !el.closest('svg')).map((el) => `${el.localName}.${el.classList[0]}`);

  app.destroy();
  destroyPlatform();
  return { html, errors, lost };
}
