/**
 * The described inputs of every component and directive of the kit, by class name: the
 * data for the rows of the Docs tables (`input-rows.mjs`). `.storybook/main.ts` reads
 * them when Storybook starts or builds, the manifest generator when it checks the tables.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { extractComponentApi, toComponentMeta } from './extract-props.mjs';

/**
 * @param {string} libDir  `libs/angular-ui-kit/src/lib`
 * @returns {import('./input-rows.mjs').InputRows}
 */
export function collectInputs(libDir) {
  const inputs = {};
  const files = readdirSync(libDir, { recursive: true })
    .map(String)
    .filter((file) => /\.ts$/.test(file) && !/\.(spec|stories)\.ts$/.test(file))
    .sort();
  for (const file of files) {
    const source = readFileSync(join(libDir, file), 'utf-8');
    if (!/@(Component|Directive)\(/.test(source)) continue;
    for (const cls of extractComponentApi(source, file).classes) {
      const { props } = toComponentMeta(cls);
      const described = cls.inputs.filter((input) => input.description);
      if (!described.length) continue;
      if (Object.hasOwn(inputs, cls.name)) throw new Error(`Two classes are called ${cls.name}; the second is in ${file}`);
      inputs[cls.name] = Object.fromEntries(
        described.map(({ name }) => {
          const { description, type, defaultValue, required } = props[name];
          return [name, { description, type: type.name, ...(defaultValue && { defaultValue: defaultValue.value }), ...(required && { required }) }];
        }),
      );
    }
  }
  return inputs;
}
