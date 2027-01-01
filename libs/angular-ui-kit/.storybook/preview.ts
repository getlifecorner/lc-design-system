import { applicationConfig, componentWrapperDecorator, moduleMetadata } from '@storybook/angular';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter, withRouterConfig } from '@angular/router';
import { withThemeByClassName } from '@storybook/addon-themes';
import { create } from 'storybook/theming/create';
import type { Preview } from '@storybook/angular';
// The tools have no package name, so they are reached by path.
// eslint-disable-next-line @nx/enforce-module-boundaries
import { sourceName, withInputRows, type InputRows } from '../../../tools/components-manifest/input-rows.mjs';
import { docsTables } from './docs-tables.mdx';

// Import all components so render templates in stories can use any selector
import { AccordionComponent } from '../src/lib/accordion/accordion.component';
import { AlertComponent } from '../src/lib/alert/alert.component';
import { AvatarComponent } from '../src/lib/avatar/avatar.component';
import { BadgeComponent } from '../src/lib/badge/badge.component';
import { BreadcrumbsComponent } from '../src/lib/breadcrumbs/breadcrumbs.component';
import { ButtonComponent } from '../src/lib/button/button.component';
import { ButtonLinkComponent } from '../src/lib/button/button-link.component';
import { CardComponent } from '../src/lib/card/card.component';
import { CheckboxComponent } from '../src/lib/checkbox/checkbox.component';
import { ChipComponent } from '../src/lib/chip/chip.component';
import { ContainerComponent } from '../src/lib/container/container.component';
import { DatepickerComponent } from '../src/lib/datepicker/datepicker.component';
import { DrawerComponent } from '../src/lib/drawer/drawer.component';
import { EmailInputComponent } from '../src/lib/email-input/email-input.component';
import { EmptyStateComponent } from '../src/lib/empty-state/empty-state.component';
import { FilterBarComponent } from '../src/lib/filter-bar/filter-bar.component';
import { HeaderComponent } from '../src/lib/header/header.component';
import { IconComponent } from '../src/lib/icon/icon.component';
import { InputComponent } from '../src/lib/input/input.component';
import { ListComponent } from '../src/lib/list/list.component';
import { LogoComponent } from '../src/lib/logo/logo.component';
import { MenuComponent } from '../src/lib/menu/menu.component';
import { ModalComponent } from '../src/lib/modal/modal.component';
import { PaginationComponent } from '../src/lib/pagination/pagination.component';
import { PasswordInputComponent } from '../src/lib/password-input/password-input.component';
import { RadioComponent } from '../src/lib/radio/radio.component';
import { SectionComponent } from '../src/lib/section/section.component';
import { SelectComponent } from '../src/lib/select/select.component';
import { SidenavComponent } from '../src/lib/sidenav/sidenav.component';
import { SkeletonComponent } from '../src/lib/skeleton/skeleton.component';
import { SpacerComponent } from '../src/lib/spacer/spacer.component';
import { SpinnerComponent } from '../src/lib/spinner/spinner.component';
import { StackComponent } from '../src/lib/stack/stack.component';
import { StepperComponent } from '../src/lib/stepper/stepper.component';
import { SwitchComponent } from '../src/lib/switch/switch.component';
import { TabComponent, TabsComponent } from '../src/lib/tabs/tabs.component';
import { TableComponent } from '../src/lib/table/table.component';
import { TextareaComponent } from '../src/lib/textarea/textarea.component';
import { ToastComponent } from '../src/lib/toast/toast.component';
import { ToggleGroupComponent } from '../src/lib/toggle-group/toggle-group.component';
import { TooltipDirective } from '../src/lib/tooltip/tooltip.directive';
import { TypographyComponent } from '../src/lib/typography/typography.component';
import { VerificationCodeInputComponent } from '../src/lib/verification-code-input/verification-code-input.component';

// The docs pages stand on the kit's dark page colour, so a preview sits on the
// ground it has in an app. Storybook computes with these colours and needs plain
// values: they are the dark `--lc-ground-*`, `--lc-ink*` and the default mark.
const lcDocsTheme = create({
  base: 'dark',
  colorPrimary: '#a1d3de',
  colorSecondary: '#a1d3de',
  appBg: '#0d2e3c',
  appContentBg: '#0d2e3c',
  appPreviewBg: '#0d2e3c',
  appBorderColor: '#2e5263',
  appBorderRadius: 12,
  barBg: '#1c3f4f',
  textColor: '#eef4f6',
  textMutedColor: '#c0cdd3',
  fontBase: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  fontCode: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
});

// The described inputs of every component, as JSON (written into the bundle by main.ts).
declare const LC_INPUTS: string;
const inputs: InputRows = JSON.parse(LC_INPUTS);

const preview: Preview = {
  tags: ['autodocs', '!dev'],
  // The Docs table shows every described input. A story's own argTypes win field by field.
  argTypesEnhancers: [
    ({ argTypes, component, initialArgs }) => {
      const name = sourceName((component as { name?: string } | undefined)?.name, inputs);
      return name ? withInputRows(argTypes, inputs[name], initialArgs) : argTypes;
    },
  ],
  decorators: [
    moduleMetadata({
      imports: [
        AccordionComponent,
        AlertComponent,
        AvatarComponent,
        BadgeComponent,
        BreadcrumbsComponent,
        ButtonComponent,
        ButtonLinkComponent,
        CardComponent,
        CheckboxComponent,
        ChipComponent,
        ContainerComponent,
        DatepickerComponent,
        DrawerComponent,
        EmailInputComponent,
        EmptyStateComponent,
        FilterBarComponent,
        HeaderComponent,
        IconComponent,
        InputComponent,
        ListComponent,
        LogoComponent,
        MenuComponent,
        ModalComponent,
        PaginationComponent,
        PasswordInputComponent,
        RadioComponent,
        SectionComponent,
        SelectComponent,
        SidenavComponent,
        SkeletonComponent,
        SpacerComponent,
        SpinnerComponent,
        StackComponent,
        StepperComponent,
        SwitchComponent,
        TabComponent,
        TabsComponent,
        TableComponent,
        TextareaComponent,
        ToastComponent,
        ToggleGroupComponent,
        TooltipDirective,
        TypographyComponent,
        VerificationCodeInputComponent,
      ],
    }),
    applicationConfig({
      providers: [
        provideHttpClient(withXhr()),
        provideAnimations(),
        // The initial navigation to `/iframe.html` (and a
        // `routerLink` to a path no story routes) finds no route. Without this
        // option its rejected promise reaches the application error handler,
        // which logs `NG04002` on every story; with it the navigation resolves
        // `false` and `router.url` stays `/` (lc-sidenav's current item is
        // unchanged). Stories with their own `provideRouter` keep theirs.
        provideRouter([], withRouterConfig({ resolveNavigationPromiseOnError: true })),
      ],
    }),
    withThemeByClassName({
      themes: {
        dark: 'dark',
        light: 'light',
      },
      // The kit starts in dark, so the preview does too.
      defaultTheme: 'dark',
      parentSelector: ':root',
    }),
    // A story with German sample text says so with `parameters: { lang: 'de' }`: a screen
    // reader pronounces it, the browser hyphenates it, and dates and numbers follow it.
    (story, context) => {
      const lang = context.parameters['lang'] as string | undefined;
      return lang ? componentWrapperDecorator((html) => `<div lang="${lang}" style="display: contents">${html}</div>`)(story, context) : story();
    },
  ],
  parameters: {
    layout: 'padded',
    backgrounds: {
      default: 'dark',
      values: [
        { name: 'dark', value: '#0d2e3c' },
        { name: 'light', value: '#f6f9f9' },
      ],
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      theme: lcDocsTheme,
      // A table wider than the window scrolls in a box of its own.
      components: docsTables,
      source: {
        type: 'dynamic',
        state: 'open',
      },
      canvas: {
        sourceState: 'shown',
      },
    },
    options: {
      storySort: {
        method: 'alphabetical',
        order: [
          'Installation',
          'Guides',
          'Changelog',
          'Design Tokens',
          ['Overview', 'Colors', 'Spacing', 'Density', 'Typography', 'Surfaces', 'Sizes & Motion', 'Member Colours'],
          'Sample Company',
          'Components',
          'Editors',
          'Form',
          'Data Display',
          'Charts',
          'Feedback',
          'Navigation',
          'Layout',
          '*',
        ],
      },
    },
  },
};

export default preview;
