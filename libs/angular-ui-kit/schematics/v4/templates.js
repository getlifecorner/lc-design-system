const { ATTRIBUTES, BANDS, CIRCULAR_BAR, COMPONENTS, DENSITY, OBJECTS } = require('./api.js');

const FORM = ['formControl', 'formControlName', 'ngModel', 'formField'];
const REACTIVE = ['formControl', 'formControlName'];
/** Attributes that are validator directives of Angular. Beside a reactive control they need a value accessor, which the fields no longer have. */
const VALIDATORS = { required: 'required', minlength: 'minLength', maxlength: 'maxLength', pattern: 'pattern', email: 'email' };
const CHILDREN = ['children', 'branches', 'groups', 'cases', 'empty', 'placeholder', 'loading', 'error'];

/**
 * Finds the edits for one Angular template.
 *
 * @param {string} text the file; for an inline template the whole TypeScript file
 * @param {{ parseTemplate: Function }} compiler `@angular/compiler`
 * @param {object} [options]
 * @param {{ start: number, end: number }} [options.range] the inline template inside `text`
 * @param {(entry: { index: number, name: string, message: string }) => void} [options.report]
 * @param {(entry: { leaf: object, scope: object, rule: object, index: number, name: string }) => void} [options.follow]
 *   a value that comes from the component class: the caller looks it up by its type
 * @returns {{ edits: [number, number, string][], error?: string }}
 */
function templateEdits(text, compiler, options = {}) {
  const { range } = options;
  const report = options.report ?? (() => undefined);
  const follow = options.follow ?? (({ index, name }) => report({ index, name, message: 'comes from the class; check that it gives a value of 4.0' }));
  const parsed = compiler.parseTemplate(range ? maskInterpolations(text, range) : text, 'template.html', {
    preserveWhitespaces: true,
    ...(range && {
      escapedString: true,
      range: { startPos: range.start, startLine: 0, startCol: 0, endPos: range.end },
    }),
  });
  if (parsed.errors?.length) return { edits: [], error: parsed.errors[0].msg };

  const edits = [];
  const edit = (start, end, value) => edits.push([start, end, value]);

  /** @param {object} node @param {{ band: boolean, card: boolean, names: Map<string, object> }} scope */
  function walk(node, scope) {
    if (Array.isArray(node)) {
      // `@let` counts for the nodes after it.
      let inner = scope;
      for (const child of node) {
        if (child?.nameSpan && 'value' in child && typeof child.name === 'string' && !('children' in child)) inner = bind(inner, child.name, { value: child.value, scope: inner });
        walk(child, inner);
      }
      return;
    }
    if (!node || typeof node !== 'object') return;
    if ('attributes' in node && 'name' in node && !('templateAttrs' in node)) {
      element(node, scope);
      const rule = COMPONENTS[node.name];
      const band = scope.band || BANDS.includes(node.name) || /\blc-band\b/.test(attribute(node, 'class')?.value ?? '');
      const card = scope.card || node.name === 'lc-card';
      if (rule || band !== scope.band || card !== scope.card) scope = { ...scope, band, card };
    }
    if (node.item && node.expression) scope = bind(scope, node.item.name, { each: node.expression.ast ?? node.expression, scope });
    if (node.expressionAlias) scope = bind(scope, node.expressionAlias.name, { value: node.expression.ast ?? node.expression, scope });
    if (node.templateAttrs) {
      for (const variable of node.variables ?? []) {
        const of = node.templateAttrs.find((attr) => /Of$/.test(attr.name) && attr.value?.ast);
        if (variable.value === '$implicit' && of) scope = bind(scope, variable.name, { each: of.value.ast, scope });
        else scope = bind(scope, variable.name, null);
      }
    }
    for (const key of CHILDREN) if (node[key]) walk(node[key], scope);
  }

  /** `required formControlName="…"` on a kit field: the attribute doesn't validate any more. */
  function validators(node, attributes) {
    if (!node.name.startsWith('lc-') || !attributes.some(({ name }) => REACTIVE.includes(name))) return;
    for (const { name, value, sourceSpan } of attributes) {
      if (!(name in VALIDATORS) || value === 'false') continue;
      const validator = node.name === 'lc-checkbox' && name === 'required' ? 'requiredTrue' : VALIDATORS[name];
      report({
        index: sourceSpan.start.offset,
        name: `<${node.name} ${name}>`,
        message: `doesn't validate beside a reactive control any more; check that the control has \`Validators.${validator}\``,
      });
    }
  }

  function element(node, scope) {
    // `<ng-content>` has attributes only.
    const attributes = [...node.attributes, ...(node.inputs ?? [])];
    const start = node.startSourceSpan.start.offset;
    validators(node, attributes);
    for (const attr of node.attributes) {
      const rule = ATTRIBUTES[attr.name];
      if (rule?.class) moveToClass(node, attr, rule.class);
      for (const { slots } of Object.values(COMPONENTS)) {
        if (slots && attr.name in slots) report({ index: attr.sourceSpan.start.offset, name: attr.name, message: slots[attr.name] });
      }
    }
    const density = attributes.find(({ name }) => name === 'data-density');
    if (density) {
      const next = typeof density.value === 'string' && DENSITY[density.value];
      if (next) edit(density.sourceSpan.start.offset, density.sourceSpan.end.offset, `data-lc-density="${next}"`);
      else report({ index: density.sourceSpan.start.offset, name: 'data-density', message: 'is `data-lc-density` with `compact` and `roomy` now' });
    }

    const selector = node.name === 'a' && attribute(node, 'lcButton') ? 'a[lcButton]' : node.name;
    let component = COMPONENTS[selector];
    if (!component) return;
    if (selector === 'lc-progress-bar' && attribute(node, 'variant')?.value === 'circular') component = CIRCULAR_BAR;
    if (component.gone) {
      report({ index: start, name: `<${node.name}>`, message: component.gone });
      return;
    }
    if (component.element) {
      const end = node.endSourceSpan?.start.offset;
      if (end !== undefined && text.startsWith(`</${node.name}`, end)) edit(end + 2, end + 2 + node.name.length, component.element);
    }

    const present = new Set(attributes.map(({ name }) => name));
    const done = new Set();
    for (const attr of attributes) {
      const rule = component.inputs?.[attr.name];
      if (!rule || done.has(attr.sourceSpan.start.offset)) continue;
      done.add(attr.sourceSpan.start.offset);
      if (rule.to) present.add(rule.to);
      input(attr, rule, { node, scope, present });
    }
    for (const event of node.outputs ?? []) {
      const next = component.outputs?.[event.name];
      if (!next || done.has(event.sourceSpan.start.offset)) continue;
      if (next.note) report({ index: event.sourceSpan.start.offset, name: `(${event.name})`, message: next.note });
      else edit(event.keySpan.start.offset, event.keySpan.end.offset, next);
    }
    const form = component.form && attributes.find(({ name }) => FORM.includes(name));
    if (form) report({ index: form.sourceSpan.start.offset, name: `<${node.name} ${form.name}>`, message: component.form });
    const missing = Object.entries({ ...component.add, ...(scope.card && component.inCard) }).filter(([name]) => !present.has(name.replace(/[[\]()]/g, '')));
    if (component.element || missing.length)
      edit(start + 1, start + 1 + node.name.length, (component.element ?? node.name) + missing.map(([name, value]) => ` ${name}="${value}"`).join(''));
    if (component.language) speak(component.language, { index: start, name: `<${node.name}>` }, present);
  }

  /** Texts that were German by default. */
  function speak({ when, unless, message, labels }, at, present) {
    if (when && !when.some((name) => present.has(name))) return;
    if (unless && !unless.some((name) => present.has(name))) report({ ...at, message });
    const missing = Object.entries(labels ?? {}).filter(([name]) => !present.has(name));
    if (missing.length)
      report({ ...at, message: `had German texts by default; the defaults are English now. A German page sets ${missing.map(([name, value]) => `\`${name}="${value}"\``).join(', ')}` });
  }

  function input(attr, rule, context) {
    const at = { index: attr.sourceSpan.start.offset, name: attr.name };
    const [start, end] = [attr.sourceSpan.start.offset, attr.sourceSpan.end.offset];
    const ast = attr.value && typeof attr.value === 'object' ? (attr.value.ast ?? attr.value) : null;
    const leaves = ast ? leavesOf(ast) : null;
    const known = ast ? leaves.every(isLiteral) : !attr.value.includes('_'.repeat(4));

    if (rule.gone !== undefined && !(typeof attr.value === 'string' && attr.value in (rule.values ?? {}))) {
      remove(start, end);
      if (rule.gone) report({ ...at, message: rule.gone });
      return;
    }

    if (rule.split) {
      const list = ast ? leaves.map((leaf) => leaf.value) : [attr.value];
      if (rule.onBand?.some((value) => list.includes(value)) && !context.scope.band)
        report({ ...at, message: 'was for a dark ground; put the class `lc-band` on that ground, the controls inside follow it' });
      if (!known) {
        for (const leaf of leaves ?? []) if (!isLiteral(leaf)) follow({ ...at, leaf, scope: context.scope, rule });
        if (!ast) report({ ...at, message: 'is put together at run time; check the value' });
        return;
      }
      if (!list.some((value) => value in rule.split)) return;
      const sets = list.map((value) => (value in rule.split ? rule.split[value] : value == null ? {} : { [attr.name]: value }));
      const names = [...new Set(sets.flatMap(Object.keys))].filter((name) => name === attr.name || !context.present.has(name) || !attribute(context.node, name));
      const parts = names.map((name) => {
        const values = sets.map((set) => set[name]);
        if (values.every((value) => value === values[0])) return `${name}="${values[0]}"`;
        return `[${name}]="${replaceLeaves(ast, leaves, values)}"`;
      });
      if (parts.length) edit(start, end, parts.join(' '));
      else remove(start, end);
      return;
    }

    if (ast) {
      if (rule.to) edit(attr.keySpan.start.offset, attr.keySpan.end.offset, rule.to);
      if (rule.objects) {
        objects(ast, OBJECTS[rule.objects]);
        for (const leaf of leaves) if (!isLiteral(leaf) && !leaf.keys && !leaf.expressions) follow({ ...at, leaf, scope: context.scope, rule });
      }
      if (rule.keys) objects(ast, Object.fromEntries(Object.entries(rule.keys).map(([key, to]) => [key, { to }])));
      if (rule.values) values(leaves, rule, context.scope, at);
      return;
    }

    if (rule.boolean) {
      edit(start, end, `[${rule.to}]="${attr.value === 'false' ? 'false' : 'true'}"`);
      return;
    }
    if (!known && rule.values) report({ ...at, message: 'is put together at run time; check the value' });
    if (rule.values && attr.value in rule.values) {
      const value = rule.values[attr.value];
      if (value === undefined) remove(start, end);
      else edit(start, end, `${rule.to ?? attr.name}="${value}"`);
    } else if (rule.to) edit(attr.keySpan.start.offset, attr.keySpan.end.offset, rule.to);
  }

  /** Literals change in place; anything else is followed to where it is declared. */
  function values(leaves, rule, scope, at) {
    for (const leaf of leaves) {
      if (!isLiteral(leaf)) follow({ ...at, leaf, scope, rule });
      else if (leaf.value in rule.values) literal(leaf, rule.values[leaf.value], at);
    }
  }

  function literal(leaf, value, at) {
    const [start, end] = [leaf.sourceSpan.start, leaf.sourceSpan.end];
    const quoted = text.slice(start, end).match(/^(['"`])([\w-]*)\1$/);
    if (!quoted) report({ ...at, message: `write \`${value}\` instead of \`${leaf.value}\`` });
    else edit(start, end, value === undefined ? 'undefined' : `${quoted[1]}${value}${quoted[1]}`);
  }

  /** Object literals written in the template: `[items]="[{ label: 'x', badgeVariant: 'error' }]"`. */
  function objects(ast, rules) {
    for (const leaf of leavesOf(ast)) {
      if (leaf.expressions) leaf.expressions.forEach((item) => objects(item, rules));
      if (!leaf.keys) continue;
      leaf.keys.forEach((key, i) => {
        const rule = rules[key.key];
        if (!rule || !key.sourceSpan) return;
        const at = { index: key.sourceSpan.start, name: key.key };
        const value = leaf.values[i];
        if (rule.split) {
          const old = isLiteral(value) && value.value;
          if (!old || !(old in rule.split)) return;
          edit(key.sourceSpan.start, value.sourceSpan.end, Object.entries(rule.split[old]).map(([name, next]) => `${name}: '${next}'`).join(', '));
          return;
        }
        if (rule.to) {
          const raw = text.slice(key.sourceSpan.start, key.sourceSpan.end);
          edit(key.sourceSpan.start, key.sourceSpan.end, raw.replace(key.key, rule.to));
        }
        if (rule.objects) objects(value, OBJECTS[rule.objects]);
        if (rule.values) values(leavesOf(value).filter(isLiteral), rule, null, at);
      });
    }
  }

  function replaceLeaves(ast, leaves, next) {
    let out = text.slice(ast.sourceSpan.start, ast.sourceSpan.end);
    leaves.map((leaf, i) => [leaf, next[i]]).reverse().forEach(([leaf, value]) => {
      const from = leaf.sourceSpan.start - ast.sourceSpan.start;
      out = `${out.slice(0, from)}${value === undefined ? 'undefined' : `'${value}'`}${out.slice(leaf.sourceSpan.end - ast.sourceSpan.start)}`;
    });
    return out;
  }

  /** Takes the white space before the attribute with it. */
  function remove(start, end) {
    let from = start;
    while (/\s/.test(text[from - 1])) from--;
    edit(from, end, '');
  }

  function moveToClass(node, attr, name) {
    const own = attribute(node, 'class');
    const [start, end] = [attr.sourceSpan.start.offset, attr.sourceSpan.end.offset];
    if (!own) return edit(start, end, `class="${name}"`);
    remove(start, end);
    if (!own.value.split(/\s+/).includes(name)) edit(own.sourceSpan.end.offset - 1, own.sourceSpan.end.offset - 1, `${own.value.trim() ? ' ' : ''}${name}`);
  }

  walk(parsed.nodes, { band: false, card: false, names: new Map() });
  return { edits: unique(edits) };
}

function attribute(node, name) {
  return node.attributes.find((attr) => attr.name === name);
}

function bind(scope, name, source) {
  return { ...scope, names: new Map(scope.names).set(name, source) };
}

/** The values an expression can have: the arms of `? :`, both sides of `??` and `||`. */
function leavesOf(ast) {
  if ('trueExp' in ast) return [...leavesOf(ast.trueExp), ...leavesOf(ast.falseExp)];
  if ('operation' in ast && /^(?:\?\?|\|\|)$/.test(ast.operation)) return [...leavesOf(ast.left), ...leavesOf(ast.right)];
  if ('operation' in ast && ast.operation === '&&') return leavesOf(ast.right);
  if (ast.expression && !('args' in ast) && !('receiver' in ast) && !('operator' in ast) && !('name' in ast)) return leavesOf(ast.expression);
  return [ast];
}

function isLiteral(ast) {
  return 'value' in ast && !('receiver' in ast) && !('expression' in ast) && (ast.value == null || typeof ast.value !== 'object');
}

function unique(edits) {
  const seen = new Set();
  return edits.filter((entry) => !seen.has(String(entry)) && seen.add(String(entry)));
}

/** `${…}` in a template string becomes underscores of the same length, so every offset stays. */
function maskInterpolations(text, { start, end }) {
  let out = text.slice(0, start);
  let i = start;
  while (i < end) {
    if (text[i] === '\\') {
      out += text.slice(i, i + 2);
      i += 2;
    } else if (text.startsWith('${', i)) {
      let depth = 0;
      let j = i + 1;
      do {
        if (text[j] === '{') depth++;
        if (text[j] === '}') depth--;
        j++;
      } while (depth && j < end);
      out += '_'.repeat(j - i);
      i = j;
    } else out += text[i++];
  }
  return out + text.slice(end);
}

module.exports = { templateEdits, leavesOf, isLiteral };
