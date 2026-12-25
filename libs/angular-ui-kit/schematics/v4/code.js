const { COMPONENTS, ENTRIES, EXPORTS, EXPORTS_GONE, OBJECTS, TOKENS, TYPE_VALUES } = require('./api.js');
const { templateEdits, leavesOf, written } = require('./templates.js');

const KIT = '@lifecorner/angular-ui-kit';
/** Markup of the kit in a string: the only strings besides `template:` that are read as a template. */
const MARKUP = /<lc-[a-z]|\blc(?:Button|SortableHead)\b|\bhero-surface\b/;
const FIELD_ERROR = "`error` is the text of the error now, and `invalid` the flag without one: `errorMessage` is gone";

/**
 * What a TypeScript file says without its types: imports, entry points, inline templates.
 *
 * @param {string} text
 * @param {object} context
 * @param {typeof import('typescript')} context.ts
 * @param {object} context.compiler `@angular/compiler`
 * @param {string} context.path
 * @param {(entry: { index: number, name: string, message: string }) => void} context.report
 * @param {(entry: object) => void} context.follow see `templateEdits`; gets the class that owns the template as `owner`
 * @param {(url: string, owner: string) => void} context.templateUrl
 * @returns {[number, number, string][]}
 */
function syntaxEdits(text, { ts, compiler, path, report, follow, templateUrl }) {
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const edits = [];
  /** Local names that change with their import. */
  const renamed = new Map();
  const seen = new Set();

  for (const statement of file.statements) {
    const from = statement.moduleSpecifier;
    if (!(from && ts.isStringLiteral(from) && (from.text === KIT || from.text.startsWith(`${KIT}/`)))) continue;
    const entry = ENTRIES[from.text];
    if (entry) edits.push([from.getStart() + 1, from.end - 1, entry]);
    const list = ts.isImportDeclaration(statement) ? statement.importClause?.namedBindings : statement.exportClause;
    const names = list?.elements;
    if (entry === null || !names) {
      if (entry === null) report({ index: from.getStart(), name: from.text, message: from.text.endsWith('/tokens') ? TOKENS.message : 'this entry point left the kit' });
      continue;
    }
    const tokens = names.map((specifier) => (specifier.propertyName ?? specifier.name).text).filter((name) => TOKENS.names.test(name));
    if (tokens.length) report({ index: statement.getStart(), name: tokens.slice(0, 3).join(', ') + (tokens.length > 3 ? ` and ${tokens.length - 3} more` : ''), message: TOKENS.message });
    const drop = [];
    names.forEach((specifier) => {
      const imported = (specifier.propertyName ?? specifier.name).text;
      if (EXPORTS_GONE[imported]) report({ index: specifier.getStart(), name: imported, message: `is gone: ${EXPORTS_GONE[imported]}` });
      const next = EXPORTS[imported];
      const local = specifier.propertyName || !next ? specifier.name.text : next;
      if (next) {
        const node = specifier.propertyName ?? specifier.name;
        // An export keeps the name that other files read.
        if (ts.isExportDeclaration(statement) && !specifier.propertyName) edits.push([node.getStart(), node.end, `${next} as ${imported}`]);
        else {
          edits.push([node.getStart(), node.end, next]);
          if (!specifier.propertyName) renamed.set(imported, next);
        }
      }
      if (ts.isImportDeclaration(statement)) {
        if (seen.has(local)) drop.push(specifier);
        seen.add(local);
      }
    });
    if (drop.length === names.length) edits.push([statement.getStart(), skipLine(text, statement.end), '']);
    else for (const specifier of drop) edits.push(without(text, specifier, names));
  }

  const visit = (node, owner) => {
    if (ts.isClassDeclaration(node) || ts.isClassExpression(node)) owner = node.name?.text ?? owner;
    if (ts.isIdentifier(node) && renamed.has(node.text) && !isSpecifier(ts, node.parent) && isReference(ts, node))
      edits.push([node.getStart(), node.end, ts.isShorthandPropertyAssignment(node.parent) ? `${node.text}: ${renamed.get(node.text)}` : renamed.get(node.text)]);
    if (ts.isArrayLiteralExpression(node)) twice(node);
    if (ts.isPropertyAssignment(node) && node.name.getText() === 'templateUrl' && ts.isStringLiteralLike(node.initializer)) templateUrl(node.initializer.text, owner);
    if (ts.isStringLiteralLike(node) || ts.isTemplateExpression(node)) template(node, owner);
    ts.forEachChild(node, (child) => visit(child, owner));
  };

  /** `imports: [AccordionComponent, AccordionComponent]` after two components became one. */
  function twice(node) {
    if (!node.elements.some((item) => ts.isIdentifier(item) && renamed.has(item.text))) return;
    const names = new Set();
    for (const item of node.elements) {
      if (!ts.isIdentifier(item)) continue;
      const name = renamed.get(item.text) ?? item.text;
      if (names.has(name)) edits.push(without(text, item, node.elements));
      names.add(name);
    }
  }

  function template(node, owner) {
    const raw = text.slice(node.getStart(), node.end);
    const declared = ts.isPropertyAssignment(node.parent) && node.parent.name.getText() === 'template';
    if (!MARKUP.test(raw)) return;
    const reports = [];
    const { edits: found, error } = templateEdits(text, compiler, {
      range: { start: node.getStart() + 1, end: node.end - 1 },
      report: (entry) => reports.push(entry),
      follow: (entry) => follow({ ...entry, owner }),
    });
    if (error) {
      if (declared) report({ index: node.getStart(), name: 'template', message: `could not be read (${error.split('\n')[0]}); check it by hand` });
      return;
    }
    reports.forEach(report);
    const quote = text[node.getStart()];
    for (const [start, end, value] of found) {
      edits.push([start, end, quote === '`' ? value : value.replaceAll(quote, `\\${quote}`)]);
    }
  }

  visit(file, null);
  return edits;
}

function isSpecifier(ts, node) {
  return ts.isImportSpecifier(node) || ts.isExportSpecifier(node);
}

/** A name that stands for the import, not a property that happens to be called the same. */
function isReference(ts, node) {
  const { parent } = node;
  if (ts.isPropertyAccessExpression(parent)) return parent.expression === node;
  if (ts.isQualifiedName(parent)) return parent.left === node;
  if (ts.isPropertyAssignment(parent) || ts.isPropertySignature(parent) || ts.isPropertyDeclaration(parent) || ts.isMethodDeclaration(parent)) return parent.name !== node;
  return true;
}

/** The range that takes `item` and one comma out of a list. */
function without(text, item, list) {
  const at = list.indexOf(item);
  if (at > 0) return [list[at - 1].end, item.end, ''];
  return [item.getStart(), list[1] ? list[1].getStart() : item.end + text.slice(item.end).match(/^(?:\s*,)?/)[0].length, ''];
}

function skipLine(text, end) {
  return text.startsWith('\r\n', end) ? end + 2 : text[end] === '\n' ? end + 1 : end;
}

/**
 * What needs the types of 4.0: objects by their interface, values by their type, inputs that a test sets.
 *
 * @param {import('typescript').SourceFile} file
 * @param {object} context
 * @param {typeof import('typescript')} context.ts
 * @param {import('typescript').TypeChecker} context.checker
 * @param {(entry: { index: number, name: string, message: string }) => void} context.report
 * @returns {{ edits: [number, number, string][], properties: Function, assigned: Function }} the edits, and how a
 *   template's value adds more: `properties` for an object literal, `assigned` for a value
 */
function typeEditor(file, { ts, checker, report }) {
  const edits = [];
  const done = new Set();
  const edit = (start, end, value) => {
    if (!done.has(start)) edits.push([start, end, value]);
    done.add(start);
  };
  const drop = (property, list) => {
    if (done.has(property)) return;
    done.add(property);
    // Behind the last one that went, this one is the first of the list.
    const index = list.indexOf(property);
    edits.push(without(file.text, property, list.slice(0, index).every((item) => done.has(item)) ? list.slice(index) : list));
  };
  const story = /\.stories\.[mc]?ts$/.test(file.fileName) ? storyComponent(ts, file) : null;

  const visit = (node) => {
    if (ts.isObjectLiteralExpression(node)) object(node);
    else if (ts.isStringLiteralLike(node)) text(node);
    else if (ts.isPropertyAccessExpression(node)) read(node);
    else if (ts.isObjectBindingPattern(node)) destructured(node);
    else if (ts.isCallExpression(node)) setInput(node);
    ts.forEachChild(node, visit);
  };

  function object(node) {
    const { parent } = node;
    const name = ts.isPropertyAssignment(parent) ? parent.name.getText() : null;
    const component = story && COMPONENTS[story];
    if (component && name === 'args') {
      properties(node, component.inputs ?? {}, true);
      if (component.pair) fieldArgs(node);
      return;
    }
    if (component?.inputs && name === 'argTypes') return void argTypes(node, component.inputs);
    for (const part of parts(checker.getContextualType(node) ?? null).concat(mapped(node))) {
      const rules = rulesOf(part);
      if (rules) return void properties(node, rules);
    }
  }

  /** `segments: months.map((month) => ({ … }))`: the type is known at the call, not at the object. */
  function mapped(node) {
    let at = node.parent;
    while (ts.isParenthesizedExpression(at) || ts.isReturnStatement(at) || ts.isBlock(at) || ts.isConditionalExpression(at)) at = at.parent;
    if (!ts.isArrowFunction(at) || !ts.isCallExpression(at.parent)) return [];
    const type = checker.getContextualType(at.parent);
    return parts(type).flatMap((part) => parts(part.getNumberIndexType()));
  }

  /** `args: { variant: 'error' }` and the objects of the kit's interfaces. */
  function properties(node, rules, inputs = false) {
    const list = node.properties.map((property) => {
      const key = keyOf(property);
      const value = ts.isPropertyAssignment(property) ? unwrap(ts, property.initializer) : null;
      return { property, key, rule: key && Object.hasOwn(rules, key) ? rules[key] : null, value, known: value && ts.isStringLiteralLike(value) ? value.text : undefined };
    });
    const has = (name, but) => list.find(({ key, rule }) => key !== but && (rule?.to ?? key) === name);
    // What 3.x ignored beside this one: `color` beside `state`.
    const beaten = new Set();
    for (const { key, rule, known } of list) {
      if (!rule?.wins || !rule.split) continue;
      for (const name of Object.keys(rule.split[known] ?? {})) beaten.add(has(name, key)?.property);
    }
    for (const { property, key, rule, value, known } of list) {
      if (beaten.has(property)) {
        drop(property, node.properties);
        continue;
      }
      if (!rule) continue;
      const at = { index: property.getStart(), name: key };

      if (rule.gone !== undefined && !(known in (rule.values ?? {}))) {
        drop(property, node.properties);
        if (rule.gone) report({ ...at, message: rule.gone });
      } else if (rule.once && has(rule.to, key)) {
        drop(property, node.properties);
        report({ ...at, message: `and \`${rule.to}\` are one text now` });
      } else if (rule.tell) {
        if (known in rule.tell) report({ ...at, message: rule.tell[known] });
      } else if (rule.flag || rule.into) {
        const on = value?.kind === ts.SyntaxKind.TrueKeyword;
        if (rule.flag && on && !has(rule.flag.to, key)) edit(property.getStart(), property.end, `${rule.flag.to}: '${rule.flag.on}'`);
        else if (rule.flag && value?.kind === ts.SyntaxKind.FalseKeyword) drop(property, node.properties);
        else report({ ...at, message: `is ${nextNames(rule)} now` });
      } else if (rule.split) {
        if (known === undefined) {
          for (const old of oldValues(value ? leaves(ts, value).map((leaf) => checker.getTypeAtLocation(leaf)) : [], rule.split)) report({ ...at, message: `can be \`${old}\`, which is ${words(rule.split[old])} now` });
        } else if (known in rule.split) {
          const next = Object.entries(rule.split[known]);
          if (next.length) edit(property.getStart(), property.end, next.map(([name, to]) => `${name}: ${written(to)}`).join(', '));
          else drop(property, node.properties);
        }
      } else {
        if (rule.values && known !== undefined && known in rule.values && rule.values[known] === undefined) {
          drop(property, node.properties);
          continue;
        }
        if (rule.to) {
          if (ts.isShorthandPropertyAssignment(property)) edit(property.getStart(), property.end, `${rule.to}: ${key}`);
          else edit(property.name.getStart(), property.name.end, property.name.getText().replace(key, rule.to));
        }
        if (!value) continue;
        if (rule.values) assigned(value, rule.values, at);
        const inner = rule.objects ? OBJECTS[rule.objects] : rule.keys && Object.fromEntries(Object.entries(rule.keys).map(([old, to]) => [old, { to }]));
        // Without a type there is no context: the objects of a story's `args`, and a badge inside an item.
        if (inner && (inputs || !ts.isArrayLiteralExpression(value))) for (const item of literals(ts, value)) properties(item, inner);
      }
    }
  }

  /** `args: { error: true, errorMessage: 'Fill it in' }`: the flag and its text are the text `error` now. */
  function fieldArgs(node) {
    const [flag, message] = ['error', 'errorMessage'].map((name) => node.properties.find((property) => keyOf(property) === name));
    const kind = flag && ts.isPropertyAssignment(flag) ? flag.initializer.kind : null;
    if (message && kind === ts.SyntaxKind.TrueKeyword) {
      drop(flag, node.properties);
      edit(message.name.getStart(), message.name.end, ts.isShorthandPropertyAssignment(message) ? 'error: errorMessage' : 'error');
    } else if (message) report({ index: message.getStart(), name: 'errorMessage', message: 'is `error` now, set only while there is an error' });
    else if (kind === ts.SyntaxKind.TrueKeyword || kind === ts.SyntaxKind.FalseKeyword) edit(flag.name.getStart(), flag.name.end, 'invalid');
  }

  function keyOf(property) {
    return property.name && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) ? property.name.text : null;
  }

  function argTypes(node, inputs) {
    for (const property of node.properties) {
      const key = keyOf(property);
      const rule = key && Object.hasOwn(inputs, key) ? inputs[key] : null;
      if (!rule) continue;
      if (rule.gone !== undefined) drop(property, node.properties);
      else if (rule.to) edit(property.name.getStart(), property.name.end, rule.to);
      if (rule.split || rule.flag || rule.into) report({ index: property.getStart(), name: key, message: `is ${nextNames(rule)} now; adapt the options` });
      else if (rule.values) strings(property, (leaf) => { if (leaf.text in rule.values) quote(leaf, rule.values[leaf.text]); });
    }
  }

  function strings(node, found) {
    if (ts.isStringLiteralLike(node)) found(node);
    ts.forEachChild(node, (child) => strings(child, found));
  }

  function assigned(value, map, at) {
    for (const leaf of leaves(ts, value)) {
      if (ts.isStringLiteralLike(leaf)) {
        if (leaf.text in map) quote(leaf, map[leaf.text]);
      } else {
        const old = oldValues([checker.getTypeAtLocation(leaf)], map);
        if (old.length) report({ ...at, message: `${change(old, map)}${place(ts, leaf, checker)}` });
      }
    }
  }

  function quote(leaf, value) {
    const mark = file.text[leaf.getStart()];
    edit(leaf.getStart(), leaf.end, value === undefined ? 'undefined' : `${mark}${value}${mark}`);
  }

  /** A string that its own type no longer allows: `const tone: BadgeTone = 'error'`, `item.tone === 'error'`. */
  function text(node) {
    const { parent } = node;
    let type;
    if (ts.isBinaryExpression(parent) && /^[=!]==?$/.test(parent.operatorToken.getText())) type = checker.getTypeAtLocation(parent.left === node ? parent.right : parent.left);
    else if (ts.isCaseClause(parent)) type = checker.getTypeAtLocation(parent.parent.parent.expression);
    else if (!ts.isImportDeclaration(parent) && !ts.isLiteralTypeNode(parent)) type = checker.getContextualType(node);
    if (!type) return;
    const allowed = parts(type).filter((part) => part.isStringLiteral());
    const values = allowed.map((part) => part.value);
    if (values.length < 3 || values.includes(node.text) || values.length !== parts(type).length) return;
    const map = TYPE_VALUES[type.aliasSymbol?.name] ?? TYPE_VALUES['*'];
    const next = Object.hasOwn(map, node.text) ? map[node.text] : undefined;
    if (next && values.includes(next)) quote(node, next);
  }

  /** `task.color`, `fixture.componentInstance.variant()`, `dialog.modalClosed.subscribe(…)`. */
  function read(node) {
    const type = checker.getTypeAtLocation(node.expression);
    const name = node.name.text;
    for (const part of parts(type)) {
      const rules = rulesOf(part) ?? membersOf(part);
      const rule = rules && Object.hasOwn(rules, name) && !part.getProperty(name) ? rules[name] : null;
      if (!rule) continue;
      const at = { index: node.name.getStart(), name };
      if (rule.to && !rule.part) {
        // The event of a two-way value is no property of its own: the value itself tells its changes.
        const value = rule.to.replace(/Change$/, '');
        const model = !part.getProperty(rule.to) && part.getProperty(value) ? value : null;
        edit(node.name.getStart(), node.name.end, model ?? rule.to);
        if (model) emitted(node);
        if (rule.values) expected(node, rule.values);
        return;
      }
      if (rule.gone !== undefined) report({ ...at, message: rule.gone || 'is gone and has no successor' });
      else if (rule.part) report({ ...at, message: `is \`${rule.to}\` now, and what it gave is the \`${rule.part}\` of its event` });
      else if (!rule.note) report({ ...at, message: `is ${nextNames(rule)} now` });
    }
  }

  /** `field.value.emit(x)` and `spyOn(field.value, 'emit')`: a two-way value has `set` instead. */
  function emitted(node) {
    const { parent } = node;
    if (ts.isPropertyAccessExpression(parent) && parent.name.text === 'emit') edit(parent.name.getStart(), parent.name.end, 'set');
    if (!ts.isCallExpression(parent) || parent.arguments[0] !== node) return;
    const [, method] = parent.arguments;
    if (method && ts.isStringLiteralLike(method) && method.text === 'emit') quote(method, 'set');
  }

  /** `const { optionId } = decision` and `({ optionId }) => …`. */
  function destructured(node) {
    for (const part of parts(checker.getTypeAtLocation(node))) {
      const rules = rulesOf(part);
      if (!rules) continue;
      for (const element of node.elements) {
        const name = element.propertyName ?? element.name;
        const rule = ts.isIdentifier(name) && Object.hasOwn(rules, name.text) && !part.getProperty(name.text) ? rules[name.text] : null;
        if (!rule) continue;
        if (rule.to) edit(name.getStart(), name.end, element.propertyName ? rule.to : `${rule.to}: ${name.text}`);
        else report({ index: name.getStart(), name: name.text, message: rule.gone === undefined ? `is ${nextNames(rule)} now` : rule.gone || 'is gone and has no successor' });
      }
      return;
    }
  }

  /** `item.badgeVariant === 'error'` and `expect(alert.variant()).toBe('error')`. */
  function expected(node, map) {
    let at = ts.isCallExpression(node.parent) && node.parent.expression === node ? node.parent : node;
    const from = at;
    at = at.parent;
    if (ts.isBinaryExpression(at) && /^[=!]==?$/.test(at.operatorToken.getText())) {
      const other = at.left === from ? at.right : at.left;
      if (ts.isStringLiteralLike(other) && map[other.text]) quote(other, map[other.text]);
      return;
    }
    if (!ts.isCallExpression(at) || at.expression.getText() !== 'expect') return;
    while (ts.isPropertyAccessExpression(at.parent)) at = at.parent;
    const [value] = ts.isCallExpression(at.parent) ? at.parent.arguments : [];
    if (value && ts.isStringLiteralLike(value) && map[value.text]) quote(value, map[value.text]);
  }

  /** `fixture.componentRef.setInput('variant', 'error')`. */
  function setInput(node) {
    if (!ts.isPropertyAccessExpression(node.expression) || node.expression.name.text !== 'setInput') return;
    const [name, value] = node.arguments;
    if (!name || !ts.isStringLiteralLike(name)) return;
    const [component] = checker.getTypeArguments(checker.getTypeAtLocation(node.expression.expression)) ?? [];
    const rules = component && componentOf(component);
    const at = { index: node.getStart(), name: name.text };
    if (rules?.pair && value && name.text === 'error' && parts(checker.getTypeAtLocation(value)).every((part) => part.flags & ts.TypeFlags.BooleanLike)) {
      // Without a message the flag marked the field, and nothing else.
      if (!/['"`]errorMessage['"`]/.test(file.text)) return quote(name, 'invalid');
      return report({ ...at, message: FIELD_ERROR });
    }
    if (rules?.pair && name.text === 'errorMessage') return report({ ...at, message: FIELD_ERROR });
    const rule = rules?.inputs?.[name.text];
    if (!rule) return;
    if (rule.gone !== undefined) return report({ ...at, message: rule.gone || 'has no effect any more; remove the call' });
    if (rule.into) return report({ ...at, message: `is ${nextNames(rule)} now` });
    if (rule.tell) return value && ts.isStringLiteralLike(value) && value.text in rule.tell ? report({ ...at, message: rule.tell[value.text] }) : undefined;
    if (rule.flag) {
      const { to, on, off } = rule.flag;
      const source = value?.getText();
      quote(name, to);
      return edit(value.getStart(), value.end, source === 'true' ? `'${on}'` : source === 'false' ? `'${off}'` : `${source} ? '${on}' : '${off}'`);
    }
    if (rule.split) {
      const next = value && ts.isStringLiteralLike(value) && Object.entries(rule.split[value.text] ?? { [name.text]: value.text });
      if (next?.length !== 1) return report({ ...at, message: `is ${nextNames(rule)} now` });
      quote(name, next[0][0]);
      return typeof next[0][1] === 'string' ? quote(value, next[0][1]) : edit(value.getStart(), value.end, String(next[0][1]));
    }
    if (rule.to) quote(name, rule.to);
    if (value && rule.values) assigned(value, rule.values, at);
    const inner = rule.objects && OBJECTS[rule.objects];
    if (value && inner) for (const item of literals(ts, value)) properties(item, inner);
  }

  visit(file);
  return { edits, properties, assigned };
}

/**
 * Looks up a template's value in the class, or in the `props` of a story: the old values it can have.
 *
 * @param {object} entry what `templateEdits` handed over
 * @param {import('typescript').Node | null} owner the class or the `props`
 * @param {object} context
 * @param {(node: import('typescript').Node) => ReturnType<typeof typeEditor> | undefined} context.editor
 * @returns {string | null} the message, or null when the value is fine or was changed where it is written
 */
function followed({ leaf, scope, rule, name }, owner, { ts, compiler, checker, relative, editor }) {
  const unknown = 'comes from the class; check that it gives a value of 4.0';
  if (!owner) return unknown;
  const self = ts.isClassLike(owner) ? checker.getDeclaredTypeOfSymbol(checker.getSymbolAtLocation(owner.name)) : checker.getTypeAtLocation(owner);
  // Where the value is written; one place for each member of a union.
  const origin = { symbols: [] };
  const types = typesOf(leaf, scope);
  if (!types) return unknown;

  if (rule.objects) {
    const rules = OBJECTS[rule.objects];
    for (const type of types.flatMap((type) => elements(type))) {
      if (isKit(type.symbol) && rulesOf(type)) continue;
      const old = leftovers(type, rules);
      const literal = type.symbol?.declarations?.[0];
      if (literal && ts.isObjectLiteralExpression(literal) && editor(literal)) {
        const all = ts.isArrayLiteralExpression(literal.parent) ? literals(ts, literal.parent) : [literal];
        for (const one of all) editor(literal).properties(one, rules, true);
      } else if (old.length) return `the objects still have ${old.join(', ')}${declared(type.symbol)}`;
    }
    return null;
  }
  const map = rule.values ?? rule.split;
  const nodes = [...new Set(origin.symbols.map((symbol) => symbol.valueDeclaration))];
  const written = nodes.map((node) =>
    node && (ts.isPropertyDeclaration(node) || ts.isPropertyAssignment(node)) && !node.type && rule.values && editor(node) ? results(ts, node.initializer) : null,
  );
  if (written.length && written.every((all) => all?.length && all.every((one) => ts.isStringLiteralLike(one)))) {
    nodes.forEach((node, i) => {
      for (const one of written[i]) editor(node).assigned(one, map, { index: one.getStart(), name });
    });
    return null;
  }
  if (types.some((type) => type.flags & (ts.TypeFlags.Any | ts.TypeFlags.String))) return `is any text by its type; ${change(Object.keys(map), map)}${declared(origin.symbols[0])}`;
  const old = oldValues(types, map);
  return old.length ? `${change(old, map)}${declared(origin.symbols[0])}` : null;

  /** What the project's own type for the objects still has from 3.x: names, and values of a name that stayed. */
  function leftovers(type, rules, path = '') {
    return Object.entries(rules).flatMap(([key, rule]) => {
      const symbol = type.getProperty(key);
      if (!symbol) return [];
      if (rule.to) return type.getProperty(rule.to) ? [] : [`\`${path}${key}\` (now \`${rule.to}\`)`];
      if (rule.split || rule.gone !== undefined) return [`\`${path}${key}\`${rule.split ? ` (now ${nextNames(rule)})` : ''}`];
      const inner = checker.getTypeOfSymbol(symbol);
      if (rule.values) return oldValues([inner], rule.values).map((value) => `\`${value}\` as \`${path}${key}\` (now ${words(rule.values[value])})`);
      return elements(inner).flatMap((one) => (isKit(one.symbol) && rulesOf(one) ? [] : leftovers(one, OBJECTS[rule.objects], `${path}${key}.`)));
    });
  }

  function declared(symbol) {
    const node = symbol?.declarations?.[0];
    if (!node || /node_modules/.test(node.getSourceFile().fileName)) return '';
    const source = node.getSourceFile();
    return ` (${relative(source.fileName)}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1})`;
  }

  /** @returns {import('typescript').Type[] | null} null: not found out */
  function typesOf(node, names) {
    const all = [];
    const symbols = [];
    for (const one of leavesOf(node)) {
      origin.symbols = [];
      const found = single(one, names);
      if (!found) return null;
      all.push(...found);
      symbols.push(...origin.symbols);
    }
    origin.symbols = symbols;
    return all;
  }

  function single(node, names) {
    if (node instanceof compiler.NonNullAssert) return typesOf(node.expression, names);
    if (node instanceof compiler.LiteralPrimitive) return [];
    if (node instanceof compiler.PropertyRead || node instanceof compiler.SafePropertyRead) {
      const local = node.receiver instanceof compiler.ImplicitReceiver && !(node.receiver instanceof compiler.ThisReceiver) && names?.names;
      if (local && local.has(node.name)) {
        const source = local.get(node.name);
        if (!source) return null;
        if (source.each) return typesOf(source.each, source.scope)?.flatMap(elements) ?? null;
        return typesOf(source.value, source.scope);
      }
      const receivers = node.receiver instanceof compiler.ImplicitReceiver ? [self] : typesOf(node.receiver, names);
      return property(receivers, node.name);
    }
    if (node instanceof compiler.Call || node instanceof compiler.SafeCall) {
      const called = typesOf(node.receiver, names)?.flatMap(parts).flatMap((type) => type.getCallSignatures().slice(0, 1));
      return called?.length ? called.map((signature) => signature.getReturnType()) : null;
    }
    if (node instanceof compiler.KeyedRead || node instanceof compiler.SafeKeyedRead) {
      const receivers = typesOf(node.receiver, names);
      if (typeof node.key.value === 'string') return property(receivers, node.key.value);
      return receivers?.flatMap(parts).flatMap((type) => {
        const index = type.getStringIndexType() ?? type.getNumberIndexType();
        return index ? [index] : type.getProperties().map((symbol) => checker.getTypeOfSymbol(symbol));
      }) ?? null;
    }
    return null;
  }

  function property(receivers, name) {
    const found = [];
    origin.symbols = [];
    for (const type of receivers?.flatMap(parts) ?? []) {
      const symbol = type.getProperty(name);
      if (!symbol) continue;
      origin.symbols.push(symbol);
      found.push(checker.getTypeOfSymbol(symbol));
    }
    return found.length ? found : null;
  }

  function elements(type) {
    return parts(type).flatMap((part) => {
      const item = part.getNumberIndexType();
      if (item) return parts(item);
      const [argument] = part.symbol && /^(?:Iterable|Set|ReadonlySet)$/.test(part.symbol.name) ? checker.getTypeArguments(part) : [];
      return argument ? parts(argument) : [part];
    });
  }
}

/** The members of a union without `undefined` and `null`. */
function parts(type) {
  if (!type) return [];
  return (type.isUnion() ? type.types : [type]).filter((part) => part.intrinsicName !== 'undefined' && part.intrinsicName !== 'null');
}

function isKit(symbol) {
  return !!symbol?.declarations?.some((node) => /angular-ui-kit/.test(node.getSourceFile().fileName));
}

/** The rules of an interface of the kit, also when the project's own interface extends it. */
function rulesOf(type) {
  const symbol = [type.aliasSymbol, type.symbol].find((one) => one && Object.hasOwn(OBJECTS, one.name));
  if (isKit(symbol)) return OBJECTS[symbol.name];
  // `Partial<NavigationItem>` and the like: the rules of what they wrap.
  if (/^(?:Partial|Required|Readonly|Pick|Omit|NonNullable)$/.test(type.aliasSymbol?.name ?? '')) {
    const [wrapped] = type.aliasTypeArguments ?? [];
    return wrapped ? rulesOf(wrapped) : null;
  }
  const bases = type.isIntersection() ? type.types : type.isClassOrInterface() ? (type.getBaseTypes() ?? []) : [];
  for (const base of bases) {
    const rules = rulesOf(base);
    if (rules) return rules;
  }
  return null;
}

function componentOf(type) {
  const symbol = type.symbol;
  if (!symbol || !/Component$/.test(symbol.name) || !isKit(symbol)) return null;
  return COMPONENTS[selectorOf(symbol.name)] ?? null;
}

/** The rules for the members of a component's instance: its inputs and its events. */
function membersOf(type) {
  const component = componentOf(type);
  if (!component) return null;
  const outputs = Object.entries(component.outputs ?? {}).map(([name, rule]) => [name, typeof rule === 'string' ? { to: rule } : rule]);
  return { ...Object.fromEntries(outputs), ...component.inputs, ...(component.pair && { errorMessage: { to: 'error' } }) };
}

/** `ProgressBarComponent` is `lc-progress-bar`. */
function selectorOf(name) {
  if (/^ButtonLink/.test(name)) return 'a[lcButton]';
  if (name === 'SortableHeadComponent') return 'th[lcSortableHead]';
  return `lc-${name.replace(/Component$/, '').replace(/([a-z\d])([A-Z])/g, '$1-$2').toLowerCase()}`;
}

/** The kit component of a story file: `component: BadgeComponent`. */
function storyComponent(ts, file) {
  let found = null;
  const visit = (node) => {
    if (found) return;
    if (ts.isPropertyAssignment(node) && node.name.getText() === 'component' && ts.isIdentifier(node.initializer)) found = selectorOf(node.initializer.text);
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

function unwrap(ts, node) {
  while (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node)) node = node.expression;
  return node;
}

/** The values an expression can have. */
function leaves(ts, node) {
  node = unwrap(ts, node);
  if (ts.isConditionalExpression(node)) return [...leaves(ts, node.whenTrue), ...leaves(ts, node.whenFalse)];
  if (ts.isBinaryExpression(node) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(node.operatorToken.kind)) return [...leaves(ts, node.left), ...leaves(ts, node.right)];
  return [node];
}

/** What a member gives: its value, also through `signal('error')` and `computed(() => …)`. */
function results(ts, node) {
  if (!node) return [];
  return leaves(ts, node).flatMap((leaf) => {
    if (!ts.isCallExpression(leaf) || !/^(?:signal|computed)$/.test(leaf.expression.getText()) || !leaf.arguments[0]) return [leaf];
    const [value] = leaf.arguments;
    if (!ts.isArrowFunction(value)) return leaves(ts, value);
    return ts.isBlock(value.body) ? [value.body] : leaves(ts, value.body);
  });
}

/** The object literals in a value: itself, or the items of an array. */
function literals(ts, node) {
  return leaves(ts, node).flatMap((leaf) => (ts.isObjectLiteralExpression(leaf) ? [leaf] : ts.isArrayLiteralExpression(leaf) ? leaf.elements.flatMap((item) => literals(ts, item)) : []));
}

function oldValues(types, map) {
  const values = new Set(types.flatMap(parts).filter((type) => type.isStringLiteral()).map((type) => type.value));
  return Object.keys(map).filter((value) => values.has(value) && !Object.values(map).includes(value));
}

function change(old, map) {
  return `write ${old.map((value) => `${words(map[value])} instead of \`${value}\``).join(', ')}`;
}

function words(value) {
  if (value === undefined) return 'nothing';
  if (typeof value === 'string') return `\`${value}\``;
  const list = Object.entries(value).map(([name, to]) => (typeof to === 'string' ? `${name}="${to}"` : `[${name}]="${to}"`));
  return list.length ? `\`${list.join(' ')}\`` : 'nothing';
}

/** The inputs or properties that took over: `tone` and `variant`. */
function nextNames({ to, flag, into, key, split }) {
  if (into) return `the key \`${key}\` of \`${into}\``;
  const names = split ? [...new Set(Object.values(split).flatMap(Object.keys))] : [to ?? flag.to];
  return names.map((name) => `\`${name}\``).join(' and ');
}

function place(ts, node, checker) {
  const target = ts.isCallExpression(node) ? node.expression : node;
  const name = ts.isPropertyAccessExpression(target) ? target.name : target;
  const declaration = checker.getSymbolAtLocation(name)?.declarations?.[0];
  if (!declaration || declaration.getSourceFile() !== node.getSourceFile()) return '';
  return ` (line ${declaration.getSourceFile().getLineAndCharacterOfPosition(declaration.getStart()).line + 1})`;
}

/** Whose values a template reads: the class around it, or the `props` next to it in a story. */
function ownerAt(ts, file, index) {
  let found = null;
  const visit = (node) => {
    if (index < node.getStart() || index > node.end) return;
    if (ts.isClassLike(node) && node.name) found = node;
    if (ts.isObjectLiteralExpression(node)) {
      const names = node.properties.map((property) => property.name?.getText());
      if (names.includes('template') && names.includes('props')) {
        const props = node.properties[names.indexOf('props')];
        found = ts.isPropertyAssignment(props) ? props.initializer : props.name;
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

module.exports = { syntaxEdits, typeEditor, followed, ownerAt, MARKUP, KIT };
