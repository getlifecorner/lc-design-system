const { ATTRIBUTES, BANDS, CIRCULAR_BAR, COMPONENTS, DENSITY, OBJECTS } = require('./api.js');

const FORM = ['formControl', 'formControlName', 'ngModel', 'formField'];
const REACTIVE = ['formControl', 'formControlName'];
/** Attributes that are validator directives of Angular. Beside a reactive control they need a value accessor, which the fields no longer have. */
const VALIDATORS = { required: 'required', minlength: 'minLength', maxlength: 'maxLength', pattern: 'pattern', email: 'email' };
const CHILDREN = ['children', 'branches', 'groups', 'cases', 'empty', 'placeholder', 'loading', 'error'];
/** `[x]` and `[(x)]`; `[class.x]`, `[style.x]` and `[attr.x]` have the name `x` as well, but set no input. */
const INPUT_BINDINGS = [0, 5];
/** Keys of a node that hold a position or repeat its text. */
const NOT_CONTENT = /Span$|^i18n$/;
/** Names of a flag. `[error]` alone was one in 3.x and is a text in 4.0, and only the app's types say which for sure. */
const FLAG = /^(?:is|has|had|show|should|can|was)[A-Z]|[iI]nvalid|[fF]ailed|[mM]issing|[tT]ouched|[wW]rong/;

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
  /** Template references on elements of the kit: `#menu` to the rules of `lc-menu`. */
  const references = new Map();

  /** @param {object} node @param {{ band: boolean, names: Map<string, object> }} scope */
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
      if (rule || band !== scope.band) scope = { ...scope, band };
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

    const component = componentOf(node);
    if (!component) return;
    for (const { name, value } of node.references ?? []) if (!value) references.set(name, references.has(name) ? null : component);
    if (component.gone) {
      report({ index: start, name: `<${node.name}>`, message: component.gone });
      return;
    }
    if (component.element) {
      const end = node.endSourceSpan?.start.offset;
      if (end !== undefined && text.startsWith(`</${node.name}`, end)) edit(end + 2, end + 2 + node.name.length, component.element);
    }

    const inputs = attributes.filter(({ type }) => type === undefined || INPUT_BINDINGS.includes(type));
    const present = new Set(inputs.map(({ name }) => name));
    const done = new Set();
    if (component.pair) fieldError(inputs, done);
    collectKeys(component, inputs, done);
    for (const attr of inputs) {
      const rule = component.inputs?.[attr.name];
      if (!rule || done.has(attr)) continue;
      const target = rule.to ?? rule.into ?? rule.flag?.to;
      input(attr, rule, { scope, present, inputs });
      if (target) present.add(target);
    }
    listeners(component, node);
    const form = component.form && attributes.find(({ name }) => FORM.includes(name));
    if (form) report({ index: form.sourceSpan.start.offset, name: `<${node.name} ${form.name}>`, message: component.form });
    const missing = Object.entries(component.add ?? {}).filter(([name]) => !present.has(name.replace(/[[\]()]/g, '')));
    if (component.element || missing.length)
      edit(start + 1, start + 1 + node.name.length, (component.element ?? node.name) + missing.map(([name, value]) => ` ${name}="${value}"`).join(''));
    if (component.language) speak(component.language, { index: start, name: `<${node.name}>` }, present);
  }

  /**
   * The flag `[error]` with the text `errorMessage` became the text `error`, and the flag alone `invalid`.
   * The text showed only while the flag was set.
   */
  function fieldError(inputs, done) {
    const flag = inputs.find(({ name }) => name === 'error');
    const message = inputs.find(({ name }) => name === 'errorMessage');
    if (!flag && !message) return;
    for (const attr of [flag, message]) if (attr) done.add(attr);
    if (!flag) {
      removeAttribute(message);
      report({ ...at(message), message: 'never showed without `[error]`; the text belongs into `error` now, set only while there is an error' });
    } else if (!message) {
      // The command may run twice, and a text is from 4.0 already.
      if (isText(flag)) return;
      if (!isFlag(flag)) report({ ...at(flag), message: 'takes the text now; a flag without a text is `[invalid]`' });
      else if (inputs.some(({ name }) => FORM.includes(name))) {
        removeAttribute(flag);
        report({ ...at(flag), message: 'is the text now; the look comes from the form: the field marks itself once it was touched and its control is invalid' });
      } else if (typeof flag.value === 'string') replace(flag, '[invalid]="true"');
      else rename(flag, 'invalid');
    } else if (truthOf(flag) === true || asksFor(flag, message)) {
      removeAttribute(flag);
      rename(message, 'error');
    } else {
      const [condition, value] = [expression(flag), expression(message)];
      if (condition === null || value === null)
        report({ ...at(flag), message: "and `errorMessage` are one input now: `[error]` takes the text while there is an error, else `''`" });
      else {
        replace(flag, `[error]="${condition} ? ${value} : ''"`);
        removeAttribute(message);
      }
    }
  }

  /** `error="Text"`, `[error]="wrong() ? 'Text' : ''"`. */
  function isText(attr) {
    const ast = astOf(attr);
    if (!ast) return !/^(?:true|false)?$/.test(attr.value);
    return !!ast.strings || leavesOf(ast).some((leaf) => isLiteral(leaf) && typeof leaf.value === 'string');
  }

  function isFlag(attr) {
    const ast = astOf(attr);
    if (truthOf(attr) !== null || ast instanceof compiler.PrefixNot) return true;
    return leavesOf(ast).every((leaf) => (leaf.operation ? /^(?:[=!]==?|[<>]=?)$/.test(leaf.operation) : FLAG.test(leaf.name ?? leaf.receiver?.name ?? '')));
  }

  /** `[error]="!!text"` beside `[errorMessage]="text"`: the condition only asks whether there is a text. */
  function asksFor(flag, message) {
    if (typeof message.value === 'string') return false;
    const value = raw(message).trim().replace(/\s*(?:\?\?|\|\|)\s*(?:''|undefined|null)$/, '');
    const condition = raw(flag).trim();
    return [value, `!!${value}`, `!!(${value})`, `${value} !== ''`, `${value} != null`, `${value} !== null`, `${value} !== undefined`, `${value}.length > 0`, `${value}?.length > 0`].includes(condition);
  }

  /** Inputs that became the keys of one: `lowPriorityLabel` is the key `low` of `priorityLabels`. */
  function collectKeys(component, inputs, done) {
    const targets = new Map();
    for (const attr of inputs) {
      const rule = component.inputs?.[attr.name];
      if (rule?.into) targets.set(rule.into, [...(targets.get(rule.into) ?? []), { attr, rule, value: expression(attr) }]);
    }
    for (const [target, entries] of targets) {
      for (const { attr } of entries) done.add(attr);
      if (inputs.some(({ name }) => name === target) || entries.some(({ value }) => value === null)) {
        for (const { attr, rule } of entries) report({ ...at(attr), message: `is the key \`${rule.key}\` of \`${target}\` now` });
        continue;
      }
      const keys = Object.fromEntries(Object.entries(entries[0].rule.defaults ?? {}).map(([key, value]) => [key, `'${value}'`]));
      for (const { rule, value } of entries) keys[rule.key] = value;
      replace(entries[0].attr, `[${target}]="{ ${Object.entries(keys).map(([key, value]) => `${key}: ${value}`).join(', ')} }"`);
      for (const { attr } of entries.slice(1)) removeAttribute(attr);
    }
  }

  /** Events with a new name; the second half of `[(x)]` follows its input. */
  function listeners(component, node) {
    const twoWay = new Set((node.inputs ?? []).map(({ sourceSpan }) => sourceSpan.start.offset));
    const events = (node.outputs ?? []).filter(({ sourceSpan }) => !twoWay.has(sourceSpan.start.offset));
    const nextName = ({ name }) => {
      const rule = component.outputs?.[name];
      return typeof rule === 'string' ? rule : (rule?.to ?? name);
    };
    for (const event of events) {
      const rule = component.outputs?.[event.name];
      if (!rule) continue;
      const place = { index: event.sourceSpan.start.offset, name: `(${event.name})` };
      const next = nextName(event);
      const twin = events.find((other) => other !== event && nextName(other) === next);
      if (rule.note) report({ ...place, message: rule.note });
      else if (twin) report({ ...place, message: `is \`(${next})\` now, ${twin.name === next ? 'which this element has already' : `and so is \`(${twin.name})\` on this element`}; one handler takes both` });
      else {
        edit(event.keySpan.start.offset, event.keySpan.end.offset, next);
        if (rule.part)
          everything(event.handler, (ast) => {
            if (ast.name === '$event' && ast.nameSpan) edit(ast.nameSpan.end, ast.nameSpan.end, `.${rule.part}`);
          });
      }
    }
  }

  /** `menu.isOpen()` with `<lc-menu #menu>`: the names on the instance are those of the inputs and outputs. */
  function reads(nodes) {
    if (!references.size) return;
    everything(nodes, (ast) => {
      const from = ast.receiver?.receiver;
      if (!ast.nameSpan || !(from instanceof compiler.ImplicitReceiver) || from instanceof compiler.ThisReceiver) return;
      const component = references.get(ast.receiver.name);
      const rule = component?.inputs?.[ast.name] ?? component?.outputs?.[ast.name];
      if (!rule) return;
      const next = typeof rule === 'string' ? rule : rule.to;
      if (next && !rule.values && !rule.part) edit(ast.nameSpan.start, ast.nameSpan.end, next);
      else if (!rule.objects && !rule.values) report({ index: ast.nameSpan.start, name: `${ast.receiver.name}.${ast.name}`, message: 'changed in 4.0; see the input or event of the same name in the guide' });
    });
  }

  /** Texts that were German by default. */
  function speak({ when, unless, message, labels }, at, present) {
    if (when && !when.some((name) => present.has(name))) return;
    if (unless && !unless.some((name) => present.has(name))) report({ ...at, message });
    const missing = Object.entries(labels ?? {}).filter(([name]) => !present.has(name));
    if (missing.length)
      report({ ...at, message: `had German texts by default; the defaults are English now. A German page sets ${missing.map(([name, value]) => `\`${name}="${value}"\``).join(', ')}` });
  }

  function input(attr, rule, { scope, present, inputs }) {
    const place = at(attr);
    const ast = astOf(attr);
    const leaves = ast ? leavesOf(ast) : null;
    const known = ast ? leaves.every(isLiteral) : !attr.value.includes('_'.repeat(4));

    if (rule.once && present.has(rule.to)) {
      removeAttribute(attr);
      report({ ...place, message: `and \`${rule.to}\` are one text now; the element keeps that of \`${rule.to}\`` });
      return;
    }

    if (rule.flag) return flag(attr, rule, inputs);

    if (rule.tell) {
      for (const value of ast ? leaves.filter(isLiteral).map((leaf) => leaf.value) : [attr.value])
        if (value in rule.tell) report({ ...place, name: `${attr.name}="${value}"`, message: rule.tell[value] });
      return;
    }

    if (rule.gone !== undefined && !(typeof attr.value === 'string' && attr.value in (rule.values ?? {}))) {
      removeAttribute(attr);
      if (rule.gone) report({ ...place, message: rule.gone });
      return;
    }

    if (rule.split) {
      const list = ast ? leaves.map((leaf) => leaf.value) : [attr.value];
      if (rule.onBand?.some((value) => list.includes(value)) && !scope.band)
        report({ ...place, message: 'was for a dark ground; put the class `lc-band` on that ground, the controls inside follow it' });
      if (!known) {
        for (const leaf of leaves ?? []) if (!isLiteral(leaf)) follow({ ...place, leaf, scope, rule });
        if (!ast) report({ ...place, message: 'is put together at run time; check the value' });
        return;
      }
      if (!list.some((value) => value in rule.split)) return;
      const sets = list.map((value) => (value in rule.split ? rule.split[value] : value == null ? {} : { [attr.name]: value }));
      const names = [...new Set(sets.flatMap(Object.keys))].filter((name) => name === attr.name || !inputs.some((other) => other.name === name));
      const parts = names.map((name) => {
        const values = sets.map((set) => set[name] ?? rule.else?.[name]);
        if (values.some((value) => value !== values[0])) return `[${name}]="${replaceLeaves(ast, leaves, values)}"`;
        return typeof values[0] === 'string' ? `${name}="${values[0]}"` : `[${name}]="${values[0]}"`;
      });
      if (parts.length) replace(attr, parts.join(' '));
      else removeAttribute(attr);
      return;
    }

    if (ast) {
      if (rule.to) rename(attr, rule.to);
      if (rule.objects) {
        objects(ast, OBJECTS[rule.objects]);
        for (const leaf of leaves) if (!isLiteral(leaf) && !leaf.keys && !leaf.expressions) follow({ ...place, leaf, scope, rule });
      }
      if (rule.keys) objects(ast, Object.fromEntries(Object.entries(rule.keys).map(([key, to]) => [key, { to }])));
      if (rule.values) values(leaves, rule, scope, place);
      return;
    }

    if (rule.boolean) {
      replace(attr, `[${rule.to}]="${attr.value === 'false' ? 'false' : 'true'}"`);
      return;
    }
    if (!known && rule.values) report({ ...place, message: 'is put together at run time; check the value' });
    if (rule.values && attr.value in rule.values) {
      const value = rule.values[attr.value];
      if (value === undefined) removeAttribute(attr);
      else replace(attr, `${rule.to ?? attr.name}="${value}"`);
    } else if (rule.to) rename(attr, rule.to);
  }

  /** A boolean that became one value of another input: `[noPaddingY]="true"` is `spacing="none"`. */
  function flag(attr, { flag: { to, on, off }, unless, wins }, inputs) {
    const own = inputs.find(({ name }) => name === to);
    const switchedOff = unless && inputs.find(({ name }) => name === unless);
    const truth = truthOf(attr);
    if (truth === false || (own && !wins) || (switchedOff && truthOf(switchedOff) === true)) return removeAttribute(attr);
    const otherwise = own ? (typeof own.value === 'string' ? `'${own.value}'` : null) : `'${off}'`;
    const conditions = [];
    if (truth === null) conditions.push(expression(attr));
    if (switchedOff && truthOf(switchedOff) === null) {
      const condition = expression(switchedOff);
      conditions.push(condition && `!${whole(condition)}`);
    }
    if (conditions.includes(null) || (conditions.length && otherwise === null))
      return report({ ...at(attr), message: `is \`${to}="${on}"\` now; write the condition into \`[${to}]\`` });
    if (own) removeAttribute(own);
    const condition = conditions.length > 1 ? conditions.map(whole).join(' && ') : conditions[0];
    replace(attr, condition ? `[${to}]="${condition} ? '${on}' : ${otherwise}"` : `${to}="${on}"`);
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
      // What 3.x ignored beside another one: `color` beside `state`.
      const beaten = new Set();
      leaf.keys.forEach((key, i) => {
        const { split, wins } = rules[key.key] ?? {};
        const names = Object.keys((wins && isLiteral(leaf.values[i]) && split?.[leaf.values[i].value]) || {});
        leaf.keys.forEach((other, j) => j !== i && names.includes(rules[other.key]?.to ?? other.key) && beaten.add(j));
      });
      leaf.keys.forEach((key, i) => {
        if (beaten.has(i)) return edit(i ? leaf.values[i - 1].sourceSpan.end : key.sourceSpan.start, i ? leaf.values[i].sourceSpan.end : leaf.keys[1].sourceSpan.start, '');
        const rule = rules[key.key];
        if (!rule || !key.sourceSpan) return;
        const place = { index: key.sourceSpan.start, name: key.key };
        const value = leaf.values[i];
        if (rule.split) {
          const old = isLiteral(value) && value.value;
          if (!old || !(old in rule.split)) return;
          edit(key.sourceSpan.start, value.sourceSpan.end, Object.entries(rule.split[old]).map(([name, to]) => `${name}: ${written(to)}`).join(', '));
          return;
        }
        if (rule.to) {
          const raw = text.slice(key.sourceSpan.start, key.sourceSpan.end);
          edit(key.sourceSpan.start, key.sourceSpan.end, raw.replace(key.key, rule.to));
        }
        if (rule.objects) objects(value, OBJECTS[rule.objects]);
        if (rule.values) values(leavesOf(value).filter(isLiteral), rule, null, place);
      });
    }
  }

  function replaceLeaves(ast, leaves, next) {
    let out = text.slice(ast.sourceSpan.start, ast.sourceSpan.end);
    leaves.map((leaf, i) => [leaf, next[i]]).reverse().forEach(([leaf, value]) => {
      const from = leaf.sourceSpan.start - ast.sourceSpan.start;
      out = `${out.slice(0, from)}${written(value)}${out.slice(leaf.sourceSpan.end - ast.sourceSpan.start)}`;
    });
    return out;
  }

  const at = (attr) => ({ index: attr.sourceSpan.start.offset, name: attr.name });
  const rename = (attr, to) => edit(attr.keySpan.start.offset, attr.keySpan.end.offset, to);
  const replace = (attr, value) => edit(attr.sourceSpan.start.offset, attr.sourceSpan.end.offset, value);
  const removeAttribute = (attr) => remove(attr.sourceSpan.start.offset, attr.sourceSpan.end.offset);
  const raw = (attr) => (attr.valueSpan ? text.slice(attr.valueSpan.start.offset, attr.valueSpan.end.offset) : '');

  /** The value as a part of a longer expression; `null` when it can't stand there as it is written. */
  function expression(attr) {
    const source = raw(attr).trim();
    if (/["\\]/.test(source)) return null;
    if (typeof attr.value === 'string') return /'|_{4}/.test(source) ? null : `'${source}'`;
    const ast = astOf(attr);
    if (ast.strings) {
      const single = ast.expressions.length === 1 && ast.strings.every((part) => !part.trim());
      return single ? whole(source.replace(/^\{\{\s*|\s*\}\}$/g, '')) : null;
    }
    // A pipe or a condition binds weaker than what stands around it.
    return 'trueExp' in ast || ast instanceof compiler.BindingPipe ? `(${source})` : source;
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

  walk(parsed.nodes, { band: false, names: new Map() });
  reads(parsed.nodes);
  return { edits: unique(edits) };
}

function attribute(node, name) {
  return node.attributes.find((attr) => attr.name === name);
}

/** The rules for an element: by its tag, or by the attribute that makes it one of the kit. */
function componentOf(node) {
  const has = (name) => [...node.attributes, ...(node.inputs ?? [])].some((attr) => attr.name === name);
  if (node.name === 'a' && has('lcButton')) return COMPONENTS['a[lcButton]'];
  if (node.name === 'th' && has('lcSortableHead')) return COMPONENTS['th[lcSortableHead]'];
  if (node.name === 'lc-progress-bar' && attribute(node, 'variant')?.value === 'circular') return CIRCULAR_BAR;
  return COMPONENTS[node.name];
}

/** The expression of a bound attribute; `null` for a static one. */
function astOf(attr) {
  return attr.value && typeof attr.value === 'object' ? (attr.value.ast ?? attr.value) : null;
}

/** Whether a boolean input is on: `true`, `false`, or `null` when only the running app knows. */
function truthOf(attr) {
  if (typeof attr.value === 'string') return attr.value !== 'false';
  const ast = astOf(attr);
  return ast && isLiteral(ast) ? Boolean(ast.value) : null;
}

/** A value as it stands in an expression. */
function written(value) {
  return typeof value === 'string' ? `'${value}'` : String(value);
}

/** An expression that can stand beside an operator. */
function whole(source) {
  return /^!?[\w$.()[\]]+$/.test(source) ? source : `(${source})`;
}

/** Every node below `node`, expressions included. */
function everything(node, visit, seen = new WeakSet()) {
  if (!node || typeof node !== 'object' || seen.has(node)) return;
  seen.add(node);
  if (!Array.isArray(node)) visit(node);
  for (const [key, value] of Object.entries(node)) if (!NOT_CONTENT.test(key)) everything(value, visit, seen);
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

module.exports = { templateEdits, leavesOf, isLiteral, written };
