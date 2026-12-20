// L066-json-marshal-options: json.marshal_with_options (DESIGN.md "Leaves"). Expected outcomes are OPA v1.23.0's.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rego } from '../src/index.js';

const marshal = (term, options) =>
  JSON.parse(rego({ query: `json.marshal_with_options(${term}, ${options})` }))[0].expressions[0].value;

test('compact by default and when pretty is false, whatever else is given', () => {
  assert.equal(marshal('[1.50, {"b": 2, "a": 1}]', '{}'), '[1.50,{"a":1,"b":2}]');
  assert.equal(marshal('[1, 2]', '{"pretty": false, "prefix": "NO!", "indent": "BAD!"}'), '[1,2]');
});

test('pretty defaults to a tab indent; prefix or indent alone turn it on', () => {
  assert.equal(marshal('[1, [2]]', '{"pretty": true}'), '[\n\t1,\n\t[\n\t\t2\n\t]\n]');
  assert.equal(marshal('{"foo": "bar", "bar": "baz"}', '{"prefix": "JSON => "}'),
    'JSON => {\nJSON => \t"bar": "baz",\nJSON => \t"foo": "bar"\nJSON => }');
  assert.equal(marshal('[1, 2]', '{"indent": "  "}'), '[\n  1,\n  2\n]');
  assert.equal(marshal('[]', '{"indent": "    ", "prefix": "---"}'), '---[]');
  assert.equal(marshal('[[[]]]', '{"indent": "    "}'), '[\n    [\n        []\n    ]\n]');
});

test('an unknown option key is an eval_type_error', () => {
  assert.throws(
    () => rego({ query: 'json.marshal_with_options([], {"include_winning_lottery_numbers": true})', strict: true }),
    (err) => err.code === 'eval_type_error' && err.message.includes('object contained unknown key "include_winning_lottery_numbers"'),
  );
});
