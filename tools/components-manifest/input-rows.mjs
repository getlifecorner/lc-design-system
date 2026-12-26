/**
 * The rows of the Docs table for the inputs a story's own `argTypes` don't describe
 * (Angular has no docgen that Storybook could use). Pure and without Node modules:
 * `.storybook/preview.ts` runs it in the browser, the manifest generator in Node.
 */

/**
 * The name a class has in the source. In the built Storybook the bundler puts an
 * underscore in front of it (`_ButtonComponent`) and may number it (`ButtonComponent2`).
 * @param {string | undefined} name
 * @param {Record<string, unknown>} inputs  what `collectInputs` returns
 * @returns {string | undefined}  a key of `inputs`
 */
export function sourceName(name, inputs) {
  const plain = name?.replace(/^_/, '');
  return [plain, plain?.replace(/\d+$/, '')].find((key) => key && Object.hasOwn(inputs, key));
}

/** The type Storybook infers for an arg. It infers none for a row that has one, and the required mark is part of it. */
function typeOfArg(value) {
  if (Array.isArray(value)) return { name: 'array' };
  return { name: ['string', 'number', 'boolean', 'function'].includes(typeof value) ? typeof value : 'object' };
}

/**
 * A story's `argTypes` with a row for every described input of its component.
 * The story wins field by field, and its rows stay first; the new rows follow in the
 * order of the source, without a control. An arg the story passes and a row with a
 * `type` keep the control Storybook infers for them, so every story gets the args it
 * had before.
 * @param {Record<string, any> | undefined} own  the story's argTypes
 * @param {Record<string, { description: string, type: string, defaultValue?: string, required?: boolean }> | undefined} inputs
 * @param {Record<string, unknown>} [args]  the args the story passes
 * @returns {Record<string, any>}
 */
export function withInputRows(own, inputs, args = {}) {
  const rows = { ...own };
  for (const [name, input] of Object.entries(inputs ?? {})) {
    const mine = rows[name] ?? {};
    const passed = Object.hasOwn(args, name);
    const table = { type: { summary: input.type }, ...mine.table };
    if (!input.required) table.defaultValue ??= { summary: input.defaultValue ?? 'undefined' };
    const row = { ...mine, description: mine.description || input.description, table };
    if (input.required) row.type = { ...(mine.type ?? (passed ? typeOfArg(args[name]) : { name: 'other' })), required: true };
    if (!mine.control && !mine.type && !passed) row.control = { disable: true };
    rows[name] = row;
  }
  return rows;
}

/**
 * The described inputs that have no row in a Docs table: the component is unknown to
 * `collectInputs`, or the story limits its table to other rows.
 * @param {string[]} described  names of the described inputs, from the manifest
 * @param {Parameters<typeof withInputRows>[1]} inputs  the component's entry of `collectInputs`
 * @param {{ include?: string[], exclude?: string[] }} [limit]  `parameters.controls` of the story
 * @returns {string[]}
 */
export function missingRows(described, inputs, { include, exclude } = {}) {
  const rows = Object.keys(withInputRows({}, inputs)).filter((name) => (!include || include.includes(name)) && !exclude?.includes(name));
  return described.filter((name) => !rows.includes(name));
}
