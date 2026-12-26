// Run: node --test "tools/components-manifest/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectInputs } from './collect-inputs.mjs';
import { missingRows, sourceName, withInputRows } from './input-rows.mjs';

const LIB = join(dirname(fileURLToPath(import.meta.url)), '../../libs/angular-ui-kit/src/lib');

const INPUTS = {
  title: { description: 'The title.', type: 'string', required: true },
  size: { description: 'The size.', type: "'sm' | 'md'", defaultValue: "'md'" },
  tone: { description: 'The tone.', type: 'Tone | undefined' },
  items: { description: 'The entries.', type: 'Item[]', required: true },
};

test('a described input without a row gets one: text, type, default, required mark, no control', () => {
  assert.deepEqual(withInputRows({}, INPUTS), {
    title: {
      description: 'The title.',
      table: { type: { summary: 'string' } },
      type: { name: 'other', required: true },
      control: { disable: true },
    },
    size: {
      description: 'The size.',
      table: { type: { summary: "'sm' | 'md'" }, defaultValue: { summary: "'md'" } },
      control: { disable: true },
    },
    tone: {
      description: 'The tone.',
      table: { type: { summary: 'Tone | undefined' }, defaultValue: { summary: 'undefined' } },
      control: { disable: true },
    },
    items: {
      description: 'The entries.',
      table: { type: { summary: 'Item[]' } },
      type: { name: 'other', required: true },
      control: { disable: true },
    },
  });
});

test("the story's own argTypes win field by field and stay first", () => {
  const own = {
    clicked: { action: 'clicked' },
    size: { description: 'How large it is.', control: { type: 'select' }, options: ['sm', 'md'], table: { category: 'Look' } },
    title: { table: { type: { summary: 'text' }, defaultValue: { summary: 'none' } }, type: { name: 'string' } },
  };
  const before = structuredClone(own);
  const rows = withInputRows(own, INPUTS);
  assert.deepEqual(Object.keys(rows), ['clicked', 'size', 'title', 'tone', 'items']);
  assert.deepEqual(rows.clicked, { action: 'clicked' });
  assert.deepEqual(rows.size, {
    description: 'How large it is.',
    control: { type: 'select' },
    options: ['sm', 'md'],
    table: { category: 'Look', type: { summary: "'sm' | 'md'" }, defaultValue: { summary: "'md'" } },
  });
  assert.deepEqual(rows.title, {
    description: 'The title.',
    table: { type: { summary: 'text' }, defaultValue: { summary: 'none' } },
    type: { name: 'string', required: true },
  });
  assert.deepEqual(own, before, 'the argTypes of the story are not changed');
});

// Storybook infers a control from the value of an arg, and it hands a story only args
// with a control: without this the args of a story without argTypes would disappear.
test('an arg the story passes keeps the type and the control Storybook infers', () => {
  const rows = withInputRows({}, INPUTS, { title: 'Roof garden', size: 'sm', items: [] });
  assert.deepEqual(rows.title.type, { name: 'string', required: true });
  assert.deepEqual(rows.items.type, { name: 'array', required: true });
  for (const name of ['title', 'size', 'items']) assert.equal('control' in rows[name], false, name);
  assert.equal('type' in rows.size, false);
});

test('names the described inputs a Docs table does not show', () => {
  const described = Object.keys(INPUTS);
  assert.deepEqual(missingRows(described, INPUTS), []);
  assert.deepEqual(missingRows(described, INPUTS, { include: ['title', 'size', 'clicked'] }), ['tone', 'items']);
  assert.deepEqual(missingRows(described, INPUTS, { exclude: ['tone'] }), ['tone']);
  assert.deepEqual(missingRows(described, undefined), described, 'a component the Storybook has no data for');
});

test('without inputs the argTypes stay as they are', () => {
  assert.deepEqual(withInputRows({ a: { description: 'x' } }, undefined), { a: { description: 'x' } });
  assert.deepEqual(withInputRows(undefined, undefined), {});
});

test('finds the class behind the name it has in a built Storybook', () => {
  const inputs = { ButtonComponent: {}, Grid2: {} };
  assert.equal(sourceName('ButtonComponent', inputs), 'ButtonComponent');
  assert.equal(sourceName('_ButtonComponent', inputs), 'ButtonComponent');
  assert.equal(sourceName('_ButtonComponent12', inputs), 'ButtonComponent');
  assert.equal(sourceName('Grid2', inputs), 'Grid2');
  assert.equal(sourceName('constructor', inputs), undefined);
  assert.equal(sourceName(undefined, inputs), undefined);
});

test('collects the described inputs by class, in the order of the source', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lc-inputs-'));
  try {
    const part = (name) =>
      [
        "@Component({ selector: 'lc-part', template: '' })",
        `export class ${name} {`,
        '  /** The size. */',
        "  readonly size = input<'sm' | 'md'>('md');",
        '  readonly silent = input(false);',
        '  /** The title. */',
        '  readonly title = input.required<string>();',
        '  /** Open or closed. */',
        '  readonly open = model(false);',
        '  /** Emits. */',
        '  readonly changed = output<string>();',
        '}',
      ].join('\n');
    writeFileSync(join(dir, 'part.component.ts'), part('PartComponent'));
    writeFileSync(join(dir, 'part.component.spec.ts'), part('SpecHost'));
    writeFileSync(join(dir, 'part.stories.ts'), part('StoryHost'));
    writeFileSync(join(dir, 'part.model.ts'), 'export interface Part { a: string }');
    assert.deepEqual(collectInputs(dir), {
      PartComponent: {
        size: { description: 'The size.', type: "'sm' | 'md'", defaultValue: "'md'" },
        title: { description: 'The title.', type: 'string', required: true },
        open: {
          description: 'Open or closed. · model(): two-way binding [(open)], emits openChange',
          type: 'boolean',
          defaultValue: 'false',
        },
      },
    });
    writeFileSync(join(dir, 'other.component.ts'), part('PartComponent'));
    assert.throws(() => collectInputs(dir), /Two classes are called PartComponent/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the kit: every described input of a component reaches its Docs table', () => {
  const inputs = collectInputs(LIB);
  assert.ok(Object.keys(inputs).length > 100);
  for (const [cls, own] of Object.entries(inputs)) {
    const rows = withInputRows({}, own);
    assert.deepEqual(Object.keys(rows), Object.keys(own), cls);
    for (const [name, row] of Object.entries(rows)) {
      assert.ok(row.description && row.table.type.summary, `${cls}.${name}`);
      assert.ok(row.type?.required || row.table.defaultValue, `${cls}.${name} has neither a default nor the required mark`);
    }
  }
});
