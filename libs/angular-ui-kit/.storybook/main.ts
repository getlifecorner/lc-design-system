import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/angular';
import remarkGfm from 'remark-gfm';
import webpack from 'webpack';
// The tools have no package name, so they are reached by path.
// eslint-disable-next-line @nx/enforce-module-boundaries
import { collectInputs } from '../../../tools/components-manifest/collect-inputs.mjs';

const COMPONENTS = resolve(dirname(fileURLToPath(import.meta.url)), '../src/lib');

const config: StorybookConfig = {
  stories: [
    '../src/docs/**/*.mdx',
    '../src/**/*.@(mdx|stories.@(js|jsx|ts|tsx))',
  ],
  addons: [
    {
      name: '@storybook/addon-docs',
      // MDX 3 has no GitHub-flavoured Markdown of its own: without remark-gfm
      // the tables in the .mdx docs render as raw pipes.
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    '@storybook/addon-themes',
    '@storybook/addon-mcp',
  ],
  framework: {
    name: '@storybook/angular',
    options: {},
  },
  features: {
    componentsManifest: true,
  },
  staticDirs: [
    { from: '../../../node_modules/@tabler/icons/icons', to: '/tabler-icons' },
    { from: '../src/assets', to: '/assets' },
    // The sample company's logo and figures: for the stories only, not in the package.
    { from: './sample', to: '/sample' },
  ],
  // Every described input of the kit, read from the source when Storybook starts or
  // builds: preview.ts makes the missing rows of the Docs tables from it.
  webpackFinal: (config) => {
    const inputs = JSON.stringify(collectInputs(COMPONENTS));
    config.plugins?.push(new webpack.DefinePlugin({ LC_INPUTS: JSON.stringify(inputs) }));
    return config;
  },
}

export default config;
