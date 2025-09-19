/**
 * @file the tree-sitter binding for valyala/quicktemplate
 * @author Nace Sc <scbizu@gmail.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

module.exports = grammar({
  name: "qtpl",

  extras: ($) => [/\s/, $.comment],

  rules: {
    source_file: ($) => repeat($._node),

    _node: ($) =>
      choice($.template_function, $.go_code, $.output_statement, $.html),

    template_function: ($) =>
      seq(
        "{% func",
        field("name", $.identifier),
        "(",
        field("params", optional($._param_list)),
        ")",
        "%}",
        repeat($._node),
        "{% endfunc %}"
      ),

    _param_list: ($) => seq($.parameter, repeat(seq(",", $.parameter))),

    parameter: ($) =>
      seq(field("name", $.identifier), field("type", $.identifier)),

    go_code: ($) => seq("{%", repeat(choice(/[^%]/, /%[^}]/)), "%}"),

    output_statement: ($) =>
      seq("{%=", field("value", choice($.identifier, $.string_literal)), "%}"),

    comment: ($) => seq("{%", "comment", repeat(choice(/[^%]/, /%[^}]/)), "%}"),

    identifier: ($) => /[a-zA-Z_][a-zA-Z0-9_]*/,

    string_literal: ($) => seq('"', repeat(choice(/[^\"]/, /\\\"/)), '"'),

    html: ($) => /[^<{]+/,
  },
});
