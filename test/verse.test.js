const hljs = require('highlight.js/lib/core');
const verse = require('../src/languages/verse.js');

hljs.registerLanguage('verse', verse);

function highlight(code) {
    return hljs.highlight(code, { language: 'verse' }).value;
}

function expectToken(code, className, text) {
    const html = highlight(code);
    const escaped = text.replace(/[&<>"]/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
    })[c]);
    expect(html).toContain(`<span class="hljs-${className}">${escaped}</span>`);
}

describe('highlightjs-verse', () => {
    describe('grammar registration', () => {
        test('registers with name "Verse"', () => {
            const lang = verse({});
            expect(lang.name).toBe('Verse');
        });

        test('registers alias "verse"', () => {
            const lang = verse({});
            expect(lang.aliases).toContain('verse');
        });

        test('is case-sensitive', () => {
            const lang = verse({});
            expect(lang.case_insensitive).toBe(false);
        });
    });

    describe('comments', () => {
        test('nested block comment ends at the outer #>', () => {
            const html = highlight('<# a <# b #> c #> Code()');
            expect(html).toContain('&lt;# b #&gt;</span> c #&gt;</span>');
            expect(html).toContain('<span class="hljs-title function_">Code</span>');
        });

        test('<# inside a line comment opens a block that runs to #> on a later line', () => {
            const html = highlight('# note <# x\ny\n#>\nCode()');
            expect(html).toContain('x\ny\n#&gt;</span>');
            expect(html).toContain('<span class="hljs-title function_">Code</span>');
        });
    });

    // <#> comments the rest of its line and every line indented past it.
    // Each case asserts both halves: what is comment, and what is code again.
    describe('indented comment marker <#>', () => {
        test('does not swallow the next unindented line', () => {
            const html = highlight('<#> Indented comment\nMyFunction():void =\n    Print("this is code")\n');
            expect(html).toContain('<span class="hljs-comment">&lt;#&gt; Indented comment</span>');
            expect(html).toContain('<span class="hljs-title function_">MyFunction</span>');
            expect(html).toContain('<span class="hljs-string">&quot;this is code&quot;</span>');
        });

        test('comments the indented body and stops at the first dedent', () => {
            const html = highlight('<#> marker\n    body one\n    body two\nCode()\n');
            expect(html).toContain('<span class="hljs-comment">&lt;#&gt; marker\n    body one\n    body two</span>');
            expect(html).toContain('<span class="hljs-title function_">Code</span>');
        });

        test('a blank line inside the body does not end it', () => {
            const html = highlight('<#> marker\n    body\n\n    more body\nCode()\n');
            expect(html).toContain('<span class="hljs-comment">&lt;#&gt; marker\n    body\n\n    more body</span>');
            expect(html).toContain('<span class="hljs-title function_">Code</span>');
        });

        test('measures the body against the indent of the marker line', () => {
            const html = highlight('    <#> marker\n        body\n    Sibling()\n');
            expect(html).toContain('<span class="hljs-comment">&lt;#&gt; marker\n        body</span>');
            expect(html).toContain('<span class="hljs-title function_">Sibling</span>');
        });

        test('a marker mid-line comments only from the marker on', () => {
            const html = highlight('using { /A } <#> why\n    because\nCode()\n');
            expect(html).toContain('<span class="hljs-keyword">using</span>');
            expect(html).toContain('<span class="hljs-comment">&lt;#&gt; why\n    because</span>');
            expect(html).toContain('<span class="hljs-title function_">Code</span>');
        });

        test('is plain text inside a line comment', () => {
            const html = highlight('# note <#> here\nCode()\n');
            expect(html).toContain('<span class="hljs-comment"># note &lt;#&gt; here</span>');
            expect(html).toContain('<span class="hljs-title function_">Code</span>');
        });

        test('is plain text inside a block comment', () => {
            const html = highlight('<# a <#> b #> Code()\n');
            expect(html).toContain('<span class="hljs-comment">&lt;# a &lt;#&gt; b #&gt;</span>');
            expect(html).toContain('<span class="hljs-title function_">Code</span>');
        });

        test('does not end a block comment that comments out a marker and its body', () => {
            const html = highlight('<#\n<#> old note\n    more\nOld():void = 1\n#>\nLive():void = 2\n');
            expect(html).toContain('<span class="hljs-comment">&lt;#\n&lt;#&gt; old note\n    more\nOld():void = 1\n#&gt;</span>');
            expect(html).toContain('<span class="hljs-title function_">Live</span>');
        });

        test('a <# opened in the body runs past a dedent to its #>', () => {
            const html = highlight('<#> marker\n    <# block\nCode()\n#>\nAfter()\n');
            expect(html).toContain('<span class="hljs-comment">&lt;# block\nCode()\n#&gt;</span></span>');
            expect(html).toContain('<span class="hljs-title function_">After</span>');
        });

        test('handles CRLF line endings', () => {
            const html = highlight('<#> marker\r\n    body\r\nCode()\r\n');
            expect(html).toContain('<span class="hljs-comment">&lt;#&gt; marker\r\n    body</span>');
            expect(html).toContain('<span class="hljs-title function_">Code</span>');
        });
    });

    describe('strings', () => {
        // Text outside the braces is checked too: a rule that leaks out of an
        // interpolation recolours the rest of the string.
        test.each([
            'Foo(X) and Y',
            'if (X > 1) then "yes" else "no"',
            'ToString(Items.Length)',
            'array{1, 2}',
            'super{}.Describe()',
            'option{class{}}',
            '<# comment #>Name',
            '(/Verse.org/Verse:)ToString(X)'
        ])('code in an interpolation is scoped as outside a string: %s', (code) => {
            expect(highlight(`"a{${code}}b"`)).toBe(
                `<span class="hljs-string">&quot;a<span class="hljs-subst">{${highlight(code)}}</span>b&quot;</span>`
            );
        });

        test('block comment inside a string', () => {
            expect(highlight('"abc<#comment#>def"')).toBe(
                '<span class="hljs-string">&quot;abc<span class="hljs-comment">&lt;#comment#&gt;</span>def&quot;</span>'
            );
        });

        test('<#> inside a string stays string text', () => {
            expectToken('"a <#> b"', 'string', '"a <#> b"');
        });

        test('an escaped quote in an interpolation does not open a string', () => {
            expect(highlight('"{Foo(\\"x\\")}"\nBar()')).toMatch(/&quot;<\/span>\n<span class="hljs-title function_">Bar<\/span>\(\)$/);
        });

        test('a stray { in a string ends at the next }', () => {
            const html = highlight('Msg := "a { b"\nFoo() := {1}\nBar := "z"');
            expect(html).toContain('</span></span>\n<span class="hljs-title function_">Bar</span>');
        });

        test.each(['"{open} {class} {using}"', '"<# a #>"'])('string text adds no Verse relevance: %s', (code) => {
            expect(hljs.highlight(code, { language: 'verse' }).relevance).toBe(0);
        });

        test('escaped braces do not open an interpolation', () => {
            const html = highlight('"Braces \\{ and \\} around {Name}"');
            expect(html.match(/hljs-subst/g)).toHaveLength(1);
            expect(html).toContain('<span class="hljs-subst">{Name}</span>');
        });
    });

    describe('character literals', () => {
        test.each(["'a'", "'é'", "'\\n'", "'😀'"])('%s', (literal) => {
            expect(highlight(literal)).toBe(`<span class="hljs-string">${literal.replace(/'/g, '&#x27;')}</span>`);
        });

        test('two characters in quotes are not a literal', () => {
            expect(highlight("'😀😀'")).not.toContain('hljs-');
        });
    });

    // Words the compiler reserves. Epic's grammar scopes none of them; this
    // package does, for readability, the way it already does for specifiers.
    describe('reserved words and built-in types', () => {
        test('if before a parenthesis is a keyword, not a function name', () => {
            const html = highlight('if (X > 1):');
            expect(html).toContain('<span class="hljs-built_in">if</span>');
            expect(html).not.toContain('function_">if<');
        });

        test('for before a parenthesis is a keyword; the loop variable is still a definition', () => {
            const html = highlight('for (Y := 0..3):');
            expect(html).toContain('<span class="hljs-built_in">for</span>');
            expect(html).toContain('<span class="hljs-title function_">Y</span>');
        });

        test('tuple before a parenthesis is a type, not a function name', () => {
            const html = highlight('T:tuple(int, int) = (1, 2)');
            expect(html).toContain('<span class="hljs-title function_">T</span>');
            expect(html).toContain('<span class="hljs-type">tuple</span>(<span class="hljs-type">int</span>');
            expect(html).not.toContain('function_">tuple<');
        });

        test('case before a parenthesis is a keyword', () => {
            const html = highlight('case(X):');
            expect(html).toContain('<span class="hljs-built_in">case</span>');
        });

        test('concurrency block', () => {
            const html = highlight('race:\n    sync:\n        branch:\n            spawn{Go()}');
            for (const word of ['race', 'sync', 'branch', 'spawn']) {
                expect(html).toContain(`<span class="hljs-built_in">${word}</span>`);
            }
            expect(html).toContain('<span class="hljs-title function_">Go</span>');
        });

        test('a rejected keyword does not match again from its second character', () => {
            const html = highlight('if (X)');
            expect(html).not.toContain('function_">f<');
            expect(html).toContain('<span class="hljs-built_in">if</span> (X)');
        });

        test.each(['format(2)', 'intern := 3', 'letter()', 'forest : int = 4'])('an identifier that starts with a keyword is still an identifier: %s', (code) => {
            const name = code.match(/^\w+/)[0];
            expect(highlight(code)).toContain(`<span class="hljs-title function_">${name}</span>`);
        });

        test('every identifier guard covers every keyword bucket and logical operator, and carries no relevance suffix', () => {
            const lang = verse({});
            const keywords = Object.keys(lang.keywords)
                .flatMap(bucket => lang.keywords[bucket].split(' '))
                .map(entry => entry.split('|')[0]);
            const guards = lang.contains
                .filter(rule => rule.scope === 'title.function')
                .flatMap(rule => rule.variants)
                .map(variant => variant.match.match(/\(\?!\(\?:([^)]*)\)/)[1].split('|'));
            expect(guards.length).toBeGreaterThan(0);
            guards.forEach((guarded) => {
                expect(new Set(guarded)).toEqual(new Set([...keywords, 'and', 'or', 'not']));
            });
        });

        test('a word that neither the Book nor a digest uses stays plain', () => {
            expect(highlight('dictate')).toBe('dictate');
        });

        test('generator is a type and not a function name', () => {
            expect(highlight('t3(u:type) := generator(t3(u))')).toContain('<span class="hljs-type">generator</span>');
        });
    });

    describe('words and signs that no markup sample uses', () => {
        test.each([
            ['keyword', 'yield continue trait uht_comparable varies converges no_rollback writes native_callable'],
            ['built_in', 'with until catch of at over while next assert'],
            ['type', 'ref alias in is'],
            ['operator', '|'],
            ['punctuation', '&']
        ])('%s: %s', (scope, words) => {
            for (const word of words.split(' ')) expectToken(word, scope, word);
        });
    });

    describe('type specifiers', () => {
        test('digest class header highlights every specifier', () => {
            const html = highlight('component<native><public> := class<abstract><unique><castable><final_super_base>:');
            for (const word of ['native', 'public', 'class', 'abstract', 'unique', 'castable', 'final_super_base']) {
                expect(html).toContain(`<span class="hljs-keyword">${word}</span>`);
            }
        });
    });

    describe('closed', () => {
        test('is a plain identifier elsewhere', () => {
            expect(highlight('set closed = Door')).toContain('</span> closed <span');
            expectToken('closed:logic = false', 'title function_', 'closed');
        });
    });

    describe('field accessors', () => {
        test.each(['getter', 'setter', 'remover'])('%s is a specifier only as <%s(...)>', (word) => {
            expectToken(`var Level<${word}(Accessor)>:int = external{}`, 'keyword', word);
            expectToken(`${word}(X)`, 'title function_', word);
            expect(highlight(`set ${word} = Door`)).toContain(`</span> ${word} <span`);
        });
    });

    describe('operators', () => {
        test.each([
            ['if (not (X = 3)):', 'not'],
            ['if (A? and (B? or C?)):', 'and'],
            ['if (A? or (B? and C?)):', 'or'],
            ['if (not(X = 3)):', 'not']
        ])('logical operator before a parenthesis: %s', (code, word) => {
            expectToken(code, 'operator', word);
            expect(highlight(code)).not.toContain(`function_">${word}<`);
        });

        test('an identifier that starts with a logical operator is still an identifier', () => {
            expectToken('notify(Player)', 'title function_', 'notify');
            expectToken('order := 3', 'title function_', 'order');
        });

        test('comparison with a number is not a function name', () => {
            expect(highlight('X<10')).toBe('X<span class="hljs-operator">&lt;</span><span class="hljs-number">10</span>');
        });
    });

    describe('definitions and function calls', () => {
        test.each([
            'if (var Found:game_item = Get[]):',
            'if (var Found:?game_item = Get[]):',
            'var Found : ?game_item = false',
            'Found:?game_item = false',
            'Found:?[]game_item = false',
            'Found:??game_item = false',
            'Found:[]game_item = array{}',
            'Use(Found:?game_item):void = {}',
            'Use(Found := Value)'
        ])('the name is a definition: %s', (code) => {
            expectToken(code, 'title function_', 'Found');
        });

        test('an option query is not a definition', () => {
            expect(highlight('Value?')).toBe('Value?');
            expect(highlight('if (Value?):')).toBe('<span class="hljs-built_in">if</span> (Value?)<span class="hljs-punctuation">:</span>');
        });

        test.each(['\n', '\r\n'])('a macro name with an indented block is plain, as before a brace (%j)', (eol) => {
            const html = highlight(`texture_block:${eol}    Size := 4`);
            expect(html).toMatch(/^texture_block<span class="hljs-punctuation">:/);
            expectToken(`texture_block:${eol}    Size := 4`, 'title function_', 'Size');
            expect(highlight('texture_block{')).toBe('texture_block{');
        });
    });

    describe('paths', () => {
        test('relative module path in a using statement', () => {
            expectToken('using { Subsystems/WeaponSystem }', 'link', '/WeaponSystem');
        });
    });
});
