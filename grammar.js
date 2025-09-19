/**
 * @file the tree-sitter binding for valyala/quicktemplate
 * @author Nace Sc <scbizu@gmail.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

module.exports = grammar({
  name: "qtpl",

  extras: ($) => [/\s/],

  rules: {
    source_file: ($) => repeat($._node),

    _node: ($) =>
      choice(
        $.html,
        $.comment_block,
        $.func_statement,
        $.for_statement,
        $.if_statement,
        $.switch_statement,
        $.plain_statement,
        $.stripspace_statement,
        $.output_statement,
        $.go_code,
        $.go_import
      ),

    func_statement: ($) =>
      seq(
        /\{%-?\s*func/,
        field("signature", $.go_fragment),
        /-?%\}/,
        repeat($._node),
        /\{%-?\s*endfunc\s*-?%\}/
      ),

    for_statement: ($) =>
      seq(
        /\{%-?\s*for/,
        field("condition", $.go_fragment),
        /-?%\}/,
        repeat($._node),
        /\{%-?\s*endfor\s*-?%\}/
      ),

    if_statement: ($) =>
      seq(
        /\{%-?\s*if/,
        field("condition", $.go_fragment),
        /-?%\}/,
        repeat($._node),
        repeat($.elseif_statement),
        optional($.else_statement),
        /\{%-?\s*endif\s*-?%\}/
      ),

    elseif_statement: ($) =>
      seq(
        /\{%-?\s*elseif/,
        field("condition", $.go_fragment),
        /-?%\}/,
        repeat($._node)
      ),

    else_statement: ($) => seq(/\{%-?\s*else\s*-?%\}/, repeat($._node)),

    switch_statement: ($) =>
      prec.left(
        1,
        seq(
          /\{%-?\s*switch/,
          field("expression", $.go_fragment),
          /-?%\}/,
          repeat($.case_statement),
          /\{%-?\s*endswitch\s*-?%\}/
        )
      ),

    case_statement: ($) =>
      prec.right(
        0,
        seq(/\{%-?\s*(case|default)/, $.go_fragment, /-?%\}/, repeat($._node))
      ),

    plain_statement: ($) =>
      seq(/\{%-?\s*plain\s*-?%\}/, repeat($._node), /\{%-?\s*endplain\s*-?%\}/),

    stripspace_statement: ($) =>
      seq(
        /\{%-?\s*(stripspace|collapsespace)\s*-?%\}/,
        repeat($._node),
        /\{%-?\s*end(stripspace|collapsespace)\s*-?%\}/
      ),

    output_statement: ($) =>
      seq(
        /\{%-?(s|(du?l?)|(f(\.[0-9]+)?)|z|((q|j|u)z?)|v|-)?=?/,
        $.go_fragment,
        /-?%\}/
      ),

    go_code: ($) => seq(/\{%-?\s*code/, field("body", $.go_fragment), /-?%\}/),
    go_import: ($) =>
      seq(/\{%-?\s*import/, field("body", $.go_fragment), /-?%\}/),

    go_fragment: () => prec.right(repeat1(choice(/[^%]/, /%[^}]/))),

    comment_block: ($) =>
      seq("{% comment %}", /(?:.|\s)*?/, "{% endcomment %}"),

    html: () => /([^{]|\{[^%])+/,
  },
});
