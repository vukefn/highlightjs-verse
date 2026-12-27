/**
 * Verse language definition for highlight.js
 *
 * Based on Epic Games' TextMate grammar (verse.json) and verse-dark.tmTheme.json
 * from the VS Code Verse extension (epicgames.verse).
 *
 * Scope -> color mapping (verse-dark):
 *   keyword.control      (#569cd6 blue)       -> hljs keyword
 *   keyword.declaration  (#8499b7 slate blue) -> hljs built_in / type
 *   keyword.operator     (#77AFAF teal)       -> hljs operator
 *   entity.name.function (#e5c2ff purple)     -> hljs title.function
 *   variable             (#b9d6ff light blue) -> no scope, the theme's base text color
 *   punctuation.definition.tag (#8499b7 slate) -> hljs punctuation
 *   constant.language    (#569cd6 blue)       -> hljs link (paths)
 *   constant.numeric     (#c2ddb4 light green) -> hljs number
 *   comment              (#77B06B green)       -> hljs comment
 *   string               (#C09077 tan)         -> hljs string
 *   constant.character.escape (#B89047 gold)   -> hljs char.escape
 *
 * Some words get a scope here that Epic's grammar does not give them. The
 * comments on those rules say so.
 *
 * @see https://dev.epicgames.com/documentation/en-us/uefn/verse-language-reference
 */
function hljsDefineVerse(hljs) {
    // --- Keywords --------------------------------------------------------
    // Grouped by TextMate scope for correct color mapping:
    //   keyword  -> keyword.control.verse  (#569cd6 blue)
    //   built_in -> keyword.declaration.verse (#8499b7 slate blue)
    //   type     -> keyword.declaration.verse (#8499b7 slate blue)
    //   literal  -> the color of constant.language (#569cd6 blue); Epic's
    //               grammar scopes true and false as plain identifiers
    //
    // Epic's grammar scopes the literal words in KEYWORDS below and nothing
    // in BLOCK_MACROS or BUILTIN_TYPES. Those are added for readability the
    // way the specifiers are. Most are reserved by the compiler
    // (ReservedSymbols.inl); the others are words that the Book of Verse or
    // Epic's digests use as language words, unreleased await and upon
    // included. A word that neither uses, such as dictate, stays out.
    //
    // No word here is Verse alone, so none counts for auto-detection: other
    // languages use them as keywords, builtins or everyday names. Only the
    // rules with a relevance above 0 make highlightAuto choose Verse.
    var BLOCK_MACROS = 'if for loop block case defer spawn race sync rush branch let batch first assert profile await upon external';
    var BUILTIN_TYPES = 'int float string void char char32 logic any comparable tuple rational array map weak_map option generator ' +
        'type subtype castable_subtype concrete_subtype castable_concrete_subtype';
    var WORDS = {
        keyword: 'return yield break continue',
        built_in: 'with do until catch then else of at over when where while next ' + BLOCK_MACROS,
        type: 'var set ref alias live in is ' + BUILTIN_TYPES,
        literal: 'true false'
    };
    var KEYWORDS = {};
    Object.keys(WORDS).forEach(function (bucket) {
        KEYWORDS[bucket] = WORDS[bucket].replace(/\w+/g, '$&|0');
    });

    var LOGICAL_WORDS = 'and|or|not';

    // Keeps the identifier rules below off every keyword. Rules with a match
    // are scanned before keywords are applied, so without this `if (X)` is a
    // function name. The leading \b is load-bearing: when the lookahead
    // rejects `if` at its first letter, the engine retries one character on
    // and `f (` would match.
    var NOT_KEYWORD = '\\b(?!(?:' +
        Object.keys(WORDS)
            .map(function (bucket) { return WORDS[bucket]; })
            .join(' ')
            .split(' ')
            .join('|') +
        '|' + LOGICAL_WORDS + ')\\b)';
    var IDENT = "[A-Za-z_]\\w*(?:'[^']*')?";

    // --- Block comment: <# ... #> (nestable) -----------------------------
    // Both guards keep <#> out, as in Epic's grammar. It is a different
    // token: on begin, this rule is reachable from comment bodies where a
    // marker is not; on end, the #> half of a <#> must not close the block.
    var BLOCK_COMMENT = {
        scope: 'comment',
        begin: /<#(?!>)/,
        end: /(?<!<)#>/,
        contains: ['self'],
        relevance: 1
    };

    // Leading-space count from an offset. A raw count agrees with the
    // compiler on every file it accepts, because it rejects mixed
    // tab/space indentation outright.
    function indentOf(text, from) {
        var i = from;
        while (text[i] === ' ' || text[i] === '\t') i++;
        return i - from;
    }

    // --- Indented comment marker: <#> ------------------------------------
    // Comments the rest of its line and every following line indented past
    // the marker's line, blank lines included. The end must consume the
    // newline: an ignored zero-width end never advances the cursor and
    // highlight.js spins until its iteration guard throws.
    var INDENTED_COMMENT = {
        scope: 'comment',
        begin: /<#>/,
        end: /\r?\n/,
        excludeEnd: true,
        contains: [BLOCK_COMMENT],
        relevance: 5,
        'on:begin': function (match, response) {
            var lineStart = match.input.lastIndexOf('\n', match.index - 1) + 1;
            response.data.indent = indentOf(match.input, lineStart);
        },
        'on:end': function (match, response) {
            var text = match.input;
            var i = match.index + match[0].length;
            // Skip blank lines to the next line with content. Only
            // whitespace left means the end stands here; trailing blank
            // lines render the same either side of the span.
            for (;;) {
                var lineEnd = text.indexOf('\n', i);
                if (lineEnd === -1) lineEnd = text.length;
                if (text.slice(i, lineEnd).trim() !== '') break;
                if (lineEnd === text.length) return;
                i = lineEnd + 1;
            }
            if (indentOf(text, i) > response.data.indent) response.ignoreMatch();
        }
    };

    // --- Line comment: # to EOL (not part of <# or #>) ------------------
    // Official grammar: (?<!<)#(?!>) with nested BlockCmt support
    var LINE_COMMENT = {
        scope: 'comment',
        begin: '(?<!<)#(?!>)',
        end: '$',
        contains: [BLOCK_COMMENT],
        relevance: 0
    };

    // --- Escape sequences inside strings/chars ---------------------------
    // Official: \\(\<(?!#)|[rnt'\\"\\{}#<>&~]|$)
    var ESCAPE = {
        scope: 'char.escape',
        match: '\\\\[rnt\'"\\\\{}#<>&~]',
        relevance: 0
    };

    // --- String interpolation: {expr} inside strings ---------------------
    // Official scope: constant.character.escape for { and }
    // The variants are filled below: their rules contain STRING, which
    // contains this.
    var INTERPOLATION = {
        scope: 'subst',
        end: '\\}',
        keywords: KEYWORDS,
        variants: [],
        relevance: 0
    };

    // Words in the strings of other languages must not score as Verse.
    function withoutRelevance(rule) {
        var quiet = Object.assign({}, rule, { relevance: 0 });
        // A variant's own relevance wins over the rule's.
        if (rule.variants) quiet.variants = rule.variants.map(withoutRelevance);
        return quiet;
    }

    // --- Double-quoted string: "..." -------------------------------------
    var STRING = {
        scope: 'string',
        begin: '"',
        end: '"|$',
        contains: [ESCAPE, INTERPOLATION, withoutRelevance(BLOCK_COMMENT)],
        relevance: 0
    };

    // --- Character literals: 'x', '\n', 0o/0u hex -----------------------
    // Official: CharLit0 ('x'), CharLit1 ('\n'), Char8 (0o_), Char32 (0u_)
    // A character outside the Basic Multilingual Plane, such as an emoji, is
    // two UTF-16 units, and the patterns here match units.
    var CHAR_LITERAL = {
        scope: 'string',
        variants: [
            { match: "'\\\\[rnt'\"\\\\{}#<>&~]'" },
            { match: "'(?:[^'\\\\]|[\\uD800-\\uDBFF][\\uDC00-\\uDFFF])'" },
            { match: '\\b0[ou][0-9A-Fa-f]+\\b' }
        ],
        relevance: 0
    };

    // --- Numbers: 0x hex, decimal, float, optional suffix ----------------
    // Official: 0x hex, then (?!0o|0u)[0-9]+ with optional .frac, exp, unit.
    // The bit-depth suffix (12.34f64) is the only unit matched here.
    var NUMBER = {
        scope: 'number',
        variants: [
            { match: '\\b0x[0-9A-Fa-f]+\\b' },
            { match: '\\b[0-9]+(?:\\.[0-9]+)?(?:e[+-]?[0-9]+)?(?:f(?:16|32|64))?\\b' }
        ],
        relevance: 0
    };

    // --- Paths: /Package/Module/Type -------------------------------------
    // Official scope: constant.language.path.verse -> blue via constant.language
    // A division without spaces (A/B) reads as a path too: a relative path,
    // as in using { A/B }, looks the same.
    var PATH = {
        scope: 'link',
        match: '/[A-Za-z_][A-Za-z0-9_.@/-]*',
        relevance: 0
    };

    // `type =` on one line, for the text after a colon. With a bare name
    // before it, the shape is Verse only at the start of a line: other
    // languages open with let, val or def.
    var LINE_START = '(?<=^[ \\t]*)';
    var TYPE_AND_VALUE = '(?:\\[[^\\]\\n]*\\]\\??)*[A-Za-z_][\\w.]*(?:\\([^()\\n]*\\))?[ \\t]*=(?![=>])';

    // `:= class` and the like. A bare word after := is also Go or a Makefile,
    // and so is `struct{` without a field.
    var TYPE_DEFINITION = '[ \\t]*:=\\s*(?:(?:class|enum|module)[ \\t]*[<(:{]|' +
        '(?:struct|interface)[ \\t]*(?:[<(:]|\\{\\s*\\w+[ \\t]*:))';

    // --- Function / method call: name( or name<spec> ---------------------
    // Epic's grammar scopes a called name as variable.verse, like any other
    // identifier. The definition color here improves readability.
    // Matches identifiers before ( or <word, so not before <# or in X<10
    var FUNCTION_CALL = {
        scope: 'title.function',
        variants: [
            { match: '(?<=^[ \\t]*(?:\\([^()\\n]*\\)\\.)?)' + NOT_KEYWORD + IDENT + '(?=[ \\t]*\\((?:[^()\\n]|\\([^()\\n]*\\))*\\)(?:[ \\t]*:[ \\t]*\\??' + TYPE_AND_VALUE + '|' + TYPE_DEFINITION + '))', relevance: 5 },
            { match: NOT_KEYWORD + IDENT + '(?=\\s*(?:\\(|<[A-Za-z_]))', relevance: 0 }
        ]
    };

    // --- Definition: name : type or name := -----------------------------
    // Approximates DefineIdent1/DefineIdent2 from official grammar.
    // Official scope: entity.name.function.verse (#e5c2ff purple)
    // The type must start on the same line: a name and a colon at the end of
    // a line is a macro with an indented block, not a definition.
    var DEFINITION = {
        scope: 'title.function',
        variants: [
            { match: LINE_START + NOT_KEYWORD + IDENT + '(?=[ \\t]*:[ \\t]*' + TYPE_AND_VALUE + ')', relevance: 1 },
            { match: NOT_KEYWORD + IDENT + '(?=' + TYPE_DEFINITION + ')', relevance: 5 },
            { match: NOT_KEYWORD + IDENT + '(?=[ \\t]*(?::[ \\t]*\\?*[A-Za-z_({/\\[]|:=))', relevance: 0 }
        ]
    };

    // --- Class/struct/interface/enum specifiers ---------------------------
    // Epic's grammar has no list of these words. It scopes a whole <...>
    // specifier, brackets included, as punctuation.definition.tag (#8499b7
    // slate blue), and a word outside brackets, such as class, as an
    // identifier. Highlighting them as keywords improves readability.
    // Grouped by kind:
    //   Declaration kinds: class struct interface enum module trait
    //   Class modifiers:   unique abstract concrete final final_super final_super_base
    //                      castable persistable persistent uht_comparable
    //                      module_scoped_var_weak_map_key
    //   Enum modifiers:    open closed
    //   Access modifiers:  internal public private protected scoped epic_internal
    //   Inheritance:       override
    //   Effect specifiers: transacts varies computes converges decides no_rollback
    //                      suspends reads writes allocates predicts
    //   Function attrs:    localizes constructor
    //   Interop:           native native_callable
    //   Field accessors:   getter setter remover
    // closed and the accessors are not reserved, so they count only in the
    // forms <closed> and <getter(...)>.
    // For auto-detection, a specifier counts only right after a name or a
    // parenthesis, and not before a word or a closing tag: `<a><module>` and
    // `a<open>b</open>` are XML, `vector<open> m` is C++. Only `var<private>`
    // has a name after it. A declaration kind is never a specifier, and
    // `make_unique<module>()` is C++.
    var DECLARATION_KINDS = 'class|struct|interface|enum|module|trait';
    var SPECIFIERS = 'unique|abstract|concrete|final_super_base|' +
        'final_super|final|castable|persistable|persistent|uht_comparable|' +
        'module_scoped_var_weak_map_key|open|internal|public|private|protected|scoped|epic_internal|' +
        'override|transacts|varies|computes|converges|decides|no_rollback|suspends|reads|writes|' +
        'allocates|predicts|localizes|constructor|native_callable|native';
    var TYPE_SPECIFIER = {
        scope: 'keyword',
        variants: [
            { match: '(?<=(?:\\)|(?<![<>/\\w])\\w+(?:\'[^\'\\n]*\')?)<)(?:(?<=\\bvar<)|(?!\\w+>[ \\t]*(?:\\w|</)))(?:(?:' + SPECIFIERS + ')(?=>|\\s*\\{[^{}]{0,500}\\}>)|closed(?=>)|(?:getter|setter|remover)(?=\\([^()\\n]*\\)>))', relevance: 10 },
            { match: '\\b(?:' + DECLARATION_KINDS + '|' + SPECIFIERS + ')\\b|(?<=<)(?:closed(?=>)|(?:getter|setter|remover)(?=\\())', relevance: 0 }
        ]
    };

    // --- Using statement -------------------------------------------------
    var USING = {
        scope: 'keyword',
        variants: [
            { match: /\busing(?=\s*(?:[{:.]\s*\/[A-Za-z_]|\{\s*[A-Za-z_][\w.]*\s*\}))/, relevance: 10 },
            { match: /\busing\b/, relevance: 0 }
        ]
    };

    // --- Operators -------------------------------------------------------
    // Official scopes: keyword.operator.verse, keyword.operator.arithmetic,
    // keyword.operator.comparison -> all #77AFAF teal
    var OPERATOR = {
        scope: 'operator',
        match: '<>|<=|>=|=>|->|\\.\\.|[+\\-*/]=|[+\\-*/=<>|]',
        relevance: 0
    };

    // --- Logical operator keywords ---------------------------------------
    // Official scope: keyword.operator.logical.verse (#77AFAF teal)
    var LOGICAL_OPERATOR = {
        match: '\\b(?:' + LOGICAL_WORDS + ')\\b',
        scope: 'operator',
        relevance: 0
    };

    // --- Definition punctuation ------------------------------------------
    // Official scope: punctuation.definition.tag (#8499b7 slate blue)
    // := is definition assignment, @ is decorator/attribute, & is reference
    var PUNCTUATION = {
        scope: 'punctuation',
        match: ':=|[@&:;,]',
        relevance: 0
    };

    // Shared by the root and string interpolation, which holds real code.
    // The order is load-bearing: at one position, the first rule wins.
    var CODE = [
        INDENTED_COMMENT,
        BLOCK_COMMENT,
        LINE_COMMENT,
        STRING,
        CHAR_LITERAL,
        NUMBER,
        PATH,
        USING,
        TYPE_SPECIFIER,
        FUNCTION_CALL,
        DEFINITION,
        LOGICAL_OPERATOR,
        PUNCTUATION,
        OPERATOR
    ];

    // ESCAPE comes first, so that \" in the braces does not open a string.
    var INTERPOLATED_CODE = [ESCAPE].concat(CODE.map(withoutRelevance));

    var NESTED_BRACES = {
        begin: '\\{',
        end: '\\}',
        keywords: KEYWORDS,
        contains: ['self'].concat(INTERPOLATED_CODE),
        relevance: 0
    };

    // Text up to the closing brace on the same line, with two levels of
    // braces inside it.
    var BALANCED = '[^{}\\n]*';
    for (var level = 0; level < 2; level++) {
        BALANCED = '(?:[^{}\\n]|\\{' + BALANCED + '\\})*';
    }

    // Braces are paired only when the interpolation closes on its line.
    // Without that check, a stray { in a string would pair every later brace
    // and colour the rest of the file; the second variant ends at the next }.
    INTERPOLATION.variants = [
        { begin: '\\{(?=' + BALANCED + '\\})', contains: [NESTED_BRACES].concat(INTERPOLATED_CODE) },
        { begin: '\\{', contains: INTERPOLATED_CODE }
    ];

    // Base text color set to #b9d6ff (variable/identifier) in CSS,
    // so unmatched identifiers naturally appear light blue.
    // Keywords override via the keywords property on root.
    return {
        name: 'Verse',
        aliases: ['verse'],
        case_insensitive: false,
        keywords: KEYWORDS,
        contains: CODE
    };
}

module.exports = hljsDefineVerse;
