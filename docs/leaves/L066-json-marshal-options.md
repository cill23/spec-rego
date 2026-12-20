# L066-json-marshal-options: json.marshal_with_options

`json.marshal_with_options(x, options)` is `json.marshal(x)` (L065: numbers keep their text, sets are arrays in set
order, object keys are strings sorted by code point, strings escape as Go's HTML-safe encoder does), laid out pretty
when the options ask for it. `options` may hold `pretty` (boolean), `prefix` and `indent` (strings, defaults `""` and
a tab): giving `prefix` or `indent` without `pretty` turns pretty on, `pretty: false` keeps the compact text whatever
else is given, and an empty options object is compact. Pretty is Go's MarshalIndent layout: the prefix before every
line, the indent repeated per depth, one member to a line with `": "` after an object key, and empty arrays and
objects staying `[]` and `{}`. An unknown option key is an `eval_type_error` naming the key.

Tests: `test/L066-json-marshal-options.js` (expected outcomes are OPA v1.23.0's).
