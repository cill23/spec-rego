// L066-json-marshal-options: json.marshal_with_options (DESIGN.md "Leaves"): json.marshal's compact text, or, when
// pretty, Go's MarshalIndent layout with the options' prefix before every line and indent repeated per depth
// (defaults: prefix "", indent "\t"; giving either one without pretty turns pretty on, pretty false turns it off
// whatever else is given). An unknown option key is OPA's eval_type_error. Numbers, sets, object keys and string
// escapes are json.marshal's (L065).

import { operandError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { compareStrings, isArray, isBoolean, isObject, isSet, isString } from '../core/value.js';

const NAME = 'json.marshal_with_options';
const HTML_UNSAFE = new Set(['<', '>', '&', '\u2028', '\u2029']);

function quote(s) {
  let out = '';
  for (const ch of JSON.stringify(s)) {
    out += HTML_UNSAFE.has(ch) ? `\\u${ch.codePointAt(0).toString(16).padStart(4, '0')}` : ch;
  }
  return out;
}

// encode(v, layout, depth): layout null is the compact text; else {prefix, indent} and every line after the first
// starts with prefix and indent repeated for its depth, members one to a line, empty composites staying `[]`/`{}`.
function encode(v, layout, depth) {
  if (isString(v)) return quote(v);
  if (isArray(v) || isSet(v)) {
    const items = isSet(v) ? v.values() : v;
    if (!layout || items.length === 0) return `[${items.map((x) => encode(x, null, 0)).join(',')}]`;
    const pad = layout.prefix + layout.indent.repeat(depth + 1);
    const body = items.map((x) => pad + encode(x, layout, depth + 1)).join(',\n');
    return `[\n${body}\n${layout.prefix + layout.indent.repeat(depth)}]`;
  }
  if (isObject(v)) {
    const named = v.entries().map(([k, x]) => [isString(k) ? k : encode(k, null, 0), x]);
    named.sort((a, b) => compareStrings(a[0], b[0]));
    if (!layout || named.length === 0) {
      return `{${named.map(([k, x]) => `${quote(k)}:${encode(x, null, 0)}`).join(',')}}`;
    }
    const pad = layout.prefix + layout.indent.repeat(depth + 1);
    const body = named.map(([k, x]) => `${pad}${quote(k)}: ${encode(x, layout, depth + 1)}`).join(',\n');
    return `{\n${body}\n${layout.prefix + layout.indent.repeat(depth)}}`;
  }
  if (v === null || isBoolean(v)) return String(v);
  return v.text;
}

defineBuiltin(NAME, {
  fn: ([x, options]) => {
    operandOf(NAME, 2, options, 'object');
    let pretty;
    let prefix = '';
    let indent = '\t';
    for (const [key, value] of options.entries()) {
      if (key === 'pretty') {
        if (!isBoolean(value)) throw operandError(NAME, 2, '"pretty" must be boolean');
        pretty = value;
      } else if (key === 'prefix' || key === 'indent') {
        if (!isString(value)) throw operandError(NAME, 2, `"${key}" must be string`);
        if (key === 'prefix') prefix = value;
        else indent = value;
      } else {
        const shown = isString(key) ? key : encode(key, null, 0);
        throw operandError(NAME, 2, `object contained unknown key ${JSON.stringify(shown)}`);
      }
    }
    if (pretty === undefined) pretty = options.has('prefix') || options.has('indent');
    return pretty ? prefix + encode(x, { prefix, indent }, 0) : encode(x, null, 0);
  },
});
