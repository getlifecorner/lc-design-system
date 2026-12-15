import { readFileSync } from 'fs';
import { resolve } from 'path';

/**
 * 3.61 (request 085, 084-B3, AC-42): the package ships `src/styles` (the SCSS,
 * the tokens) without the style specs that sit next to them. The pack itself
 * (451 files, no `.spec.ts`) is checked on the build in build.md.
 */
describe('ng-package assets (084-B3)', () => {
  const config = JSON.parse(readFileSync(resolve(__dirname, '../../ng-package.json'), 'utf8')) as {
    assets: (string | { glob: string; input: string; output: string; ignore?: string[] })[];
  };

  it('src/styles is copied whole, except the *.spec.ts files', () => {
    expect(config.assets).toContainEqual({ glob: '**/*', input: 'src/styles', output: 'src/styles', ignore: ['**/*.spec.ts'] });
    expect(config.assets).not.toContain('src/styles/**/*');
  });

  it('the assets folder is unchanged', () => {
    expect(config.assets[0]).toBe('src/assets/**/*');
  });
});
